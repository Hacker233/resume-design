<template>
  <section ref="templateRef" class="home-templates">
    <div class="home-templates__inner">
      <introduce-title-vue
        title="热门简历模板"
        subtitle="精选高颜值简历模板，点击即可在线制作，永久云端保存，可一键导出"
        title-color="#0f172a"
        subtitle-color="#64748b"
      />

      <div class="template-tabs" role="tablist" aria-label="简历模板分类">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          role="tab"
          class="template-tab"
          :class="{ 'is-active': activeTab === tab.key }"
          :aria-selected="activeTab === tab.key"
          @click="handleTabClick(tab)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="template-grid" :class="{ 'is-loading': loading }">
        <template v-if="templateList.length">
          <div
            v-for="(item, index) in templateList"
            :key="item._id || index"
            class="template-grid__item"
          >
            <template-card-new :card-data="item" @to-design="toDesign" />
          </div>
        </template>
        <template v-else-if="showSkeleton">
          <div v-for="index in 8" :key="index" class="template-grid__item">
            <skeleton-card />
          </div>
        </template>
        <div v-else class="template-empty">
          <p>该分类暂时没有可用模板，试试其他分类吧</p>
          <button type="button" class="template-empty__btn" @click="switchTab('')">
            查看全部模板
          </button>
        </div>
      </div>

      <div class="home-templates__more">
        <button type="button" class="template-more-btn" @click="seeMore">
          <span>查看全部模板</span>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import TemplateCardNew from '@/components/TemplateCardNew/TemplateCardNew.vue';
  import IntroduceTitleVue from './IntroduceTitle.vue';
  import { useRouter } from 'vue-router';
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import SkeletonCard from '@/components/SkeletonCard/SkeletonCard.vue';
  import { templateListAsync } from '@/http/api/createTemplate';
  import { storeToRefs } from 'pinia';
  import appStore from '@/store';
  import templates from '@/static/templates';

  interface TemplateTab {
    label: string;
    key: string;
    route?: string;
  }

  const tabs: TemplateTab[] = [
    { label: '全部', key: '' },
    { label: '实习', key: '实习简历' },
    { label: '校招', key: '校招简历' },
    { label: '社招', key: '社招简历' },
    { label: '留学', key: '留学简历' },
    { label: 'Word 模板', key: '__word__', route: '/word' },
    { label: 'PPT 模板', key: '__ppt__', route: '/ppt' }
  ];

  const { selectedModuleId } = storeToRefs(appStore.useCreateTemplateStore);
  const router = useRouter();

  const toDesign = (item: any) => {
    selectedModuleId.value = '';
    const matchedTemplate = templates.find(
      (template: any) => String(template.id) === String(item._id)
    );
    const pageName = matchedTemplate?.page;

    const buildMode = import.meta.env.VITE_BUILD_MODE || 'spa';
    if (import.meta.env.MODE !== 'development' && buildMode !== 'spa') {
      const target = pageName ? `/template/${pageName}` : `/template/${item._id}.html`;
      window.open(target, '_blank', 'noopener,noreferrer');
    } else {
      router.push({ path: `/resumedetail/${item._id}` });
    }
  };

  const templateRef = ref<any>(null);
  const scrollIntoView = () => {
    templateRef.value?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeTab = ref('');
  const loading = ref(false);
  const hasRequested = ref(false);
  const templateList = ref<Array<any>>([]);
  const templateCache = new Map<string, any[]>();
  let observer: IntersectionObserver | null = null;

  const showSkeleton = computed(
    () => loading.value || (!hasRequested.value && !templateList.value.length)
  );

  const getTemplateList = async (force = false) => {
    const key = activeTab.value || '';
    if (!force && templateCache.has(key)) {
      templateList.value = templateCache.get(key) || [];
      return;
    }
    loading.value = true;
    try {
      const params: any = {
        page: 1,
        limit: 8,
        templateStatus: 1
      };
      if (activeTab.value) params.templateUse = activeTab.value;
      const data = await templateListAsync(params);
      if (data.status === 200) {
        const list = data.data?.list || [];
        templateCache.set(key, list);
        if ((activeTab.value || '') === key) {
          templateList.value = list;
        }
      } else {
        ElMessage.error(data?.message || '模板加载失败');
      }
    } catch (_) {
      // 模板列表加载失败保留空态，避免影响首页其他区域
    } finally {
      loading.value = false;
    }
  };

  const switchTab = (key: string) => {
    if (activeTab.value === key) return;
    activeTab.value = key;
    const cached = templateCache.get(key);
    if (cached) {
      templateList.value = cached;
    } else {
      templateList.value = [];
    }
    getTemplateList();
  };

  const handleTabClick = (tab: TemplateTab) => {
    if (tab.route) {
      router.push(tab.route);
      return;
    }
    switchTab(tab.key);
  };

  const requestTemplates = () => {
    if (hasRequested.value) return;
    hasRequested.value = true;
    getTemplateList();
  };

  onMounted(() => {
    if (typeof IntersectionObserver === 'undefined') {
      requestTemplates();
      return;
    }
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          observer = null;
          requestTemplates();
        }
      },
      { rootMargin: '260px 0px' }
    );
    if (templateRef.value) observer.observe(templateRef.value);
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
  });

  const seeMore = () => {
    router.push({ name: 'Resume' });
  };

  defineExpose({ scrollIntoView });
</script>

<style lang="scss" scoped>
  .home-templates {
    width: 100%;
    padding: 78px 0 64px;
    background:
      radial-gradient(circle at 50% 0%, rgba(220, 252, 231, 0.38), transparent 42%),
      linear-gradient(180deg, #f8fbff 0%, #f1f6fb 100%);
  }

  .home-templates__inner {
    width: 100%;
    max-width: 1320px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .template-tabs {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin: -16px 0 30px;
    padding: 0 4px;
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .template-tab {
    flex-shrink: 0;
    height: 36px;
    padding: 0 16px;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.78);
    color: #526071;
    font-family: inherit;
    font-size: 13px;
    font-weight: 550;
    white-space: nowrap;
    cursor: pointer;
    transition:
      color 0.18s ease,
      background-color 0.18s ease,
      border-color 0.18s ease,
      box-shadow 0.18s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.28);
      color: #0b7f59;
    }

    &.is-active {
      border-color: transparent;
      background: linear-gradient(135deg, #0ea472, #0b8f65);
      color: #fff;
      font-weight: 650;
      box-shadow: 0 6px 16px rgba(14, 164, 114, 0.22);
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.4);
      outline-offset: 2px;
    }
  }

  .template-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 24px 20px;
    align-items: stretch;
    transition: opacity 0.2s ease;

    &.is-loading {
      opacity: 0.55;
      pointer-events: none;
    }
  }

  .template-grid__item {
    display: flex;
    justify-content: center;
    min-width: 0;

    :deep(.card-wraper) {
      width: 100%;
      max-width: 310px;
      height: auto;
      margin-bottom: 0;
      border-color: rgba(15, 23, 42, 0.07);
      border-radius: 16px;
      background: #fff;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
      overflow: hidden;
    }

    :deep(.card-wraper:hover) {
      border-color: rgba(14, 164, 114, 0.28);
      box-shadow: 0 18px 36px rgba(15, 23, 42, 0.12);
      transform: translateY(-5px);
    }

    :deep(.template-card-box) {
      height: auto;
      aspect-ratio: 300 / 400;
    }

    :deep(.template-card-box img) {
      object-fit: cover;
      object-position: top center;
    }

    :deep(.viewer-box) {
      min-height: 44px;
      padding: 8px 12px;
      box-sizing: border-box;
    }
  }

  .template-empty {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 46px 16px;
    border: 1px dashed rgba(15, 23, 42, 0.1);
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.6);
    color: #64748b;
    font-size: 13.5px;

    p {
      margin: 0;
    }
  }

  .template-empty__btn {
    height: 36px;
    padding: 0 16px;
    border: 1px solid rgba(14, 164, 114, 0.2);
    border-radius: 999px;
    background: #fff;
    color: #0b7f59;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition:
      border-color 0.18s ease,
      background-color 0.18s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.4);
      background: #ecfdf5;
    }
  }

  .home-templates__more {
    display: flex;
    justify-content: center;
    margin-top: 38px;
  }

  .template-more-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 44px;
    padding: 0 22px;
    border: 1px solid rgba(14, 164, 114, 0.2);
    border-radius: 999px;
    background: #fff;
    color: #0b7f59;
    font-family: inherit;
    font-size: 14px;
    font-weight: 650;
    cursor: pointer;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease,
      border-color 0.2s ease;

    svg {
      width: 16px;
      height: 16px;
    }

    &:hover {
      border-color: rgba(14, 164, 114, 0.4);
      box-shadow: 0 10px 24px rgba(14, 164, 114, 0.14);
      transform: translateY(-2px);
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.4);
      outline-offset: 2px;
    }
  }

  @media screen and (max-width: 1180px) {
    .template-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 860px) {
    .home-templates {
      padding: 56px 0 46px;
    }

    .home-templates__inner {
      padding: 0 16px;
    }

    .template-tabs {
      justify-content: flex-start;
      margin: -10px 0 22px;
      padding: 0 2px 2px;
    }

    .template-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px 12px;
    }
  }

  @media screen and (max-width: 560px) {
    .home-templates {
      padding: 42px 0 36px;
    }

    .home-templates__inner {
      padding: 0 12px;
    }

    .template-tab {
      height: 34px;
      padding: 0 13px;
      font-size: 12.5px;
    }

    .template-grid {
      gap: 12px 10px;
    }

    .template-grid__item {
      :deep(.card-wraper) {
        border-radius: 12px;
      }

      :deep(.viewer-box) {
        min-height: 40px;
        padding: 6px 8px;
      }
    }

    .home-templates__more {
      margin-top: 26px;
    }

    .template-more-btn {
      height: 40px;
      padding: 0 18px;
      font-size: 13px;
    }
  }
</style>
