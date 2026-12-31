<!-- 由 AI 物料工坊自动生成的独立物料：技能雷达图 -->
<template>
  <div :style="boxStyle" class="mat-skills">
    <slot name="module-title"></slot>
    <svg width="100%" height="250" viewBox="0 0 360 360" preserveAspectRatio="xMidYMid meet" style="max-width: 100%;">
      <circle cx="180" cy="180" r="160" fill="none" stroke="#e5e5e5" stroke-width="20" />
      <g v-for="(item, index) in module.dataSource.list.value" :key="index">
        <line :x1="180" :y1="180" :x2="180 + 160 * Math.cos((index / module.dataSource.list.value.length) * 2 * Math.PI - Math.PI / 2)" :y2="180 + 160 * Math.sin((index / module.dataSource.list.value.length) * 2 * Math.PI - Math.PI / 2)" stroke="#e5e5e5" stroke-width="20" />
        <text :x="180 + (170 * Math.cos((index / module.dataSource.list.value.length) * 2 * Math.PI - Math.PI / 2))" :y="180 + (170 * Math.sin((index / module.dataSource.list.value.length) * 2 * Math.PI - Math.PI / 2))" text-anchor="middle" alignment-baseline="middle" font-size="14" fill="#605e5c">{{ item.skillName?.value }}</text>
        <line :x1="180" :y1="180" :x2="180 + (160 * (item.proficiency?.value || 0) / 100) * Math.cos((index / module.dataSource.list.value.length) * 2 * Math.PI - Math.PI / 2)" :y2="180 + (160 * (item.proficiency?.value || 0) / 100) * Math.sin((index / module.dataSource.list.value.length) * 2 * Math.PI - Math.PI / 2)" stroke="#0078d4" stroke-width="20" />
      </g>
    </svg>
  </div>
</template>
<script setup lang="ts">
import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
import { useGetBoxStyle } from '../../hooks/useGetStyle';
const props = defineProps<{ module: IModule }>();
const boxStyle = useGetBoxStyle(props);
</script>
<style scoped>
.mat-skills {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
</style>
