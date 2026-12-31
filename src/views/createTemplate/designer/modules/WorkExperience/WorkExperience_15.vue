<!-- 由 AI 物料工坊自动生成的独立物料：工作经历卡片式布局 -->
<template>
  <div :style="boxStyle" class="mat-experience-cards">
    <slot name="module-title"></slot>
    <div class="cards-container">
      <div v-for="(item, index) in module.dataSource.list?.value || []" :key="index" class="card">
        <div v-if="showField('date') || showField('companyName')" class="card-header">
          <span v-if="showField('date')" class="date">{{ formatDate(item.date?.value) }}</span>
          <span v-if="showField('companyName')" class="company-name">{{ item.companyName?.value }}</span>
        </div>
        <div class="card-body">
          <h3 v-if="showField('posts') || (showField('contentTtile') && item.contentTtile?.value)" class="post-title">
            <template v-if="showField('posts')">{{ item.posts?.value }}</template>
            <em v-if="showField('contentTtile') && item.contentTtile?.value" class="content-title">{{ item.contentTtile.value }}</em>
          </h3>
          <template v-if="showField('jobContent')">
            <ul v-if="getJobLines(item).length" class="job-content">
              <li v-for="(line, lineIndex) in getJobLines(item)" :key="lineIndex" v-dompurify-html="line"></li>
            </ul>
            <p v-else class="job-content empty">暂无工作内容</p>
          </template>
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
.mat-experience-cards {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.card {
  background-color: #ffffff;
  border: 1px solid #dbe3ec;
  border-left: 4px solid #0078d4;
  border-radius: 8px;
  padding: 14px 16px;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
  overflow-wrap: anywhere;
  min-width: 0;
  box-sizing: border-box;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.date {
  color: #605e5c;
  font-size: 12px;
}

.company-name {
  color: #0078d4;
  font-weight: 700;
  font-size: 14px;
}

.post-title {
  font-size: 15px;
  font-weight: 700;
  margin: 0 0 8px;
  color: #1f2937;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.content-title {
  font-style: normal;
  font-size: 12px;
  font-weight: 600;
  color: #0078d4;
  background: #eff6ff;
  border-radius: 4px;
  padding: 1px 6px;
}

.job-content {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  color: #323130;
  line-height: 1.65;
}

.job-content li {
  margin-bottom: 3px;
}

.job-content.empty {
  padding-left: 0;
  color: #94a3b8;
}
</style>
