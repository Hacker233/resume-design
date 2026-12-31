<!-- 由 AI 物料工坊自动生成的独立物料：校园经历时间轴 -->
<template>
  <div :style="boxStyle" class="mat-campus-experience">
    <slot name="module-title"></slot>
    <div class="timeline-container">
      <div v-for="(item, index) in module.dataSource.list.value" :key="index" class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="date">{{ item.date?.value?.[0] }} - {{ item.date?.value?.[1] }}</div>
          <div class="title">{{ item.campusBriefly?.value }}</div>
          <div class="description">
            <p>{{ item.campusDuty?.value }}</p>
            <p>{{ item.campusContent?.value }}</p>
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
</script>

<style scoped>
.mat-campus-experience {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.timeline-container {
  display: flex;
  flex-direction: column;
  position: relative;
  padding: 20px 0;
}

.timeline-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
  position: relative;
}

.timeline-dot {
  width: 10px;
  height: 10px;
  background-color: #0078d4;
  border-radius: 50%;
  margin-right: 15px;
  position: absolute;
  left: -20px;
  top: 10px;
}

.timeline-content {
  width: 100%;
  max-width: calc(100% - 30px);
  background-color: #ffffff;
  border: 1px solid #f3f2f1;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.date {
  font-size: 12px;
  color: #605e5c;
  margin-bottom: 5px;
}

.title {
  font-size: 14px;
  font-weight: bold;
  color: #323130;
  margin-bottom: 10px;
}

.description p {
  font-size: 12px;
  color: #323130;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
</style>
