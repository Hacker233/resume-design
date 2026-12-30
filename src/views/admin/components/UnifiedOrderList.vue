<!-- 统一支付订单管理 -->
<template>
  <div class="alipay-trade-list-box unified-order-list">
    <!-- 汇总数据 -->
    <div class="order-summary-grid">
      <div class="summary-card">
        <div class="summary-label">订单总数</div>
        <div class="summary-value">{{ summary.totalOrders }}</div>
        <div class="summary-sub">待支付 {{ summary.pendingCount }} 笔</div>
      </div>
      <div class="summary-card is-primary">
        <div class="summary-label">已支付金额</div>
        <div class="summary-value">￥{{ formatMoney(summary.paidAmount) }}</div>
        <div class="summary-sub">含已完成 / 已退款订单</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">已完成订单</div>
        <div class="summary-value">{{ summary.fulfilledCount }}</div>
        <div class="summary-sub">已支付待发放 {{ summary.paidPendingCount }} 笔</div>
      </div>
      <div class="summary-card is-danger">
        <div class="summary-label">已退款金额</div>
        <div class="summary-value">￥{{ formatMoney(summary.refundedAmount) }}</div>
        <div class="summary-sub">共退款 {{ summary.refundedCount }} 笔</div>
      </div>
      <div class="summary-card is-success">
        <div class="summary-label">净收入</div>
        <div class="summary-value">￥{{ formatMoney(summary.netAmount) }}</div>
        <div class="summary-sub">已支付金额 - 已退款金额</div>
      </div>
    </div>

    <!-- 查询筛选 -->
    <el-form :inline="true" :model="formInline" class="demo-form-inline order-filter-form" size="default">
      <el-form-item label="用户邮箱：">
        <el-input v-model="formInline.email" placeholder="支持模糊搜索" clearable style="width: 180px" />
      </el-form-item>
      <el-form-item label="订单号：">
        <el-input v-model="formInline.orderNo" placeholder="统一订单号" clearable style="width: 200px" />
      </el-form-item>
      <el-form-item label="所属组织：">
        <el-select
          v-model="formInline.organizationId"
          placeholder="请选择组织"
          clearable
          filterable
          style="width: 170px"
        >
          <el-option
            v-for="item in organizationList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="订单状态：">
        <el-select v-model="formInline.status" placeholder="全部状态" clearable style="width: 140px">
          <el-option v-for="(item, key) in statusMap" :key="key" :label="item.label" :value="key" />
        </el-select>
      </el-form-item>
      <el-form-item label="支付渠道：">
        <el-select v-model="formInline.channel" placeholder="全部渠道" clearable style="width: 140px">
          <el-option label="支付宝" value="alipay" />
          <el-option label="微信 / 易支付" value="yipay" />
        </el-select>
      </el-form-item>
      <el-form-item label="商品类型：">
        <el-select v-model="formInline.productType" placeholder="全部类型" clearable style="width: 130px">
          <el-option v-for="(item, key) in productTypeMap" :key="key" :label="item" :value="key" />
        </el-select>
      </el-form-item>
      <el-form-item label="下单时间：">
        <el-date-picker
          v-model="formInline.dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit">查询</el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 桌面端表格 -->
    <el-table
      class="article-list-table admin-desktop-table"
      :data="tableData"
      style="width: 100%"
      size="default"
      border
    >
      <el-table-column label="用户邮箱" min-width="200">
        <template #default="scope">
          <div class="cell-main">{{ scope.row.userEmail || '-' }}</div>
          <div v-if="scope.row.userName" class="cell-sub">{{ scope.row.userName }}</div>
        </template>
      </el-table-column>
      <el-table-column label="所属组织" min-width="130">
        <template #default="scope">
          <span class="cell-main">{{ scope.row.organization || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="订单状态" width="130">
        <template #default="scope">
          <el-tag :type="statusMap[scope.row.status]?.tag || 'info'" size="small">
            {{ statusMap[scope.row.status]?.label || scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="商品名称" min-width="155">
        <template #default="scope">
          <div class="cell-main">{{ scope.row.productName || '-' }}</div>
          <div class="cell-sub">
            {{ productTypeMap[scope.row.productType] || scope.row.productType || '-' }}
            <span v-if="scope.row.productCode"> · {{ scope.row.productCode }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="商品金额" width="105">
        <template #default="scope">
          <span class="money-text">￥{{ formatMoney(scope.row.amount) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="orderNo" label="商户订单号" min-width="215">
        <template #default="scope">
          <span class="mono-text">{{ scope.row.orderNo }}</span>
        </template>
      </el-table-column>
      <el-table-column label="渠道订单号" min-width="190">
        <template #default="scope">
          <span class="mono-text">{{ scope.row.channelTradeNo || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="交易渠道" width="140">
        <template #default="scope">
          <el-tag :type="scope.row.channel === 'alipay' ? 'primary' : 'success'" size="small">
            {{ channelLabel(scope.row) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="订单描述" min-width="160">
        <template #default="scope">
          <span class="cell-main">{{ scope.row.productDescription || scope.row.productName || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建日期" min-width="165">
        <template #default="scope">{{ formatDateTime(scope.row.createDate) }}</template>
      </el-table-column>
      <el-table-column label="更新日期" min-width="165">
        <template #default="scope">{{ formatDateTime(scope.row.updateDate) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="185" fixed="right">
        <template #default="scope">
          <el-button link type="primary" size="small" @click="openDetail(scope.row)">详情</el-button>
          <el-button
            v-if="canSync(scope.row)"
            link
            type="primary"
            size="small"
            @click="syncOrder(scope.row)"
          >同步</el-button>
          <el-button
            v-if="canRefund(scope.row)"
            link
            type="danger"
            size="small"
            @click="refundOrder(scope.row)"
          >退款</el-button>
          <el-button
            v-if="canRetryFulfill(scope.row)"
            link
            type="warning"
            size="small"
            @click="retryFulfill(scope.row)"
          >补发权益</el-button>
          <el-button
            v-if="canRetryRevoke(scope.row)"
            link
            type="warning"
            size="small"
            @click="retryRevoke(scope.row)"
          >重试回收</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 移动端卡片 -->
    <div v-if="tableData.length" class="admin-mobile-cards">
      <div v-for="item in tableData" :key="item.orderNo" class="admin-mobile-card">
        <div class="admin-card-head">
          <div class="admin-card-title">{{ item.productName || '统一订单' }}</div>
          <el-tag :type="statusMap[item.status]?.tag || 'info'" size="small">
            {{ statusMap[item.status]?.label || item.status }}
          </el-tag>
        </div>
        <div class="admin-card-info">
          <div class="admin-card-row">
            <span class="admin-card-label">用户邮箱</span>
            <span class="admin-card-value">{{ item.userEmail || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">所属组织</span>
            <span class="admin-card-value">{{ item.organization || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">商品名称</span>
            <span class="admin-card-value">{{ item.productName || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">商品金额</span>
            <span class="admin-card-value admin-money-value">￥{{ formatMoney(item.amount) }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">商户订单号</span>
            <span class="admin-card-value">{{ item.orderNo }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">渠道订单号</span>
            <span class="admin-card-value">{{ item.channelTradeNo || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">交易渠道</span>
            <span class="admin-card-value">{{ channelLabel(item) }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">订单描述</span>
            <span class="admin-card-value">{{ item.productDescription || item.productName || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">创建日期</span>
            <span class="admin-card-value">{{ formatDateTime(item.createDate) }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">更新日期</span>
            <span class="admin-card-value">{{ formatDateTime(item.updateDate) }}</span>
          </div>
        </div>
        <div class="admin-card-actions">
          <el-button link type="primary" size="small" @click="openDetail(item)">详情</el-button>
          <el-button v-if="canSync(item)" link type="primary" size="small" @click="syncOrder(item)">同步订单</el-button>
          <el-button v-if="canRefund(item)" link type="danger" size="small" @click="refundOrder(item)">退款</el-button>
          <el-button v-if="canRetryFulfill(item)" link type="warning" size="small" @click="retryFulfill(item)">补发权益</el-button>
          <el-button v-if="canRetryRevoke(item)" link type="warning" size="small" @click="retryRevoke(item)">重试回收</el-button>
        </div>
      </div>
    </div>
    <div v-else class="admin-empty admin-mobile-cards">暂无统一支付订单</div>

    <!-- 分页 -->
    <Pagination
      :total="total"
      :limit="limit"
      is-page-sizes
      :current-page="currentPage"
      @handle-current-change="handleCurrentChange"
      @handle-size-change="handleSizeChange"
    ></Pagination>

    <!-- 订单详情 -->
    <el-dialog
      v-model="detailVisible"
      width="760px"
      class="unified-order-detail-dialog"
      title="统一订单详情"
      append-to-body
    >
      <div v-if="detailOrder" class="order-detail-content">
        <div class="detail-head">
          <div>
            <div class="detail-order-no">{{ detailOrder.orderNo }}</div>
            <div class="detail-created">下单时间：{{ formatDateTime(detailOrder.createDate) }}</div>
          </div>
          <el-tag :type="statusMap[detailOrder.status]?.tag || 'info'" size="large">
            {{ statusMap[detailOrder.status]?.label || detailOrder.status }}
          </el-tag>
        </div>

        <div class="detail-timeline">
          <div class="timeline-item is-done">
            <span class="timeline-dot"></span>
            <div class="timeline-title">创建订单</div>
            <div class="timeline-time">{{ formatDateTime(detailOrder.createDate) }}</div>
          </div>
          <div class="timeline-item" :class="{ 'is-done': Boolean(detailOrder.paidAt) }">
            <span class="timeline-dot"></span>
            <div class="timeline-title">支付成功</div>
            <div class="timeline-time">{{ formatDateTime(detailOrder.paidAt) }}</div>
          </div>
          <div class="timeline-item" :class="{ 'is-done': Boolean(detailOrder.fulfilledAt) }">
            <span class="timeline-dot"></span>
            <div class="timeline-title">权益发放</div>
            <div class="timeline-time">{{ formatDateTime(detailOrder.fulfilledAt) }}</div>
          </div>
          <div class="timeline-item is-danger" :class="{ 'is-done': Boolean(detailOrder.refundedAt) }">
            <span class="timeline-dot"></span>
            <div class="timeline-title">退款完成</div>
            <div class="timeline-time">{{ formatDateTime(detailOrder.refundedAt) }}</div>
          </div>
        </div>

        <div class="detail-section">
          <h4>订单与用户信息</h4>
          <div class="detail-grid">
            <div class="detail-item"><span>用户邮箱</span><strong>{{ detailOrder.userEmail || '-' }}</strong></div>
            <div class="detail-item"><span>用户名称</span><strong>{{ detailOrder.userName || '-' }}</strong></div>
            <div class="detail-item"><span>所属组织</span><strong>{{ detailOrder.organization || '-' }}</strong></div>
            <div class="detail-item"><span>商品名称</span><strong>{{ detailOrder.productName || '-' }}</strong></div>
            <div class="detail-item"><span>商品类型</span><strong>{{ productTypeMap[detailOrder.productType] || detailOrder.productType || '-' }}</strong></div>
            <div class="detail-item"><span>商品编码</span><strong>{{ detailOrder.productCode || '-' }}</strong></div>
            <div class="detail-item detail-span-2">
              <span>商品说明</span><strong>{{ detailOrder.productDescription || '-' }}</strong>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>支付信息</h4>
          <div class="detail-grid">
            <div class="detail-item"><span>支付渠道</span><strong>{{ channelLabel(detailOrder) }}</strong></div>
            <div class="detail-item"><span>渠道交易号</span><strong class="mono-text">{{ detailOrder.channelTradeNo || '-' }}</strong></div>
            <div class="detail-item"><span>实付金额</span><strong class="money-text">￥{{ formatMoney(detailOrder.amount) }}</strong></div>
            <div v-if="detailOrder.upgradeCreditCents > 0" class="detail-item">
              <span>商品原价</span><strong>￥{{ formatMoney(detailOrder.originalAmount) }}</strong>
            </div>
            <div v-if="detailOrder.upgradeCreditCents > 0" class="detail-item">
              <span>旧授权升级抵扣</span><strong class="money-text">-￥{{ formatMoney(detailOrder.upgradeCredit) }}</strong>
            </div>
            <div class="detail-item"><span>支付时间</span><strong>{{ formatDateTime(detailOrder.paidAt) }}</strong></div>
            <div class="detail-item"><span>履约完成时间</span><strong>{{ formatDateTime(detailOrder.fulfilledAt) }}</strong></div>
            <div class="detail-item"><span>支付通知次数</span><strong>{{ detailOrder.notifyCount || 0 }} 次</strong></div>
            <div v-if="detailOrder.failReason" class="detail-item detail-span-2 is-error">
              <span>失败原因</span><strong>{{ detailOrder.failReason }}</strong>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>发放权益内容</h4>
          <div class="detail-benefit-list">
            <div v-for="(line, index) in productSummary(detailOrder)" :key="index" class="detail-benefit-item">
              {{ line }}
            </div>
          </div>
        </div>

        <div v-if="detailOrder.status === 'refunded' || detailOrder.refundedAt" class="detail-section is-refund">
          <h4>退款信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span>退款金额</span>
              <strong class="money-text">￥{{ formatMoney(detailOrder.refundAmount) }}</strong>
            </div>
            <div class="detail-item"><span>退款时间</span><strong>{{ formatDateTime(detailOrder.refundedAt) }}</strong></div>
            <div class="detail-item"><span>退款交易号</span><strong class="mono-text">{{ detailOrder.refundTradeNo || '-' }}</strong></div>
            <div class="detail-item detail-span-2"><span>退款原因</span><strong>{{ detailOrder.refundReason || '-' }}</strong></div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="detail-footer">
          <el-button
            v-if="detailOrder && canSync(detailOrder)"
            :loading="syncing"
            @click="syncOrder(detailOrder)"
          >同步订单状态</el-button>
          <el-button
            v-if="detailOrder && canRefund(detailOrder)"
            type="danger"
            plain
            :loading="refunding"
            @click="refundOrder(detailOrder)"
          >整单退款</el-button>
          <el-button
            v-if="detailOrder && canRetryFulfill(detailOrder)"
            type="warning"
            plain
            :loading="syncing"
            @click="retryFulfill(detailOrder)"
          >补发权益</el-button>
          <el-button
            v-if="detailOrder && canRetryRevoke(detailOrder)"
            type="warning"
            plain
            :loading="refunding"
            @click="retryRevoke(detailOrder)"
          >重试权益回收</el-button>
          <el-button type="primary" @click="detailVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
  import {
    getAdminPayOrdersAsync,
    refundAdminPayOrderAsync,
    syncAdminPayOrderAsync,
    retryAdminPayOrderFulfillAsync,
    retryAdminPayOrderRevokeAsync
  } from '@/http/api/pay';
  import { getOrgListAsync } from '@/http/api/organization';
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
  const productTypeMap: Record<string, string> = {
    membership: '会员套餐',
    coins: '简币充值',
    source_license: '源码授权'
  };
  const defaultSummary = () => ({
    totalOrders: 0,
    pendingCount: 0,
    paidPendingCount: 0,
    fulfilledCount: 0,
    refundedCount: 0,
    paidAmount: 0,
    refundedAmount: 0,
    netAmount: 0
  });
  const summary = ref<any>(defaultSummary());

  const organizationList = ref<any[]>([]);
  const formInline = reactive({
    email: '',
    orderNo: '',
    organizationId: '',
    status: '',
    channel: '',
    productType: '',
    dateRange: [] as string[]
  });
  const page = ref<number>(1);
  const limit = ref<number>(10);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  const tableData = ref<any[]>([]);
  const detailVisible = ref(false);
  const detailOrder = ref<any>(null);
  const syncing = ref(false);
  const refunding = ref(false);

  const formatMoney = (value: any) => Number(value || 0).toFixed(2);
  const formatDateTime = (value: any) => {
    if (!value) return '-';
    try {
      return formatListDate(value) || '-';
    } catch (error) {
      return '-';
    }
  };
  const membershipTypeLabel = (value: string) => {
    const map: Record<string, string> = {
      monthly: '月度会员',
      yearly: '年度会员',
      lifetime: '永久会员'
    };
    return map[value] || value || '-';
  };
  const channelLabel = (row: any) => {
    if (row.channel === 'alipay') return '支付宝';
    if (row.channel === 'yipay') {
      return row.payType === 'wxpay' ? '微信支付 / 易支付' : '易支付';
    }
    return row.channel || '-';
  };
  const canSync = (row: any) =>
    ['pending', 'paid', 'closed', 'failed', 'fulfilled'].includes(row?.status);
  const canRefund = (row: any) => ['paid', 'fulfilled'].includes(row?.status);
  const canRetryFulfill = (row: any) => row?.status === 'paid';
  const canRetryRevoke = (row: any) =>
    row?.status === 'refunded' &&
    ['pending', 'failed'].includes(String(row?.revokeStatus || ''));
  const productSummary = (row: any) => {
    if (!row) return [];
    const meta = row.productMeta || {};
    const fulfillment = row.fulfilledResult || {};
    const list: string[] = [];
    if (row.productType === 'membership') {
      list.push(`会员类型：${membershipTypeLabel(meta.membershipType || fulfillment.membershipType)}`);
      if (meta.durationDays) list.push(`会员时长：${meta.durationDays} 天`);
      if (row.productDescription) list.push(`套餐说明：${row.productDescription}`);
    } else if (row.productType === 'coins') {
      list.push(`到账简币：${meta.coinAmount || 0} 简币`);
      if (row.productDescription) list.push(`套餐说明：${row.productDescription}`);
    } else if (row.productType === 'source_license') {
      list.push(`源码版本：${meta.sourceTierName || meta.sourceTier || '-'}`);
      list.push(
        `版本更新：${
          meta.updateUntil
            ? `更新至 ${meta.updateUntil}`
            : meta.sourceTier === 'lifetime'
              ? '持续更新'
              : '-'
        }`
      );
      if (meta.includedMembershipType) {
        list.push(`赠送会员：${membershipTypeLabel(meta.includedMembershipType)}`);
      }
      if (fulfillment.licenseKey) list.push(`授权码：${fulfillment.licenseKey}`);
      if (row.productDescription) list.push(`套餐说明：${row.productDescription}`);
    } else {
      list.push(row.productDescription || '无额外发放内容');
    }
    return list.length ? list : ['-'];
  };

  const getOrgList = async () => {
    try {
      const res = normalizeApiResponse(
        await getOrgListAsync({ limit: 1000, page: 1 })
      );
      const rows = Array.isArray(res.data?.list) ? res.data.list : [];
      organizationList.value = rows.map((item: any) => ({
        label: item.name || item._id,
        value: item._id
      }));
    } catch (error) {
      organizationList.value = [];
    }
  };
  getOrgList();

  const getOrderList = async () => {
    const res = normalizeApiResponse(
      await getAdminPayOrdersAsync({
        email: formInline.email || undefined,
        orderNo: formInline.orderNo || undefined,
        organizationId: formInline.organizationId || undefined,
        status: formInline.status || undefined,
        channel: formInline.channel || undefined,
        productType: formInline.productType || undefined,
        startDate: formInline.dateRange?.[0] || undefined,
        endDate: formInline.dateRange?.[1] || undefined,
        page: page.value,
        limit: limit.value
      })
    );
    if (res.status === 200) {
      tableData.value = res.data?.list || [];
      total.value = res.data?.page?.count || 0;
      currentPage.value = res.data?.page?.currentPage || page.value;
      summary.value = { ...defaultSummary(), ...(res.data?.summary || {}) };
      if (detailOrder.value) {
        const updated = tableData.value.find(
          (item) => item.orderNo === detailOrder.value.orderNo
        );
        if (updated) detailOrder.value = updated;
      }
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
    formInline.organizationId = '';
    formInline.status = '';
    formInline.channel = '';
    formInline.productType = '';
    formInline.dateRange = [];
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
    page.value = 1;
    getOrderList();
  };

  const openDetail = (row: any) => {
    detailOrder.value = row;
    detailVisible.value = true;
  };

  const syncOrder = async (row: any) => {
    if (!row?.orderNo || syncing.value) return;
    syncing.value = true;
    try {
      const res = normalizeApiResponse(
        await syncAdminPayOrderAsync({ orderNo: row.orderNo })
      );
      if (res.status === 200) {
        ElMessage.success('同步成功');
        await getOrderList();
        if (res.data?.orderNo) {
          const latest = tableData.value.find(
            (item) => item.orderNo === row.orderNo
          );
          if (latest) detailOrder.value = latest;
        }
      } else {
        ElMessage.error(res.message || '同步订单失败');
      }
    } finally {
      syncing.value = false;
    }
  };

  const retryFulfill = async (row: any) => {
    if (!row?.orderNo || syncing.value) return;
    syncing.value = true;
    try {
      const res = normalizeApiResponse(
        await retryAdminPayOrderFulfillAsync({ orderNo: row.orderNo })
      );
      if (res.status === 200) {
        ElMessage.success('权益补发成功');
        await getOrderList();
      } else {
        ElMessage.error(res.message || '权益补发失败');
      }
    } finally {
      syncing.value = false;
    }
  };

  const retryRevoke = async (row: any) => {
    if (!row?.orderNo || refunding.value) return;
    refunding.value = true;
    try {
      const res = normalizeApiResponse(
        await retryAdminPayOrderRevokeAsync({ orderNo: row.orderNo })
      );
      if (res.status === 200) {
        ElMessage.success('权益回收成功');
        await getOrderList();
      } else {
        ElMessage.error(res.message || '权益回收失败');
      }
    } finally {
      refunding.value = false;
    }
  };

  const refundOrder = async (row: any) => {
    if (!row?.orderNo || refunding.value) return;
    try {
      const { value } = await ElMessageBox.prompt(
        `确认对订单 ${row.orderNo} 整单退款（￥${formatMoney(row.amount)}）？退款成功后将回收对应会员 / 简币 / 源码授权。`,
        '退款确认',
        {
          confirmButtonText: '确认退款',
          cancelButtonText: '取消',
          inputPlaceholder: '请输入退款原因（选填）',
          inputValue: '管理员后台整单退款',
          type: 'warning'
        }
      );
      refunding.value = true;
      const res = normalizeApiResponse(
        await refundAdminPayOrderAsync({
          orderNo: row.orderNo,
          reason: value || '管理员后台整单退款'
        })
      );
      if (res.status === 200) {
        ElMessage.success('退款成功');
        await getOrderList();
        if (detailOrder.value?.orderNo === row.orderNo) {
          const latest = tableData.value.find(
            (item) => item.orderNo === row.orderNo
          );
          if (latest) detailOrder.value = latest;
        }
      } else {
        ElMessage.error(res.message || '退款失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // 接口异常由请求拦截器统一提示，这里仅处理交互异常
      }
    } finally {
      refunding.value = false;
    }
  };
</script>

<style lang="scss" scoped>
  .unified-order-list {
    .order-summary-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 16px;
    }

    .summary-card {
      position: relative;
      padding: 14px 16px;
      border-radius: 12px;
      border: 1px solid #e8eef7;
      background: #fff;
      box-shadow: 0 2px 10px rgba(31, 41, 55, 0.04);
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: #94a3b8;
      }

      &.is-primary::before {
        background: #667eea;
      }
      &.is-success::before {
        background: #2fb37a;
      }
      &.is-danger::before {
        background: #e56a54;
      }
    }

    .summary-label {
      font-size: 12px;
      color: #7b8799;
      line-height: 1.4;
    }
    .summary-value {
      margin-top: 4px;
      font-size: 22px;
      font-weight: 700;
      color: #243044;
      line-height: 1.3;
      word-break: break-all;
    }
    .summary-sub {
      margin-top: 3px;
      font-size: 11px;
      color: #98a3b4;
      line-height: 1.4;
    }

    .order-filter-form {
      :deep(.el-form-item) {
        margin-bottom: 12px;
      }
    }

    .cell-main {
      font-size: 13px;
      color: #303133;
      line-height: 1.5;
      word-break: break-all;
    }
    .cell-sub {
      margin-top: 2px;
      font-size: 11px;
      color: #909399;
      line-height: 1.4;
      word-break: break-all;
    }
    .mono-text {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
      color: #4b5563;
      word-break: break-all;
    }
    .money-text {
      font-weight: 700;
      color: #e0522f;
    }
  }

  .order-detail-content {
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: #c9d4e6 transparent;

    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-thumb {
      background: #c9d4e6;
      border-radius: 999px;
    }
    &::-webkit-scrollbar-track {
      background: transparent;
    }

    color: #303133;

    .detail-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding: 12px 14px;
      border-radius: 10px;
      background: #f6f8fc;
      margin-bottom: 14px;
    }
    .detail-order-no {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 14px;
      font-weight: 700;
      color: #253047;
      word-break: break-all;
    }
    .detail-created {
      margin-top: 4px;
      font-size: 12px;
      color: #8a95a6;
    }

    .detail-timeline {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 16px;

      .timeline-item {
        position: relative;
        padding: 10px 10px 10px 26px;
        border-radius: 10px;
        background: #fafbfe;
        border: 1px solid #edf1f7;

        .timeline-dot {
          position: absolute;
          left: 10px;
          top: 13px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #cbd5e1;
        }
        .timeline-title {
          font-size: 12px;
          font-weight: 600;
          color: #6b7280;
        }
        .timeline-time {
          margin-top: 3px;
          font-size: 11px;
          color: #9aa4b2;
          line-height: 1.4;
          word-break: break-all;
        }
        &.is-done {
          border-color: #d9e4fb;
          background: #f4f7ff;
          .timeline-dot {
            background: #5b7cfa;
            box-shadow: 0 0 0 3px rgba(91, 124, 250, 0.15);
          }
          .timeline-title {
            color: #3158c9;
          }
        }
        &.is-danger.is-done {
          border-color: #f3d5ce;
          background: #fff6f3;
          .timeline-dot {
            background: #e56a54;
            box-shadow: 0 0 0 3px rgba(229, 106, 84, 0.14);
          }
          .timeline-title {
            color: #c45638;
          }
        }
      }
    }

    .detail-section {
      margin-bottom: 14px;
      padding: 12px 14px;
      border: 1px solid #e9eef7;
      border-radius: 10px;

      &:last-child {
        margin-bottom: 0;
      }

      h4 {
        margin: 0 0 10px;
        font-size: 13px;
        font-weight: 700;
        color: #263244;
      }
      &.is-refund {
        border-color: #f3d5ce;
        background: #fffaf8;
      }
    }

    .detail-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px 16px;
    }
    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;

      span {
        font-size: 11px;
        color: #8a95a6;
        line-height: 1.4;
      }
      strong {
        font-size: 13px;
        font-weight: 500;
        color: #303133;
        line-height: 1.5;
        word-break: break-all;
      }
      &.detail-span-2 {
        grid-column: 1 / -1;
      }
      &.is-error strong {
        color: #c45656;
      }
    }

    .detail-benefit-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .detail-benefit-item {
      padding: 7px 10px;
      border-radius: 8px;
      background: #f7f9ff;
      color: #46536a;
      font-size: 12px;
      line-height: 1.5;
      word-break: break-all;
    }
  }

  .detail-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    flex-wrap: wrap;
  }

  @media screen and (max-width: 1024px) {
    .unified-order-list .order-summary-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 640px) {
    .unified-order-list .order-summary-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;

      .summary-card {
        padding: 11px 12px;
      }
      .summary-value {
        font-size: 18px;
      }
    }

    .order-detail-content {
      .detail-timeline {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .detail-grid {
        grid-template-columns: minmax(0, 1fr);
      }
      .detail-item.detail-span-2 {
        grid-column: auto;
      }
    }
  }
</style>

<style lang="scss">
  .unified-order-detail-dialog {
    max-width: calc(100vw - 24px);
    max-height: 90vh;
    margin: 5vh auto !important;
    padding: 0;
    display: flex;
    flex-direction: column;
    border-radius: 14px;
    overflow: hidden;

    .el-dialog__header {
      flex-shrink: 0;
      margin-right: 0;
      padding: 18px 20px 10px;
    }

    .el-dialog__headerbtn {
      top: 14px;
      right: 14px;
    }

    .el-dialog__body {
      flex: 1;
      min-height: 0;
      overflow: hidden;
      padding: 0 20px 12px;
    }

    .el-dialog__footer {
      flex-shrink: 0;
      padding: 12px 20px 16px;
      border-top: 1px solid #eef2f8;
      background: #fff;
    }

    .order-detail-content {
      max-height: calc(90vh - 160px);
      padding-right: 8px;
      scrollbar-gutter: stable;
    }
  }

  @media screen and (max-width: 640px) {
    .unified-order-detail-dialog {
      width: calc(100vw - 20px) !important;
      max-height: 92vh;
      margin: 4vh auto !important;

      .el-dialog__header {
        padding: 14px 14px 8px;
      }

      .el-dialog__body {
        padding: 0 12px 10px;
      }

      .el-dialog__footer {
        padding: 10px 12px 12px;
      }

      .order-detail-content {
        max-height: calc(92vh - 150px);
        padding-right: 4px;
      }
    }
  }
</style>
