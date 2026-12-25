<template>
  <div :style="boxStyle" class="table-text-box">
    <slot name="module-title"></slot>
    <div v-if="showContent" :style="rowStyle">
      <div :style="contentCell" v-dompurify-html="module.dataSource?.content?.value || ''"></div>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { computed } from 'vue';
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetBoxStyle } from '../../hooks/useGetStyle';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';
  const props = defineProps<{ module: IModule }>();
  const boxStyle = useGetBoxStyle(props);
  const rowStyle = useGetCustomStyle(props.module, 'rowStyle');
  const contentCell = useGetCustomStyle(props.module, 'contentCell');
  const showContent = computed(() => props.module.props?.content?.show !== false);
</script>
<style lang="scss" scoped>
  .table-text-box :deep(ul) { margin: 0; padding-left: 18px; }
</style>
