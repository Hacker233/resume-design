<!-- 由 AI 物料工坊自动生成的独立物料：实习经历时间轴 -->
<template>
  <div :style="boxStyle" class="mat-internship-timeline">
    <slot name="module-title"></slot>
    <div v-for="(item, index) in module.dataSource.list?.value || []" :key="index" class="timeline-item">
      <div v-if="showField('date')" class="date-badge">{{ formatDate(item.date?.value) }}</div>
      <div class="content">
        <div v-if="showField('companyName') || (showField('contentTtile') && item.contentTtile?.value)" class="company-line">
          <h3 v-if="showField('companyName')">{{ item.companyName?.value }}</h3>
          <span v-if="showField('contentTtile') && item.contentTtile?.value" class="content-tag">{{ item.contentTtile.value }}</span>
        </div>
        <p v-if="showField('posts')" class="position">{{ item.posts?.value }}</p>
        <template v-if="showField('jobContent')">
          <ul v-if="getJobLines(item).length" class="job-content">
            <li v-for="(line, lineIndex) in getJobLines(item)" :key="lineIndex" v-dompurify-html="line"></li>
          </ul>
          <p v-else class="job-content empty">暂无实习内容</p>
        </template>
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
    const [start, end] = value;
    if (!start && !end) return '';
    return `${start || ''}${end ? ` - ${end}` : ''}`;
  }
  return value ? String(value) : '';
};

const getJobLines = (item: any) => {
  const value = item?.jobContent?.value;
  if (Array.isArray(value)) {
    return value
      .map((entry: any) => {
        if (typeof entry === 'string') return entry;
        if (entry && typeof entry === 'object') {
          return entry.content?.value ?? entry.value ?? entry.text ?? '';
        }
        return '';
      })
      .map((line: any) => String(line ?? '').trim())
      .filter(Boolean);
  }
  return value ? [String(value)] : [];
};
</script>
<style scoped>
.mat-internship-timeline {
  display: flex;
  flex-direction: column;
  gap: 16px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.timeline-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}
.date-badge {
  background: #fff7d6;
  border: 1px solid #f4cf4a;
  color: #7c5a00;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  min-width: 108px;
  text-align: center;
  flex-shrink: 0;
}
.content {
  flex: 1;
  min-width: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 12px 14px;
}
.company-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #0078d4;
}
.content-tag {
  font-size: 12px;
  color: #0078d4;
  background: #eff6ff;
  border-radius: 4px;
  padding: 1px 6px;
}
.position {
  margin: 4px 0 8px;
  font-size: 13px;
  color: #605e5c;
}
.job-content {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  line-height: 1.65;
  color: #323130;
}
.job-content li {
  margin-bottom: 2px;
}
.job-content.empty {
  padding-left: 0;
  color: #94a3b8;
}
</style>
