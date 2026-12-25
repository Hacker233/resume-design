<template>
  <div class="integral-pay-config-box">
    <!-- 新增简币消费配置 -->
    <div class="top-box">
      <el-button type="primary" size="default" @click="openAddDialog"> 新增消费配置 </el-button>
    </div>
  </div>

  <!-- 表格列表 -->
  <el-table
    class="template-list-table admin-desktop-table"
    :data="configPayList"
    style="width: 100%"
    size="default"
    border
  >
    <el-table-column prop="integral_pay_type" label="消费类型" />
    <el-table-column prop="integral_pay_name" label="消费名称" />
    <el-table-column prop="integral_pay_num" label="消费数量" />
    <el-table-column prop="integral_pay_desc" label="消费描述" />
    <el-table-column prop="integral_pay_model" label="AI模型">
      <template #default="scope">
        <div v-if="scope.row.integral_pay_model && scope.row.integral_pay_model.length > 0">
          <el-tag
            v-for="(model, index) in scope.row.integral_pay_model"
            :key="index"
            type="success"
            size="default"
            style="margin-right: 5px; margin-bottom: 5px"
          >
            {{ model }}
          </el-tag>
        </div>
        <span v-else>-</span>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="150">
      <template #default="scope">
        <el-button link size="small" @click="edit(scope.row)">编辑</el-button>
        <el-button link type="primary" size="small" @click="deleteTemplate(scope.row)"
          >删除</el-button
        >
      </template>
    </el-table-column>
  </el-table>

  <!-- 移动端卡片列表 -->
  <div v-if="configPayList.length" class="admin-mobile-cards">
    <div v-for="item in configPayList" :key="item._id" class="admin-mobile-card">
      <div class="admin-card-head">
        <div class="admin-card-title">{{ item.integral_pay_name || '消费配置' }}</div>
        <el-tag type="success" size="small">{{ item.integral_pay_num ?? 0 }} 简币</el-tag>
      </div>
      <div class="admin-card-info">
        <div class="admin-card-row">
          <span class="admin-card-label">消费类型</span>
          <span class="admin-card-value">{{ item.integral_pay_type || '-' }}</span>
        </div>
        <div class="admin-card-row">
          <span class="admin-card-label">消费数量</span>
          <span class="admin-card-value">{{ item.integral_pay_num ?? 0 }}</span>
        </div>
        <div class="admin-card-row">
          <span class="admin-card-label">消费描述</span>
          <span class="admin-card-value">{{ item.integral_pay_desc || '-' }}</span>
        </div>
        <div class="admin-card-row">
          <span class="admin-card-label">AI 模型</span>
          <span class="admin-card-value admin-tag-list">
            <template v-if="item.integral_pay_model?.length">
              <el-tag
                v-for="(model, modelIndex) in item.integral_pay_model"
                :key="modelIndex"
                type="success"
                size="small"
                >{{ model }}</el-tag
              >
            </template>
            <span v-else>-</span>
          </span>
        </div>
      </div>
      <div class="admin-card-actions">
        <el-button link size="small" @click="edit(item)">编辑</el-button>
        <el-button link type="primary" size="small" @click="deleteTemplate(item)"
          >删除</el-button
        >
      </div>
    </div>
  </div>
  <div v-else class="admin-empty admin-mobile-cards">暂无消费配置</div>

  <!-- 新增和编辑分类弹窗 -->
  <integral-pay-config-dialog
    :dialog-pay-visible="dialogPayVisible"
    :row="row"
    :title="title"
    :btn-text="btnText"
    @cancle="cancle"
    @update-success="updateSuccess"
  ></integral-pay-config-dialog>
</template>
<script lang="ts" setup>
  import IntegralPayConfigDialog from './components/IntegralPayConfigDialog.vue';
  import { ElMessageBox } from 'element-plus';
  import 'element-plus/es/components/message-box/style/index';
  import { deleteIntegralPayConfigAsync, getIntegralPayConfigAsync } from '@/http/api/integral';

  const dialogPayVisible = ref<boolean>(false);
  const row = ref<any>(null);
  const title = ref<string>('title');
  const btnText = ref<string>('添加');

  // 打开弹窗
  const openAddDialog = () => {
    row.value = null;
    btnText.value = '添加';
    title.value = '添加配置';
    dialogPayVisible.value = true;
  };

  // 取消弹窗
  const cancle = () => {
    dialogPayVisible.value = false;
  };

  // 提交成功
  const updateSuccess = () => {
    dialogPayVisible.value = false;
    getIntegralPayConfigList();
  };

  // 查询消费配置列表
  let configPayList = ref<any>([]);
  const getIntegralPayConfigList = async () => {
    const data = await getIntegralPayConfigAsync();
    if (data.data.status === 200) {
      configPayList.value = data.data.data;
    } else {
      ElMessage.error(data.data.message);
    }
  };
  getIntegralPayConfigList();

  // 编辑
  const edit = (item: any) => {
    btnText.value = '修改';
    title.value = '修改配置';
    row.value = item;
    dialogPayVisible.value = true;
  };

  // 删除付费用户
  const deleteTemplate = (row: any) => {
    ElMessageBox.confirm('删除该付费用户后无法恢复，确定继续？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        const data = await deleteIntegralPayConfigAsync(row._id);
        if (data.data.status === 200) {
          ElMessage.success('删除成功');
          getIntegralPayConfigList();
        } else {
          ElMessage.error(data.data.message);
        }
      })
      .catch(() => {});
  };
</script>
<style lang="scss" scoped>
  .integral-pay-config-box {
    .top-box {
      margin-bottom: 20px;
    }
  }
</style>
