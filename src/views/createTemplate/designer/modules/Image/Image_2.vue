<!-- 由 AI 物料工坊自动生成的独立物料：拍立得风格图片展示 -->
<template>
  <div :style="boxStyle" class="mat-image-gallery">
    <slot name="module-title"></slot>
    <div class="gallery-container">
      <div v-for="(item, index) in module.dataSource.list?.value || []" :key="index" class="polaroid">
        <template v-if="showField('image')">
          <img v-if="item.image?.value" :src="item.image.value" alt="作品图片" class="image-content" />
          <div v-else class="image-placeholder" :style="{ backgroundColor: `#${(index * 5923).toString(16).slice(-6)}` }"></div>
        </template>
        <div v-if="showField('caption')" class="caption">{{ item.caption?.value || '无描述' }}</div>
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
</script>
<style scoped>
.mat-image-gallery {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  width: 100%;
  max-width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
}

.gallery-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
}

.polaroid {
  position: relative;
  background: #ffffff;
  border: 4px solid #f3f2f1;
  padding: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 150px;
  text-align: center;
}

.image-placeholder,
.image-content {
  width: 100%;
  height: 150px;
  display: block;
  object-fit: cover;
}
.image-placeholder {
  background: linear-gradient(to bottom, #e0e0e0, #c0c0c0);
}

.caption {
  font-size: 12px;
  color: #323130;
  margin-top: 8px;
}
</style>
