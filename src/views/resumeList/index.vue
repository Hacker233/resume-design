<template>
  <div class="resume-page">
    <TemplateHero
      v-model:keyword="keywordInput"
      :total="heroTotal"
      :style-count="heroStyleCount"
      :showcase="showcase"
      @search="applyKeyword"
      @quick-search="quickSearch"
    />

    <main class="resume-main">
      <TemplateFilter
        :filters="filters"
        :keyword="appliedKeyword"
        :loading="facetsLoading"
        :options="filterOptions"
        @select="handleFilterSelect"
        @clear="handleFilterClear"
        @clear-keyword="handleClearKeyword"
        @reset="resetFilters"
      />

      <section ref="resultsRef" class="resume-results">
        <div class="results-head">
          <div class="results-heading">
            <h2>{{ resultTitle }}</h2>
            <p class="results-sub">
              共 <strong>{{ total }}</strong> 套简历模板
              <template v-if="hasActiveFilters"> · 已应用 {{ activeFilterCount }} 个筛选条件</template>
              <template v-else> · 支持在线编辑与高清 PDF 导出</template>
            </p>
          </div>
          <div class="sort-switch" role="tablist" aria-label="排序方式">
            <button
              type="button"
              role="tab"
              :aria-selected="sort === 'hot'"
              :class="{ active: sort === 'hot' }"
              @click="changeSort('hot')"
            >
              <el-icon><TrendCharts /></el-icon>
              <span>最受欢迎</span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="sort === 'latest'"
              :class="{ active: sort === 'latest' }"
              @click="changeSort('latest')"
            >
              <el-icon><Clock /></el-icon>
              <span>最新发布</span>
            </button>
          </div>
        </div>

        <TemplateList
          :template-list="items"
          :loading="loading"
          :error="error"
          :has-active-filters="hasActiveFilters"
          :resolve-href="resolveTemplateHref"
          :open-in-new-tab="staticBuild"
          @open="openTemplate"
          @preview="openQuickView"
          @retry="handleRetry"
          @clear="resetFilters"
        />

        <div v-if="!loading && !error && total > limit" class="pagination-wrap">
          <Pagination
            :total="total"
            :limit="limit"
            :current-page="currentPage"
            :loading="loading"
            @handle-current-change="handlePageChange"
          />
        </div>
      </section>

      <section class="resume-guide">
        <div class="guide-main">
          <span class="guide-eyebrow">RESUME GUIDE</span>
          <h2>如何挑选适合自己的简历模板？</h2>
          <p>
            一份好的简历模板不只是“好看”，更要让招聘方在几秒内快速捕捉到你的核心优势。挑选模板时，可以优先考虑目标岗位的阅读习惯：技术、金融等专业岗位适合结构清晰、信息密度高的单栏版式；设计、运营、市场等岗位可以尝试双栏或更有设计感的创意版式。
          </p>
          <p>
            确定版式后，再结合求职场景筛选：应届生与实习生应突出教育背景、实习与项目经历；社招人群则把工作经历与业绩成果放在更靠前的位置。所有模板都支持在线修改文字、调整模块顺序、更换配色与字体，并可通过 AI 润色与简历诊断进一步完善内容。
          </p>

          <div class="guide-steps">
            <div v-for="(step, index) in guideSteps" :key="step.title" class="guide-step">
              <span class="step-index">0{{ index + 1 }}</span>
              <div class="step-content">
                <h3>{{ step.title }}</h3>
                <p>{{ step.desc }}</p>
              </div>
            </div>
          </div>

          <h3 class="faq-title">常见问题</h3>
          <div class="faq-list">
            <details v-for="faq in faqs" :key="faq.q" class="faq-item">
              <summary>
                <span>{{ faq.q }}</span>
                <el-icon><ArrowDown /></el-icon>
              </summary>
              <p>{{ faq.a }}</p>
            </details>
          </div>
        </div>

        <aside class="guide-aside">
          <div class="aside-card">
            <h3>热门求职场景</h3>
            <p class="aside-sub">一键进入对应场景的精选模板</p>
            <div class="scene-list">
              <button
                v-for="scene in quickScenes"
                :key="scene.label"
                type="button"
                class="scene-item"
                @click="applyScene(scene)"
              >
                <span class="scene-info">
                  <strong>{{ scene.label }}</strong>
                  <em>{{ scene.hint }}</em>
                </span>
                <el-icon><ArrowRight /></el-icon>
              </button>
            </div>
          </div>

          <div class="aside-ai">
            <span class="ai-icon">
              <el-icon><MagicStick /></el-icon>
            </span>
            <h3>没有思路？让 AI 帮你写</h3>
            <p>输入目标岗位与经历亮点，AI 智能生成一份结构完整、重点突出的专业简历。</p>
            <button type="button" class="ai-btn" @click="goAiGenerate">
              去 AI 智能生成
              <el-icon><ArrowRight /></el-icon>
            </button>
          </div>
        </aside>
      </section>
    </main>

    <FooterCom />

    <TemplateQuickView
      :visible="quickVisible"
      :items="quickItems"
      :index="quickIndex"
      :resolve-href="resolveTemplateHref"
      @close="closeQuickView"
      @change="handleQuickChange"
      @use="useTemplateFromQuickView"
      @ai="aiGenerateFromQuickView"
      @detail="detailFromQuickView"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { ArrowDown, ArrowRight, Clock, MagicStick, TrendCharts } from '@element-plus/icons-vue';
  import { storeToRefs } from 'pinia';
  import Pagination from '@/components/Pagination/pagination.vue';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import TemplateHero from './components/TemplateHero.vue';
  import TemplateFilter from './components/TemplateFilter.vue';
  import TemplateList from './components/TemplateList.vue';
  import TemplateQuickView from './components/TemplateQuickView.vue';
  import { getTemplateStyleListAsync, templateListAsync } from '@/http/api/createTemplate';
  import { templateStyleList as defaultStyleList } from '@/dictionary/createTemplate';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { openGlobalLoading } from '@/utils/common';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildFaqJsonLd,
    buildGraphJsonLd,
    useSeoHead
  } from '@/utils/seo';
  import appStore from '@/store';
  import staticTemplates from '@/static/templates';
  import {
    FILTER_KEYS,
    PAGE_LIMIT,
    isSameQuery,
    normalizeQueryRecord,
    queryValue,
    type FacetOption,
    type FilterKey,
    type SortKey,
    type TemplateFilters,
    type TemplateItem
  } from './helpers';

  const route = useRoute();
  const router = useRouter();
  const { resetResumeJson } = appStore.useCreateTemplateStore;
  const { selectedModuleId } = storeToRefs(appStore.useCreateTemplateStore);

  const filters = reactive<TemplateFilters>({
    templateStyle: '',
    templateUse: '',
    templateIndustry: '',
    templatePost: ''
  });
  const keywordInput = ref('');
  const appliedKeyword = ref('');
  const sort = ref<SortKey>('hot');
  const page = ref(1);
  const currentPage = ref(1);
  const limit = PAGE_LIMIT;
  const total = ref(0);
  const items = ref<TemplateItem[]>([]);
  const loading = ref(true);
  const error = ref('');
  const facetsLoading = ref(true);
  const heroTotal = ref(0);
  const showcase = ref<TemplateItem[]>([]);
  const allTemplates = ref<TemplateItem[]>([]);
  const styleOptions = ref<FacetOption[]>([]);
  const useOptions = ref<FacetOption[]>([]);
  const industryOptions = ref<FacetOption[]>([]);

  const resultsRef = ref<HTMLElement | null>(null);
  const quickVisible = ref(false);
  const quickIndex = ref(0);

  let requestSeq = 0;
  let searchTimer: ReturnType<typeof setTimeout> | null = null;

  const buildMode = import.meta.env.VITE_BUILD_MODE || 'spa';
  const staticBuild = import.meta.env.MODE !== 'development' && buildMode !== 'spa';
  const staticTemplateMap = new Map(
    (staticTemplates as Array<{ id: string; page?: string }>).map((item) => [
      String(item.id),
      String(item.page || '')
    ])
  );

  const resolveTemplateHref = (item: TemplateItem) => {
    if (staticBuild) {
      const pageName = staticTemplateMap.get(String(item._id));
      return pageName ? `/template/${pageName}` : `/template/${item._id}.html`;
    }
    return `/resumedetail/${item._id}`;
  };

  const resolvePublicTemplateUrl = (item: TemplateItem) => {
    const pageName = staticTemplateMap.get(String(item._id));
    return absoluteUrl(pageName ? `/template/${pageName}` : `/template/${item._id}.html`);
  };

  // ---------- 路由 query <-> 页面状态 ----------
  const stateToQuery = () => {
    const query: Record<string, string> = {};
    FILTER_KEYS.forEach((key) => {
      if (filters[key]) query[key] = filters[key];
    });
    if (appliedKeyword.value) query.keyword = appliedKeyword.value;
    if (sort.value !== 'hot') query.sort = sort.value;
    if (page.value > 1) query.page = String(page.value);
    return query;
  };

  const routeQueryRecord = () => normalizeQueryRecord(route.query || {});

  const readStateFromQuery = () => {
    const query: Record<string, any> = route.query || {};
    FILTER_KEYS.forEach((key) => {
      filters[key] = queryValue(query[key]);
    });
    const keyword = queryValue(query.keyword ?? query.q ?? '');
    keywordInput.value = keyword;
    appliedKeyword.value = keyword;
    sort.value = queryValue(query.sort) === 'latest' ? 'latest' : 'hot';
    const pageNumber = Number(queryValue(query.page));
    page.value = Number.isFinite(pageNumber) && pageNumber >= 1 ? Math.floor(pageNumber) : 1;
    currentPage.value = page.value;
  };

  const syncRoute = () => {
    const target = stateToQuery();
    if (isSameQuery(routeQueryRecord(), target)) return;
    router.replace({ path: '/resume', query: target }).catch(() => {});
  };

  // ---------- 列表请求 ----------
  const fetchList = async () => {
    const seq = ++requestSeq;
    loading.value = true;
    error.value = '';
    try {
      const params: Record<string, any> = {
        page: page.value,
        limit,
        templateStatus: 1
      };
      FILTER_KEYS.forEach((key) => {
        if (filters[key]) params[key] = filters[key];
      });
      if (appliedKeyword.value) params.keyword = appliedKeyword.value;
      if (sort.value === 'latest') params.createDate = 'desc';

      const res = normalizeApiResponse(await templateListAsync(params));
      if (seq !== requestSeq) return;
      if (res.status !== 200 || !res.data) {
        items.value = [];
        total.value = 0;
        error.value = res.message || '模板列表加载失败，请稍后重试';
        return;
      }

      const list = Array.isArray(res.data.list) ? (res.data.list as TemplateItem[]) : [];
      const count = Number(res.data.page?.count || 0);
      const maxPage = Math.max(1, Math.ceil(count / limit));
      if (!list.length && count > 0 && page.value > maxPage) {
        page.value = maxPage;
        currentPage.value = maxPage;
        syncRoute();
        await fetchList();
        return;
      }

      items.value = list;
      total.value = count;
      currentPage.value = Number(res.data.page?.currentPage || page.value);
    } catch (err: any) {
      if (seq !== requestSeq) return;
      items.value = [];
      total.value = 0;
      error.value = err?.message || '网络异常，请检查网络后重试';
    } finally {
      if (seq === requestSeq) loading.value = false;
    }
  };

  // ---------- 筛选项 / 统计信息 ----------
  const fetchAllPublishedTemplates = async (): Promise<TemplateItem[]> => {
    const firstRes = normalizeApiResponse(
      await templateListAsync({ page: 1, limit: 500, templateStatus: 1 })
    );
    if (firstRes.status !== 200 || !firstRes.data) return [];
    let list: TemplateItem[] = Array.isArray(firstRes.data.list) ? firstRes.data.list : [];
    const count = Number(firstRes.data.page?.count || list.length);
    heroTotal.value = count;
    const totalPages = Math.ceil(count / 500);
    if (totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, index) =>
          templateListAsync({ page: index + 2, limit: 500, templateStatus: 1 })
            .then(normalizeApiResponse)
            .catch(() => null)
        )
      );
      rest.forEach((pageRes) => {
        if (pageRes?.status === 200 && Array.isArray(pageRes.data?.list)) {
          list = list.concat(pageRes.data.list);
        }
      });
    }
    return list;
  };

  const buildFacetOptions = (
    all: TemplateItem[],
    categories: Array<{ value: string; label: string }>
  ) => {
    const countBy = (field: 'template_style' | 'template_use' | 'template_industry') => {
      const map = new Map<string, number>();
      all.forEach((item) => {
        const value = String(item[field] ?? '').trim();
        if (!value) return;
        map.set(value, (map.get(value) || 0) + 1);
      });
      return map;
    };
    const toOptions = (map: Map<string, number>, labelMap?: Map<string, string>) =>
      Array.from(map.entries())
        .map(([value, count]) => ({
          value,
          label: labelMap?.get(value) || value,
          count
        }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'zh-CN'));

    const styleLabelMap = new Map(categories.map((entry) => [entry.value, entry.label]));
    styleOptions.value = toOptions(countBy('template_style'), styleLabelMap);
    useOptions.value = toOptions(countBy('template_use'));
    industryOptions.value = toOptions(countBy('template_industry'));
  };

  const loadMeta = async () => {
    facetsLoading.value = true;
    try {
      const [styleRes, allTemplatesList] = await Promise.all([
        getTemplateStyleListAsync()
          .then(normalizeApiResponse)
          .catch(() => null),
        fetchAllPublishedTemplates().catch(() => [] as TemplateItem[])
      ]);

      let categories: Array<{ value: string; label: string }> = [];
      if (styleRes?.status === 200 && Array.isArray(styleRes.data)) {
        categories = styleRes.data
          .map((entry: any) => ({
            value: String(entry?.category_value ?? '').trim(),
            label: String(entry?.category_label ?? entry?.category_value ?? '').trim()
          }))
          .filter((entry: { value: string }) => entry.value);
      }
      if (!categories.length) {
        categories = Array.from(new Set(defaultStyleList)).map((value) => ({
          value,
          label: value
        }));
      }

      allTemplates.value = allTemplatesList;
      if (allTemplatesList.length) {
        heroTotal.value = Math.max(heroTotal.value, allTemplatesList.length);
        if (!showcase.value.length) showcase.value = allTemplatesList.slice(0, 3);
      }
      buildFacetOptions(allTemplatesList, categories);
    } catch (err) {
      console.error('加载简历模板筛选信息失败', err);
    } finally {
      facetsLoading.value = false;
    }
  };

  const postOptions = computed<FacetOption[]>(() => {
    const industry = filters.templateIndustry;
    const map = new Map<string, number>();
    allTemplates.value.forEach((item) => {
      if (industry && String(item.template_industry ?? '').trim() !== industry) return;
      const value = String(item.template_post ?? '').trim();
      if (!value) return;
      map.set(value, (map.get(value) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'zh-CN'));
  });

  const withActiveOption = (options: FacetOption[], active: string): FacetOption[] => {
    if (!active || options.some((option) => option.value === active)) return options;
    return [{ value: active, label: active, count: 0 }, ...options];
  };

  const filterOptions = computed(() => ({
    style: withActiveOption(styleOptions.value, filters.templateStyle),
    use: withActiveOption(useOptions.value, filters.templateUse),
    industry: withActiveOption(industryOptions.value, filters.templateIndustry),
    post: withActiveOption(postOptions.value, filters.templatePost)
  }));

  const heroStyleCount = computed(() => styleOptions.value.length);

  // ---------- 筛选 / 搜索 / 排序 ----------
  const activeFilterCount = computed(
    () =>
      FILTER_KEYS.filter((key) => Boolean(filters[key])).length +
      (appliedKeyword.value ? 1 : 0)
  );
  const hasActiveFilters = computed(() => activeFilterCount.value > 0);

  const filterSummary = computed(() => {
    const parts: string[] = [];
    if (filters.templateStyle) parts.push(`${filters.templateStyle}风格`);
    if (filters.templateUse) parts.push(filters.templateUse);
    if (filters.templateIndustry) parts.push(filters.templateIndustry);
    if (filters.templatePost) parts.push(filters.templatePost);
    return parts;
  });

  const resultTitle = computed(() => {
    const keyword = appliedKeyword.value;
    if (keyword) return `“${keyword}” 相关简历模板`;
    const parts = filterSummary.value;
    if (!parts.length) return '全部精选简历模板';
    const subject = parts.join(' · ');
    const last = parts[parts.length - 1];
    return /简历$|模板$/.test(last) ? `${subject}模板` : `${subject}简历模板`;
  });

  const seoSubject = computed(() => {
    const parts = filterSummary.value.slice();
    if (appliedKeyword.value) parts.unshift(appliedKeyword.value);
    return parts.join(' · ');
  });

  const flushKeywordInput = () => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    const next = String(keywordInput.value ?? '').trim();
    if (next !== appliedKeyword.value) {
      appliedKeyword.value = next;
      keywordInput.value = next;
    }
  };

  const applyFilterChange = () => {
    page.value = 1;
    currentPage.value = 1;
    syncRoute();
    fetchList();
  };

  const handleFilterSelect = (key: FilterKey, value: string) => {
    flushKeywordInput();
    if (key === 'templateIndustry') {
      if (!value) {
        const changed = Boolean(filters.templateIndustry || filters.templatePost);
        filters.templateIndustry = '';
        filters.templatePost = '';
        if (changed) applyFilterChange();
        return;
      }
      filters.templateIndustry = filters.templateIndustry === value ? '' : value;
      filters.templatePost = '';
      applyFilterChange();
      return;
    }
    const nextValue = !value || filters[key] === value ? '' : value;
    if (filters[key] === nextValue) return;
    filters[key] = nextValue;
    applyFilterChange();
  };

  const handleFilterClear = (key: FilterKey) => {
    flushKeywordInput();
    if (!filters[key] && !(key === 'templateIndustry' && filters.templatePost)) return;
    filters[key] = '';
    if (key === 'templateIndustry') filters.templatePost = '';
    applyFilterChange();
  };

  const handleClearKeyword = () => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    keywordInput.value = '';
    if (!appliedKeyword.value) return;
    appliedKeyword.value = '';
    applyFilterChange();
  };

  const applyKeyword = (value?: string) => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    const hasValue = value !== undefined;
    const next = String(hasValue ? value : keywordInput.value ?? '').trim();
    if (hasValue) keywordInput.value = next;
    if (next === appliedKeyword.value) return;
    appliedKeyword.value = next;
    applyFilterChange();
  };

  const quickSearch = (word: string) => {
    keywordInput.value = word;
    applyKeyword(word);
  };

  const resetFilters = () => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    if (!hasActiveFilters.value) return;
    FILTER_KEYS.forEach((key) => {
      filters[key] = '';
    });
    keywordInput.value = '';
    appliedKeyword.value = '';
    applyFilterChange();
  };

  watch(keywordInput, (value) => {
    const next = String(value ?? '').trim();
    if (next === appliedKeyword.value) {
      if (searchTimer) {
        clearTimeout(searchTimer);
        searchTimer = null;
      }
      return;
    }
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      searchTimer = null;
      applyKeyword();
    }, 420);
  });

  const changeSort = (next: SortKey) => {
    if (sort.value === next) return;
    flushKeywordInput();
    sort.value = next;
    applyFilterChange();
  };

  const scrollToResults = () => {
    nextTick(() => {
      const root = resultsRef.value;
      if (!root) return;
      const top = root.getBoundingClientRect().top + window.pageYOffset - 82;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  };

  const handlePageChange = (nextPage: number) => {
    if (!Number.isFinite(nextPage) || nextPage < 1 || nextPage === page.value) return;
    flushKeywordInput();
    page.value = nextPage;
    currentPage.value = nextPage;
    syncRoute();
    fetchList();
    scrollToResults();
  };

  const handleRetry = () => {
    if (!allTemplates.value.length) loadMeta();
    fetchList();
  };

  watch(
    () => route.query,
    () => {
      if (route.name !== 'Resume') return;
      if (isSameQuery(routeQueryRecord(), stateToQuery())) return;
      if (searchTimer) {
        clearTimeout(searchTimer);
        searchTimer = null;
      }
      readStateFromQuery();
      fetchList();
    }
  );

  readStateFromQuery();

  onMounted(() => {
    loadMeta();
    fetchList();
  });

  onBeforeUnmount(() => {
    requestSeq += 1;
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
  });

  // ---------- 跳转与快速预览 ----------
  const quickItems = computed(() => items.value);

  const openTemplate = (item: TemplateItem) => {
    if (!item?._id) return;
    selectedModuleId.value = '';
    if (staticBuild) {
      window.open(resolveTemplateHref(item), '_blank', 'noopener');
      return;
    }
    router.push({ path: `/resumedetail/${item._id}` });
  };

  const openQuickView = (item: TemplateItem) => {
    const index = items.value.findIndex((entry) => String(entry._id) === String(item._id));
    quickIndex.value = index >= 0 ? index : 0;
    quickVisible.value = true;
  };

  const closeQuickView = () => {
    quickVisible.value = false;
  };

  const handleQuickChange = (index: number) => {
    quickIndex.value = index;
  };

  const useTemplateFromQuickView = (item: TemplateItem) => {
    if (!item?._id) return;
    quickVisible.value = false;
    selectedModuleId.value = '';
    resetResumeJson();
    openGlobalLoading();
    router.push({ path: `/designResume/${item._id}` });
  };

  const aiGenerateFromQuickView = (item: TemplateItem) => {
    if (!item?._id) return;
    quickVisible.value = false;
    router.push({ path: '/generateAiResume', query: { templateId: item._id } });
  };

  const detailFromQuickView = (item: TemplateItem) => {
    quickVisible.value = false;
    openTemplate(item);
  };

  const goAiGenerate = () => {
    router.push('/generateAiResume');
  };

  // ---------- 页面运营内容 ----------
  const guideSteps = [
    {
      title: '按场景筛选模板',
      desc: '用风格、用途、行业与职业快速缩小范围，也可以直接搜索岗位关键词。'
    },
    {
      title: '在线编辑与 AI 优化',
      desc: '替换个人信息与经历，自由调整模块顺序、配色与字体，随时用 AI 润色表达。'
    },
    {
      title: '预览并导出 PDF',
      desc: '确认排版无误后一键导出高清 PDF，直接投递心仪岗位。'
    }
  ];

  const quickScenes: Array<{
    label: string;
    hint: string;
    query: Partial<TemplateFilters>;
  }> = [
    { label: '校招简历', hint: '应届生首选', query: { templateUse: '校招简历' } },
    { label: '社招简历', hint: '跳槽涨薪', query: { templateUse: '社招简历' } },
    { label: '实习简历', hint: '在校实习', query: { templateUse: '实习简历' } },
    { label: '互联网通信', hint: '技术 / 产品 / 设计', query: { templateIndustry: '互联网通信' } },
    { label: '产品经理', hint: '热门岗位', query: { templatePost: '产品经理' } },
    { label: '前端开发', hint: '技术岗位', query: { templatePost: '前端开发' } }
  ];

  const faqs = [
    {
      q: '猫步简历的简历模板可以免费使用吗？',
      a: '可以。你可以免费挑选模板并在线编辑内容、导出高清 PDF；部分高级模板或 AI 增值功能可能需要会员权限，具体以页面提示为准。'
    },
    {
      q: '如何根据岗位挑选合适的简历模板？',
      a: '先按用途（校招、社招、实习、留学）缩小范围，再结合行业与目标岗位筛选。技术岗建议选择单栏、信息层级清晰的模板突出项目经历；设计、运营等岗位可以选择双栏或更有设计感的版式。'
    },
    {
      q: '在线编辑后还可以更换模板或修改样式吗？',
      a: '可以。模板中的文字、模块顺序、配色、字体与间距都可以在在线编辑器中自由调整，也可以随时切换其他模板重新排版，并支持 AI 润色与简历诊断。'
    },
    {
      q: '支持导出 Word 格式的简历吗？',
      a: '在线制作目前支持导出高清 PDF 简历，排版稳定、适配主流招聘系统；如需可编辑的 Word 文档，可前往 Word 模板库选择 .docx 模板下载。'
    }
  ];

  const applyScene = (scene: { label: string; hint: string; query: Partial<TemplateFilters> }) => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    FILTER_KEYS.forEach((key) => {
      filters[key] = '';
    });
    Object.assign(filters, scene.query || {});
    keywordInput.value = '';
    appliedKeyword.value = '';
    page.value = 1;
    currentPage.value = 1;
    syncRoute();
    fetchList();
    scrollToResults();
  };

  // ---------- SEO ----------
  useSeoHead(() => {
    const keyword = appliedKeyword.value;
    const subject = seoSubject.value;
    const subjectLabel = subject
      ? /简历$|模板$/.test(subject)
        ? `${subject}模板`
        : `${subject}简历模板`
      : '';
    const title = keyword
      ? `“${keyword}”简历模板_免费简历模板在线制作与下载 | 猫步简历`
      : subjectLabel
        ? `${subjectLabel}_免费在线制作与PDF下载 | 猫步简历`
        : '精选简历模板_免费简历模板在线制作与下载 | 猫步简历';
    const description = keyword
      ? `猫步简历为你找到与“${keyword}”相关的简历模板，覆盖校招、社招、实习等求职场景，支持在线编辑、AI润色与高清PDF导出。`
      : subjectLabel
        ? `精选${subjectLabel}，支持在线编辑、AI润色、一键排版与高清PDF导出，助你快速制作专业简历。`
        : `猫步简历精选 ${heroTotal.value || '多'} 套免费在线简历模板，覆盖校招、社招、实习、留学等场景，支持在线编辑、AI润色与高清PDF导出。`;
    const keywords = [
      keyword,
      subject,
      '简历模板',
      '免费简历模板',
      '简历模板在线制作',
      '个人简历模板',
      '应届生简历模板',
      '求职简历模板',
      '猫步简历'
    ]
      .filter(Boolean)
      .join(',');
    const canonical = absoluteUrl('/resume');
    const itemList = items.value.map((item, index) => ({
      '@type': 'ListItem',
      position: (page.value - 1) * limit + index + 1,
      name: item.template_title || '简历模板',
      url: resolvePublicTemplateUrl(item)
    }));

    return {
      title,
      description,
      keywords,
      path: '/resume',
      canonical,
      jsonLd: buildGraphJsonLd([
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonical,
          isPartOf: { '@type': 'WebSite', name: '猫步简历', url: absoluteUrl('/') }
        },
        buildBreadcrumbJsonLd([
          { name: '首页', href: '/' },
          { name: '简历模板', href: '/resume' }
        ]),
        {
          '@type': 'ItemList',
          name: resultTitle.value,
          numberOfItems: items.value.length,
          itemListElement: itemList
        },
        buildFaqJsonLd(faqs)
      ])
    };
  });
</script>

<style scoped lang="scss">
  .resume-page {
    width: 100%;
    min-height: 100vh;
    padding-bottom: 10px;
    background: linear-gradient(180deg, #f3f7f8 0%, #f7f9fc 46%, #f8fafc 100%);
    box-sizing: border-box;
  }

  .resume-main {
    position: relative;
    z-index: 5;
    width: calc(100% - 40px);
    max-width: 1224px;
    margin: -30px auto 0;
    box-sizing: border-box;
  }

  .resume-results {
    margin-top: 24px;
  }

  .results-head {
    position: sticky;
    top: 65px;
    z-index: 30;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
    padding: 12px 18px;
    border: 1px solid #e6edf4;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(12px);
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
    box-sizing: border-box;
  }

  .results-heading {
    min-width: 0;

    h2 {
      margin: 0 0 3px;
      font-size: 19px;
      line-height: 1.4;
      font-weight: 800;
      color: #0f172a;
      overflow-wrap: anywhere;
    }
  }

  .results-sub {
    margin: 0;
    font-size: 12.5px;
    color: #94a3b8;
    line-height: 1.5;

    strong {
      color: #0f9f7f;
      font-size: 14px;
      font-weight: 800;
    }
  }

  .sort-switch {
    display: inline-flex;
    flex-shrink: 0;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: #eef2f7;

    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 6px 12px;
      border: none;
      border-radius: 9px;
      background: transparent;
      color: #64748b;
      font-size: 12.5px;
      font-weight: 500;
      font-family: inherit;
      white-space: nowrap;
      cursor: pointer;
      transition: all 0.18s ease;

      .el-icon {
        font-size: 14px;
      }

      &:hover {
        color: #0b7a66;
      }

      &.active {
        background: #fff;
        color: #0f9f7f;
        font-weight: 700;
        box-shadow: 0 3px 8px rgba(15, 23, 42, 0.08);
      }
    }
  }

  .pagination-wrap {
    margin-top: 6px;
    padding: 6px 0 4px;
  }

  /* ---------- 指南与常见问题 ---------- */
  .resume-guide {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 328px;
    align-items: start;
    gap: 20px;
    margin-top: 30px;
  }

  .guide-main {
    padding: 28px 30px;
    border: 1px solid #e6edf4;
    border-radius: 22px;
    background: #fff;
    box-shadow: 0 12px 30px rgba(15, 23, 42, 0.05);
    box-sizing: border-box;

    > h2 {
      margin: 6px 0 12px;
      font-size: 21px;
      line-height: 1.4;
      font-weight: 800;
      color: #0f172a;
    }

    > p {
      margin: 0 0 10px;
      font-size: 13.5px;
      line-height: 1.9;
      color: #475569;
    }
  }

  .guide-eyebrow {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 999px;
    background: #ecfdf5;
    color: #0f766e;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1px;
  }

  .guide-steps {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin: 18px 0 22px;
  }

  .guide-step {
    padding: 14px 15px;
    border: 1px solid #eaf2f0;
    border-radius: 14px;
    background: #f8fbfb;
  }

  .step-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px 8px;
    border-radius: 999px;
    background: #e3f5f0;
    color: #0f8a70;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .step-content {
    h3 {
      margin: 7px 0 4px;
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
    }

    p {
      margin: 0;
      font-size: 12px;
      line-height: 1.75;
      color: #64748b;
    }
  }

  .faq-title {
    margin: 0 0 10px;
    font-size: 16px;
    font-weight: 800;
    color: #0f172a;
  }

  .faq-list {
    display: grid;
    gap: 8px;
  }

  .faq-item {
    border: 1px solid #e8edf4;
    border-radius: 12px;
    background: #fbfcfe;
    transition: border-color 0.18s ease;

    summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 14px;
      color: #1e293b;
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.5;
      cursor: pointer;
      list-style: none;

      &::-webkit-details-marker {
        display: none;
      }

      .el-icon {
        flex-shrink: 0;
        font-size: 13px;
        color: #94a3b8;
        transition: transform 0.2s ease, color 0.2s ease;
      }
    }

    &[open] {
      border-color: #cdebe3;
      background: #fbfefd;

      summary .el-icon {
        color: #0f9f7f;
        transform: rotate(180deg);
      }
    }

    p {
      margin: 0;
      padding: 0 14px 13px;
      font-size: 13px;
      line-height: 1.8;
      color: #64748b;
    }
  }

  .guide-aside {
    position: sticky;
    top: 81px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .aside-card {
    padding: 18px 18px 14px;
    border: 1px solid #e6edf4;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 12px 30px rgba(15, 23, 42, 0.05);
    box-sizing: border-box;

    h3 {
      margin: 0 0 4px;
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
    }
  }

  .aside-sub {
    margin: 0;
    font-size: 12px;
    color: #94a3b8;
  }

  .scene-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 12px;
  }

  .scene-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 12px;
    border: 1px solid #edf2f7;
    border-radius: 12px;
    background: #fbfdfe;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    transition: all 0.18s ease;

    .scene-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;

      strong {
        font-size: 13px;
        font-weight: 600;
        color: #0f172a;
      }

      em {
        font-style: normal;
        font-size: 11px;
        color: #94a3b8;
      }
    }

    > .el-icon {
      flex-shrink: 0;
      font-size: 13px;
      color: #94a3b8;
      transition: transform 0.18s ease, color 0.18s ease;
    }

    &:hover {
      border-color: #b7e4d9;
      background: #f2fbf8;

      > .el-icon {
        color: #0f9f7f;
        transform: translateX(2px);
      }
    }
  }

  .aside-ai {
    position: relative;
    overflow: hidden;
    padding: 20px;
    border-radius: 20px;
    background:
      radial-gradient(circle at 90% 0%, rgba(253, 230, 138, 0.18), transparent 42%),
      linear-gradient(140deg, #082f3d 0%, #0d5f58 100%);
    color: #fff;
    box-shadow: 0 16px 34px rgba(8, 47, 61, 0.24);
    box-sizing: border-box;

    .ai-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.14);
      color: #fcd34d;

      .el-icon {
        font-size: 19px;
      }
    }

    h3 {
      margin: 12px 0 6px;
      font-size: 16px;
      font-weight: 800;
      color: #fff;
    }

    p {
      margin: 0;
      font-size: 12.5px;
      line-height: 1.8;
      color: rgba(224, 242, 254, 0.82);
    }

    .ai-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 36px;
      margin-top: 14px;
      padding: 0 14px;
      border: none;
      border-radius: 10px;
      background: linear-gradient(120deg, #fde68a, #fbbf24);
      color: #3f2a06;
      font-size: 13px;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.18s ease;

      .el-icon {
        font-size: 12px;
      }

      &:hover {
        filter: brightness(1.04);
        transform: translateY(-1px);
      }
    }
  }

  @media (max-width: 1024px) {
    .resume-guide {
      grid-template-columns: 1fr;
    }

    .guide-aside {
      position: static;
      flex-direction: row;
      align-items: stretch;
    }

    .aside-card,
    .aside-ai {
      flex: 1;
    }
  }

  @media (max-width: 768px) {
    .resume-main {
      width: calc(100% - 24px);
      margin-top: -22px;
    }

    .resume-results {
      margin-top: 18px;
    }

    .results-head {
      position: static;
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 15px;
    }

    .results-heading h2 {
      font-size: 17px;
    }

    .sort-switch {
      width: 100%;
      box-sizing: border-box;

      button {
        flex: 1;
        padding: 7px 10px;
      }
    }

    .resume-guide {
      margin-top: 22px;
    }

    .guide-main {
      padding: 18px 16px;
      border-radius: 18px;

      > h2 {
        font-size: 18px;
      }

      > p {
        font-size: 13px;
        line-height: 1.8;
      }
    }

    .guide-steps {
      grid-template-columns: 1fr;
      margin: 14px 0 18px;
    }

    .guide-aside {
      flex-direction: column;
    }
  }
</style>
