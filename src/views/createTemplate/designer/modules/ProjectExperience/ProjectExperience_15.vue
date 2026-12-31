<!-- 由 AI 物料工坊自动生成的独立物料：项目经历卡片展示 -->
<template>
  <div :style="boxStyle" class="mat-project-experience">
    <slot name="module-title"></slot>
    <div v-for="(item, index) in module.dataSource.list?.value || []" :key="index" class="project-card">
      <div class="project-rail">
        <span class="badge">{{ String(index + 1).padStart(2, '0') }}</span>
      </div>
      <div class="project-main">
        <div v-if="showField('companyName') || showField('date')" class="card-header">
          <h3 v-if="showField('companyName')">
            {{ item.companyName?.value || (showField('contentTtile') ? item.contentTtile?.value : '') || '项目经历' }}
          </h3>
          <span v-if="showField('date')" class="date-range">{{ formatDate(item.date?.value) }}</span>
        </div>
        <div v-if="showField('posts') || (showField('contentTtile') && item.contentTtile?.value)" class="meta-line">
          <span v-if="showField('posts') && item.posts?.value" class="role">{{ item.posts.value }}</span>
          <span v-if="showField('contentTtile') && item.contentTtile?.value" class="content-title">{{ item.contentTtile.value }}</span>
        </div>
        <template v-if="showField('jobContent')">
          <ul v-if="getJobLines(item).length" class="job-content">
            <li v-for="(line, lineIndex) in getJobLines(item)" :key="lineIndex" v-dompurify-html="line"></li>
          </ul>
          <p v-else class="job-content empty">暂无项目内容</p>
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
.mat-project-experience {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.project-card {
  display: flex;
  gap: 14px;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 14px;
  padding: 14px 16px;
  overflow-wrap: anywhere;
  min-width: 0;
  box-sizing: border-box;
}
.project-rail {
  flex-shrink: 0;
}
.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background-color: #fff7d6;
  color: #7c5a00;
  font-weight: 700;
  border: 1px solid #f4cf4a;
  border-radius: 50%;
}
.project-main {
  flex: 1;
  min-width: 0;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}
h3 {
  font-size: 15px;
  font-weight: 700;
  margin: 0;
  color: #1f2937;
}
.date-range {
  color: #605e5c;
  font-size: 12px;
}
.meta-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}
.role {
  font-size: 12px;
  color: #0078d4;
  font-weight: 600;
}
.content-title {
  font-size: 12px;
  color: #475569;
  background: #f1f5f9;
  border-radius: 4px;
  padding: 1px 6px;
}
.job-content {
  list-style: disc;
  margin: 0;
  padding-left: 18px;
  color: #323130;
  font-size: 13px;
  line-height: 1.65;
}
.job-content li {
  margin-bottom: 2px;
}
.job-content.empty {
  list-style: none;
  padding-left: 0;
  color: #94a3b8;
}
</style>
