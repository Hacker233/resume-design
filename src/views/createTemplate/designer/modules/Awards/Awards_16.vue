<!-- 由 AI 物料工坊自动生成的独立物料：荣誉奖项 -->
<template>
  <div :style="boxStyle" class="mat-awards">
    <slot name="module-title"></slot>
    <div class="grid-container">
      <div v-for="(item, index) in module.dataSource.list?.value || []" :key="index" class="award-card">
        <div class="card-header">
          <span class="badge-number">{{ index + 1 }}</span>
          <h3 v-if="showField('awardsName')">{{ item.awardsName?.value || '未命名奖项' }}</h3>
          <span v-if="showField('date') && formatDate(item.date?.value)" class="award-date">{{ formatDate(item.date?.value) }}</span>
        </div>
        <div class="card-content">
          <p v-if="showField('awardsGrade') && item.awardsGrade?.value"><strong>等级：</strong>{{ item.awardsGrade.value }}</p>
          <p v-if="showField('awardsAbstract') && item.awardsAbstract?.value" class="award-abstract" v-dompurify-html="item.awardsAbstract.value"></p>
          <p v-if="showField('awardsGrade') && showField('awardsAbstract') && !item.awardsGrade?.value && !item.awardsAbstract?.value" class="empty">暂无奖项详情</p>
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
.mat-awards {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 14px;
}
.award-card {
  background: #ffffff;
  border: 1px solid #e5e5e5;
  border-top: 3px solid #f4cf4a;
  border-radius: 6px;
  padding: 14px 16px;
  position: relative;
  overflow-wrap: anywhere;
  min-width: 0;
  box-sizing: border-box;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.badge-number {
  background: #fff7d6;
  color: #7c5a00;
  border: 1px solid #f4cf4a;
  padding: 1px 7px;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}
.card-header h3 {
  font-size: 15px;
  color: #323130;
  margin: 0;
  flex: 1;
  min-width: 0;
}
.award-date {
  font-size: 12px;
  color: #605e5c;
}
.card-content p {
  font-size: 13px;
  color: #605e5c;
  margin: 4px 0;
  line-height: 1.6;
}
.award-abstract {
  color: #334155 !important;
}
.empty {
  color: #94a3b8 !important;
}
</style>
