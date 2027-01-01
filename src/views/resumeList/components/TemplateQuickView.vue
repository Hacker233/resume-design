<template>
  <Teleport to="body">
    <Transition name="qv-fade">
      <div
        v-if="visible && item"
        class="qv-mask"
        role="dialog"
        aria-modal="true"
        :aria-label="`${title} 快速预览`"
        @click.self="emit('close')"
      >
        <div ref="panelRef" class="qv-panel" tabindex="-1" @keydown.tab="handleTabKey">
          <button
            ref="closeBtnRef"
            type="button"
            class="qv-close"
            aria-label="关闭预览"
            @click="emit('close')"
          >
            <el-icon><Close /></el-icon>
          </button>

          <div class="qv-media">
            <div class="qv-cover">
              <img
                v-if="coverUrl && !imageFailed"
                :key="item._id"
                :src="coverUrl"
                :alt="`${title}预览图`"
                draggable="false"
                @error="imageFailed = true"
              />
              <div v-else class="qv-cover-fallback">
                <el-icon><Document /></el-icon>
                <span>暂无预览图</span>
              </div>
            </div>

            <button
              v-if="items.length > 1"
              type="button"
              class="qv-nav is-prev"
              aria-label="上一个模板"
              @click="step(-1)"
            >
              <el-icon><ArrowLeft /></el-icon>
            </button>
            <button
              v-if="items.length > 1"
              type="button"
              class="qv-nav is-next"
              aria-label="下一个模板"
              @click="step(1)"
            >
              <el-icon><ArrowRight /></el-icon>
            </button>
            <span v-if="items.length > 1" class="qv-counter">
              {{ index + 1 }} / {{ items.length }}
            </span>
          </div>

          <div class="qv-info">
            <span class="qv-eyebrow">
              <el-icon><View /></el-icon>
              模板快速预览
            </span>
            <h3 class="qv-title">{{ title }}</h3>

            <div class="qv-tags">
              <span v-for="tag in tags" :key="tag" class="qv-tag">{{ tag }}</span>
            </div>

            <p class="qv-desc">{{ description }}</p>

            <ul class="qv-features">
              <li>
                <el-icon><CircleCheck /></el-icon>
                <span>在线编辑，内容云端实时保存</span>
              </li>
              <li>
                <el-icon><CircleCheck /></el-icon>
                <span>支持 AI 润色、排版优化与智能诊断</span>
              </li>
              <li>
                <el-icon><CircleCheck /></el-icon>
                <span>一键导出高清 PDF，免费下载</span>
              </li>
            </ul>

            <div class="qv-actions">
              <button type="button" class="qv-primary-btn" @click="emit('use', item)">
                立即免费制作
                <el-icon><ArrowRight /></el-icon>
              </button>
              <button type="button" class="qv-ai-btn" @click="emit('ai', item)">
                <el-icon><MagicStick /></el-icon>
                AI 智能生成
              </button>
            </div>

            <div class="qv-foot">
              <span class="qv-views">
                <el-icon><UserFilled /></el-icon>
                {{ viewsText }}
              </span>
              <a class="qv-detail" :href="detailHref" @click.prevent="emit('detail', item)">
                查看模板详情
                <el-icon><ArrowRight /></el-icon>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import {
    ArrowLeft,
    ArrowRight,
    CircleCheck,
    Close,
    Document,
    MagicStick,
    UserFilled,
    View
  } from '@element-plus/icons-vue';
  import { formatViews, type TemplateItem } from '../helpers';

  const props = withDefaults(
    defineProps<{
      visible: boolean;
      items: TemplateItem[];
      index: number;
      resolveHref: (item: TemplateItem) => string;
    }>(),
    {
      items: () => [],
      index: 0
    }
  );

  const emit = defineEmits<{
    (event: 'close'): void;
    (event: 'change', index: number): void;
    (event: 'use', item: TemplateItem): void;
    (event: 'ai', item: TemplateItem): void;
    (event: 'detail', item: TemplateItem): void;
  }>();

  const imageFailed = ref(false);
  const panelRef = ref<HTMLElement | null>(null);
  const closeBtnRef = ref<HTMLButtonElement | null>(null);
  let previousBodyOverflow = '';
  let previousActiveElement: HTMLElement | null = null;

  const item = computed<TemplateItem | null>(() => props.items[props.index] || null);
  const title = computed(() => String(item.value?.template_title || '未命名简历模板').trim());
  const coverUrl = computed(() => String(item.value?.template_cover || '').trim());
  const detailHref = computed(() => {
    if (!item.value) return '#';
    try {
      return props.resolveHref(item.value) || '#';
    } catch (_) {
      return '#';
    }
  });

  const tags = computed(() => {
    const data = item.value;
    if (!data) return [];
    return [data.template_style, data.template_use, data.template_industry, data.template_post]
      .map((value) => String(value || '').trim())
      .filter(Boolean)
      .slice(0, 5);
  });

  const viewsText = computed(() => {
    const views = Number(item.value?.template_views || 0);
    return views > 0 ? `已有 ${formatViews(views)} 次使用` : '新上架模板';
  });

  const description = computed(() => {
    const data = item.value;
    if (!data) return '';
    const pieces: string[] = [];
    if (data.template_style) pieces.push(`${String(data.template_style).trim()}风格设计`);
    if (data.template_use) pieces.push(`适合${String(data.template_use).trim()}场景`);
    if (data.template_industry) pieces.push(`面向${String(data.template_industry).trim()}行业`);
    if (data.template_post) pieces.push(`尤其适合${String(data.template_post).trim()}岗位`);
    const base = pieces.length
      ? `这是一套${pieces.join('，')}的在线简历模板`
      : '这是一套适用于多行业、多岗位的通用在线简历模板';
    return `${base}，版式经过精细调整，可直接在线编辑内容并导出高清 PDF。`;
  });

  const step = (delta: number) => {
    const length = props.items.length;
    if (length <= 1) return;
    const next = (props.index + delta + length) % length;
    emit('change', next);
  };

  const lockBodyScroll = () => {
    if (typeof document === 'undefined') return;
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  };

  const unlockBodyScroll = () => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = previousBodyOverflow || '';
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (!props.visible) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      emit('close');
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  };

  const handleTabKey = (event: KeyboardEvent) => {
    const panel = panelRef.value;
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (event.shiftKey) {
      if (!active || active === first || !panel.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!active || active === last || !panel.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  const restoreFocus = () => {
    if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
      previousActiveElement.focus({ preventScroll: true });
    }
    previousActiveElement = null;
  };

  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        imageFailed.value = false;
        previousActiveElement =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        lockBodyScroll();
        nextTick(() => closeBtnRef.value?.focus({ preventScroll: true }));
      } else {
        unlockBodyScroll();
        restoreFocus();
      }
    }
  );

  watch(
    () => props.index,
    () => {
      imageFailed.value = false;
    }
  );

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown);
    if (props.visible) {
      unlockBodyScroll();
      restoreFocus();
    }
  });
</script>

<style scoped lang="scss">
  .qv-mask {
    position: fixed;
    inset: 0;
    z-index: 2100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgba(4, 14, 22, 0.66);
    backdrop-filter: blur(6px);
    box-sizing: border-box;
  }

  .qv-panel {
    position: relative;
    display: flex;
    width: min(960px, 100%);
    max-height: calc(100vh - 48px);
    border-radius: 24px;
    background: #fff;
    overflow: hidden;
    box-shadow: 0 40px 90px rgba(2, 6, 23, 0.42);
  }

  .qv-close {
    position: absolute;
    right: 14px;
    top: 14px;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: 1px solid rgba(226, 232, 240, 0.9);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.94);
    color: #475569;
    cursor: pointer;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14);
    transition: all 0.2s ease;

    .el-icon {
      font-size: 16px;
    }

    &:hover {
      background: #fff;
      color: #0f172a;
      transform: rotate(90deg);
    }
  }

  .qv-media {
    position: relative;
    flex: 0 0 44%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background:
      radial-gradient(circle at 80% 8%, rgba(45, 212, 191, 0.14), transparent 42%),
      linear-gradient(160deg, #eef5f8 0%, #e3edf2 100%);
    box-sizing: border-box;
    overflow: hidden;
  }

  .qv-cover {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    max-height: 100%;

    img {
      display: block;
      max-width: 100%;
      max-height: min(70vh, 620px);
      width: auto;
      height: auto;
      border-radius: 14px;
      background: #fff;
      box-shadow: 0 22px 46px rgba(15, 23, 42, 0.24);
      user-select: none;
    }
  }

  .qv-cover-fallback {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 220px;
    aspect-ratio: 3 / 4;
    border-radius: 14px;
    background: linear-gradient(160deg, #f1f5f9, #e2e8f0);
    color: #94a3b8;
    font-size: 12px;

    .el-icon {
      font-size: 34px;
    }
  }

  .qv-nav {
    position: absolute;
    top: 50%;
    z-index: 4;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border: none;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.94);
    color: #334155;
    cursor: pointer;
    transform: translateY(-50%);
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18);
    transition: all 0.2s ease;

    .el-icon {
      font-size: 16px;
    }

    &:hover {
      background: #fff;
      color: #0f9f7f;
      transform: translateY(-50%) scale(1.06);
    }

    &.is-prev {
      left: 12px;
    }

    &.is-next {
      right: 12px;
    }
  }

  .qv-counter {
    position: absolute;
    left: 50%;
    bottom: 12px;
    transform: translateX(-50%);
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(6, 24, 36, 0.72);
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.5px;
    backdrop-filter: blur(6px);
  }

  .qv-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 30px 30px 24px;
    overflow-y: auto;
    box-sizing: border-box;
  }

  .qv-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    align-self: flex-start;
    padding: 4px 10px;
    border-radius: 999px;
    background: #ecfdf5;
    color: #0f766e;
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.3px;

    .el-icon {
      font-size: 13px;
    }
  }

  .qv-title {
    margin: 12px 0 0;
    padding-right: 34px;
    font-size: 22px;
    line-height: 1.4;
    font-weight: 800;
    color: #0f172a;
    word-break: break-word;
  }

  .qv-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;
  }

  .qv-tag {
    padding: 3px 10px;
    border-radius: 999px;
    background: #f1f5f9;
    color: #475569;
    font-size: 12px;
    line-height: 1.6;
  }

  .qv-desc {
    margin: 14px 0 0;
    font-size: 13.5px;
    line-height: 1.85;
    color: #475569;
  }

  .qv-features {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 16px 0 0;
    padding: 14px 16px;
    border-radius: 14px;
    background: #f8fafc;
    border: 1px solid #edf2f7;
    list-style: none;

    li {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #334155;
    }

    .el-icon {
      font-size: 15px;
      color: #0f9f7f;
      flex-shrink: 0;
    }
  }

  .qv-actions {
    display: flex;
    gap: 10px;
    margin-top: 20px;
  }

  .qv-primary-btn {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 46px;
    padding: 0 18px;
    border: none;
    border-radius: 13px;
    background: linear-gradient(120deg, #0f9f7f 0%, #0e7490 100%);
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
    box-shadow: 0 12px 24px rgba(15, 159, 127, 0.28);
    transition: all 0.2s ease;

    .el-icon {
      font-size: 14px;
      transition: transform 0.2s ease;
    }

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 16px 28px rgba(15, 159, 127, 0.34);

      .el-icon {
        transform: translateX(3px);
      }
    }
  }

  .qv-ai-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 46px;
    padding: 0 16px;
    border: 1px solid #d9e7e3;
    border-radius: 13px;
    background: #fff;
    color: #0b7a66;
    font-size: 13.5px;
    font-weight: 700;
    font-family: inherit;
    white-space: nowrap;
    cursor: pointer;
    transition: all 0.2s ease;

    .el-icon {
      font-size: 15px;
      color: #f59e0b;
    }

    &:hover {
      border-color: #0f9f7f;
      background: #f2fbf8;
    }
  }

  .qv-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: auto;
    padding-top: 16px;
    color: #94a3b8;
    font-size: 12px;
  }

  .qv-views {
    display: inline-flex;
    align-items: center;
    gap: 4px;

    .el-icon {
      font-size: 13px;
    }
  }

  .qv-detail {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: #0f9f7f;
    font-weight: 600;
    text-decoration: none;

    .el-icon {
      font-size: 12px;
    }

    &:hover {
      color: #0b7a66;
    }
  }

  .qv-fade-enter-active,
  .qv-fade-leave-active {
    transition: opacity 0.22s ease;
  }

  .qv-fade-enter-active .qv-panel,
  .qv-fade-leave-active .qv-panel {
    transition:
      transform 0.24s ease,
      opacity 0.24s ease;
  }

  .qv-fade-enter-from,
  .qv-fade-leave-to {
    opacity: 0;
  }

  .qv-fade-enter-from .qv-panel,
  .qv-fade-leave-to .qv-panel {
    opacity: 0;
    transform: translateY(14px) scale(0.98);
  }

  @media (max-width: 820px) {
    .qv-mask {
      align-items: flex-end;
      padding: 0;
    }

    .qv-panel {
      flex-direction: column;
      width: 100%;
      max-height: 92dvh;
      border-radius: 22px 22px 0 0;
      overflow-y: auto;
    }

    .qv-media {
      flex: none;
      width: 100%;
      padding: 16px 18px 12px;
      max-height: 44dvh;
    }

    .qv-cover img {
      max-height: 40dvh;
    }

    .qv-cover-fallback {
      width: 130px;
    }

    .qv-info {
      padding: 16px 18px 20px;
      overflow: visible;
    }

    .qv-close {
      position: fixed;
      top: 12px;
      right: 12px;
      background: rgba(255, 255, 255, 0.94);
    }

    .qv-title {
      font-size: 19px;
      padding-right: 0;
    }

    .qv-desc {
      font-size: 13px;
    }

    .qv-features {
      padding: 12px 13px;
    }

    .qv-actions {
      flex-direction: column;
      margin-top: 16px;
    }

    .qv-primary-btn,
    .qv-ai-btn {
      width: 100%;
      height: 44px;
    }

    .qv-foot {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px dashed #edf2f7;
    }
  }
</style>
