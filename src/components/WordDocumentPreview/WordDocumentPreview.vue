<template>
  <div
    v-if="mode === 'thumb'"
    ref="wrapRef"
    class="word-doc-thumb"
    :style="{ height: `${thumbHeight}px` }"
  >
    <div
      class="word-doc-paper is-thumb"
      :style="{ transform: `scale(${scale})`, width: '794px', minHeight: '1123px' }"
      v-html="safeHtml"
    ></div>
  </div>
  <div v-else class="word-doc-full">
    <div class="word-doc-paper is-full" v-html="safeHtml"></div>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import { sanitizeWordHtml } from '@/utils/wordHtml';

  const props = withDefaults(
    defineProps<{
      html: string;
      mode?: 'thumb' | 'full';
    }>(),
    { mode: 'thumb' }
  );

  const safeHtml = computed(() => sanitizeWordHtml(props.html));

  const wrapRef = ref<HTMLElement | null>(null);
  const width = ref(280);
  let observer: ResizeObserver | null = null;

  const scale = computed(() => Math.max(0.1, Math.min(1, width.value / 794)));
  const thumbHeight = computed(() => Math.round(1123 * scale.value));

  const measure = () => {
    if (!wrapRef.value) return;
    const next = wrapRef.value.clientWidth || 280;
    if (next > 0) width.value = next;
  };

  const bindObserver = async () => {
    await nextTick();
    if (typeof ResizeObserver !== 'undefined' && wrapRef.value) {
      observer?.disconnect();
      observer = new ResizeObserver(measure);
      observer.observe(wrapRef.value);
    }
    measure();
  };

  onMounted(bindObserver);
  watch(
    () => props.mode,
    () => bindObserver()
  );
  onBeforeUnmount(() => observer?.disconnect());
</script>

<style lang="scss" scoped>
  .word-doc-thumb {
    position: relative;
    width: 100%;
    overflow: hidden;
    background: #fff;
  }

  .word-doc-full {
    width: 100%;
    display: flex;
    justify-content: center;
    background: #fff;
  }

  .word-doc-paper {
    background: #fff;
    color: #1f2937;
    font-family: 'Microsoft YaHei', 'PingFang SC', 'Noto Sans CJK SC', Arial, sans-serif;
    line-height: 1.75;
    box-sizing: border-box;
    overflow-wrap: anywhere;
    word-break: break-word;

    &.is-thumb {
      transform-origin: top left;
      padding: 48px 52px;
      font-size: 13px;
      pointer-events: none;
      user-select: none;
    }

    &.is-full {
      width: 100%;
      max-width: 794px;
      min-height: 1123px;
      padding: 48px 52px;
      font-size: 13.5px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
    }

    :deep(h1),
    :deep(h2),
    :deep(h3),
    :deep(h4),
    :deep(h5) {
      margin: 0.7em 0 0.35em;
      line-height: 1.4;
      font-weight: 700;
      color: #0f172a;
    }

    :deep(h1) {
      font-size: 1.7em;
    }
    :deep(h2) {
      font-size: 1.35em;
    }
    :deep(h3) {
      font-size: 1.15em;
    }

    :deep(p) {
      margin: 0 0 0.5em;
    }

    :deep(img) {
      max-width: 100%;
      height: auto;
    }

    :deep(table) {
      border-collapse: collapse;
      width: 100%;
      margin: 8px 0;
      table-layout: fixed;
    }

    :deep(td),
    :deep(th) {
      border: 1px solid #cbd5e1;
      padding: 5px 7px;
      vertical-align: top;
      word-break: break-word;
    }

    :deep(ul),
    :deep(ol) {
      margin: 0.4em 0 0.6em;
      padding-left: 1.4em;
    }

    :deep(a) {
      color: #0f766e;
      text-decoration: none;
    }
  }

  @media (max-width: 768px) {
    .word-doc-paper.is-full {
      padding: 22px 16px;
      font-size: 12.5px;
      min-height: 0;
    }
  }
</style>
