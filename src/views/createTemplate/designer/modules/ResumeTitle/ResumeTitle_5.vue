<template>
  <div :style="boxStyle" class="table-resume-title">
    <p v-if="showTitle" v-dompurify-html="module.dataSource.title.value" :style="titleStyle"></p>
  </div>
</template>
<script lang="ts" setup>
  import { computed } from 'vue';
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetBoxStyle } from '../../hooks/useGetStyle';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';
  const props = defineProps<{ module: IModule }>();
  const boxStyle = useGetBoxStyle(props);
  const titleStyle = useGetCustomStyle(props.module, 'title');
  const showTitle = computed(() => props.module.props?.title?.show !== false);
</script>
<style lang="scss" scoped>
  p { margin: 0; }
</style>
