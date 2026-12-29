<template>
  <div class="article-list-box article-admin-page">
    <!-- 页面头部 -->
    <div class="admin-page-head">
      <div class="head-copy">
        <h2>文章列表</h2>
        <p>统一管理已发布文章、草稿、SEO 收录状态与 AI 每日文章</p>
      </div>
      <div class="head-actions">
        <el-button type="primary" :icon="Plus" @click="createArticle">写新文章</el-button>
        <el-button :icon="Refresh" :loading="loading" @click="refreshAll">刷新</el-button>
      </div>
    </div>

    <!-- 数据概览 -->
    <div class="stats-grid">
      <button
        type="button"
        class="stat-card"
        :class="{ active: isStatActive('total') }"
        @click="applyStatFilter('total')"
      >
        <span class="stat-icon icon-total"><el-icon><Files /></el-icon></span>
        <span class="stat-copy">
          <span class="stat-label">全部文章</span>
          <strong>{{ stats.total }}</strong>
          <small>WordPress {{ stats.wordpress }} · 手动 {{ stats.manual }}</small>
        </span>
      </button>
      <button
        type="button"
        class="stat-card"
        :class="{ active: isStatActive('published') }"
        @click="applyStatFilter('published')"
      >
        <span class="stat-icon icon-published"><el-icon><CircleCheck /></el-icon></span>
        <span class="stat-copy">
          <span class="stat-label">已发布</span>
          <strong>{{ stats.published }}</strong>
          <small>前台可访问的文章</small>
        </span>
      </button>
      <button
        type="button"
        class="stat-card"
        :class="{ active: isStatActive('seo') }"
        @click="applyStatFilter('seo')"
      >
        <span class="stat-icon icon-seo"><el-icon><TrendCharts /></el-icon></span>
        <span class="stat-copy">
          <span class="stat-label">SEO 收录</span>
          <strong>{{ stats.visiblePublic }}</strong>
          <small>已开启 SEO 开关 {{ stats.seoPublic }} 篇</small>
        </span>
      </button>
      <button
        type="button"
        class="stat-card"
        :class="{ active: isStatActive('ai') }"
        @click="applyStatFilter('ai')"
      >
        <span class="stat-icon icon-ai"><el-icon><MagicStick /></el-icon></span>
        <span class="stat-copy">
          <span class="stat-label">AI 生成</span>
          <strong>{{ stats.ai }}</strong>
          <small>每日自动写稿</small>
        </span>
      </button>
      <button
        type="button"
        class="stat-card"
        :class="{ active: isStatActive('draft') }"
        @click="applyStatFilter('draft')"
      >
        <span class="stat-icon icon-draft"><el-icon><EditPen /></el-icon></span>
        <span class="stat-copy">
          <span class="stat-label">草稿箱</span>
          <strong>{{ stats.draft }}</strong>
          <small>待完善后发布</small>
        </span>
      </button>
    </div>

    <!-- AI 文章助手 -->
    <div class="ai-assistant-card">
      <div class="ai-status">
        <div class="ai-status-title">
          <span class="ai-logo"><el-icon><MagicStick /></el-icon></span>
          <span>AI 文章助手</span>
          <el-tag
            v-if="aiStatus"
            size="small"
            :type="aiStatus.enabled ? 'success' : 'info'"
            effect="light"
            round
          >
            {{ aiStatus.enabled ? '每日自动生成已开启' : '每日自动生成已关闭' }}
          </el-tag>
          <el-tag v-if="aiStatus" size="small" effect="plain" round>
            {{ aiStatus.imageEnabled ? '自动配封面 + 1-2 张信息图' : '不生成配图' }}
          </el-tag>
          <el-tag v-if="aiStatus" size="small" effect="plain" round>
            {{ aiStatus.hotTopicsEnabled ? '结合时事热点' : '仅按时间节点选题' }}
          </el-tag>
        </div>
        <div v-if="aiStatus" class="ai-status-desc">
          <span><el-icon><Timer /></el-icon> 定时：{{ aiStatus.cron }}（{{ aiStatus.timezone }}）</span>
          <span>
            <el-icon><Monitor /></el-icon>
            可用模型：
            {{
              aiStatus.availableModels?.length
                ? aiStatus.availableModels.map((m: any) => m.name).join(' / ')
                : '未配置 AI 模型 Key'
            }}
          </span>
          <span>
            <el-icon><Document /></el-icon>
            今日已生成 {{ aiStatus.todayCount }} / {{ aiStatus.maxPerDay || 1 }} 篇
          </span>
        </div>
        <div v-else class="ai-status-desc">正在读取 AI 文章助手状态...</div>
        <div v-if="aiStatus?.todayContext" class="ai-context">
          <el-icon><Histogram /></el-icon>
          当前选题提示：{{ aiStatus.todayContext }}
        </div>
      </div>
      <div class="ai-actions">
        <el-button
          v-if="aiStatus && !aiStatus.hasAvailableModel"
          link
          type="primary"
          @click="goModelConfig"
        >
          配置模型
        </el-button>
        <el-button
          type="primary"
          :icon="MagicStick"
          :loading="aiGenerating"
          :disabled="Boolean(aiStatus && !aiStatus.hasAvailableModel)"
          @click="openAiDialog"
        >
          AI 生成文章
        </el-button>
      </div>
    </div>

    <!-- 查询表单 -->
    <div class="filter-card">
      <el-form
        :inline="true"
        :model="formInline"
        class="demo-form-inline article-filter-form"
        size="default"
        @submit.prevent="onSubmit"
      >
        <el-form-item label="关键词" prop="keyword">
          <el-input
            v-model.trim="formInline.keyword"
            placeholder="搜索标题 / 摘要 / 标签 / slug"
            clearable
            :prefix-icon="Search"
            style="width: 240px"
            @keyup.enter="onSubmit"
            @clear="onSubmit"
          />
        </el-form-item>
        <el-form-item label="文章分类" prop="articleCategory">
          <el-select
            v-model="formInline.articleCategory"
            placeholder="全部分类"
            clearable
            filterable
            style="width: 160px"
          >
            <el-option
              v-for="item in categoryList"
              :key="item._id || item.name"
              :label="`${item.name}（${item.articleCount ?? 0}）`"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="formInline.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="已发布" value="published" />
            <el-option label="草稿" value="draft" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item label="来源" prop="source">
          <el-select v-model="formInline.source" placeholder="全部来源" clearable style="width: 130px">
            <el-option label="手动发布" value="manual" />
            <el-option label="WordPress 迁移" value="wordpress" />
            <el-option label="AI 生成" value="ai" />
          </el-select>
        </el-form-item>
        <el-form-item label="SEO" prop="seoPublic">
          <el-select v-model="formInline.seoPublic" placeholder="全部" clearable style="width: 120px">
            <el-option label="SEO 公开" value="true" />
            <el-option label="仅内部" value="false" />
          </el-select>
        </el-form-item>
        <el-form-item class="filter-actions">
          <el-button type="primary" :icon="Search" :loading="loading" @click="onSubmit">查询</el-button>
          <el-button :icon="Refresh" @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 表格列表 -->
    <el-table
      v-loading="loading"
      class="article-list-table admin-desktop-table"
      :data="tableData"
      style="width: 100%"
      size="default"
      stripe
      row-key="_id"
      @sort-change="handleSortChange"
    >
      <el-table-column label="文章" min-width="300">
        <template #default="scope">
          <div class="article-cell">
            <button type="button" class="article-thumb" @click="edit(scope.row)">
              <img
                v-if="scope.row.article_cover"
                :src="scope.row.article_cover"
                alt=""
                loading="lazy"
              />
              <span v-else class="thumb-empty">
                <el-icon><Picture /></el-icon>
                无封面
              </span>
            </button>
            <div class="article-main">
              <div class="article-title-row">
                <button type="button" class="article-title-link" @click="edit(scope.row)">
                  {{ scope.row.article_title || '未命名文章' }}
                </button>
                <el-tag v-if="scope.row.article_featured" size="small" type="warning" effect="light" round>
                  推荐
                </el-tag>
              </div>
              <p class="article-excerpt">{{ scope.row.article_abstract || '暂无摘要' }}</p>
              <div class="article-meta-row">
                <el-tag size="small" effect="plain" class="category-tag">
                  {{ scope.row.article_category || '未分类' }}
                </el-tag>
                <el-tag
                  v-for="tag in (scope.row.article_tags || []).slice(0, 2)"
                  :key="tag"
                  size="small"
                  type="success"
                  effect="plain"
                >
                  {{ tag }}
                </el-tag>
                <span v-if="(scope.row.article_tags || []).length > 2" class="more-tags">
                  +{{ scope.row.article_tags.length - 2 }}
                </span>
                <span class="meta-text">
                  {{ scope.row.article_word_count || 0 }} 字 · {{ scope.row.article_reading_time || 1 }} 分钟
                </span>
              </div>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="状态" width="96">
        <template #default="scope">
          <el-tag :type="statusTagType(scope.row.article_status)" effect="light" size="small">
            {{ statusLabel(scope.row.article_status) }}
          </el-tag>
          <div class="cell-sub">{{ formatDate(scope.row.article_published_at) }}</div>
        </template>
      </el-table-column>

      <el-table-column label="SEO 收录" width="210">
        <template #default="scope">
          <div class="seo-cell">
            <div class="seo-switch-row">
              <el-switch
                :model-value="scope.row.article_seo_public"
                :loading="quickLoadingId === scope.row._id"
                :disabled="scope.row.article_status === 'archived'"
                size="small"
                @change="(val) => toggleSeo(scope.row, Boolean(val))"
              />
              <span class="seo-status-text" :class="{ on: isRowPublic(scope.row) }">
                {{ seoStatusText(scope.row) }}
              </span>
            </div>
            <div v-if="scope.row.slug" class="slug-row">
              <span class="slug-text" :title="`/articles/${scope.row.slug}/`">
                /articles/{{ scope.row.slug }}/
              </span>
              <el-tooltip content="复制前台链接" placement="top">
                <button type="button" class="mini-icon-btn" @click="copyArticleLink(scope.row)">
                  <el-icon><CopyDocument /></el-icon>
                </button>
              </el-tooltip>
            </div>
            <div v-else class="cell-sub">暂无 slug</div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="来源" width="112">
        <template #default="scope">
          <el-tag size="small" :type="sourceTagType(scope.row.article_source)" effect="light">
            {{ sourceLabel(scope.row.article_source) }}
          </el-tag>
          <div v-if="scope.row.article_source === 'ai'" class="cell-sub">
            {{ scope.row.article_ai_model || 'AI 模型' }}
          </div>
          <div v-else class="cell-sub" :title="scope.row.article_auther_email">
            {{ scope.row.article_auther_email || '-' }}
          </div>
        </template>
      </el-table-column>

      <el-table-column label="数据" width="92">
        <template #default="scope">
          <div class="stat-line">
            <span>浏览</span>
            <strong>{{ Number(scope.row.article_views) || 0 }}</strong>
          </div>
          <div class="stat-line">
            <span>点赞</span>
            <strong>{{ Number(scope.row.article_likes) || 0 }}</strong>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="updateDate" label="更新时间" width="136" sortable="custom">
        <template #default="scope">
          <div>{{ formatDate(scope.row.updateDate) }}</div>
          <div class="cell-sub">创建 {{ formatDate(scope.row.createDate) }}</div>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="176" fixed="right">
        <template #default="scope">
          <div class="row-actions">
            <el-button link type="primary" size="small" :icon="EditPen" @click="edit(scope.row)">
              编辑
            </el-button>
            <el-tooltip
              v-if="isRowPublic(scope.row) && scope.row.slug"
              content="查看前台文章"
              placement="top"
            >
              <el-button link type="success" size="small" :icon="View" @click="viewArticle(scope.row)">
                查看
              </el-button>
            </el-tooltip>
            <el-tooltip v-else content="公开并发布后可在前台查看" placement="top">
              <span class="disabled-action">
                <el-button link size="small" :icon="View" disabled>查看</el-button>
              </span>
            </el-tooltip>
            <el-button link type="danger" size="small" :icon="Delete" @click="deleteArticle(scope.row)">
              删除
            </el-button>
          </div>
        </template>
      </el-table-column>
      <template #empty>
        <div class="table-empty">
          <div class="empty-icon"><el-icon><Files /></el-icon></div>
          <h3>暂无符合条件的文章</h3>
          <p>调整筛选条件，或直接写一篇新文章开始创作。</p>
          <div class="empty-actions">
            <el-button type="primary" :icon="Plus" @click="createArticle">写新文章</el-button>
            <el-button @click="resetForm">重置筛选</el-button>
          </div>
        </div>
      </template>
    </el-table>

    <!-- 移动端卡片列表 -->
    <div v-if="tableData.length" class="admin-mobile-cards article-mobile-list">
      <div v-for="item in tableData" :key="item._id" class="admin-mobile-card article-mobile-card">
        <div class="mobile-cover-row">
          <div class="mobile-cover">
            <img v-if="item.article_cover" :src="item.article_cover" alt="" loading="lazy" />
            <span v-else><el-icon><Picture /></el-icon></span>
          </div>
          <div class="mobile-head-main">
            <div class="mobile-title">{{ item.article_title || '未命名文章' }}</div>
            <div class="mobile-badge-row">
              <el-tag :type="statusTagType(item.article_status)" size="small" effect="light">
                {{ statusLabel(item.article_status) }}
              </el-tag>
              <el-tag size="small" :type="sourceTagType(item.article_source)" effect="light">
                {{ sourceLabel(item.article_source) }}
              </el-tag>
              <el-tag v-if="item.article_featured" size="small" type="warning" effect="light">
                推荐
              </el-tag>
            </div>
            <div class="mobile-meta">
              {{ item.article_category || '未分类' }} · {{ item.article_word_count || 0 }} 字 ·
              {{ formatDate(item.article_published_at) }}
            </div>
          </div>
        </div>
        <div v-if="item.article_abstract" class="admin-card-summary">{{ item.article_abstract }}</div>
        <div class="mobile-seo-row">
          <div class="mobile-seo-left">
            <el-switch
              :model-value="item.article_seo_public"
              :loading="quickLoadingId === item._id"
              :disabled="item.article_status === 'archived'"
              size="small"
              @change="(val) => toggleSeo(item, Boolean(val))"
            />
            <span class="seo-status-text" :class="{ on: isRowPublic(item) }">
              {{ seoStatusText(item) }}
            </span>
          </div>
          <span v-if="item.slug" class="mobile-slug">/articles/{{ item.slug }}/</span>
        </div>
        <div class="mobile-stats-row">
          <span>浏览 {{ item.article_views || 0 }}</span>
          <span>点赞 {{ item.article_likes || 0 }}</span>
          <span>更新 {{ formatDate(item.updateDate) }}</span>
        </div>
        <div class="admin-card-actions">
          <el-button link size="small" @click="edit(item)">编辑</el-button>
          <el-button
            v-if="isRowPublic(item) && item.slug"
            link
            type="success"
            size="small"
            @click="viewArticle(item)"
          >
            查看
          </el-button>
          <el-button link type="primary" size="small" @click="copyArticleLink(item)">复制链接</el-button>
          <el-button link type="danger" size="small" @click="deleteArticle(item)">删除</el-button>
        </div>
      </div>
    </div>
    <div v-else-if="!loading" class="admin-empty admin-mobile-cards">
      <div class="table-empty">
        <div class="empty-icon"><el-icon><Files /></el-icon></div>
        <h3>暂无符合条件的文章</h3>
        <p>调整筛选条件，或写一篇新文章。</p>
        <el-button type="primary" :icon="Plus" @click="createArticle">写新文章</el-button>
      </div>
    </div>

    <!-- 分页组件 -->
    <Pagination
      :total="total"
      :limit="limit"
      :loading="loading"
      is-page-sizes
      :current-page="currentPage"
      @handle-current-change="handleCurrentChange"
      @handle-size-change="handleSizeChange"
    ></Pagination>

    <!-- AI 生成文章弹窗 -->
    <el-dialog
      v-model="aiDialogVisible"
      title="AI 生成文章"
      width="min(620px, 94vw)"
      class="ai-article-dialog"
      :close-on-click-modal="!aiGenerating"
      :close-on-press-escape="!aiGenerating"
      :show-close="!aiGenerating"
    >
      <div class="ai-dialog-tip">
        <el-icon><MagicStick /></el-icon>
        <div>
          系统会结合当前日期、招聘节奏、近期文章与公开热点自主选题，并自动生成封面图和 1-2 张内文信息图。生成约需 30-90 秒，请保持页面打开。
        </div>
      </div>
      <el-form label-position="top" class="ai-article-form">
        <el-form-item label="文章主题（可选）">
          <el-input
            v-model="aiForm.topic"
            type="textarea"
            :rows="2"
            placeholder="留空由 AI 结合时事热点自动选题，也可以输入指定主题，如：应届生简历怎么写"
            maxlength="120"
            show-word-limit
            :disabled="aiGenerating"
          />
        </el-form-item>
        <div class="ai-form-grid">
          <el-form-item label="文章分类">
            <el-select
              v-model="aiForm.category"
              filterable
              allow-create
              default-first-option
              clearable
              placeholder="留空自动匹配分类"
              style="width: 100%"
              :disabled="aiGenerating"
            >
              <el-option
                v-for="item in categoryList"
                :key="item._id || item.name"
                :label="`${item.name}（${item.articleCount ?? 0}）`"
                :value="item.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="指定模型">
            <el-select
              v-model="aiForm.model"
              clearable
              placeholder="自动选择已配置 Key 的模型"
              style="width: 100%"
              :disabled="aiGenerating"
            >
              <el-option
                v-for="model in aiStatus?.availableModels || []"
                :key="model.name"
                :label="`${model.name}${model.isFree ? '（免费）' : ''}`"
                :value="model.name"
              />
            </el-select>
            <div v-if="aiStatus && !aiStatus.hasAvailableModel" class="ai-model-warning">
              尚未配置 AI 模型 API Key，请先到「AI管理 → AI模型列表」填写模型 Key
            </div>
          </el-form-item>
        </div>
        <el-form-item label="生成后处理">
          <el-radio-group v-model="aiForm.publish" :disabled="aiGenerating">
            <el-radio :label="true">生成并立即发布</el-radio>
            <el-radio :label="false">仅生成草稿（稍后编辑完善）</el-radio>
          </el-radio-group>
        </el-form-item>
        <div v-if="aiStatus?.todayContext" class="ai-dialog-context">
          <strong>今日选题参考：</strong>{{ aiStatus.todayContext }}
        </div>
      </el-form>
      <template #footer>
        <el-button :disabled="aiGenerating" @click="aiDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="aiGenerating"
          :disabled="Boolean(aiStatus && !aiStatus.hasAvailableModel)"
          @click="submitAiGenerate"
        >
          {{ aiGenerating ? 'AI 正在写作，请稍候...' : '开始生成文章' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { ElMessage, ElMessageBox } from 'element-plus';
  import {
    CircleCheck,
    CopyDocument,
    Delete,
    Document,
    EditPen,
    Files,
    Histogram,
    MagicStick,
    Monitor,
    Picture,
    Plus,
    Refresh,
    Search,
    Timer,
    TrendCharts,
    View
  } from '@element-plus/icons-vue';
  import {
    articleAllListAsync,
    articleDeleteAsync,
    articleQuickUpdateAsync,
    getArticleAiStatusAsync,
    getArticleCategoryListAsync,
    generateArticleByAiAsync
  } from '@/http/api/article';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { formatListDate } from '@/utils/common';

  const route = useRoute();
  const router = useRouter();


  // 表单查询
  const formInline = reactive({
    keyword: '',
    articleCategory: '',
    status: '',
    source: '',
    seoPublic: ''
  });
  const sortState = reactive({
    sortBy: 'updateDate',
    sortOrder: 'desc'
  });

  // 列表数据
  const page = ref<number>(1);
  const limit = ref<number>(10);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  const tableData = ref<any[]>([]);
  const loading = ref(false);
  const quickLoadingId = ref('');
  const stats = reactive({
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
    seoPublic: 0,
    visiblePublic: 0,
    ai: 0,
    wordpress: 0,
    manual: 0
  });
  let listRequestId = 0;

  const applyStats = (raw: any) => {
    if (!raw) return;
    Object.keys(stats).forEach((key) => {
      (stats as any)[key] = Number(raw[key]) || 0;
    });
  };

  const loadArticles = async (silent = false) => {
    const id = ++listRequestId;
    if (!silent) loading.value = true;
    try {
      const res = normalizeApiResponse(
        await articleAllListAsync({
          page: page.value,
          limit: limit.value,
          articleCategory: formInline.articleCategory || undefined,
          status: formInline.status || undefined,
          source: formInline.source || undefined,
          seoPublic: formInline.seoPublic || undefined,
          keyword: formInline.keyword || undefined,
          sortBy: sortState.sortBy,
          sortOrder: sortState.sortOrder
        })
      );
      if (id !== listRequestId) return;
      if (res.status === 200 && res.data) {
        const pageInfo = res.data.page || {};
        const count = Number(pageInfo.count) || 0;
        const pageCount = Math.max(1, Number(pageInfo.pageCount) || 1);
        if (count > 0 && page.value > pageCount) {
          page.value = pageCount;
          return loadArticles(silent);
        }
        tableData.value = Array.isArray(res.data.list) ? res.data.list : [];
        total.value = count;
        currentPage.value = Number(pageInfo.currentPage) || page.value;
        applyStats(res.data.stats);
      } else {
        tableData.value = [];
        ElMessage.error(res.message || '获取文章列表失败');
      }
    } catch (error: any) {
      if (id !== listRequestId) return;
      tableData.value = [];
      if (!error?.isNetworkError) {
        ElMessage.error(error?.message || '获取文章列表失败');
      }
    } finally {
      if (id === listRequestId) loading.value = false;
    }
  };

  // 查询文章分类列表
  const categoryList = ref<any[]>([]);
  const loadCategories = async () => {
    try {
      const res = normalizeApiResponse(await getArticleCategoryListAsync());
      if (res.status === 200) {
        categoryList.value = Array.isArray(res.data) ? res.data : [];
      }
    } catch (error) {
      // 分类加载失败不阻断文章列表
    }
  };

  // ==================== AI 文章助手 ====================
  const aiStatus = ref<any>(null);
  const aiDialogVisible = ref(false);
  const aiGenerating = ref(false);
  const aiForm = reactive({
    topic: '',
    category: '',
    model: '',
    publish: true
  });

  const loadAiStatus = async () => {
    try {
      const res = normalizeApiResponse(await getArticleAiStatusAsync());
      if (res.status === 200 && res.data) {
        aiStatus.value = res.data;
        if (!aiForm.model && res.data.preferredModel) {
          aiForm.model = res.data.preferredModel;
        }
      }
    } catch (error) {
      // 状态读取失败不阻断文章列表
    }
  };

  const refreshAll = () => {
    loadArticles();
    loadCategories();
    loadAiStatus();
  };

  const openAiDialog = () => {
    if (!aiForm.model) {
      aiForm.model = aiStatus.value?.preferredModel || '';
    }
    aiDialogVisible.value = true;
  };

  const goModelConfig = () => {
    router.push('/admin/aiModelList');
  };

  const submitAiGenerate = async () => {
    if (aiGenerating.value) return;
    if (aiStatus.value && !aiStatus.value.hasAvailableModel) {
      ElMessage.warning('请先在「AI管理 → AI模型列表」中配置模型 API Key');
      return;
    }
    aiGenerating.value = true;
    try {
      const res = normalizeApiResponse(
        await generateArticleByAiAsync({
          topic: aiForm.topic.trim() || undefined,
          category: aiForm.category || undefined,
          model: aiForm.model || undefined,
          publish: aiForm.publish
        })
      );
      if (res.status === 200 && res.data?.article) {
        const article = res.data.article;
        const imageCount = Number(res.data.images?.inline) || 0;
        ElMessage.success(
          aiForm.publish
            ? `文章已生成并发布：${article.title}${imageCount ? `（含 ${imageCount} 张内文配图）` : ''}`
            : `AI 草稿已生成：${article.title}${imageCount ? `（含 ${imageCount} 张内文配图）` : ''}`
        );
        aiDialogVisible.value = false;
        aiForm.topic = '';
        aiForm.category = '';
        page.value = 1;
        refreshAll();
      } else {
        ElMessage.error(res.message || 'AI 生成文章失败');
      }
    } catch (error: any) {
      if (!error?.isNetworkError) {
        ElMessage.error(error?.message || 'AI 生成文章失败');
      }
    } finally {
      aiGenerating.value = false;
    }
  };

  // ==================== 筛选 & 分页 ====================
  const isStatActive = (key: string) => {
    if (key === 'total') {
      return !formInline.status && !formInline.source && !formInline.seoPublic;
    }
    if (key === 'published') return formInline.status === 'published' && !formInline.seoPublic;
    if (key === 'seo') return formInline.seoPublic === 'true' && !formInline.status;
    if (key === 'ai') return formInline.source === 'ai';
    if (key === 'draft') return formInline.status === 'draft';
    return false;
  };

  const applyStatFilter = (key: string) => {
    formInline.keyword = '';
    formInline.articleCategory = '';
    formInline.status = '';
    formInline.source = '';
    formInline.seoPublic = '';
    if (key === 'published') formInline.status = 'published';
    if (key === 'seo') formInline.seoPublic = 'true';
    if (key === 'ai') formInline.source = 'ai';
    if (key === 'draft') formInline.status = 'draft';
    page.value = 1;
    currentPage.value = 1;
    loadArticles();
  };

  // 点击查询
  const onSubmit = () => {
    page.value = 1;
    currentPage.value = 1;
    loadArticles();
  };

  // 重置
  const resetForm = () => {
    formInline.keyword = '';
    formInline.articleCategory = '';
    formInline.status = '';
    formInline.source = '';
    formInline.seoPublic = '';
    sortState.sortBy = 'updateDate';
    sortState.sortOrder = 'desc';
    page.value = 1;
    currentPage.value = 1;
    loadArticles();
  };

  // 改变页码时
  const handleCurrentChange = (nextPage: number) => {
    page.value = nextPage;
    loadArticles();
  };

  // 改变每页数量
  const handleSizeChange = (pageSize: number) => {
    limit.value = pageSize;
    page.value = 1;
    currentPage.value = 1;
    loadArticles();
  };

  const handleSortChange = ({ prop, order }: any) => {
    if (!order) {
      sortState.sortBy = 'updateDate';
      sortState.sortOrder = 'desc';
    } else {
      sortState.sortBy = prop || 'updateDate';
      sortState.sortOrder = order === 'ascending' ? 'asc' : 'desc';
    }
    page.value = 1;
    loadArticles();
  };

  // ==================== 展示辅助 ====================
  const formatDate = (value: any) => {
    if (!value) return '-';
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) {
      return formatListDate(value) || '-';
    }
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')}`;
  };

  const statusLabel = (status: any) => {
    if (status === 'draft') return '草稿';
    if (status === 'archived') return '已归档';
    if (status === 'scheduled') return '定时';
    return '已发布';
  };

  const statusTagType = (status: any) => {
    if (status === 'draft') return 'warning';
    if (status === 'archived') return 'info';
    if (status === 'scheduled') return 'primary';
    return 'success';
  };

  const sourceLabel = (source: any) => {
    if (source === 'ai') return 'AI 生成';
    if (source === 'wordpress') return 'WordPress';
    return '手动';
  };

  const sourceTagType = (source: any) => {
    if (source === 'ai') return 'success';
    if (source === 'wordpress') return 'info';
    return '';
  };

  const isRowPublic = (row: any) =>
    Boolean(row?.article_seo_public) &&
    row?.article_status === 'published' &&
    Boolean(row?.slug);

  const seoStatusText = (row: any) => {
    if (row?.article_status === 'archived') return '已归档';
    if (!row?.article_seo_public) return '仅内部';
    if (row?.article_status === 'draft') return '草稿未公开';
    return 'SEO 公开';
  };

  // ==================== 操作 ====================
  const createArticle = () => {
    router.push({ path: '/admin/addArticle' });
  };

  const edit = (row: any) => {
    router.push({
      path: '/admin/addArticle',
      query: { articleId: row._id }
    });
  };

  const viewArticle = (row: any) => {
    if (!row?.slug) return;
    const url = `/articles/${encodeURIComponent(row.slug)}/`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const copyArticleLink = async (row: any) => {
    if (!row?.slug) return;
    const url = `${window.location.origin}/articles/${encodeURIComponent(row.slug)}/`;
    try {
      await navigator.clipboard.writeText(url);
      ElMessage.success('文章链接已复制');
    } catch (_) {
      ElMessage.info(url);
    }
  };

  const toggleSeo = async (row: any, value: boolean) => {
    if (quickLoadingId.value) return;
    quickLoadingId.value = row._id;
    try {
      const res = normalizeApiResponse(
        await articleQuickUpdateAsync({ id: row._id, isPublic: value })
      );
      if (res.status === 200) {
        row.article_seo_public = value;
        ElMessage.success(value ? '已设为 SEO 公开' : '已设为仅内部');
        loadArticles(true);
      } else {
        ElMessage.error(res.message || '更新 SEO 状态失败');
      }
    } catch (error: any) {
      if (!error?.isNetworkError) {
        ElMessage.error(error?.message || '更新 SEO 状态失败');
      }
    } finally {
      quickLoadingId.value = '';
    }
  };

  const deleteArticle = (row: any) => {
    ElMessageBox.confirm(
      `确定删除《${row.article_title || '未命名文章'}》吗？删除后无法恢复。`,
      '删除文章',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )
      .then(async () => {
        try {
          const res = normalizeApiResponse(await articleDeleteAsync(row._id));
          if (res.status === 200) {
            ElMessage.success('删除成功');
            if (tableData.value.length === 1 && page.value > 1) {
              page.value -= 1;
            }
            refreshAll();
          } else {
            ElMessage.error(res.message || '删除失败');
          }
        } catch (error: any) {
          if (!error?.isNetworkError) {
            ElMessage.error(error?.message || '删除失败');
          }
        }
      })
      .catch(() => {});
  };

  watch(
    () => route.query.category,
    (category) => {
      const next = String(category || '').trim();
      if (next === formInline.articleCategory) return;
      formInline.articleCategory = next;
      page.value = 1;
      loadArticles();
    }
  );

  watch(
    () => route.query.keyword,
    (keyword) => {
      if (keyword === undefined) return;
      const next = String(keyword || '').trim();
      if (next === formInline.keyword) return;
      formInline.keyword = next;
      page.value = 1;
      loadArticles();
    }
  );

  onMounted(() => {
    if (route.query.category) {
      formInline.articleCategory = String(route.query.category);
    }
    if (route.query.keyword) {
      formInline.keyword = String(route.query.keyword);
    }
    if (route.query.status) {
      formInline.status = String(route.query.status);
    }
    if (route.query.source) {
      formInline.source = String(route.query.source);
    }
    if (route.query.seoPublic) {
      formInline.seoPublic = String(route.query.seoPublic);
    }
    loadArticles();
    loadCategories();
    loadAiStatus();
  });
</script>

<style lang="scss" scoped>
  .article-admin-page {
    color: #162033;
  }

  .admin-page-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 16px;

    .head-copy {
      min-width: 0;

      h2 {
        margin: 0 0 6px;
        font-size: 20px;
        line-height: 1.4;
        font-weight: 800;
        color: #162033;
      }

      p {
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
        color: #7c8aa0;
      }
    }

    .head-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 14px;
  }

  .stat-card {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 14px;
    border-radius: 14px;
    border: 1px solid #e5eef1;
    background: #ffffff;
    text-align: left;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      border-color: #b9e6d5;
      box-shadow: 0 8px 20px rgba(16, 185, 129, 0.08);
      transform: translateY(-1px);
    }

    &.active {
      border-color: #34d399;
      background: linear-gradient(145deg, #f1fcf7 0%, #f7fbff 100%);
      box-shadow: 0 8px 20px rgba(16, 185, 129, 0.1);
    }

    .stat-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 42px;
      height: 42px;
      border-radius: 12px;
      font-size: 20px;

      &.icon-total {
        color: #2563eb;
        background: #eff6ff;
      }

      &.icon-published {
        color: #059669;
        background: #ecfdf5;
      }

      &.icon-seo {
        color: #0d9488;
        background: #e6fffb;
      }

      &.icon-ai {
        color: #7c3aed;
        background: #f5f3ff;
      }

      &.icon-draft {
        color: #d97706;
        background: #fffbeb;
      }
    }

    .stat-copy {
      display: flex;
      flex-direction: column;
      min-width: 0;
      line-height: 1.3;

      .stat-label {
        font-size: 12px;
        color: #7c8aa0;
      }

      strong {
        margin: 2px 0;
        font-size: 22px;
        font-weight: 800;
        color: #162033;
      }

      small {
        font-size: 11px;
        color: #94a3b8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }

  .ai-assistant-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    padding: 14px 16px;
    margin-bottom: 14px;
    border-radius: 14px;
    border: 1px solid #d9f0e7;
    background: linear-gradient(135deg, #f3fcf8 0%, #f5f9ff 100%);

    .ai-status {
      min-width: 0;
      flex: 1 1 420px;
    }

    .ai-status-title {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
      font-size: 14px;
      font-weight: 700;
      color: #163a31;

      .ai-logo {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: 8px;
        color: #ffffff;
        background: linear-gradient(135deg, #10b981, #0d9488);
        font-size: 15px;
      }
    }

    .ai-status-desc {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 16px;
      font-size: 12px;
      line-height: 1.6;
      color: #66788b;

      span {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
    }

    .ai-context {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin-top: 8px;
      padding: 8px 10px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.75);
      border: 1px dashed #cde8dd;
      font-size: 12px;
      line-height: 1.6;
      color: #3f6158;
    }

    .ai-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
  }

  .filter-card {
    padding: 14px 16px 0;
    margin-bottom: 14px;
    border-radius: 14px;
    border: 1px solid #e8eef4;
    background: #fbfdfe;

    :deep(.el-form-item) {
      margin-bottom: 14px;
    }

    :deep(.el-form-item__label) {
      color: #52627a;
      font-weight: 600;
    }
  }

  .article-list-table {
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #edf1f5;

    :deep(th.el-table__cell) {
      background: #f5f9f8 !important;
      color: #3f5166;
      font-weight: 700;
    }

    :deep(.el-table__row) {
      transition: background 0.15s ease;
    }

    :deep(.cell) {
      line-height: 1.45;
    }

    :deep(.el-table__body-wrapper) {
      font-size: 13px;
    }
  }

  .article-cell {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 4px 0;
  }

  .article-thumb {
    position: relative;
    flex-shrink: 0;
    width: 108px;
    height: 61px;
    padding: 0;
    border: 1px solid #e3edf1;
    border-radius: 9px;
    overflow: hidden;
    background: linear-gradient(135deg, #eef7f4 0%, #eef3ff 100%);
    cursor: pointer;

    img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
    }

    .thumb-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      width: 100%;
      height: 100%;
      font-size: 11px;
      color: #9aa9b9;

      .el-icon {
        font-size: 17px;
      }
    }
  }

  .article-main {
    min-width: 0;
    flex: 1;
  }

  .article-title-row {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin-bottom: 4px;
  }

  .article-title-link {
    display: -webkit-box;
    padding: 0;
    border: none;
    background: transparent;
    color: #162033;
    font-size: 14px;
    font-weight: 700;
    line-height: 1.5;
    text-align: left;
    cursor: pointer;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;

    &:hover {
      color: #0f9d6f;
    }
  }

  .article-excerpt {
    margin: 0 0 7px;
    font-size: 12px;
    line-height: 1.55;
    color: #7c8aa0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .article-meta-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 5px;

    .more-tags {
      font-size: 11px;
      color: #94a3b8;
    }

    .meta-text {
      margin-left: 2px;
      font-size: 11px;
      color: #94a3b8;
      white-space: nowrap;
    }
  }

  .category-tag {
    color: #0f766e;
    border-color: #cdeae1;
    background: #f2fbf8;
  }

  .cell-sub {
    margin-top: 4px;
    font-size: 11px;
    line-height: 1.45;
    color: #94a3b8;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .seo-cell {
    .seo-switch-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .seo-status-text {
      font-size: 12px;
      font-weight: 600;
      color: #94a3b8;

      &.on {
        color: #0f9d6f;
      }
    }
  }

  .slug-row {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 5px;
    min-width: 0;

    .slug-text {
      flex: 1;
      min-width: 0;
      padding: 2px 6px;
      border-radius: 5px;
      background: #f4f7fa;
      color: #6b7c93;
      font-size: 11px;
      line-height: 1.5;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .mini-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    padding: 0;
    border: 1px solid #e3ebf1;
    border-radius: 6px;
    background: #ffffff;
    color: #64748b;
    cursor: pointer;
    transition: all 0.16s ease;

    &:hover {
      color: #0f9d6f;
      border-color: #a8dfcd;
      background: #f3fbf8;
    }
  }

  .stat-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
    line-height: 1.8;
    color: #7c8aa0;

    strong {
      color: #334155;
      font-weight: 700;
    }
  }

  .row-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 2px 4px;

    :deep(.el-button + .el-button) {
      margin-left: 2px;
    }
  }

  .disabled-action {
    display: inline-flex;
  }

  .table-empty {
    padding: 40px 16px;
    text-align: center;

    .empty-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      margin-bottom: 10px;
      border-radius: 16px;
      background: #f1f7f5;
      color: #7fb8a5;
      font-size: 26px;
    }

    h3 {
      margin: 0 0 6px;
      font-size: 15px;
      color: #334155;
    }

    p {
      margin: 0 0 14px;
      font-size: 12px;
      color: #94a3b8;
    }

    .empty-actions {
      display: flex;
      justify-content: center;
      gap: 8px;
    }
  }

  /* ==================== AI 弹窗 ==================== */
  .ai-dialog-tip {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 12px;
    margin-bottom: 16px;
    border-radius: 10px;
    background: #f1fbf7;
    border: 1px solid #d5f0e5;
    color: #3f6158;
    font-size: 12px;
    line-height: 1.65;

    .el-icon {
      flex-shrink: 0;
      margin-top: 2px;
      color: #10b981;
      font-size: 15px;
    }
  }

  .ai-form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .ai-dialog-context {
    padding: 9px 12px;
    border-radius: 9px;
    background: #f8fafc;
    border: 1px dashed #dbe5ee;
    font-size: 12px;
    line-height: 1.65;
    color: #64748b;

    strong {
      color: #3f5166;
    }
  }

  .ai-model-warning {
    margin-top: 6px;
    font-size: 12px;
    color: #d97706;
    line-height: 1.5;
  }

  @media screen and (max-width: 1280px) {
    .stats-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 768px) {
    .admin-page-head {
      .head-actions {
        width: 100%;

        .el-button {
          flex: 1;
          margin-left: 0;
        }
      }
    }

    .stats-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;

      .stat-card {
        padding: 11px;
        gap: 9px;

        .stat-icon {
          width: 36px;
          height: 36px;
          font-size: 17px;
        }

        .stat-copy strong {
          font-size: 18px;
        }

        .stat-copy small {
          display: none;
        }
      }
    }

    .ai-assistant-card {
      align-items: stretch;

      .ai-actions {
        .el-button {
          flex: 1;
          margin-left: 0;
        }
      }
    }

    .filter-card {
      padding: 12px 12px 2px;
    }

    .ai-form-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
    }

    .article-mobile-card {
      .mobile-cover-row {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        margin-bottom: 10px;
      }

      .mobile-cover {
        flex-shrink: 0;
        width: 112px;
        height: 63px;
        border-radius: 8px;
        overflow: hidden;
        background: linear-gradient(135deg, #eef7f4 0%, #eef3ff 100%);
        border: 1px solid #e3edf1;

        img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        span {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          color: #9aa9b9;
          font-size: 20px;
        }
      }

      .mobile-head-main {
        min-width: 0;
        flex: 1;
      }

      .mobile-title {
        margin-bottom: 6px;
        font-size: 15px;
        font-weight: 700;
        line-height: 1.45;
        color: #162033;
        word-break: break-word;
      }

      .mobile-badge-row {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-bottom: 6px;
      }

      .mobile-meta {
        font-size: 11px;
        line-height: 1.5;
        color: #94a3b8;
      }

      .mobile-seo-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 10px;
        padding: 8px 10px;
        border-radius: 8px;
        background: #f7faf9;
        border: 1px solid #edf3f1;
      }

      .mobile-seo-left {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .mobile-slug {
        flex: 1 1 140px;
        min-width: 0;
        font-size: 11px;
        color: #7c8aa0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .mobile-stats-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 6px 12px;
        margin-top: 10px;
        font-size: 11px;
        color: #94a3b8;
      }

      .admin-card-actions {
        .el-button {
          flex: 1 1 22%;
        }
      }
    }
  }
</style>
