<template>
  <div class="template-manage-page">
    <header class="page-hero">
      <div>
        <span class="hero-badge">TEMPLATE MANAGEMENT</span>
        <h1>模板列表</h1>
        <p>
          统一管理所有简历模板与 AI 模板生成任务：查看物料生成进度、PR 链接与部署状态，一键上架 / 下架、预览与编辑模板。
        </p>
      </div>
      <div class="hero-actions">
        <el-button :loading="loading" @click="getTemplateList">刷新</el-button>
        <el-button @click="openTemplateStudio">模板工坊</el-button>
        <el-button type="primary" @click="createTemplate">创建模板</el-button>
      </div>
    </header>

    <section class="stats-grid">
      <div class="stat-card total">
        <span class="stat-label">全部模板</span>
        <strong>{{ stats.all }}</strong>
        <em>模板库总量</em>
      </div>
      <div class="stat-card online">
        <span class="stat-label">已上架</span>
        <strong>{{ stats.online }}</strong>
        <em>前台模板列表可见</em>
      </div>
      <div class="stat-card pending">
        <span class="stat-label">待审核草稿</span>
        <strong>{{ stats.pending }}</strong>
        <em>未上架 / 待审核</em>
      </div>
      <div class="stat-card material">
        <span class="stat-label">全新物料模板</span>
        <strong>{{ stats.newMaterials }}</strong>
        <em>独立 Vue 物料组件</em>
      </div>
    </section>

    <section class="list-panel">
      <div class="filter-bar">
        <el-input
          v-model="keyword"
          placeholder="搜索模板名称 / 风格 / 用途 / 行业 / 岗位"
          clearable
          style="width: 300px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        />
        <el-select
          v-model="statusFilter"
          style="width: 160px"
          @change="handleFilterChange"
        >
          <el-option label="全部上架状态" value="all" />
          <el-option label="已上架" value="1" />
          <el-option label="待审核草稿" value="3" />
          <el-option label="已拒绝" value="2" />
        </el-select>
        <el-select
          v-model="modeFilter"
          style="width: 170px"
          @change="handleFilterChange"
        >
          <el-option label="全部物料模式" value="all" />
          <el-option label="全新物料" value="new_materials" />
          <el-option label="现有物料" value="existing" />
        </el-select>
        <el-button type="primary" plain @click="handleSearch">查询</el-button>
        <el-button @click="resetFilters">重置</el-button>
        <span class="filter-total">当前筛选 {{ total }} 条</span>
      </div>

      <div v-if="loading" class="empty-state">正在加载模板列表...</div>
      <template v-else>
        <div v-if="tableData.length" class="template-table-wrap">
          <div class="template-table">
            <div class="table-head">
              <div>封面预览</div>
              <div>模板信息</div>
              <div>分类标签</div>
              <div>上架状态</div>
              <div>物料模式</div>
              <div>AI 生成任务</div>
              <div class="actions-head">操作</div>
            </div>
            <div
              v-for="row in tableData"
              :key="row._id"
              class="table-row"
            >
              <div class="cover-cell">
                <div class="cover-box">
                  <img
                    v-if="row.template_cover"
                    v-viewer
                    class="preview-img"
                    :src="row.template_cover"
                    alt="封面"
                  />
                  <div v-else class="cover-placeholder">
                    {{ (row.template_title || '模板').slice(0, 2) }}
                  </div>
                </div>
              </div>
              <div class="info-cell">
                <h3>{{ row.template_title || '未命名模板' }}</h3>
                <p class="id-line" :title="row._id">ID：{{ row._id }}</p>
                <p class="time-line">
                  创建 {{ formatTime(row.createDate) }} · 更新 {{ formatTime(row.updateDate) }}
                </p>
              </div>
              <div class="tags-cell">
                <span v-if="row.template_style" class="meta-tag">{{ row.template_style }}</span>
                <span v-if="row.template_use" class="meta-tag">{{ row.template_use }}</span>
                <span v-if="row.template_industry" class="meta-tag industry">
                  {{ row.template_industry }}
                </span>
                <span v-if="row.template_post" class="meta-tag post">
                  {{ row.template_post }}
                </span>
                <span v-if="!row.template_style && !row.template_post" class="muted">-</span>
              </div>
              <div class="status-cell">
                <span class="status-pill" :class="statusClass(row.template_status)">
                  {{ statusLabel(row.template_status) }}
                </span>
                <span class="seo-line">
                  {{ row.template_seo_dynamic ? '动态 SEO' : '静态模板' }}
                </span>
              </div>
              <div class="mode-cell">
                <span
                  v-if="row.template_material_mode"
                  class="mode-pill"
                  :class="row.template_material_mode"
                >
                  {{ modeLabel(row.template_material_mode) }}
                </span>
                <span v-else class="muted">-</span>
              </div>
              <div class="job-cell">
                <template v-if="row.generation_job">
                  <div class="job-line">
                    <span
                      class="job-pill"
                      :class="jobClass(row.generation_job.status)"
                    >
                      {{ jobStatusLabel(row.generation_job.status) }}
                    </span>
                    <span class="job-stage">
                      {{ row.generation_job.stage || '-' }} ·
                      {{ row.generation_job.progress || 0 }}%
                    </span>
                  </div>
                  <div v-if="row.generation_job.prUrl" class="job-pr">
                    <a
                      :href="row.generation_job.prUrl"
                      target="_blank"
                      rel="noopener"
                    >
                      PR #{{ row.generation_job.prNumber }} · 查看 PR
                    </a>
                  </div>
                  <div v-if="row.generation_job.error" class="job-error">
                    {{ row.generation_job.error }}
                  </div>
                  <el-button
                    link
                    type="primary"
                    size="small"
                    @click="openJobDialog(row)"
                  >
                    查看任务进度
                  </el-button>
                </template>
                <span v-else class="muted">-</span>
              </div>
              <div class="actions-cell">
                <el-button
                  size="small"
                  :type="Number(row.template_status) === 1 ? 'warning' : 'success'"
                  plain
                  :loading="togglingId === row._id"
                  @click="toggleOnline(row)"
                >
                  {{ Number(row.template_status) === 1 ? '下架' : '上架' }}
                </el-button>
                <el-button size="small" @click="previewTemplate(row)">预览</el-button>
                <el-button size="small" @click="edit(row)">编辑</el-button>
                <el-button size="small" @click="audit(row)">审核</el-button>
                <el-button
                  v-if="row.generation_job"
                  size="small"
                  @click="openJobDialog(row)"
                >
                  任务
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  plain
                  @click="deleteTemplate(row)"
                >
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="empty-state">暂无符合条件的模板</div>

        <div v-if="tableData.length" class="mobile-cards">
          <article
            v-for="row in tableData"
            :key="row._id"
            class="mobile-card"
          >
            <div class="mobile-card-head">
              <div class="mobile-cover">
                <img v-if="row.template_cover" :src="row.template_cover" alt="封面" />
                <div v-else class="cover-placeholder">
                  {{ (row.template_title || '模板').slice(0, 2) }}
                </div>
              </div>
              <div class="mobile-title">
                <h3>{{ row.template_title || '未命名模板' }}</h3>
                <p class="id-line">{{ row._id }}</p>
                <div class="mobile-badges">
                  <span class="status-pill" :class="statusClass(row.template_status)">
                    {{ statusLabel(row.template_status) }}
                  </span>
                  <span
                    v-if="row.template_material_mode"
                    class="mode-pill"
                    :class="row.template_material_mode"
                  >
                    {{ modeLabel(row.template_material_mode) }}
                  </span>
                </div>
              </div>
            </div>
            <div class="mobile-meta">
              <span v-if="row.template_style">{{ row.template_style }}</span>
              <span v-if="row.template_use">{{ row.template_use }}</span>
              <span v-if="row.template_industry">{{ row.template_industry }}</span>
              <span v-if="row.template_post">{{ row.template_post }}</span>
            </div>
            <div v-if="row.generation_job" class="mobile-job">
              <div class="job-line">
                <span class="job-pill" :class="jobClass(row.generation_job.status)">
                  {{ jobStatusLabel(row.generation_job.status) }}
                </span>
                <span class="job-stage">
                  {{ row.generation_job.stage || '-' }} · {{ row.generation_job.progress || 0 }}%
                </span>
              </div>
              <a
                v-if="row.generation_job.prUrl"
                :href="row.generation_job.prUrl"
                target="_blank"
                rel="noopener"
              >
                查看 PR #{{ row.generation_job.prNumber }}
              </a>
            </div>
            <div class="mobile-actions">
              <el-button
                size="small"
                :type="Number(row.template_status) === 1 ? 'warning' : 'success'"
                plain
                :loading="togglingId === row._id"
                @click="toggleOnline(row)"
              >
                {{ Number(row.template_status) === 1 ? '下架' : '上架' }}
              </el-button>
              <el-button size="small" @click="previewTemplate(row)">预览</el-button>
              <el-button size="small" @click="edit(row)">编辑</el-button>
              <el-button size="small" @click="audit(row)">审核</el-button>
              <el-button v-if="row.generation_job" size="small" @click="openJobDialog(row)">
                任务
              </el-button>
              <el-button size="small" type="danger" plain @click="deleteTemplate(row)">
                删除
              </el-button>
            </div>
          </article>
        </div>

        <Pagination
          v-if="total > 0"
          :total="total"
          :limit="limit"
          is-page-sizes
          :current-page="currentPage"
          @handle-current-change="handleCurrentChange"
          @handle-size-change="handleSizeChange"
        />
      </template>
    </section>

    <audit-dialog-vue
      :dialog-audit-visible="dialogAuditVisible"
      :row="row"
      @cancle="cancleAudit"
      @update-success="updateAuditSuccess"
    ></audit-dialog-vue>

    <el-dialog
      v-model="jobDialogVisible"
      :title="`AI 生成任务进度 · ${jobRecord?.template_title || ''}`"
      width="72%"
      top="8vh"
    >
      <template v-if="jobRecord?.generation_job">
        <div class="job-summary">
          <span>模板 ID：{{ jobRecord._id }}</span>
          <span>任务 ID：{{ jobRecord.generation_job.jobId }}</span>
          <span>状态：{{ jobStatusLabel(jobRecord.generation_job.status) }}</span>
          <span>阶段：{{ jobRecord.generation_job.stage || '-' }}</span>
          <span>物料数量：{{ jobRecord.generation_job.materialCount || 0 }}</span>
        </div>
        <el-progress
          :percentage="Number(jobRecord.generation_job.progress || 0)"
          :status="
            jobRecord.generation_job.status === 'failed'
              ? 'exception'
              : jobRecord.generation_job.status === 'succeeded' ||
                  jobRecord.generation_job.status === 'waiting_merge'
                ? 'success'
                : undefined
          "
          :stroke-width="8"
        />
        <p v-if="jobRecord.generation_job.prUrl" class="job-warn-line">
          GitHub PR：
          <a
            :href="jobRecord.generation_job.prUrl"
            target="_blank"
            rel="noopener"
          >
            PR #{{ jobRecord.generation_job.prNumber }} · {{ jobRecord.generation_job.branch }}
          </a>
          <template v-if="jobRecord.generation_job.commitShort">
            （commit {{ jobRecord.generation_job.commitShort }}）
          </template>
        </p>
        <p v-if="jobRecord.generation_job.prPendingMerge" class="job-warn-line">
          当前等待合并 PR；合并后 GitHub Actions 会自动构建部署前端并完成模板上架。
        </p>
        <p v-else-if="jobRecord.generation_job.deployed" class="job-success-line">
          全新物料已完成部署，模板已自动上架。
        </p>
        <p v-if="jobRecord.generation_job.error" class="job-warn-line is-error">
          {{ jobRecord.generation_job.error }}
        </p>
        <pre v-if="jobRecord.generation_job.logsTail" class="code-block">{{ jobRecord.generation_job.logsTail }}</pre>
        <div class="job-dialog-actions">
          <el-button size="small" :loading="jobRefreshing" @click="refreshJobRecord">
            刷新任务进度
          </el-button>
          <el-button size="small" type="primary" @click="edit(jobRecord)">编辑模板</el-button>
          <el-button size="small" @click="previewTemplate(jobRecord)">预览模板</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
  import moment from 'moment';
  import Pagination from '@/components/Pagination/pagination.vue';
  import AuditDialogVue from './components/AuditDialog.vue';
  import { ElMessage, ElMessageBox } from 'element-plus';
  import 'element-plus/es/components/message-box/style/index';
  import {
    deleteTemplateAsync,
    templateListAsync,
    auditTemplateAsync,
    getStudioPublishJobAsync
  } from '@/http/api/createTemplate';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { useRouter } from 'vue-router';

  const router = useRouter();
  const tableData = ref<any[]>([]);
  const loading = ref(false);
  const page = ref<number>(1);
  const limit = ref<number>(10);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  const keyword = ref('');
  const statusFilter = ref('all');
  const modeFilter = ref('all');
  const stats = ref({
    all: 0,
    online: 0,
    pending: 0,
    newMaterials: 0
  });

  const togglingId = ref('');
  const jobDialogVisible = ref(false);
  const jobRecord = ref<any>(null);
  const jobRefreshing = ref(false);

  const formatTime = (value: any) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return moment(date).format('YYYY-MM-DD HH:mm');
  };
  const statusLabel = (status: any) => {
    const value = Number(status);
    if (value === 1) return '已上架';
    if (value === 2) return '已拒绝';
    if (value === 3) return '待审核草稿';
    return '-';
  };
  const statusClass = (status: any) => {
    const value = Number(status);
    if (value === 1) return 'online';
    if (value === 2) return 'rejected';
    if (value === 3) return 'pending';
    return '';
  };
  const modeLabel = (mode: string) => {
    if (mode === 'new_materials') return '全新物料';
    if (mode === 'existing') return '现有物料';
    return mode || '-';
  };
  const jobStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      pending: '排队中',
      running: '执行中',
      waiting_merge: '等待合并 PR',
      succeeded: '已完成',
      failed: '失败'
    };
    return map[status] || status || '-';
  };
  const jobClass = (status: string) => {
    if (status === 'succeeded') return 'done';
    if (status === 'failed') return 'failed';
    if (status === 'waiting_merge') return 'waiting';
    return 'running';
  };

  const getTemplateList = async () => {
    loading.value = true;
    try {
      const params: any = {
        page: page.value,
        limit: limit.value,
        createDate: 'desc'
      };
      if (keyword.value.trim()) params.keyword = keyword.value.trim();
      if (statusFilter.value !== 'all') {
        params.templateStatus = Number(statusFilter.value);
      }
      if (modeFilter.value !== 'all') {
        params.templateMaterialMode = modeFilter.value;
      }
      const data = normalizeApiResponse(await templateListAsync(params));
      if (data.status === 200 && data.data) {
        tableData.value = Array.isArray(data.data.list) ? data.data.list : [];
        total.value = Number(data.data.page?.count) || 0;
        currentPage.value = Number(data.data.page?.currentPage) || page.value;
        if (data.data.stats) {
          stats.value = {
            all: Number(data.data.stats.all) || 0,
            online: Number(data.data.stats.online) || 0,
            pending: Number(data.data.stats.pending) || 0,
            newMaterials: Number(data.data.stats.newMaterials) || 0
          };
        }
      } else {
        ElMessage.error(data.message || '加载模板列表失败');
      }
    } catch (error: any) {
      ElMessage.error(error?.message || '加载模板列表失败');
    } finally {
      loading.value = false;
    }
  };

  const handleSearch = () => {
    page.value = 1;
    getTemplateList();
  };
  const handleFilterChange = () => {
    page.value = 1;
    getTemplateList();
  };
  const resetFilters = () => {
    keyword.value = '';
    statusFilter.value = 'all';
    modeFilter.value = 'all';
    page.value = 1;
    getTemplateList();
  };

  const edit = (rowData: any) => {
    router.push({
      path: '/createTemplate',
      query: { id: rowData._id, type: 'create' }
    });
  };
  const createTemplate = () => {
    router.push({ path: '/createTemplate', query: { type: 'create' } });
  };
  const openTemplateStudio = () => {
    router.push({ path: '/admin/templateStudio' });
  };
  const previewTemplate = (rowData: any) => {
    const href = router.resolve({
      path: '/resumePreview',
      query: { type: 'page', id: rowData._id }
    }).href;
    window.open(href, '_blank', 'noopener');
  };

  const toggleOnline = async (rowData: any) => {
    const nextStatus = Number(rowData.template_status) === 1 ? 3 : 1;
    if (nextStatus === 3) {
      try {
        await ElMessageBox.confirm(
          `确认下架模板「${rowData.template_title || rowData._id}」？下架后前台模板列表与动态 SEO 页将不可见。`,
          '下架模板',
          { type: 'warning', confirmButtonText: '确认下架', cancelButtonText: '取消' }
        );
      } catch (_) {
        return;
      }
    }
    togglingId.value = rowData._id;
    try {
      const res = normalizeApiResponse(
        await auditTemplateAsync({ id: rowData._id, pass_audit: nextStatus })
      );
      if (res.status !== 200) throw new Error(res.message || '更新状态失败');
      ElMessage.success(nextStatus === 1 ? '模板已上架' : '模板已下架');
      await getTemplateList();
    } catch (error: any) {
      ElMessage.error(error?.message || '更新模板状态失败');
    } finally {
      togglingId.value = '';
    }
  };

  const deleteTemplate = (rowData: any) => {
    ElMessageBox.confirm('将会删除该模板，请确保您有备份，是否继续？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        const res = normalizeApiResponse(await deleteTemplateAsync(rowData._id));
        if (res.status === 200) {
          ElMessage.success('删除成功');
          getTemplateList();
        } else {
          ElMessage.error(res.message || '删除失败');
        }
      })
      .catch(() => {});
  };

  const openJobDialog = (rowData: any) => {
    jobRecord.value = rowData;
    jobDialogVisible.value = true;
  };
  const refreshJobRecord = async () => {
    const jobId = jobRecord.value?.generation_job?.jobId;
    if (!jobId) return;
    jobRefreshing.value = true;
    try {
      const res = normalizeApiResponse(await getStudioPublishJobAsync(jobId));
      const job = res?.data?.job;
      if (job && jobRecord.value) {
        const manifest = job.result?.manifest || {};
        const materialCount =
          (manifest.modules?.length || 0) + (manifest.titles?.length || 0);
        jobRecord.value = {
          ...jobRecord.value,
          generation_job: {
            ...jobRecord.value.generation_job,
            jobId: job.jobId || jobId,
            status: job.status,
            stage: job.stage || '',
            progress: Number(job.progress) || 0,
            error: job.error || '',
            logsTail: String(job.logs || '').slice(-4000),
            prUrl: job.result?.git?.prUrl || '',
            prNumber: Number(job.result?.git?.prNumber) || 0,
            branch: job.result?.git?.branch || '',
            commitShort: job.result?.git?.commitShort || '',
            deployed: Boolean(job.result?.deployed),
            prPendingMerge: Boolean(job.result?.prPendingMerge),
            materialCount
          }
        };
        getTemplateList();
      }
    } catch (error: any) {
      ElMessage.error(error?.message || '刷新任务进度失败');
    } finally {
      jobRefreshing.value = false;
    }
  };

  const handleCurrentChange = (nextPage: number) => {
    page.value = nextPage;
    getTemplateList();
  };
  const handleSizeChange = (pageSize: number) => {
    limit.value = pageSize;
    page.value = 1;
    getTemplateList();
  };

  const row = ref<any>(null);
  const dialogAuditVisible = ref(false);
  const audit = (rowData: any) => {
    row.value = rowData;
    dialogAuditVisible.value = true;
  };
  const cancleAudit = () => {
    dialogAuditVisible.value = false;
  };
  const updateAuditSuccess = () => {
    getTemplateList();
    dialogAuditVisible.value = false;
  };

  getTemplateList();
</script>

<style lang="scss" scoped>
  .template-manage-page {
    min-height: 100vh;
    padding: 26px clamp(16px, 3vw, 36px) 56px;
    background: linear-gradient(180deg, #f5f7fb 0%, #eef2f7 100%);
    box-sizing: border-box;
  }

  .page-hero {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 20px;
    padding: 26px 30px;
    border-radius: 20px;
    background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 58%, #2563eb 100%);
    color: #fff;
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16);

    h1 {
      margin: 8px 0;
      font-size: 28px;
      letter-spacing: 0.5px;
    }

    p {
      margin: 0;
      max-width: 760px;
      font-size: 13px;
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.82);
    }
  }

  .hero-badge {
    display: inline-flex;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11px;
    letter-spacing: 1.5px;
    background: rgba(255, 255, 255, 0.14);
    color: #dbeafe;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    flex-shrink: 0;
  }

  .stats-grid {
    margin-top: 18px;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
  }

  .stat-card {
    padding: 16px 18px;
    border-radius: 16px;
    background: #fff;
    border: 1px solid #e5eaf2;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.04);
    display: flex;
    flex-direction: column;
    gap: 4px;

    .stat-label {
      font-size: 12px;
      color: #64748b;
      font-weight: 600;
    }

    strong {
      font-size: 26px;
      line-height: 1.2;
      color: #0f172a;
    }

    em {
      font-style: normal;
      font-size: 11px;
      color: #94a3b8;
    }

    &.total {
      border-top: 3px solid #3b82f6;
    }

    &.online {
      border-top: 3px solid #10b981;

      strong {
        color: #059669;
      }
    }

    &.pending {
      border-top: 3px solid #f59e0b;

      strong {
        color: #d97706;
      }
    }

    &.material {
      border-top: 3px solid #8b5cf6;

      strong {
        color: #7c3aed;
      }
    }
  }

  .list-panel {
    margin-top: 18px;
    padding: 20px 22px;
    border-radius: 18px;
    background: #fff;
    border: 1px solid #e5eaf2;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
  }

  .filter-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;

    .filter-total {
      margin-left: auto;
      font-size: 12px;
      color: #64748b;
    }
  }

  .template-table-wrap {
    overflow-x: auto;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
  }

  .template-table {
    min-width: 1220px;
    font-size: 13px;
  }

  .table-head,
  .table-row {
    display: grid;
    grid-template-columns:
      86px minmax(210px, 1.5fr) minmax(180px, 1.1fr) 110px 100px
      minmax(210px, 1.2fr) 330px;
    gap: 12px;
    align-items: center;
    padding: 12px 14px;
  }

  .table-head {
    background: #f8fafc;
    color: #64748b;
    font-size: 12px;
    font-weight: 700;
    border-bottom: 1px solid #e2e8f0;

    .actions-head {
      text-align: right;
      padding-right: 6px;
    }
  }

  .table-row {
    border-bottom: 1px solid #eef2f7;
    transition: background 0.15s ease;

    &:last-child {
      border-bottom: 0;
    }

    &:hover {
      background: #f8fbff;
    }
  }

  .cover-box {
    width: 70px;
    height: 94px;
    border-radius: 8px;
    overflow: hidden;
    background: #e2e8f0;
    border: 1px solid #e2e8f0;

    .preview-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      cursor: pointer;
    }
  }

  .cover-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #4f46e5;
    background: #eef2ff;
    font-weight: 700;
    font-size: 17px;
  }

  .info-cell {
    min-width: 0;

    h3 {
      margin: 0 0 4px;
      font-size: 15px;
      color: #0f172a;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .id-line {
    margin: 0;
    font-size: 11px;
    color: #94a3b8;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .time-line {
    margin: 4px 0 0;
    font-size: 11px;
    color: #64748b;
  }

  .tags-cell {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .meta-tag {
    padding: 2px 7px;
    border-radius: 6px;
    font-size: 11px;
    background: #f1f5f9;
    color: #475569;
    line-height: 1.5;

    &.industry {
      background: #eef2ff;
      color: #4338ca;
    }

    &.post {
      background: #ecfdf5;
      color: #047857;
    }
  }

  .status-cell,
  .mode-cell {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }

  .status-pill,
  .mode-pill,
  .job-pill {
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }

  .status-pill {
    &.online {
      background: #dcfce7;
      color: #15803d;
    }

    &.pending {
      background: #fef3c7;
      color: #b45309;
    }

    &.rejected {
      background: #fee2e2;
      color: #b91c1c;
    }
  }

  .seo-line {
    font-size: 11px;
    color: #94a3b8;
  }

  .mode-pill {
    background: #f1f5f9;
    color: #475569;

    &.new_materials {
      background: #f3e8ff;
      color: #7e22ce;
    }

    &.existing {
      background: #e0f2fe;
      color: #0369a1;
    }
  }

  .job-cell {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .job-line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .job-pill {
    &.done {
      background: #dcfce7;
      color: #15803d;
    }

    &.failed {
      background: #fee2e2;
      color: #b91c1c;
    }

    &.waiting {
      background: #dbeafe;
      color: #1d4ed8;
    }

    &.running {
      background: #fef3c7;
      color: #b45309;
    }
  }

  .job-stage {
    font-size: 11px;
    color: #64748b;
  }

  .job-pr {
    font-size: 12px;

    a {
      color: #1d4ed8;
    }
  }

  .job-error {
    font-size: 11px;
    color: #b91c1c;
    line-height: 1.45;
    word-break: break-word;
  }

  .actions-cell {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 6px;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }

  .muted {
    color: #94a3b8;
  }

  .empty-state {
    padding: 42px 12px;
    text-align: center;
    color: #94a3b8;
    font-size: 13px;
    background: #f8fafc;
    border-radius: 14px;
  }

  .mobile-cards {
    display: none;
    flex-direction: column;
    gap: 12px;
  }

  .mobile-card {
    padding: 14px;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .mobile-card-head {
    display: flex;
    gap: 12px;
  }

  .mobile-cover {
    flex: 0 0 62px;
    width: 62px;
    height: 82px;
    border-radius: 8px;
    overflow: hidden;
    background: #e2e8f0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  .mobile-title {
    flex: 1;
    min-width: 0;

    h3 {
      margin: 0 0 4px;
      font-size: 15px;
      color: #0f172a;
    }
  }

  .mobile-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
  }

  .mobile-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    span {
      padding: 2px 7px;
      border-radius: 6px;
      background: #eef2f7;
      color: #475569;
      font-size: 11px;
    }
  }

  .mobile-job {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 10px;
    border-radius: 10px;
    background: #eff6ff;
    font-size: 12px;

    a {
      color: #1d4ed8;
    }
  }

  .mobile-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }

  .job-summary {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    margin-bottom: 14px;
    font-size: 13px;
    color: #475569;
  }

  .job-warn-line {
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: #eff6ff;
    color: #1d4ed8;
    font-size: 13px;
    line-height: 1.7;

    a {
      color: #1d4ed8;
      font-weight: 700;
    }

    &.is-error {
      background: #fef2f2;
      color: #b91c1c;
    }
  }

  .job-success-line {
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: #ecfdf5;
    color: #047857;
    font-size: 13px;
  }

  .code-block {
    margin: 14px 0 0;
    padding: 12px 14px;
    max-height: 45vh;
    overflow: auto;
    border-radius: 10px;
    background: #0f172a;
    color: #cbd5e1;
    font-size: 12px;
    line-height: 1.65;
    white-space: pre-wrap;
    word-break: break-all;
  }

  .job-dialog-actions {
    margin-top: 14px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  @media (max-width: 1100px) {
    .stats-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .template-table-wrap {
      display: none;
    }

    .mobile-cards {
      display: flex;
    }
  }

  @media (max-width: 760px) {
    .page-hero {
      flex-direction: column;
      align-items: flex-start;
    }

    .stats-grid {
      grid-template-columns: 1fr 1fr;
    }

    .filter-bar {
      .filter-total {
        margin-left: 0;
        width: 100%;
      }
    }
  }
</style>
