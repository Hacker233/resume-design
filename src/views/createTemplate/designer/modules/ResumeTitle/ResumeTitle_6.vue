<!-- 由 AI 物料工坊自动生成的独立物料：前端开发简历标题 -->
<template>
  <div :style="boxStyle" class="mat-title">
    <div v-if="showField('title') || module.dataSource.jobPosition?.value" class="title-container">
      <h1 v-if="showField('title')" class="name" v-dompurify-html="module.dataSource.title?.value || '个人简历'"></h1>
      <p v-if="module.dataSource.jobPosition?.value" class="job-position">
        应聘岗位：{{ module.dataSource.jobPosition.value }}
      </p>
      <div v-if="showField('title')" class="title-line"></div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
import { useGetBoxStyle } from '../../hooks/useGetStyle';
const props = defineProps<{ module: IModule }>();
const boxStyle = useGetBoxStyle(props);
const showField = (key: string) => (props.module?.props as any)?.[key]?.show !== false;
</script>
<style scoped>
.mat-title {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.title-container {
  background: #ffffff;
  border: 2px solid #0078d4;
  border-radius: 8px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
}
.name {
  font-size: 24px;
  color: #0078d4;
  margin: 0 0 8px;
  line-height: 1.3;
}
.job-position {
  font-size: 14px;
  color: #323130;
  margin: 0 0 8px;
}
.title-line {
  width: 56px;
  height: 3px;
  border-radius: 999px;
  background: #0078d4;
}
</style>
