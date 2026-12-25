<!-- 当面付订单 -->
<template>
  <div class="alipay-trade-list-box">
    <!-- 查询表单 -->
    <el-form :inline="true" :model="formInline" class="demo-form-inline" size="default">
      <el-form-item label="用户邮箱：">
        <el-input v-model="formInline.queryEmail" placeholder="用户邮箱" />
      </el-form-item>
      <el-form-item>
        <el-date-picker
          v-model="formInline.createDate"
          type="date"
          placeholder="请选择日期"
          size="default"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit">查询</el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 表格列表 -->
    <el-table
      class="article-list-table admin-desktop-table"
      :data="tableData"
      style="width: 100%"
      size="default"
      border
    >
      <el-table-column prop="email" label="用户邮箱" />
      <el-table-column prop="organization" label="所属组织">
        <template #default="scope">
          {{ scope.row.organization || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="tradeNo" label="支付宝交易号" />
      <el-table-column prop="outTradeNo" label="商户订单号" />
      <el-table-column prop="buyerLogonId" label="买家支付宝号" />
      <el-table-column prop="tradeStatus" label="订单状态">
        <template #default="scope">
          <el-tag :type="tradeStatusTags[scope.row.tradeStatus].tag || 'danger'" size="default">{{
            tradeStatusTags[scope.row.tradeStatus].desc || '-'
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="totalAmount" label="订单金额" />
      <el-table-column prop="buyerPayAmount" label="实付金额" />
      <el-table-column prop="receiptAmount" label="实收金额" />
      <el-table-column prop="subject" label="订单描述"></el-table-column>
      <el-table-column prop="createDate" label="创建日期">
        <template #default="scope">
          <div>
            {{ formatListDate(scope.row.createDate) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="updateDate" label="更新日期" sortable>
        <template #default="scope">
          <div>
            {{ formatListDate(scope.row.updateDate) }}
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!-- 移动端卡片列表 -->
    <div v-if="tableData.length" class="admin-mobile-cards">
      <div v-for="item in tableData" :key="item._id || item.tradeNo" class="admin-mobile-card">
        <div class="admin-card-head">
          <div class="admin-card-title">{{ item.subject || '当面付订单' }}</div>
          <el-tag
            :type="(tradeStatusTags[item.tradeStatus] && tradeStatusTags[item.tradeStatus].tag) || 'info'"
            size="small"
          >{{ tradeStatusTags[item.tradeStatus]?.desc || item.tradeStatus || '-' }}</el-tag>
        </div>
        <div class="admin-card-info">
          <div class="admin-card-row">
            <span class="admin-card-label">用户邮箱</span>
            <span class="admin-card-value">{{ item.email || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">所属组织</span>
            <span class="admin-card-value">{{ item.organization || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">订单金额</span>
            <span class="admin-card-value admin-money-value">{{ item.totalAmount ?? '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">实付金额</span>
            <span class="admin-card-value">{{ item.buyerPayAmount ?? '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">实收金额</span>
            <span class="admin-card-value">{{ item.receiptAmount ?? '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">支付宝交易号</span>
            <span class="admin-card-value">{{ item.tradeNo || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">商户订单号</span>
            <span class="admin-card-value">{{ item.outTradeNo || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">买家账号</span>
            <span class="admin-card-value">{{ item.buyerLogonId || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">创建日期</span>
            <span class="admin-card-value">{{
              item.createDate ? formatListDate(item.createDate) : '-'
            }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">更新日期</span>
            <span class="admin-card-value">{{
              item.updateDate ? formatListDate(item.updateDate) : '-'
            }}</span>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="admin-empty admin-mobile-cards">暂无当面付订单</div>

    <!-- 分页组件 -->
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
  import { orgTradeQueryListAsync } from '@/http/api/integral';
  import { formatListDate } from '@/utils/common';
  import 'element-plus/es/components/message-box/style/index';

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

  // 表单查询
  const formInline = reactive({
    queryEmail: '',
    createDate: '',
    organizationId: ''
  });

  // 查询订单列表
  const page = ref<number>(1);
  const limit = ref<number>(10);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  let tableData = ref<any>([]);
  const tradeQueryList = async () => {
    let params = {
      email: formInline.queryEmail,
      createDate: formInline.createDate,
      organizationId: formInline.organizationId,
      page: page.value,
      limit: limit.value
    };
    const data = await orgTradeQueryListAsync(params);
    if (data.data.status === 200) {
      tableData.value = data.data.data.list;
      total.value = data.data.data.page.count;
      currentPage.value = data.data.data.page.currentPage;
      console.log('tableData', tableData);
    } else {
      ElMessage.error(data.data.message);
    }
  };
  tradeQueryList();

  // 查询
  const onSubmit = () => {
    page.value = 1;
    currentPage.value = 1;
    tradeQueryList();
  };

  // 重置
  const resetForm = () => {
    formInline.queryEmail = '';
    formInline.createDate = '';
    formInline.organizationId = '';
    page.value = 1;
    currentPage.value = 1;
    tradeQueryList();
  };

  // 改变页码时
  const handleCurrentChange = (currentPage: number) => {
    page.value = currentPage;
    tradeQueryList();
  };

  // 改变每页数量
  const handleSizeChange = (pageSize: number) => {
    limit.value = pageSize;
    console.log('改变每页数量', pageSize);
    tradeQueryList();
  };
</script>
<style lang="scss" scoped></style>
