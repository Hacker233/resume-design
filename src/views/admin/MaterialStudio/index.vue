<template>
  <div class="material-studio-page">
    <header class="studio-hero">
      <div>
        <span class="hero-badge">AI MATERIAL STUDIO</span>
        <h1>AI 物料工坊</h1>
        <p>
          独立用 AI 生成各式各样的简历物料组件（Vue 组件 + schema + customCSS + 缩略图 + 自动注册），
          发布后进入模板编辑器的物料库，不绑定某个模板，丰富模板版式差异。
        </p>
      </div>
      <div class="hero-actions">
        <el-button @click="goTemplateStudio">返回模板工坊</el-button>
        <el-button @click="goTemplateList">模板列表</el-button>
      </div>
    </header>

    <div class="studio-layout">
      <main class="studio-main">
        <section class="studio-card">
          <div class="card-head">
            <div>
              <h3><span class="step-index">01</span>物料生成配置</h3>
              <p>选择一个物料类型，让 AI 生成结构、视觉明显不同的多个全新物料方案</p>
            </div>
          </div>

          <div class="mode-row">
            <span class="mode-label">生成模式</span>
            <el-radio-group v-model="form.mode" class="studio-radio-group">
              <el-radio-button value="single">单类型生成</el-radio-button>
              <el-radio-button value="suite">整套物料（全部 {{ categories.length }} 类）</el-radio-button>
            </el-radio-group>
            <span class="mode-tip">
              {{
                form.mode === 'suite'
                  ? '先生成统一设计系统（色板/视觉语言/排版规则），再为全部物料类型各生成 1 个物料，风格统一但布局各异，可一次发布整套 PR'
                  : '选择一个物料类型，生成 1-3 个同类型但布局/视觉不同的物料'
              }}
            </span>
          </div>

          <div class="config-grid">
            <div v-if="form.mode === 'single'" class="form-field">
              <label>物料类型 <em>*</em></label>
              <el-select
                v-model="form.categoryId"
                filterable
                placeholder="选择物料类型"
                style="width: 100%"
              >
                <el-option
                  v-for="item in categories"
                  :key="item.id"
                  :label="`${item.label}（${item.id}）`"
                  :value="item.id"
                />
              </el-select>
              <p v-if="currentCategory" class="field-tip">{{ currentCategory.hint }}</p>
            </div>
            <div v-else class="form-field">
              <label>整套物料范围</label>
              <div class="suite-range">
                <span v-for="item in categories" :key="item.id" class="suite-chip">
                  {{ item.label }}
                </span>
              </div>
            </div>
            <div v-if="form.mode === 'single'" class="form-field">
              <label>生成数量</label>
              <el-radio-group v-model="form.count" class="studio-radio-group count-radio-group">
                <el-radio-button :value="1">1 个</el-radio-button>
                <el-radio-button :value="2">2 个</el-radio-button>
                <el-radio-button :value="3">3 个</el-radio-button>
              </el-radio-group>
            </div>
            <div v-else class="form-field">
              <label>整套生成说明</label>
              <p class="field-tip suite-note">
                共 {{ categories.length }} 个模块，每个模块 1 个物料，统一使用同一套色板、视觉元素与排版规则；
                生成过程会显示逐类进度，全部完成后可一键发布整套物料。
              </p>
            </div>
            <div class="form-field">
              <label>风格倾向</label>
              <el-select
                v-model="form.style"
                filterable
                placeholder="选择设计风格"
                style="width: 100%"
              >
                <el-option
                  v-for="item in styleOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
            <div class="form-field">
              <label>目标行业</label>
              <el-select
                v-model="form.industry"
                filterable
                placeholder="选择目标行业"
                style="width: 100%"
                @change="handleIndustryChange"
              >
                <el-option
                  v-for="item in industryOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
            <div class="form-field">
              <label>目标职位</label>
              <el-select
                v-model="form.role"
                filterable
                placeholder="选择目标职位"
                style="width: 100%"
              >
                <el-option
                  v-for="item in roleOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
            <div class="form-field">
              <label>AI 模型</label>
              <el-select
                v-model="form.model"
                placeholder="选择模型"
                style="width: 100%"
                :disabled="!aiStatus.available"
              >
                <el-option
                  v-for="item in aiStatus.models"
                  :key="item.name"
                  :label="item.isFree ? `${item.name}（免费）` : item.name"
                  :value="item.name"
                />
              </el-select>
            </div>
            <div class="form-field span-2">
              <label>创意强度 <strong>{{ form.creativity }}/5</strong></label>
              <el-slider v-model="form.creativity" :min="1" :max="5" :step="1" />
            </div>
            <div class="form-field span-2">
              <label>创意要求（可多选）</label>
              <el-select
                v-model="form.extraRequirements"
                multiple
                filterable
                collapse-tags
                collapse-tags-tooltip
                placeholder="选择希望强调的设计方向，可不选"
                style="width: 100%"
              >
                <el-option
                  v-for="item in extraRequirementOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
              <p class="field-tip">
                已选要求会作为 AI 创意约束；不选择时由 AI 自由发挥
              </p>
            </div>
          </div>

          <div v-if="suiteSpec" class="suite-spec-card">
            <div class="suite-spec-head">
              <div>
                <span class="suite-badge">统一设计系统</span>
                <strong>{{ suiteSpec.name }}</strong>
                <span class="suite-concept">{{ suiteSpec.concept }}</span>
              </div>
              <div class="suite-palette">
                <span
                  v-for="key in ['primary', 'secondary', 'accent', 'paper', 'ink', 'muted']"
                  :key="key"
                  class="palette-dot"
                  :style="{ backgroundColor: suiteSpec.palette?.[key] }"
                  :title="`${key}: ${suiteSpec.palette?.[key]}`"
                ></span>
              </div>
            </div>
            <p v-if="suiteSpec.visualLanguage" class="suite-line">
              视觉语言：{{ suiteSpec.visualLanguage }}
            </p>
            <p v-if="suiteSpec.motifs?.length" class="suite-line">
              统一元素：{{ suiteSpec.motifs.join(' / ') }}
            </p>
            <p v-if="suiteSpec.layoutRules?.length" class="suite-line">
              排版规则：{{ suiteSpec.layoutRules.join('；') }}
            </p>
          </div>

          <div class="generate-row">
            <el-button
              type="primary"
              size="large"
              :loading="generating"
              :disabled="!aiStatus.available || (form.mode === 'single' && !form.categoryId)"
              @click="generateMaterials"
            >
              {{
                generating
                  ? suiteProgressText || 'AI 正在设计物料...'
                  : form.mode === 'suite'
                    ? `AI 生成整套物料（${categories.length} 个模块）`
                    : 'AI 生成物料方案'
              }}
            </el-button>
            <span v-if="!aiStatus.available" class="warn-text">
              后台尚未配置可用的 AI 模型，请先到 AI 管理 → AI 模型列表填写模型 API Key
            </span>
            <span v-else class="tip-text">
              {{
                form.mode === 'suite'
                  ? '整套生成约需 1-4 分钟，生成过程中可实时看到已完成模块；生成只产出方案与预览，点击「发布全套物料」才会创建 PR'
                  : '生成只产出方案与预览，点击「发布物料」后才会创建 PR 并写入仓库'
              }}
            </span>
          </div>
          <div v-if="generating && form.mode === 'suite'" class="suite-progress">
            <el-progress
              :percentage="suiteDonePercent"
              :stroke-width="8"
              striped
              striped-flow
            />
            <span>{{ suiteProgressText }}</span>
          </div>
          <p v-if="warnings.length" class="warning-box">
            部分方案未生成或未通过校验：{{ warnings.join('；') }}
          </p>
        </section>

        <section v-if="materials.length" class="studio-card">
          <div class="card-head">
            <div>
              <h3>
                <span class="step-index">02</span>
                {{ form.mode === 'suite' ? '整套 AI 物料方案' : 'AI 物料方案' }}
              </h3>
              <p>
                共 {{ materials.length }} 个方案{{ form.mode === 'suite' ? `（覆盖 ${materials.length}/${categories.length} 个模块）` : '' }}，来自模型 {{ generatedModel || '-' }}
              </p>
            </div>
            <el-button
              type="primary"
              plain
              :disabled="publishBusy"
              @click="publishMaterials(materials)"
            >
              {{ form.mode === 'suite' ? '发布全套物料' : '发布全部物料' }}
            </el-button>
          </div>

          <div class="material-grid">
            <article
              v-for="(item, index) in materials"
              :key="item.id || index"
              class="material-card"
            >
              <div class="material-preview" @click="openPreview(item)">
                <div class="preview-a4-card">
                  <iframe
                    :srcdoc="cleanPreviewSrcdoc(item.previewHtml)"
                    sandbox=""
                    title="物料 A4 预览"
                  ></iframe>
                </div>
                <span class="preview-zoom">A4 简历页 · 点击放大预览</span>
              </div>
              <div class="material-body">
                <div class="material-head">
                  <span class="category-tag">{{ item.categoryLabel || categoryLabel(item.category) }}</span>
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
                    @click="publishMaterials([item])"
                  >
                    发布该物料
                  </el-button>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section v-if="publishJob" class="studio-card job-card">
          <div class="card-head">
            <div>
              <h3><span class="step-index">03</span>发布与上线进展</h3>
              <p>{{ publishJobHeadline }}</p>
            </div>
            <span class="job-status">{{ publishJob.job?.stage || publishJob.status || 'pending' }}</span>
          </div>
          <el-progress
            :percentage="Number(publishJob.job?.progress || (publishJob.finished ? 100 : 5))"
            :status="publishJob.failed ? 'exception' : publishJob.finished ? 'success' : undefined"
            :stroke-width="8"
          />
          <p v-if="publishJob.job?.error || publishJob.error" class="job-error">
            {{ publishJob.job?.error || publishJob.error }}
          </p>
          <p
            v-else-if="publishJob.job?.result?.git?.prUrl && (publishJobWaitingMerge || publishJobDeploying || publishJob.job?.result?.prPendingMerge)"
            class="job-warn"
          >
            <template v-if="publishJobWaitingMerge || publishJob.job?.result?.prPendingMerge">
              物料 PR 已创建：
              <a
                :href="publishJob.job.result.git.prUrl"
                target="_blank"
                rel="noopener"
              >
                PR #{{ publishJob.job.result.git.prNumber }} · 查看 PR
              </a>
              ，请合并该 PR；合并后会自动部署前端并注册物料，无需手动操作。
            </template>
            <template v-else>
              PR 已合并，GitHub Actions 正在自动构建部署前端，完成后物料自动注册到物料库。
            </template>
          </p>
          <p v-if="publishJob.job?.result?.git?.pushed" class="job-meta">
            源码已推送：{{ publishJob.job.result.git.branch }} @
            {{ publishJob.job.result.git.commitShort }}（{{ publishJob.job.result.git.remote }}）
          </p>
          <p
            v-if="publishJob.finished && !publishJob.failed && publishJob.job?.result?.deployed"
            class="job-success"
          >
            AI 物料已完成部署并注册到模板编辑器物料库，可在创建模板时使用。
          </p>
          <pre v-if="jobLogsText" class="job-logs">{{ jobLogsText }}</pre>
        </section>
      </main>

      <aside class="studio-side">
        <section class="studio-card side-card">
          <h3>流程说明</h3>
          <ol class="flow-list">
            <li>
              <strong>AI 生成方案</strong>
              <span>按当前类型生成多个不同布局/视觉的 Vue 物料和预览</span>
            </li>
            <li>
              <strong>发布物料</strong>
              <span>自动写入物料代码与注册映射，推送到功能分支并创建 PR</span>
            </li>
            <li>
              <strong>合并 PR</strong>
              <span>你只需在 GitHub 合并 PR</span>
            </li>
            <li>
              <strong>自动部署上线</strong>
              <span>GitHub Actions 自动部署前端，把新物料注册进模板编辑器</span>
            </li>
          </ol>
        </section>

        <section class="studio-card side-card">
          <h3>执行器状态</h3>
          <div
            class="executor-status"
            :class="{
              ok:
                publishConfig.localExecutorAvailable ||
                publishConfig.cloudExecutorAvailable ||
                publishConfig.agentTokenConfigured
            }"
          >
            <span>
              构建执行器：{{
                publishConfig.localExecutorAvailable
                  ? '本地执行器已就绪'
                  : publishConfig.cloudExecutorAvailable
                    ? `云端 GitHub 执行器已就绪（${publishConfig.cloudExecutorRepo || '自动克隆前端仓库'}）`
                    : publishConfig.agentTokenConfigured
                      ? '等待构建代理领取任务'
                      : '未配置本地目录、云端执行器或构建代理令牌'
              }}
            </span>
          </div>
          <div class="executor-status" :class="{ ok: publishConfig.prMode }">
            <span v-if="publishConfig.prMode">
              发布采用 PR 流程 + GitHub Actions 自动部署，合并 PR 后自动上线
            </span>
            <span v-else>
              当前后端未启用 PR 模式，请开启 TEMPLATE_STUDIO_PR_MODE 后再发布 AI 物料
            </span>
          </div>
          <p class="side-tip">
            生成的物料代码会经过安全约束校验（仅允许指定 Hook 与类型导入、禁止脚本注入），
            并通过 PR 的构建检查后合并。
          </p>
        </section>

        <section class="studio-card side-card records-card">
          <div class="records-head">
            <h3>生成记录</h3>
            <el-button size="small" text :loading="recordsLoading" @click="loadRecords">
              刷新
            </el-button>
          </div>
          <p class="side-tip records-tip">
            每次生成（单类型/整套）都会保存记录，可打开记录预览、挑选发布或删除。
          </p>
          <div v-if="!records.length && !recordsLoading" class="records-empty">
            暂无生成记录
          </div>
          <div v-else class="records-list">
            <article
              v-for="record in records"
              :key="record.recordId"
              class="record-item"
              @click="openRecord(record.recordId)"
            >
              <div class="record-item-head">
                <strong>{{ record.categoryLabel || (record.mode === 'suite' ? '整套物料' : '物料') }}</strong>
                <span class="record-status" :class="record.status">
                  {{
                    record.status === 'ready'
                      ? '已生成'
                      : record.status === 'failed'
                        ? '失败'
                        : '生成中'
                  }}
                </span>
              </div>
              <div class="record-item-meta">
                <span>{{ record.materialCount }} 个物料</span>
                <span>{{ formatTime(record.updateDate || record.createDate) }}</span>
              </div>
              <div class="record-item-meta">
                <span>{{ record.modelUsed || record.params?.requestedModel || '-' }}</span>
                <span v-if="record.publishedMaterialIds?.length" class="published-tag">
                  已发布 {{ record.publishedMaterialIds.length }}
                </span>
              </div>
            </article>
          </div>
        </section>
      </aside>
    </div>

    <el-dialog
      v-model="previewDialogVisible"
      :title="`A4 打印预览 · ${previewingMaterial?.title || ''}`"
      width="86%"
      top="4vh"
    >
      <div class="preview-toolbar">
        <div class="preview-meta">
          <span class="category-tag">{{ previewingMaterial?.categoryLabel }}</span>
          <span>{{ previewingMaterial?.description }}</span>
          <span class="a4-badge">A4 打印预览 · 真实 Vue 组件渲染 · 794×1123px</span>
        </div>
        <div class="preview-scale-controls">
          <span>缩放 {{ Math.round(previewScale * 100) }}%</span>
        </div>
      </div>
      <div class="preview-stage">
        <div class="preview-a4-paper" :style="previewPaperStyle">
          <iframe
            :srcdoc="cleanPreviewSrcdoc(previewingMaterial?.previewHtml || '')"
            :style="previewIframeStyle"
            sandbox=""
            title="物料 A4 打印预览"
          ></iframe>
        </div>
      </div>
      <div class="preview-foot">
        <span>
          当前预览由生成后的 Vue 物料组件在服务端真实编译渲染（使用示例简历数据，按 A4 打印页面显示），
          无法通过编译或渲染的代码不会出现在生成结果中；发布并合并 PR 后即可在模板编辑器中使用该组件并打印/导出 PDF。
        </span>
        <el-button size="small" @click="openCode(previewingMaterial)">查看代码</el-button>
      </div>
    </el-dialog>

    <el-dialog
      v-model="recordDialogVisible"
      :title="`生成记录 · ${activeRecord?.categoryLabel || '整套物料'}`"
      width="90%"
      top="4vh"
    >
      <div v-if="recordLoading" class="record-loading">正在加载记录...</div>
      <template v-else-if="activeRecord">
        <div class="record-detail-head">
          <div class="record-detail-meta">
            <span class="category-tag">
              {{ activeRecord.mode === 'suite' ? '整套物料' : activeRecord.categoryLabel }}
            </span>
            <span>模型：{{ activeRecord.modelUsed || '-' }}</span>
            <span>物料：{{ activeRecord.materials?.length || 0 }} 个</span>
            <span>时间：{{ formatTime(activeRecord.updateDate || activeRecord.createDate) }}</span>
            <span v-if="activeRecord.params?.style">风格：{{ activeRecord.params.style }}</span>
            <span v-if="activeRecord.params?.industry">行业：{{ activeRecord.params.industry }}</span>
            <span v-if="activeRecord.params?.role">职位：{{ activeRecord.params.role }}</span>
          </div>
          <div class="record-detail-actions">
            <el-button
              size="small"
              :disabled="publishBusy || !activeRecord.materials?.length"
              @click="publishRecordMaterials(activeRecord.recordId)"
            >
              发布记录中全部物料
            </el-button>
            <el-button
              size="small"
              :disabled="publishBusy"
              @click="loadRecordParams(activeRecord)"
            >
              载入配置重新生成
            </el-button>
            <el-button
              size="small"
              type="danger"
              plain
              :loading="deletingRecord"
              @click="deleteActiveRecord"
            >
              删除记录
            </el-button>
          </div>
        </div>
        <p v-if="activeRecord.warnings?.length" class="record-warnings">
          生成过程提示：{{ activeRecord.warnings.join('；') }}
        </p>
        <p v-if="activeRecord.error" class="job-error">
          {{ activeRecord.error }}
        </p>
        <div v-if="!activeRecord.materials?.length" class="records-empty">
          该记录没有可用物料（可能生成失败），可载入配置后重新生成。
        </div>
        <div v-else class="material-grid record-material-grid">
          <article
            v-for="item in activeRecord.materials"
            :key="item.id"
            class="material-card"
          >
            <div class="material-preview" @click="openPreview(item)">
              <div class="preview-a4-card">
                <iframe
                  :srcdoc="cleanPreviewSrcdoc(item.previewHtml)"
                  sandbox=""
                  title="物料 A4 预览"
                ></iframe>
              </div>
              <span class="preview-zoom">A4 简历页 · 点击放大预览</span>
            </div>
            <div class="material-body">
              <div class="material-head">
                <span class="category-tag">{{ item.categoryLabel || categoryLabel(item.category) }}</span>
                <span
                  v-if="activeRecord.publishedMaterialIds?.includes(item.id)"
                  class="published-tag"
                >
                  已提交发布
                </span>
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
                  @click="publishRecordMaterials(activeRecord.recordId, [item.id])"
                >
                  {{ activeRecord.publishedMaterialIds?.includes(item.id) ? '再次发布该物料' : '发布该物料' }}
                </el-button>
              </div>
            </div>
          </article>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="codeDialogVisible" :title="codeDialogTitle" width="80%" top="5vh">
      <el-tabs v-model="codeTab">
        <el-tab-pane label="Vue 组件" name="vue">
          <pre class="code-block">{{ codeDialogMaterial?.vue || '' }}</pre>
        </el-tab-pane>
        <el-tab-pane label="customCss" name="css">
          <pre class="code-block">{{ customCssText }}</pre>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { ElMessage, ElMessageBox } from 'element-plus';
  import {
    getMaterialStudioMetaAsync,
    generateMaterialSuitePlanAsync,
    generateMaterialStudioAsync,
    publishMaterialStudioAsync,
    getStudioPublishJobAsync,
    getMaterialStudioRecordsAsync,
    getMaterialStudioRecordAsync,
    deleteMaterialStudioRecordAsync,
    publishMaterialStudioRecordAsync
  } from '@/http/api/createTemplate';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import {
    templateStyleList,
    templateIndustryList,
    templatePostList
  } from '@/dictionary/createTemplate';

  const router = useRouter();
  const route = useRoute();

  const styleOptions = Array.from(
    new Set([
      ...templateStyleList,
      '极简商务',
      '科技感',
      '杂志编辑',
      '新中式',
      '温暖治愈',
      '高端质感',
      '医疗洁净',
      '学术严谨'
    ])
  );
  const industryOptions = templateIndustryList.map((item: any) => String(item.label));
  const extraRequirementOptions = [
    '布局尽量差异化，避免雷同',
    '不要圆角白卡 + 左侧竖线',
    '强化信息层级与留白',
    '使用大色块和强对比',
    '加入编号 / 角标元素',
    '尝试杂志 / 报纸排版',
    '优雅细线与衬线标题',
    '卡片 / 网格化布局',
    '时间轴 / 步骤条布局',
    '适合打印 / PDF 导出',
    '适合互联网 / 技术岗位',
    '适合应届生 / 校招',
    '突出数据与成果量化',
    '突出项目作品与链接',
    '适合医疗 / 教育等专业行业'
  ];
  const allPostOptions = Array.from(
    new Set(
      templatePostList.flatMap((item: any) => (Array.isArray(item.job) ? item.job : []))
    )
  ) as string[];
  const resolveRoleOptions = (industry: string) => {
    const matched = templatePostList.find((item: any) => item.title === industry);
    return matched?.job?.length ? matched.job : allPostOptions;
  };
  const defaultIndustry = industryOptions[1] || industryOptions[0] || '';
  const defaultRoleOptions = resolveRoleOptions(defaultIndustry);
  const defaultRole = defaultRoleOptions[0] || '';

  const categories = ref<any[]>([]);
  const aiStatus = reactive<{ available: boolean; models: any[]; defaultModel: string }>({
    available: false,
    models: [],
    defaultModel: ''
  });
  const publishConfig = reactive<any>({
    localExecutorAvailable: false,
    cloudExecutorAvailable: false,
    cloudExecutorRepo: '',
    agentTokenConfigured: false,
    prMode: true
  });

  const form = reactive({
    mode: 'single' as 'single' | 'suite',
    categoryId: 'work_experience',
    count: 1,
    style: styleOptions[0] || '',
    industry: defaultIndustry,
    role: defaultRole,
    model: '',
    creativity: 4,
    extraRequirements: [] as string[]
  });

  const roleOptions = computed(() => resolveRoleOptions(form.industry));
  const buildPromptText = () =>
    form.extraRequirements.length
      ? form.extraRequirements.join('；')
      : '';
  const handleIndustryChange = () => {
    const options = roleOptions.value;
    if (!options.includes(form.role)) {
      form.role = options[0] || '';
    }
  };
  watch(
    () => form.industry,
    () => handleIndustryChange()
  );

  const loadingMeta = ref(false);
  const generating = ref(false);
  const warnings = ref<string[]>([]);
  const materials = ref<any[]>([]);
  const generatedModel = ref('');
  const suiteSpec = ref<any>(null);
  const suiteProgressText = ref('');
  const suiteTotal = ref(0);
  const suiteFinishedCount = ref(0);
  const suiteDonePercent = computed(() =>
    suiteTotal.value
      ? Math.min(100, Math.round((suiteFinishedCount.value / suiteTotal.value) * 100))
      : 0
  );

  const previewDialogVisible = ref(false);
  const previewingMaterial = ref<any>(null);
  const previewScale = ref(0.72);
  const previewPaperStyle = computed(() => ({
    width: `${Math.round(794 * previewScale.value)}px`,
    height: `${Math.round(1123 * previewScale.value)}px`
  }));
  const previewIframeStyle = computed(() => ({
    transform: `scale(${previewScale.value})`
  }));
  const updatePreviewScale = () => {
    if (typeof window === 'undefined') return;
    const maxW = Math.min(window.innerWidth * 0.82, 1000) - 48;
    const maxH = window.innerHeight * 0.6;
    previewScale.value = Math.max(
      0.35,
      Math.min(1, maxW / 794, maxH / 1123)
    );
  };

  const codeDialogVisible = ref(false);
  const codeDialogMaterial = ref<any>(null);
  const codeTab = ref('vue');

  const publishJob = ref<any>(null);
  const publishPolling = ref(false);
  let publishTimer: ReturnType<typeof setTimeout> | null = null;
  const publishBusy = computed(
    () => Boolean(publishJob.value && !publishJob.value.finished)
  );

  const currentRecordKey = ref('');
  const records = ref<any[]>([]);
  const recordsLoading = ref(false);
  const recordDialogVisible = ref(false);
  const recordLoading = ref(false);
  const activeRecord = ref<any>(null);
  const deletingRecord = ref(false);
  const newRecordKey = () =>
    `matrec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const formatTime = (value: any) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(
      date.getHours()
    )}:${p(date.getMinutes())}`;
  };

  const currentCategory = computed(() =>
    categories.value.find((item) => item.id === form.categoryId)
  );

  const categoryLabel = (id: string) =>
    categories.value.find((item) => item.id === id)?.label || id;

  const codeDialogTitle = computed(() =>
    codeDialogMaterial.value
      ? `${codeDialogMaterial.value.categoryLabel || ''} · ${codeDialogMaterial.value.title || ''}`
      : '物料代码'
  );
  const customCssText = computed(() =>
    JSON.stringify(codeDialogMaterial.value?.customCss || [], null, 2)
  );

  const publishJobWaitingMerge = computed(
    () => publishJob.value?.job?.status === 'waiting_merge'
  );
  const publishJobDeploying = computed(() => {
    const stage = String(publishJob.value?.job?.stage || '').toLowerCase();
    return stage.includes('deploy') || stage === 'merged_waiting_deploy';
  });
  const publishJobHeadline = computed(() => {
    const p = publishJob.value;
    if (!p) return '';
    if (p.finished) {
      if (p.failed) return '物料发布失败';
      return p.job?.result?.deployed ? '物料已上线并注册到物料库' : '物料 PR 已创建，等待合并';
    }
    if (publishJobWaitingMerge.value) return '物料 PR 已创建，等待合并后自动部署上线';
    if (publishJobDeploying.value) return 'PR 已合并，正在自动构建并部署前端...';
    if (p.queuedLocally) return '正在写入 AI 物料并创建 PR...';
    return '任务已创建，等待构建代理处理...';
  });
  const jobLogsText = computed(() => {
    const logs = String(publishJob.value?.job?.logs || '');
    return logs
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(-10)
      .join('\n');
  });

  const loadMeta = async () => {
    loadingMeta.value = true;
    try {
      const res = normalizeApiResponse(await getMaterialStudioMetaAsync());
      if (res.status === 200 && res.data) {
        categories.value = Array.isArray(res.data.categories) ? res.data.categories : [];
        const ai = res.data.aiStatus || {};
        aiStatus.available = Boolean(ai.available);
        aiStatus.models = Array.isArray(ai.models) ? ai.models : [];
        aiStatus.defaultModel = String(ai.defaultModel || '');
        if (!form.model) {
          form.model = aiStatus.defaultModel || aiStatus.models[0]?.name || '';
        }
        if (categories.value.length && !currentCategory.value) {
          form.categoryId = categories.value[0].id;
        }
        const cfg = res.data.publishConfig || {};
        Object.assign(publishConfig, {
          localExecutorAvailable: Boolean(cfg.localExecutorAvailable),
          cloudExecutorAvailable: Boolean(cfg.cloudExecutorAvailable),
          cloudExecutorRepo: String(cfg.cloudExecutorRepo || ''),
          agentTokenConfigured: Boolean(cfg.agentTokenConfigured),
          prMode: cfg.prMode !== false
        });
      } else {
        ElMessage.error(res.message || '加载物料工坊配置失败');
      }
    } catch (error: any) {
      ElMessage.error(error?.message || '加载物料工坊配置失败');
    } finally {
      loadingMeta.value = false;
    }
  };

  const loadRecords = async () => {
    recordsLoading.value = true;
    try {
      const res = normalizeApiResponse(await getMaterialStudioRecordsAsync(20));
      if (res.status === 200 && Array.isArray(res.data)) {
        records.value = res.data;
      }
    } catch (_) {
      // 记录加载失败不阻塞生成功能
    } finally {
      recordsLoading.value = false;
    }
  };

  const openRecord = async (recordId: string) => {
    if (!recordId) return;
    recordDialogVisible.value = true;
    recordLoading.value = true;
    activeRecord.value = null;
    try {
      const res = normalizeApiResponse(await getMaterialStudioRecordAsync(recordId));
      if (res.status !== 200 || !res.data) {
        throw new Error(res.message || '加载生成记录失败');
      }
      activeRecord.value = res.data;
    } catch (error: any) {
      recordDialogVisible.value = false;
      ElMessage.error(error?.message || '加载生成记录失败');
    } finally {
      recordLoading.value = false;
    }
  };

  const deleteActiveRecord = async () => {
    if (!activeRecord.value?.recordId) return;
    try {
      await ElMessageBox.confirm(
        '删除后该记录中的物料方案（含预览与代码）将无法恢复，已发布到仓库的物料不受影响。确认删除？',
        '删除生成记录',
        { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' }
      );
    } catch (_) {
      return;
    }
    deletingRecord.value = true;
    try {
      const res = normalizeApiResponse(
        await deleteMaterialStudioRecordAsync(activeRecord.value.recordId)
      );
      if (res.status !== 200) {
        throw new Error(res.message || '删除生成记录失败');
      }
      ElMessage.success('生成记录已删除');
      recordDialogVisible.value = false;
      activeRecord.value = null;
      await loadRecords();
    } catch (error: any) {
      ElMessage.error(error?.message || '删除生成记录失败');
    } finally {
      deletingRecord.value = false;
    }
  };

  const applyRecordConfig = (record: any) => {
    if (!record) return;
    const params = record.params || {};
    form.mode = record.mode === 'suite' ? 'suite' : 'single';
    if (record.categoryId) form.categoryId = record.categoryId;
    if (params.style) form.style = params.style;
    if (params.industry) form.industry = params.industry;
    if (params.role) form.role = params.role;
    form.extraRequirements = params.prompt
      ? String(params.prompt)
          .split('；')
          .map((item) => item.trim())
          .filter((item) => extraRequirementOptions.includes(item))
      : [];
    if (params.creativity) form.creativity = Number(params.creativity) || 4;
    if (params.requestedModel) form.model = params.requestedModel;
    if (params.count) form.count = Math.min(3, Math.max(1, Number(params.count)));
  };

  const loadRecordParams = (record: any) => {
    if (!record) return;
    applyRecordConfig(record);
    recordDialogVisible.value = false;
    ElMessage.success('已载入该记录的生成配置，可直接点击生成');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const restoreRetryRecord = async () => {
    const recordId = String(route.query.retryRecord || '').trim();
    if (!recordId) return;
    try {
      const res = normalizeApiResponse(
        await getMaterialStudioRecordAsync(recordId)
      );
      if (res.status === 200 && res.data) {
        applyRecordConfig(res.data);
        if (res.data.mode === 'suite') {
          form.mode = 'suite';
        }
        ElMessage.info('已载入记录配置，可直接点击生成重新生成物料');
      } else {
        ElMessage.warning('未找到对应的生成记录，无法载入配置');
      }
    } catch (_) {
      ElMessage.warning('载入记录配置失败，请手动选择配置');
    }
  };

  const applyPublishJob = (data: any, sourceLabel = '物料') => {
    if (!data?.jobId) {
      throw new Error('创建 AI 物料发布任务失败');
    }
    publishJob.value = {
      jobId: data.jobId,
      job: data.job,
      queuedLocally: Boolean(data.queuedLocally),
      finished: false
    };
    ElMessage.success(
      data.executorMode === 'github'
        ? `已创建任务，云端执行器正在写入${sourceLabel}并创建 PR...`
        : data.queuedLocally
          ? `已创建任务，正在写入${sourceLabel}并创建 PR...`
          : '已创建任务，等待构建代理处理...'
    );
    startPublishPolling(data.jobId);
  };

  const publishRecordMaterials = async (
    recordId: string,
    materialIds?: string[]
  ) => {
    if (publishBusy.value) {
      ElMessage.warning('当前有物料正在发布，请等待任务完成');
      return;
    }
    if (!publishConfig.prMode) {
      ElMessage.warning('后端未开启 PR 模式，无法发布 AI 物料');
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
        throw new Error(res.message || '发布记录中的物料失败');
      }
      recordDialogVisible.value = false;
      applyPublishJob(res.data, '记录中的物料');
      loadRecords();
    } catch (error: any) {
      ElMessage.error(error?.message || '发布记录中的物料失败');
    }
  };

  const generateSuiteMaterials = async () => {
    if (!categories.value.length) {
      throw new Error('物料类型尚未加载完成');
    }
    warnings.value = [];
    materials.value = [];
    suiteSpec.value = null;
    suiteTotal.value = categories.value.length;
    suiteFinishedCount.value = 0;
    suiteProgressText.value = 'AI 正在设计整套物料统一视觉规范...';
    const recordKey = newRecordKey();
    currentRecordKey.value = recordKey;
    const planRes = normalizeApiResponse(
      await generateMaterialSuitePlanAsync({
        style: form.style,
        industry: form.industry,
        role: form.role,
        prompt: buildPromptText(),
        creativity: form.creativity,
        model: form.model || undefined
      })
    );
    if (planRes.status !== 200 || !planRes.data?.spec) {
      throw new Error(planRes.message || '生成统一设计系统失败');
    }
    suiteSpec.value = planRes.data.spec;
    generatedModel.value = planRes.data.model || form.model || '';
    const queue = [...categories.value];
    const results: any[] = [];
    const allWarnings: string[] = [];
    const worker = async () => {
      while (queue.length) {
        const cat = queue.shift();
        if (!cat) break;
        suiteProgressText.value = `正在生成 ${suiteFinishedCount.value + 1}/${suiteTotal.value}：${cat.label}...`;
        try {
          const res = normalizeApiResponse(
            await generateMaterialStudioAsync({
              categoryId: cat.id,
              mode: 'suite',
              recordKey,
              suiteName: suiteSpec.value?.name || '',
              count: 1,
              style: form.style,
              industry: form.industry,
              role: form.role,
              prompt: buildPromptText(),
              creativity: form.creativity,
              model: form.model || undefined,
              designSpec: suiteSpec.value
            })
          );
          if (res.status !== 200 || !Array.isArray(res.data?.materials)) {
            throw new Error(res.message || '生成失败');
          }
          results.push(...res.data.materials);
          if (Array.isArray(res.data.warnings) && res.data.warnings.length) {
            allWarnings.push(`${cat.label}：${res.data.warnings[0]}`);
          }
        } catch (error: any) {
          allWarnings.push(`${cat.label}：${error?.message || '生成失败'}`);
        } finally {
          suiteFinishedCount.value += 1;
          materials.value = results.slice();
          warnings.value = allWarnings.slice();
          loadRecords();
        }
      }
    };
    await Promise.all([worker(), worker()]);
    materials.value = results.slice();
    warnings.value = allWarnings.slice();
    loadRecords();
    if (!results.length) {
      throw new Error('整套物料生成失败，请检查 AI 模型配置后重试');
    }
    const specName = suiteSpec.value?.name || '统一设计系统';
    ElMessage.success(
      `整套物料生成完成：${results.length}/${suiteTotal.value} 个模块，设计系统「${specName}」，已保存到生成记录`
    );
  };

  const generateMaterials = async () => {
    if (generating.value) return;
    if (!aiStatus.available) {
      ElMessage.warning('后台尚未配置可用的 AI 模型');
      return;
    }
    generating.value = true;
    warnings.value = [];
    if (form.mode === 'suite') {
      try {
        await generateSuiteMaterials();
      } catch (error: any) {
        ElMessage.error(error?.message || '整套物料生成失败');
      } finally {
        generating.value = false;
        suiteProgressText.value = '';
      }
      return;
    }
    suiteSpec.value = null;
    const recordKey = newRecordKey();
    currentRecordKey.value = recordKey;
    try {
      const res = normalizeApiResponse(
        await generateMaterialStudioAsync({
          categoryId: form.categoryId,
          mode: 'single',
          recordKey,
          count: form.count,
          style: form.style,
          industry: form.industry,
          role: form.role,
          prompt: buildPromptText(),
          creativity: form.creativity,
          model: form.model || undefined
        })
      );
      if (res.status !== 200 || !Array.isArray(res.data?.materials)) {
        throw new Error(res.message || 'AI 生成物料失败');
      }
      materials.value = res.data.materials;
      generatedModel.value = res.data.model || form.model || '';
      warnings.value = Array.isArray(res.data.warnings) ? res.data.warnings : [];
      if (res.data.recordKey) currentRecordKey.value = res.data.recordKey;
      ElMessage.success(
        `已生成 ${materials.value.length} 个「${categoryLabel(res.data.categoryId || form.categoryId)}」物料方案，已保存到生成记录`
      );
    } catch (error: any) {
      ElMessage.error(error?.message || 'AI 生成物料失败');
    } finally {
      generating.value = false;
      loadRecords();
    }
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

  const openPreview = (item: any) => {
    if (!item) return;
    updatePreviewScale();
    previewingMaterial.value = item;
    previewDialogVisible.value = true;
  };

  const openCode = (item: any) => {
    if (!item) return;
    codeDialogMaterial.value = item;
    codeTab.value = 'vue';
    codeDialogVisible.value = true;
  };

  const stopPublishPolling = () => {
    publishPolling.value = false;
    if (publishTimer) {
      clearTimeout(publishTimer);
      publishTimer = null;
    }
  };

  const startPublishPolling = (jobId: string) => {
    stopPublishPolling();
    publishPolling.value = true;
    const poll = async () => {
      if (!publishPolling.value || !jobId) return;
      try {
        const res = normalizeApiResponse(await getStudioPublishJobAsync(jobId));
        if (res.status === 200 && res.data) {
          const currentJob = res.data.job || {};
          const wasWaiting = Boolean(publishJob.value?.waitingMergeNotified);
          publishJob.value = {
            ...(publishJob.value || {}),
            ...res.data,
            finished: ['succeeded', 'failed'].includes(currentJob.status)
          };
          if (currentJob.status === 'waiting_merge') {
            if (!wasWaiting) {
              publishJob.value = {
                ...publishJob.value,
                waitingMergeNotified: true
              };
              ElMessage.success(
                '物料 PR 已创建，请在 GitHub 合并；合并后将自动部署并注册物料'
              );
            }
            publishTimer = setTimeout(poll, 5000);
            return;
          }
          if (currentJob.status === 'succeeded') {
            stopPublishPolling();
            ElMessage.success(
              currentJob.result?.deployed
                ? 'AI 物料已自动部署并注册到物料库'
                : 'AI 物料任务已完成'
            );
            return;
          }
          if (currentJob.status === 'failed') {
            stopPublishPolling();
            ElMessage.error(currentJob.error || 'AI 物料发布失败');
            return;
          }
        }
      } catch (_) {
        // 网络短暂异常继续轮询
      }
      if (publishPolling.value) {
        publishTimer = setTimeout(poll, 2500);
      }
    };
    poll();
  };

  const publishMaterials = async (list: any[]) => {
    if (publishBusy.value) {
      ElMessage.warning('当前有物料正在发布，请等待任务完成');
      return;
    }
    if (!publishConfig.prMode) {
      ElMessage.warning('后端未开启 PR 模式，无法发布 AI 物料');
      return;
    }
    if (!list.length) return;
    try {
      const res = normalizeApiResponse(
        await publishMaterialStudioAsync({
          ...(currentRecordKey.value ? { recordKey: currentRecordKey.value } : {}),
          materials: list.map((item) => ({
            id: item.id,
            category: item.category,
            title: item.title,
            description: item.description,
            keywords: item.keywords,
            themeColor: item.themeColor,
            previewHtml: item.previewHtml,
            vue: item.vue,
            customCss: item.customCss
          }))
        })
      );
      if (res.status !== 200) {
        throw new Error(res.message || '创建 AI 物料发布任务失败');
      }
      applyPublishJob(res.data, '物料');
      loadRecords();
    } catch (error: any) {
      ElMessage.error(error?.message || '创建 AI 物料发布任务失败');
    }
  };

  const goTemplateStudio = () => router.push({ path: '/admin/templateStudio' });
  const goTemplateList = () => router.push({ path: '/admin/templateListNew' });

  onMounted(() => {
    loadMeta();
    loadRecords();
    restoreRetryRecord();
    window.addEventListener('resize', updatePreviewScale);
  });

  onBeforeUnmount(() => {
    stopPublishPolling();
    window.removeEventListener('resize', updatePreviewScale);
  });
</script>

<style scoped lang="scss">
  .material-studio-page {
    min-height: 100vh;
    padding: 28px clamp(16px, 3vw, 40px) 60px;
    background: linear-gradient(180deg, #f5f7fb 0%, #eef2f7 100%);
    box-sizing: border-box;
  }

  .studio-hero {
    display: flex;
    justify-content: space-between;
    gap: 24px;
    align-items: flex-end;
    padding: 28px 32px;
    border-radius: 20px;
    background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 58%, #2563eb 100%);
    color: #fff;
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16);

    h1 {
      margin: 10px 0 8px;
      font-size: 30px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    p {
      margin: 0;
      max-width: 760px;
      line-height: 1.7;
      color: rgba(255, 255, 255, 0.82);
      font-size: 14px;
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

  .studio-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 330px;
    gap: 22px;
    margin-top: 22px;
  }

  .studio-main {
    display: flex;
    flex-direction: column;
    gap: 22px;
    min-width: 0;
  }

  .studio-side {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .studio-card {
    background: #fff;
    border-radius: 18px;
    padding: 22px 24px;
    border: 1px solid #e5eaf2;
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
  }

  .mode-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 18px;
    padding: 12px 14px;
    border-radius: 12px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
  }

  .mode-label {
    font-size: 13px;
    font-weight: 700;
    color: #334155;
  }

  .mode-tip {
    font-size: 12px;
    color: #64748b;
    line-height: 1.5;
    flex: 1;
    min-width: 220px;
  }

  .suite-range {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .suite-chip {
    padding: 3px 9px;
    border-radius: 999px;
    background: #eef2ff;
    color: #4338ca;
    font-size: 12px;
    line-height: 1.5;
  }

  .suite-note {
    margin-top: 2px;
  }

  .suite-spec-card {
    margin-bottom: 16px;
    padding: 14px 16px;
    border-radius: 14px;
    background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%);
    border: 1px solid #dbe4f5;
  }

  .suite-spec-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;

    strong {
      margin-left: 8px;
      font-size: 15px;
      color: #0f172a;
    }
  }

  .suite-badge {
    padding: 3px 8px;
    border-radius: 999px;
    background: #1d4ed8;
    color: #fff;
    font-size: 11px;
    font-weight: 600;
  }

  .suite-concept {
    margin-left: 8px;
    font-size: 12px;
    color: #475569;
  }

  .suite-palette {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .palette-dot {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 1px solid rgba(15, 23, 42, 0.14);
  }

  .suite-line {
    margin: 8px 0 0;
    font-size: 12px;
    color: #475569;
    line-height: 1.6;
  }

  .suite-progress {
    margin-top: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    span {
      font-size: 12px;
      color: #1d4ed8;
    }
  }

  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 18px;

    h3 {
      margin: 0 0 6px;
      font-size: 18px;
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    p {
      margin: 0;
      font-size: 13px;
      color: #64748b;
    }
  }

  .step-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 34px;
    height: 24px;
    border-radius: 8px;
    background: #e0edff;
    color: #1d4ed8;
    font-size: 12px;
    font-weight: 700;
  }

  .config-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px 18px;
  }

  .form-field {
    display: flex;
    flex-direction: column;
    gap: 8px;

    label {
      font-size: 13px;
      font-weight: 600;
      color: #334155;

      em {
        color: #ef4444;
        font-style: normal;
      }
    }

    &.span-2 {
      grid-column: span 2;
    }
  }

  .studio-radio-group {
    display: inline-flex;
    align-items: center;
    flex-wrap: nowrap;
    width: auto;
    max-width: 100%;

    :deep(.el-radio-button) {
      flex: 0 0 auto;
      width: auto;
    }

    :deep(.el-radio-button__inner) {
      min-width: 62px;
      padding: 8px 16px;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }

  .count-radio-group {
    :deep(.el-radio-button__inner) {
      min-width: 72px;
    }
  }

  .field-tip {
    margin: 0;
    font-size: 12px;
    color: #64748b;
    line-height: 1.5;
  }

  .generate-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 20px;
  }

  .warn-text {
    color: #dc2626;
    font-size: 13px;
  }

  .tip-text {
    color: #64748b;
    font-size: 13px;
  }

  .warning-box {
    margin: 14px 0 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fff7ed;
    color: #b45309;
    font-size: 12px;
    line-height: 1.6;
  }

  .material-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 18px;
  }

  .material-card {
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    overflow: hidden;
    background: #fff;
    display: flex;
    flex-direction: column;
    transition: box-shadow 0.2s ease, transform 0.2s ease;

    &:hover {
      box-shadow: 0 12px 26px rgba(15, 23, 42, 0.1);
      transform: translateY(-1px);
    }
  }

  .material-preview {
    position: relative;
    height: 424px;
    padding: 14px 0;
    background: #e2e8f0;
    border-bottom: 1px solid #e2e8f0;
    cursor: zoom-in;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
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
      background: #fff;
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
    transition: opacity 0.2s ease;
  }

  .material-preview:hover .preview-zoom {
    opacity: 1;
  }

  .preview-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    margin-bottom: 12px;
    flex-wrap: wrap;
  }

  .preview-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 13px;
    color: #475569;
  }

  .a4-badge {
    padding: 3px 9px;
    border-radius: 999px;
    background: #ecfdf5;
    color: #047857;
    font-size: 12px;
    font-weight: 600;
  }

  .preview-scale-controls {
    font-size: 12px;
    color: #64748b;
  }

  .preview-stage {
    margin: 0 auto;
    max-height: 72vh;
    padding: 22px;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    background: #e2e8f0;
    overflow: auto;
    display: flex;
    justify-content: center;
    align-items: flex-start;
  }

  .preview-a4-paper {
    flex: 0 0 auto;
    background: #fff;
    overflow: hidden;
    border-radius: 3px;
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

  .preview-foot {
    margin-top: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    font-size: 12px;
    color: #64748b;
    line-height: 1.6;
  }

  .material-body {
    padding: 16px 18px 18px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    h4 {
      margin: 0;
      font-size: 16px;
      color: #0f172a;
    }

    p {
      margin: 0;
      font-size: 13px;
      color: #64748b;
      line-height: 1.6;
      min-height: 40px;
    }
  }

  .material-head {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: #64748b;
  }

  .category-tag {
    padding: 2px 8px;
    border-radius: 999px;
    background: #eef2ff;
    color: #4338ca;
    font-weight: 600;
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
      font-size: 12px;
    }
  }

  .material-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 6px;
  }

  .job-status {
    padding: 4px 10px;
    border-radius: 999px;
    background: #eef2ff;
    color: #1d4ed8;
    font-size: 12px;
    font-weight: 600;
  }

  .job-error {
    color: #dc2626;
    font-size: 13px;
    margin: 14px 0 0;
  }

  .job-warn {
    margin: 14px 0 0;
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
  }

  .job-meta {
    margin: 10px 0 0;
    font-size: 12px;
    color: #64748b;
    word-break: break-all;
  }

  .job-success {
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: #ecfdf5;
    color: #047857;
    font-size: 13px;
  }

  .job-logs {
    margin: 14px 0 0;
    max-height: 220px;
    overflow: auto;
    padding: 12px 14px;
    border-radius: 10px;
    background: #0f172a;
    color: #cbd5e1;
    font-size: 12px;
    line-height: 1.65;
    white-space: pre-wrap;
    word-break: break-all;
  }

  .side-card {
    h3 {
      margin: 0 0 14px;
      font-size: 16px;
      color: #0f172a;
    }
  }

  .flow-list {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    color: #475569;

    li {
      line-height: 1.5;
    }

    strong {
      display: block;
      color: #0f172a;
      font-size: 13px;
    }

    span {
      font-size: 12px;
      color: #64748b;
    }
  }

  .executor-status {
    padding: 10px 12px;
    border-radius: 10px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    font-size: 12px;
    line-height: 1.6;
    color: #64748b;
    margin-bottom: 10px;

    &.ok {
      background: #eff6ff;
      border-color: #bfdbfe;
      color: #1d4ed8;
    }
  }

  .side-tip {
    margin: 4px 0 0;
    font-size: 12px;
    line-height: 1.7;
    color: #64748b;
  }

  .records-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;

    h3 {
      margin: 0;
    }
  }

  .records-tip {
    margin: 0 0 12px;
  }

  .records-empty {
    padding: 14px 10px;
    border-radius: 10px;
    background: #f8fafc;
    color: #94a3b8;
    font-size: 12px;
    text-align: center;
  }

  .records-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 360px;
    overflow: auto;
  }

  .record-item {
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    cursor: pointer;
    transition: border-color 0.2s ease, background 0.2s ease;

    &:hover {
      border-color: #93c5fd;
      background: #eff6ff;
    }
  }

  .record-item-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 5px;

    strong {
      font-size: 13px;
      color: #0f172a;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .record-status {
    flex: 0 0 auto;
    padding: 2px 7px;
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

  .record-item-meta {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    color: #64748b;
    line-height: 1.6;
  }

  .published-tag {
    padding: 2px 7px;
    border-radius: 999px;
    background: #dcfce7;
    color: #15803d;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }

  .record-loading {
    padding: 30px 0;
    text-align: center;
    color: #64748b;
    font-size: 13px;
  }

  .record-detail-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 12px;
  }

  .record-detail-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
    font-size: 12px;
    color: #475569;
  }

  .record-detail-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .record-warnings {
    margin: 0 0 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fff7ed;
    color: #b45309;
    font-size: 12px;
    line-height: 1.6;
  }

  .record-material-grid {
    max-height: 68vh;
    overflow: auto;
    padding-right: 4px;
  }

  .code-block {
    margin: 0;
    padding: 16px;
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

  @media (max-width: 1100px) {
    .studio-layout {
      grid-template-columns: 1fr;
    }

    .studio-hero {
      flex-direction: column;
      align-items: flex-start;
    }
  }

  @media (max-width: 720px) {
    .config-grid {
      grid-template-columns: 1fr;
    }

    .form-field.span-2 {
      grid-column: span 1;
    }
  }
</style>
