<template>
  <div class="source-license-center">
    <div class="source-license-center-head">
      <div>
        <h2>源码授权与交付中心</h2>
        <p>统一管理微信手工成交、在线支付和历史付费用户；发布源码版本后可按授权范围批量推送更新邮件。</p>
      </div>
    </div>
    <el-tabs v-model="activeTab" class="source-license-tabs">
      <el-tab-pane label="源码授权用户" name="licenses">
        <LicenseTab v-if="activeTab === 'licenses'" />
      </el-tab-pane>
      <el-tab-pane label="版本发布与邮件推送" name="releases">
        <ReleaseTab v-if="activeTab === 'releases'" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script lang="ts" setup>
  import { ref } from 'vue';
  import LicenseTab from './components/LicenseTab.vue';
  import ReleaseTab from './components/ReleaseTab.vue';

  const activeTab = ref<'licenses' | 'releases'>('licenses');
</script>
<style lang="scss" scoped>
  .source-license-center {
    .source-license-center-head {
      margin-bottom: 14px;
      h2 {
        margin: 0 0 6px;
        font-size: 18px;
        font-weight: 700;
        color: #263244;
      }
      p {
        margin: 0;
        font-size: 12px;
        line-height: 1.6;
        color: #8a95a6;
      }
    }
    .source-license-tabs {
      :deep(.el-tabs__item) {
        font-size: 14px;
        font-weight: 600;
      }
    }
  }
</style>
