<template>
  <div :style="moduleTitleStyle" class="table-module-title">
    <span :style="moduleTitleFontStyle">{{ module.title }}</span>
  </div>
</template>
<script lang="ts" setup>
  import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
  import { useGetCustomStyle } from '../../hooks/useGetCustomStyle';
  const props = defineProps<{ module: IModule }>();
  const moduleTitleStyle = useGetCustomStyle(props.module, 'moduleTitle');
  const moduleTitleFontStyle = useGetCustomStyle(props.module, 'moduleTitleFont');
</script>
