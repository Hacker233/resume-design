<template>
  <div class="articles-page">
    <section class="articles-hero">
      <div class="hero-pattern"></div>
      <div class="hero-inner">
        <nav class="seo-breadcrumb" aria-label="面包屑">
          <a href="/">首页</a>
          <span>/</span>
          <span>求职攻略</span>
        </nav>

        <div class="hero-content">
          <span class="hero-eyebrow">求职攻略 · 简历干货</span>
          <h1>简历制作与求职攻略</h1>
          <p>
            分享简历制作技巧、求职面试经验、AI 简历工具用法与职场成长指南，帮助你在求职路上少走弯路，拿到更满意的 Offer。
          </p>

          <form class="hero-search" @submit.prevent="submitSearch">
            <input
              v-model="filters.keyword"
              type="search"
              placeholder="搜索文章标题、摘要或标签，例如：应届生、AI 简历、面试"
              aria-label="搜索文章"
            />
            <button type="submit">搜索文章</button>
          </form>

          <div class="hero-stats">
            <span><strong>{{ total }}</strong> 篇文章</span>
            <span><strong>{{ categories.length }}</strong> 个分类</span>
            <span><strong>{{ tags.length }}</strong> 个热门标签</span>
          </div>
        </div>
      </div>
    </section>

    <div class="articles-main">
      <main class="articles-content">
        <!-- 分类筛选 -->
        <div class="filter-bar">
          <div class="category-chips">
            <button
              type="button"
              class="filter-chip"
              :class="{ active: !filters.category }"
              @click="goCategory('')"
            >
              全部
            </button>
            <button
              v-for="item in categories"
              :key="item.name"
              type="button"
              class="filter-chip"
              :class="{ active: filters.category === item.name }"
              @click="goCategory(item.name)"
            >
              {{ item.name }}
              <small>{{ item.count }}</small>
            </button>
          </div>

          <div v-if="filters.tag || filters.keyword" class="active-filters">
            <span v-if="filters.keyword" class="active-filter">
              搜索：{{ filters.keyword }}
              <button type="button" @click="clearKeyword">×</button>
            </span>
            <span v-if="filters.tag" class="active-filter">
              标签：{{ filters.tag }}
              <button type="button" @click="goTag('')">×</button>
            </span>
          </div>
        </div>

        <!-- 加载骨架 -->
        <div v-if="loading" class="articles-grid">
          <div v-for="i in 6" :key="i" class="article-skeleton">
            <div class="skeleton-cover"></div>
            <div class="skeleton-body">
              <el-skeleton :rows="3" animated />
            </div>
          </div>
        </div>

        <!-- 文章列表 -->
        <template v-else>
          <div v-if="articles.length" class="articles-grid">
            <article-card
              v-for="article in articles"
              :key="article._id"
              :article="article"
              :featured="article.featured"
            />
          </div>

          <div v-else class="articles-empty">
            <div class="empty-icon">📝</div>
            <h3>暂时没有找到相关文章</h3>
            <p>可以尝试更换关键词或选择其他分类，也可以先使用猫步简历制作一份专业简历。</p>
            <div class="empty-actions">
              <button type="button" class="btn-primary" @click="resetFilters">查看全部文章</button>
              <router-link class="btn-ghost" to="/resume">去制作简历</router-link>
            </div>
          </div>

          <!-- 分页 -->
          <div v-if="pageCount > 1" class="articles-pagination">
            <button type="button" :disabled="currentPage <= 1" @click="goPage(currentPage - 1)">
              上一页
            </button>
            <button
              v-for="p in pageList"
              :key="p"
              type="button"
              class="page-number"
              :class="{ active: p === currentPage }"
              @click="goPage(p)"
            >
              {{ p }}
            </button>
            <button
              type="button"
              :disabled="currentPage >= pageCount"
              @click="goPage(currentPage + 1)"
            >
              下一页
            </button>
          </div>
        </template>
      </main>

      <!-- 侧边栏 -->
      <aside class="articles-sidebar">
        <div class="side-card">
          <h3>热门分类</h3>
          <div class="side-categories">
            <button
              v-for="item in categories.slice(0, 8)"
              :key="item.name"
              type="button"
              :class="{ active: filters.category === item.name }"
              @click="goCategory(item.name)"
            >
              <span>{{ item.name }}</span>
              <small>{{ item.count }}</small>
            </button>
          </div>
        </div>

        <div class="side-card">
          <h3>热门标签</h3>
          <div class="side-tags">
            <button
              v-for="item in tags.slice(0, 18)"
              :key="item.name"
              type="button"
              :class="{ active: filters.tag === item.name }"
              @click="goTag(item.name)"
            >
              # {{ item.name }}
            </button>
          </div>
        </div>

        <div class="side-card side-cta">
          <span class="cta-tag">免费工具</span>
          <h3>免费制作一份专业简历</h3>
          <p>智能排版、在线编辑、支持 PDF 导出，还有 AI 简历诊断帮你发现简历问题。</p>
          <router-link to="/resume" class="cta-btn">选择简历模板</router-link>
          <router-link to="/aiDiagnosticCV" class="cta-link">免费 AI 诊断简历 →</router-link>
        </div>
      </aside>
    </div>

    <footer-com />
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import ArticleCard from './components/ArticleCard.vue';
  import { getPublicArticleListAsync } from '@/http/api/article';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildGraphJsonLd,
    useSeoHead
  } from '@/utils/seo';

  const route = useRoute();
  const router = useRouter();

  const loading = ref(true);
  const articles = ref<any[]>([]);
  const categories = ref<any[]>([]);
  const tags = ref<any[]>([]);
  const total = ref(0);
  const pageCount = ref(1);
  const filters = reactive({
    category: '',
    tag: '',
    keyword: ''
  });
  let requestId = 0;

  const currentPage = computed(() => Math.max(1, Number(route.query.page) || 1));
  const pageList = computed(() => {
    const totalPages = pageCount.value;
    const current = currentPage.value;
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }
    const pages = new Set<number>([1, totalPages, current - 1, current, current + 1]);
    const sorted = Array.from(pages)
      .filter((p) => p >= 1 && p <= totalPages)
      .sort((a, b) => a - b);
    const result: any[] = [];
    sorted.forEach((p, index) => {
      if (index > 0 && p - sorted[index - 1] > 1) result.push('...');
      result.push(p);
    });
    return result;
  });

  const syncFiltersFromRoute = () => {
    filters.category = String(route.query.category || '').trim();
    filters.tag = String(route.query.tag || '').trim();
    filters.keyword = String(route.query.keyword || '').trim();
  };

  const loadArticles = async () => {
    const id = ++requestId;
    loading.value = true;
    try {
      const res = normalizeApiResponse(
        await getPublicArticleListAsync({
          page: currentPage.value,
          limit: 9,
          category: filters.category || undefined,
          tag: filters.tag || undefined,
          keyword: filters.keyword || undefined
        })
      );
      if (id !== requestId) return;
      if (res.status === 200 && res.data) {
        articles.value = Array.isArray(res.data.list) ? res.data.list : [];
        categories.value = Array.isArray(res.data.categories) ? res.data.categories : [];
        tags.value = Array.isArray(res.data.tags) ? res.data.tags : [];
        total.value = Number(res.data.page?.count) || 0;
        pageCount.value = Math.max(1, Number(res.data.page?.pageCount) || 1);
      } else {
        articles.value = [];
        total.value = 0;
      }
    } catch (error) {
      if (id !== requestId) return;
      articles.value = [];
    } finally {
      if (id === requestId) loading.value = false;
    }
  };

  const updateQuery = (patch: Record<string, any>) => {
    const nextQuery: Record<string, any> = {
      ...route.query,
      ...patch
    };
    Object.keys(nextQuery).forEach((key) => {
      const value = nextQuery[key];
      if (value === undefined || value === null || value === '' || (key === 'page' && Number(value) <= 1)) {
        delete nextQuery[key];
      }
    });
    router.replace({ path: '/articles/', query: nextQuery });
  };

  const submitSearch = () => {
    updateQuery({ keyword: filters.keyword.trim() || undefined, page: undefined });
  };
  const clearKeyword = () => {
    filters.keyword = '';
    updateQuery({ keyword: undefined, page: undefined });
  };
  const goCategory = (category: string) => {
    updateQuery({
      category: category || undefined,
      tag: undefined,
      page: undefined
    });
  };
  const goTag = (tag: string) => {
    updateQuery({
      tag: tag || undefined,
      page: undefined
    });
  };
  const resetFilters = () => {
    filters.category = '';
    filters.tag = '';
    filters.keyword = '';
    router.replace({ path: '/articles/' });
  };
  const goPage = (page: number) => {
    if (page === currentPage.value || page < 1 || page > pageCount.value) return;
    updateQuery({ page: page > 1 ? page : undefined });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  watch(
    () => route.query,
    async () => {
      syncFiltersFromRoute();
      await loadArticles();
    },
    { deep: true }
  );

  onMounted(async () => {
    syncFiltersFromRoute();
    await loadArticles();
  });

  const pageTitle = computed(() => {
    const suffix = filters.category
      ? `${filters.category}求职攻略`
      : filters.tag
        ? `${filters.tag}相关文章`
        : filters.keyword
          ? `${filters.keyword}相关文章`
          : '简历制作与求职攻略';
    return `${suffix} - 简历干货与求职指南 | 猫步简历`;
  });

  const pageDescription = computed(() => {
    if (filters.category) {
      return `猫步简历${filters.category}专栏，整理简历制作、求职面试与职场成长干货文章，帮助你提升求职竞争力，免费在线制作专业简历。`;
    }
    return '猫步简历求职攻略专栏：分享简历制作技巧、求职面试经验、AI 简历工具用法、模板使用指南与职场成长干货，助力求职者拿到满意 Offer。';
  });

  const canonicalPath = computed(() => {
    const params = new URLSearchParams();
    if (filters.category) params.set('category', filters.category);
    if (filters.tag) params.set('tag', filters.tag);
    if (filters.keyword) params.set('keyword', filters.keyword);
    const query = params.toString();
    return `/articles/${query ? `?${query}` : ''}`;
  });

  useSeoHead(() => ({
    title: pageTitle.value,
    description: pageDescription.value,
    keywords:
      '求职攻略,简历制作,简历技巧,求职面试,AI简历,简历模板,猫步简历,求职指南',
    path: canonicalPath.value,
    jsonLd: buildGraphJsonLd([
      {
        '@type': 'CollectionPage',
        name: pageTitle.value,
        description: pageDescription.value,
        url: absoluteUrl(canonicalPath.value),
        isPartOf: { '@type': 'WebSite', name: '猫步简历', url: absoluteUrl('/') }
      },
      buildBreadcrumbJsonLd([
        { name: '首页', href: '/' },
        { name: '求职攻略', href: '/articles/' }
      ]),
      {
        '@type': 'ItemList',
        name: '求职攻略文章列表',
        numberOfItems: articles.value.length,
        itemListElement: articles.value.map((article, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: article.title,
          url: absoluteUrl(`/articles/${encodeURIComponent(article.slug)}/`)
        }))
      }
    ])
  }));
</script>

<style lang="scss" scoped>
  .articles-page {
    min-height: 100vh;
    background: #f5f8f7;
    color: #162033;
  }

  .articles-hero {
    position: relative;
    padding: 28px 0 54px;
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

  .seo-breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 28px;
    font-size: 12px;
    color: rgba(221, 240, 235, 0.7);

    a {
      color: inherit;
      text-decoration: none;

      &:hover {
        color: #ffffff;
      }
    }
  }

  .hero-content {
    max-width: 760px;

    .hero-eyebrow {
      display: inline-flex;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.08);
      color: #8ff0d0;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.8px;
    }

    h1 {
      margin: 14px 0 12px;
      font-size: 38px;
      line-height: 1.25;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: 0.5px;
    }

    p {
      margin: 0 0 22px;
      font-size: 14px;
      line-height: 1.8;
      color: rgba(223, 243, 236, 0.78);
      word-break: normal;
    }
  }

  .hero-search {
    display: flex;
    gap: 8px;
    max-width: 620px;
    padding: 6px;
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(8px);

    input {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      color: #ffffff;
      font-size: 13px;
      padding: 0 10px;

      &::placeholder {
        color: rgba(220, 240, 234, 0.58);
      }
    }

    button {
      flex-shrink: 0;
      height: 38px;
      padding: 0 18px;
      border: none;
      border-radius: 10px;
      background: linear-gradient(135deg, #34d399, #10b981);
      color: #052e22;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.2s ease, opacity 0.2s ease;

      &:hover {
        transform: translateY(-1px);
        opacity: 0.94;
      }
    }
  }

  .hero-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 18px;
    margin-top: 18px;
    font-size: 12px;
    color: rgba(221, 240, 235, 0.72);

    strong {
      font-size: 16px;
      color: #ffffff;
      margin-right: 2px;
    }
  }

  .articles-main {
    width: 1200px;
    max-width: calc(100% - 32px);
    margin: -24px auto 60px;
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 286px;
    gap: 22px;
    align-items: start;
  }

  .articles-content {
    min-width: 0;
  }

  .filter-bar {
    padding: 16px 18px;
    margin-bottom: 18px;
    border-radius: 16px;
    background: #ffffff;
    border: 1px solid #e6eef1;
    box-shadow: 0 8px 24px rgba(10, 50, 40, 0.05);
  }

  .category-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .filter-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid #e3ebf0;
    background: #ffffff;
    color: #4b5b70;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.18s ease;

    small {
      font-size: 10px;
      opacity: 0.65;
    }

    &:hover {
      border-color: #a8dfcd;
      color: #0f9d6f;
      background: #f4fbf8;
    }

    &.active {
      border-color: transparent;
      background: linear-gradient(135deg, #10b981, #0d9488);
      color: #ffffff;
      font-weight: 700;
      box-shadow: 0 6px 14px rgba(16, 185, 129, 0.22);
    }
  }

  .active-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px dashed #e8eef2;

    .active-filter {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px 4px 10px;
      border-radius: 999px;
      background: #eef8f4;
      color: #0f766e;
      font-size: 11px;

      button {
        border: none;
        background: transparent;
        color: inherit;
        cursor: pointer;
        font-size: 14px;
        line-height: 1;
        padding: 0 2px;
      }
    }
  }

  .articles-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .article-skeleton {
    border-radius: 18px;
    background: #ffffff;
    border: 1px solid #e8eef6;
    overflow: hidden;

    .skeleton-cover {
      aspect-ratio: 16 / 9;
      background: linear-gradient(90deg, #eef2f5 25%, #f7f9fb 37%, #eef2f5 63%);
      background-size: 400% 100%;
      animation: skeleton-loading 1.4s ease infinite;
    }

    .skeleton-body {
      padding: 16px;
    }
  }

  @keyframes skeleton-loading {
    0% {
      background-position: 100% 50%;
    }
    100% {
      background-position: 0 50%;
    }
  }

  .articles-empty {
    padding: 60px 24px;
    border-radius: 18px;
    background: #ffffff;
    border: 1px solid #e8eef6;
    text-align: center;

    .empty-icon {
      font-size: 38px;
      margin-bottom: 10px;
    }

    h3 {
      margin: 0 0 8px;
      font-size: 18px;
      color: #162033;
    }

    p {
      margin: 0 auto 20px;
      max-width: 420px;
      font-size: 13px;
      line-height: 1.7;
      color: #7c8aa0;
    }

    .empty-actions {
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
      height: 38px;
      padding: 0 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
    }

    .btn-primary {
      border: none;
      background: linear-gradient(135deg, #10b981, #0d9488);
      color: #ffffff;
    }

    .btn-ghost {
      border: 1px solid #dbe5ee;
      color: #475569;
      background: #ffffff;
    }
  }

  .articles-pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 26px;

    button {
      min-width: 38px;
      height: 36px;
      padding: 0 12px;
      border-radius: 9px;
      border: 1px solid #dfe8ef;
      background: #ffffff;
      color: #475569;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.18s ease;

      &:hover:not(:disabled) {
        border-color: #a8dfcd;
        color: #0f9d6f;
      }

      &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      &.active {
        border-color: transparent;
        background: linear-gradient(135deg, #10b981, #0d9488);
        color: #ffffff;
        font-weight: 700;
      }
    }

    .page-number {
      padding: 0;
    }
  }

  .articles-sidebar {
    display: flex;
    flex-direction: column;
    gap: 16px;
    position: sticky;
    top: 76px;
  }

  .side-card {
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

  .side-categories {
    display: flex;
    flex-direction: column;
    gap: 4px;

    button {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      padding: 8px 10px;
      border: none;
      border-radius: 9px;
      background: transparent;
      color: #52627a;
      font-size: 12.5px;
      text-align: left;
      cursor: pointer;
      transition: all 0.18s ease;

      small {
        font-size: 11px;
        color: #94a3b8;
      }

      &:hover,
      &.active {
        background: #eef8f4;
        color: #0f766e;
        font-weight: 600;
      }
    }
  }

  .side-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    button {
      border: 1px solid #e7eef3;
      background: #f8fafc;
      color: #5b6b80;
      padding: 5px 9px;
      border-radius: 8px;
      font-size: 11px;
      cursor: pointer;
      transition: all 0.18s ease;

      &:hover,
      &.active {
        color: #0f9d6f;
        border-color: #b8e5d3;
        background: #eef8f4;
      }
    }
  }

  .side-cta {
    background: linear-gradient(145deg, #ecfbf4 0%, #f4fbff 100%);
    border-color: #d5f1e5;

    .cta-tag {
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

    .cta-btn {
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

    .cta-link {
      display: block;
      margin-top: 10px;
      text-align: center;
      font-size: 11px;
      color: #0f766e;
      text-decoration: none;
    }
  }

  @media screen and (max-width: 1024px) {
    .articles-main {
      grid-template-columns: minmax(0, 1fr);
    }

    .articles-sidebar {
      position: static;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .side-cta {
      grid-column: span 2;
    }
  }

  @media screen and (max-width: 768px) {
    .articles-hero {
      padding: 18px 0 44px;
    }

    .seo-breadcrumb {
      margin-bottom: 18px;
    }

    .hero-content {
      h1 {
        font-size: 26px;
        margin: 12px 0 10px;
      }

      p {
        font-size: 12.5px;
        line-height: 1.7;
        margin-bottom: 16px;
      }
    }

    .hero-search {
      flex-direction: column;
      padding: 8px;

      input {
        height: 36px;
        padding: 0 4px;
      }

      button {
        width: 100%;
      }
    }

    .hero-stats {
      gap: 10px;
      margin-top: 14px;
      font-size: 11px;
    }

    .articles-main {
      margin-top: -20px;
      margin-bottom: 40px;
      gap: 14px;
    }

    .filter-bar {
      padding: 12px;
      border-radius: 14px;
    }

    .category-chips {
      flex-wrap: nowrap;
      overflow-x: auto;
      padding-bottom: 2px;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      .filter-chip {
        flex-shrink: 0;
      }
    }

    .articles-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 14px;
    }

    .articles-sidebar {
      grid-template-columns: minmax(0, 1fr);
    }

    .side-cta {
      grid-column: span 1;
    }
  }
</style>
