<!-- 由 AI 物料工坊自动生成的独立物料：技能雷达图 -->
<template>
  <div :style="boxStyle" class="mat-skills">
    <slot name="module-title"></slot>
    <div class="skills-layout">
      <svg class="radar-svg" viewBox="0 0 360 360" preserveAspectRatio="xMidYMid meet" aria-label="技能雷达图">
        <g fill="none" stroke="#e2e8f0" stroke-width="1">
          <circle cx="180" cy="180" r="40" />
          <circle cx="180" cy="180" r="80" />
          <circle cx="180" cy="180" r="120" />
          <line
            v-for="(item, index) in skillItems"
            :key="`axis-${index}`"
            x1="180"
            y1="180"
            :x2="pointAt(index, 120).x"
            :y2="pointAt(index, 120).y"
          />
        </g>
        <polygon :points="radarPoints" fill="rgba(0, 120, 212, 0.18)" stroke="#0078d4" stroke-width="2.5" />
        <g v-for="(item, index) in skillItems" :key="`point-${index}`">
          <circle :cx="pointAt(index, levelRadius(item)).x" :cy="pointAt(index, levelRadius(item)).y" r="4" fill="#0078d4" />
          <text
            v-if="showField('skillName')"
            :x="pointAt(index, 140).x"
            :y="pointAt(index, 140).y"
            text-anchor="middle"
            dominant-baseline="middle"
            font-size="11"
            fill="#475569"
          >
            {{ item.name }}
          </text>
        </g>
      </svg>
      <div class="skill-list">
        <div v-for="(item, index) in skillItems" :key="index" class="skill-row">
          <div v-if="showField('skillName') || showField('proficiency')" class="skill-head">
            <span v-if="showField('skillName')" class="skill-name">{{ item.name }}</span>
            <span v-if="showField('proficiency')" class="skill-level">{{ item.label }}</span>
          </div>
          <div v-if="showField('proficiency')" class="skill-bar">
            <span :style="{ width: `${Math.round(item.level * 100)}%` }"></span>
          </div>
          <p v-if="showField('introduce') && item.introduce" class="skill-intro">{{ item.introduce }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
import { useGetBoxStyle } from '../../hooks/useGetStyle';
const props = defineProps<{ module: IModule }>();
const boxStyle = useGetBoxStyle(props);
const showField = (key: string) => (props.module?.props as any)?.[key]?.show !== false;

const parseLevel = (value: any) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0.15, Math.min(1, value > 1 ? value / 100 : value));
  }
  const text = String(value || '');
  if (/精通|专家/.test(text)) return 1;
  if (/熟练|掌握/.test(text)) return 0.85;
  if (/熟悉|良好/.test(text)) return 0.68;
  if (/了解|一般|入门/.test(text)) return 0.45;
  if (/较弱|初学/.test(text)) return 0.3;
  return 0.65;
};

const skillItems = computed(() =>
  (props.module?.dataSource?.list?.value || []).slice(0, 8).map((item: any) => {
    const label = String(item?.proficiency?.value || '掌握');
    return {
      name: String(item?.skillName?.value || '技能'),
      label,
      level: parseLevel(item?.proficiency?.value),
      introduce: String(item?.introduce?.value || '').trim(),
    };
  })
);

const pointAt = (index: number, radius: number) => {
  const total = Math.max(1, skillItems.value.length);
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return {
    x: 180 + radius * Math.cos(angle),
    y: 180 + radius * Math.sin(angle),
  };
};
const levelRadius = (item: any) => 120 * (item?.level || 0.65);
const radarPoints = computed(() =>
  skillItems.value
    .map((item: any, index: number) => {
      const point = pointAt(index, levelRadius(item));
      return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
    })
    .join(' ')
);
</script>
<style scoped>
.mat-skills {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.skills-layout {
  display: grid;
  grid-template-columns: minmax(180px, 240px) minmax(0, 1fr);
  gap: 16px;
  align-items: center;
}
.radar-svg {
  width: 100%;
  height: auto;
  max-width: 260px;
  margin: 0 auto;
  display: block;
}
.skill-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.skill-row {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 7px 10px;
}
.skill-head {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  margin-bottom: 5px;
}
.skill-name {
  font-weight: 700;
  color: #1f2937;
}
.skill-level {
  color: #0078d4;
  flex-shrink: 0;
}
.skill-bar {
  height: 6px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}
.skill-bar span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: #0078d4;
}
.skill-intro {
  margin: 5px 0 0;
  font-size: 11px;
  line-height: 1.5;
  color: #64748b;
  overflow-wrap: anywhere;
}
</style>
