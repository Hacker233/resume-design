<!-- 由 AI 物料工坊自动生成的独立物料：校园经历时间轴 -->
<template>
  <div :style="boxStyle" class="mat-campus-experience">
    <slot name="module-title"></slot>
    <div class="timeline-container">
      <div v-for="(item, index) in module.dataSource.list.value" :key="index" class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div v-if="showField('date')" class="date">{{ formatDate(item.date?.value) }}</div>
          <div v-if="showField('campusBriefly')" class="title">{{ item.campusBriefly?.value }}</div>
          <div v-if="showField('campusDuty') || showField('campusContent')" class="description">
            <p v-if="showField('campusDuty') && item.campusDuty?.value" class="duty">{{ item.campusDuty.value }}</p>
            <div v-if="showField('campusContent') && item.campusContent?.value" class="content" v-dompurify-html="item.campusContent.value"></div>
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

.description .duty {
  font-size: 12px;
  font-weight: 600;
  color: #0078d4;
  margin: 0 0 4px;
}
.description .content {
  font-size: 12px;
  color: #323130;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.description .content :deep(p) {
  margin: 0 0 3px;
}
</style>
