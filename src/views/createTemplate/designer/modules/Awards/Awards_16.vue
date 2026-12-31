<!-- 由 AI 物料工坊自动生成的独立物料：荣誉奖项 -->
<template>
  <div :style="boxStyle" class="mat-awards">
    <slot name="module-title"></slot>
    <div class="grid-container">
      <div v-for="(item, index) in module.dataSource.list.value" :key="index" class="award-card">
        <div class="card-header">
          <span class="badge-number">{{ index + 1 }}</span>
          <h3>{{ item.awardsName?.value || '未命名奖项' }}</h3>
        </div>
        <div class="card-content">
          <p><strong>等级：</strong>{{ item.awardsGrade?.value || '无等级信息' }}</p>
          <p><strong>日期：</strong>{{ item.date?.value?.[0] }} - {{ item.date?.value?.[1] || '至今' }}</p>
          <p><strong>摘要：</strong>{{ item.awardsAbstract?.value || '暂无描述' }}</p>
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
.mat-awards {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}
.award-card {
  background: #ffffff;
  border: 1px solid #e5e5e5;
  padding: 20px;
  position: relative;
  overflow-wrap: anywhere;
  min-width: 0;
  box-sizing: border-box;
}
.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.badge-number {
  background: #ffc90e;
  color: #fff;
  padding: 2px 6px;
  border-radius: 50%;
  font-size: 12px;
  margin-right: 10px;
}
.card-header h3 {
  font-size: 16px;
  color: #323130;
  margin: 0;
}
.card-content p {
  font-size: 14px;
  color: #605e5c;
  margin: 5px 0;
}
</style>
