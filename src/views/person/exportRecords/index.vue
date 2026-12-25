<template>
  <!-- 提示信息 -->
  <el-alert
    title="导出文件保留说明"
    type="info"
    :closable="false"
    show-icon
  >
    <template #default>
      <span>导出的文件将在生成后</span>
      <el-tag type="warning" size="small" style="margin: 0 8px;">7天</el-tag>
      <span>内有效，过期后文件将被自动删除</span>
    </template>
  </el-alert>
  
  <el-table class="template-list-table" :data="tableData" style="width: 100%" size="default" border>
    <el-table-column prop="type" label="导出类型">
      <template #default="scope">
        <el-tag :type="scope.row.type === 'pdf' ? 'primary' : 'success'">
          {{ scope.row.type === 'pdf' ? 'PDF' : '图片' }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="expiresAt" label="过期时间" width="180" :show-overflow-tooltip="true">
      <template #default="scope">
        {{ formatListDate(scope.row.expiresAt) }}
      </template>
    </el-table-column>
    <el-table-column prop="isExpired" label="是否过期">
      <template #default="scope">
        <el-tag :type="scope.row.isExpired ? 'danger' : 'success'">
          {{ scope.row.isExpired ? '是' : '否' }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="createDate" label="创建日期" width="180" :show-overflow-tooltip="true">
      <template #default="scope">
        {{ formatListDate(scope.row.createDate) }}
      </template>
    </el-table-column>
    <el-table-column label="操作" width="100">
      <template #default="scope">
        <el-button v-if="!scope.row.isExpired" type="success" size="small" @click="downloadFile(scope.row)" style="margin-right: 8px;">
          <svg-icon icon-name="icon-xiazai-wenjianxiazai-01" size="14px" color="#fff"></svg-icon>
          下载
        </el-button>
        <span v-else class="expired-text">已过期</span>
      </template>
    </el-table-column>
  </el-table>

  <!-- 移动端导出记录卡片 -->
  <div class="export-record-mobile-list">
    <div v-for="(row, index) in tableData" :key="index" class="export-record-card">
      <div class="record-card-head">
        <el-tag :type="row.type === 'pdf' ? 'primary' : 'success'">
          {{ row.type === 'pdf' ? 'PDF' : '图片' }}
        </el-tag>
        <el-tag :type="row.isExpired ? 'danger' : 'success'">
          {{ row.isExpired ? '已过期' : '未过期' }}
        </el-tag>
      </div>
      <div class="record-card-row">
        <span class="record-label">过期时间</span>
        <span>{{ formatListDate(row.expiresAt) }}</span>
      </div>
      <div class="record-card-row">
        <span class="record-label">创建日期</span>
        <span>{{ formatListDate(row.createDate) }}</span>
      </div>
      <div class="record-card-action">
        <el-button
          v-if="!row.isExpired"
          type="success"
          size="small"
          @click="downloadFile(row)"
        >
          <svg-icon icon-name="icon-xiazai-wenjianxiazai-01" size="14px" color="#fff"></svg-icon>
          下载
        </el-button>
        <span v-else class="expired-text">已过期</span>
      </div>
    </div>
    <div v-if="!tableData.length" class="record-empty">暂无导出记录</div>
  </div>

  <!-- 分页组件 -->
  <Pagination
    :total="total"
    :limit="limit"
    is-page-sizes
    :current-page="currentPage"
    @handle-current-change="handleCurrentChange"
    @handle-size-change="handleSizeChange"
  ></Pagination>
</template>
<script lang="ts" setup>
  import { ref, onMounted } from 'vue';
  import { ElMessage } from 'element-plus';
  import 'element-plus/es/components/message/style/index';
  import Pagination from '@/components/Pagination/pagination.vue';
  import { formatListDate } from '@/utils/common';
  import { getMyExportRecordsAsync, checkFileExistsAsync } from '@/http/api/exportRecord';

  // 查询导出记录列表
  let tableData = ref<any>([]);
  const page = ref<number>(1);
  const limit = ref<number>(10);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  const getExportRecords = async () => {
    let params = {
      page: page.value,
      limit: limit.value
    };
    const data = await getMyExportRecordsAsync(params);
    if (data.data.status === 200) {
      tableData.value = data.data.data.list;
      total.value = data.data.data.page.count;
      currentPage.value = data.data.data.page.currentPage;
    } else {
      ElMessage.error(data.data.message);
    }
  };

  // 页面挂载时获取数据
  onMounted(() => {
    getExportRecords();
  });

  // 改变页码时
  const handleCurrentChange = (currentPage: number) => {
    page.value = currentPage;
    getExportRecords();
  };

  // 改变每页数量
  const handleSizeChange = (pageSize: number) => {
    limit.value = pageSize;
    getExportRecords();
  };

  // 下载文件
  const downloadFile = async (item: any) => {
    if (item.fileUrl) {
      try {
        // 检查文件是否存在
        const checkResult = await checkFileExistsAsync(item.fileUrl);
        if (checkResult.data.status === 200 && checkResult.data.data.exists) {
          window.open(item.fileUrl, '_blank');
        } else {
          ElMessage.error('文件已不存在');
          // 刷新列表，以便更新状态
          getExportRecords();
        }
      } catch (error) {
        ElMessage.error('文件已不存在');
        // 刷新列表，以便更新状态
        getExportRecords();
      }
    } else {
      ElMessage.error('文件URL不存在');
    }
  };
</script>
<style lang="scss">
  .el-alert {
    margin-bottom: 20px;
  }
  
  .demo-form-inline {
    margin-bottom: 20px;
  }
  
  .expired-text {
    color: #909399;
    font-size: 12px;
  }

  .export-record-mobile-list {
    display: none;
  }

  @media screen and (max-width: 768px) {
    .el-alert {
      margin-bottom: 12px;
      padding: 10px 12px;

      .el-alert__content {
        line-height: 1.6;
      }
    }

    .template-list-table {
      display: none;
    }

    .export-record-mobile-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 16px;

      .export-record-card {
        padding: 12px;
        border: 1px solid #ebeef5;
        border-radius: 10px;
        background: #fff;

        .record-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
        }

        .record-card-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          padding: 4px 0;
          font-size: 13px;
          color: #303133;

          .record-label {
            color: #909399;
            flex-shrink: 0;
          }
        }

        .record-card-action {
          display: flex;
          justify-content: flex-end;
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px solid #f5f7fa;
        }
      }

      .record-empty {
        padding: 32px 0;
        text-align: center;
        color: #909399;
        font-size: 14px;
      }
    }
  }
</style>