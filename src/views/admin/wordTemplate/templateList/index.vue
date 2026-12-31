<template>
  <div class="word-admin-page">
    <header class="page-hero">
      <div>
        <span class="hero-eyebrow">WORD TEMPLATE ADMIN</span>
        <h1>Word 简历模板管理</h1>
        <p>
          上传 Word 模板后由 AI 自动解析模板名称、简介、标签与分类，自动将示例姓名/电话/邮箱等关键信息替换为猫步简历示例信息，生成 A4 渲染预览并自动上架。
        </p>
      </div>
      <div class="hero-actions">
        <el-button :loading="loading" @click="loadList">刷新</el-button>
        <el-button :loading="backfilling" @click="backfillHtml">补齐历史渲染</el-button>
        <el-button @click="goCategory">分类管理</el-button>
        <el-button type="primary" size="large" @click="openUploadDialog">
          上传 Word 模板（AI 解析上架）
        </el-button>
      </div>
    </header>

    <section class="stats-grid">
      <div class="stat-card total">
        <span class="stat-label">全部模板</span>
        <strong>{{ stats.all }}</strong>
        <em>Word 模板总量</em>
      </div>
      <div class="stat-card online">
        <span class="stat-label">已上架</span>
        <strong>{{ stats.online }}</strong>
        <em>前台可见</em>
      </div>
      <div class="stat-card offline">
        <span class="stat-label">已下架</span>
        <strong>{{ stats.offline }}</strong>
        <em>前台不可见</em>
      </div>
      <div class="stat-card html">
        <span class="stat-label">已渲染文档</span>
        <strong>{{ stats.withHtml }}</strong>
        <em>支持网页直出与 SEO</em>
      </div>
    </section>

    <section class="list-panel">
      <div class="filter-bar">
        <el-input
          v-model="filters.keyword"
          placeholder="搜索模板名称 / 简介 / 标签 / 文档内容"
          clearable
          style="width: 300px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        />
        <el-select v-model="filters.category" style="width: 180px" clearable placeholder="全部分类" @change="handleSearch">
          <el-option v-for="item in categoryList" :key="item._id" :label="item.name" :value="item._id" />
        </el-select>
        <el-radio-group v-model="filters.status" class="studio-radio-group" @change="handleSearch">
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="1">已上架</el-radio-button>
          <el-radio-button value="0">已下架</el-radio-button>
        </el-radio-group>
        <el-button type="primary" plain @click="handleSearch">查询</el-button>
        <el-button @click="resetFilters">重置</el-button>
        <span class="filter-total">当前筛选 {{ total }} 条</span>
      </div>

      <div v-if="loading" class="empty-state">正在加载 Word 模板...</div>
      <template v-else>
        <div v-if="tableData.length" class="word-grid">
          <article v-for="item in tableData" :key="item._id" class="word-card">
            <div class="card-cover" @click="openPreview(item)">
              <img v-if="getCover(item)" :src="getCover(item)" :alt="item.name" loading="lazy" />
              <div v-else class="cover-placeholder">
                <span>DOCX</span>
              </div>
              <span class="html-badge" :class="{ ok: item.hasHtml }">
                {{ item.hasHtml ? '已渲染 HTML' : '暂无渲染' }}
              </span>
            </div>
            <div class="card-body">
              <div class="card-badges">
                <span class="status-pill" :class="Number(item.PASS_AUDIT) === 1 ? 'online' : 'offline'">
                  {{ Number(item.PASS_AUDIT) === 1 ? '已上架' : '已下架' }}
                </span>
                <span v-if="item.aiMeta?.aiUsed" class="ai-badge">AI 解析</span>
              </div>
              <h3 :title="item.name">{{ item.name || '未命名模板' }}</h3>
              <p class="profile" :title="item.profile">{{ item.profile || '暂无简介' }}</p>
              <div class="tag-row">
                <span v-for="cat in getCategoryLabels(item)" :key="cat" class="tag is-cat">{{ cat }}</span>
                <span v-for="tag in (item.tags || []).slice(0, 4)" :key="tag" class="tag"># {{ tag }}</span>
              </div>
              <div class="meta-row">
                <span>浏览 {{ item.views || 0 }}</span>
                <span>下载 {{ item.downloads || 0 }}</span>
                <span>{{ formatTime(item.updateDate || item.createDate) }}</span>
              </div>
            </div>
            <div class="card-actions">
              <el-button size="small" type="primary" plain @click="openPreview(item)">预览文档</el-button>
              <el-button
                size="small"
                :type="Number(item.PASS_AUDIT) === 1 ? 'warning' : 'success'"
                plain
                :loading="togglingId === item._id"
                @click="toggleOnline(item)"
              >
                {{ Number(item.PASS_AUDIT) === 1 ? '下架' : '上架' }}
              </el-button>
              <el-button size="small" @click="openEdit(item)">编辑</el-button>
              <el-button size="small" @click="downloadWord(item)">下载文件</el-button>
              <el-button size="small" type="danger" plain @click="removeTemplate(item)">删除</el-button>
            </div>
          </article>
        </div>
        <div v-else class="empty-state">暂无符合条件的 Word 模板</div>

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

    <!-- AI 上传解析并自动上架 -->
    <el-dialog
      v-model="uploadDialogVisible"
      title="上传 Word 模板 · AI 自动解析并上架"
      width="760px"
      :close-on-click-modal="!uploading"
      :show-close="!uploading"
      append-to-body
    >
      <div class="upload-flow">
        <el-upload
          drag
          accept=".docx"
          :auto-upload="false"
          :limit="1"
          :disabled="uploading"
          :file-list="uploadFileList"
          :on-change="onUploadFileChange"
          :on-remove="onUploadFileRemove"
          :on-exceed="onUploadExceed"
          class="word-uploader"
        >
          <div class="upload-inner">
            <div class="upload-icon">DOCX</div>
            <div class="upload-title">将 Word 简历模板拖到此处，或点击选择文件</div>
            <div class="upload-tip">
              仅支持 .docx（20MB 以内）；上传后自动解析并替换示例姓名/电话/邮箱等信息，自动生成预览并上架
            </div>
          </div>
        </el-upload>

        <div class="flow-steps">
          <div class="flow-step" :class="stepClass('parse')">
            <span>1</span>
            <div>
              <strong>AI 解析模板信息</strong>
              <p>提取模板名称、简介、标签、分类与示例个人信息</p>
            </div>
          </div>
          <div class="flow-step" :class="stepClass('modify')">
            <span>2</span>
            <div>
              <strong>替换关键信息</strong>
              <p>将示例姓名改为「猫步简历」，电话邮箱等替换为统一示例</p>
            </div>
          </div>
          <div class="flow-step" :class="stepClass('preview')">
            <span>3</span>
            <div>
              <strong>渲染文档与封面</strong>
              <p>生成网页直出 HTML 与 A4 预览封面</p>
            </div>
          </div>
          <div class="flow-step" :class="stepClass('publish')">
            <span>4</span>
            <div>
              <strong>自动上架</strong>
              <p>上传修改后的 Word 文件与封面并发布到模板库</p>
            </div>
          </div>
        </div>

        <div v-if="uploading || uploadError" class="upload-status">
          <el-progress
            v-if="uploading"
            :percentage="uploadPercent"
            :stroke-width="8"
            striped
            striped-flow
          />
          <p v-if="uploadStatusText" class="status-text">{{ uploadStatusText }}</p>
          <p v-if="uploadError" class="status-error">{{ uploadError }}</p>
        </div>

        <div v-if="uploadResult" class="upload-result">
          <div class="result-preview">
            <div class="result-a4" v-html="uploadResult.htmlContent"></div>
          </div>
          <div class="result-info">
            <h4>{{ uploadResult.analysis.name }}</h4>
            <p>{{ uploadResult.analysis.profile }}</p>
            <div class="result-tags">
              <span v-for="tag in uploadResult.analysis.tags" :key="tag">{{ tag }}</span>
            </div>
            <p class="result-replace" v-if="uploadResult.replacements?.length">
              已替换：{{ uploadResult.replacements.map((r: any) => `${r[0]} → ${r[1]}`).join('；') }}
            </p>
            <div class="result-links">
              <el-link type="success">模板已自动上架</el-link>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button :disabled="uploading" @click="uploadDialogVisible = false">关闭</el-button>
          <el-button
            type="primary"
            :loading="uploading"
            :disabled="!uploadRawFile || uploading"
            @click="startAiUploadFlow"
          >
            {{ uploading ? 'AI 解析并上架中...' : '开始 AI 解析并自动上架' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 文档渲染预览 -->
    <el-dialog v-model="previewVisible" :title="`文档渲染预览 · ${previewItem?.name || ''}`" width="86%" top="4vh">
      <div v-if="previewItem" class="preview-dialog-body">
        <div v-if="previewUrls(previewItem).length" class="word-real-preview-list">
          <el-image
            v-for="(url, idx) in previewUrls(previewItem)"
            :key="`${previewItem._id}-${idx}`"
            class="real-preview-img"
            :src="url"
            :preview-src-list="previewUrls(previewItem)"
            :initial-index="idx"
            fit="contain"
            :preview-teleported="true"
          />
        </div>
        <div v-else-if="previewItem.htmlContent" class="word-a4-preview" v-html="previewItem.htmlContent"></div>
        <div v-else class="preview-fallback">
          <p>该模板暂未生成预览内容，可点击「编辑」重新上传解析，或运行历史模板补全。</p>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="previewVisible = false">关闭</el-button>
          <el-button v-if="previewItem && Number(previewItem.PASS_AUDIT) !== 1" type="success" @click="toggleOnline(previewItem); previewVisible = false">
            上架该模板
          </el-button>
          <el-button v-if="previewItem" type="primary" @click="editFromPreview">编辑信息</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 编辑模板信息 -->
    <el-dialog v-model="editVisible" title="编辑 Word 模板信息" width="680px" append-to-body>
      <el-form :model="editForm" label-width="90px">
        <el-form-item label="模板名称">
          <el-input v-model="editForm.name" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="模板简介">
          <el-input v-model="editForm.profile" type="textarea" :rows="3" maxlength="200" show-word-limit />
        </el-form-item>
        <el-form-item label="模板分类">
          <el-select v-model="editForm.category" multiple placeholder="选择分类" style="width: 100%">
            <el-option v-for="item in categoryList" :key="item._id" :label="item.name" :value="item._id" />
          </el-select>
        </el-form-item>
        <el-form-item label="模板标签">
          <el-select
            v-model="editForm.tags"
            multiple
            filterable
            allow-create
            default-first-option
            :multiple-limit="8"
            placeholder="选择或输入标签"
            style="width: 100%"
          >
            <el-option v-for="tag in tagSuggestions" :key="tag" :label="tag" :value="tag" />
          </el-select>
        </el-form-item>
        <el-form-item label="上架状态">
          <el-radio-group v-model="editForm.PASS_AUDIT">
            <el-radio-button :value="1">已上架</el-radio-button>
            <el-radio-button :value="0">已下架</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="HTML 渲染">
          <el-input
            v-model="editForm.htmlContent"
            type="textarea"
            :rows="5"
            placeholder="Word 解析后的 HTML 内容（可留空，保存后前台用预览图展示）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editVisible = false">取消</el-button>
          <el-button type="primary" :loading="editSaving" @click="saveEdit">保存修改</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 离屏文档截图容器（用于生成 A4 封面） -->
    <div v-if="captureHtml" class="capture-stage" aria-hidden="true">
      <div ref="captureRef" class="word-doc-capture" v-html="captureHtml"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, reactive, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage, ElMessageBox, type UploadFile, type UploadUserFile } from 'element-plus';
  import Pagination from '@/components/Pagination/pagination.vue';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { downloadFileUtil, formatListDate } from '@/utils/common';
  import {
    analyzeWordTemplateAsync,
    deleteWordAsync,
    getWordCategoryListAsync,
    getWordTemplateDetailAsync,
    updateWordAsync,
    wordAddAsync,
    wordBackfillHtmlAsync,
    wordCategoryAddAsync,
    wordListAsync
  } from '@/http/api/wordTemplate';
  import { fileUploadAsync } from '@/http/api/upload';

  const router = useRouter();
  const loading = ref(false);
  const tableData = ref<any[]>([]);
  const categoryList = ref<any[]>([]);
  const page = ref(1);
  const limit = ref(12);
  const total = ref(0);
  const currentPage = ref(1);
  const togglingId = ref('');
  const backfilling = ref(false);
  const stats = reactive({ all: 0, online: 0, offline: 0, withHtml: 0 });
  const filters = reactive({ keyword: '', category: '', status: 'all' });

  const uploadDialogVisible = ref(false);
  const uploadFileList = ref<UploadUserFile[]>([]);
  const uploadRawFile = ref<File | null>(null);
  const uploading = ref(false);
  const uploadPercent = ref(0);
  const uploadStatusText = ref('');
  const uploadError = ref('');
  const uploadResult = ref<any>(null);
  const uploadSteps = reactive<Record<string, 'pending' | 'active' | 'done' | 'error'>>({
    parse: 'pending',
    modify: 'pending',
    preview: 'pending',
    publish: 'pending'
  });
  const captureHtml = ref('');
  const captureRef = ref<HTMLElement | null>(null);

  const previewVisible = ref(false);
  const previewItem = ref<any>(null);

  const editVisible = ref(false);
  const editSaving = ref(false);
  const editForm = reactive<any>({
    id: '',
    name: '',
    profile: '',
    category: [],
    tags: [],
    PASS_AUDIT: 1,
    htmlContent: '',
    previewUrl: '',
    fileUrl: ''
  });

  const tagSuggestions = computed(() => {
    const set = new Set<string>(['A4', 'Word', '可编辑', '商务', '简洁', '双页', '表格', '英文', '创意']);
    tableData.value.forEach((item) => (item.tags || []).forEach((tag: string) => set.add(tag)));
    return Array.from(set);
  });

  const categoryMap = computed(() => {
    const map: Record<string, string> = {};
    categoryList.value.forEach((item) => {
      map[String(item._id)] = String(item.name || '');
    });
    return map;
  });

  const formatTime = (value: any) => (value ? formatListDate(value) : '-');
  const parseJsonArray = (raw: any): any[] => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
      } catch (_) {
        return raw.startsWith('http') ? [{ url: raw }] : [];
      }
    }
    return raw?.url ? [raw] : [];
  };
  const getCover = (item: any) => parseJsonArray(item?.previewUrl)[0]?.url || '';
  const previewUrls = (item: any) =>
    parseJsonArray(item?.previewUrl).map((entry: any) => (typeof entry === 'string' ? entry : entry?.url)).filter(Boolean);
  const getFileUrl = (item: any) => parseJsonArray(item?.fileUrl)[0]?.url || '';
  const getCategoryLabels = (item: any) =>
    (item?.category || []).map((id: string) => categoryMap.value[String(id)]).filter(Boolean).slice(0, 3);

  const loadCategories = async () => {
    try {
      const res = normalizeApiResponse(await getWordCategoryListAsync());
      if (res.status === 200 && Array.isArray(res.data)) {
        categoryList.value = res.data;
      }
    } catch (_) {
      // ignore
    }
  };

  const loadList = async () => {
    loading.value = true;
    try {
      const params: any = { page: page.value, limit: limit.value };
      if (filters.keyword.trim()) params.keyword = filters.keyword.trim();
      if (filters.category) params.category = filters.category;
      if (filters.status !== 'all') params.PASS_AUDIT = Number(filters.status);
      const res = normalizeApiResponse(await wordListAsync(params));
      if (res.status === 200 && res.data) {
        tableData.value = Array.isArray(res.data.list) ? res.data.list : [];
        total.value = Number(res.data.page?.count) || 0;
        currentPage.value = Number(res.data.page?.currentPage) || page.value;
        const s = res.data.stats || {};
        Object.assign(stats, {
          all: Number(s.all) || 0,
          online: Number(s.online) || 0,
          offline: Number(s.offline) || 0,
          withHtml: Number(s.withHtml) || 0
        });
      } else {
        ElMessage.error(res.message || '加载 Word 模板失败');
      }
    } catch (error: any) {
      ElMessage.error(error?.message || '加载 Word 模板失败');
    } finally {
      loading.value = false;
    }
  };

  const handleSearch = () => {
    page.value = 1;
    loadList();
  };
  const resetFilters = () => {
    filters.keyword = '';
    filters.category = '';
    filters.status = 'all';
    page.value = 1;
    loadList();
  };
  const handleCurrentChange = (next: number) => {
    page.value = next;
    loadList();
  };
  const handleSizeChange = (size: number) => {
    limit.value = size;
    page.value = 1;
    loadList();
  };

  const toggleOnline = async (item: any) => {
    const next = Number(item.PASS_AUDIT) === 1 ? 0 : 1;
    if (next === 0) {
      try {
        await ElMessageBox.confirm(`确认下架「${item.name}」？下架后前台 Word 模板列表将不可见。`, '下架模板', {
          type: 'warning',
          confirmButtonText: '确认下架',
          cancelButtonText: '取消'
        });
      } catch (_) {
        return;
      }
    }
    togglingId.value = item._id;
    try {
      const res = normalizeApiResponse(
        await updateWordAsync({
          id: item._id,
          name: item.name,
          profile: item.profile,
          category: item.category,
          previewUrl: item.previewUrl,
          fileUrl: item.fileUrl,
          tags: item.tags,
          PASS_AUDIT: next
        })
      );
      if (res.status !== 200) throw new Error(res.message || '状态更新失败');
      ElMessage.success(next === 1 ? '模板已上架' : '模板已下架');
      await loadList();
    } catch (error: any) {
      ElMessage.error(error?.message || '更新状态失败');
    } finally {
      togglingId.value = '';
    }
  };

  const removeTemplate = async (item: any) => {
    try {
      await ElMessageBox.confirm(`确认删除 Word 模板「${item.name}」？删除后无法恢复。`, '删除模板', {
        type: 'warning',
        confirmButtonText: '确认删除',
        cancelButtonText: '取消'
      });
    } catch (_) {
      return;
    }
    try {
      const res = normalizeApiResponse(await deleteWordAsync(item._id));
      if (res.status !== 200) throw new Error(res.message || '删除失败');
      ElMessage.success('删除成功');
      await loadList();
    } catch (error: any) {
      ElMessage.error(error?.message || '删除失败');
    }
  };

  const fetchFullWord = async (item: any) => {
    if (!item?._id) return item;
    try {
      const res = normalizeApiResponse(await getWordTemplateDetailAsync(item._id));
      if (res.status === 200 && res.data) return { ...item, ...res.data };
    } catch (_) {
      // ignore
    }
    return item;
  };

  const openPreview = async (item: any) => {
    previewItem.value = { ...item, htmlContent: '' };
    previewVisible.value = true;
    if (!item?.hasHtml && !item?.htmlContent) return;
    const detail = await fetchFullWord(item);
    if (previewVisible.value && previewItem.value?._id === item._id) {
      previewItem.value = detail;
    }
  };
  const editFromPreview = () => {
    if (!previewItem.value) return;
    openEdit(previewItem.value);
  };
  const openEdit = async (item: any) => {
    const detail = item?.htmlContent !== undefined ? item : await fetchFullWord(item);
    Object.assign(editForm, {
      id: detail._id,
      name: detail.name || '',
      profile: detail.profile || '',
      category: Array.isArray(detail.category) ? [...detail.category] : [],
      tags: Array.isArray(detail.tags) ? [...detail.tags] : [],
      PASS_AUDIT: Number(detail.PASS_AUDIT) === 1 ? 1 : 0,
      htmlContent: detail.htmlContent || '',
      previewUrl: detail.previewUrl || '',
      fileUrl: detail.fileUrl || ''
    });
    editVisible.value = true;
  };
  const saveEdit = async () => {
    if (!editForm.name.trim()) {
      ElMessage.warning('模板名称不能为空');
      return;
    }
    editSaving.value = true;
    try {
      const res = normalizeApiResponse(
        await updateWordAsync({
          id: editForm.id,
          name: editForm.name.trim(),
          profile: editForm.profile.trim(),
          category: editForm.category,
          previewUrl: editForm.previewUrl,
          fileUrl: editForm.fileUrl,
          tags: editForm.tags,
          PASS_AUDIT: editForm.PASS_AUDIT,
          htmlContent: editForm.htmlContent
        })
      );
      if (res.status !== 200) throw new Error(res.message || '保存失败');
      ElMessage.success('保存成功');
      editVisible.value = false;
      await loadList();
    } catch (error: any) {
      ElMessage.error(error?.message || '保存失败');
    } finally {
      editSaving.value = false;
    }
  };

  const downloadWord = (item: any) => {
    const url = getFileUrl(item);
    if (!url) {
      ElMessage.warning('该模板暂无 Word 文件');
      return;
    }
    downloadFileUtil(url);
  };

  const goCategory = () => router.push({ path: '/admin/wordCategoryList' });

  const backfillHtml = async () => {
    if (backfilling.value) return;
    backfilling.value = true;
    try {
      const res = normalizeApiResponse(await wordBackfillHtmlAsync(200));
      if (res.status !== 200) throw new Error(res.message || '补齐失败');
      const data = res.data || {};
      ElMessage.success(`已处理 ${data.scanned || 0} 条，成功补齐 ${data.updated || 0} 条`);
      await loadList();
    } catch (error: any) {
      ElMessage.error(error?.message || '补齐失败');
    } finally {
      backfilling.value = false;
    }
  };

  // ---------- 上传 AI 解析并上架 ----------
  const resetUploadState = () => {
    uploadFileList.value = [];
    uploadRawFile.value = null;
    uploadPercent.value = 0;
    uploadStatusText.value = '';
    uploadError.value = '';
    uploadResult.value = null;
    captureHtml.value = '';
    Object.assign(uploadSteps, {
      parse: 'pending',
      modify: 'pending',
      preview: 'pending',
      publish: 'pending'
    });
  };
  const openUploadDialog = () => {
    resetUploadState();
    uploadDialogVisible.value = true;
  };
  const stepClass = (step: string) => ({
    active: uploadSteps[step] === 'active',
    done: uploadSteps[step] === 'done',
    error: uploadSteps[step] === 'error'
  });
  const onUploadFileChange = (file: UploadFile) => {
    if (!file.raw) return;
    if (!/\.docx$/i.test(file.name)) {
      ElMessage.warning('仅支持上传 .docx 格式的 Word 文件');
      uploadFileList.value = [];
      uploadRawFile.value = null;
      return;
    }
    if (file.raw.size > 20 * 1024 * 1024) {
      ElMessage.warning('文件大小不能超过 20MB');
      uploadFileList.value = [];
      uploadRawFile.value = null;
      return;
    }
    uploadRawFile.value = file.raw;
    uploadError.value = '';
  };
  const onUploadFileRemove = () => {
    uploadRawFile.value = null;
  };
  const onUploadExceed = () => {
    ElMessage.warning('每次仅支持上传一个 Word 模板文件');
  };

  const base64ToBlob = (base64: string, mime: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  };

  const waitImagesLoaded = async (root: HTMLElement) => {
    const images = Array.from(root.querySelectorAll('img'));
    await Promise.all(
      images.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) {
              resolve();
              return;
            }
            const done = () => resolve();
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
            setTimeout(done, 3000);
          })
      )
    );
  };

  const captureDocumentCover = async (html: string): Promise<Blob> => {
    captureHtml.value = html;
    await nextTick();
    const el = captureRef.value;
    if (!el) throw new Error('未能创建文档预览容器');
    await waitImagesLoaded(el);
    if ((document as any).fonts?.ready) {
      await (document as any).fonts.ready;
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(el, {
      backgroundColor: '#ffffff',
      scale: 1.5,
      useCORS: true,
      logging: false,
      windowWidth: 794,
      width: 794,
      height: Math.max(1123, el.scrollHeight),
    } as any);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('生成封面图片失败'));
      }, 'image/png');
    });
  };

  const ensureCategoryIds = async (names: string[], suggested?: string) => {
    const ids: string[] = [];
    const resolveByName = (name: string) =>
      categoryList.value.find((item) => String(item.name).trim() === String(name).trim());
    for (const name of names || []) {
      const matched = resolveByName(name);
      if (matched) ids.push(matched._id);
    }
    if (!ids.length && suggested) {
      let matched = resolveByName(suggested);
      if (!matched) {
        try {
          const res = normalizeApiResponse(await wordCategoryAddAsync({ name: suggested }));
          if (res.status === 200) {
            await loadCategories();
            matched = resolveByName(suggested);
          }
        } catch (_) {
          // ignore
        }
      }
      if (matched) ids.push(matched._id);
    }
    if (!ids.length && categoryList.value.length) {
      ids.push(categoryList.value[0]._id);
    }
    return Array.from(new Set(ids));
  };

  const startAiUploadFlow = async () => {
    if (uploading.value) return;
    const rawFile = uploadRawFile.value || uploadFileList.value[0]?.raw || null;
    if (!rawFile) return;
    uploading.value = true;
    uploadError.value = '';
    uploadResult.value = null;
    uploadPercent.value = 0;
    uploadStatusText.value = '';
    captureHtml.value = '';
    Object.assign(uploadSteps, {
      parse: 'pending',
      modify: 'pending',
      preview: 'pending',
      publish: 'pending'
    });
    try {
      uploadSteps.parse = 'active';
      uploadStatusText.value = 'AI 正在解析 Word 模板结构并提取模板信息...';
      uploadPercent.value = 15;
      const formData = new FormData();
      formData.append('file', rawFile, rawFile.name);
      const analyzeRes = normalizeApiResponse(await analyzeWordTemplateAsync(formData));
      if (analyzeRes.status !== 200 || !analyzeRes.data) {
        throw new Error(analyzeRes.message || 'AI 解析 Word 模板失败');
      }
      const data = analyzeRes.data;
      const analysis = data.analysis || {};
      uploadSteps.parse = 'done';
      uploadSteps.modify = 'active';
      uploadStatusText.value = '正在替换简历中的示例关键信息并生成网页渲染内容...';
      uploadPercent.value = 40;

      const modifiedBlob = base64ToBlob(
        data.modifiedDocxBase64,
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      const modifiedFile = new File([modifiedBlob], data.modifiedFileName || 'word-template.docx', {
        type: modifiedBlob.type
      });
      uploadSteps.modify = 'done';
      uploadSteps.preview = 'active';
      uploadStatusText.value = '正在渲染 A4 文档预览并生成封面...';
      uploadPercent.value = 60;
      const coverBlob = await captureDocumentCover(data.htmlContent || '');
      uploadSteps.preview = 'done';
      uploadSteps.publish = 'active';
      uploadStatusText.value = '正在上传 Word 文件与封面并自动上架...';
      uploadPercent.value = 80;

      const docxForm = new FormData();
      docxForm.append('file', modifiedFile, modifiedFile.name);
      const docxUpload = normalizeApiResponse(await fileUploadAsync(docxForm, 'wordTemplate'));
      const docxUrl = docxUpload.data?.fileUrl || '';
      if (!docxUrl) throw new Error(docxUpload.message || '上传 Word 文件失败');

      const coverForm = new FormData();
      const coverName = `${String(analysis.name || 'word-template').replace(/[\\/:*?"<>|]/g, '-')}-cover.png`;
      coverForm.append('file', new File([coverBlob], coverName, { type: 'image/png' }), coverName);
      const coverUpload = normalizeApiResponse(await fileUploadAsync(coverForm, 'wordTemplate'));
      const coverUrl = coverUpload.data?.fileUrl || '';
      if (!coverUrl) throw new Error(coverUpload.message || '上传封面失败');

      const categoryIds = await ensureCategoryIds(analysis.categories || [], analysis.suggestedCategory);
      const addRes = normalizeApiResponse(
        await wordAddAsync({
          name: analysis.name,
          profile: analysis.profile,
          category: categoryIds,
          tags: analysis.tags || [],
          previewUrl: JSON.stringify([{ name: coverName, url: coverUrl }]),
          fileUrl: JSON.stringify([
            { name: data.modifiedFileName || modifiedFile.name, url: docxUrl }
          ]),
          htmlContent: data.htmlContent || '',
          textContent: data.textContent || '',
          PASS_AUDIT: 1,
          sourceFileName: data.originalFileName || rawFile.name,
          aiMeta: {
            aiUsed: Boolean(data.aiUsed),
            analysis,
            replacements: data.replacements || [],
            parsedAt: new Date().toISOString()
          }
        })
      );
      if (addRes.status !== 200) throw new Error(addRes.message || '发布模板失败');
      uploadSteps.publish = 'done';
      uploadPercent.value = 100;
      uploadStatusText.value = '解析完成，模板已自动上架';
      uploadResult.value = {
        analysis,
        replacements: data.replacements || [],
        htmlContent: data.htmlContent || ''
      };
      ElMessage.success('Word 模板已 AI 解析并自动上架');
      await loadList();
      await loadCategories();
    } catch (error: any) {
      const currentStep = Object.keys(uploadSteps).find((key) => uploadSteps[key] === 'active');
      if (currentStep) uploadSteps[currentStep] = 'error';
      uploadError.value = error?.message || 'AI 解析并上架失败';
      uploadStatusText.value = '';
      ElMessage.error(uploadError.value);
    } finally {
      uploading.value = false;
      captureHtml.value = '';
    }
  };

  loadCategories();
  loadList();
</script>

<style scoped lang="scss">
  .word-admin-page {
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
    background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 58%, #0d9488 100%);
    color: #fff;
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16);

    h1 {
      margin: 8px 0;
      font-size: 28px;
    }

    p {
      margin: 0;
      max-width: 780px;
      font-size: 13px;
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.84);
    }
  }

  .hero-eyebrow {
    display: inline-flex;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11px;
    letter-spacing: 1.5px;
    background: rgba(255, 255, 255, 0.14);
    color: #ccfbf1;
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
      color: #0f172a;
    }

    em {
      font-style: normal;
      font-size: 11px;
      color: #94a3b8;
    }

    &.online strong {
      color: #0f9f7f;
    }

    &.offline strong {
      color: #ca8a04;
    }

    &.html strong {
      color: #7c3aed;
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

  .word-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 16px;
  }

  .word-card {
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    background: #fff;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: box-shadow 0.2s ease, transform 0.2s ease;

    &:hover {
      box-shadow: 0 12px 26px rgba(15, 23, 42, 0.1);
      transform: translateY(-1px);
    }
  }

  .card-cover {
    position: relative;
    height: 260px;
    background: #e2e8f0;
    cursor: zoom-in;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }
  }

  .cover-placeholder {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    letter-spacing: 2px;
    color: #64748b;
    background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
  }

  .html-badge {
    position: absolute;
    left: 10px;
    bottom: 10px;
    padding: 3px 8px;
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.72);
    color: #fff;
    font-size: 11px;

    &.ok {
      background: #0d9488;
    }
  }

  .card-body {
    padding: 14px 16px 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    flex: 1;

    h3 {
      margin: 0;
      font-size: 15px;
      color: #0f172a;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .profile {
      margin: 0;
      font-size: 12px;
      color: #64748b;
      line-height: 1.55;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 36px;
    }
  }

  .card-badges {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .status-pill,
  .ai-badge {
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
  }

  .status-pill.online {
    background: #dcfce7;
    color: #15803d;
  }

  .status-pill.offline {
    background: #fef3c7;
    color: #b45309;
  }

  .ai-badge {
    background: #ede9fe;
    color: #6d28d9;
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;

    .tag {
      padding: 2px 7px;
      border-radius: 6px;
      background: #f1f5f9;
      color: #475569;
      font-size: 11px;
    }

    .is-cat {
      background: #eef2ff;
      color: #4338ca;
    }
  }

  .meta-row {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    color: #94a3b8;
    margin-top: auto;
  }

  .card-actions {
    padding: 10px 14px 14px;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    :deep(.el-button + .el-button) {
      margin-left: 0;
    }
  }

  .empty-state {
    padding: 44px 12px;
    text-align: center;
    color: #94a3b8;
    background: #f8fafc;
    border-radius: 14px;
  }

  .upload-inner {
    padding: 18px 10px;
    text-align: center;
  }

  .upload-icon {
    width: 64px;
    height: 64px;
    margin: 0 auto 10px;
    border-radius: 16px;
    background: linear-gradient(135deg, #0f766e, #14b8a6);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    letter-spacing: 1px;
  }

  .upload-title {
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
  }

  .upload-tip {
    margin-top: 6px;
    font-size: 12px;
    color: #94a3b8;
    line-height: 1.6;
  }

  .word-uploader {
    :deep(.el-upload-dragger) {
      padding: 10px;
      border-radius: 14px;
    }
  }

  .flow-steps {
    margin-top: 16px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .flow-step {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;

    > span {
      flex: 0 0 22px;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #e2e8f0;
      color: #475569;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
    }

    strong {
      display: block;
      font-size: 12px;
      color: #0f172a;
    }

    p {
      margin: 3px 0 0;
      font-size: 11px;
      color: #64748b;
      line-height: 1.5;
    }

    &.active {
      border-color: #5eead4;
      background: #f0fdfa;

      > span {
        background: #0d9488;
        color: #fff;
      }
    }

    &.done {
      border-color: #bbf7d0;
      background: #f0fdf4;

      > span {
        background: #16a34a;
        color: #fff;
      }
    }

    &.error {
      border-color: #fecaca;
      background: #fef2f2;

      > span {
        background: #dc2626;
        color: #fff;
      }
    }
  }

  .upload-status {
    margin-top: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    .status-text {
      margin: 0;
      font-size: 12px;
      color: #0f766e;
    }

    .status-error {
      margin: 0;
      font-size: 12px;
      color: #dc2626;
      line-height: 1.6;
      word-break: break-word;
    }
  }

  .upload-result {
    margin-top: 16px;
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 16px;
    border-top: 1px solid #e2e8f0;
    padding-top: 14px;
  }

  .result-preview {
    max-height: 360px;
    overflow: auto;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #f1f5f9;
    padding: 10px;
  }

  .result-a4 {
    width: 100%;
    background: #fff;
    padding: 18px;
    box-sizing: border-box;
    font-size: 10px;
    line-height: 1.5;
    color: #1f2937;
    overflow-wrap: anywhere;

    :deep(img) {
      max-width: 100%;
      height: auto;
    }

    :deep(table) {
      border-collapse: collapse;
      width: 100%;
    }

    :deep(td),
    :deep(th) {
      border: 1px solid #d1d5db;
      padding: 3px 4px;
    }
  }

  .result-info {
    h4 {
      margin: 0 0 6px;
      font-size: 16px;
      color: #0f172a;
    }

    p {
      margin: 0 0 8px;
      font-size: 12px;
      color: #475569;
      line-height: 1.6;
    }
  }

  .result-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 8px;

    span {
      padding: 2px 8px;
      border-radius: 999px;
      background: #eef2ff;
      color: #4338ca;
      font-size: 11px;
    }
  }

  .result-replace {
    padding: 8px 10px;
    border-radius: 8px;
    background: #f0fdfa;
    color: #0f766e;
    font-size: 11px;
    word-break: break-all;
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .preview-dialog-body {
    max-height: 72vh;
    overflow: auto;
    display: flex;
    justify-content: center;
    background: #e2e8f0;
    padding: 20px;
    border-radius: 12px;
  }

  .word-real-preview-list {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .real-preview-img {
    width: 100%;
    max-width: 794px;
    border-radius: 10px;
    overflow: hidden;
    background: #fff;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);
  }

  .word-a4-preview {
    width: 794px;
    min-height: 1123px;
    flex: 0 0 auto;
    background: #fff;
    padding: 48px 52px;
    box-sizing: border-box;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.2);
    font-family: "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
    font-size: 13px;
    line-height: 1.7;
    color: #1f2937;
    overflow-wrap: anywhere;

    :deep(h1),
    :deep(h2),
    :deep(h3),
    :deep(h4) {
      margin: 0.7em 0 0.35em;
      line-height: 1.35;
      color: #0f172a;
    }

    :deep(p) {
      margin: 0 0 0.5em;
    }

    :deep(img) {
      max-width: 100%;
      height: auto;
    }

    :deep(table) {
      border-collapse: collapse;
      width: 100%;
      margin: 8px 0;
    }

    :deep(td),
    :deep(th) {
      border: 1px solid #cbd5e1;
      padding: 5px 7px;
      vertical-align: top;
    }

    :deep(ul),
    :deep(ol) {
      padding-left: 1.4em;
    }
  }

  .preview-fallback {
    text-align: center;
    color: #64748b;
    font-size: 13px;
  }

  /* 离屏截图容器：保持真实布局尺寸但移出可视区域 */
  .capture-stage {
    position: fixed;
    left: -10000px;
    top: 0;
    width: 794px;
    opacity: 1;
    pointer-events: none;
    z-index: -1;
  }

  .word-doc-capture {
    width: 794px;
    min-height: 1123px;
    background: #fff;
    padding: 48px 52px;
    box-sizing: border-box;
    font-family: "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
    font-size: 13px;
    line-height: 1.7;
    color: #1f2937;
    overflow-wrap: anywhere;

    :deep(h1),
    :deep(h2),
    :deep(h3),
    :deep(h4) {
      margin: 0.7em 0 0.35em;
      line-height: 1.35;
      color: #0f172a;
    }

    :deep(p) {
      margin: 0 0 0.5em;
    }

    :deep(img) {
      max-width: 100%;
      height: auto;
    }

    :deep(table) {
      border-collapse: collapse;
      width: 100%;
      margin: 8px 0;
    }

    :deep(td),
    :deep(th) {
      border: 1px solid #cbd5e1;
      padding: 5px 7px;
      vertical-align: top;
    }

    :deep(ul),
    :deep(ol) {
      padding-left: 1.4em;
    }
  }

  @media (max-width: 900px) {
    .page-hero {
      flex-direction: column;
      align-items: flex-start;
    }

    .stats-grid {
      grid-template-columns: 1fr 1fr;
    }

    .flow-steps,
    .upload-result {
      grid-template-columns: 1fr;
    }
  }
</style>
