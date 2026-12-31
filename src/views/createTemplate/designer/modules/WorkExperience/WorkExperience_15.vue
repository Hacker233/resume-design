<!-- 由 AI 物料工坊自动生成的独立物料：工作经历卡片式布局 -->
<template>
  <div :style="boxStyle" class="mat-experience-cards">
    <slot name="module-title"></slot>
    <div class="cards-container">
      <div v-for="(item, index) in module.dataSource.list.value" :key="index" class="card">
        <div class="card-header">
          <span class="date">{{ item.date?.value?.[0] }} - {{ item.date?.value?.[1] || '至今' }}</span>
          <span class="company-name">{{ item.companyName?.value }}</span>
        </div>
        <div class="card-body">
          <h3 class="post-title">{{ item.posts?.value }}</h3>
          <p class="job-content">{{ item.jobContent?.value }}</p>
        </div>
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
.mat-experience-cards {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.card {
  background-color: #ffffff;
  border: 1px solid #605e5c;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.date {
  color: #605e5c;
  font-size: 14px;
}

.company-name {
  color: #0078d4;
  font-weight: bold;
  font-size: 16px;
}

.post-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
}

.job-content {
  font-size: 14px;
  color: #323130;
  line-height: 1.5;
}
</style>
