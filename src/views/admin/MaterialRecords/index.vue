<template>
  <div class="records-page">
    <header class="records-hero">
      <div>
        <span class="hero-badge">AI MATERIAL RECORDS</span>
        <h1>AI 物料生成记录</h1>
        <p>
          每次 AI 生成物料都会保存记录，可查看预览与代码、挑选发布到 PR、删除记录或前往物料工坊重新生成。
        </p>
      </div>
      <div class="hero-actions">
        <el-button @click="loadRecords" :loading="loading">刷新记录</el-button>
        <el-button type="primary" @click="goStudio">去 AI 物料工坊</el-button>
      </div>
    </header>

    <section class="records-card">
      <div class="filters">
        <el-input
          v-model="keyword"
          placeholder="搜索记录 ID / 类型 / 模型 / 标题"
          clearable
          style="width: 260px"
        />
        <el-radio-group v-model="statusFilter" class="studio-radio-group">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="ready">已生成</el-radio-button>
          <el-radio-button value="failed">失败</el-radio-button>
        </el-radio-group>
        <el-radio-group v-model="modeFilter" class="studio-radio-group">
          <el-radio-button value="all">全部模式</el-radio-button>
          <el-radio-button value="single">单类型</el-radio-button>
          <el-radio-button value="suite">整套物料</el-radio-button>
        </el-radio-group>
        <span class="filter-count">共 {{ filteredRecords.length }} 条</span>
      </div>

      <section v-if="trackedJob" class="publish-tracker">
        <div class="tracker-head">
          <div class="tracker-title">
            <strong>发布进度{{ trackedRecordTitle ? ` · ${trackedRecordTitle}` : '' }}</strong>
            <span class="status-tag" :class="trackerStatusClass(trackedJob.status)">
              {{ jobStatusLabel(trackedJob.status) }}
            </span>
          </div>
          <div class="tracker-actions">
            <el-button size="small" :loading="trackerRefreshing" @click="refreshTrackedJob">
              刷新进度
            </el-button>
            <el-button size="small" text @click="stopTracking('hide')">收起</el-button>
          </div>
        </div>
        <el-progress
          :percentage="Number(trackedJob.progress || 0)"
          :status="trackedJob.status === 'failed' ? 'exception' : trackedJob.status === 'succeeded' ? 'success' : undefined"
          :stroke-width="8"
        />
        <div class="tracker-meta">
          <span>阶段：{{ trackedJob.stage || '-' }}</span>
          <span v-if="trackedJob.jobId">任务：{{ trackedJob.jobId }}</span>
          <span v-if="trackedJob.prUrl">
            GitHub PR：
            <a :href="trackedJob.prUrl" target="_blank" rel="noopener">
              PR #{{ trackedJob.prNumber }} · 查看 PR
            </a>
          </span>
        </div>
        <p v-if="trackedJob.error" class="tracker-error">{{ trackedJob.error }}</p>
        <p v-else-if="trackedJob.status === 'waiting_merge'" class="tracker-hint">
          物料 PR 已创建，请到 GitHub 合并 PR；合并后 GitHub Actions 会自动构建部署前端并注册物料。
        </p>
        <p v-else-if="trackedJob.status === 'running'" class="tracker-hint is-running">
          {{ trackedJob.stage === 'deploying' || trackedJob.stage === 'merged_waiting_deploy' ? 'PR 已合并，GitHub Actions 正在自动构建部署前端...' : '云端执行器正在写入物料并创建 PR...' }}
        </p>
        <p v-else-if="trackedJob.status === 'succeeded'" class="tracker-hint is-success">
          {{ trackedJob.deployed ? '发布完成：物料已完成前端部署并注册到模板物料库。' : '发布任务已完成。' }}
        </p>
        <pre v-if="trackedJob.logsTail" class="tracker-logs">{{ trackedJob.logsTail }}</pre>
      </section>

      <div v-if="loading" class="empty-box">正在加载生成记录...</div>
      <div v-else-if="!filteredRecords.length" class="empty-box">暂无符合条件的物料生成记录</div>
      <div v-else class="records-grid">
        <article
          v-for="record in filteredRecords"
          :key="record.recordId"
          class="record-card"
        >
          <div class="record-top">
            <div class="record-badges">
              <span class="category-tag">
                {{ record.mode === 'suite' ? '整套物料' : record.categoryLabel || '物料' }}
              </span>
              <span class="status-tag" :class="record.status">
                {{
                  record.status === 'ready'
                    ? '已生成'
                    : record.status === 'failed'
                      ? '生成失败'
                      : '生成中'
                }}
              </span>
              <span v-if="record.publishedMaterialIds?.length" class="published-tag">
                已提交发布 {{ record.publishedMaterialIds.length }}
              </span>
            </div>
            <span class="record-time">{{ formatTime(record.updateDate || record.createDate) }}</span>
          </div>
          <h3>{{ recordTitle(record) }}</h3>
          <p class="record-id">{{ record.recordId }}</p>
          <div class="record-stats">
            <span>物料 {{ record.materialCount }} 个</span>
            <span>模型 {{ record.modelUsed || record.params?.requestedModel || '-' }}</span>
            <span v-if="record.params?.style">风格 {{ record.params.style }}</span>
            <span v-if="record.params?.industry">行业 {{ record.params.industry }}</span>
            <span v-if="record.params?.role">职位 {{ record.params.role }}</span>
          </div>
          <div v-if="record.publishJob" class="record-publish-line">
            <span class="status-tag" :class="trackerStatusClass(record.publishJob.status)">
              发布：{{ jobStatusLabel(record.publishJob.status) }}
            </span>
            <span class="publish-progress-text">{{ record.publishJob.progress || 0 }}%</span>
            <span class="publish-stage-text">{{ record.publishJob.stage || '-' }}</span>
            <a
              v-if="record.publishJob.prUrl"
              :href="record.publishJob.prUrl"
              target="_blank"
              rel="noopener"
              @click.stop
            >
              PR #{{ record.publishJob.prNumber }}
            </a>
            <el-button link type="primary" size="small" @click.stop="trackRecordJob(record)">
              查看发布进度
            </el-button>
          </div>
          <p v-if="record.warnings?.length" class="record-warn">
            {{ record.warnings[0] }}
          </p>
          <div class="record-actions">
            <el-button size="small" type="primary" plain @click="openDetail(record.recordId)">
              查看 / 发布
            </el-button>
            <el-button size="small" :disabled="publishBusy || !record.materialCount" @click="publishAll(record)">
              发布全部
            </el-button>
            <el-button size="small" @click="goStudioWithRecord(record)">
              重新生成
            </el-button>
            <el-button size="small" type="danger" plain :loading="deletingId === record.recordId" @click="removeRecord(record.recordId)">
              删除
            </el-button>
          </div>
        </article>
      </div>
    </section>

    <el-dialog
      v-model="detailVisible"
      :title="`物料记录详情${detail ? ' · ' + (detail.mode === 'suite' ? '整套物料' : detail.categoryLabel) : ''}`"
      width="90%"
      top="4vh"
    >
      <div v-if="detailLoading" class="empty-box">正在加载记录详情...</div>
      <template v-else-if="detail">
        <div class="detail-head">
          <div class="detail-meta">
            <span>记录 ID：{{ detail.recordId }}</span>
            <span>模型：{{ detail.modelUsed || '-' }}</span>
            <span>物料：{{ detail.materials?.length || 0 }} 个</span>
            <span>生成时间：{{ formatTime(detail.createDate) }}</span>
            <span v-if="detail.lastPublishJobId">最近发布任务：{{ detail.lastPublishJobId }}</span>
          </div>
          <div class="detail-actions">
            <el-button
              size="small"
              v-if="detail.publishJob"
              @click="trackRecordJob(detail)"
            >
              查看发布进度
            </el-button>
            <el-button
              size="small"
              type="primary"
              :disabled="publishBusy || !detail.materials?.length"
              @click="publishRecord(detail.recordId)"
            >
              发布记录中全部物料
            </el-button>
            <el-button size="small" @click="goStudioWithRecord(detail)">
              去物料工坊重新生成
            </el-button>
            <el-button size="small" type="danger" plain :loading="deletingId === detail.recordId" @click="removeRecord(detail.recordId)">
              删除记录
            </el-button>
          </div>
        </div>
        <p v-if="detail.params && Object.keys(detail.params).length" class="detail-params">
          配置：{{ formatParams(detail.params) }}
        </p>
        <p v-if="detail.warnings?.length" class="record-warn">
          生成提示：{{ detail.warnings.join('；') }}
        </p>
        <p v-if="detail.error" class="record-error">{{ detail.error }}</p>
        <div v-if="!detail.materials?.length" class="empty-box">该记录没有可用物料</div>
        <div v-else class="material-grid">
          <article v-for="item in detail.materials" :key="item.id" class="material-card">
            <div class="material-preview" @click="openPreview(item)">
              <div class="preview-a4-card">
                <iframe :srcdoc="cleanPreviewSrcdoc(item.previewHtml)" sandbox="" title="物料 A4 预览"></iframe>
              </div>
              <span class="preview-zoom">A4 打印页 · 点击放大</span>
            </div>
            <div class="material-body">
              <div class="material-head">
                <span class="category-tag">{{ item.categoryLabel || categoryLabel(item.category) }}</span>
                <span v-if="detail.publishedMaterialIds?.includes(item.id)" class="published-tag">已提交发布</span>
                <span class="color-dot" :style="{ backgroundColor: item.themeColor }"></span>
                <code>{{ item.themeColor }}</code>
              </div>
              <h4>{{ item.title }}</h4>
              <p>{{ item.description }}</p>
              <div class="keyword-row">
                <span v-for="kw in item.keywords" :key="kw">{{ kw }}</span>
              </div>
              <div class="material-actions">
                <el-button size="small" @click="openCode(item)">查看代码</el-button>
                <el-button
                  size="small"
                  type="primary"
                  :disabled="publishBusy"
                  @click="publishRecord(detail.recordId, [item.id])"
                >
                  发布该物料
                </el-button>
              </div>
            </div>
          </article>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" :title="`A4 打印预览 · ${previewItem?.title || ''}`" width="86%" top="4vh">
      <div class="preview-stage">
        <div class="preview-a4-paper" :style="previewPaperStyle">
          <iframe
            :srcdoc="cleanPreviewSrcdoc(previewItem?.previewHtml || '')"
            :style="previewIframeStyle"
            sandbox=""
            title="物料 A4 打印预览"
          ></iframe>
        </div>
      </div>
      <p class="preview-tip">当前预览由真实 Vue 物料组件与示例简历数据按 A4 页面渲染。</p>
    </el-dialog>

    <el-dialog v-model="codeVisible" :title="`物料代码 · ${codeItem?.title || ''}`" width="80%" top="5vh">
      <el-tabs v-model="codeTab">
        <el-tab-pane label="Vue 组件" name="vue">
          <pre class="code-block">{{ codeItem?.vue || '' }}</pre>
        </el-tab-pane>
        <el-tab-pane label="customCss" name="css">
          <pre class="code-block">{{ JSON.stringify(codeItem?.customCss || [], null, 2) }}</pre>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage, ElMessageBox } from 'element-plus';
  import {
    getMaterialStudioRecordsAsync,
    getMaterialStudioRecordAsync,
    deleteMaterialStudioRecordAsync,
    publishMaterialStudioRecordAsync,
    getStudioPublishJobAsync
  } from '@/http/api/createTemplate';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const router = useRouter();
  const loading = ref(false);
  const records = ref<any[]>([]);
  const keyword = ref('');
  const statusFilter = ref('all');
  const modeFilter = ref('all');

  const detailVisible = ref(false);
  const detailLoading = ref(false);
  const detail = ref<any>(null);
  const deletingId = ref('');
  const publishBusy = ref(false);

  const trackedJob = ref<any>(null);
  const trackedRecordId = ref('');
  const trackedRecordTitle = ref('');
  const trackerRefreshing = ref(false);
  let trackingTimer: ReturnType<typeof setTimeout> | null = null;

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
  const trackerStatusClass = (status: string) => {
    if (status === 'succeeded') return 'ready';
    if (status === 'failed') return 'failed';
    if (status === 'waiting_merge') return 'waiting';
    if (status === 'running' || status === 'pending') return 'running';
    return '';
  };
  const isActiveJob = (status: string) =>
    ['pending', 'running', 'waiting_merge'].includes(String(status || ''));
  const mapJobSummary = (job: any, fallbackId = '') => {
    const result = job?.result || {};
    return {
      jobId: job?.jobId || job?.job_id || fallbackId || '',
      status: job?.status || 'pending',
      stage: job?.stage || '',
      progress: Number(job?.progress) || 0,
      error: job?.error || '',
      logsTail: String(job?.logs || '').slice(-4000),
      prUrl: result?.git?.prUrl || job?.prUrl || '',
      prNumber: Number(result?.git?.prNumber || job?.prNumber) || 0,
      branch: result?.git?.branch || job?.branch || '',
      commitShort: result?.git?.commitShort || job?.commitShort || '',
      deployed: Boolean(result?.deployed ?? job?.deployed),
      prPendingMerge: Boolean(result?.prPendingMerge ?? job?.prPendingMerge),
      finishedAt: job?.finishedAt || job?.finished_at || null
    };
  };

  const previewVisible = ref(false);
  const previewItem = ref<any>(null);
  const previewScale = ref(0.72);
  const previewPaperStyle = computed(() => ({
    width: `${Math.round(794 * previewScale.value)}px`,
    height: `${Math.round(1123 * previewScale.value)}px`
  }));
  const previewIframeStyle = computed(() => ({
    transform: `scale(${previewScale.value})`
  }));

  const codeVisible = ref(false);
  const codeItem = ref<any>(null);
  const codeTab = ref('vue');

  const filteredRecords = computed(() => {
    const kw = keyword.value.trim().toLowerCase();
    return records.value.filter((record) => {
      if (statusFilter.value !== 'all' && record.status !== statusFilter.value) return false;
      if (modeFilter.value !== 'all' && record.mode !== modeFilter.value) return false;
      if (!kw) return true;
      return `${record.recordId} ${record.categoryLabel} ${record.modelUsed} ${record.params?.style || ''} ${record.params?.industry || ''} ${record.params?.role || ''}`
        .toLowerCase()
        .includes(kw);
    });
  });

  const formatTime = (value: any) => {
    if (!value) return '-';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const recordTitle = (record: any) => {
    if (record.mode === 'suite') {
      return record.params?.suiteName ? `整套物料 · ${record.params.suiteName}` : '整套 AI 物料方案';
    }
    return record.categoryLabel || 'AI 物料方案';
  };
  const categoryLabel = (id: string) => {
    const map: Record<string, string> = {
      resume_title: '简历标题',
      base_info: '基本信息',
      job_intention: '求职意向',
      edu_background: '教育背景',
      skill_specialties: '技能特长',
      campus_experience: '校园经历',
      internship_experience: '实习经历',
      work_experience: '工作经历',
      project_experience: '项目经历',
      awards: '荣誉奖项',
      hobbies: '兴趣爱好',
      self_evaluation: '自我评价',
      works_display: '作品展示',
      image: '图片模块'
    };
    return map[id] || id;
  };
  const formatParams = (params: any) => {
    const list = [];
    if (params.style) list.push(`风格：${params.style}`);
    if (params.industry) list.push(`行业：${params.industry}`);
    if (params.role) list.push(`职位：${params.role}`);
    if (params.creativity) list.push(`创意强度：${params.creativity}/5`);
    if (params.prompt) list.push(`创意要求：${params.prompt}`);
    if (params.suiteName) list.push(`统一设计系统：${params.suiteName}`);
    return list.join(' · ') || '-';
  };

  const cleanPreviewSrcdoc = (rawHtml: string) => {
    let html = String(rawHtml || '').replace(/>\s*(?:&quot;|["'])\s*>\s*/g, '>');
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
      const strayNodes: Text[] = [];
      let node = walker.nextNode();
      while (node) {
        const text = String(node.nodeValue || '');
        const cleaned = text.replace(/^\s*(?:&quot;|["'])\s*>\s*/, '');
        if (cleaned !== text) {
          if (cleaned.trim()) node.nodeValue = cleaned;
          else strayNodes.push(node as Text);
        }
        node = walker.nextNode();
      }
      strayNodes.forEach((item) => item.parentNode?.removeChild(item));
      return `<!doctype html>${doc.documentElement.outerHTML}`;
    } catch (_) {
      return html;
    }
  };

  const updatePreviewScale = () => {
    if (typeof window === 'undefined') return;
    const maxW = Math.min(window.innerWidth * 0.82, 1000) - 48;
    const maxH = window.innerHeight * 0.6;
    previewScale.value = Math.max(0.35, Math.min(1, maxW / 794, maxH / 1123));
  };
  const openPreview = (item: any) => {
    updatePreviewScale();
    previewItem.value = item;
    previewVisible.value = true;
  };
  const openCode = (item: any) => {
    codeItem.value = item;
    codeTab.value = 'vue';
    codeVisible.value = true;
  };

  const stopTrackingTimer = () => {
    if (trackingTimer) {
      clearTimeout(trackingTimer);
      trackingTimer = null;
    }
  };

  const refreshTrackedJob = async (notify = false) => {
    const jobId = trackedJob.value?.jobId;
    if (!jobId) return;
    if (notify) trackerRefreshing.value = true;
    try {
      const res = normalizeApiResponse(await getStudioPublishJobAsync(jobId));
      const job = res?.data?.job;
      if (!job) return;
      const prevStatus = trackedJob.value?.status;
      const next = mapJobSummary(job, jobId);
      trackedJob.value = {
        ...next,
        _notified: ['succeeded', 'failed'].includes(String(prevStatus || ''))
      };
      if (isActiveJob(next.status)) {
        publishBusy.value = true;
      } else {
        publishBusy.value = false;
      }
      if (
        prevStatus !== next.status &&
        ['succeeded', 'failed'].includes(next.status)
      ) {
        if (next.status === 'succeeded') {
          ElMessage.success(
            next.deployed
              ? '发布完成：前端已部署，物料已注册到模板物料库'
              : '发布任务已完成'
          );
        } else {
          ElMessage.error(next.error || '物料发布失败');
        }
        await loadRecords();
        if (detailVisible.value && detail.value?.recordId) {
          await openDetail(detail.value.recordId);
        }
      }
    } catch (error: any) {
      if (notify) ElMessage.error(error?.message || '刷新发布进度失败');
    } finally {
      if (notify) trackerRefreshing.value = false;
    }
  };

  const startTrackingPolling = () => {
    stopTrackingTimer();
    const tick = async () => {
      if (!trackedJob.value || !isActiveJob(trackedJob.value.status)) return;
      await refreshTrackedJob(false);
      if (trackedJob.value && isActiveJob(trackedJob.value.status)) {
        trackingTimer = setTimeout(tick, 4000);
      }
    };
    trackingTimer = setTimeout(tick, 1200);
  };

  const trackRecordJob = (record: any) => {
    if (!record?.publishJob) {
      ElMessage.info('该记录暂无发布任务');
      return;
    }
    trackedRecordId.value = record.recordId;
    trackedRecordTitle.value = recordTitle(record);
    trackedJob.value = {
      ...record.publishJob,
      _notified: ['succeeded', 'failed'].includes(
        String(record.publishJob.status || '')
      )
    };
    publishBusy.value = isActiveJob(record.publishJob.status);
    if (isActiveJob(record.publishJob.status)) startTrackingPolling();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stopTracking = (mode: 'hide' | 'stop' = 'stop') => {
    stopTrackingTimer();
    if (mode === 'hide') trackedJob.value = null;
  };

  const loadRecords = async () => {
    loading.value = true;
    try {
      const res = normalizeApiResponse(await getMaterialStudioRecordsAsync(100));
      if (res.status === 200 && Array.isArray(res.data)) {
        records.value = res.data;
        if (!trackedJob.value) {
          const latestWithJob = res.data.find((item: any) => item.publishJob);
          if (latestWithJob) {
            trackedRecordId.value = latestWithJob.recordId;
            trackedRecordTitle.value = recordTitle(latestWithJob);
            trackedJob.value = {
              ...latestWithJob.publishJob,
              _notified: ['succeeded', 'failed'].includes(
                String(latestWithJob.publishJob.status || '')
              )
            };
            publishBusy.value = isActiveJob(latestWithJob.publishJob.status);
            if (isActiveJob(latestWithJob.publishJob.status)) {
              startTrackingPolling();
            }
          }
        } else if (trackedRecordId.value) {
          const matched = res.data.find(
            (item: any) => item.recordId === trackedRecordId.value
          );
          if (matched?.publishJob && isActiveJob(trackedJob.value.status)) {
            trackedJob.value = {
              ...matched.publishJob,
              _notified: trackedJob.value._notified
            };
            publishBusy.value = isActiveJob(matched.publishJob.status);
          }
        }
      } else {
        ElMessage.error(res.message || '加载物料生成记录失败');
      }
    } catch (error: any) {
      ElMessage.error(error?.message || '加载物料生成记录失败');
    } finally {
      loading.value = false;
    }
  };

  const openDetail = async (recordId: string) => {
    detailVisible.value = true;
    detailLoading.value = true;
    detail.value = null;
    try {
      const res = normalizeApiResponse(await getMaterialStudioRecordAsync(recordId));
      if (res.status !== 200 || !res.data) {
        throw new Error(res.message || '加载记录详情失败');
      }
      detail.value = res.data;
    } catch (error: any) {
      detailVisible.value = false;
      ElMessage.error(error?.message || '加载记录详情失败');
    } finally {
      detailLoading.value = false;
    }
  };

  const applyPublishJob = (data: any, label = '物料') => {
    if (!data?.jobId) throw new Error('创建发布任务失败');
    publishBusy.value = true;
    const recordId = data.recordId || detail.value?.recordId || '';
    trackedRecordId.value = recordId;
    const matchedRecord = records.value.find((item: any) => item.recordId === recordId);
    if (matchedRecord) {
      trackedRecordTitle.value = recordTitle(matchedRecord);
    } else if (detail.value) {
      trackedRecordTitle.value = recordTitle(detail.value);
    }
    trackedJob.value = {
      ...mapJobSummary(data.job || {}, data.jobId),
      _notified: false
    };
    ElMessage.success(
      data.executorMode === 'github'
        ? `已创建任务，云端执行器正在写入${label}并创建 PR...`
        : `已创建${label}发布任务`
    );
    startTrackingPolling();
    if (recordId) {
      setTimeout(() => {
        if (detailVisible.value && detail.value?.recordId === recordId) {
          openDetail(recordId);
        }
      }, 1200);
    }
    loadRecords();
  };

  const publishRecord = async (recordId: string, materialIds?: string[]) => {
    if (publishBusy.value) {
      ElMessage.warning('当前有发布任务正在进行，请稍后');
      return;
    }
    try {
      const res = normalizeApiResponse(
        await publishMaterialStudioRecordAsync({
          recordId,
          ...(materialIds?.length ? { materialIds } : {})
        })
      );
      if (res.status !== 200) {
        throw new Error(res.message || '发布物料失败');
      }
      detailVisible.value = false;
      applyPublishJob(res.data, materialIds?.length === 1 ? '该物料' : '记录中的物料');
    } catch (error: any) {
      ElMessage.error(error?.message || '发布物料失败');
    }
  };

  const publishAll = async (record: any) => {
    if (!record?.materialCount) return;
    await publishRecord(record.recordId);
  };

  const removeRecord = async (recordId: string) => {
    try {
      await ElMessageBox.confirm(
        '确认删除该 AI 物料生成记录？删除后记录内的预览与代码方案不可恢复，已发布的物料代码不受影响。',
        '删除生成记录',
        { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' }
      );
    } catch (_) {
      return;
    }
    deletingId.value = recordId;
    try {
      const res = normalizeApiResponse(await deleteMaterialStudioRecordAsync(recordId));
      if (res.status !== 200) throw new Error(res.message || '删除失败');
      ElMessage.success('记录已删除');
      if (detail.value?.recordId === recordId) detailVisible.value = false;
      await loadRecords();
    } catch (error: any) {
      ElMessage.error(error?.message || '删除记录失败');
    } finally {
      deletingId.value = '';
    }
  };

  const goStudio = () => router.push({ path: '/admin/materialStudio' });
  const goStudioWithRecord = (record: any) => {
    detailVisible.value = false;
    router.push({
      path: '/admin/materialStudio',
      query: { retryRecord: record.recordId }
    });
  };

  onMounted(() => {
    loadRecords();
    window.addEventListener('resize', updatePreviewScale);
  });
  onBeforeUnmount(() => {
    stopTrackingTimer();
    window.removeEventListener('resize', updatePreviewScale);
  });
</script>

<style scoped lang="scss">
  .records-page {
    min-height: 100vh;
    padding: 28px clamp(16px, 3vw, 40px) 60px;
    background: linear-gradient(180deg, #f5f7fb 0%, #eef2f7 100%);
    box-sizing: border-box;
  }

  .records-hero {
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
      margin: 10px 0 8px;
      font-size: 28px;
    }

    p {
      margin: 0;
      max-width: 720px;
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.82);
      font-size: 13px;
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
    gap: 10px;
    flex-shrink: 0;
  }

  .records-card {
    margin-top: 20px;
    padding: 20px 22px;
    border-radius: 18px;
    background: #fff;
    border: 1px solid #e5eaf2;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 18px;
  }

  .filter-count {
    margin-left: auto;
    font-size: 12px;
    color: #64748b;
  }

  .studio-radio-group {
    display: inline-flex;
    flex-wrap: nowrap;

    :deep(.el-radio-button) {
      flex: 0 0 auto;
    }

    :deep(.el-radio-button__inner) {
      padding: 8px 14px;
      white-space: nowrap;
    }
  }

  .records-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
  }

  .record-card {
    padding: 16px 18px;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 8px;

    h3 {
      margin: 0;
      font-size: 16px;
      color: #0f172a;
    }
  }

  .record-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .record-badges {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .category-tag {
    padding: 2px 8px;
    border-radius: 999px;
    background: #eef2ff;
    color: #4338ca;
    font-size: 11px;
    font-weight: 600;
  }

  .status-tag {
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    background: #e2e8f0;
    color: #475569;

    &.ready {
      background: #dcfce7;
      color: #15803d;
    }

    &.failed {
      background: #fee2e2;
      color: #b91c1c;
    }
  }

  .published-tag {
    padding: 2px 8px;
    border-radius: 999px;
    background: #dbeafe;
    color: #1d4ed8;
    font-size: 11px;
    font-weight: 600;
  }

  .record-time {
    font-size: 11px;
    color: #94a3b8;
  }

  .record-id {
    margin: 0;
    font-size: 11px;
    color: #94a3b8;
    word-break: break-all;
  }

  .record-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
    font-size: 12px;
    color: #475569;
  }

  .record-warn {
    margin: 0;
    padding: 8px 10px;
    border-radius: 8px;
    background: #fff7ed;
    color: #b45309;
    font-size: 12px;
    line-height: 1.5;
    word-break: break-word;
  }

  .record-publish-line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 8px;
    padding: 8px 10px;
    border-radius: 8px;
    background: #eff6ff;
    font-size: 12px;
    color: #1d4ed8;

    a {
      color: #1d4ed8;
      font-weight: 600;
    }
  }

  .publish-progress-text {
    font-weight: 700;
  }

  .publish-stage-text {
    color: #475569;
    font-size: 11px;
  }

  .status-tag.waiting {
    background: #dbeafe;
    color: #1d4ed8;
  }

  .status-tag.running {
    background: #fef3c7;
    color: #b45309;
  }

  .publish-tracker {
    margin-bottom: 18px;
    padding: 16px 18px;
    border-radius: 14px;
    border: 1px solid #bfdbfe;
    background: linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .tracker-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  }

  .tracker-title {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;

    strong {
      font-size: 14px;
      color: #0f172a;
    }
  }

  .tracker-actions {
    display: flex;
    gap: 6px;
  }

  .tracker-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    font-size: 12px;
    color: #475569;

    a {
      color: #1d4ed8;
      font-weight: 600;
    }
  }

  .tracker-error {
    margin: 0;
    padding: 8px 10px;
    border-radius: 8px;
    background: #fef2f2;
    color: #b91c1c;
    font-size: 12px;
    line-height: 1.5;
  }

  .tracker-hint {
    margin: 0;
    padding: 8px 10px;
    border-radius: 8px;
    background: #dbeafe;
    color: #1d4ed8;
    font-size: 12px;
    line-height: 1.6;

    &.is-running {
      background: #fef3c7;
      color: #b45309;
    }

    &.is-success {
      background: #dcfce7;
      color: #15803d;
    }
  }

  .tracker-logs {
    margin: 0;
    max-height: 180px;
    overflow: auto;
    padding: 10px 12px;
    border-radius: 8px;
    background: #0f172a;
    color: #cbd5e1;
    font-size: 11px;
    line-height: 1.65;
    white-space: pre-wrap;
    word-break: break-all;
  }

  .record-error {
    margin: 0 0 10px;
    color: #dc2626;
    font-size: 12px;
  }

  .record-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 4px;
  }

  .empty-box {
    padding: 34px 12px;
    text-align: center;
    color: #94a3b8;
    font-size: 13px;
    background: #f8fafc;
    border-radius: 12px;
  }

  .detail-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 10px;
  }

  .detail-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    font-size: 12px;
    color: #475569;
  }

  .detail-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .detail-params {
    margin: 0 0 10px;
    font-size: 12px;
    color: #64748b;
    line-height: 1.6;
  }

  .material-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
    max-height: 66vh;
    overflow: auto;
    padding-right: 4px;
  }

  .material-card {
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    overflow: hidden;
    background: #fff;
    display: flex;
    flex-direction: column;
  }

  .material-preview {
    position: relative;
    height: 424px;
    padding: 14px 0;
    background: #e2e8f0;
    cursor: zoom-in;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .preview-a4-card {
    width: 280px;
    height: 396px;
    overflow: hidden;
    border-radius: 4px;
    background: #fff;
    box-shadow: 0 8px 22px rgba(15, 23, 42, 0.18);

    iframe {
      width: 794px;
      height: 1123px;
      border: 0;
      display: block;
      transform: scale(0.3526448);
      transform-origin: top left;
      pointer-events: none;
    }
  }

  .preview-zoom {
    position: absolute;
    right: 10px;
    bottom: 10px;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.72);
    color: #fff;
    font-size: 11px;
    opacity: 0;
  }

  .material-preview:hover .preview-zoom {
    opacity: 1;
  }

  .material-body {
    padding: 14px 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    h4 {
      margin: 0;
      font-size: 15px;
      color: #0f172a;
    }

    p {
      margin: 0;
      font-size: 12px;
      color: #64748b;
      line-height: 1.6;
      min-height: 38px;
    }
  }

  .material-head {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12px;
    color: #64748b;
  }

  .color-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 1px solid rgba(15, 23, 42, 0.12);
  }

  .keyword-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    span {
      padding: 2px 8px;
      border-radius: 6px;
      background: #f1f5f9;
      color: #475569;
      font-size: 11px;
    }
  }

  .material-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .preview-stage {
    padding: 20px;
    border-radius: 14px;
    background: #e2e8f0;
    display: flex;
    justify-content: center;
    overflow: auto;
    max-height: 68vh;
  }

  .preview-a4-paper {
    flex: 0 0 auto;
    background: #fff;
    overflow: hidden;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.22);

    iframe {
      width: 794px;
      height: 1123px;
      border: 0;
      display: block;
      background: #fff;
      transform-origin: top left;
    }
  }

  .preview-tip {
    margin: 10px 0 0;
    font-size: 12px;
    color: #64748b;
  }

  .code-block {
    margin: 0;
    padding: 14px;
    max-height: 62vh;
    overflow: auto;
    border-radius: 12px;
    background: #0f172a;
    color: #e2e8f0;
    font-size: 12px;
    line-height: 1.65;
    white-space: pre-wrap;
    word-break: break-all;
  }

  @media (max-width: 760px) {
    .records-hero {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
