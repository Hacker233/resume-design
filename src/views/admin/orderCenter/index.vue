<template>
  <div class="order-center-page">
    <el-tabs v-model="activeTab" class="order-center-tabs" @tab-change="handleTabChange">
      <el-tab-pane label="统一支付订单" name="unified">
        <unified-order-list v-if="activeTab === 'unified'" />
      </el-tab-pane>
      <el-tab-pane label="历史易支付订单" name="legacy-yipay">
        <legacy-yipay-order-list v-if="activeTab === 'legacy-yipay'" />
      </el-tab-pane>
      <el-tab-pane label="历史支付宝订单" name="legacy-alipay">
        <legacy-alipay-order-list v-if="activeTab === 'legacy-alipay'" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script lang="ts" setup>
  import { ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import UnifiedOrderList from '../components/UnifiedOrderList.vue';
  import LegacyYipayOrderList from '../payStats/yipayList/components/LegacyYipayOrderList.vue';
  import LegacyAliPayOrderList from '../integralManage/AliPayTradeList/components/LegacyAliPayOrderList.vue';

  type OrderTab = 'unified' | 'legacy-yipay' | 'legacy-alipay';
  const validTabs: OrderTab[] = ['unified', 'legacy-yipay', 'legacy-alipay'];
  const route = useRoute();
  const router = useRouter();

  const resolveTab = (value: any): OrderTab => {
    const tab = String(value || '');
    return validTabs.includes(tab as OrderTab) ? (tab as OrderTab) : 'unified';
  };
  const activeTab = ref<OrderTab>(resolveTab(route.query.tab));

  watch(
    () => route.query.tab,
    (value) => {
      if (value && validTabs.includes(String(value) as OrderTab)) {
        activeTab.value = resolveTab(value);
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
