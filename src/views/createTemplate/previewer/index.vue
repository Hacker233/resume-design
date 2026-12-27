<template>
  <div
    ref="pageWrapperRef"
    class="page-wrapper"
    :data-preview-ready="previewReady ? 'true' : 'false'"
    :data-preview-error="previewError || undefined"
  >
    <div v-if="previewError" class="preview-error-tip">{{ previewError }}</div>
    <!-- 动态渲染的组件，添加ref -->
    <component
      v-else
      :is="pageComponents[HJNewJsonStore.props.pageName]"
      ref="dynamicComponentRef"
      :preview="true"
    ></component>
    <!-- 分页线 -->
    <template v-if="lineNumber > 0 && showLine">
      <div
        v-for="index in lineNumber"
        :key="index"
        class="lines"
        :style="{ top: `${1160 * index}px` }"
      >
      </div>
    </template>
  </div>
</template>
<script setup lang="ts">
  import { storeToRefs } from 'pinia';
  import pageComponents from '@/views/createTemplate/designer/utils/registerPages';
  import appStore from '@/store';
  import { getUsertemplateAsync } from '@/http/api/createTemplate';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  defineProps<{
    showLine: boolean;
  }>();

  // 初始化JSON数据
  const { HJNewJsonStore, selectedModuleId } = storeToRefs(appStore.useCreateTemplateStore);

  // 查询用户数据
  const route = useRoute();
  const previewReady = ref(false);
  const previewError = ref('');
  const getUserTemplate = async () => {
    previewReady.value = false;
    previewError.value = '';
    try {
      const res = normalizeApiResponse(await getUsertemplateAsync(String(route.query.id || '')));
      if (res.status === 200 && res.data?.template_json) {
        HJNewJsonStore.value = res.data.template_json;
        if (!HJNewJsonStore.value.props) {
          HJNewJsonStore.value.props = { title: '', pageName: 'BasePage' } as any;
        }
        HJNewJsonStore.value.props.title =
          res.data.template_title ||
          res.data.template_json.config?.title ||
          HJNewJsonStore.value.props.title ||
          '';
        await nextTick();
        adjustPageWrapperHeight();
        previewReady.value = true;
      } else {
        previewError.value = res.message || '未找到简历数据';
      }
    } catch (error: any) {
      console.error('预览页加载简历数据失败:', error);
      previewError.value = error?.message || '加载简历数据失败';
    }
  };

  // 动态组件的 ref
  const dynamicComponentRef = ref<any>(null);

  // 点击其他区域，取消模块选中
  const initClickListen = () => {
    window.addEventListener('click', dealClick);
  };

  const getTargetNode = (ele: any, target: any): boolean => {
    if (!ele || ele === document) return false;
    return ele === target ? true : getTargetNode(ele.parentNode, target);
  };

  const dealClick = (e: MouseEvent) => {
    const dynamicComponentEl = dynamicComponentRef.value?.$el || dynamicComponentRef.value;
    const bool = getTargetNode(dynamicComponentEl, e.target);
    // 如果动态组件已渲染，并且点击目标不在该组件内
    if (bool) {
      selectedModuleId.value = ''; // 取消选中
    }
  };

  // 生命周期钩子，绑定和解绑事件监听器
  onMounted(async () => {
    initClickListen();
    if (route.query.type === 'page') {
      await getUserTemplate();
    } else {
      await nextTick();
      adjustPageWrapperHeight();
      previewReady.value = true;
    }
  });

  onBeforeUnmount(() => {
    window.removeEventListener('click', dealClick);
  });

  // 监听高度变化，绘制分割线
  const pageWrapperRef = ref<any>(null);
  const minHeight = 1160; // 最小高度 1160px
  const lineNumber = ref<number>(0);
  // 动态调整 pageWrapperRef 的高度
  const adjustPageWrapperHeight = () => {
    const pageWrapperEl = pageWrapperRef.value;
    if (pageWrapperEl) {
      // 获取元素的当前高度
      let newHeight = pageWrapperEl.scrollHeight - 4;
      // console.log('当前 scrollHeight:', newHeight, pageWrapperEl);

      // 确保高度为 1160 的倍数
      if (newHeight < minHeight) {
        newHeight = minHeight;
      } else {
        newHeight = Math.ceil(newHeight / minHeight) * minHeight;
      }
      lineNumber.value = Math.ceil(newHeight / minHeight);
      // console.log('调整 pageWrapperRef 高度为:', newHeight, lineNumber.value);
      // 设置新的高度
      pageWrapperEl.style.height = `${newHeight}px`;
    } else {
      console.error('pageWrapperRef 为 null');
    }
  };

  watch(
    () => HJNewJsonStore.value.componentsTree,
    async (newVal) => {
      if (newVal) {
        await nextTick(() => {
          adjustPageWrapperHeight();
        });
      }
    },
    {
      deep: true
    }
  );
</script>
<style lang="scss" scoped>
  .page-wrapper {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    height: auto; /* 自动调整高度 */
    transition: height 0.3s ease; // 可选，添加过渡效果
    width: 820px;
    margin: 0 auto;
    box-shadow: rgba(0, 0, 0, 0.16) 0px 10px 36px 0px, rgba(0, 0, 0, 0.06) 0px 0px 0px 1px;
    white-space: pre-line;
    .preview-error-tip {
      width: 100%;
      min-height: 1160px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      padding: 40px;
      color: #f56c6c;
      font-size: 18px;
      text-align: center;
      background: #fff;
    };
    .lines {
      z-index: 10;
      width: 820px;
      height: 4px;
      background: #f3f3f3 url(@/assets/images/paging_bg.png) center top no-repeat;
      user-select: none;
      pointer-events: none;
      position: absolute;
      display: flex;
      align-items: center;
    }
  }

  @media screen and (max-width: 1024px) {
    .page-wrapper {
      zoom: 0.82;
    }
  }

  @media screen and (max-width: 768px) {
    .page-wrapper {
      zoom: 0.8;
    }
  }

  @media screen and (max-width: 680px) {
    .page-wrapper {
      zoom: 0.68;
    }
  }

  @media screen and (max-width: 560px) {
    .page-wrapper {
      zoom: 0.55;
    }
  }

  @media screen and (max-width: 460px) {
    .page-wrapper {
      zoom: 0.46;
    }
  }

  @media screen and (max-width: 420px) {
    .page-wrapper {
      zoom: 0.42;
    }
  }

  @media screen and (max-width: 360px) {
    .page-wrapper {
      zoom: 0.39;
    }
  }

  @media screen and (max-width: 340px) {
    .page-wrapper {
      zoom: 0.34;
    }
  }
</style>
