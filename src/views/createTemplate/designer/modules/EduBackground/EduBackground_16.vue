<!-- 由 AI 物料工坊自动生成的独立物料：教育经历卡片流 -->
<template>
  <div :style="boxStyle" class="mat-education">
    <slot name="module-title"></slot>
    <div class="card-container">
      <div v-for="(item, index) in module.dataSource.list.value" :key="index" class="card">
        <div class="card-header">
          <span class="badge">{{ index + 1 }}</span>
          <h3>{{ item.schoolName?.value }}</h3>
        </div>
        <div class="card-body">
          <p><strong>专业:</strong> {{ item.specialized?.value }}</p>
          <p><strong>学位:</strong> {{ item.degree?.value }}</p>
          <p><strong>主要课程:</strong> {{ item.majorCourse?.value }}</p>
          <p><strong>时间:</strong> {{ item.date?.value?.[0] }} - {{ item.date?.value?.[1] || '至今' }}</p>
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
.mat-education {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 20px;
}

.card {
  background: #ffffff;
  border: 1px solid #eaeaea;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  overflow-wrap: anywhere;
  min-width: 0;
  box-sizing: border-box;
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.badge {
  background: #ffc90e;
  color: #323130;
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 3px;
  margin-right: 10px;
}

.card h3 {
  font-size: 16px;
  margin: 0;
  color: #0078d4;
}

.card-body p {
  font-size: 14px;
  color: #323130;
  margin: 5px 0;
}
</style>
