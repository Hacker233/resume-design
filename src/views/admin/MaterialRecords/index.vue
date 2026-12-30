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

  const loadRecords = async () => {
    loading.value = true;
    try {
      const res = normalizeApiResponse(await getMaterialStudioRecordsAsync(100));
      if (res.status === 200 && Array.isArray(res.data)) {
        records.value = res.data;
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
    const poll = async () => {
      try {
        const res = normalizeApiResponse(await getStudioPublishJobAsync(data.jobId));
        const job = res?.data?.job;
        if (job && ['succeeded', 'failed'].includes(job.status)) {
          publishBusy.value = false;
          if (job.status === 'succeeded') {
            ElMessage.success(`${label}发布任务完成，已自动部署并注册`);
          } else {
            ElMessage.error(job.error || `${label}发布失败`);
          }
          loadRecords();
          if (detailVisible.value && detail.value?.recordId) {
            openDetail(detail.value.recordId);
          }
          return;
        }
      } catch (_) {
        // ignore polling error
      }
      setTimeout(poll, 5000);
    };
    ElMessage.success(
      data.executorMode === 'github'
        ? `已创建任务，云端执行器正在写入${label}并创建 PR...`
        : `已创建${label}发布任务`
    );
    poll();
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
      query: { recordMode: record.mode || 'single' }
    });
  };

  onMounted(() => {
    loadRecords();
    window.addEventListener('resize', updatePreviewScale);
  });
  onBeforeUnmount(() => {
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
