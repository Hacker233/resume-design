<!-- 由 AI 物料工坊自动生成的独立物料：引用式自我评价 -->
<template>
  <div :style="boxStyle" class="mat-self-evaluation">
    <slot name="module-title"></slot>
    <template v-if="showField('content')">
      <div v-if="module.dataSource.content?.value" class="quote-card">
        <div class="quote-content" v-dompurify-html="module.dataSource.content.value"></div>
        <div class="quote-line"></div>
      </div>
      <div v-else class="empty-placeholder">请填写自我评价内容</div>
    </template>
  </div>
</template>
<script setup lang="ts">
import { IModule } from '@/views/createTemplate/types/IHJNewSchema';
import { useGetBoxStyle } from '../../hooks/useGetStyle';

const props = defineProps<{ module: IModule }>();
const boxStyle = useGetBoxStyle(props);
const showField = (key: string) => (props.module?.props as any)?.[key]?.show !== false;
</script>
<style scoped>
.mat-self-evaluation {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.quote-card {
  display: flex;
  align-items: center;
  margin-top: 1rem;
  padding: 1.5rem;
  border: 1px solid #eaeaea;
  border-left: 5px solid #ffc90e;
  background: #ffffff;
}

.quote-content {
  font-size: 14px;
  line-height: 1.6;
  color: #323130;
  overflow-wrap: anywhere;
  min-width: 0;
  box-sizing: border-box;
}

.quote-line {
  width: 3px;
  height: 100%;
  background-color: #0078d4;
  margin-left: 1rem;
}

.empty-placeholder {
  color: #605e5c;
  text-align: center;
  font-size: 14px;
}
</style>
