<!-- 由 AI 物料工坊自动生成的独立物料：教育经历卡片流 -->
<template>
  <div :style="boxStyle" class="mat-education">
    <slot name="module-title"></slot>
    <div class="card-container">
      <div v-for="(item, index) in module.dataSource.list.value" :key="index" class="card">
        <div v-if="showField('schoolName')" class="card-header">
          <span class="badge">{{ index + 1 }}</span>
          <h3>{{ item.schoolName?.value }}</h3>
        </div>
        <div class="card-body">
          <p v-if="showField('specialized')"><strong>专业:</strong> {{ item.specialized?.value }}</p>
          <p v-if="showField('degree')"><strong>学位:</strong> {{ item.degree?.value }}</p>
          <p v-if="showField('date')"><strong>时间:</strong> {{ formatDate(item.date?.value) }}</p>
          <div v-if="showField('majorCourse')" class="major-course">
            <strong>主要课程:</strong>
            <div class="course-content" v-dompurify-html="item.majorCourse?.value || ''"></div>
          </div>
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
const showField = (key: string) => (props.module?.props as any)?.[key]?.show !== false;
const formatDate = (value: any) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean).join(' - ');
  }
  return value ? String(value) : '';
};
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

.card-body p,
.major-course {
  font-size: 13px;
  color: #323130;
  margin: 5px 0;
}
.major-course .course-content {
  margin-top: 3px;
  line-height: 1.6;
  color: #475569;
}
.course-content :deep(p) {
  margin: 0 0 3px;
}
</style>
