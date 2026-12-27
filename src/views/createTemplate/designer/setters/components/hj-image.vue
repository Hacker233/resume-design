<template>
  <div class="hj-image-editor">
    <div v-if="showTop" class="image-field-top">
      <span class="label">{{ label }}</span>
    </div>
    <div v-if="canUseImage" class="image-upload-row">
      <el-upload
        class="hj-image-uploader"
        :action="uploadAddress()"
        :headers="{ Authorization: appStore.useTokenStore.token }"
        :disabled="disabled"
        :show-file-list="false"
        :on-success="handleSuccess"
        :on-error="handleError"
        :before-upload="beforeUpload"
        accept=".jpg,.jpeg,.png,.gif,.JPG,.JPEG,.PNG,.GIF"
      >
        <div v-if="modelValue" class="image-preview-wrap">
          <img :src="modelValue" class="image-preview" alt="图片预览" />
          <div class="image-preview-mask">
            <span>点击替换</span>
          </div>
        </div>
        <div v-else class="image-upload-placeholder">
          <el-icon><Plus /></el-icon>
          <span>上传图片</span>
        </div>
      </el-upload>
      <div class="image-side-tips">
        <p class="tips">支持 jpg / jpeg / png / gif，大小不超过 3M</p>
        <p class="tips">可在「样式设置 → 图片样式」调整图片宽高、对齐、圆角与填充方式</p>
        <el-button
          v-if="modelValue"
          size="small"
          type="danger"
          plain
          :disabled="disabled"
          @click="removeImage"
        >
          移除图片
        </el-button>
      </div>
    </div>
    <div v-else class="image-member-lock" @click="promptMembership">
      <img class="member-lock-icon" src="@/assets/images/membership.svg" alt="会员" />
      <div class="member-lock-text">
        <strong>图片上传为会员专享</strong>
        <span>开通会员后即可上传证书、证明材料等图片并调整图片尺寸</span>
      </div>
      <el-button size="small" type="warning" plain @click.stop="promptMembership">
        去开通
      </el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import CONFIG from '@/config';
  import appStore from '@/store';
  import { UploadProps } from 'element-plus';
  import { useImageFeatureAccess } from '../../hooks/useImageFeatureAccess';

  const props = withDefaults(
    defineProps<{
      modelValue?: string;
      label?: string;
      keyValue?: string;
      moduleId?: string;
      disabled?: boolean;
      showTop?: boolean;
    }>(),
    {
      modelValue: '',
      label: '图片',
      keyValue: '',
      moduleId: '',
      disabled: false,
      showTop: true
    }
  );

  const emit = defineEmits(['update:modelValue']);
  const { canUseImage, promptMembership } = useImageFeatureAccess();

  // 上传图片复用现有通用图片上传接口
  const uploadAddress = () => {
    return CONFIG.serverAddress + '/huajian/upload/file/avatar';
  };

  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];

  const beforeUpload: UploadProps['beforeUpload'] = (rawFile) => {
    if (!canUseImage.value) {
      promptMembership();
      return false;
    }
    const typeAllowed =
      allowedTypes.includes(rawFile.type) || /\.(jpe?g|png|gif)$/i.test(rawFile.name || '');
    if (!typeAllowed) {
      ElMessage.error('仅支持上传 jpg、jpeg、png、gif 格式的图片');
      return false;
    }
    if (rawFile.size / 1024 / 1024 > 3) {
      ElMessage.error('图片大小不能超过 3M');
      return false;
    }
    return true;
  };

  const handleSuccess: UploadProps['onSuccess'] = (response) => {
    if (!canUseImage.value) return;
    const fileUrl = response?.data?.data?.fileUrl || response?.data?.fileUrl || '';
    if (!fileUrl) {
      ElMessage.error('图片上传失败，请稍后重试');
      return;
    }
    emit('update:modelValue', fileUrl);
    ElMessage.success('图片上传成功');
  };

  const handleError = () => {
    ElMessage.error('图片上传失败，请检查网络后重试');
  };

  const removeImage = () => {
    if (props.disabled) return;
    if (!canUseImage.value) {
      promptMembership();
      return;
    }
    emit('update:modelValue', '');
  };
</script>
<style lang="scss" scoped>
  .hj-image-editor {
    width: 100%;
    margin-bottom: 14px;

    .image-field-top {
      display: flex;
      align-items: center;
      margin-bottom: 8px;

      .label {
        font-size: 14px;
        line-height: 20px;
        color: rgb(130, 139, 162);
      }
    }

    .image-upload-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      width: 100%;
    }

    .hj-image-uploader {
      flex: 0 0 auto;

      :deep(.el-upload) {
        width: 120px;
        height: 88px;
        border: 1px dashed #cfd6dd;
        border-radius: 8px;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        background: #fafbfc;
        transition: border-color 0.2s ease;

        &:hover {
          border-color: #2cbd99;
        }
      }

      &.is-disabled :deep(.el-upload) {
        cursor: not-allowed;
        opacity: 0.7;
      }
    }

    .image-preview-wrap,
    .image-preview,
    .image-preview-mask,
    .image-upload-placeholder {
      width: 100%;
      height: 100%;
      box-sizing: border-box;
    }

    .image-preview-wrap {
      position: relative;

      .image-preview {
        display: block;
        object-fit: contain;
        background: #fff;
      }

      .image-preview-mask {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 12px;
        background: rgba(15, 23, 42, 0.45);
        opacity: 0;
        transition: opacity 0.2s ease;
      }

      &:hover .image-preview-mask {
        opacity: 1;
      }
    }

    .image-upload-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      color: #8c939d;
      font-size: 12px;

      .el-icon {
        font-size: 22px;
        color: #2cbd99;
      }
    }

    .image-side-tips {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      padding-top: 2px;

      .tips {
        margin: 0;
        color: #8c939d;
        font-size: 12px;
        line-height: 1.55;
      }

      .el-button {
        margin-top: 4px;
      }
    }

    .image-member-lock {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid #f0d49a;
      border-radius: 8px;
      background: #fffaf0;
      cursor: pointer;
      transition: border-color 0.2s ease, background-color 0.2s ease;

      &:hover {
        border-color: #e3b85c;
        background: #fff6df;
      }

      .member-lock-icon {
        width: 28px;
        height: 28px;
        flex: 0 0 auto;
      }

      .member-lock-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;

        strong {
          color: #7a4a00;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.4;
        }

        span {
          color: #a18656;
          font-size: 12px;
          line-height: 1.45;
        }
      }

      .el-button {
        flex: 0 0 auto;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .hj-image-editor {
      .image-upload-row {
        gap: 10px;
      }

      .hj-image-uploader :deep(.el-upload) {
        width: 104px;
        height: 82px;
      }
    }
  }
</style>
