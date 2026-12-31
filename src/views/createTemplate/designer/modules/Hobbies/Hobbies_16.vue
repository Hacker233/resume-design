<!-- 由 AI 物料工坊自动生成的独立物料：兴趣爱好标签云 -->
<template>
  <div :style="boxStyle" class="mat-hobbies">
    <slot name="module-title"></slot>
    <div class="tag-cloud">
      <span v-for="(hobby, index) in module.dataSource.content?.value.split(',')" :key="index" :class="{ 'tag': true, 'highlight': index % 3 === 0 }">{{ hobby.trim() }}</span>
    </div>
  </div>
</template>
<script setup lang="ts">
import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
import { useGetBoxStyle } from '../../hooks/useGetStyle';
const props = defineProps<{ module: IModule }>();
const boxStyle = useGetBoxStyle(props);
</script>
<style scoped>
.mat-hobbies {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 20px;
}
.tag {
  background-color: #f3f2f1;
  color: #323130;
  padding: 8px 16px;
  border-radius: 5px;
  font-size: 14px;
}
.highlight {
  background-color: #ffc90e;
  color: #323130;
  font-weight: bold;
}
</style>
