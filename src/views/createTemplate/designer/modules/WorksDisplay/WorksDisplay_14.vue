<!-- 由 AI 物料工坊自动生成的独立物料：作品展示 -->
<template>
  <div :style="boxStyle" class="mat-works">
    <slot name="module-title"></slot>
    <div class="works-grid" v-if="module.dataSource.list?.value && module.dataSource.list.value.length > 0">
      <div class="work-item" v-for="(item, index) in module.dataSource.list.value" :key="index">
        <div class="work-card">
          <div v-if="showField('worksName') || (showField('worksLink') && isValidLink(item.worksLink?.value))" class="work-header">
            <span v-if="showField('worksName')" class="work-title">{{ item.worksName?.value || '未命名作品' }}</span>
            <a v-if="showField('worksLink') && isValidLink(item.worksLink?.value)" :href="item.worksLink.value">查看项目</a>
          </div>
          <div v-if="showField('worksIntroduce')" class="work-content" v-dompurify-html="item.worksIntroduce?.value || '无描述'"></div>
        </div>
      </div>
    </div>
    <p v-else>暂无作品展示</p>
  </div>
</template>
<script setup lang="ts">
import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
import { useGetBoxStyle } from '../../hooks/useGetStyle';
const props = defineProps<{ module: IModule }>();
const boxStyle = useGetBoxStyle(props);
const showField = (key: string) => (props.module?.props as any)?.[key]?.show !== false;
const isValidLink = (value: any) => /^https?:\/\/[^\s]+$/i.test(String(value || '').trim());
</script>
<style scoped>
.mat-works {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
}

.work-item {
  overflow-wrap: anywhere;
  min-width: 0;
}

.work-card {
  background: #ffffff;
  border: 1px solid #eaeaea;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.work-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.work-title {
  font-size: 16px;
  font-weight: bold;
  color: #323130;
}

.work-header a {
  text-decoration: none;
  color: #0078d4;
  font-size: 14px;
}

.work-content {
  font-size: 14px;
  color: #605e5c;
  line-height: 1.5;
}
</style>
