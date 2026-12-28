<!-- 简币充值弹窗 -->
<template>
  <el-dialog
    :model-value="dialogBuyIntegralVisible"
    class="get-integral-dialog-box buy-integral-dialog"
    width="640px"
    :show-close="true"
    :close-on-click-modal="false"
    :before-close="handleBeforeClose"
    append-to-body
  >
    <template #header>
      <div class="buy-integral-dialog-title">
        <div class="title-main">
          简币购买
          <img
            width="18"
            height="18"
            src="@/assets/images/jianB.png"
            alt="简币"
            title="简币 - 您的专属虚拟货币"
          />
        </div>
        <div class="title-sub">充值后即时到账，可用于 AI 生成、导出与模板下载</div>
      </div>
    </template>
    <div class="buy-integral-dialog-body">
      <buy-integral @pay-success="hanldePaySuccess"></buy-integral>
    </div>
  </el-dialog>
</template>
<script lang="ts" setup>
  const emit = defineEmits(['cancle', 'confirm']);
  interface TDialog {
    dialogBuyIntegralVisible: boolean;
  }
  withDefaults(defineProps<TDialog>(), {
    dialogBuyIntegralVisible: false
  });

  const handleBeforeClose = () => {
    emit('cancle');
  };

  const hanldePaySuccess = () => {
    emit('cancle');
  };
</script>
<style lang="scss">
  .get-integral-dialog-box.buy-integral-dialog {
    max-width: calc(100vw - 24px);
    border-radius: 16px;
    overflow: hidden;

    .el-dialog__header {
      margin-right: 0;
      padding: 16px 20px;
      background: linear-gradient(135deg, #5f7df8 0%, #7c5ce6 100%);
      border-bottom: none;
      color: #ffffff;

      .el-dialog__headerbtn {
        color: #ffffff;
        font-size: 18px;
        top: 14px;
        right: 14px;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s ease;

        &:hover {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.2);
        }
      }
    }

    .el-dialog__body {
      padding: 14px 16px 16px;
      background: #f4f7fc;
    }

    .buy-integral-dialog-title {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding-right: 28px;
      color: #ffffff;

      .title-main {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 17px;
        font-weight: 700;
        line-height: 1.4;
      }

      .title-sub {
        font-size: 11px;
        line-height: 1.5;
        color: rgba(255, 255, 255, 0.82);
      }
    }
  }

  @media screen and (max-width: 640px) {
    .get-integral-dialog-box.buy-integral-dialog {
      width: calc(100vw - 20px) !important;
      margin-top: 6vh !important;

      .el-dialog__header {
        padding: 13px 14px;
      }

      .el-dialog__body {
        padding: 10px 10px 12px;
      }
    }
  }
</style>
