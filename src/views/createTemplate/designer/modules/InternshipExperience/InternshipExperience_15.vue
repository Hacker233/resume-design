<!-- 由 AI 物料工坊自动生成的独立物料：实习经历时间轴 -->
<template>
  <div :style="boxStyle" class="mat-internship-timeline">
    <slot name="module-title"></slot>
    <div v-for="(item, index) in module.dataSource.list.value" :key="index" class="timeline-item">
      <div class="date-badge">{{ item.date?.value?.[0] }} - {{ item.date?.value?.[1] || '至今' }}</div>
      <div class="content">
        <h3>{{ item.companyName?.value }}</h3>
        <p class="position">{{ item.posts?.value }}</p>
        <p class="job-content">{{ item.jobContent?.value }}</p>
      </div>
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
.mat-internship-timeline {
  display: flex;
  flex-direction: column;
  gap: 20px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.timeline-item {
  display: flex;
  align-items: center;
  gap: 20px;
}
.date-badge {
  background: #ffc90e;
  color: #323130;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 14px;
  min-width: 100px;
  text-align: center;
}
.content {
  flex: 1;
}
h3 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #0078d4;
}
.position {
  margin: 4px 0 8px;
  font-size: 14px;
  color: #605e5c;
}
.job-content {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: #323130;
}
</style>
