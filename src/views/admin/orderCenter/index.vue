<template>
  <div class="order-center-page">
    <el-alert
      v-if="renderError"
      class="order-center-error"
      type="error"
      show-icon
      :closable="false"
      :title="`订单列表加载异常：${renderError}`"
    >
      <template #default>
        <el-button size="small" type="primary" plain @click="retryRender">重新加载</el-button>
      </template>
    </el-alert>
    <el-tabs v-model="activeTab" class="order-center-tabs" @tab-change="handleTabChange">
      <el-tab-pane label="统一支付订单" name="unified">
        <UnifiedOrderList v-if="activeTab === 'unified' && !renderError" :key="renderKey + '-unified'" />
      </el-tab-pane>
      <el-tab-pane label="历史易支付订单" name="legacy-yipay">
        <LegacyYipayOrderList v-if="activeTab === 'legacy-yipay' && !renderError" :key="renderKey + '-yipay'" />
      </el-tab-pane>
      <el-tab-pane label="历史支付宝订单" name="legacy-alipay">
        <LegacyAlipayOrderList v-if="activeTab === 'legacy-alipay' && !renderError" :key="renderKey + '-alipay'" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script lang="ts" setup>
  import { onErrorCaptured, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import UnifiedOrderList from '../components/UnifiedOrderList.vue';
  import LegacyYipayOrderList from '../payStats/yipayList/components/LegacyYipayOrderList.vue';
  import LegacyAlipayOrderList from '../integralManage/AliPayTradeList/components/LegacyAliPayOrderList.vue';

  type OrderTab = 'unified' | 'legacy-yipay' | 'legacy-alipay';
  const validTabs: OrderTab[] = ['unified', 'legacy-yipay', 'legacy-alipay'];
  const route = useRoute();
  const router = useRouter();

  const resolveTab = (value: any): OrderTab => {
    const tab = String(value || '');
    return validTabs.includes(tab as OrderTab) ? (tab as OrderTab) : 'unified';
  };
  const activeTab = ref<OrderTab>(resolveTab(route.query.tab));
  const renderError = ref('');
  const renderKey = ref(0);
  const retryRender = () => {
    renderError.value = '';
    renderKey.value += 1;
  };
  onErrorCaptured((error: any) => {
    console.error('订单列表渲染异常:', error);
    renderError.value = String(error?.message || '未知错误');
    return false;
  });

  watch(
    () => route.query.tab,
    (value) => {
      if (value && validTabs.includes(String(value) as OrderTab)) {
        activeTab.value = resolveTab(value);
        renderError.value = '';
      }
    }
  );

  const handleTabChange = (name: string | number) => {
    const tab = resolveTab(name);
    activeTab.value = tab;
    if (route.path !== '/admin/orderList' || String(route.query.tab || '') !== tab) {
      router.replace({ path: '/admin/orderList', query: { ...route.query, tab } });
    }
  };
</script>
<style lang="scss" scoped>
  .order-center-page {
    .order-center-error {
      margin-bottom: 12px;
    }
    .order-center-tabs {
      :deep(> .el-tabs__header) {
        margin-bottom: 16px;
      }
      :deep(.el-tabs__item) {
        font-size: 14px;
        font-weight: 600;
      }
    }
  }
</style>
