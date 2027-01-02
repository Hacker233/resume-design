<template>
  <div class="card-wraper" @mouseover="mouseover" @mouseleave="mouseleave" @click="toDesign">
    <div class="template-card-box">
      <img
        :src="cardData.template_cover"
        :alt="cardData.template_title || '模版预览'"
        :title="cardData.template_title"
        loading="lazy"
        decoding="async"
      />
      <!-- 遮罩层 -->
      <div ref="maskLayerRef" class="mask-layer">
        <div class="preview-icon" title="预览" @click.stop="previreImg">
          <svg-icon icon-name="icon-yulan" class-name="yulan"></svg-icon>
        </div>
        <div class="design-button">立即免费制作</div>
      </div>
    </div>
    <!-- 使用人数 -->
    <div class="viewer-box">
      <!-- 模板作者 -->
      <div class="create-user">
        <el-tooltip :content="cardData.template_title" placement="top" :disabled="!isTitleOverflow">
          <span ref="nameRef" class="name">{{ cardData.template_title }}</span>
        </el-tooltip>
      </div>
      <div class="icon-box">
        <span v-config:open_comment class="v-config-inline"><svg-icon icon-name="icon-pinglun1"
          color="#a3abb1"
          size="19px"
        >></svg-icon></span>
        <svg-icon icon-name="icon-jibenziliao" color="#a3abb1" size="19px"></svg-icon>
        <span class="number">{{ formatViews(cardData.template_views) }}</span>
      </div>
    </div>
  </div>

  <PreviewImage v-show="dialogVisible" @close="close">
    <img class="previewImg" :src="cardData.template_cover" alt="" srcset="" />
  </PreviewImage>
</template>
<script setup lang="ts">
  import { ref, nextTick, watch, onMounted } from 'vue';
  import PreviewImage from '@/components/PreviewImage/PreviewImage.vue';
  const props = defineProps<{
    cardData: any;
  }>();

  const emit = defineEmits(['toDesign']);
  const maskLayerRef = ref<any>(null);
  const nameRef = ref<HTMLElement | null>(null);
  const isTitleOverflow = ref(false);

  // 检测标题是否溢出
  const checkTitleOverflow = () => {
    nextTick(() => {
      if (nameRef.value) {
        isTitleOverflow.value = nameRef.value.scrollWidth > nameRef.value.clientWidth;
      }
    });
  };

  // 监听cardData变化，重新检测溢出
  watch(
    () => props.cardData.template_title,
    () => {
      checkTitleOverflow();
    }
  );

  // 组件挂载时检测溢出
  onMounted(() => {
    checkTitleOverflow();
  });

  // 格式化使用人数显示
  function formatViews(views) {
    if (views >= 100000000) {
      return (views / 100000000).toFixed(1) + '亿+';
    } else if (views >= 10000000) {
      return (views / 10000000).toFixed(1) + '千+';
    } else if (views >= 10000) {
      return (views / 10000).toFixed(1) + '万+';
    } else if (views >= 1000) {
      return (views / 1000).toFixed(1) + '千+';
    } else if (views > 0) {
      return views + '人使用';
    } else {
      return '暂无使用数据';
    }
  }

  // 鼠标移入显示遮罩层
  const mouseover = () => {
    maskLayerRef.value.style.opacity = 1;
  };
  const mouseleave = () => {
    maskLayerRef.value.style.opacity = 0;
  };

  // 点击立即制作
  const toDesign = () => {
    emit('toDesign', props.cardData);
  };

  // 图片预览
  const dialogVisible = ref<boolean>(false);
  const previreImg = () => {
    dialogVisible.value = true;
  };
  const close = () => {
    dialogVisible.value = false;
  };
</script>
<style lang="scss" scoped>
  .card-wraper {
    display: flex;
    flex-direction: column;
    margin-bottom: 40px;
    border-radius: 16px;
    overflow: hidden;
    width: 100%; max-width: 310px;
    height: 440px;
    flex-basis: fit-content;
    transition: all 0.3s ease;
    position: relative;
    background: #fff;
    border: 1px solid #e8e8e8;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border-radius: 16px;
      padding: 1px;
      background: linear-gradient(135deg, rgba(14, 164, 114, 0.35) 0%, rgba(11, 143, 101, 0.35) 100%);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    &:hover {
      box-shadow: 0 8px 24px rgba(14, 164, 114, 0.2);
      transform: translateY(-4px);

      &::before {
        opacity: 1;
      }

      .viewer-box {
        color: #6b7280;
      }

      .template-card-box {
        border-radius: 16px 16px 0 0;
      }
    }

    .template-card-box {
      height: 400px;
      background-color: #fff;
      position: relative;
      z-index: 0;
      user-select: none;
      transition: all 0.3s ease;
      border-radius: 16px;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
      }

      .mask-layer {
        height: 100%;
        width: 100%;
        border-radius: 16px 16px 0 0;
        position: absolute;
        left: 0;
        top: 0;
        background: linear-gradient(
          180deg,
          rgba(14, 164, 114, 0.06) 0%,
          rgba(14, 164, 114, 0.1) 100%
        );
        backdrop-filter: blur(2px);
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
        opacity: 0;

        .design-button {
          width: 110px;
          height: 36px;
          font-size: 13px;
          font-weight: 500;
          background: linear-gradient(135deg, #0ea472, #0b8f65);
          border-radius: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(11, 143, 101, 0.28);

          &:hover {
            box-shadow: 0 6px 16px rgba(11, 143, 101, 0.35);
            transform: translateY(-2px);
          }
        }

        .preview-icon {
          position: absolute;
          right: 12px;
          top: 12px;
          z-index: 12;
          width: 36px;
          height: 36px;
          background: rgba(255, 255, 255, 0.98);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          transition: all 0.3s ease;
          border: 1px solid rgba(14, 164, 114, 0.2);

          &:hover {
            box-shadow: 0 6px 16px rgba(11, 143, 101, 0.35);
            transform: scale(1.08);
            border-color: rgba(14, 164, 114, 0.45);
          }

          .yulan {
            cursor: pointer;
            font-size: 20px;
            color: #0b8f65;
          }
        }
      }
    }

    .viewer-box {
      flex: 1;
      width: 100%;
      color: #9ca3af;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 8px;
      background: #fff;
      border-top: 1px solid #f3f4f6;

      .create-user {
        display: flex;
        align-items: center;
        flex: 1;
        min-width: 0;

        .name {
          margin-left: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #374151;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 100%;
        }
      }

      .icon-box {
        display: flex;
        align-items: center;
        margin-right: 4px;

        .svg-icon {
          margin-left: 8px;
          transition: all 0.3s ease;
          color: #9ca3af;

          &:hover {
            color: #0b8f65;
          }
        }

        .number {
          margin-left: 4px;
          font-size: 12px;
          font-weight: 500;
          color: #0b8f65;
        }
      }
    }
  }

  .previewImg {
    height: 90vh;
  }

  @media screen and (max-width: 1024px) {
    .card-wraper {
      width: 100%;
      height: auto;
      margin-bottom: 20px;
      .template-card-box {
        height: auto;
        aspect-ratio: 300 / 400;
      }
      .viewer-box {
        flex: 0 0 44px;
        height: 44px;
        box-sizing: border-box;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .card-wraper {
      margin-bottom: 12px;
      border-radius: 6px;
      &:hover {
        transform: none;
        box-shadow: none;
      }
      .template-card-box {
        border-radius: 6px;
        img {
          object-fit: cover;
        }
        .mask-layer {
          .design-button {
            width: auto;
            height: 30px;
            padding: 0 10px;
            font-size: 12px;
            white-space: nowrap;
          }
          .preview-icon {
            width: 28px;
            height: 28px;
            right: 6px;
            top: 6px;
            .yulan {
              font-size: 16px;
            }
          }
        }
      }
      .viewer-box {
        flex: 0 0 38px;
        height: 38px;
        padding: 0 5px;
        .create-user {
          .name {
            margin-left: 4px;
            font-size: 12px;
          }
        }
        .icon-box {
          margin-right: 0;
          .svg-icon {
            margin-left: 4px;
            width: 14px;
            height: 14px;
          }
          .number {
            font-size: 10px;
            margin-left: 2px;
          }
        }
      }
    }
  }

  @media (hover: none) {
    .card-wraper .template-card-box .mask-layer {
      /* 触屏设备没有 hover：不常显整张遮罩，仅保留右上角预览入口 */
      opacity: 1 !important;
      background: transparent;
      backdrop-filter: none;
      pointer-events: none;

      .design-button {
        display: none;
      }

      .preview-icon {
        pointer-events: auto;
        background: rgba(255, 255, 255, 0.94);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
      }
    }
  }
</style>
