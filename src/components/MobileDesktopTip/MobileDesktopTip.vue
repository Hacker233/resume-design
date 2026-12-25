<template>
  <Teleport to="body">
    <Transition name="mobile-device-tip">
      <div
        v-if="visible"
        class="mobile-device-tip"
        role="status"
        aria-live="polite"
        aria-label="移动端访问提示"
      >
        <span class="mobile-device-tip__icon">
          <el-icon :size="18"><Monitor /></el-icon>
        </span>
        <div class="mobile-device-tip__text">
          <span class="mobile-device-tip__title">建议在电脑端访问</span>
          <span class="mobile-device-tip__desc">大屏编辑与导出体验更佳</span>
        </div>
        <button
          type="button"
          class="mobile-device-tip__close"
          aria-label="关闭提示"
          @click="handleClose"
        >
          <el-icon :size="16"><Close /></el-icon>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
  import { Close, Monitor } from '@element-plus/icons-vue';
  import { isMobileViewport } from '@/utils/responsive';

  // 关闭后 7 天内不再提示，再次进入网站时会重新判断
  const TIP_STORAGE_KEY = 'mobileDesktopTipSuppressedUntil';
  const TIP_COOLDOWN = 7 * 24 * 60 * 60 * 1000;

  const visible = ref(false);

  const isSuppressed = () => {
    try {
      const suppressedUntil = Number(localStorage.getItem(TIP_STORAGE_KEY) || 0);
      return suppressedUntil > Date.now();
    } catch (error) {
      return false;
    }
  };

  const handleClose = () => {
    visible.value = false;
    try {
      localStorage.setItem(TIP_STORAGE_KEY, String(Date.now() + TIP_COOLDOWN));
    } catch (error) {
      // 浏览器禁用本地存储时不阻塞关闭
    }
  };

  onMounted(() => {
    if (isMobileViewport() && !isSuppressed()) {
      visible.value = true;
    }
  });
</script>

<style lang="scss" scoped>
  .mobile-device-tip {
    position: fixed;
    left: 50%;
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    z-index: 1400;
    display: flex;
    align-items: center;
    gap: 10px;
    width: min(366px, calc(100vw - 24px));
    padding: 10px 8px 10px 12px;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.98);
    border: 1px solid rgba(44, 189, 153, 0.18);
    border-radius: 14px;
    box-shadow:
      0 10px 28px rgba(17, 24, 39, 0.16),
      0 2px 6px rgba(17, 24, 39, 0.06);
    transform: translateX(-50%);
    -webkit-tap-highlight-color: transparent;
    backdrop-filter: blur(10px);

    &__icon {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      color: #fff;
      background: linear-gradient(135deg, #4fd1b0, #2cbd99);
      border-radius: 10px;
      box-shadow: 0 4px 10px rgba(44, 189, 153, 0.24);
    }

    &__text {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    &__title {
      overflow: hidden;
      color: #1f2d3d;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.35;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__desc {
      overflow: hidden;
      color: #7a8699;
      font-size: 12px;
      line-height: 1.35;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__close {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      padding: 0;
      color: #909399;
      background: transparent;
      border: none;
      border-radius: 10px;
      cursor: pointer;
      transition:
        background-color 0.2s ease,
        color 0.2s ease,
        transform 0.15s ease;
      touch-action: manipulation;

      &:active {
        color: #606266;
        background: #f2f4f7;
        transform: scale(0.92);
      }
    }
  }

  .mobile-device-tip-enter-active,
  .mobile-device-tip-leave-active {
    transition:
      opacity 0.22s ease,
      transform 0.22s ease;
  }

  .mobile-device-tip-enter-from,
  .mobile-device-tip-leave-to {
    opacity: 0;
    transform: translate(-50%, 14px);
  }

  @media print {
    .mobile-device-tip {
      display: none !important;
    }
  }
</style>
