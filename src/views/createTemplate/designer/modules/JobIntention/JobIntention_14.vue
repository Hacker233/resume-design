<!-- 由 AI 物料工坊自动生成的独立物料：求职意向胶囊 -->
<template>
  <div :style="boxStyle" class="mat-job-intention">
    <slot name="module-title"></slot>
    <div v-if="showField('intendedPositions')" class="intention-item">
      <span class="label">意向岗位：</span>
      <span>{{ module.dataSource.intendedPositions?.value || '未填写' }}</span>
    </div>
    <div v-if="showField('intendedCity')" class="intention-item">
      <span class="label">意向城市：</span>
      <span>{{ module.dataSource.intendedCity?.value || '未填写' }}</span>
    </div>
    <div v-if="showField('expectSalary')" class="intention-item">
      <span class="label">期望薪资：</span>
      <span>{{ module.dataSource.expectSalary?.value || '未填写' }}</span>
    </div>
    <div v-if="showField('jobStatus')" class="intention-item">
      <span class="label">工作状态：</span>
      <span>{{ module.dataSource.jobStatus?.value || '未填写' }}</span>
    </div>
    <div v-if="showField('jobSearchType')" class="intention-item">
      <span class="label">求职类型：</span>
      <span>{{ module.dataSource.jobSearchType?.value || '未填写' }}</span>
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
.mat-job-intention {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  overflow-wrap: anywhere;
  min-width: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  background-color: #ffffff;
  border: 1px solid #f3f2f1;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.intention-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  line-height: 1.5;
}

.label {
  color: #605e5c;
}
</style>
