<template>
  <el-dialog
    :model-value="visible"
    title="分享简历诊断海报"
    width="680px"
    class="share-poster-dialog"
    append-to-body
    destroy-on-close
    @update:model-value="handleVisibleChange"
  >
    <div class="share-poster-body">
      <div v-if="previewUrl" class="poster-preview">
        <img :src="previewUrl" alt="简历诊断分享海报预览" />
      </div>
      <div v-else class="poster-loading">海报生成中...</div>
      <p class="poster-tip">
        保存海报后可以分享到微信群、朋友圈或小红书；附带的网址与品牌信息可帮助好友免费体验 AI 简历诊断。
      </p>
    </div>
    <template #footer>
      <div class="poster-footer">
        <el-button @click="copyShareText">复制分享文案</el-button>
        <el-button type="primary" :disabled="!previewUrl" @click="downloadPoster">
          下载海报 PNG
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
  import { ref, watch, nextTick } from 'vue';
  import { ElMessage } from 'element-plus';
  import { saveAs } from 'file-saver';
  import {
    buildPosterShareText,
    renderSharePoster,
    type SharePosterData
  } from '@/utils/sharePoster';

  const props = defineProps<{
    visible: boolean;
    data: SharePosterData | null;
  }>();

  const emit = defineEmits<{
    (event: 'update:visible', value: boolean): void;
  }>();

  const previewUrl = ref('');
  const posterCanvas = ref<HTMLCanvasElement | null>(null);

  const buildPoster = async () => {
    if (!props.data || !props.visible) return;
    previewUrl.value = '';
    posterCanvas.value = null;
    await nextTick();
    try {
      const canvas = renderSharePoster(props.data);
      posterCanvas.value = canvas;
      previewUrl.value = canvas.toDataURL('image/png');
    } catch (error) {
      console.error('生成分享海报失败:', error);
      ElMessage.error('生成分享海报失败，请重试');
    }
  };

  watch(
    () => [props.visible, props.data] as const,
    ([visible]) => {
      if (visible) buildPoster();
    },
    { immediate: true }
  );

  const handleVisibleChange = (value: boolean) => {
    emit('update:visible', value);
  };

  const downloadPoster = () => {
    if (!posterCanvas.value || !props.data) return;
    posterCanvas.value.toBlob((blob) => {
      if (!blob) {
        ElMessage.error('下载海报失败，请重试');
        return;
      }
      const safeTitle = (props.data?.title || '简历诊断').replace(/[\\/:*?"<>|\s]+/g, '-');
      saveAs(blob, `${safeTitle}-诊断海报.png`);
    }, 'image/png');
  };

  const copyShareText = async () => {
    if (!props.data) return;
    const text = buildPosterShareText(props.data);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      ElMessage.success('分享文案已复制');
    } catch (error) {
      console.error('复制分享文案失败:', error);
      ElMessage.error('复制失败，请手动复制');
    }
  };
</script>

<style lang="scss">
  .share-poster-dialog {
    max-width: calc(100vw - 24px);
    border-radius: 16px;

    .el-dialog__header {
      padding: 18px 20px 10px;
    }

    .el-dialog__title {
      font-size: 17px;
      font-weight: 700;
      color: #111827;
    }

    .el-dialog__body {
      padding: 8px 20px 12px;
    }

    .el-dialog__footer {
      padding: 8px 20px 18px;
    }
  }
</style>

<style lang="scss" scoped>
  .share-poster-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .poster-preview {
    width: 100%;
    max-height: 62vh;
    overflow-y: auto;
    border-radius: 12px;
    background: #f3f4f6;
    padding: 10px;
    box-sizing: border-box;
    text-align: center;

    img {
      display: block;
      width: 100%;
      max-width: 360px;
      margin: 0 auto;
      border-radius: 10px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.16);
    }
  }

  .poster-loading {
    padding: 60px 0;
    color: #6b7280;
    font-size: 14px;
  }

  .poster-tip {
    margin: 0;
    font-size: 12px;
    line-height: 1.7;
    color: #6b7280;
    text-align: center;
  }

  .poster-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    flex-wrap: wrap;
  }

  @media screen and (max-width: 768px) {
    .poster-footer {
      flex-direction: column-reverse;

      .el-button {
        width: 100%;
        margin-left: 0;
      }
    }

    .poster-preview {
      max-height: 56vh;
    }
  }
</style>
