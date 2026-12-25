<template>
  <div class="module-title-20" :style="moduleTitleStyle">
    <span class="module-title-20__mark" :style="markStyle"></span>
    <hj-h1-1 :title="module.title" :style="moduleTitleFontStyle"></hj-h1-1>
    <span class="module-title-20__line" :style="moduleTitleLineStyle"></span>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import HjH11 from '../components/hj-h1-1.vue';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';

  const props = defineProps<{
    module: IModule;
  }>();

  // 整体样式
  const moduleTitleStyle: any = useGetCustomStyle(props.module, 'moduleTitle');
  // 标题文字样式
  const moduleTitleFontStyle = useGetCustomStyle(props.module, 'moduleTitleFont');
  // 标题右侧细线样式
  const moduleTitleLineStyle = useGetCustomStyle(props.module, 'moduleTitleLine');

  // 左侧竖条跟随模块主题色 / 边框色
  const markStyle = computed(() => ({
    backgroundColor:
      moduleTitleStyle.value.borderColor || moduleTitleStyle.value.color || '#153e35'
  }));
</script>

<style lang="scss" scoped>
  .module-title-20 {
    box-sizing: border-box;
    overflow: hidden;

    &__mark {
      display: inline-block;
      flex-shrink: 0;
      width: 4px;
      height: 18px;
      margin-right: 10px;
      border-radius: 2px;
    }

    &__line {
      flex: 1;
      min-width: 24px;
      margin-left: 12px;
    }
  }
</style>
