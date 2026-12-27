<template>
  <div class="order-list-table-box">
    <el-table v-loading="loading" :data="tableData" style="width: 100%" show-overflow-tooltip empty-text="暂无订单记录">
      <el-table-column prop="outTradeNo" label="订单号" :width="150" />
      <el-table-column prop="tradeStatus" label="订单状态">
        <template #default="scope">
          <el-tag :type="tradeStatusTags[scope.row.tradeStatus]?.tag || 'danger'" size="default">{{
            tradeStatusTags[scope.row.tradeStatus]?.desc || scope.row.tradeStatus || '-'
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="totalAmount" label="订单金额" />
      <el-table-column prop="buyerPayAmount" label="实付金额" />
      <el-table-column prop="subject" label="交易描述" />
      <el-table-column prop="createDate" label="创建日期" :width="180">
        <template #default="scope">
          <div>
            {{ formatListDate(scope.row.createDate) }}
          </div>
        </template>
      </el-table-column>
    </el-table>
    <div class="page-box">
      <!-- 分页组件 -->
      <Pagination
        :total="total"
        :limit="limit"
        :current-page="currentPage"
        @handle-current-change="handleCurrentChange"
      ></Pagination>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { getUserOrderListAsync } from '@/http/api/integral';
  import { formatListDate } from '@/utils/common';

  // 订单状态对应tags
  const tradeStatusTags: any = {
    WAIT_BUYER_PAY: {
      tag: 'info',
      desc: '待支付'
    },
    TRADE_CLOSED: {
      tag: 'danger',
      desc: '交易关闭'
    },
    TRADE_SUCCESS: {
      tag: 'success',
      desc: '交易成功'
    },
    TRADE_FINISHED: {
      tag: 'warning',
      desc: '交易结束'
    }
  };

  // 查询订单列表
  const page = ref<number>(1);
  const limit = ref<number>(10);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  let tableData = ref<any>([]);
  const loading = ref(false);
  const getUserOrderList = async () => {
    loading.value = true;
    try {
      const params = {
        page: page.value,
        limit: limit.value
      };
      const data = await getUserOrderListAsync(params);
      const res = normalizeApiResponse(data);
      if (res.status === 200) {
        tableData.value = res.data.list || [];
        total.value = res.data.page?.count || 0;
        currentPage.value = res.data.page?.currentPage || 1;
      } else {
        ElMessage.error(res.message || '获取订单失败');
      }
    } catch (error: any) {
      ElMessage.error(error?.message || '获取订单失败');
    } finally {
      loading.value = false;
    }
  };
  getUserOrderList();

  // 改变页码时
  const handleCurrentChange = (currentPage: number) => {
    page.value = currentPage;
    getUserOrderList();
  };
</script>
<style lang="scss" scoped>
  .order-list-table-box {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;

    .page-box {
      display: flex;
      justify-content: flex-end;
      height: 70px;
      align-items: center;
    }
  }

  @media screen and (max-width: 768px) {
    .order-list-table-box {
      .page-box {
        height: auto;
        padding: 12px 0;
        justify-content: center;
      }
    }
  }
</style>
