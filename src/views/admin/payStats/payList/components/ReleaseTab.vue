<template>
  <div class="source-release-tab">
    <div class="release-toolbar">
      <el-form :inline="true" :model="query" size="default" class="release-filter-form">
        <el-form-item label="关键词：">
          <el-input v-model="query.keyword" placeholder="版本号 / 标题" clearable style="width: 190px" />
        </el-form-item>
        <el-form-item label="状态：">
          <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 130px">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
          <el-button type="success" @click="openCreateDialog">新增源码版本</el-button>
        </el-form-item>
      </el-form>
      <div class="release-tip">
        发送邮件前请先预览收件人；默认只会向仍处于更新有效期且档位匹配的有效授权发送。
      </div>
    </div>

    <el-table
      class="article-list-table admin-desktop-table"
      :data="tableData"
      style="width: 100%"
      size="default"
      border
    >
      <el-table-column label="版本信息" min-width="210">
        <template #default="scope">
          <div class="cell-main">
            {{ scope.row.version }}
            <el-tag :type="releaseStatusMap[scope.row.status]?.tag || 'info'" size="small" style="margin-left: 6px">
              {{ releaseStatusMap[scope.row.status]?.label || scope.row.status }}
            </el-tag>
          </div>
          <div class="cell-sub">{{ scope.row.title }}</div>
        </template>
      </el-table-column>
      <el-table-column label="更新说明" min-width="220">
        <template #default="scope">
          <span class="cell-sub">{{ scope.row.changelog || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="下载地址" min-width="190">
        <template #default="scope">
          <a
            v-if="scope.row.downloadUrl"
            :href="scope.row.downloadUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="download-link"
          >{{ scope.row.fileName || scope.row.downloadUrl }}</a>
          <span v-else class="cell-sub">未填写</span>
          <div v-if="scope.row.checksum" class="cell-sub">SHA256: {{ scope.row.checksum }}</div>
        </template>
      </el-table-column>
      <el-table-column label="适用授权" min-width="150">
        <template #default="scope">
          <el-tag
            v-for="label in scope.row.targetTierLabels"
            :key="label"
            size="small"
            effect="plain"
            style="margin: 0 4px 4px 0"
          >{{ label }}</el-tag>
          <div class="cell-sub">{{ scope.row.requireUpdateValid ? '校验更新有效期' : '不校验更新有效期' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="发布时间" min-width="160">
        <template #default="scope">{{ formatDateTime(scope.row.publishedAt) }}</template>
      </el-table-column>
      <el-table-column label="发送统计" width="145">
        <template #default="scope">
          <div class="stat-line">成功 {{ scope.row.deliveryStats?.sent || 0 }}</div>
          <div class="stat-line">失败 {{ scope.row.deliveryStats?.failed || 0 }}</div>
          <div class="stat-line">待发 {{ (scope.row.deliveryStats?.pending || 0) + (scope.row.deliveryStats?.sending || 0) }}</div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="265" fixed="right">
        <template #default="scope">
          <el-button link type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
          <el-button link type="primary" size="small" @click="openRecipients(scope.row)">预览收件人</el-button>
          <el-button link type="primary" size="small" @click="sendTestEmail(scope.row)">测试邮件</el-button>
          <el-button link type="success" size="small" @click="sendRelease(scope.row)">批量发送</el-button>
          <el-button
            v-if="(scope.row.deliveryStats?.failed || 0) + (scope.row.deliveryStats?.skipped || 0) > 0"
            link
            type="warning"
            size="small"
            @click="retryRelease(scope.row)"
          >重试失败</el-button>
          <el-button link type="primary" size="small" @click="openLogs(scope.row)">发送记录</el-button>
          <el-button
            v-if="scope.row.status === 'draft' && !(scope.row.deliveryStats?.total > 0)"
            link
            type="danger"
            size="small"
            @click="removeRelease(scope.row)"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="tableData.length" class="admin-mobile-cards">
      <div v-for="item in tableData" :key="item._id" class="admin-mobile-card">
        <div class="admin-card-head">
          <div class="admin-card-title">{{ item.version }} · {{ item.title }}</div>
          <el-tag :type="releaseStatusMap[item.status]?.tag || 'info'" size="small">
            {{ releaseStatusMap[item.status]?.label || item.status }}
          </el-tag>
        </div>
        <div class="admin-card-info">
          <div class="admin-card-row"><span class="admin-card-label">更新时间</span><span class="admin-card-value">{{ formatDateTime(item.publishedAt) }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">适用授权</span><span class="admin-card-value">{{ (item.targetTierLabels || []).join(' / ') }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">发送成功</span><span class="admin-card-value">{{ item.deliveryStats?.sent || 0 }}</span></div>
          <div class="admin-card-row"><span class="admin-card-label">发送失败</span><span class="admin-card-value">{{ item.deliveryStats?.failed || 0 }}</span></div>
        </div>
        <div class="admin-card-actions">
          <el-button link type="primary" size="small" @click="openEditDialog(item)">编辑</el-button>
          <el-button link type="primary" size="small" @click="openRecipients(item)">收件人</el-button>
          <el-button link type="primary" size="small" @click="sendTestEmail(item)">测试</el-button>
          <el-button link type="success" size="small" @click="sendRelease(item)">发送</el-button>
          <el-button link type="primary" size="small" @click="openLogs(item)">记录</el-button>
        </div>
      </div>
    </div>
    <div v-else class="admin-empty admin-mobile-cards">暂无源码版本，点击「新增源码版本」创建第一个更新包</div>

    <Pagination
      :total="total"
      :limit="limit"
      is-page-sizes
      :current-page="currentPage"
      @handle-current-change="handleCurrentChange"
      @handle-size-change="handleSizeChange"
    ></Pagination>

    <!-- 新增 / 编辑版本 -->
    <el-dialog
      v-model="editVisible"
      :title="editMode === 'add' ? '新增源码版本' : '编辑源码版本'"
      width="620px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form ref="releaseFormRef" :model="releaseForm" :rules="releaseRules" label-width="110px">
        <el-form-item label="版本号" prop="version">
          <el-input v-model="releaseForm.version" placeholder="如 v2.5.0" />
        </el-form-item>
        <el-form-item label="版本标题" prop="title">
          <el-input v-model="releaseForm.title" placeholder="如 后台源码 2.5.0 更新" />
        </el-form-item>
        <el-form-item label="更新说明">
          <el-input
            v-model="releaseForm.changelog"
            type="textarea"
            :rows="6"
            maxlength="5000"
            show-word-limit
            placeholder="每行一条更新内容，会展示在邮件与用户授权中心中"
          />
        </el-form-item>
        <el-form-item label="上传源码包">
          <div class="upload-package-row">
            <el-upload
              :show-file-list="false"
              :http-request="handleUploadPackage"
              accept=".zip,.rar,.7z,.tar,.gz,.tgz"
            >
              <el-button :loading="uploading" plain>
                {{ uploading ? '正在上传...' : '选择并上传源码包' }}
              </el-button>
            </el-upload>
            <span class="form-tip inline-tip">支持 zip / rar / 7z / tar / gz / tgz，≤500MB；上传成功会自动填入下载地址、文件名、大小与 SHA256</span>
          </div>
        </el-form-item>
        <el-form-item label="源码下载地址" prop="downloadUrl">
          <el-input v-model="releaseForm.downloadUrl" placeholder="可上传源码包自动生成，或填写 MinIO / 网盘 / 对象存储下载链接" />
        </el-form-item>
        <el-form-item label="文件名">
          <el-input v-model="releaseForm.fileName" placeholder="如 maobu-resume-server-v2.5.0.zip（选填）" />
        </el-form-item>
        <el-form-item label="文件大小">
          <el-input v-model="releaseForm.fileSize" placeholder="如 28.6 MB（选填）" />
        </el-form-item>
        <el-form-item label="SHA256">
          <el-input v-model="releaseForm.checksum" placeholder="源码包校验值（选填）" />
        </el-form-item>
        <el-form-item label="适用授权" prop="targetTiers">
          <el-checkbox-group v-model="releaseForm.targetTiers">
            <el-checkbox label="basic">基础版</el-checkbox>
            <el-checkbox label="upgrade">升级版</el-checkbox>
            <el-checkbox label="lifetime">永久更新版</el-checkbox>
          </el-checkbox-group>
          <div class="form-tip">基础版 / 升级版仍会继续按各自更新截止时间校验</div>
        </el-form-item>
        <el-form-item label="更新期校验">
          <el-switch v-model="releaseForm.requireUpdateValid" />
          <span class="form-tip inline-tip">关闭后不校验更新截止时间，只按适用授权档位发送</span>
        </el-form-item>
        <el-form-item label="版本状态">
          <el-select v-model="releaseForm.status" style="width: 100%">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveRelease">保存</el-button>
      </template>
    </el-dialog>

    <!-- 收件人预览 -->
    <el-dialog v-model="recipientsVisible" title="可发送收件人预览" width="780px" append-to-body>
      <div v-if="recipientsData" class="recipients-box">
        <div class="recipients-summary">
          <span>可发送：<strong>{{ recipientsData.summary?.eligibleCount || 0 }}</strong> 人</span>
          <span>更新期已过被排除：<strong>{{ recipientsData.summary?.excludedByUpdateCount || 0 }}</strong> 人</span>
          <span>已成功发送：<strong>{{ recipientsData.summary?.sentCount || 0 }}</strong> 人</span>
          <span>发送失败：<strong>{{ recipientsData.summary?.failedCount || 0 }}</strong> 人</span>
        </div>
        <el-table :data="recipientsData.recipients || []" max-height="380" border size="small">
          <el-table-column prop="email" label="用户邮箱" min-width="190" />
          <el-table-column prop="tierLabel" label="授权版本" width="110" />
          <el-table-column prop="updateUntil" label="更新截止" width="120">
            <template #default="scope">{{ scope.row.lifetime ? '永久' : (scope.row.updateUntil || '-') }}</template>
          </el-table-column>
          <el-table-column prop="updateEligible" label="更新有效" width="90">
            <template #default="scope">
              <el-tag :type="scope.row.updateEligible ? 'success' : 'warning'" size="small">
                {{ scope.row.updateEligible ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="deliveryStatus" label="发送状态" width="100">
            <template #default="scope">{{ deliveryStatusMap[scope.row.deliveryStatus] || '未发送' }}</template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="recipientsVisible = false">关闭</el-button>
        <el-button
          v-if="recipientsRelease"
          type="primary"
          @click="sendRelease(recipientsRelease); recipientsVisible = false"
        >批量发送给可发送用户</el-button>
      </template>
    </el-dialog>

    <!-- 发送记录 -->
    <el-dialog v-model="logsVisible" :title="`发送记录 - ${logsRelease?.version || ''}`" width="820px" append-to-body>
      <div class="logs-filter-row">
        <el-input v-model="logsQuery.email" placeholder="按邮箱筛选" clearable style="width: 200px" @keyup.enter="loadLogs" />
        <el-select v-model="logsQuery.status" placeholder="全部状态" clearable style="width: 130px" @change="loadLogs">
          <el-option v-for="(label, key) in deliveryStatusMap" :key="key" :label="label" :value="key" />
        </el-select>
        <el-button type="primary" @click="loadLogs">刷新</el-button>
        <el-button @click="refreshCurrentReleases">刷新版本统计</el-button>
      </div>
      <el-table :data="logsData" max-height="420" border size="small">
        <el-table-column prop="email" label="用户邮箱" min-width="190" />
        <el-table-column prop="licenseTierLabel" label="授权版本" width="105" />
        <el-table-column prop="status" label="状态" width="95">
          <template #default="scope">
            <el-tag :type="logStatusTag(scope.row.status)" size="small">
              {{ deliveryStatusMap[scope.row.status] || scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="attemptCount" label="尝试" width="70" />
        <el-table-column prop="sentAt" label="发送时间" min-width="155">
          <template #default="scope">{{ formatDateTime(scope.row.sentAt) }}</template>
        </el-table-column>
        <el-table-column prop="error" label="错误信息" min-width="200">
          <template #default="scope"><span class="cell-sub">{{ scope.row.error || '-' }}</span></template>
        </el-table-column>
      </el-table>
      <div class="logs-pagination">
        <Pagination
          :total="logsTotal"
          :limit="logsLimit"
          :current-page="logsPage"
          @handle-current-change="handleLogsPageChange"
        ></Pagination>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
  import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
  import { formatListDate } from '@/utils/common';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import {
    createSourceReleaseAsync,
    deleteSourceReleaseAsync,
    getSourceReleaseLogsAsync,
    getSourceReleaseRecipientsAsync,
    getSourceReleasesAsync,
    retrySourceReleaseAsync,
    sendSourceReleaseAsync,
    sendSourceReleaseTestEmailAsync,
    updateSourceReleaseAsync,
    uploadSourcePackageAsync
  } from '@/http/api/sourceLicense';

  const releaseStatusMap: Record<string, { label: string; tag: string }> = {
    draft: { label: '草稿', tag: 'info' },
    published: { label: '已发布', tag: 'success' },
    archived: { label: '已归档', tag: 'warning' }
  };
  const deliveryStatusMap: Record<string, string> = {
    pending: '待发送',
    sending: '发送中',
    sent: '已发送',
    failed: '发送失败',
    skipped: '已跳过'
  };
  const logStatusTag = (status: string) => {
    if (status === 'sent') return 'success';
    if (status === 'failed') return 'danger';
    if (status === 'skipped') return 'warning';
    if (status === 'sending') return 'primary';
    return 'info';
  };
  const formatDateTime = (value: any) => {
    if (!value) return '-';
    try {
      return formatListDate(value) || '-';
    } catch (error) {
      return '-';
    }
  };

  const query = reactive({
    keyword: '',
    status: ''
  });
  const page = ref(1);
  const limit = ref(10);
  const total = ref(0);
  const currentPage = ref(1);
  const tableData = ref<any[]>([]);

  const getList = async () => {
    const res = normalizeApiResponse(
      await getSourceReleasesAsync({
        keyword: query.keyword || undefined,
        status: query.status || undefined,
        page: page.value,
        limit: limit.value
      })
    );
    if (res.status === 200) {
      tableData.value = res.data?.list || [];
      total.value = res.data?.page?.count || 0;
      currentPage.value = res.data?.page?.currentPage || page.value;
    } else {
      ElMessage.error(res.message || '查询源码版本失败');
    }
  };
  onMounted(getList);
  const onSearch = () => {
    page.value = 1;
    currentPage.value = 1;
    getList();
  };
  const resetQuery = () => {
    query.keyword = '';
    query.status = '';
    onSearch();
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
  const refreshCurrentReleases = () => {
    getList();
    if (logsVisible.value) loadLogs();
  };

  // ==================== 新增 / 编辑版本 ====================
  const editVisible = ref(false);
  const editMode = ref<'add' | 'edit'>('add');
  const editingId = ref('');
  const saving = ref(false);
  const uploading = ref(false);

  const handleUploadPackage = async (options: any) => {
    const file = options?.file;
    if (!file) return;
    if (file.size > 500 * 1024 * 1024) {
      ElMessage.error('源码包不能超过 500MB，建议上传到对象存储后填写下载链接');
      options.onError?.(new Error('file too large'));
      return;
    }
    uploading.value = true;
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = normalizeApiResponse(await uploadSourcePackageAsync(formData));
      if (res.status === 200 && res.data?.downloadUrl) {
        releaseForm.downloadUrl = res.data.downloadUrl;
        releaseForm.fileName = res.data.fileName || file.name;
        releaseForm.fileSize = res.data.fileSize || '';
        if (res.data.checksum) {
          releaseForm.checksum = res.data.checksum;
        }
        ElMessage.success('源码包上传成功，已自动填充下载信息');
        options.onSuccess?.(res.data);
      } else {
        ElMessage.error(res.message || '源码包上传失败');
        options.onError?.(new Error(res.message || '上传失败'));
      }
    } catch (error: any) {
      ElMessage.error(error?.message || '源码包上传失败');
      options.onError?.(error);
    } finally {
      uploading.value = false;
    }
  };
  const releaseFormRef = ref<FormInstance>();
  const releaseForm = reactive<any>({
    version: '',
    title: '',
    changelog: '',
    downloadUrl: '',
    fileName: '',
    fileSize: '',
    checksum: '',
    targetTiers: ['basic', 'upgrade', 'lifetime'],
    requireUpdateValid: true,
    status: 'draft'
  });
  const releaseRules: FormRules = {
    version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
    title: [{ required: true, message: '请输入版本标题', trigger: 'blur' }]
  };
  const resetReleaseForm = () => {
    releaseForm.version = '';
    releaseForm.title = '';
    releaseForm.changelog = '';
    releaseForm.downloadUrl = '';
    releaseForm.fileName = '';
    releaseForm.fileSize = '';
    releaseForm.checksum = '';
    releaseForm.targetTiers = ['basic', 'upgrade', 'lifetime'];
    releaseForm.requireUpdateValid = true;
    releaseForm.status = 'draft';
    releaseFormRef.value?.clearValidate?.();
  };
  const openCreateDialog = () => {
    editMode.value = 'add';
    editingId.value = '';
    resetReleaseForm();
    editVisible.value = true;
  };
  const openEditDialog = (row: any) => {
    editMode.value = 'edit';
    editingId.value = row._id;
    releaseForm.version = row.version;
    releaseForm.title = row.title;
    releaseForm.changelog = row.changelog || '';
    releaseForm.downloadUrl = row.downloadUrl || '';
    releaseForm.fileName = row.fileName || '';
    releaseForm.fileSize = row.fileSize || '';
    releaseForm.checksum = row.checksum || '';
    releaseForm.targetTiers = Array.isArray(row.targetTiers)
      ? [...row.targetTiers]
      : ['basic', 'upgrade', 'lifetime'];
    releaseForm.requireUpdateValid = row.requireUpdateValid !== false;
    releaseForm.status = row.status || 'draft';
    editVisible.value = true;
  };
  const saveRelease = async () => {
    if (!releaseFormRef.value) return;
    try {
      await releaseFormRef.value.validate();
    } catch (error) {
      return;
    }
    if (!releaseForm.targetTiers?.length) {
      ElMessage.warning('请至少选择一个适用授权档位');
      return;
    }
    saving.value = true;
    try {
      const payload = {
        version: releaseForm.version,
        title: releaseForm.title,
        changelog: releaseForm.changelog,
        downloadUrl: releaseForm.downloadUrl,
        fileName: releaseForm.fileName,
        fileSize: releaseForm.fileSize,
        checksum: releaseForm.checksum,
        targetTiers: releaseForm.targetTiers,
        requireUpdateValid: releaseForm.requireUpdateValid,
        status: releaseForm.status
      };
      const res = normalizeApiResponse(
        editMode.value === 'add'
          ? await createSourceReleaseAsync(payload)
          : await updateSourceReleaseAsync(editingId.value, payload)
      );
      if (res.status === 200) {
        ElMessage.success(editMode.value === 'add' ? '创建版本成功' : '更新版本成功');
        editVisible.value = false;
        getList();
      } else {
        ElMessage.error(res.message || '保存失败');
      }
    } finally {
      saving.value = false;
    }
  };

  const removeRelease = async (row: any) => {
    try {
      await ElMessageBox.confirm(
        `确认删除草稿版本 ${row.version}？删除后不可恢复。`,
        '删除版本',
        { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' }
      );
      const res = normalizeApiResponse(await deleteSourceReleaseAsync(row._id));
      if (res.status === 200) {
        ElMessage.success('删除成功');
        getList();
      } else {
        ElMessage.error(res.message || '删除失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // handled
      }
    }
  };

  // ==================== 收件人预览 ====================
  const recipientsVisible = ref(false);
  const recipientsData = ref<any>(null);
  const recipientsRelease = ref<any>(null);
  const openRecipients = async (row: any) => {
    recipientsRelease.value = row;
    const res = normalizeApiResponse(await getSourceReleaseRecipientsAsync(row._id));
    if (res.status === 200) {
      recipientsData.value = res.data;
      recipientsVisible.value = true;
    } else {
      ElMessage.error(res.message || '获取可发送收件人失败');
    }
  };

  // ==================== 测试邮件 / 批量发送 / 重试 ====================
  const sendTestEmail = async (row: any) => {
    try {
      const { value } = await ElMessageBox.prompt(
        `将使用版本 ${row.version} 的邮件模板发送一封测试邮件，请输入接收测试邮件的邮箱：`,
        '发送测试邮件',
        {
          confirmButtonText: '发送测试',
          cancelButtonText: '取消',
          inputPlaceholder: 'test@example.com',
          inputValue: '91huajian@huajian.cn',
          inputPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          inputErrorMessage: '请输入正确的邮箱地址'
        }
      );
      const res = normalizeApiResponse(
        await sendSourceReleaseTestEmailAsync(row._id, { email: value })
      );
      if (res.status === 200) {
        ElMessage.success('测试邮件已发送，请检查收件箱');
      } else {
        ElMessage.error(res.message || '测试邮件发送失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // handled
      }
    }
  };

  const sendRelease = async (row: any) => {
    try {
      const recipientsRes = normalizeApiResponse(
        await getSourceReleaseRecipientsAsync(row._id)
      );
      if (recipientsRes.status !== 200) {
        ElMessage.error(recipientsRes.message || '获取收件人失败');
        return;
      }
      const summary = recipientsRes.data?.summary || {};
      const eligible = Number(summary.eligibleCount) || 0;
      if (eligible <= 0) {
        ElMessage.warning('当前没有符合条件且需要发送的收件人');
        return;
      }
      await ElMessageBox.confirm(
        `版本 ${row.version} 当前可发送 ${eligible} 人（已成功 ${summary.sentCount || 0} 人，更新期已过排除 ${summary.excludedByUpdateCount || 0} 人）。确认加入发送队列？`,
        '批量发送源码更新邮件',
        { confirmButtonText: '确认发送', cancelButtonText: '取消', type: 'warning' }
      );
      const res = normalizeApiResponse(await sendSourceReleaseAsync(row._id));
      if (res.status === 200) {
        ElMessage.success(
          `已加入队列：新排队 ${res.data?.queued || 0} 人，跳过 ${res.data?.skipped || 0} 人`
        );
        getList();
      } else {
        ElMessage.error(res.message || '批量发送失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // handled
      }
    }
  };

  const retryRelease = async (row: any) => {
    try {
      await ElMessageBox.confirm(
        `将重新发送版本 ${row.version} 的失败 / 跳过邮件，是否继续？`,
        '重试失败邮件',
        { confirmButtonText: '重试', cancelButtonText: '取消', type: 'warning' }
      );
      const res = normalizeApiResponse(await retrySourceReleaseAsync(row._id));
      if (res.status === 200) {
        ElMessage.success(`已重新加入队列 ${res.data?.queued || 0} 人`);
        getList();
      } else {
        ElMessage.error(res.message || '重试失败');
      }
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        // handled
      }
    }
  };

  // ==================== 发送记录 ====================
  const logsVisible = ref(false);
  const logsRelease = ref<any>(null);
  const logsData = ref<any[]>([]);
  const logsTotal = ref(0);
  const logsPage = ref(1);
  const logsLimit = ref(10);
  const logsQuery = reactive({
    email: '',
    status: ''
  });
  const loadLogs = async () => {
    if (!logsRelease.value?._id) return;
    const res = normalizeApiResponse(
      await getSourceReleaseLogsAsync(logsRelease.value._id, {
        email: logsQuery.email || undefined,
        status: logsQuery.status || undefined,
        page: logsPage.value,
        limit: logsLimit.value
      })
    );
    if (res.status === 200) {
      logsData.value = res.data?.list || [];
      logsTotal.value = res.data?.page?.count || 0;
    } else {
      ElMessage.error(res.message || '查询发送记录失败');
    }
  };
  const openLogs = (row: any) => {
    logsRelease.value = row;
    logsPage.value = 1;
    logsQuery.email = '';
    logsQuery.status = '';
    logsData.value = [];
    logsVisible.value = true;
    loadLogs();
  };
  const handleLogsPageChange = (value: number) => {
    logsPage.value = value;
    loadLogs();
  };
  onBeforeUnmount(() => {
    logsVisible.value = false;
  });
</script>

<style lang="scss" scoped>
  .source-release-tab {
    .release-toolbar {
      margin-bottom: 12px;
    }
    .release-filter-form {
      :deep(.el-form-item) {
        margin-bottom: 10px;
      }
    }
    .release-tip {
      padding: 9px 12px;
      border-radius: 9px;
      background: #f4f8ff;
      border: 1px solid #e1ecff;
      color: #5b6b82;
      font-size: 12px;
      line-height: 1.5;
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
    .download-link {
      color: #3b6fe0;
      font-size: 12px;
      word-break: break-all;
      &:hover {
        text-decoration: underline;
      }
    }
    .stat-line {
      font-size: 12px;
      color: #606266;
      line-height: 1.6;
    }
    .form-tip {
      width: 100%;
      margin-top: 4px;
      font-size: 11px;
      color: #909399;
      line-height: 1.4;
    }
    .inline-tip {
      display: inline;
      width: auto;
      margin-left: 8px;
    }
    .upload-package-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px 8px;
    }
    .recipients-summary {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 18px;
      margin-bottom: 12px;
      padding: 10px 12px;
      border-radius: 9px;
      background: #f6f8fc;
      color: #4b5563;
      font-size: 12px;
      strong {
        color: #3158c9;
      }
    }
    .logs-filter-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
    }
    .logs-pagination {
      margin-top: 12px;
      display: flex;
      justify-content: flex-end;
    }
  }
</style>
