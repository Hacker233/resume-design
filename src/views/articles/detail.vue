<template>
  <div class="article-detail-page">
    <div v-if="loading" class="detail-loading">
      <div class="detail-loading-inner">
        <el-skeleton :rows="8" animated />
      </div>
    </div>

    <div v-else-if="error || !article" class="detail-error">
      <div class="error-icon">📄</div>
      <h1>文章不存在或已下线</h1>
      <p>{{ error || '这篇文章可能已被删除或链接有误，去看看其他求职干货吧。' }}</p>
      <div class="error-actions">
        <router-link to="/articles/" class="btn-primary">返回文章列表</router-link>
        <router-link to="/resume" class="btn-ghost">去制作简历</router-link>
      </div>
    </div>

    <template v-else>
      <header class="article-hero">
        <div class="article-hero-pattern"></div>
        <div class="article-hero-inner">
          <nav class="article-breadcrumb" aria-label="面包屑">
            <a href="/">首页</a>
            <span>/</span>
            <router-link to="/articles/">求职攻略</router-link>
            <template v-if="article.category">
              <span>/</span>
              <router-link :to="{ path: '/articles/', query: { category: article.category } }">
                {{ article.category }}
              </router-link>
            </template>
          </nav>

          <span v-if="article.category" class="hero-category">{{ article.category }}</span>
          <h1>{{ article.title }}</h1>
          <p v-if="article.abstract" class="article-abstract">{{ article.abstract }}</p>

          <div class="article-meta">
            <span class="meta-author">{{ article.authorName || '猫步简历编辑部' }}</span>
            <span class="meta-dot">·</span>
            <time :datetime="article.publishedAt">{{ formatDate(article.publishedAt) }}</time>
            <span class="meta-dot">·</span>
            <span>{{ Math.max(1, Number(article.readingTime) || 1) }} 分钟阅读</span>
            <span class="meta-dot">·</span>
            <span>{{ article.views || 0 }} 阅读</span>
          </div>

          <div v-if="(article.tags || []).length" class="article-tags">
            <router-link
              v-for="tag in article.tags"
              :key="tag"
              class="article-tag"
              :to="{ path: '/articles/', query: { tag } }"
            >
              # {{ tag }}
            </router-link>
          </div>
        </div>
      </header>

      <div class="article-layout">
        <main class="article-main">
          <div v-if="article.cover" class="article-cover">
            <img :src="article.cover" :alt="article.title" />
          </div>

          <div class="article-content-card">
            <!-- 移动端目录 -->
            <details v-if="processed.toc.length" class="mobile-toc">
              <summary>文章目录（{{ processed.toc.length }} 节）</summary>
              <nav>
                <a
                  v-for="item in processed.toc"
                  :key="item.id"
                  :href="`#${item.id}`"
                  :class="{ 'toc-sub': item.level === 3 }"
                  @click.prevent="scrollToHeading(item.id)"
                >
                  {{ item.text }}
                </a>
              </nav>
            </details>

            <article
              class="article-content"
              v-dompurify-html="processed.html"
            ></article>

            <div class="article-footer">
              <div class="article-footer-tags">
                <span>标签：</span>
                <router-link
                  v-for="tag in article.tags || []"
                  :key="tag"
                  :to="{ path: '/articles/', query: { tag } }"
                >
                  # {{ tag }}
                </router-link>
              </div>
              <button type="button" class="copy-link-btn" @click="copyLink">
                复制文章链接
              </button>
            </div>
          </div>

          <section v-if="(article.related || []).length" class="related-section">
            <div class="related-head">
              <h2>相关阅读</h2>
              <router-link to="/articles/">查看全部文章 →</router-link>
            </div>
            <div class="related-grid">
              <article-card
                v-for="item in article.related"
                :key="item._id"
                :article="item"
              />
            </div>
          </section>
        </main>

        <aside class="article-aside">
          <div v-if="processed.toc.length" class="aside-card toc-card">
            <h3>文章目录</h3>
            <nav>
              <a
                v-for="item in processed.toc"
                :key="item.id"
                :href="`#${item.id}`"
                :class="{ 'toc-sub': item.level === 3 }"
                @click.prevent="scrollToHeading(item.id)"
              >
                {{ item.text }}
              </a>
            </nav>
          </div>

          <div class="aside-card cta-card">
            <span class="cta-eyebrow">免费工具</span>
            <h3>边看边做一份好简历</h3>
            <p>猫步简历支持在线编辑、智能排版与 PDF 导出，还有 AI 诊断帮你优化内容。</p>
            <router-link to="/resume" class="cta-primary">选择模板制作简历</router-link>
            <router-link to="/aiDiagnosticCV" class="cta-secondary">免费 AI 诊断简历 →</router-link>
          </div>

          <div class="aside-card back-card">
            <router-link to="/articles/">← 返回求职攻略列表</router-link>
          </div>
        </aside>
      </div>

      <footer-com />
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import ArticleCard from './components/ArticleCard.vue';
  import { getPublicArticleDetailAsync } from '@/http/api/article';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildGraphJsonLd,
    DEFAULT_OG_IMAGE,
    useSeoHead
  } from '@/utils/seo';

  const route = useRoute();
  const loading = ref(true);
  const error = ref('');
  const article = ref<any>(null);
  let requestId = 0;

  const currentSlug = computed(() => String(route.params.slug || route.params.id || '').trim());
  const encodedSlug = computed(() => encodeURIComponent(String(article.value?.slug || currentSlug.value)));
  const detailPath = computed(() => `/articles/${encodedSlug.value}/`);

  const loadArticle = async (slug: string) => {
    const id = ++requestId;
    loading.value = true;
    error.value = '';
    try {
      const res = normalizeApiResponse(await getPublicArticleDetailAsync(slug));
      if (id !== requestId) return;
      if (res.status === 200 && res.data) {
        article.value = res.data;
        // 旧 WordPress 日期链接 /articles/YYYY/MM/<id>/ 自动跳转到新的 slug 地址
        if (route.params.year && res.data.slug) {
          const target = `/articles/${encodeURIComponent(res.data.slug)}/`;
          if (typeof window !== 'undefined') {
            window.history.replaceState(null, '', target);
          }
          return;
        }
      } else {
        article.value = null;
        error.value = res.message || '文章不存在或已下线';
      }
    } catch (err: any) {
      if (id !== requestId) return;
      article.value = null;
      error.value =
        err?.message && !/后端服务暂时不可用/.test(err.message)
          ? err.message
          : '文章不存在或已下线';
    } finally {
      if (id === requestId) loading.value = false;
    }
  };

  watch(
    currentSlug,
    (slug) => {
      if (slug) {
        loadArticle(slug);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0 });
        }
      }
    },
    { immediate: false }
  );

  onMounted(() => {
    if (currentSlug.value) loadArticle(currentSlug.value);
    else loading.value = false;
  });

  const processed = computed(() => {
    const html = String(article.value?.contentHtml || '');
    const toc: Array<{ id: string; text: string; level: number }> = [];
    const content = html.replace(
      /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
      (match, tag, attrs, inner) => {
        const text = String(inner || '')
          .replace(/<[^>]+>/g, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (!text) return match;
        const id = `article-section-${toc.length + 1}`;
        toc.push({
          id,
          text,
          level: String(tag).toLowerCase() === 'h2' ? 2 : 3
        });
        return `<${tag}${attrs} id="${id}">${inner}</${tag}>`;
      }
    );
    return { html: content, toc };
  });

  const scrollToHeading = (id: string) => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      window.history.replaceState(null, '', `#${id}`);
    } catch (_) {
      // ignore
    }
  };

  const formatDate = (value: any) => {
    if (!value) return '';
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '';
    return `${date.getFullYear()} 年 ${String(date.getMonth() + 1).padStart(
      2,
      '0'
    )} 月 ${String(date.getDate()).padStart(2, '0')} 日`;
  };

  const copyLink = async () => {
    const url =
      typeof window !== 'undefined' ? window.location.href : absoluteUrl(detailPath.value);
    try {
      await navigator.clipboard.writeText(url);
      ElMessage.success('文章链接已复制');
    } catch (_) {
      ElMessage.info(url);
    }
  };

  const seoKeywords = computed(() => {
    const keywords = Array.isArray(article.value?.seoKeywords)
      ? article.value.seoKeywords
      : [];
    const tags = Array.isArray(article.value?.tags) ? article.value.tags : [];
    const list = [...keywords, ...tags].filter(Boolean);
    if (article.value?.category) list.push(article.value.category);
    list.push('猫步简历', '求职攻略');
    return Array.from(new Set(list)).join(',');
  });

  useSeoHead(() => {
    const current = article.value;
    if (!current) {
      return {
        title: '文章不存在或已下线 | 猫步简历',
        description: '该文章可能已被删除或链接有误，返回猫步简历求职攻略查看更多简历制作与求职干货。',
        path: detailPath.value,
        noindex: true,
        jsonLd: buildBreadcrumbJsonLd([
          { name: '首页', href: '/' },
          { name: '求职攻略', href: '/articles/' }
        ])
      };
    }
    const description =
      current.seoDescription || current.abstract || '猫步简历求职攻略与简历制作干货文章';
    const title = current.seoTitle || current.title;
    const image = current.cover || DEFAULT_OG_IMAGE;
    return {
      title: `${title} | 猫步简历`,
      description,
      keywords: seoKeywords.value,
      path: detailPath.value,
      image,
      type: 'article',
      jsonLd: buildGraphJsonLd([
        {
          '@type': 'BlogPosting',
          headline: current.title,
          description,
          image: [image],
          datePublished: current.publishedAt || current.createDate,
          dateModified: current.updateDate || current.publishedAt || current.createDate,
          author: {
            '@type': 'Organization',
            name: current.authorName || '猫步简历编辑部'
          },
          publisher: {
            '@type': 'Organization',
            name: '猫步简历',
            logo: {
              '@type': 'ImageObject',
              url: DEFAULT_OG_IMAGE
            }
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': absoluteUrl(detailPath.value)
          },
          articleSection: current.category || '求职攻略',
          keywords: seoKeywords.value
        },
        buildBreadcrumbJsonLd([
          { name: '首页', href: '/' },
          { name: '求职攻略', href: '/articles/' },
          ...(current.category
            ? [
                {
                  name: current.category,
                  href: `/articles/?category=${encodeURIComponent(current.category)}`
                }
              ]
            : []),
          { name: current.title, href: detailPath.value }
        ])
      ])
    };
  });
</script>

<style lang="scss" scoped>
  .article-detail-page {
    min-height: 100vh;
    background: #f5f8f7;
    color: #162033;
  }

  .detail-loading {
    padding: 80px 16px;

    .detail-loading-inner {
      max-width: 860px;
      margin: 0 auto;
      padding: 28px;
      border-radius: 18px;
      background: #ffffff;
    }
  }

  .detail-error {
    padding: 100px 20px;
    text-align: center;

    .error-icon {
      font-size: 42px;
      margin-bottom: 12px;
    }

    h1 {
      margin: 0 0 10px;
      font-size: 24px;
      color: #162033;
    }

    p {
      margin: 0 auto 22px;
      max-width: 420px;
      font-size: 13px;
      line-height: 1.7;
      color: #7c8aa0;
    }

    .error-actions {
      display: flex;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .btn-primary,
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 40px;
      padding: 0 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
    }

    .btn-primary {
      background: linear-gradient(135deg, #10b981, #0d9488);
      color: #ffffff;
    }

    .btn-ghost {
      background: #ffffff;
      color: #475569;
      border: 1px solid #dbe5ee;
    }
  }

  .article-hero {
    position: relative;
    padding: 26px 0 42px;
    background: linear-gradient(135deg, #08251f 0%, #0c3a33 52%, #143b5b 100%);
    color: #ffffff;
    overflow: hidden;

    .article-hero-pattern {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
      background-size: 42px 42px;
      mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.8), transparent 94%);
      pointer-events: none;
    }
  }

  .article-hero-inner {
    position: relative;
    z-index: 1;
    width: 960px;
    max-width: calc(100% - 32px);
    margin: 0 auto;
  }

  .article-breadcrumb {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 22px;
    font-size: 12px;
    color: rgba(221, 240, 235, 0.68);

    a {
      color: inherit;
      text-decoration: none;

      &:hover {
        color: #ffffff;
      }
    }
  }

  .hero-category {
    display: inline-flex;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(52, 211, 153, 0.16);
    border: 1px solid rgba(110, 231, 183, 0.3);
    color: #8ff0d0;
    font-size: 11px;
    font-weight: 700;
    margin-bottom: 12px;
  }

  .article-hero h1 {
    margin: 0 0 14px;
    font-size: 32px;
    line-height: 1.4;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: 0.3px;
    word-break: normal;
    overflow-wrap: break-word;
  }

  .article-abstract {
    margin: 0 0 16px;
    font-size: 14px;
    line-height: 1.8;
    color: rgba(223, 243, 236, 0.8);
    word-break: normal;
    overflow-wrap: break-word;
  }

  .article-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12px;
    color: rgba(219, 239, 233, 0.72);

    .meta-author {
      color: #b8f5de;
      font-weight: 600;
    }

    .meta-dot {
      opacity: 0.5;
    }
  }

  .article-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;

    .article-tag {
      display: inline-flex;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: rgba(230, 250, 245, 0.88);
      font-size: 11px;
      text-decoration: none;

      &:hover {
        background: rgba(255, 255, 255, 0.18);
        color: #ffffff;
      }
    }
  }

  .article-layout {
    width: 1200px;
    max-width: calc(100% - 32px);
    margin: -20px auto 60px;
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 292px;
    gap: 22px;
    align-items: start;
  }

  .article-main {
    min-width: 0;
  }

  .article-cover {
    margin-bottom: 16px;
    border-radius: 18px;
    overflow: hidden;
    border: 1px solid #e4edf1;
    background: #ffffff;
    box-shadow: 0 10px 28px rgba(10, 50, 40, 0.06);

    img {
      display: block;
      width: 100%;
      max-height: 460px;
      object-fit: cover;
    }
  }

  .article-content-card {
    padding: 26px 32px 24px;
    border-radius: 18px;
    background: #ffffff;
    border: 1px solid #e6eef1;
    box-shadow: 0 8px 26px rgba(10, 50, 40, 0.045);
  }

  .mobile-toc {
    display: none;
    margin-bottom: 18px;
    padding: 12px 14px;
    border-radius: 12px;
    background: #f5faf8;
    border: 1px solid #e1f0ea;

    summary {
      cursor: pointer;
      font-size: 13px;
      font-weight: 700;
      color: #0f766e;
    }

    nav {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 10px;

      a {
        font-size: 12.5px;
        line-height: 1.55;
        color: #475569;
        text-decoration: none;

        &.toc-sub {
          padding-left: 14px;
          color: #7c8aa0;
          font-size: 12px;
        }
      }
    }
  }

  .article-content {
    font-size: 15px;
    line-height: 1.9;
    color: #334155;
    word-break: normal;
    overflow-wrap: break-word;

    :deep(h2) {
      margin: 30px 0 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid #eef2f6;
      font-size: 21px;
      line-height: 1.45;
      font-weight: 800;
      color: #162033;
      scroll-margin-top: 84px;
    }

    :deep(h3) {
      margin: 22px 0 8px;
      font-size: 17px;
      line-height: 1.5;
      font-weight: 700;
      color: #1e293b;
      scroll-margin-top: 84px;
    }

    :deep(p) {
      margin: 0 0 14px;
      word-break: normal;
      overflow-wrap: break-word;
    }

    :deep(ul),
    :deep(ol) {
      margin: 0 0 16px;
      padding-left: 22px;
    }

    :deep(li) {
      margin-bottom: 6px;
      line-height: 1.8;
    }

    :deep(strong) {
      color: #162033;
      font-weight: 700;
    }

    :deep(blockquote) {
      margin: 16px 0;
      padding: 12px 16px;
      border-left: 4px solid #34d399;
      border-radius: 0 10px 10px 0;
      background: #f4fbf8;
      color: #475569;

      p:last-child {
        margin-bottom: 0;
      }
    }

    :deep(a) {
      color: #0f9d6f;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    :deep(img) {
      max-width: 100%;
      height: auto;
      border-radius: 12px;
      margin: 10px 0;
    }

    :deep(figure.article-figure) {
      margin: 22px 0 24px;
      padding: 0;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid #e3eef0;
      background: #f7fbfa;
      box-shadow: 0 10px 26px rgba(10, 70, 55, 0.08);

      img {
        display: block;
        width: 100%;
        height: auto;
        margin: 0;
        border-radius: 0;
      }

      figcaption {
        padding: 10px 14px;
        font-size: 12px;
        line-height: 1.6;
        color: #7c8aa0;
        text-align: center;
        background: #f8fbfa;
        border-top: 1px dashed #e3edf0;
      }
    }

    :deep(code) {
      padding: 2px 5px;
      border-radius: 5px;
      background: #f1f5f9;
      color: #334155;
      font-size: 0.9em;
    }

    :deep(pre) {
      padding: 14px;
      border-radius: 12px;
      background: #0f172a;
      color: #e2e8f0;
      overflow-x: auto;

      code {
        background: transparent;
        color: inherit;
        padding: 0;
      }
    }

    :deep(table) {
      width: 100%;
      display: block;
      overflow-x: auto;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 13px;
    }

    :deep(th),
    :deep(td) {
      padding: 8px 10px;
      border: 1px solid #e2e8f0;
      text-align: left;
    }

    :deep(th) {
      background: #f8fafc;
      font-weight: 700;
    }

    > :deep(:first-child) {
      margin-top: 0;
    }

    > :deep(:last-child) {
      margin-bottom: 0;
    }
  }

  .article-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: 24px;
    padding-top: 18px;
    border-top: 1px dashed #e2eaf0;

    .article-footer-tags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #8a97a8;

      a {
        padding: 3px 8px;
        border-radius: 6px;
        background: #f4f7fb;
        color: #52627a;
        text-decoration: none;

        &:hover {
          color: #0f9d6f;
          background: #eafaf3;
        }
      }
    }

    .copy-link-btn {
      flex-shrink: 0;
      height: 34px;
      padding: 0 14px;
      border-radius: 9px;
      border: 1px solid #dbe5ee;
      background: #ffffff;
      color: #52627a;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.18s ease;

      &:hover {
        color: #0f9d6f;
        border-color: #a8dfcd;
        background: #f5fbf8;
      }
    }
  }

  .related-section {
    margin-top: 22px;
    padding: 22px 22px 24px;
    border-radius: 18px;
    background: #ffffff;
    border: 1px solid #e6eef1;

    .related-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;

      h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 800;
        color: #162033;
      }

      a {
        font-size: 12px;
        color: #0f766e;
        font-weight: 600;
        text-decoration: none;
      }
    }

    .related-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
  }

  .article-aside {
    display: flex;
    flex-direction: column;
    gap: 16px;
    position: sticky;
    top: 76px;
  }

  .aside-card {
    padding: 18px 16px;
    border-radius: 16px;
    background: #ffffff;
    border: 1px solid #e6eef1;
    box-shadow: 0 6px 20px rgba(10, 50, 40, 0.04);

    h3 {
      margin: 0 0 12px;
      font-size: 14px;
      font-weight: 700;
      color: #162033;
    }
  }

  .toc-card {
    max-height: 380px;
    overflow-y: auto;

    nav {
      display: flex;
      flex-direction: column;
      gap: 6px;
      border-left: 1px solid #e2ecf2;
      padding-left: 10px;

      a {
        position: relative;
        font-size: 12px;
        line-height: 1.55;
        color: #52627a;
        text-decoration: none;
        padding: 3px 0;

        &:hover {
          color: #0f9d6f;
        }

        &.toc-sub {
          padding-left: 12px;
          color: #8a97a8;
          font-size: 11.5px;
        }
      }
    }
  }

  .cta-card {
    background: linear-gradient(145deg, #ecfbf4 0%, #f4fbff 100%);
    border-color: #d5f1e5;

    .cta-eyebrow {
      display: inline-flex;
      padding: 3px 8px;
      border-radius: 999px;
      background: #ffffff;
      color: #0f9d6f;
      font-size: 10px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    h3 {
      margin-bottom: 8px;
      font-size: 15px;
      line-height: 1.45;
    }

    p {
      margin: 0 0 14px;
      font-size: 12px;
      line-height: 1.7;
      color: #64748b;
    }

    .cta-primary {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 36px;
      border-radius: 9px;
      background: linear-gradient(135deg, #10b981, #0d9488);
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 8px 18px rgba(16, 185, 129, 0.22);
    }

    .cta-secondary {
      display: block;
      margin-top: 10px;
      text-align: center;
      font-size: 11px;
      color: #0f766e;
      text-decoration: none;
    }
  }

  .back-card {
    padding: 14px 16px;

    a {
      font-size: 12px;
      color: #52627a;
      text-decoration: none;

      &:hover {
        color: #0f9d6f;
      }
    }
  }

  @media screen and (max-width: 1024px) {
    .article-layout {
      grid-template-columns: minmax(0, 1fr);
    }

    .article-aside {
      position: static;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .toc-card {
      max-height: none;
    }
  }

  @media screen and (max-width: 768px) {
    .article-hero {
      padding: 18px 0 36px;
    }

    .article-breadcrumb {
      margin-bottom: 16px;
      font-size: 11px;
    }

    .article-hero h1 {
      font-size: 23px;
      line-height: 1.45;
      margin-bottom: 10px;
    }

    .article-abstract {
      font-size: 12.5px;
      line-height: 1.7;
      margin-bottom: 12px;
    }

    .article-meta {
      font-size: 11px;
      gap: 6px;
    }

    .article-layout {
      margin-top: -16px;
      margin-bottom: 40px;
      gap: 14px;
    }

    .article-content-card {
      padding: 18px 16px 18px;
      border-radius: 14px;
    }

    .mobile-toc {
      display: block;
    }

    .article-content {
      font-size: 14px;
      line-height: 1.85;

      :deep(h2) {
        font-size: 18px;
        margin-top: 24px;
      }

      :deep(h3) {
        font-size: 15.5px;
      }
    }

    .article-footer {
      flex-direction: column;
      align-items: flex-start;

      .copy-link-btn {
        width: 100%;
      }
    }

    .article-aside {
      grid-template-columns: minmax(0, 1fr);
    }

    .toc-card {
      display: none;
    }

    .related-section {
      padding: 16px 14px 18px;
      border-radius: 14px;

      .related-head h2 {
        font-size: 16px;
      }

      .related-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  }
</style>
