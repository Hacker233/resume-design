<template>
  <div :style="boxStyle" class="base-info-14-box">
    <div class="base-info-14-ring"></div>
    <div class="base-info-14-dot"></div>
    <div class="base-info-14-inner" :style="userInfoBlock">
      <hj-avatar-1 v-if="module.props.avatar.show" :module="module"></hj-avatar-1>
      <div class="base-info-14-content" :style="nameAbstractBox">
        <hj-name-1 v-if="module.props.name.show" :module="module"></hj-name-1>
        <hj-abstract-1 v-if="module.props.abstract.show" :module="module"></hj-abstract-1>
        <hj-user-base-info-1 :module="module"></hj-user-base-info-1>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetBoxStyle } from '../../hooks/useGetStyle';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';
  import hjAvatar1 from '../components/hj-avatar-1.vue';
  import hjName1 from '../components/hj-name-1.vue';
  import hjAbstract1 from '../components/hj-abstract-1.vue';
  import hjUserBaseInfo1 from '../components/hj-user-base-info-1.vue';

  const props = defineProps<{
    module: IModule;
  }>();

  // 返回样式
  const boxStyle = useGetBoxStyle(props);
  // 信息模块样式
  const userInfoBlock = useGetCustomStyle(props.module, 'userInfoBlock');
  // 姓名简介整体样式
  const nameAbstractBox = useGetCustomStyle(props.module, 'nameAbstractBox');
</script>

<style lang="scss" scoped>
  .base-info-14-box {
    position: relative;
    overflow: hidden;
    box-sizing: border-box;

    .base-info-14-ring {
      position: absolute;
      top: -72px;
      right: -48px;
      width: 190px;
      height: 190px;
      border: 28px solid rgba(217, 176, 120, 0.16);
      border-radius: 50%;
      pointer-events: none;
      z-index: 0;
    }

    .base-info-14-dot {
      position: absolute;
      left: 32%;
      bottom: -78px;
      width: 150px;
      height: 150px;
      background: rgba(194, 107, 74, 0.18);
      border-radius: 50%;
      pointer-events: none;
      z-index: 0;
    }

    .base-info-14-inner {
      position: relative;
      z-index: 1;
      width: 100%;
      min-width: 0;
    }

    .base-info-14-content {
      min-width: 0;
    }

    :deep(.avatar-1-box) {
      overflow: hidden;
    }
  }
</style>
