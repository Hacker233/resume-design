<template>
  <el-dialog
    :model-value="dialogPreviewResumeVisible"
    width="860px"
    :show-close="true"
    :close-on-click-modal="false"
    append-to-body
    class="pdf-preview-dialog-container"
    @close="cancle"
    @open="handleOpen"
  >
    <template #header>
      <div class="preview-dialog-header">
        <div class="preview-dialog-title">简历预览</div>
        <div class="preview-dialog-subtitle">
          导出 PDF 预览，如与设计页面有差异，请调整各模块边距后再导出
        </div>
      </div>
    </template>

    <div class="pdf-preview-dialog">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner">
          <el-icon class="is-loading"><Loading /></el-icon>
        </div>
        <div class="loading-progress">
          <el-progress
            :percentage="progressPercent"
            :stroke-width="8"
            :format="progressFormat"
            color="#2cbd99"
          />
        </div>
        <span class="loading-text">正在为您生成高清预览，可能需要 10-30 秒，请耐心等待...</span>
        <p class="loading-tip">小贴士：PDF 生成时间取决于简历复杂度和网络状况</p>
        <el-button class="cancel-loading-btn" round @click="cancle">取消等待</el-button>
      </div>

      <!-- PDF 预览区域 -->
      <div v-if="pdfUrl && !loading" class="pdf-viewer-container">
        <template v-for="page in pageCount" :key="`${pdfUrl}-${page}`">
          <vue-pdf-embed :source="pdfUrl" :page="page" class="vue-pdf-embed" />
        </template>
      </div>

      <!-- 错误提示 -->
      <div v-if="error" class="error-message">
        <el-alert
          title="生成预览失败"
          type="error"
          :description="error"
          show-icon
          closable
          @close="error = ''"
        />
        <el-button class="retry-btn" @click="handleOpen">重新生成</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import { Loading } from '@element-plus/icons-vue';
  import VuePdfEmbed from 'vue-pdf-embed';
  import { exportPdfPreview } from '@/utils/pdf';
  import { useRoute } from 'vue-router';

  const emit = defineEmits(['cancle', 'updateSuccess']);

  interface TDialog {
    dialogPreviewResumeVisible: boolean;
  }

  withDefaults(defineProps<TDialog>(), {
    dialogPreviewResumeVisible: false
  });

  const route = useRoute();
  const loading = ref(false);
  const error = ref('');
  const pdfUrl = ref('');
  const currentPage = ref(1);
  const pageCount = ref(0);
  const progressPercent = ref(0);
  let progressInterval: ReturnType<typeof setInterval> | null = null;
  let requestSeq = 0;

  const clearProgressTimer = () => {
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
  };

  const revokePdfUrl = () => {
    if (pdfUrl.value) {
      URL.revokeObjectURL(pdfUrl.value);
      pdfUrl.value = '';
    }
  };

  const resolvePreviewError = (err: any): string => {
    const data = err?.response?.data;
    let serverMessage = '';
    if (typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        serverMessage = parsed?.message || '';
      } catch {
        if (data.trim() && !data.trim().startsWith('<')) {
          serverMessage = data.trim().slice(0, 200);
        }
      }
    } else if (data && typeof data === 'object') {
      serverMessage = Array.isArray(data.message)
        ? data.message.join('；')
        : data.message || '';
    }
    if (serverMessage) return serverMessage;

    const raw = err instanceof Error ? err.message : String(err || '');
    if (!raw) return '预览生成失败，请稍后重试';
    if (/timeout of \d+ms exceeded/i.test(raw)) {
      return '预览生成超时，请检查后端预览服务是否正常后重试';
    }
    if (/Network Error/i.test(raw)) {
      return '无法连接后端服务，请检查后端地址或跨域配置后重试';
    }
    if (raw === 'Invalid response format') {
      return '预览服务返回数据格式异常，请检查后端预览接口';
    }
    if (raw.includes('Failed to parse response data')) {
      return '预览文件解析失败，请稍后重试';
    }
    return raw.slice(0, 200);
  };

  // 取消 / 关闭
  const cancle = () => {
    requestSeq++;
    clearProgressTimer();
    loading.value = false;
    progressPercent.value = 0;
    error.value = '';
    revokePdfUrl();
    emit('cancle');
  };

  // 进度条格式化
  const progressFormat = () => {
    return `正在处理 ${progressPercent.value}%`;
  };

  // 打开弹窗时加载PDF
  const handleOpen = async () => {
    const seq = ++requestSeq;
    revokePdfUrl();
    clearProgressTimer();
    error.value = '';
    currentPage.value = 1;
    pageCount.value = 0;
    progressPercent.value = 0;
    loading.value = true;

    // 平滑推进模拟进度，封顶 95%，避免长时间停在 0%
    progressInterval = setInterval(() => {
      if (progressPercent.value < 95) {
        const step = Math.max(1, Math.ceil((95 - progressPercent.value) * 0.06));
        progressPercent.value = Math.min(95, progressPercent.value + step);
      }
    }, 400);

    try {
      // 获取PDF Blob
      const data: any = await exportPdfPreview(route.params.id as string);
      if (seq !== requestSeq) return;

      if (data?.blob) {
        pdfUrl.value = URL.createObjectURL(data.blob);
        pageCount.value = data.pageCount || 1;
      } else {
        throw new Error('预览生成失败，请稍后重试');
      }
    } catch (err) {
      if (seq !== requestSeq) return;
      console.error('生成预览出错:', err);
      error.value = resolvePreviewError(err);
    } finally {
      if (seq === requestSeq) {
        clearProgressTimer();
        progressPercent.value = 100;
        loading.value = false;
      }
    }
  };
</script>

<style lang="scss">
  .pdf-preview-dialog-container {
    .el-dialog__header {
      padding: 20px 24px 14px;
      margin-right: 0;
      border-bottom: 1px solid #f2f3f5;
    }

    .preview-dialog-header {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-right: 28px;

      .preview-dialog-title {
        font-size: 18px;
        font-weight: 600;
        line-height: 1.4;
        color: #303133;
      }

      .preview-dialog-subtitle {
        font-size: 12px;
        line-height: 1.5;
        color: #909399;
      }
    }

    .el-dialog__body {
      padding: 24px 24px 28px;
    }

    .pdf-preview-dialog {
      min-height: 300px;
      display: flex;
      flex-direction: column;

      .loading-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 300px;
        padding: 20px 12px;
        box-sizing: border-box;
        gap: 14px;

        .loading-spinner {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: rgba(44, 189, 153, 0.1);

          .el-icon {
            font-size: 28px;
            color: #2cbd99;
            animation: rotating 2s linear infinite;
          }
        }

        .loading-progress {
          width: 80%;
          max-width: 420px;
        }

        .loading-text {
          font-size: 14px;
          line-height: 1.5;
          color: #606266;
          text-align: center;
        }

        .loading-tip {
          width: 100%;
          max-width: 420px;
          margin: 2px 0 0;
          padding: 10px 12px;
          box-sizing: border-box;
          border-radius: 8px;
          background: #f5f7fa;
          font-size: 12px;
          line-height: 1.6;
          color: #909399;
          text-align: center;
        }

        .cancel-loading-btn {
          margin-top: 2px;
          padding: 0 20px;
        }
      }

      .pdf-viewer-container {
        display: flex;
        flex-direction: column;
        gap: 16px;
        width: 820px;

        .vue-pdf-embed {
          border-radius: 6px;
          overflow: hidden;
          min-height: 500px;
          box-shadow: rgba(0, 0, 0, 0.16) 0px 10px 36px 0px, rgba(0, 0, 0, 0.06) 0px 0px 0px 1px;
          background: #fff;
        }
      }

      .error-message {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        padding: 12px 0;

        .el-alert {
          width: 100%;
        }

        .retry-btn {
          min-width: 140px;
        }
      }
    }

    @media screen and (max-width: 768px) {
      .el-dialog__header {
        padding: 14px 14px 10px !important;
      }

      .el-dialog__body {
        padding: 16px 12px 18px !important;
      }

      .preview-dialog-header {
        padding-right: 26px;
        gap: 3px;

        .preview-dialog-title {
          font-size: 16px;
        }

        .preview-dialog-subtitle {
          font-size: 11px;
          line-height: 1.45;
        }
      }

      .pdf-preview-dialog {
        min-height: 0;

        .loading-container {
          min-height: 240px;
          padding: 16px 2px 8px;
          gap: 12px;

          .loading-spinner {
            width: 52px;
            height: 52px;

            .el-icon {
              font-size: 24px;
            }
          }

          .loading-progress {
            width: 100%;
          }

          .loading-text {
            font-size: 13px;
          }

          .loading-tip {
            padding: 8px 10px;
            font-size: 11px;
          }

          .cancel-loading-btn {
            min-height: 36px;
          }
        }

        .pdf-viewer-container {
          width: 100%;
          max-height: calc(100dvh - 250px);
          overflow-x: hidden;
          overflow-y: auto;
          padding-right: 2px;
          gap: 12px;
          -webkit-overflow-scrolling: touch;

          .vue-pdf-embed {
            min-height: 0;
            width: 100%;
            border-radius: 4px;
            box-shadow: rgba(0, 0, 0, 0.12) 0px 4px 14px 0px, rgba(0, 0, 0, 0.06) 0px 0px 0px 1px;

            canvas {
              width: 100% !important;
              height: auto !important;
            }
          }
        }

        .error-message {
          gap: 12px;

          .retry-btn {
            width: 100%;
            max-width: 180px;
          }
        }
      }
    }

    @keyframes rotating {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
  }
</style>
