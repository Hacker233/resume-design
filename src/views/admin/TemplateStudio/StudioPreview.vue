<template>
  <div ref="viewportRef" class="studio-preview-viewport">
    <div
      class="studio-preview-scaler"
      :style="{
        width: `${820 * scale}px`,
        height: `${scaledHeight}px`
      }"
    >
      <div
        ref="pageRef"
        class="studio-preview-page"
        :style="{
          width: '820px',
          transform: `scale(${scale})`,
          transformOrigin: 'top left'
        }"
      >
        <component
          :is="pageComponents[pageName]"
          :key="`${renderKey}-${pageName}`"
          :preview="true"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import { storeToRefs } from 'pinia';
  import appStore from '@/store';
  import pageComponents from '@/views/createTemplate/designer/utils/registerPages';

  const props = withDefaults(
    defineProps<{
      renderKey?: number | string;
      ready?: boolean;
    }>(),
    {
      renderKey: 0,
      ready: false
    }
  );

  const { HJNewJsonStore } = storeToRefs(appStore.useCreateTemplateStore);
  const pageName = computed(() => HJNewJsonStore.value?.props?.pageName || 'BasePage');

  const viewportRef = ref<HTMLElement | null>(null);
  const pageRef = ref<HTMLElement | null>(null);
  const scale = ref(1);
  const scaledHeight = ref(1160);
  let resizeObserver: ResizeObserver | null = null;
  let measureTimer: ReturnType<typeof setTimeout> | null = null;
  let lastViewportWidth = 0;

  const updateScale = () => {
    const el = viewportRef.value;
    if (!el) return;
    const width = el.clientWidth || el.getBoundingClientRect().width || 0;
    if (!width) return;
    lastViewportWidth = width;
    const next = Number(Math.min(1, Math.max(0.42, (width - 24) / 820)).toFixed(4));
    if (Math.abs(next - scale.value) < 0.0005) return;
    scale.value = next;
  };

  const updateHeight = () => {
    const el = pageRef.value;
    if (!el) return;
    const height = Math.max(1160, el.scrollHeight || 1160);
    const next = Math.ceil(height * scale.value);
    if (next !== scaledHeight.value) scaledHeight.value = next;
  };

  const scheduleMeasure = () => {
    if (measureTimer) clearTimeout(measureTimer);
    measureTimer = setTimeout(async () => {
      await nextTick();
      updateScale();
      updateHeight();
      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          updateHeight();
        });
      }
    }, 60);
  };

  onMounted(() => {
    updateScale();
    scheduleMeasure();
    if (typeof ResizeObserver !== 'undefined' && viewportRef.value) {
      resizeObserver = new ResizeObserver(() => {
        const width = viewportRef.value?.clientWidth || 0;
        // 预览区垂直滚动条出现/消失会改变 clientWidth，若跟着重算 scale 会造成抖动；
        // 这里只在面板真实宽度变化时更新，且忽略亚像素抖动。
        if (!width || Math.abs(width - lastViewportWidth) < 0.5) return;
        updateScale();
        updateHeight();
      });
      resizeObserver.observe(viewportRef.value);
    }
  });

  onBeforeUnmount(() => {
    if (measureTimer) clearTimeout(measureTimer);
    resizeObserver?.disconnect();
  });

  watch(
    () => [props.renderKey, props.ready, pageName.value],
    () => scheduleMeasure(),
    { flush: 'post' }
  );

  const getPageElement = () => pageRef.value;
  const getCaptureElement = () =>
    (pageRef.value?.firstElementChild as HTMLElement | null) || pageRef.value;

  defineExpose({ getPageElement, getCaptureElement, updateHeight });
</script>

<style lang="scss" scoped>
  .studio-preview-viewport {
    width: 100%;
    min-height: 320px;
    padding: 16px;
    box-sizing: border-box;
    border-radius: 14px;
    background:
      radial-gradient(circle at 18% 0%, rgba(45, 212, 191, 0.12), transparent 36%),
      #eef2f6;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: flex-start;
  }

  .studio-preview-scaler {
    position: relative;
    flex: none;
  }

  .studio-preview-page {
    position: absolute;
    top: 0;
    left: 0;
    background: #fff;
    box-shadow: 0 18px 48px rgba(15, 23, 42, 0.16);
    overflow: hidden;
  }
</style>
