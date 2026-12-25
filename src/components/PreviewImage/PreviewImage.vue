<template>
  <div class="preview-box" @click="close">
    <div class="preview-content" @click="notHidden">
      <slot></slot>
    </div>
    <!-- 关闭按钮 -->
    <div class="close">
      <el-icon color="#fff"><CloseBold /></el-icon>
    </div>
  </div>
</template>
<script lang="ts" setup>
  const emit = defineEmits(['close']);
  const close = () => {
    emit('close');
  };
  const notHidden = (e: Event) => {
    e.stopPropagation();
  };
</script>
<style lang="scss" scoped>
  .preview-box {
    width: 100vw;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    display: flex;
    justify-content: center;
    padding: 40px 0;
    overflow: auto;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 90;
    transition: all 0.3s;
    .close {
      position: fixed;
      width: 40px;
      height: 40px;
      background-color: #000;
      right: 50px;
      top: 50px;
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
    }
  }

  @media screen and (max-width: 768px) {
    .preview-box {
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      box-sizing: border-box;
      padding: calc(48px + env(safe-area-inset-top, 0px)) 0
        calc(16px + env(safe-area-inset-bottom, 0px));
      z-index: 1600;

      .close {
        top: calc(10px + env(safe-area-inset-top, 0px));
        right: 14px;
        z-index: 2;
        width: 36px;
        height: 36px;
        background-color: rgba(0, 0, 0, 0.72);
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
      }

      /* 图片预览：完整适配视口，避免大图被裁切 */
      &:has(> .preview-content > img) {
        align-items: center;
        padding-right: 12px;
        padding-left: 12px;
        overflow: hidden;

        .preview-content {
          display: flex;
          align-items: center;
          justify-content: center;
          max-width: calc(100vw - 24px);
          max-height: calc(
            100dvh - 64px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)
          );

          > :deep(img) {
            display: block;
            width: auto;
            height: auto;
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
            background: #fff;
            border-radius: 8px;
            box-shadow: 0 12px 36px rgba(0, 0, 0, 0.28);
          }
        }
      }
    }
  }
</style>
