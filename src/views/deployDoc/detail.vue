<template>
  <div class="doc-detail-page">
    <template v-if="doc">
      <header class="doc-hero">
        <div class="hero-pattern"></div>
        <div class="hero-inner">
          <nav class="doc-breadcrumb" aria-label="面包屑">
            <a href="/">首页</a>
            <span>/</span>
            <router-link to="/deployDoc">项目文档</router-link>
            <span>/</span>
            <router-link
              :to="{ path: '/deployDoc', query: { category: doc.category } }"
            >
              {{ categoryName }}
            </router-link>
            <span>/</span>
            <span class="current">{{ doc.title }}</span>
          </nav>

          <span class="hero-category">{{ categoryName }}</span>
          <h1>{{ doc.title }}</h1>
          <p class="doc-desc">{{ doc.description }}</p>

          <div class="doc-meta">
            <span>更新于 {{ doc.updatedAt }}</span>
            <span class="meta-dot">·</span>
            <span>{{ doc.readingTime }} 分钟阅读</span>
            <span class="meta-dot">·</span>
            <span>{{ doc.wordCount }} 字</span>
            <template v-if="doc.tags.length">
              <span class="meta-dot">·</span>
              <span>{{ doc.tags.join(' / ') }}</span>
            </template>
          </div>
        </div>
      </header>

      <div class="doc-layout">
        <aside class="doc-aside-left">
          <div class="aside-card nav-card">
            <router-link to="/deployDoc" class="back-docs-link">← 项目文档</router-link>
            <docs-nav :active-slug="doc.slug" />
          </div>
        </aside>

        <main class="doc-main">
          <details class="mobile-nav">
            <summary>文档目录</summary>
            <div class="mobile-nav-body">
              <docs-nav :active-slug="doc.slug" />
            </div>
          </details>

          <article class="doc-card">
            <details v-if="rendered.toc.length" class="mobile-toc">
              <summary>本文目录（{{ rendered.toc.length }} 节）</summary>
              <nav>
                <a
                  v-for="item in rendered.toc"
                  :key="item.id"
                  :href="`#${item.id}`"
                  :class="{ 'toc-sub': item.level === 3 }"
                  @click.prevent="scrollToHeading(item.id)"
                >
                  {{ item.text }}
                </a>
              </nav>
            </details>

            <!-- eslint-disable-next-line vue/no-v-html -->
            <div
              class="doc-content"
              v-dompurify-html="rendered.html"
              @click="onContentClick"
            ></div>

            <div class="doc-footer">
              <div class="doc-footer-tags">
                <span>标签：</span>
                <router-link
                  v-for="tag in doc.tags"
                  :key="tag"
                  :to="{ path: '/deployDoc', query: { keyword: tag } }"
                >
                  # {{ tag }}
                </router-link>
              </div>
              <button type="button" class="copy-link-btn" @click="copyLink">
                复制文档链接
              </button>
            </div>
          </article>

          <nav
            v-if="adjacent.prev || adjacent.next"
            class="doc-pager"
            aria-label="文档翻页"
          >
            <router-link
              v-if="adjacent.prev"
              :to="`/deployDoc/${adjacent.prev.slug}`"
              class="pager-link prev"
            >
              <span>← 上一篇</span>
              <strong>{{ adjacent.prev.title }}</strong>
            </router-link>
            <span v-else class="pager-placeholder"></span>

            <router-link
              v-if="adjacent.next"
              :to="`/deployDoc/${adjacent.next.slug}`"
              class="pager-link next"
            >
              <span>下一篇 →</span>
              <strong>{{ adjacent.next.title }}</strong>
            </router-link>
          </nav>
        </main>

        <aside class="doc-aside-right">
          <div v-if="rendered.toc.length" class="aside-card toc-card">
            <h3>本页目录</h3>
            <nav>
              <a
                v-for="item in rendered.toc"
                :key="item.id"
                :href="`#${item.id}`"
                :class="{ 'toc-sub': item.level === 3 }"
                @click.prevent="scrollToHeading(item.id)"
              >
                {{ item.text }}
              </a>
            </nav>
          </div>

          <div class="aside-card help-card">
            <span class="help-eyebrow">需要帮助？</span>
            <h3>遇到问题先看这里</h3>
            <p>常见问题排查与近期版本变化，帮助你快速定位部署和使用中的问题。</p>
            <router-link to="/deployDoc/faq">常见问题排查 →</router-link>
            <router-link to="/deployDoc/changelog">近期更新说明 →</router-link>
          </div>

          <div class="aside-card back-card">
            <router-link to="/deployDoc">← 返回项目文档</router-link>
          </div>
        </aside>
      </div>

      <footer-com />
    </template>

    <template v-else>
      <div class="doc-error">
        <div class="error-icon">📄</div>
        <h1>文档不存在</h1>
        <p>该文档可能已被移动或删除，请返回项目文档首页查看最新文档。</p>
        <div class="error-actions">
          <router-link to="/deployDoc" class="btn-primary">返回项目文档</router-link>
          <router-link to="/articles/" class="btn-ghost">查看求职攻略</router-link>
        </div>
      </div>
      <footer-com />
    </template>
  </div>
</template>

<script lang="ts" setup>
  import { computed, nextTick, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import DocsNav from './components/DocsNav.vue';
  import { getAdjacentDocs, getCategoryById, getDocBySlug } from './docs';
  import { renderDocMarkdown } from './markdown';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildGraphJsonLd,
    useSeoHead,
  } from '@/utils/seo';

  const route = useRoute();
  const router = useRouter();

  const currentSlug = computed(() => String(route.params.slug || '').trim());
  const doc = ref(getDocBySlug(currentSlug.value) || null);
  const categoryName = computed(() =>
    doc.value ? getCategoryById(doc.value.category)?.name || doc.value.category : ''
  );
  const rendered = computed(() => renderDocMarkdown(doc.value?.content || ''));
  const adjacent = computed(() => getAdjacentDocs(currentSlug.value));

  watch(
    currentSlug,
    async (slug) => {
      doc.value = getDocBySlug(slug) || null;
      await nextTick();
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0 });
      }
    },
    { immediate: false, flush: 'post' }
  );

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

  const onContentClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const anchor = target?.closest?.('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (!href) return;
    if (href.startsWith('#')) {
      event.preventDefault();
      scrollToHeading(href.slice(1));
      return;
    }
    if (href.startsWith('/')) {
      event.preventDefault();
      router.push(href);
    }
  };

  const copyLink = async () => {
    const path = `/deployDoc/${currentSlug.value}`;
    const url =
      typeof window !== 'undefined' ? window.location.href : absoluteUrl(path);
    try {
      await navigator.clipboard.writeText(url);
      ElMessage.success('文档链接已复制');
    } catch (_) {
      ElMessage.info(url);
    }
  };

  useSeoHead(() => {
    const current = doc.value;
    if (!current) {
      return {
        title: '文档不存在 | 项目文档 | 猫步简历',
        description: '该文档可能已被移动或删除，返回猫步简历项目文档查看最新开发与部署指南。',
        path: `/deployDoc/${currentSlug.value}`,
        noindex: true,
        jsonLd: buildBreadcrumbJsonLd([
          { name: '首页', href: '/' },
          { name: '项目文档', href: '/deployDoc' },
        ]),
      };
    }
    const path = `/deployDoc/${current.slug}`;
    const description = current.description;
    const keywords = [
      ...current.tags,
      '猫步简历项目文档',
      '开发指南',
      '部署指南',
    ].join(',');
    return {
      title: `${current.title} - 项目文档 | 猫步简历`,
      description,
      keywords,
      path,
      type: 'article',
      jsonLd: buildGraphJsonLd([
        {
          '@type': 'TechArticle',
          headline: current.title,
          description,
          dateModified: current.updatedAt,
          author: {
            '@type': 'Organization',
            name: '猫步简历',
          },
          publisher: {
            '@type': 'Organization',
            name: '猫步简历',
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': absoluteUrl(path),
          },
          keywords,
          articleSection: categoryName.value,
        },
        buildBreadcrumbJsonLd([
          { name: '首页', href: '/' },
          { name: '项目文档', href: '/deployDoc' },
          {
            name: categoryName.value,
            href: `/deployDoc?category=${encodeURIComponent(current.category)}`,
          },
          { name: current.title, href: path },
        ]),
      ]),
    };
  });
</script>

<style lang="scss" scoped>
  .doc-detail-page {
    min-height: 100vh;
    background: #f5f8f7;
    color: #162033;
  }

  .doc-hero {
    position: relative;
    padding: 26px 0 44px;
    background: linear-gradient(135deg, #08251f 0%, #0c3a33 52%, #143b5b 100%);
    color: #ffffff;
    overflow: hidden;

    .hero-pattern {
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

  .hero-inner {
    position: relative;
    z-index: 1;
    width: 1200px;
    max-width: calc(100% - 32px);
    margin: 0 auto;
  }

  .doc-breadcrumb {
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

    .current {
      color: rgba(255, 255, 255, 0.9);
      max-width: 360px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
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

  .doc-hero h1 {
    margin: 0 0 12px;
    max-width: 900px;
    font-size: 32px;
    line-height: 1.4;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: 0.3px;
    overflow-wrap: break-word;
  }

  .doc-desc {
    margin: 0 0 16px;
    max-width: 860px;
    font-size: 14px;
    line-height: 1.8;
    color: rgba(223, 243, 236, 0.8);
    overflow-wrap: break-word;
  }

  .doc-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12px;
    color: rgba(219, 239, 233, 0.72);

    .meta-dot {
      opacity: 0.5;
    }
  }

  .doc-layout {
    width: 1200px;
    max-width: calc(100% - 32px);
    margin: -20px auto 60px;
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: 224px minmax(0, 1fr) 220px;
    gap: 20px;
    align-items: start;
  }

  .doc-aside-left,
  .doc-aside-right {
    position: sticky;
    top: 76px;
  }

  .aside-card {
    padding: 16px 14px;
    border-radius: 16px;
    background: #ffffff;
    border: 1px solid #e6eef1;
    box-shadow: 0 6px 20px rgba(10, 50, 40, 0.04);

    h3 {
      margin: 0 0 12px;
      font-size: 13px;
      font-weight: 700;
      color: #162033;
    }
  }

  .nav-card {
    max-height: calc(100vh - 100px);
    overflow-y: auto;

    .back-docs-link {
      display: inline-flex;
      align-items: center;
      margin-bottom: 14px;
      padding: 0 10px 12px;
      border-bottom: 1px solid #eef3f6;
      color: #0f766e;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
    }
  }

  .doc-main {
    min-width: 0;
  }

  .mobile-nav {
    display: none;
    margin-bottom: 14px;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e6eef1;
    padding: 12px 14px;

    summary {
      cursor: pointer;
      font-size: 13px;
      font-weight: 700;
      color: #0f766e;
    }

    .mobile-nav-body {
      margin-top: 12px;
      max-height: 60vh;
      overflow-y: auto;
    }
  }

  .doc-card {
    padding: 26px 32px 22px;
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
      max-height: 260px;
      overflow-y: auto;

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

  .doc-content {
    font-size: 15px;
    line-height: 1.9;
    color: #334155;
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
      margin: 24px 0 8px;
      font-size: 17px;
      line-height: 1.5;
      font-weight: 700;
      color: #1e293b;
      scroll-margin-top: 84px;
    }

    :deep(p) {
      margin: 0 0 14px;
    }

    :deep(ul),
    :deep(ol) {
      margin: 0 0 16px;
      padding-left: 22px;
    }

    :deep(li) {
      margin-bottom: 6px;
      line-height: 1.85;
    }

    :deep(strong) {
      color: #162033;
      font-weight: 700;
    }

    :deep(blockquote) {
      margin: 16px 0;
      padding: 10px 16px;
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
    }

    :deep(code) {
      padding: 2px 5px;
      border-radius: 5px;
      background: #f1f5f9;
      color: #0f766e;
      font-size: 0.9em;
      word-break: break-word;
    }

    :deep(pre) {
      margin: 14px 0 18px;
      padding: 14px 16px;
      border-radius: 12px;
      background: #0f172a;
      color: #e2e8f0;
      overflow-x: auto;
      font-size: 12.5px;
      line-height: 1.7;

      code {
        background: transparent;
        color: inherit;
        padding: 0;
        font-size: inherit;
        word-break: normal;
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
      vertical-align: top;
    }

    :deep(th) {
      background: #f8fafc;
      font-weight: 700;
      color: #162033;
    }

    :deep(hr) {
      margin: 24px 0;
      border: none;
      border-top: 1px dashed #e2eaf0;
    }

    > :deep(:first-child) {
      margin-top: 0;
    }

    > :deep(:last-child) {
      margin-bottom: 0;
    }
  }

  .doc-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-top: 26px;
    padding-top: 18px;
    border-top: 1px dashed #e2eaf0;

    .doc-footer-tags {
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

  .doc-pager {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    margin-top: 18px;

    .pager-link {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 14px 16px;
      border-radius: 14px;
      background: #ffffff;
      border: 1px solid #e6eef1;
      text-decoration: none;
      color: inherit;
      transition: all 0.18s ease;

      span {
        font-size: 11px;
        color: #8a97a8;
      }

      strong {
        font-size: 13.5px;
        line-height: 1.5;
        color: #162033;
        font-weight: 700;
      }

      &:hover {
        border-color: #bfe8d8;
        box-shadow: 0 8px 20px rgba(10, 80, 60, 0.08);

        strong {
          color: #0f766e;
        }
      }
    }

    .pager-link.next {
      text-align: right;
    }
  }

  .toc-card {
    max-height: 420px;
    overflow-y: auto;

    nav {
      display: flex;
      flex-direction: column;
      gap: 6px;
      border-left: 1px solid #e2ecf2;
      padding-left: 10px;

      a {
        font-size: 12px;
        line-height: 1.55;
        color: #52627a;
        text-decoration: none;
        padding: 2px 0;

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

  .help-card {
    margin-top: 16px;
    background: linear-gradient(145deg, #ecfbf4 0%, #f4fbff 100%);
    border-color: #d5f1e5;

    .help-eyebrow {
      display: inline-flex;
      padding: 3px 8px;
      margin-bottom: 8px;
      border-radius: 999px;
      background: #ffffff;
      color: #0f9d6f;
      font-size: 10px;
      font-weight: 700;
    }

    h3 {
      margin-bottom: 8px;
      font-size: 14px;
      line-height: 1.45;
    }

    p {
      margin: 0 0 12px;
      font-size: 12px;
      line-height: 1.7;
      color: #64748b;
    }

    a {
      display: block;
      margin-top: 8px;
      font-size: 12px;
      font-weight: 600;
      color: #0f766e;
      text-decoration: none;

      &:hover {
        color: #0f9d6f;
      }
    }
  }

  .back-card {
    margin-top: 16px;
    padding: 13px 16px;

    a {
      font-size: 12px;
      color: #52627a;
      text-decoration: none;

      &:hover {
        color: #0f9d6f;
      }
    }
  }

  .doc-error {
    min-height: 70vh;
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

  @media screen and (max-width: 1180px) {
    .doc-layout {
      grid-template-columns: 224px minmax(0, 1fr);
    }

    .doc-aside-right {
      display: none;
    }

    .mobile-toc {
      display: block;
    }
  }

  @media screen and (max-width: 900px) {
    .doc-layout {
      grid-template-columns: minmax(0, 1fr);
    }

    .doc-aside-left {
      display: none;
    }

    .mobile-nav {
      display: block;
    }
  }

  @media screen and (max-width: 768px) {
    .doc-hero {
      padding: 18px 0 38px;
    }

    .doc-breadcrumb {
      margin-bottom: 16px;
      font-size: 11px;

      .current {
        max-width: 180px;
      }
    }

    .doc-hero h1 {
      font-size: 23px;
      line-height: 1.45;
      margin-bottom: 10px;
    }

    .doc-desc {
      font-size: 12.5px;
      line-height: 1.7;
      margin-bottom: 12px;
    }

    .doc-meta {
      font-size: 11px;
      gap: 6px;
    }

    .doc-layout {
      margin-top: -16px;
      margin-bottom: 40px;
      gap: 14px;
    }

    .doc-card {
      padding: 18px 16px;
      border-radius: 14px;
    }

    .doc-content {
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

    .doc-footer {
      flex-direction: column;
      align-items: flex-start;

      .copy-link-btn {
        width: 100%;
      }
    }

    .doc-pager {
      grid-template-columns: minmax(0, 1fr);

      .pager-link.next {
        text-align: left;
      }
    }
  }
</style>
