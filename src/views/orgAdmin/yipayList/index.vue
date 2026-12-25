<!-- 易支付订单管理 -->
<template>
  <div class="yipay-trade-list-box">
    <!-- 查询表单 -->
    <el-form :inline="true" :model="formInline" class="demo-form-inline" size="default">
      <el-form-item label="用户邮箱：">
        <el-input v-model="formInline.queryEmail" placeholder="用户邮箱" />
      </el-form-item>
      <el-form-item label="订单日期：">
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
      <el-table-column prop="status" label="订单状态">
        <template #default="scope">
          <el-tag v-if="scope.row.status == '0'" type="danger" size="default">未支付</el-tag>
          <el-tag v-else-if="scope.row.status == '2'" type="info" size="default">已退款</el-tag>
          <el-tag v-else-if="scope.row.status == '1'" type="success" size="default"
            >支付成功</el-tag
          >
          <el-tag v-else type="danger" size="default">未知状态</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="商品名称" />
      <el-table-column prop="money" label="商品金额" />
      <el-table-column prop="out_trade_no" label="商户订单号" />
      <el-table-column prop="trade_no" label="易支付订单号">
        <template #default="scope">
          <span v-if="scope.row.trade_no">{{ scope.row.trade_no }}</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="type" label="交易渠道">
        <template #default="scope">
          <el-tag v-if="scope.row.type == 'alipay'" type="primary" size="default">支付宝</el-tag>
          <el-tag v-else-if="scope.row.type.indexOf('wxpay') > -1" type="success" size="default"
            >微信支付</el-tag
          >
        </template>
      </el-table-column>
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
      <div v-for="item in tableData" :key="item._id || item.out_trade_no" class="admin-mobile-card">
        <div class="admin-card-head">
          <div class="admin-card-title">{{ item.name || item.subject || '易支付订单' }}</div>
          <el-tag v-if="item.status == '0'" type="danger" size="small">未支付</el-tag>
          <el-tag v-else-if="item.status == '2'" type="info" size="small">已退款</el-tag>
          <el-tag v-else-if="item.status == '1'" type="success" size="small">支付成功</el-tag>
          <el-tag v-else type="danger" size="small">未知状态</el-tag>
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
            <span class="admin-card-label">商品金额</span>
            <span class="admin-card-value admin-money-value">{{ item.money ?? '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">商户订单号</span>
            <span class="admin-card-value">{{ item.out_trade_no || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">易支付订单号</span>
            <span class="admin-card-value">{{ item.trade_no || '-' }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">交易渠道</span>
            <span class="admin-card-value">
              <el-tag v-if="item.type == 'alipay'" type="primary" size="small">支付宝</el-tag>
              <el-tag
                v-else-if="item.type && item.type.indexOf('wxpay') > -1"
                type="success"
                size="small"
                >微信支付</el-tag
              >
              <span v-else>-</span>
            </span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">订单描述</span>
            <span class="admin-card-value">{{ item.subject || '-' }}</span>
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
    <div v-else class="admin-empty admin-mobile-cards">暂无易支付订单</div>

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
  import { yipayTradeQueryListByOrgAsync } from '@/http/api/pay';
  import { formatListDate } from '@/utils/common';
  import 'element-plus/es/components/message-box/style/index';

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
    const data = await yipayTradeQueryListByOrgAsync(params);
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
