<!-- 由 AI 物料工坊自动生成的独立物料：个人信息卡片 -->
<template>
  <div :style="boxStyle" class="mat-personal-info">
    <div class="avatar-container">
      <svg v-if="module.dataSource.avatar?.value" width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="100" fill="#f3f2f1"/>
      </svg>
      <img v-else src="" alt="Avatar Placeholder" class="avatar" />
    </div>
    <div class="info-section">
      <h2>{{ module.dataSource.name?.value }}</h2>
      <p class="abstract">{{ module.dataSource.abstract?.value || '无简介' }}</p>
      <ul class="contact-list">
        <li>年龄: {{ module.dataSource.age?.value || '未填写' }}</li>
        <li>地址: {{ module.dataSource.address?.value || '未填写' }}</li>
        <li>工作年限: {{ module.dataSource.workService?.value || '未填写' }}</li>
        <li>电话: {{ module.dataSource.phoneNumber?.value || '未填写' }}</li>
        <li>邮箱: {{ module.dataSource.email?.value || '未填写' }}</li>
        <li>学历: {{ module.dataSource.degree?.value || '未填写' }}</li>
      </ul>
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
.mat-personal-info {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.avatar-container {
  flex-shrink: 0;
  position: relative;
}
.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}
.info-section {
  flex-grow: 1;
}
h2 {
  font-size: 18px;
  color: #0078d4;
  margin-bottom: 10px;
}
.abstract {
  color: #605e5c;
  font-size: 14px;
  margin-bottom: 15px;
}
.contact-list {
  list-style-type: disc;
  padding-left: 20px;
  line-height: 1.5;
}
.contact-list li {
  margin-bottom: 5px;
}
</style>
