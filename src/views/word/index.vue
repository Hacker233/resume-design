<template>
  <div class="word-landing">
    <section class="word-hero">
      <div class="hero-inner">
        <span class="hero-eyebrow">
          <el-icon><Document /></el-icon>
          WORD RESUME TEMPLATES
        </span>
        <h1>Word 简历模板在线预览与下载</h1>
        <p>
          直接在线渲染 Word 简历内容，文字、排版与模块结构清晰可见，适合 SEO 收录与快速挑选模板。所有模板均可下载 .docx 可编辑文件，适配应届生、产品、运营、技术、行政等岗位。
        </p>
        <div class="hero-search">
          <el-input
            v-model="keywordInput"
            size="large"
            placeholder="搜索 Word 简历模板、岗位关键词或标签"
            clearable
            @keyup.enter="applyKeyword"
            @clear="applyKeyword"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" size="large" @click="applyKeyword">搜索模板</el-button>
        </div>
        <div class="hero-hot">
          <span>热门搜索</span>
          <button v-for="word in hotKeywords" :key="word" type="button" @click="quickSearch(word)">
            {{ word }}
          </button>
        </div>
      </div>
      <div class="hero-stats">
        <div><strong>{{ total }}</strong><span>套 Word 模板</span></div>
        <div><strong>{{ Math.max(0, categoryList.length - 1) }}</strong><span>个模板分类</span></div>
        <div><strong>DOCX</strong><span>可编辑下载</span></div>
      </div>
    </section>

    <section class="word-filter">
      <div class="filter-row">
        <span class="filter-label"><el-icon><Files /></el-icon>模板分类</span>
        <div class="filter-pills">
          <button
            v-for="item in categoryList"
            :key="item.category_value"
            type="button"
            class="filter-pill"
            :class="{ active: category === item.category_value }"
            @click="selectCategory(item.category_value)"
          >
            {{ item.category_label }}
          </button>
        </div>
      </div>
      <div class="filter-row">
        <span class="filter-label"><el-icon><CollectionTag /></el-icon>热门标签</span>
        <div class="tag-pills" :class="{ collapsed: !tagsExpanded }">
          <button
            v-for="item in visibleTags"
            :key="item"
            type="button"
            class="tag-pill"
            :class="{ active: tag === item }"
            @click="selectTag(item)"
          >
            {{ item }}
          </button>
          <span v-if="!tags.length && !metaLoading" class="muted">暂无标签</span>
        </div>
        <button v-if="tags.length > 14" type="button" class="tags-toggle" @click="tagsExpanded = !tagsExpanded">
          {{ tagsExpanded ? '收起' : `展开全部 ${tags.length} 个` }}
        </button>
      </div>
      <div v-if="category || tag || appliedKeyword" class="active-filters">
        <span>当前筛选</span>
        <span v-if="category" class="chip">
          分类：{{ currentCategoryLabel }}
          <button type="button" @click="selectCategory('')"><el-icon><Close /></el-icon></button>
        </span>
        <span v-if="tag" class="chip">
          标签：{{ tag }}
          <button type="button" @click="selectTag(tag)"><el-icon><Close /></el-icon></button>
        </span>
        <span v-if="appliedKeyword" class="chip">
          关键词：{{ appliedKeyword }}
          <button type="button" @click="clearKeyword"><el-icon><Close /></el-icon></button>
        </span>
        <button type="button" class="clear-all" @click="resetFilters">清空全部</button>
      </div>
    </section>

    <section class="word-results">
      <div class="results-head">
        <div>
          <h2>{{ resultTitle }}</h2>
          <span>共 {{ total }} 套模板，页面直接渲染 Word 简历内容</span>
        </div>
        <div class="sort-switch">
          <button type="button" :class="{ active: sort !== 'time' }" @click="changeSort('views')">
            <el-icon><TrendCharts /></el-icon>最受欢迎
          </button>
          <button type="button" :class="{ active: sort === 'time' }" @click="changeSort('time')">
            <el-icon><Clock /></el-icon>最新发布
          </button>
        </div>
      </div>

      <div v-if="loading" class="resource-grid">
        <div v-for="i in limit" :key="i" class="word-card skeleton-card">
          <div class="skeleton-cover"></div>
          <div class="skeleton-body">
            <div class="skeleton-line is-title"></div>
            <div class="skeleton-line"></div>
            <div class="skeleton-line is-short"></div>
          </div>
        </div>
      </div>

      <div v-else-if="error" class="state-panel is-error">
        <h3>Word 简历模板加载失败</h3>
        <p>{{ error }}</p>
        <el-button type="primary" plain @click="fetchList">重新加载</el-button>
      </div>

      <div v-else-if="!items.length" class="state-panel">
        <h3>没有找到匹配的 Word 简历模板</h3>
        <p>换个关键词，或调整分类与标签筛选后再试试。</p>
        <el-button type="primary" plain @click="resetFilters">清空筛选条件</el-button>
      </div>

      <template v-else>
        <div class="resource-grid">
          <article v-for="item in items" :key="item._id" class="word-card" @click="openDetail(item)">
            <div class="card-cover">
              <WordDocumentPreview
                v-if="item.htmlContent"
                :html="item.htmlContent"
                mode="thumb"
                class="card-doc-thumb"
              />
              <img
                v-else-if="coverUrl(item)"
                class="card-fallback-img"
                :src="coverUrl(item)"
                :alt="item.name || 'Word简历模板'"
                loading="lazy"
              />
              <div v-else class="cover-fallback">
                <el-icon :size="34"><Document /></el-icon>
                <span>Word 简历模板</span>
              </div>
              <span class="cover-badge">Word 模板</span>
              <div class="cover-mask">
                <span class="mask-btn primary"><el-icon><View /></el-icon>查看完整简历</span>
                <button type="button" class="mask-btn ghost" @click.stop="openNewTab(item)">
                  <el-icon><TopRight /></el-icon>新窗口预览
                </button>
              </div>
            </div>
            <div class="card-body">
              <h3 :title="item.name">
                <a :href="`/wordPreview/${item._id}`" @click.prevent="openDetail(item)">
                  {{ item.name || '未命名模板' }}
                </a>
              </h3>
              <p class="card-desc" :title="item.profile">{{ item.profile || '暂无模板简介' }}</p>
              <div class="card-tags">
                <span v-for="label in getCategoryLabels(item)" :key="`c-${label}`" class="card-tag is-cat">
                  {{ label }}
                </span>
                <span v-for="t in (item.tags || []).slice(0, 3)" :key="`t-${t}`" class="card-tag"># {{ t }}</span>
              </div>
              <div class="card-foot">
                <span><el-icon><Download /></el-icon>{{ formatCount(item.downloads) }}</span>
                <span><el-icon><View /></el-icon>{{ formatCount(item.views) }}</span>
                <span class="more">查看详情 <el-icon><ArrowRight /></el-icon></span>
              </div>
            </div>
          </article>
        </div>

        <Pagination
          v-if="total > limit"
          :total="total"
          :limit="limit"
          :current-page="currentPage"
          :loading="loading"
          @handle-current-change="handlePageChange"
        />
      </template>
    </section>

    <section class="word-seo-content">
      <h2>Word 简历模板怎么选？</h2>
      <p>
        选择 Word 简历模板时，优先考虑目标岗位的阅读习惯和个人经历篇幅。单页模板适合应届生和 1-3 年经验的求职者，重点突出教育背景、实习与项目经历；双页或多页模板适合经历较丰富的职场人士，可按工作经历、项目经验、技能证书分块展开。
      </p>
      <p>
        本页所有模板均已完成统一示例信息处理，示例姓名替换为「猫步简历」、电话与邮箱替换为统一示例，下载后请替换为个人真实信息。你可以直接在当前页面查看 Word 简历渲染内容，确认结构与内容后再下载使用。
      </p>
      <h3>常见问题</h3>
      <div class="faq-list">
        <details v-for="faq in faqs" :key="faq.q" class="faq-item">
          <summary>{{ faq.q }}</summary>
          <p>{{ faq.a }}</p>
        </details>
      </div>
    </section>

    <FooterCom />
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import {
    ArrowRight,
    Clock,
    Close,
    CollectionTag,
    Document,
    Download,
    Files,
    Search,
    TopRight,
    TrendCharts,
    View
  } from '@element-plus/icons-vue';
  import Pagination from '@/components/Pagination/pagination.vue';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import WordDocumentPreview from '@/components/WordDocumentPreview/WordDocumentPreview.vue';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { useSeoHead } from '@/utils/seo';
  import { parsePreviewUrls } from '@/utils/wordHtml';
  import {
    getWordCategoryListAsync,
    getWordTemplateListAsync,
    getWordTemplateTagsListAsync
  } from '@/http/api/wordTemplate';

  const route = useRoute();
  const router = useRouter();
  const hotKeywords = ['简约', '应届生', '产品经理', '前端开发', '表格', '英文'];

  const categoryList = ref<Array<{ category_label: string; category_value: string }>>([
    { category_label: '全部', category_value: '' }
  ]);
  const tags = ref<string[]>([]);
  const tagsExpanded = ref(false);
  const metaLoading = ref(false);

  const category = ref(String(route.query.category || ''));
  const tag = ref(String(route.query.tag || ''));
  const sort = ref<'views' | 'time'>(route.query.sort === 'time' ? 'time' : 'views');
  const keywordInput = ref(String(route.query.keyword || ''));
  const appliedKeyword = ref(String(route.query.keyword || ''));
  const page = ref(Math.max(1, Number(route.query.page) || 1));
  const limit = ref(12);
  const total = ref(0);
  const currentPage = ref(page.value);
  const items = ref<any[]>([]);
  const loading = ref(true);
  const error = ref('');
  const stats = reactive({ viewed: 0 });
  let requestSeq = 0;

  const visibleTags = computed(() => (tagsExpanded.value ? tags.value : tags.value.slice(0, 14)));
  const currentCategoryLabel = computed(
    () => categoryList.value.find((item) => item.category_value === category.value)?.category_label || category.value
  );
  const resultTitle = computed(() => {
    if (category.value) return `${currentCategoryLabel.value}Word 简历模板`;
    if (appliedKeyword.value) return `“${appliedKeyword.value}” 相关 Word 简历模板`;
    if (tag.value) return `# ${tag.value} Word 简历模板`;
    return '全部 Word 简历模板';
  });

  const faqs = [
    {
      q: 'Word 简历模板可以直接编辑吗？',
      a: '可以。本站提供的 Word 简历模板均为 .docx 可编辑文件，下载后可用 Microsoft Word 或 WPS 直接修改个人信息、教育经历、工作经历与技能证书等内容。'
    },
    {
      q: '如何在线预览 Word 简历模板内容？',
      a: '点击任意模板即可进入详情页，页面会直接渲染由 Word 文件解析生成的完整简历内容，包括文字、表格和模块结构，确认合适后再下载使用。'
    },
    {
      q: '应届生适合使用哪类 Word 简历模板？',
      a: '应届生建议选择单页、结构清晰的常规或表格简历模板，重点突出教育背景、实习经历、校园项目与技能证书，避免过多装饰影响核心信息的阅读。'
    }
  ];

  const jsonLd = computed(() => ({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Word 简历模板在线预览与下载 - 猫步简历',
        description: '直接在线预览 Word 简历内容，下载可编辑 Word 简历模板。',
        url: 'https://maobucv.com/word'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: 'https://maobucv.com/' },
          { '@type': 'ListItem', position: 2, name: 'Word简历模板', item: 'https://maobucv.com/word' }
        ]
      },
      {
        '@type': 'ItemList',
        name: 'Word简历模板列表',
        numberOfItems: items.value.length,
        itemListElement: items.value.map((item, index) => ({
          '@type': 'ListItem',
          position: (page.value - 1) * limit.value + index + 1,
          name: item.name,
          url: `https://maobucv.com/wordPreview/${item._id}`
        }))
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  }));

  useSeoHead(() => ({
    title: `${appliedKeyword.value ? `“${appliedKeyword.value}”` : category.value ? currentCategoryLabel.value : '精选'} Word 简历模板免费下载 - 可编辑 Word 简历模板 | 猫步简历`,
    description:
      '猫步简历提供可编辑 Word 简历模板，页面直接渲染 Word 简历内容，支持在线预览完整简历文字与排版。覆盖应届生、产品、运营、技术、行政等岗位，下载后可用 Word / WPS 直接编辑。',
    keywords: 'Word简历模板,简历模板,Word简历模板下载,免费简历模板,可编辑简历模板,猫步简历',
    path: '/word',
    jsonLd: jsonLd.value
  }));

  const formatCount = (value: any) => {
    const num = Number(value || 0);
    if (!Number.isFinite(num)) return '0';
    if (num >= 10000) return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}万`;
    if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    return String(num);
  };

  const coverUrl = (item: any) => parsePreviewUrls(item?.previewUrl || item?.cover)[0] || '';
  const getCategoryLabels = (item: any) => {
    const map: Record<string, string> = {};
    categoryList.value.forEach((entry) => {
      if (entry.category_value) map[entry.category_value] = entry.category_label;
    });
    const ids = Array.isArray(item?.category) ? item.category : item?.category ? [item.category] : [];
    return ids.map((id: string) => map[String(id)]).filter(Boolean).slice(0, 2);
  };

  const syncQuery = () => {
    const query: Record<string, string> = {};
    if (category.value) query.category = category.value;
    if (tag.value) query.tag = tag.value;
    if (appliedKeyword.value) query.keyword = appliedKeyword.value;
    if (sort.value !== 'views') query.sort = sort.value;
    if (page.value > 1) query.page = String(page.value);
    router.replace({ path: '/word', query }).catch(() => {});
  };

  const fetchList = async () => {
    const seq = ++requestSeq;
    loading.value = true;
    error.value = '';
    try {
      const params: any = { page: page.value, limit: limit.value, sort: sort.value };
      if (category.value) params.category = category.value;
      if (tag.value) params.tag = tag.value;
      if (appliedKeyword.value) params.keyword = appliedKeyword.value;
      const res = normalizeApiResponse(await getWordTemplateListAsync(params));
      if (seq !== requestSeq) return;
      if (res.status === 200 && res.data) {
        items.value = Array.isArray(res.data.list) ? res.data.list : [];
        total.value = Number(res.data.page?.count || 0);
        currentPage.value = Number(res.data.page?.currentPage || page.value);
      } else {
        items.value = [];
        total.value = 0;
        error.value = res.message || '模板列表加载失败';
      }
    } catch (err: any) {
      if (seq !== requestSeq) return;
      items.value = [];
      total.value = 0;
      error.value = err?.message || '网络异常，请稍后重试';
    } finally {
      if (seq === requestSeq) loading.value = false;
    }
  };

  const loadMeta = async () => {
    metaLoading.value = true;
    try {
      const [catRes, tagRes] = await Promise.allSettled([
        getWordCategoryListAsync(),
        getWordTemplateTagsListAsync()
      ]);
      if (catRes.status === 'fulfilled') {
        const res = normalizeApiResponse(catRes.value);
        if (res.status === 200 && Array.isArray(res.data)) {
          categoryList.value = [
            { category_label: '全部', category_value: '' },
            ...res.data
              .map((item: any) => ({
                category_label: String(item?.name || ''),
                category_value: String(item?._id || '')
              }))
              .filter((item: any) => item.category_label && item.category_value)
          ];
        }
      }
      if (tagRes.status === 'fulfilled') {
        const res = normalizeApiResponse(tagRes.value);
        if (res.status === 200 && Array.isArray(res.data)) {
          tags.value = res.data.map((item: any) => String(item || '').trim()).filter(Boolean);
        }
      }
    } finally {
      metaLoading.value = false;
    }
  };

  const selectCategory = (value: string) => {
    if (category.value === value) return;
    category.value = value;
    page.value = 1;
    syncQuery();
    fetchList();
  };

  const selectTag = (value: string) => {
    tag.value = tag.value === value ? '' : value;
    page.value = 1;
    syncQuery();
    fetchList();
  };

  const changeSort = (value: 'views' | 'time') => {
    if (sort.value === value) return;
    sort.value = value;
    page.value = 1;
    syncQuery();
    fetchList();
  };

  const applyKeyword = () => {
    appliedKeyword.value = String(keywordInput.value || '').trim();
    page.value = 1;
    syncQuery();
    fetchList();
  };

  const quickSearch = (word: string) => {
    keywordInput.value = word;
    applyKeyword();
  };

  const clearKeyword = () => {
    keywordInput.value = '';
    appliedKeyword.value = '';
    page.value = 1;
    syncQuery();
    fetchList();
  };

  const resetFilters = () => {
    category.value = '';
    tag.value = '';
    sort.value = 'views';
    keywordInput.value = '';
    appliedKeyword.value = '';
    page.value = 1;
    syncQuery();
    fetchList();
  };

  const handlePageChange = (next: number) => {
    page.value = next;
    currentPage.value = next;
    syncQuery();
    fetchList();
    if (typeof window !== 'undefined') {
      document.querySelector('.word-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openDetail = (item: any) => {
    if (!item?._id) return;
    router.push({ path: `/wordPreview/${item._id}` });
  };

  const openNewTab = (item: any) => {
    if (!item?._id) return;
    const href = router.resolve({ path: `/wordPreview/${item._id}` }).href;
    window.open(href, '_blank', 'noopener');
  };

  onMounted(async () => {
    await loadMeta();
    fetchList();
  });

  onBeforeUnmount(() => {
    requestSeq += 1;
  });
</script>

<style scoped lang="scss">
  .word-landing {
    width: 100%;
    min-height: 60vh;
    padding: 22px 0 0;
    background:
      radial-gradient(circle at 4% 0%, rgba(45, 212, 191, 0.12), transparent 28%),
      linear-gradient(180deg, #f3f7f8 0%, #f7f9fc 50%, #f8fafc 100%);
    box-sizing: border-box;
  }

  .word-hero,
  .word-filter,
  .word-results,
  .word-seo-content {
    width: calc(100% - 36px);
    max-width: 1224px;
    margin-left: auto;
    margin-right: auto;
    box-sizing: border-box;
  }

  .word-hero {
    position: relative;
    overflow: hidden;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 28px;
    padding: 32px 34px;
    border-radius: 26px;
    background: linear-gradient(125deg, #092e3f 0%, #0b4a5f 48%, #0f766e 100%);
    color: #fff;
    box-shadow: 0 22px 46px rgba(15, 23, 42, 0.2);

    &::before {
      content: '';
      position: absolute;
      width: 320px;
      height: 320px;
      right: -90px;
      top: -140px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(253, 224, 71, 0.26) 0%, transparent 68%);
      pointer-events: none;
    }
  }

  .hero-inner {
    flex: 1;
    min-width: 0;
    position: relative;
    z-index: 1;
  }

  .hero-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #e0f2fe;
    font-size: 12px;
    letter-spacing: 0.4px;
    margin-bottom: 12px;
  }

  .hero-inner h1 {
    margin: 0;
    font-size: 30px;
    line-height: 1.3;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #fff;
  }

  .hero-inner > p {
    margin: 8px 0 0;
    max-width: 720px;
    font-size: 13.5px;
    line-height: 1.75;
    color: rgba(240, 249, 255, 0.8);
  }

  .hero-search {
    display: flex;
    gap: 10px;
    margin-top: 20px;
    max-width: 580px;

    :deep(.el-input__wrapper) {
      height: 46px;
      border-radius: 13px;
      box-shadow: 0 10px 26px rgba(2, 6, 23, 0.18);
    }

    .el-button {
      height: 46px;
      padding: 0 22px;
      border: none;
      border-radius: 13px;
      background: linear-gradient(120deg, #fde68a 0%, #fbbf24 100%);
      color: #3f2a06;
      font-weight: 700;
    }
  }

  .hero-hot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 14px;
    font-size: 12px;

    > span {
      color: rgba(224, 242, 254, 0.62);
    }

    button {
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.08);
      color: #e0f2fe;
      border-radius: 999px;
      padding: 3px 10px;
      font-size: 12px;
      cursor: pointer;
      font-family: inherit;

      &:hover {
        background: rgba(255, 255, 255, 0.18);
      }
    }
  }

  .hero-stats {
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex-shrink: 0;
    position: relative;
    z-index: 1;

    > div {
      min-width: 144px;
      padding: 12px 14px;
      border-radius: 15px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.14);
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    strong {
      font-size: 20px;
      line-height: 1.2;
      font-weight: 800;
      color: #fef3c7;
    }

    span {
      font-size: 11.5px;
      color: rgba(224, 242, 254, 0.68);
    }
  }

  .word-filter {
    margin-top: 18px;
    padding: 16px 22px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e6edf4;
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.05);
  }

  .filter-row {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 7px 0;

    & + .filter-row {
      border-top: 1px dashed #edf2f7;
      margin-top: 4px;
      padding-top: 12px;
    }
  }

  .filter-label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    width: 96px;
    flex-shrink: 0;
    padding-top: 5px;
    font-size: 12.5px;
    font-weight: 600;
    color: #475569;

    .el-icon {
      color: #0f9f7f;
    }
  }

  .filter-pills,
  .tag-pills {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    &.collapsed {
      max-height: 64px;
      overflow: hidden;
    }
  }

  .filter-pill {
    border: 1px solid transparent;
    background: #f1f5f9;
    color: #475569;
    border-radius: 999px;
    padding: 5px 13px;
    font-size: 12.5px;
    cursor: pointer;
    font-family: inherit;
    white-space: nowrap;

    &:hover,
    &.active {
      color: #fff;
      background: linear-gradient(120deg, #0f9f7f, #0e7490);
    }
  }

  .tag-pill {
    border: 1px solid #e2e8f0;
    background: #fff;
    color: #64748b;
    border-radius: 999px;
    padding: 4px 11px;
    font-size: 12px;
    cursor: pointer;
    font-family: inherit;
    white-space: nowrap;

    &:hover,
    &.active {
      border-color: #0f9f7f;
      color: #fff;
      background: #0f9f7f;
    }
  }

  .muted {
    font-size: 12px;
    color: #94a3b8;
  }

  .tags-toggle {
    border: none;
    background: transparent;
    color: #0f9f7f;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    padding-top: 4px;
  }

  .active-filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px dashed #edf2f7;
    font-size: 12px;
    color: #94a3b8;

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px 4px 10px;
      border-radius: 999px;
      background: #f1f5f9;
      color: #334155;
      font-weight: 500;

      button {
        border: none;
        background: transparent;
        color: #64748b;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        padding: 0;
      }
    }

    .clear-all {
      border: none;
      background: transparent;
      color: #ef4444;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
  }

  .word-results {
    margin-top: 22px;
  }

  .results-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
    margin-bottom: 14px;

    h2 {
      margin: 0 0 4px;
      font-size: 20px;
      color: #0f172a;
    }

    span {
      font-size: 12.5px;
      color: #94a3b8;
    }
  }

  .sort-switch {
    display: inline-flex;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: #eef2f7;

    button {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: none;
      background: transparent;
      color: #64748b;
      font-size: 12.5px;
      font-weight: 500;
      padding: 6px 11px;
      border-radius: 9px;
      cursor: pointer;
      font-family: inherit;

      &.active {
        background: #fff;
        color: #0f9f7f;
        font-weight: 600;
        box-shadow: 0 3px 8px rgba(15, 23, 42, 0.08);
      }
    }
  }

  .resource-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 18px;
  }

  .word-card {
    display: flex;
    flex-direction: column;
    border-radius: 17px;
    background: #fff;
    border: 1px solid #e8edf4;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.055);
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;

    &:hover {
      transform: translateY(-4px);
      border-color: #b7e4db;
      box-shadow: 0 18px 36px rgba(15, 23, 42, 0.12);

      .cover-mask {
        opacity: 1;
      }
    }
  }

  .card-cover {
    position: relative;
    width: 100%;
    aspect-ratio: 3 / 4;
    overflow: hidden;
    background: #eef4f7;

    .card-doc-thumb {
      width: 100%;
      height: 100%;
    }

    .card-fallback-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }

    .cover-fallback {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #94a3b8;
      font-size: 12px;
      background: linear-gradient(160deg, #f1f5f9, #e2e8f0);
    }
  }

  .cover-badge {
    position: absolute;
    left: 10px;
    top: 10px;
    z-index: 2;
    padding: 4px 9px;
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.68);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
  }

  .cover-mask {
    position: absolute;
    inset: 0;
    z-index: 3;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px;
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.12) 0%, rgba(15, 23, 42, 0.64) 100%);
    opacity: 0;
    transition: opacity 0.2s ease;

    .mask-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-width: 112px;
      padding: 7px 14px;
      border-radius: 10px;
      font-size: 12.5px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      border: none;

      &.primary {
        background: linear-gradient(120deg, #0f9f7f, #0e7490);
        color: #fff;
      }

      &.ghost {
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.32);
        color: #fff;
      }
    }
  }

  .card-body {
    padding: 13px 14px 12px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    flex: 1;

    h3 {
      margin: 0;
      font-size: 14.5px;
      line-height: 1.45;

      a {
        color: #0f172a;
        text-decoration: none;
      }
    }

    .card-desc {
      margin: 0;
      font-size: 12px;
      line-height: 1.6;
      color: #64748b;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 38px;
    }
  }

  .card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    min-height: 22px;

    .card-tag {
      font-size: 10.5px;
      padding: 2px 7px;
      border-radius: 999px;
      background: #f1f5f9;
      color: #64748b;
      line-height: 1.5;
      max-width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      &.is-cat {
        background: #ecfdf5;
        color: #0f766e;
      }
    }
  }

  .card-foot {
    margin-top: auto;
    padding-top: 9px;
    border-top: 1px dashed #edf2f7;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 11.5px;
    color: #94a3b8;

    span {
      display: inline-flex;
      align-items: center;
      gap: 3px;
    }

    .more {
      margin-left: auto;
      color: #94a3b8;
      font-weight: 600;
    }
  }

  .skeleton-card {
    cursor: default;

    .skeleton-cover {
      aspect-ratio: 3 / 4;
      background: linear-gradient(100deg, #eef2f7 20%, #f8fafc 40%, #eef2f7 60%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite linear;
    }

    .skeleton-body {
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .skeleton-line {
      height: 11px;
      border-radius: 999px;
      background: #eef2f7;

      &.is-title {
        height: 15px;
        width: 72%;
      }
      &.is-short {
        width: 46%;
      }
    }
  }

  @keyframes shimmer {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  .state-panel {
    padding: 48px 20px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e8edf4;
    text-align: center;

    h3 {
      margin: 0 0 6px;
      font-size: 17px;
      color: #1e293b;
    }

    p {
      margin: 0 0 16px;
      font-size: 13px;
      color: #64748b;
    }
  }

  .word-seo-content {
    margin-top: 28px;
    padding: 26px 28px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e6edf4;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);

    h2 {
      margin: 0 0 10px;
      font-size: 20px;
      color: #0f172a;
    }

    h3 {
      margin: 18px 0 8px;
      font-size: 16px;
      color: #0f172a;
    }

    p {
      margin: 0 0 10px;
      font-size: 13.5px;
      line-height: 1.85;
      color: #475569;
    }

    .faq-list {
      display: grid;
      gap: 8px;
    }

    .faq-item {
      border: 1px solid #e8edf4;
      border-radius: 12px;
      padding: 12px 14px;
      background: #fbfcfe;

      summary {
        cursor: pointer;
        font-size: 13.5px;
        font-weight: 600;
        color: #1e293b;
      }

      p {
        margin: 8px 0 0;
        font-size: 13px;
        color: #64748b;
      }
    }
  }

  @media (max-width: 1120px) {
    .resource-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 900px) {
    .word-hero {
      flex-direction: column;
      align-items: stretch;
      padding: 24px 22px;
    }

    .hero-stats {
      flex-direction: row;
      flex-wrap: wrap;

      > div {
        flex: 1;
        min-width: 110px;
      }
    }
  }

  @media (max-width: 768px) {
    .word-hero,
    .word-filter,
    .word-results,
    .word-seo-content {
      width: calc(100% - 24px);
    }

    .hero-inner h1 {
      font-size: 23px;
    }

    .hero-search {
      flex-direction: column;

      .el-button {
        width: 100%;
      }
    }

    .filter-row {
      flex-direction: column;
      gap: 8px;
    }

    .filter-label {
      width: auto;
      padding-top: 0;
    }

    .results-head {
      flex-direction: column;
      align-items: flex-start;
    }

    .resource-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .card-body {
      padding: 10px 10px 9px;
    }

    .card-foot {
      flex-wrap: wrap;
      gap: 6px;
    }
  }
</style>
