<template>
  <div :style="boxStyle" class="image-module">
    <div class="image-list" :style="listStyle">
      <figure
        v-for="(item, index) in displayItems"
        :key="index"
        class="image-item"
        :style="imageBoxStyle"
      >
        <img
          class="image-content"
          :src="item.src"
          :alt="item.caption || '简历图片'"
          :style="imageContentStyle"
        />
        <figcaption
          v-if="showCaption && item.caption"
          class="image-caption"
          :style="captionStyle"
        >
          {{ item.caption }}
        </figcaption>
      </figure>
    </div>
    <div v-if="!displayItems.length" class="image-empty" :style="emptyStyle">
      <span class="image-empty-plus">+</span>
      <p>在右侧上传证书、证明或作品图片</p>
      <span class="image-empty-tip">支持多张图片，可在「样式设置 → 图片样式」调整尺寸</span>
    </div>
  </div>
</template>
<script setup lang="ts">
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetBoxStyle } from '../../hooks/useGetStyle';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';

  const props = defineProps<{
    module: IModule;
  }>();

  // 整体样式
  const boxStyle = useGetBoxStyle(props);

  // 图片与说明文字样式
  const imageCss = useGetCustomStyle(props.module, 'image');
  const captionCss = useGetCustomStyle(props.module, 'caption');
  // 样式面板的「文字对齐」写入 justifyContent，这里兼容 textAlign 默认值并映射到文字对齐
  const captionStyle = computed(() => {
    const css: any = captionCss.value || {};
    return {
      ...css,
      textAlign: css.justifyContent || css.textAlign || 'center'
    };
  });

  const showCaption = computed(() => props.module.props?.caption?.show !== false);

  // 过滤出已上传的图片
  const displayItems = computed(() => {
    const list = props.module.dataSource?.list?.value;
    if (!Array.isArray(list)) return [];
    return list
      .filter((item: any) => item?.image?.value)
      .map((item: any) => ({
        src: item.image.value,
        caption: item.caption?.value || ''
      }));
  });

  // 图片外框尺寸与间距（控制图片尺寸）
  const imageBoxStyle = computed(() => {
    const css: any = imageCss.value || {};
    return {
      width: css.width || '360px',
      maxWidth: '100%',
      marginTop: css.marginTop || '0px',
      marginRight: css.marginRight || '0px',
      marginBottom: css.marginBottom || '0px',
      marginLeft: css.marginLeft || '0px',
      paddingTop: css.paddingTop || '0px',
      paddingRight: css.paddingRight || '0px',
      paddingBottom: css.paddingBottom || '0px',
      paddingLeft: css.paddingLeft || '0px',
      opacity: css.opacity || 1,
      transform: css.transform || ''
    };
  });

  // 图片本身的填充、边框与圆角样式
  const imageContentStyle = computed(() => {
    const css: any = imageCss.value || {};
    return {
      width: '100%',
      height: css.height || '220px',
      objectFit: css.objectFit || 'contain',
      borderTopWidth: css.borderTopWidth || '0px',
      borderRightWidth: css.borderRightWidth || '0px',
      borderBottomWidth: css.borderBottomWidth || '0px',
      borderLeftWidth: css.borderLeftWidth || '0px',
      borderStyle: css.borderStyle || 'solid',
      borderColor: css.borderColor || 'transparent',
      borderTopLeftRadius: css.borderTopLeftRadius || '0px',
      borderTopRightRadius: css.borderTopRightRadius || '0px',
      borderBottomLeftRadius: css.borderBottomLeftRadius || '0px',
      borderBottomRightRadius: css.borderBottomRightRadius || '0px'
    };
  });

  // 图片列表对齐方式跟随模块整体对齐设置
  const listStyle = computed(() => {
    const alignItems = props.module.css?.alignItems || 'flex-start';
    const justifyContent =
      alignItems === 'center' ? 'center' : alignItems === 'flex-end' ? 'flex-end' : 'flex-start';
    return { justifyContent };
  });

  // 空状态占位跟随图片默认尺寸
  const emptyStyle = computed(() => {
    const css: any = imageCss.value || {};
    return {
      width: css.width || '360px',
      maxWidth: '100%',
      minHeight: css.height || '220px'
    };
  });
</script>
<style lang="scss" scoped>
  .image-module {
    width: 100%;
    box-sizing: border-box;

    .image-list {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      width: 100%;
    }

    .image-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 0 0 auto;
      max-width: 100%;
      margin: 0;
      box-sizing: border-box;
    }

    .image-content {
      display: block;
      max-width: 100%;
      background: #fff;
      box-sizing: border-box;
    }

    .image-caption {
      display: block;
      width: 100%;
      box-sizing: border-box;
      word-break: break-word;
    }

    .image-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 18px;
      box-sizing: border-box;
      color: #8c939d;
      font-size: 13px;
      line-height: 1.5;
      text-align: center;
      border: 1px dashed #cfd6dd;
      border-radius: 6px;
      background: #fafbfc;

      .image-empty-plus {
        width: 36px;
        height: 36px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: #eef7f1;
        color: #2cbd99;
        font-size: 24px;
        line-height: 1;
      }

      p {
        margin: 0;
      }

      .image-empty-tip {
        color: #a8b0b8;
        font-size: 12px;
      }
    }
  }

  /* 预览 / 导出时不展示空上传占位 */
  .image-module.module-preview .image-empty {
    display: none;
  }

  @media screen and (max-width: 768px) {
    .image-module {
      .image-item {
        max-width: 100%;
      }
    }
  }
</style>
