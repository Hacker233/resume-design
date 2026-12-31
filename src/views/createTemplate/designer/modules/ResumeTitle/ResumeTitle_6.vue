<!-- 由 AI 物料工坊自动生成的独立物料：前端开发简历标题 -->
<template>
  <div :style="boxStyle" class="mat-title">
    <div class="title-container">
      <h1 class="name">{{ module.dataSource.title?.value || '姓名' }}</h1>
      <p class="job-position">应聘岗位：{{ module.dataSource.jobPosition?.value || '前端开发' }}</p>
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
  .mat-title {
    width: 100%;
    max-width: 100%;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .title-container {
    background: #ffffff;
    border: 2px solid #0078d4;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.1);
  }
  .name {
    font-size: 24px;
    color: #0078d4;
    margin-bottom: 10px;
  }
  .job-position {
    font-size: 18px;
    color: #323130;
  }
</style>
