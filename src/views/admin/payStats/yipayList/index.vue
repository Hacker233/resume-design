<template>
  <div class="order-center-page">
    <el-tabs v-model="activeTab" class="order-center-tabs">
      <el-tab-pane label="历史易支付订单" name="legacy">
        <legacy-yipay-order-list v-if="activeTab === 'legacy'" />
      </el-tab-pane>
      <el-tab-pane label="统一支付订单" name="unified">
        <unified-order-list v-if="activeTab === 'unified'" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script lang="ts" setup>
  import { ref } from 'vue';
  import LegacyYipayOrderList from './components/LegacyYipayOrderList.vue';
  import UnifiedOrderList from '../../components/UnifiedOrderList.vue';

  const activeTab = ref<'legacy' | 'unified'>('legacy');
</script>
<style lang="scss" scoped>
  .order-center-page {
    .order-center-tabs {
      :deep(.el-tabs__header) {
        margin-bottom: 16px;
      }
    }
  }
</style>
