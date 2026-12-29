<template>
  <div class="docs-page">
    <section class="docs-hero">
      <div class="hero-pattern"></div>
      <div class="hero-inner">
        <nav class="docs-breadcrumb" aria-label="面包屑">
          <a href="/">首页</a>
          <span>/</span>
          <span>项目文档</span>
        </nav>

        <div class="hero-content">
          <span class="hero-eyebrow">猫步简历 · 开源项目文档</span>
          <h1>项目文档</h1>
          <p>
            从本地启动、功能配置到生产部署，快速了解猫步简历前后端项目的使用、开发与运维指南。文档随代码持续更新。
          </p>

          <form class="hero-search" @submit.prevent="submitSearch">
            <input
              v-model="searchInput"
              type="search"
              placeholder="搜索文档，例如：部署、AI 模型、文章、源码授权"
              aria-label="搜索项目文档"
            />
            <button type="submit">搜索文档</button>
          </form>

          <div class="hero-quick-links">
            <span>常用文档：</span>
            <router-link
              v-for="doc in heroQuickLinks"
              :key="doc.slug"
              :to="`/deployDoc/${doc.slug}`"
            >
              {{ doc.title }}
            </router-link>
          </div>

          <div class="hero-stats">
            <span><strong>{{ totalDocs }}</strong> 篇文档</span>
            <span><strong>{{ DOC_CATEGORIES.length }}</strong> 个分类</span>
            <span><strong>2026.12.29</strong> 最近更新</span>
          </div>
        </div>
      </div>
    </section>

    <div class="docs-main">
      <aside class="docs-sidebar">
        <div class="side-card">
          <h3>文档分类</h3>
          <div class="side-categories">
            <button
              type="button"
              :class="{ active: !activeCategory }"
              @click="goCategory('')"
            >
              <span>全部文档</span>
              <small>{{ totalDocs }}</small>
            </button>
            <button
              v-for="category in categories"
              :key="category.id"
              type="button"
              :class="{ active: activeCategory === category.id }"
              @click="goCategory(category.id)"
            >
              <span>{{ category.name }}</span>
              <small>{{ category.count }}</small>
            </button>
          </div>
        </div>

        <div class="side-card side-quick-links">
          <h3>快速入口</h3>
          <div class="side-links">
            <router-link
              v-for="doc in quickLinks"
              :key="doc.slug"
              :to="`/deployDoc/${doc.slug}`"
            >
              {{ doc.title }}
              <span>→</span>
            </router-link>
          </div>
        </div>

        <div class="side-card side-tip">
          <span class="tip-tag">说明</span>
          <h3>如何更新项目文档？</h3>
          <p>
            文档内容维护在
            <code>src/views/deployDoc/content</code>
            目录下的 Markdown 文件中，修改后提交代码并重新构建前端即可。
          </p>
        </div>
      </aside>

      <main class="docs-content">
        <div v-if="keyword || activeCategory" class="search-summary">
          <div class="summary-text">
            <template v-if="keyword">
              搜索「<strong>{{ keyword }}</strong>」
              <template v-if="activeCategory">
                · 分类「{{ getCategoryById(activeCategory)?.name }}」
              </template>
            </template>
            <template v-else>
              分类「{{ getCategoryById(activeCategory)?.name }}」
            </template>
            <span>共 {{ filteredTotal }} 篇文档</span>
          </div>
          <button type="button" class="summary-clear" @click="resetFilters">清空筛选</button>
        </div>

        <section
          v-for="group in displayGroups"
          :key="group.id"
          class="doc-group"
        >
          <div class="doc-group-head">
            <div>
              <h2>{{ group.name }}</h2>
              <p>{{ group.description }}</p>
            </div>
            <span class="doc-group-count">{{ group.docs.length }} 篇</span>
          </div>

          <div v-if="group.docs.length" class="doc-grid">
            <router-link
              v-for="doc in group.docs"
              :key="doc.slug"
              :to="`/deployDoc/${doc.slug}`"
              class="doc-card"
            >
              <div class="doc-card-top">
                <span class="doc-card-tag">
                  {{ getCategoryById(doc.category)?.name || doc.category }}
                </span>
                <span class="doc-card-date">更新于 {{ doc.updatedAt }}</span>
              </div>
              <h3>{{ doc.title }}</h3>
              <p class="doc-card-desc">{{ doc.description }}</p>
              <div class="doc-card-footer">
                <div class="doc-card-meta">
                  <span>{{ doc.readingTime }} 分钟阅读</span>
                  <span>{{ doc.wordCount }} 字</span>
                </div>
                <span class="doc-card-arrow">查看文档 →</span>
              </div>
            </router-link>
          </div>
        </section>

        <div v-if="!displayGroups.length" class="docs-empty">
          <div class="empty-icon">📚</div>
          <h3>没有找到相关文档</h3>
          <p>可以尝试更换关键词，或清空筛选查看全部文档。</p>
          <button type="button" class="empty-btn" @click="resetFilters">查看全部文档</button>
        </div>
      </main>
    </div>

    <footer-com />
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import {
    DOC_CATEGORIES,
    DOC_QUICK_LINKS,
    DOCS,
    SORTED_DOCS,
    getCategoryById,
    getDocsByCategory,
    searchDocs,
  } from './docs';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildGraphJsonLd,
    useSeoHead,
  } from '@/utils/seo';

  const route = useRoute();
  const router = useRouter();

  const totalDocs = DOCS.length;
  const searchInput = ref('');
  const keyword = ref('');
  const activeCategory = ref('');

  const heroQuickLinks = DOC_QUICK_LINKS.slice(0, 4);
  const quickLinks = DOC_QUICK_LINKS;

  const categories = computed(() =>
    DOC_CATEGORIES.map((category) => ({
      ...category,
      count: getDocsByCategory(category.id).length,
    }))
  );

  const filteredDocs = computed(() => {
    let list = activeCategory.value
      ? getDocsByCategory(activeCategory.value)
      : SORTED_DOCS;
    if (keyword.value) {
      const matched = searchDocs(keyword.value);
      const matchedSlugs = new Set(matched.map((doc) => doc.slug));
      list = list.filter((doc) => matchedSlugs.has(doc.slug));
    }
    return list;
  });

  const filteredTotal = computed(() => filteredDocs.value.length);

  const displayGroups = computed(() => {
    if (keyword.value) {
      if (!filteredTotal.value) return [];
      return [
        {
          id: 'search',
          name: `搜索「${keyword.value}」`,
          description: `在项目文档中找到 ${filteredTotal.value} 篇相关内容`,
          docs: filteredDocs.value,
        },
      ];
    }
    const categoryList = activeCategory.value
      ? DOC_CATEGORIES.filter((item) => item.id === activeCategory.value)
      : DOC_CATEGORIES;
    return categoryList
      .map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description,
        docs: getDocsByCategory(category.id),
      }))
      .filter((group) => group.docs.length > 0);
  });

  const syncFromRoute = () => {
    keyword.value = String(route.query.keyword || '').trim();
    activeCategory.value = String(route.query.category || '').trim();
    searchInput.value = keyword.value;
  };

  const updateQuery = (patch: Record<string, any>) => {
    const nextQuery: Record<string, any> = {
      ...route.query,
      ...patch,
    };
    Object.keys(nextQuery).forEach((key) => {
      const value = nextQuery[key];
      if (value === undefined || value === null || value === '') {
        delete nextQuery[key];
      }
    });
    router.replace({ path: '/deployDoc', query: nextQuery });
  };

  const submitSearch = () => {
    updateQuery({
      keyword: searchInput.value.trim() || undefined,
    });
  };

  const goCategory = (categoryId: string) => {
    updateQuery({
      category: categoryId || undefined,
      keyword: undefined,
    });
  };

  const resetFilters = () => {
    searchInput.value = '';
    router.replace({ path: '/deployDoc' });
  };

  watch(
    () => route.query,
    () => {
      syncFromRoute();
    },
    { immediate: true, deep: true }
  );

  const pageTitle = computed(() => {
    if (keyword.value) {
      return `搜索「${keyword.value}」- 项目文档 | 猫步简历`;
    }
    if (activeCategory.value) {
      const category = getCategoryById(activeCategory.value);
      return `${category?.name || '分类文档'} - 项目文档 | 猫步简历`;
    }
    return '项目文档 - 开发与部署指南 | 猫步简历';
  });

  const pageDescription = computed(() => {
    if (keyword.value) {
      return `在猫步简历项目文档中搜索「${keyword.value}」相关的开发、配置与部署文档。`;
    }
    if (activeCategory.value) {
      const category = getCategoryById(activeCategory.value);
      return `${category?.name || '项目'}文档：${category?.description || '猫步简历开发与部署指南'} `;
    }
    return '猫步简历项目文档：涵盖本地开发环境搭建、环境变量配置、AI 模型与每日 AI 文章、源码授权令牌、文章 SEO 系统、前端构建与预渲染、Docker 部署与 Nginx 配置等完整指南。';
  });

  const canonicalPath = computed(() => {
    const params = new URLSearchParams();
    if (activeCategory.value) params.set('category', activeCategory.value);
    if (keyword.value) params.set('keyword', keyword.value);
    const query = params.toString();
    return `/deployDoc${query ? `?${query}` : ''}`;
  });

  useSeoHead(() => ({
    title: pageTitle.value,
    description: pageDescription.value,
    keywords:
      '猫步简历项目文档,部署指南,本地开发,环境变量,AI模型配置,文章SEO,源码授权,Docker部署,Nginx配置',
    path: canonicalPath.value,
    jsonLd: buildGraphJsonLd([
      {
        '@type': 'CollectionPage',
        name: pageTitle.value,
        description: pageDescription.value,
        url: absoluteUrl(canonicalPath.value),
        isPartOf: {
          '@type': 'WebSite',
          name: '猫步简历',
          url: absoluteUrl('/'),
        },
      },
      buildBreadcrumbJsonLd([
        { name: '首页', href: '/' },
        { name: '项目文档', href: '/deployDoc' },
      ]),
      {
        '@type': 'ItemList',
        name: '猫步简历项目文档',
        numberOfItems: totalDocs,
        itemListElement: SORTED_DOCS.map((doc, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: doc.title,
          url: absoluteUrl(`/deployDoc/${doc.slug}`),
        })),
      },
    ]),
  }));
</script>

<style lang="scss" scoped>
  .docs-page {
    min-height: 100vh;
    background: #f5f8f7;
    color: #162033;
  }

  .docs-hero {
    position: relative;
    padding: 28px 0 56px;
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

  .docs-breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 26px;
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
    max-width: 820px;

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
      color: rgba(223, 243, 236, 0.8);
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

  .hero-quick-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 16px;
    font-size: 12px;
    color: rgba(221, 240, 235, 0.68);

    a {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.07);
      color: rgba(236, 253, 245, 0.9);
      text-decoration: none;
      transition: all 0.18s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.16);
        color: #ffffff;
      }
    }
  }

  .hero-stats {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 20px;
    margin-top: 18px;
    font-size: 12px;
    color: rgba(221, 240, 235, 0.72);

    strong {
      font-size: 15px;
      color: #ffffff;
      margin-right: 2px;
    }
  }

  .docs-main {
    width: 1200px;
    max-width: calc(100% - 32px);
    margin: -24px auto 60px;
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: 256px minmax(0, 1fr);
    gap: 22px;
    align-items: start;
  }

  .docs-sidebar {
    display: flex;
    flex-direction: column;
    gap: 16px;
    position: sticky;
    top: 76px;
  }

  .side-card {
    padding: 18px 14px;
    border-radius: 16px;
    background: #ffffff;
    border: 1px solid #e6eef1;
    box-shadow: 0 8px 24px rgba(10, 50, 40, 0.045);

    h3 {
      margin: 0 0 12px;
      padding: 0 4px;
      font-size: 13px;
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

      &:hover {
        color: #0f766e;
        background: #f4fbf8;
      }

      &.active {
        color: #0f766e;
        background: #e8f8f1;
        font-weight: 700;
        box-shadow: inset 3px 0 0 #10b981;

        small {
          color: #0f9d6f;
        }
      }
    }
  }

  .side-links {
    display: flex;
    flex-direction: column;
    gap: 2px;

    a {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 9px;
      color: #52627a;
      font-size: 12.5px;
      text-decoration: none;
      transition: all 0.18s ease;

      span {
        color: #a8b5c5;
        font-size: 12px;
      }

      &:hover {
        color: #0f766e;
        background: #f4fbf8;

        span {
          color: #0f9d6f;
        }
      }
    }
  }

  .side-tip {
    background: linear-gradient(145deg, #ecfbf4 0%, #f4fbff 100%);
    border-color: #d5f1e5;

    .tip-tag {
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
      padding: 0;
      margin-bottom: 8px;
      font-size: 13.5px;
    }

    p {
      margin: 0;
      font-size: 12px;
      line-height: 1.7;
      color: #64748b;
      word-break: break-all;

      code {
        padding: 1px 4px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.75);
        color: #0f766e;
        font-size: 11px;
      }
    }
  }

  .docs-content {
    min-width: 0;
  }

  .search-summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 16px;
    padding: 13px 16px;
    border-radius: 14px;
    border: 1px solid #d9f0e7;
    background: linear-gradient(135deg, #f2fcf8 0%, #f5f9ff 100%);

    .summary-text {
      font-size: 13px;
      color: #475569;

      strong {
        color: #0f766e;
      }

      span {
        margin-left: 8px;
        color: #8a97a8;
        font-size: 12px;
      }
    }

    .summary-clear {
      border: 1px solid #d5e8e1;
      border-radius: 8px;
      background: #ffffff;
      color: #0f766e;
      font-size: 12px;
      padding: 6px 10px;
      cursor: pointer;

      &:hover {
        background: #e8f8f1;
      }
    }
  }

  .doc-group {
    margin-bottom: 26px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .doc-group-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;

    h2 {
      margin: 0 0 4px;
      font-size: 18px;
      font-weight: 800;
      color: #162033;
    }

    p {
      margin: 0;
      font-size: 12.5px;
      line-height: 1.6;
      color: #8a97a8;
    }

    .doc-group-count {
      flex-shrink: 0;
      padding: 3px 9px;
      border-radius: 999px;
      background: #e8f8f1;
      color: #0f766e;
      font-size: 11px;
      font-weight: 700;
    }
  }

  .doc-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .doc-card {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 18px 18px 16px;
    border-radius: 16px;
    border: 1px solid #e6eef1;
    background: #ffffff;
    text-decoration: none;
    color: inherit;
    box-shadow: 0 6px 18px rgba(10, 50, 40, 0.035);
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;

    &:hover {
      transform: translateY(-3px);
      border-color: #bfe8d8;
      box-shadow: 0 14px 30px rgba(10, 80, 60, 0.09);

      .doc-card-arrow {
        color: #0f766e;
      }

      h3 {
        color: #0f766e;
      }
    }

    .doc-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }

    .doc-card-tag {
      display: inline-flex;
      padding: 3px 8px;
      border-radius: 999px;
      background: #eef8f4;
      color: #0f766e;
      font-size: 11px;
      font-weight: 700;
    }

    .doc-card-date {
      font-size: 11px;
      color: #a0acbd;
      white-space: nowrap;
    }

    h3 {
      margin: 0 0 8px;
      font-size: 16px;
      line-height: 1.5;
      font-weight: 800;
      color: #162033;
      transition: color 0.18s ease;
    }

    .doc-card-desc {
      margin: 0 0 16px;
      font-size: 12.5px;
      line-height: 1.7;
      color: #64748b;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .doc-card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: auto;
      padding-top: 12px;
      border-top: 1px dashed #edf2f7;
    }

    .doc-card-meta {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 11px;
      color: #94a3b8;
    }

    .doc-card-arrow {
      font-size: 12px;
      font-weight: 600;
      color: #8a97a8;
      transition: color 0.18s ease;
    }
  }

  .docs-empty {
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
      margin: 0 auto 18px;
      max-width: 420px;
      font-size: 13px;
      line-height: 1.7;
      color: #7c8aa0;
    }

    .empty-btn {
      height: 38px;
      padding: 0 18px;
      border: none;
      border-radius: 10px;
      background: linear-gradient(135deg, #10b981, #0d9488);
      color: #ffffff;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
  }

  @media screen and (max-width: 1024px) {
    .docs-main {
      grid-template-columns: minmax(0, 1fr);
    }

    .docs-sidebar {
      position: static;
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 14px;

      .side-card:first-child {
        grid-row: span 2;
      }
    }

    .side-categories {
      flex-direction: row;
      flex-wrap: wrap;
    }

    .side-categories button {
      width: auto;
      padding: 7px 11px;
      border: 1px solid #e3ebf0;

      &.active {
        border-color: transparent;
        box-shadow: none;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .docs-hero {
      padding: 18px 0 44px;
    }

    .docs-breadcrumb {
      margin-bottom: 16px;
    }

    .hero-content {
      h1 {
        font-size: 28px;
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

    .hero-quick-links {
      margin-top: 12px;

      > span {
        width: 100%;
      }
    }

    .hero-stats {
      gap: 12px;
      margin-top: 14px;
      font-size: 11px;

      strong {
        font-size: 13px;
      }
    }

    .docs-main {
      margin-top: -20px;
      margin-bottom: 40px;
      gap: 14px;
    }

    .docs-sidebar {
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;

      .side-card:first-child {
        grid-row: auto;
      }
    }

    .side-card {
      padding: 14px 12px;
    }

    .side-categories {
      flex-wrap: nowrap;
      overflow-x: auto;
      padding-bottom: 2px;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      button {
        flex-shrink: 0;
        white-space: nowrap;
      }
    }

    .side-quick-links,
    .side-tip {
      display: none;
    }

    .doc-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }

    .doc-group-head {
      align-items: flex-start;

      h2 {
        font-size: 16px;
      }

      p {
        font-size: 12px;
      }
    }

    .doc-card {
      padding: 15px 14px 13px;

      h3 {
        font-size: 15px;
      }
    }
  }
</style>
