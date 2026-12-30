<template>
  <div class="resource-gallery" :class="`is-${kind}`">
    <!-- Hero -->
    <section class="gallery-hero">
      <div class="hero-shape shape-a"></div>
      <div class="hero-shape shape-b"></div>
      <div class="hero-content">
        <span class="hero-eyebrow">
          <el-icon><component :is="kind === 'word' ? Document : Monitor" /></el-icon>
          {{ eyebrow }}
        </span>
        <h1>{{ title }}</h1>
        <p>{{ subtitle }}</p>

        <div class="hero-search">
          <el-input
            v-model="keywordInput"
            class="hero-search-input"
            size="large"
            :placeholder="searchPlaceholder"
            clearable
            @keyup.enter="applyKeyword(true)"
            @clear="applyKeyword(true)"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-button class="hero-search-btn" type="primary" size="large" @click="applyKeyword(true)">
            <el-icon><Search /></el-icon>
            <span>搜索模板</span>
          </el-button>
        </div>

        <div class="hero-hot">
          <span class="hero-hot-label">热门搜索</span>
          <button
            v-for="word in hotKeywords"
            :key="word"
            type="button"
            class="hero-hot-item"
            @click="quickSearch(word)"
          >
            {{ word }}
          </button>
        </div>
      </div>

      <div class="hero-stats">
        <div class="hero-stat-card">
          <strong>{{ total }}</strong>
          <span>套精选模板</span>
        </div>
        <div class="hero-stat-card">
          <strong>{{ categoryCount }}</strong>
          <span>个场景分类</span>
        </div>
        <div class="hero-stat-card">
          <strong>{{ kind === 'word' ? 'DOCX' : 'PPTX' }}</strong>
          <span>可下载格式</span>
        </div>
      </div>
    </section>

    <!-- 筛选区 -->
    <section class="filter-panel">
      <div class="filter-row">
        <div class="filter-label">
          <el-icon><Files /></el-icon>
          <span>模板分类</span>
        </div>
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

      <div class="filter-row tags-row">
        <div class="filter-label">
          <el-icon><CollectionTag /></el-icon>
          <span>热门标签</span>
        </div>
        <div class="tag-area">
          <div class="tag-pills" :class="{ collapsed: !tagsExpanded }">
            <button
              v-for="item in tagsList"
              :key="item"
              type="button"
              class="tag-pill"
              :class="{ active: tag === item }"
              @click="selectTag(item)"
            >
              {{ item }}
            </button>
            <span v-if="!tagsList.length && !metaLoading" class="tag-empty">暂无标签</span>
          </div>
          <button
            v-if="tagsList.length > 12"
            type="button"
            class="tags-toggle"
            @click="tagsExpanded = !tagsExpanded"
          >
            {{ tagsExpanded ? '收起' : `展开全部 ${tagsList.length} 个` }}
            <el-icon><ArrowDown /></el-icon>
          </button>
        </div>
      </div>

      <div v-if="activeFilters.length" class="active-filters">
        <span class="active-label">当前筛选</span>
        <span v-for="filter in activeFilters" :key="filter.key" class="active-chip">
          {{ filter.label }}：{{ filter.value }}
          <button type="button" aria-label="移除筛选" @click="removeFilter(filter.key)">
            <el-icon><Close /></el-icon>
          </button>
        </span>
        <button type="button" class="active-clear" @click="resetFilters">清空全部</button>
      </div>
    </section>

    <!-- 结果 -->
    <section class="result-section">
      <div class="result-head">
        <div class="result-title">
          <h2>{{ resultTitle }}</h2>
          <span v-if="!loading && !error" class="result-count">共 {{ total }} 套模板</span>
        </div>
        <div class="sort-switch" role="group" aria-label="排序方式">
          <button
            type="button"
            class="sort-btn"
            :class="{ active: sort !== 'time' }"
            @click="changeSort('views')"
          >
            <el-icon><TrendCharts /></el-icon>
            <span>最受欢迎</span>
          </button>
          <button
            type="button"
            class="sort-btn"
            :class="{ active: sort === 'time' }"
            @click="changeSort('time')"
          >
            <el-icon><Clock /></el-icon>
            <span>最新发布</span>
          </button>
        </div>
      </div>

      <!-- 加载骨架 -->
      <div v-if="loading" class="resource-grid">
        <div v-for="index in limit" :key="index" class="resource-card skeleton-card">
          <div class="skeleton-cover"></div>
          <div class="skeleton-body">
            <div class="skeleton-line is-title"></div>
            <div class="skeleton-line"></div>
            <div class="skeleton-line is-short"></div>
            <div class="skeleton-tags">
              <span></span><span></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 错误 -->
      <div v-else-if="error" class="state-panel is-error">
        <div class="state-icon">
          <el-icon :size="30"><WarningFilled /></el-icon>
        </div>
        <h3>模板加载失败</h3>
        <p>{{ error }}</p>
        <el-button type="primary" plain @click="fetchList">
          <el-icon><RefreshRight /></el-icon>
          <span>重新加载</span>
        </el-button>
      </div>

      <!-- 空状态 -->
      <div v-else-if="!items.length" class="state-panel">
        <div class="state-icon">
          <el-icon :size="30"><Search /></el-icon>
        </div>
        <h3>没有找到匹配的{{ kindLabel }}模板</h3>
        <p>换个关键词，或调整分类与标签筛选后再试试。</p>
        <el-button type="primary" plain @click="resetFilters">清空筛选条件</el-button>
      </div>

      <!-- 卡片列表 -->
      <template v-else>
        <div class="resource-grid">
          <article
            v-for="item in items"
            :key="item._id"
            class="resource-card"
            tabindex="0"
            @click="openDetail(item)"
            @keydown.enter="openDetail(item)"
          >
            <div class="card-cover">
              <img
                v-if="getCover(item) && !brokenImages[item._id]"
                :src="getCover(item)"
                :alt="item.name || kindLabel + '模板'"
                loading="lazy"
                @error="markImageBroken(item._id)"
              />
              <div v-else class="cover-fallback">
                <el-icon :size="34">
                  <component :is="kind === 'word' ? Document : Monitor" />
                </el-icon>
                <span>{{ kindLabel }} 模板</span>
              </div>
              <span class="cover-type-badge">
                <el-icon><component :is="kind === 'word' ? Document : Monitor" /></el-icon>
                {{ kindLabel }}
              </span>
              <div class="cover-mask">
                <span class="mask-btn primary">
                  <el-icon><View /></el-icon>
                  查看详情
                </span>
                <button
                  type="button"
                  class="mask-btn ghost"
                  @click.stop="openNewTab(item)"
                >
                  <el-icon><TopRight /></el-icon>
                  新窗口预览
                </button>
              </div>
            </div>

            <div class="card-body">
              <h3 :title="item.name">{{ item.name || '未命名模板' }}</h3>
              <p class="card-desc" :title="item.profile">{{ item.profile || '暂无模板简介' }}</p>

              <div class="card-tags">
                <span
                  v-for="label in getCategoryLabels(item)"
                  :key="`c-${label}`"
                  class="card-tag is-category"
                >
                  {{ label }}
                </span>
                <span
                  v-for="tagItem in (item.tags || []).slice(0, 2)"
                  :key="`t-${tagItem}`"
                  class="card-tag"
                >
                  # {{ tagItem }}
                </span>
              </div>

              <div class="card-footer">
                <span class="stat-item" title="下载量">
                  <el-icon><Download /></el-icon>
                  {{ formatCount(item.downloads) }}
                </span>
                <span class="stat-item" title="浏览量">
                  <el-icon><View /></el-icon>
                  {{ formatCount(item.views) }}
                </span>
                <span class="stat-item" title="评论数">
                  <el-icon><ChatDotRound /></el-icon>
                  {{ formatCount(item.commentCount || 0) }}
                </span>
                <span class="card-more">
                  查看 <el-icon><ArrowRight /></el-icon>
                </span>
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
          @handle-current-change="handleCurrentChange"
        />
      </template>
    </section>

    <el-backtop :right="36" :bottom="72" />
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import {
    ArrowDown,
    ArrowRight,
    ChatDotRound,
    Clock,
    Close,
    CollectionTag,
    Document,
    Download,
    Files,
    Monitor,
    RefreshRight,
    Search,
    TopRight,
    TrendCharts,
    View,
    WarningFilled
  } from '@element-plus/icons-vue';
  import Pagination from '@/components/Pagination/pagination.vue';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import {
    getWordCategoryListAsync,
    getWordTemplateListAsync,
    getWordTemplateTagsListAsync
  } from '@/http/api/wordTemplate';
  import {
    getPPTCategoryListAsync,
    getPPTTemplateListAsync,
    getPPTTemplateTagsListAsync
  } from '@/http/api/pptTemplate';

  const props = withDefaults(
    defineProps<{
      kind: 'word' | 'ppt';
      eyebrow: string;
      title: string;
      subtitle: string;
      searchPlaceholder?: string;
    }>(),
    {
      searchPlaceholder: '搜索模板名称、适用岗位或标签'
    }
  );

  const router = useRouter();
  const kindLabel = computed(() => (props.kind === 'word' ? 'Word' : 'PPT'));
  const isWord = computed(() => props.kind === 'word');

  const hotKeywords = computed(() =>
    isWord.value
      ? ['简约', '应届生', '产品经理', '前端开发', '行政']
      : ['商务', '科技', '述职汇报', '答辩', '极简']
  );

  const metaLoading = ref(false);
  const categoryList = ref<Array<{ category_label: string; category_value: string }>>([
    { category_label: '全部', category_value: '' }
  ]);
  const tagsList = ref<string[]>([]);
  const tagsExpanded = ref(false);

  const category = ref('');
  const tag = ref('');
  const sort = ref<'views' | 'time'>('views');
  const keywordInput = ref('');
  const appliedKeyword = ref('');

  const page = ref(1);
  const limit = ref(12);
  const total = ref(0);
  const currentPage = ref(1);
  const items = ref<any[]>([]);
  const loading = ref(true);
  const error = ref('');
  const brokenImages = reactive<Record<string, boolean>>({});

  let listSeq = 0;
  let keywordTimer: ReturnType<typeof setTimeout> | null = null;

  const categoryCount = computed(() => Math.max(0, categoryList.value.length - 1));

  const activeFilters = computed(() => {
    const list: Array<{ key: string; label: string; value: string }> = [];
    if (category.value) {
      const matched = categoryList.value.find((item) => item.category_value === category.value);
      list.push({
        key: 'category',
        label: '分类',
        value: matched?.category_label || category.value
      });
    }
    if (tag.value) list.push({ key: 'tag', label: '标签', value: tag.value });
    if (appliedKeyword.value) list.push({ key: 'keyword', label: '关键词', value: appliedKeyword.value });
    return list;
  });

  const resultTitle = computed(() => {
    if (category.value) {
      const matched = categoryList.value.find((item) => item.category_value === category.value);
      return matched ? `${matched.category_label}${kindLabel.value}模板` : `${kindLabel.value}模板`;
    }
    if (appliedKeyword.value) return `“${appliedKeyword.value}” 相关模板`;
    if (tag.value) return `# ${tag.value} 相关模板`;
    return `全部${kindLabel.value}模板`;
  });

  const parseImageUrl = (raw: any): string => {
    if (!raw) return '';
    if (Array.isArray(raw)) {
      const first = raw[0];
      return typeof first === 'string' ? first : first?.url || '';
    }
    if (typeof raw === 'object') return raw.url || '';
    const text = String(raw).trim();
    if (!text) return '';
    if (text.startsWith('http://') || text.startsWith('https://') || text.startsWith('/')) {
      return text;
    }
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed[0]?.url || '';
      if (parsed && typeof parsed === 'object') return parsed.url || '';
      if (typeof parsed === 'string') return parsed;
    } catch (_) {
      // 非 JSON 字符串时忽略
    }
    return '';
  };

  const getCover = (item: any) => {
    if (!item) return '';
    if (isWord.value) {
      return parseImageUrl(item.previewUrl || item.cover);
    }
    return parseImageUrl(item.cover || item.previewUrl);
  };

  const markImageBroken = (id: string) => {
    if (id) brokenImages[id] = true;
  };

  const getCategoryLabels = (item: any) => {
    const ids = Array.isArray(item?.category)
      ? item.category
      : item?.category
        ? [item.category]
        : [];
    const map: Record<string, string> = {};
    categoryList.value.forEach((entry) => {
      if (entry.category_value) map[entry.category_value] = entry.category_label;
    });
    return ids
      .map((id: string) => map[id])
      .filter(Boolean)
      .slice(0, 2);
  };

  const formatCount = (value: any) => {
    const num = Number(value || 0);
    if (!Number.isFinite(num)) return '0';
    if (num >= 10000) return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}万`;
    if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    return String(num);
  };

  const loadMeta = async () => {
    metaLoading.value = true;
    try {
      const [categoryRes, tagRes] = await Promise.allSettled([
        isWord.value ? getWordCategoryListAsync() : getPPTCategoryListAsync(),
        isWord.value ? getWordTemplateTagsListAsync() : getPPTTemplateTagsListAsync()
      ]);

      if (categoryRes.status === 'fulfilled') {
        const res = normalizeApiResponse(categoryRes.value);
        if (res.status === 200 && Array.isArray(res.data)) {
          const mapped = res.data
            .map((item: any) => ({
              category_label: item.name || item.category_label || '',
              category_value: String(item._id || item.category_value || '')
            }))
            .filter((item: any) => item.category_label && item.category_value);
          categoryList.value = [{ category_label: '全部', category_value: '' }, ...mapped];
        }
      }

      if (tagRes.status === 'fulfilled') {
        const res = normalizeApiResponse(tagRes.value);
        if (res.status === 200 && Array.isArray(res.data)) {
          tagsList.value = res.data
            .map((item: any) => String(item || '').trim())
            .filter(Boolean);
        }
      }
    } catch (_) {
      // 保留“全部”分类，不影响模板列表
    } finally {
      metaLoading.value = false;
    }
  };

  const fetchList = async () => {
    const seq = ++listSeq;
    loading.value = true;
    error.value = '';
    try {
      const params: any = {
        page: page.value,
        limit: limit.value,
        sort: sort.value
      };
      if (category.value) params.category = category.value;
      if (tag.value) params.tag = tag.value;
      if (appliedKeyword.value) params.keyword = appliedKeyword.value;

      const response = isWord.value
        ? await getWordTemplateListAsync(params)
        : await getPPTTemplateListAsync(params);
      if (seq !== listSeq) return;
      const res = normalizeApiResponse(response);
      if (res.status === 200 && res.data) {
        items.value = Array.isArray(res.data.list) ? res.data.list : [];
        total.value = Number(res.data.page?.count || 0);
        currentPage.value = Number(res.data.page?.currentPage || page.value);
        // 清理旧图片失败记录
        Object.keys(brokenImages).forEach((key) => delete brokenImages[key]);
      } else {
        items.value = [];
        total.value = 0;
        error.value = res.message || '模板列表加载失败';
      }
    } catch (err: any) {
      if (seq !== listSeq) return;
      items.value = [];
      total.value = 0;
      error.value = err?.message || '网络异常，请稍后重试';
    } finally {
      if (seq === listSeq) loading.value = false;
    }
  };

  const selectCategory = (value: string) => {
    if (category.value === value) return;
    category.value = value;
    page.value = 1;
    fetchList();
  };

  const selectTag = (value: string) => {
    tag.value = tag.value === value ? '' : value;
    page.value = 1;
    fetchList();
  };

  const changeSort = (value: 'views' | 'time') => {
    if (sort.value === value) return;
    sort.value = value;
    page.value = 1;
    fetchList();
  };

  const applyKeyword = (immediate = false) => {
    if (keywordTimer) {
      clearTimeout(keywordTimer);
      keywordTimer = null;
    }
    const next = String(keywordInput.value || '').trim();
    if (!immediate && next === appliedKeyword.value) return;
    if (next === appliedKeyword.value && page.value === 1) {
      if (immediate) fetchList();
      return;
    }
    appliedKeyword.value = next;
    page.value = 1;
    fetchList();
  };

  const quickSearch = (word: string) => {
    keywordInput.value = word;
    applyKeyword(true);
  };

  watch(keywordInput, (value) => {
    if (keywordTimer) clearTimeout(keywordTimer);
    if (!String(value || '').trim()) {
      applyKeyword(true);
      return;
    }
    keywordTimer = setTimeout(() => {
      applyKeyword(false);
    }, 480);
  });

  const removeFilter = (key: string) => {
    if (key === 'category') {
      category.value = '';
    } else if (key === 'tag') {
      tag.value = '';
    } else if (key === 'keyword') {
      keywordInput.value = '';
      appliedKeyword.value = '';
    }
    page.value = 1;
    fetchList();
  };

  const resetFilters = () => {
    category.value = '';
    tag.value = '';
    sort.value = 'views';
    keywordInput.value = '';
    appliedKeyword.value = '';
    page.value = 1;
    fetchList();
  };

  const handleCurrentChange = (nextPage: number) => {
    page.value = nextPage;
    currentPage.value = nextPage;
    fetchList();
    if (typeof window !== 'undefined') {
      const top = document.querySelector('.resource-gallery')?.getBoundingClientRect().top || 0;
      window.scrollTo({ top: window.scrollY + top - 70, behavior: 'smooth' });
    }
  };

  const openDetail = (item: any) => {
    if (!item?._id) return;
    router.push({ path: `/${props.kind}Preview/${item._id}` });
  };

  const openNewTab = (item: any) => {
    if (!item?._id) return;
    const href = router.resolve({ path: `/${props.kind}Preview/${item._id}` }).href;
    window.open(href, '_blank', 'noopener');
  };

  onMounted(() => {
    loadMeta();
    fetchList();
  });

  onBeforeUnmount(() => {
    if (keywordTimer) clearTimeout(keywordTimer);
    listSeq += 1;
  });
</script>

<style lang="scss" scoped>
  .resource-gallery {
    --gallery-accent: #0f9f7f;
    --gallery-accent-2: #0e7490;
    --gallery-hero: linear-gradient(125deg, #092e3f 0%, #0b4a5f 48%, #0f766e 100%);
    --gallery-hero-glow: rgba(253, 224, 71, 0.3);
    width: 100%;
    min-height: 60vh;
    padding: 24px 0 40px;
    background:
      radial-gradient(circle at 4% 0%, rgba(45, 212, 191, 0.1), transparent 28%),
      linear-gradient(180deg, #f3f7f8 0%, #f7f9fc 50%, #f8fafc 100%);
    box-sizing: border-box;

    &.is-ppt {
      --gallery-accent: #6d5dfc;
      --gallery-accent-2: #d946ef;
      --gallery-hero: linear-gradient(125deg, #1b1747 0%, #312e81 48%, #6d28d9 100%);
      --gallery-hero-glow: rgba(244, 114, 182, 0.32);
    }
  }

  .gallery-hero,
  .filter-panel,
  .result-section {
    width: 100%;
    max-width: 1260px;
    margin-left: auto;
    margin-right: auto;
    box-sizing: border-box;
    padding-left: 18px;
    padding-right: 18px;
  }

  .gallery-hero {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
    max-width: 1224px;
    padding: 32px 34px;
    border-radius: 26px;
    background: var(--gallery-hero);
    color: #fff;
    box-shadow: 0 22px 46px rgba(15, 23, 42, 0.2);
    isolation: isolate;

    .hero-shape {
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      z-index: -1;
    }

    .shape-a {
      width: 300px;
      height: 300px;
      right: -80px;
      top: -120px;
      background: radial-gradient(circle, var(--gallery-hero-glow) 0%, transparent 68%);
    }

    .shape-b {
      width: 360px;
      height: 360px;
      left: 28%;
      bottom: -240px;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.26) 0%, transparent 68%);
    }
  }

  .hero-content {
    flex: 1;
    min-width: 0;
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

  .hero-content h1 {
    margin: 0;
    font-size: 30px;
    line-height: 1.3;
    font-weight: 700;
    letter-spacing: 0.4px;
    color: #fff;
  }

  .hero-content > p {
    margin: 8px 0 0;
    max-width: 640px;
    font-size: 13.5px;
    line-height: 1.75;
    color: rgba(240, 249, 255, 0.78);
  }

  .hero-search {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 20px;
    max-width: 560px;

    .hero-search-input {
      flex: 1;
      min-width: 0;

      :deep(.el-input__wrapper) {
        height: 46px;
        border-radius: 13px;
        background: rgba(255, 255, 255, 0.96);
        box-shadow: 0 10px 26px rgba(2, 6, 23, 0.18);
        padding: 0 14px;
      }
      :deep(.el-input__inner) {
        color: #0f172a;
        font-size: 14px;
        &::placeholder {
          color: #94a3b8;
        }
      }
      :deep(.el-input__prefix) {
        color: #64748b;
      }
    }

    .hero-search-btn {
      height: 46px;
      padding: 0 22px;
      border-radius: 13px;
      border: none;
      background: linear-gradient(120deg, #fde68a 0%, #fbbf24 100%);
      color: #3f2a06;
      font-weight: 700;
      box-shadow: 0 10px 22px rgba(251, 191, 36, 0.22);
      flex-shrink: 0;

      &:hover,
      &:focus {
        color: #3f2a06;
        filter: brightness(1.04);
      }
    }
  }

  .hero-hot {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
    font-size: 12px;

    .hero-hot-label {
      color: rgba(224, 242, 254, 0.6);
    }

    .hero-hot-item {
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.08);
      color: #e0f2fe;
      border-radius: 999px;
      padding: 3px 10px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.18s ease;
      font-family: inherit;

      &:hover {
        background: rgba(255, 255, 255, 0.18);
        border-color: rgba(255, 255, 255, 0.34);
      }
    }
  }

  .hero-stats {
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex-shrink: 0;

    .hero-stat-card {
      min-width: 144px;
      padding: 12px 14px;
      border-radius: 15px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.14);
      backdrop-filter: blur(8px);
      display: flex;
      flex-direction: column;
      gap: 2px;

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
  }

  .filter-panel {
    margin-top: 18px;
    padding-top: 18px;
    padding-bottom: 18px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e6edf4;
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.05);
    max-width: 1224px;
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
      color: var(--gallery-accent);
    }
  }

  .filter-pills,
  .tag-pills {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .filter-pill {
    border: 1px solid transparent;
    background: #f1f5f9;
    color: #475569;
    border-radius: 999px;
    padding: 5px 13px;
    font-size: 12.5px;
    cursor: pointer;
    transition: all 0.18s ease;
    font-family: inherit;
    white-space: nowrap;

    &:hover {
      color: var(--gallery-accent);
      background: #ecfdf5;
    }

    &.active {
      color: #fff;
      background: linear-gradient(120deg, var(--gallery-accent), var(--gallery-accent-2));
      box-shadow: 0 6px 14px rgba(15, 159, 127, 0.22);
    }
  }

  .is-ppt .filter-pill {
    &:hover {
      color: #6d28d9;
      background: #f5f3ff;
    }
    &.active {
      box-shadow: 0 6px 14px rgba(109, 93, 252, 0.24);
    }
  }

  .tag-area {
    flex: 1;
    min-width: 0;
  }

  .tag-pills {
    &.collapsed {
      max-height: 64px;
      overflow: hidden;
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
    transition: all 0.18s ease;
    font-family: inherit;
    white-space: nowrap;

    &:hover {
      border-color: #99f6e4;
      color: #0f766e;
      background: #f0fdfa;
    }

    &.active {
      border-color: var(--gallery-accent);
      color: #fff;
      background: var(--gallery-accent);
    }
  }

  .is-ppt .tag-pill {
    &:hover {
      border-color: #c4b5fd;
      color: #6d28d9;
      background: #f5f3ff;
    }
    &.active {
      border-color: #6d5dfc;
      background: #6d5dfc;
      color: #fff;
    }
  }

  .tag-empty {
    font-size: 12px;
    color: #94a3b8;
    padding: 4px 0;
  }

  .tags-toggle {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: 8px;
    border: none;
    background: transparent;
    color: var(--gallery-accent);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    padding: 2px 0;
    font-family: inherit;
  }

  .active-filters {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px dashed #edf2f7;
    font-size: 12px;

    .active-label {
      color: #94a3b8;
    }

    .active-chip {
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
        &:hover {
          background: #e2e8f0;
          color: #ef4444;
        }
      }
    }

    .active-clear {
      border: none;
      background: transparent;
      color: #ef4444;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      padding: 2px 4px;
      font-family: inherit;
    }
  }

  .result-section {
    margin-top: 24px;
  }

  .result-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
  }

  .result-title {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 10px;

    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.35;
    }

    .result-count {
      font-size: 12.5px;
      color: #94a3b8;
    }
  }

  .sort-switch {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: #eef2f7;
    flex-shrink: 0;

    .sort-btn {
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
      transition: all 0.18s ease;
      font-family: inherit;
      white-space: nowrap;

      &:hover {
        color: #0f172a;
      }

      &.active {
        background: #fff;
        color: var(--gallery-accent);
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

  .resource-card {
    display: flex;
    flex-direction: column;
    border-radius: 17px;
    background: #fff;
    border: 1px solid #e8edf4;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.055);
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
    outline: none;

    &:hover,
    &:focus-visible {
      transform: translateY(-4px);
      border-color: #b7e4db;
      box-shadow: 0 18px 36px rgba(15, 23, 42, 0.12);

      .cover-mask {
        opacity: 1;
      }

      .card-cover img {
        transform: scale(1.03);
      }

      .card-more {
        color: var(--gallery-accent);
      }
    }

    &:focus-visible {
      box-shadow: 0 0 0 3px rgba(15, 159, 127, 0.24), 0 18px 36px rgba(15, 23, 42, 0.12);
    }
  }

  .card-cover {
    position: relative;
    width: 100%;
    aspect-ratio: 3 / 4;
    background: linear-gradient(160deg, #eef4f7 0%, #e2ecf2 100%);
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
      transition: transform 0.3s ease;
    }

    .cover-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #94a3b8;
      font-size: 12px;
      background:
        radial-gradient(circle at 30% 20%, rgba(15, 159, 127, 0.1), transparent 40%),
        linear-gradient(160deg, #f1f5f9, #e2e8f0);
    }
  }

  .is-ppt .card-cover {
    aspect-ratio: 16 / 9;
    background: linear-gradient(160deg, #f1f0ff 0%, #e4e2fb 100%);

    .cover-fallback {
      background:
        radial-gradient(circle at 30% 20%, rgba(109, 93, 252, 0.12), transparent 40%),
        linear-gradient(160deg, #f5f3ff, #e9e7ff);
    }
  }

  .cover-type-badge {
    position: absolute;
    left: 10px;
    top: 10px;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 9px;
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.68);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    backdrop-filter: blur(6px);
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
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.14) 0%, rgba(15, 23, 42, 0.62) 100%);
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
      transition: all 0.18s ease;

      &.primary {
        background: linear-gradient(120deg, var(--gallery-accent), var(--gallery-accent-2));
        color: #fff;
        box-shadow: 0 8px 18px rgba(15, 23, 42, 0.24);
      }

      &.ghost {
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.32);
        color: #fff;
        backdrop-filter: blur(5px);
        &:hover {
          background: rgba(255, 255, 255, 0.26);
        }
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
      font-weight: 700;
      color: #0f172a;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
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

      &.is-category {
        background: #ecfdf5;
        color: #0f766e;
      }
    }
  }

  .is-ppt .card-tags .card-tag.is-category {
    background: #f5f3ff;
    color: #6d28d9;
  }

  .card-footer {
    margin-top: auto;
    padding-top: 9px;
    border-top: 1px dashed #edf2f7;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 11.5px;
    color: #94a3b8;

    .stat-item {
      display: inline-flex;
      align-items: center;
      gap: 3px;
    }

    .card-more {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      color: #94a3b8;
      font-weight: 600;
      transition: color 0.18s ease;
    }
  }

  /* 骨架 */
  .skeleton-card {
    cursor: default;

    &:hover {
      transform: none;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.055);
      border-color: #e8edf4;
    }
  }

  .skeleton-cover {
    width: 100%;
    aspect-ratio: 3 / 4;
    background: linear-gradient(100deg, #eef2f7 20%, #f8fafc 40%, #eef2f7 60%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite linear;
  }

  .is-ppt .skeleton-cover {
    aspect-ratio: 16 / 9;
  }

  .skeleton-body {
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 9px;

    .skeleton-line {
      height: 11px;
      border-radius: 999px;
      background: #eef2f7;
      width: 100%;

      &.is-title {
        height: 15px;
        width: 72%;
      }
      &.is-short {
        width: 46%;
      }
    }

    .skeleton-tags {
      display: flex;
      gap: 6px;
      margin-top: 4px;
      span {
        width: 52px;
        height: 18px;
        border-radius: 999px;
        background: #eef2f7;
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
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 56px 20px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e8edf4;
    text-align: center;

    .state-icon {
      width: 64px;
      height: 64px;
      border-radius: 20px;
      background: #f1f5f9;
      color: #64748b;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
    }

    h3 {
      margin: 0 0 6px;
      font-size: 17px;
      font-weight: 700;
      color: #1e293b;
    }

    p {
      margin: 0 0 16px;
      font-size: 13px;
      color: #64748b;
    }

    &.is-error .state-icon {
      background: #fff7ed;
      color: #ea580c;
    }
  }

  @media (max-width: 1120px) {
    .resource-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
  }

  @media (max-width: 900px) {
    .gallery-hero {
      flex-direction: column;
      align-items: stretch;
      padding: 24px 22px;
      gap: 18px;

      .hero-content h1 {
        font-size: 25px;
      }
    }

    .hero-stats {
      flex-direction: row;
      flex-wrap: wrap;

      .hero-stat-card {
        flex: 1;
        min-width: 110px;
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

    .filter-pills,
    .tag-pills,
    .tag-area {
      width: 100%;
    }

    .result-head {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }
  }

  @media (max-width: 768px) {
    .resource-gallery {
      padding: 12px 0 26px;
    }

    .gallery-hero,
    .filter-panel,
    .result-section {
      padding-left: 12px;
      padding-right: 12px;
    }

    .gallery-hero {
      border-radius: 20px;
      padding: 20px 16px;
      margin-left: 12px;
      margin-right: 12px;
      width: auto;
    }

    .filter-panel {
      margin-left: 12px;
      margin-right: 12px;
      width: auto;
      border-radius: 16px;
    }

    .hero-content h1 {
      font-size: 22px;
    }

    .hero-search {
      flex-direction: column;
      align-items: stretch;

      .hero-search-btn {
        width: 100%;
      }
    }

    .hero-stats {
      flex-wrap: nowrap;
      gap: 8px;

      .hero-stat-card {
        flex: 1;
        min-width: 0;
        padding: 10px 9px;
        strong {
          font-size: 17px;
        }
        span {
          font-size: 10.5px;
          white-space: nowrap;
        }
      }
    }

    .resource-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .resource-card {
      border-radius: 14px;
    }

    .card-body {
      padding: 10px 10px 9px;
      gap: 5px;

      h3 {
        font-size: 13px;
      }

      .card-desc {
        font-size: 11px;
        min-height: 34px;
        -webkit-line-clamp: 2;
      }
    }

    .card-footer {
      gap: 6px;
      font-size: 10.5px;
      flex-wrap: wrap;

      .card-more {
        display: none;
      }
    }

    .cover-mask {
      opacity: 1;
      background: linear-gradient(180deg, transparent 50%, rgba(15, 23, 42, 0.5) 100%);
      justify-content: flex-end;
      padding: 8px;

      .mask-btn {
        min-width: 0;
        padding: 4px 8px;
        font-size: 11px;
        border-radius: 8px;

        &.ghost {
          display: none;
        }
      }
    }

    .cover-type-badge {
      left: 7px;
      top: 7px;
      padding: 3px 6px;
      font-size: 10px;
    }

    .sort-switch {
      width: 100%;
      .sort-btn {
        flex: 1;
        justify-content: center;
      }
    }
  }

  @media (max-width: 420px) {
    .resource-grid {
      gap: 8px;
    }
    .card-desc {
      display: none;
    }
    .card-tags {
      min-height: 0;
    }
  }
</style>
