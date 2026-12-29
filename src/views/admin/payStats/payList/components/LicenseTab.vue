<template>
  <div class="source-license-tab">
    <div class="license-summary-grid">
      <div class="summary-card">
        <div class="summary-label">授权总数</div>
        <div class="summary-value">{{ summary.total }}</div>
        <div class="summary-sub">
          在线 {{ summary.onlineCount }} · 手工 {{ summary.manualCount }} · 历史迁移 {{ summary.legacyCount }}
        </div>
      </div>
      <div class="summary-card is-primary">
        <div class="summary-label">有效授权</div>
        <div class="summary-value">{{ summary.activeCount }}</div>
        <div class="summary-sub">含永久更新 {{ summary.lifetimeCount }} 个 · 禁止推送 {{ summary.blacklistedCount || 0 }} 个</div>
      </div>
      <div class="summary-card is-warning">
        <div class="summary-label">更新期已过</div>
        <div class="summary-value">{{ summary.updateExpiredCount }}</div>
        <div class="summary-sub">仍可访问文档，升级后继续更新</div>
      </div>
      <div class="summary-card is-danger">
        <div class="summary-label">已撤销 / 已退款</div>
        <div class="summary-value">{{ summary.revokedCount }}</div>
        <div class="summary-sub">不再具备源码与文档权限</div>
      </div>
      <div class="summary-card is-success">
        <div class="summary-label">累计授权金额</div>
        <div class="summary-value">￥{{ formatMoney(summary.paidAmount) }}</div>
        <div class="summary-sub">按授权档位价值汇总</div>
      </div>
    </div>

    <el-form :inline="true" :model="formInline" class="license-filter-form" size="default">
      <el-form-item label="用户邮箱：">
        <el-input v-model="formInline.email" placeholder="支持模糊搜索" clearable style="width: 180px" />
      </el-form-item>
      <el-form-item label="用户姓名：">
        <el-input v-model="formInline.buyerName" placeholder="买家姓名" clearable style="width: 130px" />
      </el-form-item>
      <el-form-item label="订单号：">
        <el-input v-model="formInline.orderNo" placeholder="订单号" clearable style="width: 170px" />
      </el-form-item>
      <el-form-item label="授权版本：">
        <el-select v-model="formInline.tier" placeholder="全部版本" clearable style="width: 130px">
          <el-option label="基础版" value="basic" />
          <el-option label="升级版" value="upgrade" />
          <el-option label="永久更新版" value="lifetime" />
        </el-select>
      </el-form-item>
      <el-form-item label="服务类型：">
        <el-select v-model="formInline.serviceType" placeholder="全部类型" clearable style="width: 140px">
          <el-option label="源码购买" value="code" />
          <el-option label="部署服务" value="deploy" />
          <el-option label="源码+部署" value="bundle" />
        </el-select>
      </el-form-item>
      <el-form-item label="授权状态：">
        <el-select v-model="formInline.status" placeholder="全部状态" clearable style="width: 120px">
          <el-option label="有效" value="active" />
          <el-option label="已撤销" value="revoked" />
          <el-option label="已退款" value="refunded" />
        </el-select>
      </el-form-item>
      <el-form-item label="是否永久：">
        <el-select v-model="formInline.lifetime" placeholder="全部" clearable style="width: 100px">
          <el-option label="是" value="true" />
          <el-option label="否" value="false" />
        </el-select>
      </el-form-item>
      <el-form-item label="推送权限：">
        <el-select v-model="formInline.blacklisted" placeholder="全部" clearable style="width: 120px">
          <el-option label="正常推送" value="false" />
          <el-option label="禁止推送" value="true" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit">查询</el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>

    <div class="license-actions-row">
      <div class="actions-left">
        <el-button type="primary" @click="openAddDialog">新增授权</el-button>
        <el-button :loading="migrating" @click="migrateLegacy">同步历史付费用户</el-button>
        <el-button :disabled="!tableData.length" @click="copyEmails">复制当前页邮箱</el-button>
      </div>
      <div class="actions-tip">历史 Paystats 用户会自动迁移为源码授权，删除/退款请以授权状态为准</div>
    </div>

    <el-table
      class="article-list-table admin-desktop-table"
      :data="tableData"
      style="width: 100%"
      size="default"
      border
    >
      <el-table-column label="用户信息" min-width="200">
        <template #default="scope">
          <div class="cell-main">{{ scope.row.userEmail || '-' }}</div>
          <div v-if="scope.row.buyerName" class="cell-sub">姓名：{{ scope.row.buyerName }}</div>
          <div v-if="scope.row.contact" class="cell-sub">联系方式：{{ scope.row.contact }}</div>
          <el-tooltip
            v-if="scope.row.blacklisted"
            :content="scope.row.blacklistReason || '禁止推送任何源码版本'"
            placement="top"
          >
            <el-tag type="danger" size="small" effect="plain" class="blacklist-tag">禁止推送</el-tag>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="授权版本" width="140">
        <template #default="scope">
          <div class="cell-main">{{ scope.row.tierLabel }}</div>
          <el-tag v-if="scope.row.lifetime" type="success" size="small" effect="plain">永久更新</el-tag>
          <el-tag v-else-if="scope.row.updateExpired" type="warning" size="small" effect="plain">更新期已过</el-tag>
          <el-tag v-else type="success" size="small" effect="plain">更新期内</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="服务类型" width="105">
        <template #default="scope">{{ scope.row.serviceTypeLabel }}</template>
      </el-table-column>
      <el-table-column label="付费金额" width="105">
        <template #default="scope">
          <span class="money-text">￥{{ formatMoney(scope.row.paidAmount) }}</span>
          <div
            v-if="scope.row.upgradeCredit > 0"
            class="cell-sub"
          >已抵扣 ￥{{ formatMoney(scope.row.upgradeCredit) }}</div>
        </template>
      </el-table-column>
      <el-table-column label="更新截止" width="120">
        <template #default="scope">
          {{ scope.row.lifetime ? '永久更新' : (scope.row.updateUntil || '长期') }}
        </template>
      </el-table-column>
      <el-table-column label="授权状态" width="120">
        <template #default="scope">
          <el-tag :type="statusMap[scope.row.status]?.tag || 'info'" size="small">
            {{ statusMap[scope.row.status]?.label || scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="来源" width="95">
        <template #default="scope">
          {{ sourceMap[scope.row.source] || scope.row.source }}
        </template>
      </el-table-column>
      <el-table-column label="订单号" min-width="190">
        <template #default="scope"><span class="mono-text">{{ scope.row.orderNo }}</span></template>
      </el-table-column>
      <el-table-column label="授权码" min-width="190">
        <template #default="scope"><span class="mono-text">{{ scope.row.licenseKey }}</span></template>
      </el-table-column>
      <el-table-column label="购买时间" min-width="160">
        <template #default="scope">{{ formatDateTime(scope.row.purchasedAt) }}</template>
      </el-table-column>
      <el-table-column label="最近发信" min-width="150">
        <template #default="scope">
          <template v-if="scope.row.lastDeliveryVersion">
            <div class="cell-main">{{ scope.row.lastDeliveryVersion }}</div>
            <div class="cell-sub">
              {{ formatDateTime(scope.row.lastDeliveryAt) }}
              <span v-if="scope.row.lastDeliveryStatus === 'failed'" class="text-danger">失败</span>
            </div>
          </template>
          <span v-else class="cell-sub">-</span>
        </template>
      </el-table-column>
      <el-table-column label="备注" min-width="150">
        <template #default="scope">
          <span class="cell-sub">{{ scope.row.remark || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="195" fixed="right">
        <template #default="scope">
          <el-button link type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
          <el-button
            v-if="scope.row.status === 'active'"
            link
            type="primary"
            size="small"
            :disabled="scope.row.blacklisted"
            :loading="sendingId === scope.row._id"
            @click="sendLatest(scope.row)"
          >发送最新</el-button>
          <el-button
            v-if="scope.row.status === 'active'"
            link
            type="danger"
            size="small"
            @click="changeStatus(scope.row, 'revoked')"
          >撤销</el-button>
          <el-button
            v-else
            link
            type="success"
            size="small"
            @click="changeStatus(scope.row, 'active')"
          >恢复</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 移动端卡片 -->
    <div v-if="tableData.length" class="admin-mobile-cards">
      <div v-for="item in tableData" :key="item._id" class="admin-mobile-card">
        <div class="admin-card-head">
          <div class="admin-card-title">{{ item.userEmail }}</div>
          <div class="admin-card-tags">
            <el-tag v-if="item.blacklisted" type="danger" size="small" effect="plain">禁止推送</el-tag>
            <el-tag :type="statusMap[item.status]?.tag || 'info'" size="small">
              {{ statusMap[item.status]?.label || item.status }}
            </el-tag>
          </div>
        </div>
        <div class="admin-card-info">
          <div class="admin-card-row"><span class="admin-card-label">授权版本</span><span class="admin-card-value">{{ item.tierLabel }}{{ item.lifetime ? '（永久更新）' : '' }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">服务类型</span><span class="admin-card-value">{{ item.serviceTypeLabel }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">付费金额</span><span class="admin-card-value admin-money-value">￥{{ formatMoney(item.paidAmount) }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">更新截止</span><span class="admin-card-value">{{ item.lifetime ? '永久更新' : (item.updateUntil || '长期') }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">订单号</span><span class="admin-card-value">{{ item.orderNo }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">授权码</span><span class="admin-card-value">{{ item.licenseKey }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">购买时间</span><span class="admin-card-value">{{ formatDateTime(item.purchasedAt) }}</span></div>
        </div>
        <div class="admin-card-actions">
          <el-button link type="primary" size="small" @click="openEditDialog(item)">编辑</el-button>
          <el-button v-if="item.status === 'active'" link type="primary" size="small" :disabled="item.blacklisted" @click="sendLatest(item)">发送最新</el-button>
          <el-button v-if="item.status === 'active'" link type="danger" size="small" @click="changeStatus(item, 'revoked')">撤销</el-button>
          <el-button v-else link type="success" size="small" @click="changeStatus(item, 'active')">恢复</el-button>
        </div>
      </div>
    </div>
    <div v-else class="admin-empty admin-mobile-cards">暂无源码授权用户</div>

    <Pagination
      :total="total"
      :limit="limit"
      is-page-sizes
      :current-page="currentPage"
      @handle-current-change="handleCurrentChange"
      @handle-size-change="handleSizeChange"
    ></Pagination>

    <!-- 新增 / 编辑授权弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogMode === 'add' ? '新增源码授权' : '编辑源码授权'"
      width="580px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form ref="licenseFormRef" :model="licenseForm" :rules="licenseRules" label-width="100px">
        <el-form-item label="用户邮箱" prop="email">
          <el-input
            v-model="licenseForm.email"
            :disabled="dialogMode === 'edit'"
            placeholder="buyer@example.com"
            @blur="lookupLicenseUser"
            @keyup.enter="lookupLicenseUser"
            @input="handleEmailInput"
          >
            <template v-if="dialogMode === 'add'" #append>
              <el-button :loading="userLookupLoading" @click="lookupLicenseUser">
                匹配用户
              </el-button>
            </template>
          </el-input>
          <div v-if="userLookupTip" class="form-tip" :class="{ 'is-warn': userLookupWarn }">
            {{ userLookupTip }}
          </div>
        </el-form-item>
        <el-form-item label="用户姓名">
          <el-input v-model="licenseForm.buyerName" placeholder="选填" />
        </el-form-item>
        <el-form-item label="联系方式">
          <el-input v-model="licenseForm.contact" placeholder="微信号 / 手机号（选填）" />
        </el-form-item>
        <el-form-item label="授权版本" prop="tier">
          <el-select v-model="licenseForm.tier" style="width: 100%" @change="handleTierChange">
            <el-option label="基础版" value="basic" />
            <el-option label="升级版" value="upgrade" />
            <el-option label="永久更新版" value="lifetime" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务类型" prop="serviceType">
          <el-select v-model="licenseForm.serviceType" style="width: 100%">
            <el-option label="源码购买" value="code" />
            <el-option label="部署服务" value="deploy" />
            <el-option label="源码购买+部署" value="bundle" />
          </el-select>
        </el-form-item>
        <el-form-item label="授权价值">
          <el-input-number v-model="licenseForm.amount" :min="0" :precision="2" :step="100" style="width: 100%" />
          <div class="form-tip">用于后续升级抵扣，默认按版本价格自动填充</div>
        </el-form-item>
        <el-form-item v-if="licenseForm.tier !== 'lifetime'" label="更新截止">
          <el-date-picker
            v-model="licenseForm.updateUntil"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="留空按版本默认更新截止时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item v-if="dialogMode === 'edit'" label="授权状态">
          <el-select v-model="licenseForm.status" style="width: 100%">
            <el-option label="有效" value="active" />
            <el-option label="已撤销" value="revoked" />
            <el-option label="已退款" value="refunded" />
          </el-select>
        </el-form-item>
        <el-form-item label="推送黑名单">
          <el-switch
            v-model="licenseForm.blacklisted"
            active-text="禁止推送源码"
            inactive-text="正常推送"
          />
          <div class="form-tip">开启后个人中心仍保留当前授权版本展示，但不会收到更新邮件、无法发送最新版本，也不展示可下载源码版本</div>
        </el-form-item>
        <el-form-item v-if="licenseForm.blacklisted" label="黑名单原因">
          <el-input
            v-model="licenseForm.blacklistReason"
            maxlength="200"
            show-word-limit
            placeholder="选填，仅管理员可见"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="licenseForm.remark" type="textarea" :rows="3" maxlength="500" show-word-limit placeholder="选填，如成交渠道、升级说明等" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveLicense">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
  import { onMounted, reactive, ref } from 'vue';
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
  import { formatListDate } from '@/utils/common';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import {
    createSourceLicenseAsync,
    getSourceLicensesAsync,
    lookupSourceLicenseUserAsync,
    migrateLegacySourceLicensesAsync,
    sendLatestSourceLicenseAsync,
    updateSourceLicenseAsync
  } from '@/http/api/sourceLicense';

  const statusMap: Record<string, { label: string; tag: string }> = {
    active: { label: '有效', tag: 'success' },
    revoked: { label: '已撤销', tag: 'danger' },
    refunded: { label: '已退款', tag: 'info' }
  };
  const sourceMap: Record<string, string> = {
    online: '在线订单',
    manual: '手工录入',
    legacy: '历史迁移'
  };
  const defaultSummary = () => ({
    total: 0,
    activeCount: 0,
    lifetimeCount: 0,
    updateExpiredCount: 0,
    revokedCount: 0,
    onlineCount: 0,
    manualCount: 0,
    legacyCount: 0,
    blacklistedCount: 0,
    paidAmount: 0
  });
  const summary = ref<any>(defaultSummary());
  const formInline = reactive({
    email: '',
    buyerName: '',
    orderNo: '',
    tier: '',
    serviceType: '',
    status: '',
    lifetime: '',
    blacklisted: ''
  });
  const page = ref(1);
  const limit = ref(10);
  const total = ref(0);
  const currentPage = ref(1);
  const tableData = ref<any[]>([]);
  const migrating = ref(false);
  const sendingId = ref('');

  const formatMoney = (value: any) => Number(value || 0).toFixed(2);
  const formatDateTime = (value: any) => {
    if (!value) return '-';
    try {
      return formatListDate(value) || '-';
    } catch (error) {
      return '-';
    }
  };

  const getList = async () => {
    const res = normalizeApiResponse(
      await getSourceLicensesAsync({
        email: formInline.email || undefined,
        buyerName: formInline.buyerName || undefined,
        orderNo: formInline.orderNo || undefined,
        tier: formInline.tier || undefined,
        serviceType: formInline.serviceType || undefined,
        status: formInline.status || undefined,
        lifetime: formInline.lifetime || undefined,
        blacklisted: formInline.blacklisted || undefined,
        page: page.value,
        limit: limit.value
      })
    );
    if (res.status === 200) {
      tableData.value = res.data?.list || [];
      total.value = res.data?.page?.count || 0;
      currentPage.value = res.data?.page?.currentPage || page.value;
      summary.value = { ...defaultSummary(), ...(res.data?.summary || {}) };
    } else {
      ElMessage.error(res.message || '查询源码授权失败');
    }
  };
  onMounted(getList);

  const onSubmit = () => {
    page.value = 1;
    currentPage.value = 1;
    getList();
  };
  const resetForm = () => {
    formInline.email = '';
    formInline.buyerName = '';
    formInline.orderNo = '';
    formInline.tier = '';
    formInline.serviceType = '';
    formInline.status = '';
    formInline.lifetime = '';
    formInline.blacklisted = '';
    page.value = 1;
    currentPage.value = 1;
    getList();
  };
  const handleCurrentChange = (value: number) => {
    page.value = value;
    getList();
  };
  const handleSizeChange = (value: number) => {
    limit.value = value;
    page.value = 1;
    getList();
  };

  const copyEmails = async () => {
    try {
      const emails = tableData.value.map((item) => item.userEmail).filter(Boolean).join('; ');
      await navigator.clipboard.writeText(emails);
      ElMessage.success(`已复制当前页 ${tableData.value.length} 个邮箱`);
    } catch (error) {
      ElMessage.error('复制失败，请检查浏览器权限');
    }
  };

  const migrateLegacy = async () => {
    try {
      await ElMessageBox.confirm(
        '将把历史 Paystats 付费用户迁移为统一源码授权，已存在的迁移记录会自动跳过，是否继续？',
        '同步历史付费用户',
        { confirmButtonText: '开始同步', cancelButtonText: '取消', type: 'info' }
      );
      migrating.value = true;
      const res = normalizeApiResponse(await migrateLegacySourceLicensesAsync());
      if (res.status === 200) {
        const data = res.data || {};
        ElMessage.success(
          `同步完成：新增迁移 ${data.migrated || 0}，跳过 ${data.skipped || 0}，失败 ${data.failed || 0}`
        );
        getList();
      } else {
        ElMessage.error(res.message || '同步失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // 请求错误由拦截器提示
      }
    } finally {
      migrating.value = false;
    }
  };

  const sendLatest = async (row: any) => {
    if (row.blacklisted) {
      ElMessage.warning('该授权已加入推送黑名单，无法发送源码');
      return;
    }
    try {
      await ElMessageBox.confirm(
        `确认向 ${row.userEmail} 发送最新已发布源码版本？`,
        '发送最新源码',
        { confirmButtonText: '发送', cancelButtonText: '取消', type: 'info' }
      );
      sendingId.value = row._id;
      const res = normalizeApiResponse(await sendLatestSourceLicenseAsync(row._id));
      if (res.status === 200) {
        ElMessage.success(`已加入发送队列：${res.data?.version || ''}`);
        setTimeout(getList, 800);
      } else {
        ElMessage.error(res.message || '发送失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // 请求错误由拦截器提示
      }
    } finally {
      sendingId.value = '';
    }
  };

  const changeStatus = async (row: any, status: 'active' | 'revoked') => {
    try {
      if (status === 'active') {
        await ElMessageBox.confirm(`确认恢复 ${row.userEmail} 的源码授权？`, '恢复授权', {
          confirmButtonText: '恢复',
          cancelButtonText: '取消',
          type: 'info'
        });
      } else {
        const { value } = await ElMessageBox.prompt(
          `撤销后 ${row.userEmail} 将失去源码下载、部署文档与付费文章权限，确定继续？`,
          '撤销授权',
          {
            confirmButtonText: '确认撤销',
            cancelButtonText: '取消',
            inputPlaceholder: '撤销原因（选填）',
            inputValue: '管理员后台撤销授权',
            type: 'warning'
          }
        );
        const res = normalizeApiResponse(
          await updateSourceLicenseAsync(row._id, {
            status: 'revoked',
            revokedReason: value || '管理员后台撤销授权'
          })
        );
        if (res.status === 200) {
          ElMessage.success('授权已撤销');
          getList();
        } else {
          ElMessage.error(res.message || '撤销失败');
        }
        return;
      }
      const res = normalizeApiResponse(
        await updateSourceLicenseAsync(row._id, { status: 'active' })
      );
      if (res.status === 200) {
        ElMessage.success('授权已恢复');
        getList();
      } else {
        ElMessage.error(res.message || '恢复失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // 请求错误由拦截器提示
      }
    }
  };

  // ==================== 新增 / 编辑 ====================
  const dialogVisible = ref(false);
  const dialogMode = ref<'add' | 'edit'>('add');
  const editingId = ref('');
  const saving = ref(false);
  const userLookupLoading = ref(false);
  const userLookupTip = ref('');
  const userLookupWarn = ref(false);
  let lastLookupEmail = '';
  const licenseFormRef = ref<FormInstance>();
  const licenseForm = reactive<any>({
    email: '',
    buyerName: '',
    contact: '',
    tier: 'basic',
    serviceType: 'code',
    amount: 399,
    updateUntil: '',
    status: 'active',
    blacklisted: false,
    blacklistReason: '',
    remark: ''
  });
  const tierPrices: Record<string, number> = {
    basic: 399,
    upgrade: 699,
    lifetime: 899
  };
  const licenseRules: FormRules = {
    email: [
      { required: true, message: '请输入用户邮箱', trigger: 'blur' },
      { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
    ],
    tier: [{ required: true, message: '请选择授权版本', trigger: 'change' }],
    serviceType: [{ required: true, message: '请选择服务类型', trigger: 'change' }]
  };
  const handleTierChange = (tier: string) => {
    licenseForm.amount = tierPrices[tier] || 0;
    if (tier === 'lifetime') {
      licenseForm.updateUntil = '';
    }
  };
  const resetUserLookup = () => {
    userLookupTip.value = '';
    userLookupWarn.value = false;
    lastLookupEmail = '';
  };

  const handleEmailInput = () => {
    if (userLookupTip.value) {
      const current = String(licenseForm.email || '').trim().toLowerCase();
      if (current !== lastLookupEmail) resetUserLookup();
    }
  };

  const lookupLicenseUser = async () => {
    if (dialogMode.value !== 'add' || userLookupLoading.value) return;
    const email = String(licenseForm.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return;
    }
    if (email === lastLookupEmail && userLookupTip.value) return;
    userLookupLoading.value = true;
    try {
      const res = normalizeApiResponse(await lookupSourceLicenseUserAsync(email));
      if (res.status === 200 && res.data) {
        lastLookupEmail = email;
        const data = res.data;
        const user = data.user;
        if (data.found && user) {
          if (!String(licenseForm.buyerName || '').trim() && user.name) {
            licenseForm.buyerName = user.name;
          }
          if (!String(licenseForm.contact || '').trim() && user.phone) {
            licenseForm.contact = user.phone;
          }
          const parts = [`已匹配站内用户：${user.name || user.email}`];
          if (user.phone) parts.push(user.phone);
          if (data.activeLicense) {
            const licenseLabel = data.activeLicense.lifetime
              ? '永久更新版'
              : `${data.activeLicense.tierLabel}${
                  data.activeLicense.updateUntil ? `（更新至 ${data.activeLicense.updateUntil}）` : ''
                }`;
            parts.push(`该用户已有有效授权：${licenseLabel}${data.activeLicense.blacklisted ? '（已禁止推送）' : ''}`);
            userLookupWarn.value = true;
          } else {
            userLookupWarn.value = false;
          }
          userLookupTip.value = parts.join(' · ');
        } else {
          userLookupWarn.value = false;
          userLookupTip.value = '未找到对应站内注册账号，可手动填写姓名和联系方式';
        }
      }
    } catch (error) {
      userLookupTip.value = '';
    } finally {
      userLookupLoading.value = false;
    }
  };

  const resetLicenseForm = () => {
    resetUserLookup();
    licenseForm.email = '';
    licenseForm.buyerName = '';
    licenseForm.contact = '';
    licenseForm.tier = 'basic';
    licenseForm.serviceType = 'code';
    licenseForm.amount = 399;
    licenseForm.updateUntil = '';
    licenseForm.status = 'active';
    licenseForm.blacklisted = false;
    licenseForm.blacklistReason = '';
    licenseForm.remark = '';
    licenseFormRef.value?.clearValidate?.();
  };
  const openAddDialog = () => {
    dialogMode.value = 'add';
    editingId.value = '';
    resetLicenseForm();
    dialogVisible.value = true;
  };
  const openEditDialog = (row: any) => {
    dialogMode.value = 'edit';
    editingId.value = row._id;
    resetUserLookup();
    licenseForm.email = row.userEmail;
    licenseForm.buyerName = row.buyerName || '';
    licenseForm.contact = row.contact || '';
    licenseForm.tier = row.tier || 'basic';
    licenseForm.serviceType = row.serviceType || 'code';
    licenseForm.amount = Number(row.amount || 0);
    licenseForm.updateUntil = row.updateUntil || '';
    licenseForm.status = row.status || 'active';
    licenseForm.blacklisted = Boolean(row.blacklisted);
    licenseForm.blacklistReason = row.blacklistReason || '';
    licenseForm.remark = row.remark || '';
    dialogVisible.value = true;
  };
  const saveLicense = async () => {
    if (!licenseFormRef.value) return;
    try {
      await licenseFormRef.value.validate();
    } catch (error) {
      return;
    }
    saving.value = true;
    try {
      const payload: any = {
        buyerName: licenseForm.buyerName,
        contact: licenseForm.contact,
        tier: licenseForm.tier,
        serviceType: licenseForm.serviceType,
        amount: Number(licenseForm.amount) || 0,
        updateUntil: licenseForm.tier === 'lifetime' ? '' : licenseForm.updateUntil,
        blacklisted: Boolean(licenseForm.blacklisted),
        blacklistReason: licenseForm.blacklisted ? String(licenseForm.blacklistReason || '').trim() : '',
        remark: licenseForm.remark
      };
      let res;
      if (dialogMode.value === 'add') {
        payload.email = String(licenseForm.email || '').trim();
        res = normalizeApiResponse(await createSourceLicenseAsync(payload));
      } else {
        payload.status = licenseForm.status;
        res = normalizeApiResponse(
          await updateSourceLicenseAsync(editingId.value, payload)
        );
      }
      if (res.status === 200) {
        ElMessage.success(dialogMode.value === 'add' ? '新增授权成功' : '更新授权成功');
        dialogVisible.value = false;
        getList();
      } else {
        ElMessage.error(res.message || '保存失败');
      }
    } finally {
      saving.value = false;
    }
  };
</script>

<style lang="scss" scoped>
  .source-license-tab {
    .license-summary-grid {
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
      &.is-primary::before { background: #667eea; }
      &.is-warning::before { background: #e6a23c; }
      &.is-danger::before { background: #e56a54; }
      &.is-success::before { background: #2fb37a; }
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
    .license-filter-form {
      :deep(.el-form-item) {
        margin-bottom: 12px;
      }
    }
    .license-actions-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px 16px;
      margin-bottom: 14px;
      .actions-left {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .actions-tip {
        font-size: 12px;
        color: #909399;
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
    .text-danger {
      color: #e56a54;
    }
    .blacklist-tag {
      margin-top: 6px;
    }
    .admin-card-tags {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .form-tip {
      margin-top: 4px;
      font-size: 11px;
      color: #909399;
      line-height: 1.4;

      &.is-warn {
        color: #b45309;
      }
    }
  }

  @media screen and (max-width: 1024px) {
    .source-license-tab .license-summary-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 640px) {
    .source-license-tab .license-summary-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      .summary-card {
        padding: 11px 12px;
      }
      .summary-value {
        font-size: 18px;
      }
    }
  }
</style>
