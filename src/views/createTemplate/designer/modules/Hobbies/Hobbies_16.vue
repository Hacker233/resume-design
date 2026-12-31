<!-- 由 AI 物料工坊自动生成的独立物料：兴趣爱好标签云 -->
<template>
  <div :style="boxStyle" class="mat-hobbies">
    <slot name="module-title"></slot>
    <div v-if="showField('content')" class="tag-cloud">
      <span v-for="(hobby, index) in hobbyTags" :key="index" :class="{ 'tag': true, 'highlight': index % 3 === 0 }">{{ hobby }}</span>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
import { useGetBoxStyle } from '../../hooks/useGetStyle';
const props = defineProps<{ module: IModule }>();
const boxStyle = useGetBoxStyle(props);
const showField = (key: string) => (props.module?.props as any)?.[key]?.show !== false;
const hobbyTags = computed(() => {
  const raw = String(props.module?.dataSource?.content?.value || '');
  const list = raw
    .split(/[,，、;；\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return list.length ? list : raw.trim() ? [raw.trim()] : ['暂无兴趣爱好'];
});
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
