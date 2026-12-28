<!-- 统一支付订单管理 -->
<template>
  <div class="alipay-trade-list-box unified-order-list">
    <el-form :inline="true" :model="formInline" class="demo-form-inline" size="default">
      <el-form-item label="用户邮箱：">
        <el-input v-model="formInline.email" placeholder="用户邮箱" clearable />
      </el-form-item>
      <el-form-item label="订单号：">
        <el-input v-model="formInline.orderNo" placeholder="统一订单号" clearable />
      </el-form-item>
      <el-form-item label="状态：">
        <el-select v-model="formInline.status" placeholder="全部状态" clearable style="width: 140px">
          <el-option v-for="(item, key) in statusMap" :key="key" :label="item.label" :value="key" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit">查询</el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table
      class="article-list-table admin-desktop-table"
      :data="tableData"
      style="width: 100%"
      size="default"
      border
    >
      <el-table-column prop="userEmail" label="用户邮箱" min-width="180" />
      <el-table-column prop="productName" label="商品名称" min-width="150" />
      <el-table-column prop="orderNo" label="统一订单号" min-width="210" />
      <el-table-column prop="channel" label="支付渠道" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.channel === 'alipay' ? 'primary' : 'success'" size="small">
            {{ scope.row.channel === 'alipay' ? '支付宝' : '微信/易支付' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="订单状态" width="120">
        <template #default="scope">
          <el-tag :type="statusMap[scope.row.status]?.tag || 'info'" size="small">
            {{ statusMap[scope.row.status]?.label || scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="amount" label="订单金额" width="110">
        <template #default="scope">
          ￥{{ Number(scope.row.amount || 0).toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column prop="createDate" label="创建时间" min-width="160">
        <template #default="scope">
          {{ scope.row.createDate ? formatListDate(scope.row.createDate) : '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="paidAt" label="支付时间" min-width="160">
        <template #default="scope">
          {{ scope.row.paidAt ? formatListDate(scope.row.paidAt) : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" size="small" @click="syncOrder(scope.row)">同步订单</el-button>
          <el-button
            v-if="['paid', 'fulfilled'].includes(scope.row.status)"
            link
            type="danger"
            size="small"
            @click="refundOrder(scope.row)"
          >退款</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="tableData.length" class="admin-mobile-cards">
      <div v-for="item in tableData" :key="item.orderNo" class="admin-mobile-card">
        <div class="admin-card-head">
          <div class="admin-card-title">{{ item.productName }}</div>
          <el-tag :type="statusMap[item.status]?.tag || 'info'" size="small">
            {{ statusMap[item.status]?.label || item.status }}
          </el-tag>
        </div>
        <div class="admin-card-info">
          <div class="admin-card-row"><span class="admin-card-label">用户邮箱</span><span class="admin-card-value">{{ item.userEmail }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">订单号</span><span class="admin-card-value">{{ item.orderNo }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">支付渠道</span><span class="admin-card-value">{{ item.channel === 'alipay' ? '支付宝' : '微信/易支付' }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">订单金额</span><span class="admin-card-value admin-money-value">￥{{ Number(item.amount || 0).toFixed(2) }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">创建时间</span><span class="admin-card-value">{{ item.createDate ? formatListDate(item.createDate) : '-' }}</span></div>
        </div>
        <div class="admin-card-actions">
          <el-button link type="primary" size="small" @click="syncOrder(item)">同步订单</el-button>
          <el-button v-if="['paid', 'fulfilled'].includes(item.status)" link type="danger" size="small" @click="refundOrder(item)">退款</el-button>
        </div>
      </div>
    </div>
    <div v-else class="admin-empty admin-mobile-cards">暂无统一支付订单</div>

    <Pagination
      :total="total"
      :limit="limit"
      is-page-sizes
      :current-page="currentPage"
      @handle-current-change="handleCurrentChange"
      @handle-size-change="handleSizeChange"
    ></Pagination>
  </div>
</template>
<script lang="ts" setup>
  import {
    getAdminPayOrdersAsync,
    refundAdminPayOrderAsync,
    syncAdminPayOrderAsync
  } from '@/http/api/pay';
  import { formatListDate } from '@/utils/common';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { ElMessage, ElMessageBox } from 'element-plus';

  const statusMap: Record<string, { label: string; tag: string }> = {
    pending: { label: '待支付', tag: 'info' },
    paid: { label: '已支付待发放', tag: 'warning' },
    fulfilled: { label: '已完成', tag: 'success' },
    closed: { label: '已关闭', tag: 'info' },
    failed: { label: '下单失败', tag: 'danger' },
    refunding: { label: '退款中', tag: 'warning' },
    refunded: { label: '已退款', tag: 'info' }
  };

  const formInline = reactive({
    email: '',
    orderNo: '',
    status: ''
  });
  const page = ref<number>(1);
  const limit = ref<number>(10);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  const tableData = ref<any[]>([]);

  const getOrderList = async () => {
    const res = normalizeApiResponse(
      await getAdminPayOrdersAsync({
        email: formInline.email || undefined,
        orderNo: formInline.orderNo || undefined,
        status: formInline.status || undefined,
        page: page.value,
        limit: limit.value
      })
    );
    if (res.status === 200) {
      tableData.value = res.data?.list || [];
      total.value = res.data?.page?.count || 0;
      currentPage.value = res.data?.page?.currentPage || page.value;
    } else {
      ElMessage.error(res.message || '查询订单失败');
    }
  };
  getOrderList();

  const onSubmit = () => {
    page.value = 1;
    currentPage.value = 1;
    getOrderList();
  };
  const resetForm = () => {
    formInline.email = '';
    formInline.orderNo = '';
    formInline.status = '';
    page.value = 1;
    currentPage.value = 1;
    getOrderList();
  };
  const handleCurrentChange = (value: number) => {
    page.value = value;
    getOrderList();
  };
  const handleSizeChange = (value: number) => {
    limit.value = value;
    getOrderList();
  };

  const syncOrder = async (row: any) => {
    const res = normalizeApiResponse(await syncAdminPayOrderAsync({ orderNo: row.orderNo }));
    if (res.status === 200) {
      ElMessage.success('同步成功');
      getOrderList();
    } else {
      ElMessage.error(res.message || '同步订单失败');
    }
  };

  const refundOrder = async (row: any) => {
    ElMessageBox.confirm(
      `确认对订单 ${row.orderNo} 整单退款？退款成功后将回收对应会员/简币/源码授权。`,
      '退款确认',
      {
        confirmButtonText: '确认退款',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
      .then(async () => {
        const res = normalizeApiResponse(
          await refundAdminPayOrderAsync({
            orderNo: row.orderNo,
            reason: '管理员后台整单退款'
          })
        );
        if (res.status === 200) {
          ElMessage.success('退款成功');
          getOrderList();
        } else {
          ElMessage.error(res.message || '退款失败');
        }
      })
      .catch(() => {});
  };
</script>
<style lang="scss" scoped></style>
