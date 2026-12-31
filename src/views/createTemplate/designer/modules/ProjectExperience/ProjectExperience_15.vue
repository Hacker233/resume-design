<!-- 由 AI 物料工坊自动生成的独立物料：项目经历卡片展示 -->
<template>
  <div :style="boxStyle" class="mat-project-experience">
    <slot name="module-title"></slot>
    <div v-for="(item, index) in module.dataSource.list.value" :key="index" class="project-card">
      <div class="card-header">
        <span class="badge">{{ index + 1 }}</span>
        <h3>{{ item.contentTitle?.value }}</h3>
        <p class="company-name">{{ item.companyName?.value }}</p>
        <p class="date-range">{{ item.date?.value?.[0] }} - {{ item.date?.value?.[1] || '至今' }}</p>
      </div>
      <div class="card-content">
        <p class="job-content">{{ item.jobContent?.value }}</p>
        <p class="posts">{{ item.posts?.value }}</p>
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
.mat-project-experience {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.project-card {
  background-color: #ffffff;
  border: 1px solid #eaeaea;
  margin-bottom: 20px;
  padding: 20px;
  overflow-wrap: anywhere;
  min-width: 0;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 1fr;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.badge {
  background-color: #ffc90e;
  color: #323130;
  font-weight: bold;
  padding: 4px 8px;
  border-radius: 4px;
  margin-right: 10px;
}
h3 {
  font-size: 16px;
  font-weight: bold;
  margin: 0;
}
.company-name, .date-range, .job-content, .posts {
  color: #323130;
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
}
.date-range {
  color: #605e5c;
}
.job-content, .posts {
  margin-top: 10px;
}
</style>
