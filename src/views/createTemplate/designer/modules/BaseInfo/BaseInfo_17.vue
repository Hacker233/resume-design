<!-- 由 AI 物料工坊自动生成的独立物料：个人信息卡片 -->
<template>
  <div :style="boxStyle" class="mat-personal-info">
    <slot name="module-title"></slot>
    <div class="info-card">
      <div v-if="showField('avatar')" class="avatar-container">
        <img
          v-if="module.dataSource.avatar?.value"
          :src="module.dataSource.avatar.value"
          alt="头像"
          class="avatar"
        />
        <div v-else class="avatar avatar-placeholder">{{ avatarText }}</div>
      </div>
      <div class="info-section">
        <div v-if="showField('name') || (showField('degree') && module.dataSource.degree?.value)" class="name-line">
          <h2 v-if="showField('name')">{{ module.dataSource.name?.value || '姓名' }}</h2>
          <span v-if="showField('degree') && module.dataSource.degree?.value" class="degree">{{ module.dataSource.degree.value }}</span>
        </div>
        <p v-if="showField('abstract') && module.dataSource.abstract?.value" class="abstract">{{ module.dataSource.abstract.value }}</p>
        <ul v-if="contactVisible" class="contact-list">
          <li v-if="showField('age') && module.dataSource.age?.value"><span>年龄</span>{{ module.dataSource.age.value }}</li>
          <li v-if="showField('address') && module.dataSource.address?.value"><span>地址</span>{{ module.dataSource.address.value }}</li>
          <li v-if="showField('workService') && module.dataSource.workService?.value"><span>工作年限</span>{{ module.dataSource.workService.value }}</li>
          <li v-if="showField('phoneNumber') && module.dataSource.phoneNumber?.value"><span>电话</span>{{ module.dataSource.phoneNumber.value }}</li>
          <li v-if="showField('email') && module.dataSource.email?.value"><span>邮箱</span>{{ module.dataSource.email.value }}</li>
        </ul>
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
const contactVisible = computed(
  () =>
    (showField('age') && Boolean(props.module?.dataSource?.age?.value)) ||
    (showField('address') && Boolean(props.module?.dataSource?.address?.value)) ||
    (showField('workService') && Boolean(props.module?.dataSource?.workService?.value)) ||
    (showField('phoneNumber') && Boolean(props.module?.dataSource?.phoneNumber?.value)) ||
    (showField('email') && Boolean(props.module?.dataSource?.email?.value))
);
const avatarText = computed(() => {
  const name = String(props.module?.dataSource?.name?.value || '猫步');
  return name.slice(0, 1) || '猫';
});
</script>
<style scoped>
.mat-personal-info {
  width: 100%;
  max-width: 100%;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.info-card {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  padding: 16px;
  border: 1px solid #dbe3ec;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}
.avatar-container {
  flex-shrink: 0;
  position: relative;
}
.avatar {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  border: 2px solid #dbeafe;
  background: #eff6ff;
}
.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  font-weight: 700;
  color: #0078d4;
}
.info-section {
  flex: 1;
  min-width: 0;
}
.name-line {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}
h2 {
  font-size: 18px;
  color: #0078d4;
  margin: 0;
}
.degree {
  font-size: 11px;
  color: #0078d4;
  background: #eff6ff;
  border-radius: 999px;
  padding: 1px 8px;
}
.abstract {
  color: #605e5c;
  font-size: 12px;
  line-height: 1.6;
  margin: 0 0 8px;
  overflow-wrap: anywhere;
}
.contact-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
  gap: 4px 12px;
  font-size: 12px;
  line-height: 1.6;
  color: #334155;
}
.contact-list li {
  display: flex;
  gap: 6px;
  min-width: 0;
  overflow-wrap: anywhere;
}
.contact-list li span {
  color: #94a3b8;
  flex-shrink: 0;
}
</style>
