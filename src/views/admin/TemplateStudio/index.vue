<template>
  <div class="template-studio-page">
    <div class="studio-hero">
      <div class="hero-copy">
        <div class="hero-badge">
          <el-icon><MagicStick /></el-icon>
          <span>Template Studio · 网页版</span>
        </div>
        <h2>在线创建简历模板</h2>
        <p>
          无需在本地运行命令：既可选择版式、配色、字体与职业内容快速生成，
          也可以接入 AI 原创配色、标题与全行业岗位内容，实时预览并一键上架模板库。
        </p>
        <div class="hero-stats">
          <div class="hero-stat">
            <strong>{{ archetypeList.length }}</strong>
            <span>版式原型</span>
          </div>
          <div class="hero-stat">
            <strong>{{ paletteList.length }}</strong>
            <span>主题配色</span>
          </div>
          <div class="hero-stat">
            <strong>{{ typographyList.length }}</strong>
            <span>字体风格</span>
          </div>
          <div class="hero-stat">
            <strong>12000</strong>
            <span>预设组合</span>
          </div>
        </div>
      </div>
      <div class="hero-actions">
        <el-button @click="goTemplateList">
          <el-icon><FolderOpened /></el-icon>
          <span>模板列表</span>
        </el-button>
        <el-button type="primary" plain @click="randomPreset">
          <el-icon><Refresh /></el-icon>
          <span>随机灵感</span>
        </el-button>
      </div>
    </div>

    <div v-if="baseError" class="studio-error">
      <el-alert type="error" :closable="false" show-icon :title="baseError" />
      <el-button type="primary" @click="reloadBaseTemplates">重新加载</el-button>
    </div>

    <div class="studio-layout">
      <div class="studio-config">
        <!-- AI 创意定制 -->
        <section class="studio-card ai-card">
          <div class="ai-card-head">
            <div>
              <h3>
                <span class="step-index ai-step">AI</span>
                AI 创意定制
                <span class="ai-new-badge">NEW</span>
              </h3>
              <p>
                输入任意行业与职业，AI 原创生成配色方案、模板标题、设计理念与岗位专属示例内容，
                让模板更有创意、覆盖全行业职业，并降低与模板库的重复率
              </p>
            </div>
            <span class="ai-status-pill" :class="{ ready: aiStatus.available }">
              <i></i>
              {{ aiStatus.available ? `已接入 ${aiStatus.models.length} 个模型` : '未配置模型' }}
            </span>
          </div>

          <div v-if="!aiStatus.available && !aiStatusLoading" class="ai-unavailable">
            <el-icon><InfoFilled /></el-icon>
            <span>
              后台「AI 管理 → AI 模型列表」尚未配置可用的模型 API Key，配置后即可使用 AI 创意生成。
            </span>
            <el-button size="small" text type="primary" :loading="aiStatusLoading" @click="loadAiStatus">
              重新检测
            </el-button>
          </div>

          <div class="ai-form">
            <div class="form-field">
              <label>目标行业</label>
              <el-select
                v-model="aiForm.industry"
                filterable
                allow-create
                default-first-option
                placeholder="选择或输入任意行业"
              >
                <el-option v-for="item in aiIndustryOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </div>
            <div class="form-field">
              <label>目标职位</label>
              <el-select
                v-model="aiForm.role"
                filterable
                allow-create
                default-first-option
                placeholder="选择或输入任意职位"
              >
                <el-option v-for="item in aiRoleOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </div>
            <div class="form-field">
              <label>工作年限</label>
              <el-input-number
                v-model="aiForm.years"
                :min="0"
                :max="40"
                controls-position="right"
                style="width: 100%"
              />
            </div>
            <div class="form-field">
              <label>风格倾向</label>
              <el-select
                v-model="aiForm.stylePreference"
                filterable
                allow-create
                default-first-option
                placeholder="选择或输入风格"
              >
                <el-option
                  v-for="item in aiStylePreferences"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
            <div class="form-field">
              <label>AI 模型</label>
              <el-select
                v-model="aiForm.model"
                :disabled="!aiStatus.available"
                placeholder="默认可用模型"
              >
                <el-option
                  v-for="model in aiStatus.models"
                  :key="model.name"
                  :label="model.isFree ? `${model.name}（免费）` : model.name"
                  :value="model.name"
                />
              </el-select>
            </div>
            <div class="form-field creativity-field">
              <label>创意强度 <strong>{{ aiForm.creativity }}/5</strong></label>
              <el-slider
                v-model="aiForm.creativity"
                :min="1"
                :max="5"
                :step="1"
                show-stops
                :disabled="!aiStatus.available"
              />
            </div>
            <div class="form-field span-2">
              <label>创意描述（可选）</label>
              <el-input
                v-model="aiForm.prompt"
                type="textarea"
                :autosize="{ minRows: 2, maxRows: 3 }"
                maxlength="300"
                show-word-limit
                placeholder="例如：适合新能源汽车研发工程师，蓝金配色带一点未来科技感；或：国风典雅、留白充足，适合高校教师"
              />
            </div>
          </div>

          <div class="ai-actions">
            <el-button
              type="primary"
              class="ai-generate-btn"
              size="large"
              :loading="aiLoading"
              :disabled="!aiStatus.available"
              @click="generateAiPlan"
            >
              <el-icon v-if="!aiLoading"><MagicStick /></el-icon>
              <span>{{ aiPlan ? '再生成一版 AI 方案' : 'AI 生成创意模板方案' }}</span>
            </el-button>
            <el-button v-if="aiPlan" size="large" @click="clearAiDesign">
              清除 AI 方案，回到预设
            </el-button>
            <span class="ai-actions-tip">生成后会自动应用到右侧预览，可继续微调或直接发布</span>
          </div>

          <div v-if="aiLoading" class="ai-loading-tip">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>
              AI 正在构思原创配色、模板标题与「{{ aiForm.industry }} / {{ aiForm.role }}」专属内容，
              通常需要 20-90 秒，请耐心等待...
            </span>
          </div>

          <div v-if="aiError" class="ai-error">
            <el-icon><WarningFilled /></el-icon>
            <span>{{ aiError }}</span>
          </div>

          <div v-if="aiPlan" class="ai-result">
            <div class="ai-result-head">
              <div class="ai-result-title">
                <span class="ai-tag">AI 原创方案</span>
                <strong>{{ aiPlan.title }}</strong>
              </div>
              <span class="ai-model-label">模型：{{ aiPlan.modelUsed || aiForm.model || '-' }}</span>
            </div>
            <p class="ai-concept">{{ aiPlan.designConcept }}</p>
            <div class="ai-result-grid">
              <div class="ai-palette">
                <template v-for="(value, key) in aiPlan.palette" :key="key">
                  <span
                    v-if="key !== 'name'"
                    class="ai-swatch"
                    :title="`${key}: ${value}`"
                  >
                    <i :style="{ backgroundColor: String(value) }"></i>
                    <em>{{ key }}</em>
                  </span>
                </template>
              </div>
              <div class="ai-result-meta">
                <span>配色：{{ aiPlan.palette?.name }}</span>
                <span v-if="aiLayoutSummary">版式：{{ aiLayoutSummary }}</span>
                <span>示例内容：{{ aiPlan.content?.targetRole }} · {{ aiPlan.content?.name }}</span>
                <span v-if="aiPlan.keywords?.length">关键词：{{ aiPlan.keywords.join(' / ') }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 版式原型 -->
        <section class="studio-card">
          <div class="card-head">
            <div>
              <h3><span class="step-index">01</span>版式原型</h3>
              <p>选择简历整体结构与排版布局，共 {{ filteredArchetypes.length }} 个可选版式</p>
            </div>
            <el-input
              v-model="archetypeKeyword"
              class="archetype-search"
              placeholder="搜索版式 / 分类"
              clearable
              size="small"
            />
          </div>
          <div class="archetype-grid">
            <button
              v-for="item in filteredArchetypes"
              :key="item.id"
              type="button"
              class="archetype-item"
              :class="{ active: form.archetypeId === item.id }"
              @click="selectArchetype(item)"
            >
              <div class="archetype-top">
                <strong>{{ item.label }}</strong>
                <span class="archetype-cat">{{ item.category }}</span>
              </div>
              <p>{{ item.description }}</p>
              <span class="archetype-meta">{{ item.templateStyle }} · {{ item.templateUse }}</span>
            </button>
          </div>
          <div v-if="!filteredArchetypes.length" class="mini-empty">没有匹配的版式原型</div>
        </section>

        <!-- 配色 -->
        <section class="studio-card">
          <div class="card-head">
            <div>
              <h3><span class="step-index">02</span>主题配色</h3>
              <p>
                当前配色：{{ paletteSectionTitle }}
                <template v-if="form.variantAttempt > 0">
                  · 已启用自动变体 #{{ form.variantAttempt }}
                </template>
              </p>
            </div>
            <div class="card-head-actions">
              <el-button size="small" @click="applyVariantPalette">
                <el-icon><MagicStick /></el-icon>
                <span>{{ form.variantAttempt > 0 ? '再换一版' : '生成配色变体' }}</span>
              </el-button>
              <el-button
                v-if="form.variantAttempt > 0"
                size="small"
                text
                type="primary"
                @click="form.variantAttempt = 0"
              >
                恢复预设
              </el-button>
            </div>
          </div>
          <div class="palette-grid">
            <button
              v-if="customPalette"
              type="button"
              class="palette-item ai-palette-item"
              :class="{ active: useAiPalette }"
              :title="`AI 原创配色：${customPalette.name}`"
              @click="useCustomPalette"
            >
              <span class="palette-swatches">
                <i :style="{ backgroundColor: customPalette.primary }"></i>
                <i :style="{ backgroundColor: customPalette.accent }"></i>
                <i :style="{ backgroundColor: customPalette.gold }"></i>
                <i :style="{ backgroundColor: customPalette.paper }"></i>
              </span>
              <span class="palette-name">AI · {{ customPalette.name }}</span>
            </button>
            <button
              v-for="item in paletteList"
              :key="item.id"
              type="button"
              class="palette-item"
              :class="{ active: !useAiPalette && form.paletteId === item.id }"
              :title="item.id"
              @click="selectPalette(item.id)"
            >
              <span class="palette-swatches">
                <i :style="{ backgroundColor: item.primary }"></i>
                <i :style="{ backgroundColor: item.accent }"></i>
                <i :style="{ backgroundColor: item.gold }"></i>
                <i :style="{ backgroundColor: item.paper }"></i>
              </span>
              <span class="palette-name">{{ item.name }}</span>
            </button>
          </div>
        </section>

        <!-- 字体 -->
        <section class="studio-card">
          <div class="card-head">
            <div>
              <h3><span class="step-index">03</span>字体风格</h3>
              <p>当前字体：{{ selectedPreset?.typography?.name || '-' }} · {{ selectedPreset?.typography?.description || '' }}</p>
            </div>
          </div>
          <div class="typography-grid">
            <button
              v-for="item in typographyList"
              :key="item.id"
              type="button"
              class="typography-item"
              :class="{ active: form.typographyId === item.id }"
              @click="form.typographyId = item.id"
            >
              <strong>{{ item.name }}</strong>
              <span>{{ item.description }}</span>
            </button>
          </div>
        </section>

        <!-- 内容来源 -->
        <section class="studio-card">
          <div class="card-head">
            <div>
              <h3><span class="step-index">04</span>示例内容</h3>
              <p>
                模板内预置的示例简历内容：职业内容库覆盖常见行业与 76 个职业；
                其他细分职业可使用上方「AI 创意定制」自动生成专属内容
              </p>
            </div>
          </div>
          <div class="content-mode-row">
            <button
              type="button"
              class="mode-chip"
              :class="{ active: form.contentMode === 'library' }"
              @click="form.contentMode = 'library'"
            >
              职业内容库
            </button>
            <button
              type="button"
              class="mode-chip"
              :class="{ active: form.contentMode === 'default' }"
              @click="form.contentMode = 'default'"
            >
              通用示例内容
            </button>
            <button
              type="button"
              class="mode-chip ai-mode-chip"
              :class="{ active: form.contentMode === 'ai', ready: !!aiContent }"
              @click="selectAiContentMode"
            >
              AI 定制内容
              <i v-if="aiContent"></i>
            </button>
          </div>
          <div v-if="form.contentMode === 'library'" class="content-form">
            <div class="form-field">
              <label>所属行业</label>
              <el-select v-model="form.industryId" filterable placeholder="选择行业">
                <el-option
                  v-for="industry in industries"
                  :key="industry.id"
                  :label="industry.name"
                  :value="industry.id"
                />
              </el-select>
            </div>
            <div class="form-field">
              <label>目标职业</label>
              <el-select v-model="form.roleId" filterable placeholder="选择职业">
                <el-option
                  v-for="role in roleOptions"
                  :key="role.id"
                  :label="role.title"
                  :value="role.id"
                />
              </el-select>
            </div>
            <div class="form-field">
              <label>工作年限</label>
              <el-select v-model="form.years" placeholder="选择年限">
                <el-option
                  v-for="item in experienceOptions"
                  :key="item.id"
                  :label="item.label"
                  :value="item.years"
                />
              </el-select>
            </div>
          </div>
          <div v-else-if="form.contentMode === 'default'" class="content-summary">
            使用内置的产品经理通用示例内容，适合快速查看版式与配色效果。
          </div>
          <div v-if="selectedPreset" class="content-summary">
            当前示例：{{ contentSummary }}
          </div>
          <div v-if="form.contentMode === 'ai' && aiPlan" class="content-summary ai-content-summary">
            AI 已按「{{ aiPlan.templateIndustry || aiForm.industry }} / {{ aiPlan.content?.targetRole || aiForm.role }}」生成岗位专属示例内容，
            包含工作经历、项目、技能与自我评价；可在右侧预览查看实际排版效果。
          </div>
        </section>

        <!-- 发布信息 -->
        <section class="studio-card">
          <div class="card-head">
            <div>
              <h3><span class="step-index">05</span>发布信息</h3>
              <p>这些信息会展示在模板列表与筛选条件中</p>
            </div>
          </div>
          <div class="publish-form">
            <div class="form-field span-2">
              <label>模板名称 <em>*</em></label>
              <el-input
                v-model="form.templateTitle"
                maxlength="60"
                show-word-limit
                placeholder="请输入模板名称"
                @input="onTitleInput"
              />
            </div>
            <div class="form-field">
              <label>模板风格</label>
              <el-select
                v-model="form.templateStyle"
                filterable
                allow-create
                default-first-option
                placeholder="选择或输入风格"
                @change="publishTouched.style = true"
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
              <label>适用场景</label>
              <el-select
                v-model="form.templateUse"
                filterable
                allow-create
                default-first-option
                placeholder="选择或输入用途"
                @change="publishTouched.use = true"
              >
                <el-option
                  v-for="item in useOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
            <div class="form-field">
              <label>所属行业</label>
              <el-select
                v-model="form.templateIndustry"
                filterable
                allow-create
                default-first-option
                placeholder="选择或输入行业"
                @change="publishTouched.industry = true"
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
                v-model="form.templatePost"
                filterable
                allow-create
                default-first-option
                placeholder="选择或输入职位"
                @change="publishTouched.post = true"
              >
                <el-option
                  v-for="item in postOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </div>
            <div class="form-field span-2">
              <label>发布状态</label>
              <el-radio-group v-model="form.templateStatus">
                <el-radio-button :value="1" :label="1">立即上架</el-radio-button>
                <el-radio-button :value="3" :label="3">待审核草稿</el-radio-button>
              </el-radio-group>
            </div>
          </div>
          <div v-if="aiPlan" class="studio-note">
            <el-icon><InfoFilled /></el-icon>
            <span>
              AI 创意方案只会自动填充你尚未手动修改的发布信息；你手动改过的模板名称、风格、场景、行业、职位会被保留，
              不会被 AI 重新生成或切换版式时覆盖。
            </span>
          </div>
          <div class="studio-note">
            <el-icon><InfoFilled /></el-icon>
            <span>
              发布时可选择「生成全新物料组件」：系统将自动生成 Vue 组件、schema、customCSS、缩略图与注册代码，
              并按配置自动构建部署前端；未开启全新物料时使用现有物料，并立即启用动态 SEO 直出页与动态 sitemap。
            </span>
          </div>
        </section>
      </div>

      <!-- 右侧预览与发布 -->
      <aside class="studio-preview-panel">
        <section class="studio-card preview-card">
          <div class="card-head">
            <div>
              <h3><span class="step-index">Live</span>实时预览</h3>
              <p>
                {{ previewTitleLabel }}
                <template v-if="generatedResult">
                  · {{ layoutLabel }}
                </template>
              </p>
            </div>
            <el-button
              size="small"
              :loading="generating"
              @click="generateNow"
            >
              <el-icon><Refresh /></el-icon>
              <span>刷新</span>
            </el-button>
          </div>

          <div class="preview-stage">
            <div v-if="baseLoading || (generating && !generatedResult)" class="preview-placeholder">
              <el-icon class="is-loading" :size="30"><Loading /></el-icon>
              <p>{{ baseLoading ? '正在加载基准模板数据...' : '正在生成模板预览...' }}</p>
            </div>
            <div v-else-if="!generatedResult" class="preview-placeholder">
              <el-icon :size="34"><Picture /></el-icon>
              <p>{{ generateError || '选择左侧配置后将自动生成预览' }}</p>
              <el-button type="primary" plain size="small" @click="generateNow">立即生成</el-button>
            </div>
            <div v-show="generatedResult" class="preview-stage-inner" :class="{ 'is-loading': generating }">
              <StudioPreview
                ref="previewRef"
                :render-key="renderKey"
                :ready="previewReady"
              />
            </div>
            <div v-if="generatedResult && generating" class="preview-overlay">
              <el-icon class="is-loading" :size="24"><Loading /></el-icon>
              <span>生成中...</span>
            </div>
          </div>

          <div class="generated-meta">
            <div class="meta-item">
              <span>模板 JSON</span>
              <strong>{{ generatedResult ? jsonSizeText : '-' }}</strong>
            </div>
            <div class="meta-item">
              <span>模块数量</span>
              <strong>{{ generatedResult?.template?.componentsTree?.length || 0 }} 个</strong>
            </div>
            <div class="meta-item">
              <span>内容角色</span>
              <strong>{{ generatedResult?.content?.targetRole || '-' }}</strong>
            </div>
            <div class="meta-item">
              <span>侧栏/顺序</span>
              <strong>{{ layoutLabel }}</strong>
            </div>
          </div>
        </section>

        <section class="studio-card cover-card">
          <div class="card-head">
            <div>
              <h3>模板封面</h3>
              <p>用于模板列表展示，自动裁剪为 3:4</p>
            </div>
            <div class="cover-actions">
              <el-button
                size="small"
                :loading="coverCapturing"
                :disabled="!generatedResult || generating"
                @click="captureCover"
              >
                <el-icon><Camera /></el-icon>
                <span>生成封面</span>
              </el-button>
              <el-upload
                :auto-upload="false"
                :show-file-list="false"
                accept="image/*"
                :on-change="handleManualCover"
              >
                <el-button size="small" text type="primary">上传封面</el-button>
              </el-upload>
            </div>
          </div>
          <div class="cover-preview-row">
            <div class="cover-preview-box" :class="{ 'has-cover': !!coverDataUrl }">
              <img v-if="coverDataUrl" :src="coverDataUrl" alt="模板封面" />
              <div v-else class="cover-empty">
                <el-icon :size="26"><PictureRounded /></el-icon>
                <span>尚未生成封面</span>
              </div>
            </div>
            <div class="cover-info">
              <p v-if="coverDataUrl">
                {{ coverUploadedUrl ? '封面已上传，可直接发布' : '封面已生成，发布时会自动上传' }}
              </p>
              <p v-else>点击「生成封面」自动截取简历首屏；也可以上传自己的图片。</p>
              <p v-if="coverError" class="cover-error">{{ coverError }}</p>
              <p class="cover-tip">建议：先确认预览排版无误后，再发布或保存到编辑器。</p>
            </div>
          </div>
        </section>

        <section class="studio-card publish-card">
          <template v-if="publishedResult">
            <div class="publish-success">
              <el-icon :size="26" color="#16a34a"><CircleCheckFilled /></el-icon>
              <div>
                <strong>模板已{{ publishedResult.status === 1 ? '上架' : '保存为草稿' }}</strong>
                <p>{{ publishedResult.title }}</p>
              </div>
            </div>
            <div class="publish-success-actions">
              <el-button size="small" @click="goTemplateList">返回模板列表</el-button>
              <el-button
                size="small"
                type="primary"
                @click="openEditor(publishedResult.id)"
              >
                进入编辑器继续调整
              </el-button>
              <el-button
                v-if="publishedResult.status === 1"
                size="small"
                text
                type="primary"
                @click="previewPublished"
              >
                新窗口预览
              </el-button>
              <el-button
                v-if="publishedResult.seoPath"
                size="small"
                text
                type="primary"
                @click="openPublishedSeoPage"
              >
                打开 SEO 页面
              </el-button>
            </div>
          </template>
          <template v-else>
            <div class="publish-summary">
              <div class="summary-line">
                <span>即将创建</span>
                <strong>{{ form.templateTitle || '未命名模板' }}</strong>
              </div>
              <div class="summary-line">
                <span>发布状态</span>
                <strong>{{ form.templateStatus === 1 ? '立即上架（前台可见）' : '待审核草稿' }}</strong>
              </div>
              <div class="summary-line">
                <span>{{ aiPlan ? 'AI 方案' : '预设 ID' }}</span>
                <code>{{ aiPlan ? `${aiPlan.palette?.name || '原创配色'} · ${aiPlan.title}` : presetId }}</code>
              </div>
            </div>

            <div class="material-options">
              <el-checkbox
                v-model="needNewMaterials"
                class="material-check"
                :disabled="!publishConfig.gitPushEnabled"
              >
                生成全新物料组件（独立 Vue 物料，与本地 CLI 等效）
              </el-checkbox>
              <template v-if="needNewMaterials">
                <div class="material-sub">
                  <el-checkbox
                    v-if="!publishConfig.prMode"
                    v-model="autoDeploy"
                    :disabled="!publishConfig.autoDeployEnabled"
                  >
                    完成后自动构建并部署前端
                  </el-checkbox>
                  <p v-if="publishConfig.prMode">
                    PR 模式：将自动生成新的 Vue 模块物料、schema、customCSS、缩略图并注册到编辑器，
                    提交到新分支并自动创建 GitHub PR，不会直接推送主分支或自动部署；
                    合并 PR 并部署前端后再上架模板。
                  </p>
                  <p v-else>
                    将自动生成新的 Vue 模块物料、schema、customCSS、缩略图并注册到编辑器，
                    先自动提交并推送到代码仓库，再按勾选执行前端构建部署。
                  </p>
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
                              : '未配置本地前端目录、GitHub 执行器或构建代理令牌'
                      }}
                    </span>
                    <span v-if="!publishConfig.prMode && !publishConfig.autoDeployEnabled">
                      · 后端已关闭自动部署，将只生成并校验构建
                    </span>
                  </div>
                  <div
                    class="executor-status"
                    :class="{ ok: publishConfig.gitPushEnabled }"
                  >
                    <span v-if="publishConfig.gitPushEnabled && publishConfig.prMode">
                      代码仓库：将自动创建功能分支并创建 {{ publishConfig.prProvider === 'github' ? 'GitHub' : '' }} PR（{{ publishConfig.gitRemote || 'origin' }}；需配置 Token）
                    </span>
                    <span v-else-if="publishConfig.gitPushEnabled">
                      代码仓库：将自动提交并推送到 {{ publishConfig.gitRemote || 'origin' }}（要求工作区干净且与远程分支同步）
                    </span>
                    <span v-else>
                      代码仓库：后端已关闭 TEMPLATE_STUDIO_GIT_PUSH，无法持久化全新物料，暂不可发布
                    </span>
                  </div>
                </div>
              </template>
              <div v-else class="material-sub is-seo">
                使用现有物料：发布后立即生效，并自动启用动态 SEO 直出页与动态 sitemap。
              </div>
            </div>

            <div
              v-if="publishJob"
              class="publish-job-box"
              :class="{
                'is-failed': publishJob.failed,
                'is-success': publishJob.finished && !publishJob.failed
              }"
            >
              <div class="job-head">
                <strong>{{ publishJobHeadline }}</strong>
                <span class="job-status">{{ publishJob.job?.stage || publishJob.status || 'pending' }}</span>
              </div>
              <el-progress
                :percentage="Number(publishJob.job?.progress || (publishJob.finished ? 100 : 5))"
                :status="publishJob.failed ? 'exception' : publishJob.finished ? 'success' : undefined"
                :stroke-width="6"
              />
              <p v-if="publishJob.job?.error || publishJob.error" class="job-error">
                {{ publishJob.job?.error || publishJob.error }}
              </p>
              <p
                v-else-if="publishJob.job?.result?.git?.prUrl && (publishJobWaitingMerge || publishJobDeploying || publishJob.job?.result?.prPendingMerge)"
                class="job-warn"
              >
                <template v-if="publishJobWaitingMerge || publishJob.job?.result?.prPendingMerge">
                  GitHub PR 已创建：
                  <a
                    :href="publishJob.job.result.git.prUrl"
                    target="_blank"
                    rel="noopener"
                  >
                    PR #{{ publishJob.job.result.git.prNumber }} · 查看 PR
                  </a>
                  ，请在 GitHub 合并该 PR；合并后会自动构建部署前端并上架模板，无需手动操作。
                </template>
                <template v-else>
                  PR 已合并，GitHub Actions 正在自动构建并部署前端，完成后会自动上架模板。
                </template>
              </p>
              <p
                v-else-if="publishJob.finished && (publishJob.waitingDeploy || publishJob.job?.result?.needsDeploy)"
                class="job-warn"
              >
                全新物料已生成{{ publishJob.job?.result?.verifyBuildPassed ? '并通过构建校验' : '' }}，
                但尚未部署前端；请执行前端部署后再将模板上架。
              </p>
              <p v-if="publishJob.job?.result?.git?.pushed" class="job-meta">
                源码已{{ publishJob.job.result.git.mode === 'pr' ? '推送功能分支' : '提交并推送' }}：
                {{ publishJob.job.result.git.branch }} @
                {{ publishJob.job.result.git.commitShort }}（{{ publishJob.job.result.git.remote }}）
              </p>
              <p v-else-if="publishJob.job?.result?.manifest" class="job-meta">
                已生成 {{ publishJob.job.result.manifest.modules?.length || 0 }} 个模块物料 +
                {{ publishJob.job.result.manifest.titles?.length || 0 }} 个标题物料
              </p>
              <pre v-if="jobLogsText" class="job-logs">{{ jobLogsText }}</pre>
              <div v-if="publishJob.finished" class="job-actions">
                <el-button size="small" @click="goTemplateList">返回模板列表</el-button>
              </div>
            </div>

            <div class="publish-buttons">
              <el-button
                type="primary"
                size="large"
                class="publish-main-btn"
                :loading="publishing"
                :disabled="!generatedResult || generating || (publishJob && !publishJob.finished)"
                @click="publishTemplate('publish')"
              >
                {{
                  publishing
                    ? '正在提交...'
                    : needNewMaterials
                      ? form.templateStatus === 1
                        ? '生成全新物料并发布上架'
                        : '生成全新物料并保存草稿'
                      : form.templateStatus === 1
                        ? '发布并上架模板'
                        : '保存为待审核草稿'
                }}
              </el-button>
              <el-button
                size="large"
                :loading="savingDraft"
                :disabled="!generatedResult || generating || (publishJob && !publishJob.finished)"
                @click="publishTemplate('draft')"
              >
                {{ needNewMaterials ? '生成全新物料草稿' : '保存草稿并进入编辑器' }}
              </el-button>
            </div>
          </template>
        </section>
      </aside>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import {
    Camera,
    CircleCheckFilled,
    FolderOpened,
    InfoFilled,
    Loading,
    MagicStick,
    Picture,
    PictureRounded,
    Refresh
  } from '@element-plus/icons-vue';
  import StudioPreview from './StudioPreview.vue';
  import moduleComponents from '@/views/createTemplate/designer/utils/registerModules';
  import pageComponents from '@/views/createTemplate/designer/utils/registerPages';
  import appStore from '@/store';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import {
    getTemplateStyleListAsync,
    templateAddAsync,
    templateStyleAddAsync,
    getStudioAiStatusAsync,
    generateStudioAiPlanAsync,
    getStudioPublishConfigAsync,
    studioPublishTemplateAsync,
    getStudioPublishJobAsync
  } from '@/http/api/createTemplate';
  import { filesUploadAsync } from '@/http/api/upload';
  import {
    templatePostList,
    templateUseList,
    templateIndustryList,
    templateStyleList
  } from '@/dictionary/createTemplate';
  import {
    archetypeList,
    paletteList,
    typographyList,
    industries,
    contentRoles,
    experienceOptions,
    describeContentSource,
    loadWebBaseTemplates,
    generateTemplateFromPreset,
    formatTemplateJsonSize,
    normalizeStudioLayoutDesign,
    STUDIO_LAYOUT_LABELS
  } from '@/utils/templateStudioGenerator';

  const router = useRouter();
  const store = appStore.useCreateTemplateStore;

  const archetypeKeyword = ref('');
  const baseLoading = ref(false);
  const baseError = ref('');
  const baseMap = ref<Record<string, any> | null>(null);

  // AI 创意定制
  const aiForm = reactive({
    industry: '互联网通信',
    role: '产品经理',
    years: 4,
    stylePreference: '现代商务',
    prompt: '',
    creativity: 4,
    model: ''
  });
  const aiStylePreferences = [
    '现代商务',
    '科技极简',
    '国风典雅',
    '创意杂志',
    '温暖手作',
    '高端金融',
    '医疗洁净',
    '教育活泼',
    '工业硬朗',
    '自由艺术'
  ];
  const aiStatus = reactive<{
    available: boolean;
    models: Array<{ name: string; description?: string; isFree?: boolean }>;
    defaultModel: string;
  }>({
    available: false,
    models: [],
    defaultModel: ''
  });
  const aiStatusLoading = ref(false);
  const aiLoading = ref(false);
  const aiError = ref('');
  const aiPlan = ref<any>(null);
  const aiContent = ref<any>(null);
  const customPalette = ref<any>(null);
  const useAiPalette = ref(false);
  const aiRevision = ref(0);
  const AI_RECENT_STORAGE_KEY = 'maobu_template_studio_ai_recent_v1';
  const readRecentAiDesigns = (): any[] => {
    try {
      const raw = localStorage.getItem(AI_RECENT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
    } catch (_) {
      return [];
    }
  };
  const rememberAiDesign = (design: any) => {
    if (!design || typeof design !== 'object') return;
    try {
      const layoutDesign = normalizeStudioLayoutDesign(design.layoutDesign);
      const entry = {
        title: String(design.title || '').trim(),
        archetypeId: String(design.archetypeId || '').trim(),
        paletteName: String(design.palette?.name || '').trim(),
        layoutDesign: layoutDesign || undefined,
        ts: Date.now()
      };
      if (!entry.title && !entry.archetypeId) return;
      const rest = readRecentAiDesigns().filter(
        (item: any) =>
          !(
            String(item?.title || '').trim() === entry.title &&
            String(item?.archetypeId || '').trim() === entry.archetypeId
          )
      );
      localStorage.setItem(
        AI_RECENT_STORAGE_KEY,
        JSON.stringify([entry, ...rest].slice(0, 6))
      );
    } catch (_) {
      // 本地记录失败不影响生成
    }
  };

  const form = reactive({
    archetypeId: 'songlan-material',
    paletteId: 'pine',
    typographyId: 'default',
    contentMode: 'library' as 'library' | 'default',
    industryId: 'internet',
    roleId: 'product',
    years: 4,
    variantAttempt: 0,
    templateTitle: '',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '产品经理',
    templateStatus: 1
  });
  const titleTouched = ref(false);
  const publishTouched = reactive({
    title: false,
    style: false,
    use: false,
    industry: false,
    post: false
  });
  const onTitleInput = () => {
    titleTouched.value = true;
    publishTouched.title = true;
  };

  const filteredArchetypes = computed(() => {
    const kw = archetypeKeyword.value.trim().toLowerCase();
    if (!kw) return archetypeList;
    return archetypeList.filter((item: any) =>
      `${item.label} ${item.category} ${item.description} ${item.id}`.toLowerCase().includes(kw)
    );
  });

  const roleOptions = computed(() => {
    const list = contentRoles.filter((role: any) => role.industryId === form.industryId);
    return list.length ? list : contentRoles;
  });

  const aiIndustryOptions = computed(() =>
    templateIndustryList.map((item: any) => item.label)
  );
  const aiRoleOptions = computed(() => {
    const matched = templatePostList.find(
      (item: any) => item.title === aiForm.industry
    );
    if (matched?.job?.length) return matched.job;
    const all = Array.from(
      new Set(templatePostList.flatMap((item: any) => item.job || []))
    );
    return all.slice(0, 120);
  });

  const presetId = computed(
    () => `${form.archetypeId}-${form.paletteId}-${form.typographyId}`
  );
  const selectedPreset = computed(() => selectedArchetype.value && findPreset());
  const selectedArchetype = computed(
    () => archetypeList.find((item: any) => item.id === form.archetypeId) || null
  );
  const selectedPalette = computed(() => {
    const presetPalette =
      paletteList.find((item: any) => item.id === form.paletteId) || paletteList[0];
    if (useAiPalette.value && customPalette.value) {
      return { ...presetPalette, ...customPalette.value };
    }
    return presetPalette;
  });
  const selectedTypography = computed(
    () => typographyList.find((item: any) => item.id === form.typographyId) || typographyList[0]
  );
  const paletteSectionTitle = computed(() => {
    if (useAiPalette.value && customPalette.value) {
      return `AI 原创配色 · ${customPalette.value.name || '专属配色'}`;
    }
    return selectedPreset.value?.palette?.name || '-';
  });

  const selectAiContentMode = () => {
    if (!aiContent.value) {
      ElMessage.info('请先使用上方「AI 创意定制」生成岗位专属示例内容');
      return;
    }
    form.contentMode = 'ai';
  };

  function findPreset() {
    const archetype = selectedArchetype.value;
    const palette = selectedPalette.value;
    const typography = selectedTypography.value;
    if (!archetype || !palette || !typography) return null;
    return {
      id: presetId.value,
      name: `${palette.name}${archetype.label}${typography.id === 'default' ? '' : `·${typography.name}`}`,
      archetypeId: archetype.id,
      paletteId: palette.id,
      typographyId: typography.id,
      palette,
      typography,
      templateTitle: `${palette.name}${archetype.label}${typography.id === 'default' ? '' : `（${typography.name}）`}简历模板`,
      templateStyle: archetype.templateStyle,
      templateUse: archetype.templateUse,
      templateIndustry: archetype.templateIndustry,
      templatePost: archetype.templatePost
    };
  }

  const contentSummary = computed(() => {
    if (form.contentMode === 'ai') {
      if (!aiPlan.value) return 'AI 定制示例内容';
      const targetRole = aiPlan.value?.content?.targetRole || aiForm.role;
      return `AI 定制内容：${aiPlan.value?.templateIndustry || aiForm.industry} / ${targetRole}（示例姓名：${aiPlan.value?.content?.name || 'AI 生成'}）`;
    }
    if (form.contentMode !== 'library') return '通用产品经理示例内容';
    try {
      return (
        describeContentSource({
          roleId: form.roleId,
          years: form.years,
          industryId: form.industryId
        }) || '职业内容库'
      );
    } catch (_) {
      return '职业内容库';
    }
  });

  const jsonSizeText = computed(() =>
    generatedResult.value ? formatTemplateJsonSize(generatedResult.value.template) : '-'
  );

  const layoutLabel = computed(() => {
    const variant = generatedResult.value?.layoutVariant;
    if (!variant) return '-';
    if (variant.label) {
      return variant.layoutName ? `${variant.layoutName}（${variant.label}）` : variant.label;
    }
    const map: Record<string, string> = {
      'right-sidebar': '右侧栏',
      'left-sidebar': '左侧栏',
      'skills-after-experience': '技能后置',
      'skills-before-education': '技能前置',
      'campus-internship-swapped': '校园/实习互换',
      standard: '标准'
    };
    return map[variant.variant] || variant.variant || '-';
  });

  const previewTitleLabel = computed(() => {
    if (aiPlan.value?.title && generatedResult.value?.layoutVariant?.recipe) {
      return `AI 原创 · ${aiPlan.value.title}`;
    }
    return selectedPreset.value?.name || '请选择预设';
  });

  const aiLayoutSummary = computed(() => {
    const design = normalizeStudioLayoutDesign(aiPlan.value?.layoutDesign);
    if (!design) return '';
    const parts = [
      STUDIO_LAYOUT_LABELS.header[design.headerStyle],
      STUDIO_LAYOUT_LABELS.title[design.titleStyle],
      STUDIO_LAYOUT_LABELS.surface[design.surfaceStyle],
      STUDIO_LAYOUT_LABELS.background[design.backgroundStyle],
      STUDIO_LAYOUT_LABELS.density[design.density]
    ].filter(Boolean);
    return design.layoutName ? `${design.layoutName} · ${parts.join(' / ')}` : parts.join(' / ');
  });

  // 发布表单可选项（内置全面分类，并合并后台已有风格分类）
  const serverStyleLabels = ref<string[]>([]);
  const styleOptionsLoaded = ref(false);
  const styleOptions = ref<string[]>([...templateStyleList]);
  const useOptions = computed(() => templateUseList.map((item: any) => item.label));
  const industryOptions = computed(() => templateIndustryList.map((item: any) => item.label));
  const postOptions = computed(() => {
    const matched = templatePostList.find(
      (item: any) => item.title === form.templateIndustry
    );
    if (matched?.job?.length) return matched.job;
    const all = Array.from(
      new Set(templatePostList.flatMap((item: any) => item.job || []))
    );
    return all;
  });

  const loadStyleOptions = async () => {
    try {
      const res = normalizeApiResponse(await getTemplateStyleListAsync());
      if (res.status === 200 && Array.isArray(res.data)) {
        const labels = res.data
          .map((item: any) => String(item.category_label || '').trim())
          .filter(Boolean);
        serverStyleLabels.value = labels;
        styleOptions.value = Array.from(new Set([...labels, ...templateStyleList]));
        styleOptionsLoaded.value = true;
      }
    } catch (_) {
      // 使用默认全面风格选项
    }
  };

  const ensureStyleCategory = async () => {
    const style = String(form.templateStyle || '').trim();
    if (!style || !styleOptionsLoaded.value) return;
    if (serverStyleLabels.value.includes(style)) return;
    try {
      const res = normalizeApiResponse(
        await templateStyleAddAsync({ category_label: style, category_value: style })
      );
      if (res.status === 200 || res.status === 201) {
        serverStyleLabels.value = Array.from(new Set([...serverStyleLabels.value, style]));
      }
    } catch (_) {
      // 创建分类失败不阻断模板发布，后续可在风格管理中补充
    }
  };

  // ========== AI 创意定制 ==========
  const loadPublishConfig = async () => {
    publishConfigLoading.value = true;
    try {
      const res = normalizeApiResponse(await getStudioPublishConfigAsync());
      if (res.status === 200 && res.data) {
        Object.assign(publishConfig, {
          localExecutorAvailable: Boolean(res.data.localExecutorAvailable),
          agentQueueEnabled: res.data.agentQueueEnabled !== false,
          agentTokenConfigured: Boolean(res.data.agentTokenConfigured),
          autoDeployEnabled: res.data.autoDeployEnabled !== false,
          deployServerConfigured: Boolean(res.data.deployServerConfigured),
          verifyBuildEnabled: res.data.verifyBuildEnabled !== false,
          gitPushEnabled: res.data.gitPushEnabled !== false,
          gitRemote: String(res.data.gitRemote || 'origin'),
          prMode: res.data.prMode !== false,
          prProvider: String(res.data.prProvider || 'github'),
          cloudExecutorAvailable: Boolean(res.data.cloudExecutorAvailable),
          cloudExecutorRepo: String(res.data.cloudExecutorRepo || ''),
          executorMode: String(res.data.executorMode || 'agent')
        });
        if (!publishConfig.autoDeployEnabled) {
          autoDeploy.value = false;
        }
        // 保留默认不勾选自动部署，由管理员手动确认后再开启
      }
    } catch (_) {
      // 保持默认配置
    } finally {
      publishConfigLoading.value = false;
    }
  };

  const stopPublishJobPolling = () => {
    publishJobPolling.value = false;
    if (publishJobTimer) {
      clearTimeout(publishJobTimer);
      publishJobTimer = null;
    }
  };

  const handlePublishJobResult = (data: any) => {
    const job = data?.job;
    const template = data?.template;
    if (!job) return;
    if (job.status === 'succeeded') {
      stopPublishJobPolling();
      publishJob.value = {
        ...(publishJob.value || {}),
        ...data,
        finished: true
      };
      if (template && job.result?.deployed) {
        publishedResult.value = {
          id: template.id,
          title: template.title,
          status: template.status,
          seoPath: template.seoPath,
          deployed: true
        };
        ElMessage.success(
          template.status === 1
            ? 'PR 已合并并自动完成前端部署，模板已自动上架'
            : 'PR 已合并并自动完成前端部署，模板已保存为草稿'
        );
      } else if (template) {
        const prPending = Boolean(job.result?.prPendingMerge);
        publishJob.value = {
          ...publishJob.value,
          template,
          waitingDeploy: true,
          prPendingMerge: prPending
        };
        if (prPending) {
          ElMessage.success('全新物料 PR 已创建，合并 PR 并部署前端后再上架模板');
        } else {
          ElMessage.warning('全新物料已生成并通过校验构建，等待前端部署后上架');
        }
      }
    } else if (job.status === 'failed') {
      stopPublishJobPolling();
      publishJob.value = {
        ...(publishJob.value || {}),
        ...data,
        finished: true,
        failed: true
      };
      ElMessage.error(job.error || '全新物料生成或部署失败');
    }
  };

  const startPublishJobPolling = (jobId: string) => {
    stopPublishJobPolling();
    publishJobPolling.value = true;
    const poll = async () => {
      if (!publishJobPolling.value || !jobId) return;
      try {
        const res = normalizeApiResponse(await getStudioPublishJobAsync(jobId));
        if (res.status === 200 && res.data) {
          const currentJob = res.data.job || {};
          const wasWaitingMerge = Boolean(publishJob.value?.waitingMergeNotified);
          publishJob.value = {
            ...(publishJob.value || {}),
            ...res.data,
            jobId,
            finished: ['succeeded', 'failed'].includes(currentJob.status)
          };
          if (currentJob.status === 'waiting_merge') {
            if (!wasWaitingMerge) {
              publishJob.value = {
                ...publishJob.value,
                waitingMergeNotified: true
              };
              ElMessage.success(
                'PR 已创建，请在 GitHub 合并；合并后将自动部署前端并上架模板'
              );
            }
            publishJobTimer = setTimeout(poll, 5000);
            return;
          }
          if (['succeeded', 'failed'].includes(currentJob.status)) {
            handlePublishJobResult(res.data);
            return;
          }
        }
      } catch (_) {
        // 网络短暂异常时继续轮询
      }
      if (publishJobPolling.value) {
        publishJobTimer = setTimeout(poll, 2000);
      }
    };
    poll();
  };

  const loadAiStatus = async () => {
    aiStatusLoading.value = true;
    try {
      const res = normalizeApiResponse(await getStudioAiStatusAsync());
      if (res.status === 200 && res.data) {
        aiStatus.available = Boolean(res.data.available);
        aiStatus.models = Array.isArray(res.data.models) ? res.data.models : [];
        aiStatus.defaultModel = String(res.data.defaultModel || '');
        if (!aiForm.model) {
          aiForm.model = aiStatus.defaultModel || aiStatus.models[0]?.name || '';
        }
      }
    } catch (_) {
      aiStatus.available = false;
      aiStatus.models = [];
    } finally {
      aiStatusLoading.value = false;
    }
  };

  const applyAiDesign = (design: any, modelUsed = '') => {
    if (!design) return;
    const matchedArchetype = archetypeList.find(
      (item: any) => item.id === design.archetypeId
    );
    if (matchedArchetype) {
      form.archetypeId = matchedArchetype.id;
    }
    const matchedTypography = typographyList.find(
      (item: any) => item.id === design.typographyId
    );
    if (matchedTypography) {
      form.typographyId = matchedTypography.id;
    }
    if (design.palette && typeof design.palette === 'object') {
      customPalette.value = { ...design.palette };
      useAiPalette.value = true;
    }
    form.variantAttempt = 0;
    if (
      design.title &&
      (!publishTouched.title || !String(form.templateTitle || '').trim())
    ) {
      form.templateTitle = design.title;
      titleTouched.value = true;
    }
    if (design.templateStyle && (!publishTouched.style || !form.templateStyle)) {
      form.templateStyle = design.templateStyle;
    }
    if (design.templateUse && (!publishTouched.use || !form.templateUse)) {
      form.templateUse = design.templateUse;
    }
    if (!publishTouched.industry || !form.templateIndustry) {
      form.templateIndustry = design.templateIndustry || aiForm.industry;
    }
    if (!publishTouched.post || !form.templatePost) {
      form.templatePost = design.templatePost || aiForm.role;
    }
    if (design.content && typeof design.content === 'object') {
      aiContent.value = design.content;
      form.contentMode = 'ai';
    }
    aiPlan.value = {
      ...design,
      layoutDesign: normalizeStudioLayoutDesign(design.layoutDesign) || undefined,
      modelUsed,
      generatedAt: Date.now()
    };
    aiRevision.value += 1;
    scheduleGenerate(120);
  };

  const generateAiPlan = async () => {
    if (aiLoading.value) return;
    if (!aiStatus.available) {
      ElMessage.warning('后台尚未配置可用的 AI 模型，请先到 AI 管理 → AI 模型列表填写模型 API Key');
      return;
    }
    if (!String(aiForm.industry || '').trim() || !String(aiForm.role || '').trim()) {
      ElMessage.warning('请填写目标行业与目标职位');
      return;
    }
    aiLoading.value = true;
    aiError.value = '';
    try {
      const res = normalizeApiResponse(
        await generateStudioAiPlanAsync({
          industry: aiForm.industry,
          role: aiForm.role,
          years: aiForm.years,
          stylePreference: aiForm.stylePreference,
          prompt: aiForm.prompt,
          creativity: aiForm.creativity,
          model: aiForm.model || undefined,
          archetypes: archetypeList.map((item: any) => ({
            id: item.id,
            label: item.label,
            category: item.category,
            description: item.description
          })),
          typographyOptions: typographyList.map((item: any) => ({
            id: item.id,
            name: item.name,
            description: item.description
          })),
          recentDesigns: readRecentAiDesigns()
        })
      );
      if (res.status !== 200 || !res.data?.design) {
        throw new Error(res.message || 'AI 方案生成失败');
      }
      applyAiDesign(res.data.design, res.data.model || aiForm.model);
      rememberAiDesign(res.data.design);
      ElMessage.success('AI 原创方案已生成并应用到右侧预览');
    } catch (error: any) {
      aiError.value = error?.message || 'AI 方案生成失败，请稍后重试';
      ElMessage.error(aiError.value);
    } finally {
      aiLoading.value = false;
    }
  };

  const clearAiDesign = () => {
    customPalette.value = null;
    useAiPalette.value = false;
    aiContent.value = null;
    aiPlan.value = null;
    if (form.contentMode === 'ai') form.contentMode = 'library';
    if (!publishTouched.title) {
      titleTouched.value = false;
      syncTitleFromPreset();
    }
    aiRevision.value += 1;
    scheduleGenerate(120);
  };

  const selectPalette = (id: string) => {
    useAiPalette.value = false;
    form.variantAttempt = 0;
    form.paletteId = id;
  };

  const useCustomPalette = () => {
    if (!customPalette.value) return;
    useAiPalette.value = true;
    form.variantAttempt = 0;
  };

  // 生成状态
  const generatedResult = ref<any>(null);
  const generateError = ref('');
  const generating = ref(false);
  const previewReady = ref(false);
  const renderKey = ref(0);
  const previewRef = ref<any>(null);
  let generateSeq = 0;
  let generateTimer: ReturnType<typeof setTimeout> | null = null;

  const coverDataUrl = ref('');
  const coverBlob = ref<Blob | null>(null);
  const coverUploadedUrl = ref('');
  const coverCapturing = ref(false);
  const coverError = ref('');
  const publishing = ref(false);
  const savingDraft = ref(false);
  const publishedResult = ref<any>(null);
  let autoCaptureTimer: ReturnType<typeof setTimeout> | null = null;

  // 全新物料生成 + 自动构建部署
  const publishConfig = reactive({
    localExecutorAvailable: false,
    agentQueueEnabled: true,
    agentTokenConfigured: false,
    autoDeployEnabled: true,
    deployServerConfigured: false,
    verifyBuildEnabled: true,
    gitPushEnabled: true,
    gitRemote: 'origin',
    prMode: true,
    prProvider: 'github',
    cloudExecutorAvailable: false,
    cloudExecutorRepo: '',
    executorMode: 'agent'
  });
  const publishConfigLoading = ref(false);
  const needNewMaterials = ref(false);
  // 默认不自动部署，避免误触生产部署；需要自动构建并上线时由管理员显式勾选
  const autoDeploy = ref(false);
  const publishJob = ref<any>(null);
  const publishJobPolling = ref(false);
  let publishJobTimer: ReturnType<typeof setTimeout> | null = null;
  const jobLogsText = computed(() => {
    const logs = String(publishJob.value?.job?.logs || '');
    return logs
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(-8)
      .join('\n');
  });
  const publishJobWaitingMerge = computed(
    () => publishJob.value?.job?.status === 'waiting_merge'
  );
  const publishJobDeploying = computed(() => {
    const stage = String(publishJob.value?.job?.stage || '').toLowerCase();
    return (
      ['merged_waiting_deploy', 'deploying', 'auto_deploy'].includes(stage) ||
      stage.includes('deploy')
    );
  });
  const publishJobHeadline = computed(() => {
    const p = publishJob.value;
    if (!p) return '';
    const job = p.job || {};
    if (p.finished) {
      if (p.failed) return '构建发布失败';
      return p.waitingDeploy || job.result?.needsDeploy
        ? '物料已生成，等待部署'
        : '发布完成';
    }
    if (job.status === 'waiting_merge') {
      return 'PR 已创建，等待合并后自动部署上架';
    }
    if (publishJobDeploying.value) {
      return 'PR 已合并，正在自动构建并部署前端...';
    }
    if (p.queuedLocally) return '正在生成全新物料并创建 PR...';
    return '任务已创建，等待构建代理处理...';
  });

  const resetCover = () => {
    if (coverDataUrl.value) URL.revokeObjectURL(coverDataUrl.value);
    coverDataUrl.value = '';
    coverBlob.value = null;
    coverUploadedUrl.value = '';
    coverError.value = '';
  };

  const loadBases = async (force = false) => {
    if (!force && baseMap.value) return baseMap.value;
    baseLoading.value = true;
    baseError.value = '';
    try {
      baseMap.value = await loadWebBaseTemplates();
      return baseMap.value;
    } catch (error: any) {
      baseError.value = error?.message || '基准模板数据加载失败';
      throw error;
    } finally {
      baseLoading.value = false;
    }
  };

  const reloadBaseTemplates = async () => {
    try {
      await loadBases(true);
      scheduleGenerate(0);
    } catch (_) {
      // 错误已展示
    }
  };

  const selectArchetype = (item: any) => {
    if (form.archetypeId === item.id) return;
    form.archetypeId = item.id;
    if (!publishTouched.title) {
      titleTouched.value = false;
      syncTitleFromPreset();
    }
    if (!publishTouched.style) form.templateStyle = item.templateStyle || form.templateStyle;
    if (!publishTouched.use) form.templateUse = item.templateUse || form.templateUse;
    if (!publishTouched.industry) {
      form.templateIndustry = item.templateIndustry || form.templateIndustry;
    }
    if (!publishTouched.post) form.templatePost = item.templatePost || form.templatePost;
  };

  const syncTitleFromPreset = () => {
    if (titleTouched.value) return;
    const preset = findPreset();
    if (preset?.templateTitle) form.templateTitle = preset.templateTitle;
  };

  const applyVariantPalette = () => {
    useAiPalette.value = false;
    form.variantAttempt = (Number(form.variantAttempt) || 0) + 1;
  };

  const randomPreset = () => {
    const randomItem = (list: any[]) => list[Math.floor(Math.random() * list.length)];
    const archetype = randomItem(archetypeList) as any;
    const palette = randomItem(paletteList) as any;
    const typography = randomItem(typographyList) as any;
    form.archetypeId = archetype.id;
    form.paletteId = palette.id;
    form.typographyId = typography.id;
    form.variantAttempt = 0;
    if (!publishTouched.title) {
      titleTouched.value = false;
      syncTitleFromPreset();
    }
    if (!publishTouched.style) form.templateStyle = archetype.templateStyle || form.templateStyle;
    if (!publishTouched.use) form.templateUse = archetype.templateUse || form.templateUse;
    if (!publishTouched.industry) {
      form.templateIndustry = archetype.templateIndustry || form.templateIndustry;
    }
    if (!publishTouched.post) form.templatePost = archetype.templatePost || form.templatePost;
  };

  const generateNow = async () => {
    const seq = ++generateSeq;
    generating.value = true;
    previewReady.value = false;
    generateError.value = '';
    try {
      const map = await loadBases();
      if (seq !== generateSeq) return;
      const preset = findPreset();
      if (!preset) throw new Error('请选择完整的版式、配色与字体');
      const usingAiContent = form.contentMode === 'ai' && Boolean(aiContent.value);
      const aiLayoutDesign = normalizeStudioLayoutDesign(aiPlan.value?.layoutDesign);
      const result = generateTemplateFromPreset({
        presetId: preset.id,
        contentRole: usingAiContent ? undefined : form.roleId,
        contentYears: usingAiContent
          ? Number(aiPlan.value?.content?.workService ?? aiForm.years)
          : form.years,
        title: form.templateTitle || preset.templateTitle,
        variantAttempt: form.variantAttempt,
        baseMap: map || undefined,
        paletteOverride:
          useAiPalette.value && customPalette.value ? customPalette.value : undefined,
        contentOverride: usingAiContent ? aiContent.value : undefined,
        layoutDesign: aiLayoutDesign || undefined
      });
      if (seq !== generateSeq) return;
      store.changeResumeJsonData(result.template);
      generatedResult.value = result;
      publishedResult.value = null;
      resetCover();
      renderKey.value += 1;
      await nextTick();
      setTimeout(async () => {
        if (seq !== generateSeq) return;
        previewReady.value = true;
        await nextTick();
        previewRef.value?.updateHeight?.();
        // 延迟自动生成一次封面，方便直接发布
        if (autoCaptureTimer) clearTimeout(autoCaptureTimer);
        autoCaptureTimer = setTimeout(() => {
          if (seq === generateSeq && !coverBlob.value && !coverCapturing.value) {
            captureCover(true);
          }
        }, 650);
      }, 120);
    } catch (error: any) {
      if (seq !== generateSeq) return;
      generateError.value = error?.message || '模板生成失败';
      ElMessage.error(generateError.value);
    } finally {
      if (seq === generateSeq) generating.value = false;
    }
  };

  const scheduleGenerate = (delay = 260) => {
    if (generateTimer) clearTimeout(generateTimer);
    generateTimer = setTimeout(() => {
      generateNow();
    }, delay);
  };

  // 等待节点内图片加载完成，避免截图时图片缺失
  const waitForCoverImages = async (root: HTMLElement) => {
    const images = Array.from(root.querySelectorAll('img') || []);
    await Promise.all(
      images.map(
        (img: any) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                const done = () => resolve();
                img.onload = done;
                img.onerror = done;
                setTimeout(done, 8000);
              })
      )
    );
  };

  // 在离屏舞台中克隆一份 1:1 的模板 DOM 用于封面截图：
  // 1. 不受预览区 transform 缩放和 Vue 重渲染影响，避免截图被整体缩小或错位；
  // 2. html2canvas 不识别静态定位元素（如 flex 子项）上的 z-index，这里改为 relative 还原浏览器层级。
  const createCoverCaptureStage = (sourceEl: HTMLElement) => {
    const stage = document.createElement('div');
    stage.setAttribute('data-cover-capture-stage', 'true');
    stage.style.cssText = [
      'position:fixed',
      'left:-10000px',
      'top:0',
      'width:820px',
      'background:#ffffff',
      'pointer-events:none',
      'z-index:-1'
    ].join(';');
    const page = document.createElement('div');
    page.style.cssText = 'position:relative;width:820px;background:#ffffff;';
    const clone = sourceEl.cloneNode(true) as HTMLElement;
    page.appendChild(clone);
    stage.appendChild(page);
    document.body.appendChild(stage);
    const nodes = [clone, ...Array.from(clone.querySelectorAll('*'))].filter(
      (node): node is HTMLElement => node instanceof HTMLElement
    );
    for (const node of nodes) {
      const style = getComputedStyle(node);
      const zIndex = style.zIndex;
      if (zIndex && zIndex !== 'auto' && style.position === 'static') {
        node.style.position = 'relative';
      }
    }
    return { stage, clone };
  };

  const captureCover = async (silent = false) => {
    if (!generatedResult.value) {
      if (!silent) ElMessage.warning('请先生成模板预览');
      return;
    }
    if (coverCapturing.value) return;
    coverCapturing.value = true;
    coverError.value = '';
    try {
      await nextTick();
      if (document.fonts?.ready) await document.fonts.ready;
      await new Promise((resolve) => setTimeout(resolve, 120));
      const el =
        previewRef.value?.getCaptureElement?.() ||
        previewRef.value?.getPageElement?.();
      if (!el) throw new Error('未找到可截图的预览区域');
      await waitForCoverImages(el);
      const html2canvas = (await import('html2canvas')).default;
      const backgroundColor =
        generatedResult.value.template?.css?.background || '#ffffff';
      const { stage, clone } = createCoverCaptureStage(el);
      let canvas: HTMLCanvasElement;
      try {
        await waitForCoverImages(clone);
        const captureWidth = Math.max(820, clone.offsetWidth || 820);
        const captureHeight = Math.max(
          clone.scrollHeight || 0,
          clone.offsetHeight || 0,
          1160
        );
        canvas = await html2canvas(clone, {
          backgroundColor,
          scale: 2,
          useCORS: true,
          logging: false,
          width: captureWidth,
          height: captureHeight,
          windowWidth: captureWidth + 240,
          windowHeight: captureHeight + 120,
          scrollX: 0,
          scrollY: 0
        });
      } finally {
        stage.remove();
      }
      const sourceW = canvas.width;
      const sourceH = canvas.height;
      if (!sourceW || !sourceH) throw new Error('预览截图为空');
      // 固定按 3:4 封面比例裁剪：竖版简历取顶部首屏，横版内容居中裁剪
      const targetRatio = 3 / 4;
      let cropW = sourceW;
      let cropH = sourceH;
      if (sourceW / sourceH <= targetRatio) {
        cropW = sourceW;
        cropH = Math.min(sourceH, Math.round(cropW / targetRatio));
      } else {
        cropH = sourceH;
        cropW = Math.round(cropH * targetRatio);
      }
      const out = document.createElement('canvas');
      out.width = 600;
      out.height = 800;
      const ctx = out.getContext('2d');
      if (!ctx) throw new Error('无法创建封面画布');
      ctx.fillStyle = generatedResult.value.template?.css?.background || '#ffffff';
      ctx.fillRect(0, 0, 600, 800);
      const sx = Math.max(0, Math.round((sourceW - cropW) / 2));
      ctx.drawImage(canvas, sx, 0, cropW, cropH, 0, 0, 600, 800);
      const blob = await new Promise<Blob | null>((resolve) =>
        out.toBlob((result) => resolve(result), 'image/png', 0.92)
      );
      if (!blob) throw new Error('封面生成失败');
      resetCover();
      coverBlob.value = blob;
      coverDataUrl.value = URL.createObjectURL(blob);
      if (!silent) ElMessage.success('封面已生成');
    } catch (error: any) {
      coverError.value = error?.message || '封面生成失败，请尝试手动上传';
      if (!silent) ElMessage.warning(coverError.value);
    } finally {
      coverCapturing.value = false;
    }
  };

  const handleManualCover = (file: any) => {
    const raw = file?.raw;
    if (!raw) return;
    if (!String(raw.type || '').startsWith('image/')) {
      ElMessage.error('只能上传图片文件');
      return;
    }
    if (raw.size / 1024 / 1024 > 8) {
      ElMessage.error('封面图片不能超过 8MB');
      return;
    }
    resetCover();
    coverBlob.value = raw;
    coverDataUrl.value = URL.createObjectURL(raw);
    ElMessage.success('封面已选择，发布时会自动上传');
  };

  const uploadCoverIfNeeded = async () => {
    if (coverUploadedUrl.value) return coverUploadedUrl.value;
    if (!coverBlob.value) {
      await captureCover(true);
    }
    if (!coverBlob.value) {
      throw new Error(coverError.value || '封面尚未生成，请先点击「生成封面」或上传封面');
    }
    const fd = new FormData();
    fd.append('files', coverBlob.value, `studio-cover-${Date.now()}.png`);
    const res = normalizeApiResponse(await filesUploadAsync(fd, 'createTemplate'));
    if (res.status !== 200) {
      throw new Error(res.message || '封面上传失败');
    }
    const data: any = res.data;
    const url =
      (Array.isArray(data) ? data[0]?.url || data[0]?.fileUrl : '') ||
      data?.url ||
      data?.fileUrl ||
      '';
    if (!url) throw new Error('封面上传失败，未返回图片地址');
    coverUploadedUrl.value = url;
    return url;
  };

  const buildTemplateJson = () => {
    const source = generatedResult.value;
    if (!source) throw new Error('模板尚未生成');
    const json = JSON.parse(JSON.stringify(source.template));
    const title = String(form.templateTitle || '').trim();
    json.props = { ...(json.props || {}), title };
    return json;
  };

  const submitTemplate = async (mode: 'publish' | 'draft') => {
    const title = String(form.templateTitle || '').trim();
    if (!title) {
      ElMessage.warning('请填写模板名称');
      return;
    }
    if (!generatedResult.value) {
      ElMessage.warning('请先生成模板预览');
      return;
    }
    const loadingRef = mode === 'draft' ? savingDraft : publishing;
    if (loadingRef.value) return;
    loadingRef.value = true;
    try {
      const coverUrl = await uploadCoverIfNeeded();
      await ensureStyleCategory();
      const templateJson = buildTemplateJson();
      const status = mode === 'draft' ? 3 : Number(form.templateStatus) === 1 ? 1 : 3;

      // 使用现有物料时校验所有组件均已注册，避免发布后前台无法渲染
      if (!needNewMaterials.value) {
        const tree = Array.isArray(templateJson?.componentsTree) ? templateJson.componentsTree : [];
        const unknownModules = Array.from(
          new Set(
            tree
              .map((item: any) => String(item?.componentName || '').trim())
              .filter((name: string) => name && !moduleComponents[name])
          )
        );
        const pageName = String(templateJson?.props?.pageName || 'BasePage');
        if (unknownModules.length || !pageComponents[pageName]) {
          const detail = [
            unknownModules.length ? `未注册物料：${unknownModules.join('、')}` : '',
            !pageComponents[pageName] ? `未注册页面：${pageName}` : ''
          ]
            .filter(Boolean)
            .join('；');
          ElMessage.error(`模板包含当前前端不存在的组件（${detail}），请勾选「生成全新物料组件」后再发布`);
          return;
        }
      }

      // 生成全新 Vue 物料组件：交给后端任务 + 构建执行器 / 构建代理处理
      if (needNewMaterials.value) {
        stopPublishJobPolling();
        publishJob.value = null;
        const res = normalizeApiResponse(
          await studioPublishTemplateAsync({
            templateTitle: title,
            templateStyle: form.templateStyle,
            templateUse: form.templateUse,
            templateIndustry: form.templateIndustry,
            templatePost: form.templatePost,
            templateCover: coverUrl,
            templateJson,
            templateStatus: status,
            needNewMaterials: true,
            autoDeploy: autoDeploy.value && publishConfig.autoDeployEnabled,
            verifyBuild: true,
            preset: {
              archetypeId: form.archetypeId,
              baseFile: (selectedArchetype.value as any)?.baseFile || ''
            }
          })
        );
        if (res.status !== 200 || !res.data?.jobId) {
          throw new Error(res.message || '创建物料构建任务失败');
        }
        const data = res.data;
        publishJob.value = {
          templateId: data.templateId,
          jobId: data.jobId,
          job: data.job,
          template: null,
          finished: false,
          queuedLocally: Boolean(data.queuedLocally),
          seoPath: data.seoPath
        };
        ElMessage.success(
          data.executorMode === 'github'
            ? '已创建任务，云端执行器正在生成全新物料并创建 PR...'
            : data.queuedLocally
              ? '已创建任务，正在生成全新物料并构建发布...'
              : '已创建任务，等待构建代理领取处理...'
        );
        startPublishJobPolling(data.jobId);
        return;
      }

      // 使用现有物料：直接发布，动态 SEO 页与动态 sitemap 立即生效
      const res = normalizeApiResponse(
        await templateAddAsync({
          templateTitle: title,
          templateStyle: form.templateStyle,
          templateUse: form.templateUse,
          templateIndustry: form.templateIndustry,
          templatePost: form.templatePost,
          templateCover: coverUrl,
          templateJson,
          templateStatus: status
        })
      );
      if (res.status !== 200 || !res.data) {
        throw new Error(res.message || '模板保存失败');
      }
      const id = String(res.data);
      if (mode === 'draft') {
        ElMessage.success('草稿已保存，正在进入编辑器');
        router.push({ path: '/createTemplate', query: { id, type: 'create' } });
        return;
      }
      publishJob.value = null;
      publishedResult.value = {
        id,
        title,
        status,
        seoPath: `/template/${id}.html`
      };
      ElMessage.success(status === 1 ? '模板已发布并上架' : '模板已保存为待审核草稿');
    } catch (error: any) {
      ElMessage.error(error?.message || '发布失败，请稍后重试');
    } finally {
      loadingRef.value = false;
    }
  };

  const publishTemplate = (mode: 'publish' | 'draft') => submitTemplate(mode);

  const goTemplateList = () => {
    router.push({ path: '/admin/templateListNew' });
  };

  const openEditor = (id: string) => {
    router.push({ path: '/createTemplate', query: { id, type: 'create' } });
  };

  const previewPublished = () => {
    if (!publishedResult.value?.id) return;
    const href = router.resolve({
      path: `/resumePreview`,
      query: { type: 'page', id: publishedResult.value.id }
    }).href;
    window.open(href, '_blank');
  };

  const openPublishedSeoPage = () => {
    if (!publishedResult.value?.id) return;
    window.open(`/template/${publishedResult.value.id}.html`, '_blank', 'noopener');
  };

  // 监听配置变更 -> 自动生成
  watch(
    () => [
      form.archetypeId,
      form.paletteId,
      form.typographyId,
      form.contentMode,
      form.industryId,
      form.roleId,
      form.years,
      form.templateTitle,
      form.variantAttempt,
      useAiPalette.value,
      aiRevision.value
    ],
    () => {
      syncTitleFromPreset();
      if (baseMap.value) scheduleGenerate(260);
    }
  );
  watch(
    () => form.industryId,
    () => {
      if (!roleOptions.value.some((role: any) => role.id === form.roleId)) {
        form.roleId = roleOptions.value[0]?.id || 'product';
      }
    }
  );
  watch(
    () => form.paletteId + '-' + form.typographyId,
    () => {
      form.variantAttempt = 0;
      syncTitleFromPreset();
    }
  );
  watch(
    () => form.contentMode,
    (mode) => {
      if (mode === 'ai' && !aiContent.value) {
        form.contentMode = 'library';
        ElMessage.info('请先点击「AI 生成创意模板方案」生成定制内容');
      }
    }
  );
  watch(
    () => aiForm.industry,
    () => {
      if (!aiRoleOptions.value.includes(aiForm.role)) {
        aiForm.role = aiRoleOptions.value[0] || '';
      }
    }
  );
  onMounted(async () => {
    const preset = findPreset();
    if (preset) {
      form.templateTitle = preset.templateTitle;
      form.templateStyle = preset.templateStyle;
      form.templateUse = preset.templateUse;
      form.templateIndustry = preset.templateIndustry;
      form.templatePost = preset.templatePost;
    }
    loadStyleOptions();
    loadAiStatus();
    loadPublishConfig();
    try {
      await loadBases();
      await generateNow();
    } catch (_) {
      // 错误区域已展示
    }
  });

  onBeforeUnmount(() => {
    if (generateTimer) clearTimeout(generateTimer);
    if (autoCaptureTimer) clearTimeout(autoCaptureTimer);
    if (publishJobTimer) clearTimeout(publishJobTimer);
    if (coverDataUrl.value) URL.revokeObjectURL(coverDataUrl.value);
  });
</script>

<style lang="scss" scoped>
  .template-studio-page {
    --studio-border: #e5e9f0;
    --studio-text: #0f172a;
    --studio-sub: #64748b;
    --studio-primary: #0f9f7f;
    --studio-primary-soft: #ecfdf5;
    color: var(--studio-text);
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding-bottom: 24px;
  }

  .studio-hero {
    position: relative;
    overflow: hidden;
    display: flex;
    justify-content: space-between;
    gap: 24px;
    padding: 26px 28px;
    border-radius: 20px;
    background:
      radial-gradient(circle at 88% 10%, rgba(250, 204, 21, 0.24), transparent 34%),
      radial-gradient(circle at 8% 100%, rgba(56, 189, 248, 0.2), transparent 42%),
      linear-gradient(120deg, #0f2e2a 0%, #164e43 52%, #0f766e 100%);
    color: #fff;
    box-shadow: 0 18px 40px rgba(15, 46, 42, 0.24);

    &::after {
      content: '';
      position: absolute;
      right: -70px;
      bottom: -110px;
      width: 280px;
      height: 280px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow: 0 0 0 36px rgba(255, 255, 255, 0.04);
      pointer-events: none;
    }

    .hero-copy {
      position: relative;
      z-index: 1;
      max-width: 780px;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.18);
      font-size: 12px;
      letter-spacing: 0.3px;
      color: #d1fae5;
      margin-bottom: 12px;
    }

    h2 {
      margin: 0 0 8px;
      font-size: 28px;
      line-height: 1.25;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    p {
      margin: 0;
      color: rgba(236, 253, 245, 0.78);
      font-size: 13px;
      line-height: 1.8;
    }

    .hero-stats {
      display: flex;
      flex-wrap: wrap;
      gap: 26px;
      margin-top: 18px;

      .hero-stat {
        display: flex;
        flex-direction: column;
        strong {
          font-size: 22px;
          line-height: 1.1;
          color: #fde68a;
          font-weight: 700;
        }
        span {
          margin-top: 4px;
          font-size: 12px;
          color: rgba(236, 253, 245, 0.65);
        }
      }
    }

    .hero-actions {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: center;
      gap: 10px;
      flex-shrink: 0;

      :deep(.el-button) {
        width: 136px;
        margin-left: 0;
      }
      :deep(.el-button--default) {
        background: rgba(255, 255, 255, 0.1);
        border-color: rgba(255, 255, 255, 0.28);
        color: #fff;
        &:hover {
          background: rgba(255, 255, 255, 0.18);
          border-color: rgba(255, 255, 255, 0.45);
        }
      }
      :deep(.el-button--primary.is-plain) {
        color: #ecfdf5;
        background: rgba(16, 185, 129, 0.18);
        border-color: rgba(110, 231, 183, 0.45);
        &:hover {
          background: rgba(16, 185, 129, 0.3);
        }
      }
    }
  }

  .studio-error {
    display: flex;
    align-items: center;
    gap: 12px;
    .el-alert {
      flex: 1;
    }
  }

  .studio-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 500px;
    gap: 18px;
    align-items: start;
  }

  .studio-config {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .studio-card {
    background: #fff;
    border: 1px solid var(--studio-border);
    border-radius: 16px;
    padding: 18px 20px;
    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
  }

  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
    margin-bottom: 14px;

    h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      font-size: 16px;
      font-weight: 700;
      color: var(--studio-text);
    }

    p {
      margin: 5px 0 0;
      font-size: 12px;
      color: var(--studio-sub);
      line-height: 1.6;
    }
  }

  .step-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 28px;
    height: 22px;
    padding: 0 6px;
    border-radius: 7px;
    background: var(--studio-primary-soft);
    color: var(--studio-primary);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.4px;
  }

  .card-head-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .archetype-search {
    width: 180px;
    flex-shrink: 0;
  }

  .archetype-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    max-height: 312px;
    overflow-y: auto;
    padding-right: 4px;

    &::-webkit-scrollbar {
      width: 6px;
    }
    &::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 999px;
    }
  }

  .archetype-item {
    text-align: left;
    border: 1px solid #e8edf3;
    background: #fbfcfe;
    border-radius: 12px;
    padding: 11px 12px;
    cursor: pointer;
    transition: all 0.18s ease;
    display: flex;
    flex-direction: column;
    gap: 5px;
    font-family: inherit;

    .archetype-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      strong {
        font-size: 13px;
        color: #1e293b;
      }
    }

    .archetype-cat {
      flex-shrink: 0;
      font-size: 11px;
      padding: 2px 7px;
      border-radius: 999px;
      background: #eef2f7;
      color: #64748b;
    }

    p {
      margin: 0;
      font-size: 11.5px;
      line-height: 1.55;
      color: #64748b;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .archetype-meta {
      font-size: 11px;
      color: #94a3b8;
    }

    &:hover {
      border-color: #99f6e4;
      background: #f0fdfa;
      transform: translateY(-1px);
    }

    &.active {
      border-color: var(--studio-primary);
      background: linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%);
      box-shadow: 0 0 0 2px rgba(15, 159, 127, 0.12);

      .archetype-cat {
        background: #ccfbf1;
        color: #0f766e;
      }
    }
  }

  .mini-empty {
    padding: 20px;
    text-align: center;
    font-size: 12px;
    color: #94a3b8;
  }

  .palette-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 9px;
  }

  .palette-item {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 7px;
    border: 1px solid #e8edf3;
    border-radius: 11px;
    padding: 9px 10px;
    background: #fbfcfe;
    cursor: pointer;
    transition: all 0.18s ease;
    font-family: inherit;

    .palette-swatches {
      display: flex;
      align-items: center;
      i {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 1.5px solid #fff;
        box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.1);
        margin-left: -4px;
        &:first-child {
          margin-left: 0;
        }
      }
    }

    .palette-name {
      font-size: 12px;
      color: #334155;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    &:hover {
      border-color: #99f6e4;
      background: #f0fdfa;
    }

    &.active {
      border-color: var(--studio-primary);
      background: #ecfdf5;
      box-shadow: 0 0 0 2px rgba(15, 159, 127, 0.12);
      .palette-name {
        color: #0f766e;
        font-weight: 600;
      }
    }
  }

  .typography-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 9px;

    .typography-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      text-align: left;
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid #e8edf3;
      background: #fbfcfe;
      cursor: pointer;
      transition: all 0.18s ease;
      font-family: inherit;

      strong {
        font-size: 12.5px;
        color: #1e293b;
      }
      span {
        font-size: 11px;
        line-height: 1.45;
        color: #94a3b8;
      }
      &:hover {
        border-color: #99f6e4;
        background: #f0fdfa;
      }
      &.active {
        border-color: var(--studio-primary);
        background: #ecfdf5;
        strong {
          color: #0f766e;
        }
        span {
          color: #0f766e;
          opacity: 0.78;
        }
      }
    }
  }

  .content-mode-row {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;

    .mode-chip {
      border: 1px solid #e2e8f0;
      background: #fff;
      border-radius: 999px;
      padding: 6px 14px;
      font-size: 12.5px;
      color: #475569;
      cursor: pointer;
      transition: all 0.18s ease;
      font-family: inherit;

      &:hover {
        border-color: #99f6e4;
        color: #0f766e;
      }
      &.active {
        background: #0f9f7f;
        border-color: #0f9f7f;
        color: #fff;
        box-shadow: 0 4px 10px rgba(15, 159, 127, 0.24);
      }
    }

    .ai-mode-chip {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border-color: #ddd6fe;
      color: #6d28d9;
      background: #faf5ff;

      i {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #22c55e;
      }

      &:hover {
        border-color: #c4b5fd;
        color: #5b21b6;
        background: #f5f3ff;
      }

      &.active {
        background: linear-gradient(120deg, #6d5dfc 0%, #a855f7 100%);
        border-color: transparent;
        color: #fff;
        box-shadow: 0 6px 14px rgba(109, 93, 252, 0.24);
      }
    }
  }

  .content-form {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      label {
        font-size: 12px;
        color: #475569;
        font-weight: 600;
      }
    }
  }

  .content-summary {
    margin-top: 10px;
    padding: 9px 12px;
    border-radius: 10px;
    background: #f8fafc;
    border: 1px dashed #dbe3ec;
    font-size: 12px;
    color: #64748b;
    line-height: 1.6;

    &.ai-content-summary {
      background: #faf5ff;
      border-color: #ddd6fe;
      color: #5b21b6;
    }
  }

  /* AI 创意定制 */
  .ai-card {
    position: relative;
    overflow: hidden;
    border-color: #ddd6fe;
    background:
      radial-gradient(circle at 94% 0%, rgba(168, 85, 247, 0.12), transparent 32%),
      radial-gradient(circle at 4% 100%, rgba(45, 212, 191, 0.1), transparent 36%),
      #fff;
    box-shadow: 0 12px 30px rgba(109, 93, 252, 0.09);
  }

  .ai-card-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
    margin-bottom: 14px;

    h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      font-size: 17px;
      font-weight: 700;
      color: #1e1b4b;
    }

    p {
      margin: 6px 0 0;
      max-width: 760px;
      font-size: 12.5px;
      line-height: 1.7;
      color: #64748b;
    }
  }

  .ai-step {
    background: linear-gradient(120deg, #6d5dfc 0%, #a855f7 100%);
    color: #fff;
  }

  .ai-new-badge {
    padding: 1px 7px;
    border-radius: 999px;
    background: linear-gradient(120deg, #fde68a 0%, #fbbf24 100%);
    color: #78350f;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.6px;
  }

  .ai-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    padding: 4px 10px;
    border-radius: 999px;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    color: #64748b;
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;

    i {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #94a3b8;
    }

    &.ready {
      background: #ecfdf5;
      border-color: #a7f3d0;
      color: #0f766e;
      i {
        background: #10b981;
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16);
      }
    }
  }

  .ai-unavailable {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    padding: 10px 12px;
    border-radius: 11px;
    background: #fffbeb;
    border: 1px solid #fde68a;
    color: #92400e;
    font-size: 12px;
    line-height: 1.6;
    span {
      flex: 1;
    }
  }

  .ai-form {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px 14px;

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;

      label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        font-weight: 600;
        color: #475569;
        strong {
          color: #6d5dfc;
        }
      }

      :deep(.el-select),
      :deep(.el-input-number) {
        width: 100%;
      }

      &.span-2 {
        grid-column: span 2;
      }

      &.creativity-field {
        :deep(.el-slider) {
          padding: 0 6px;
        }
      }
    }
  }

  .ai-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 14px;

    :deep(.el-button) {
      margin-left: 0;
    }

    .ai-generate-btn {
      height: 42px;
      padding: 0 22px;
      border: none;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      background: linear-gradient(120deg, #6d5dfc 0%, #9333ea 55%, #c026d3 100%);
      box-shadow: 0 10px 22px rgba(109, 93, 252, 0.28);
      &:hover:not(.is-disabled) {
        filter: brightness(1.06);
      }
    }

    .ai-actions-tip {
      font-size: 11.5px;
      color: #94a3b8;
    }
  }

  .ai-loading-tip {
    display: flex;
    align-items: flex-start;
    gap: 7px;
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 11px;
    background: #f5f3ff;
    border: 1px solid #ddd6fe;
    color: #5b21b6;
    font-size: 12px;
    line-height: 1.65;
    .el-icon {
      margin-top: 2px;
      flex-shrink: 0;
    }
  }

  .ai-error {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin-top: 10px;
    padding: 9px 12px;
    border-radius: 10px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
    font-size: 12px;
    line-height: 1.6;
    .el-icon {
      margin-top: 2px;
      flex-shrink: 0;
    }
  }

  .ai-result {
    margin-top: 14px;
    padding: 14px;
    border-radius: 14px;
    background: linear-gradient(135deg, #faf5ff 0%, #f8fafc 100%);
    border: 1px solid #e9d5ff;

    .ai-result-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 8px;
    }

    .ai-result-title {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      strong {
        font-size: 14px;
        color: #1e1b4b;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .ai-tag {
      flex-shrink: 0;
      padding: 2px 8px;
      border-radius: 999px;
      background: linear-gradient(120deg, #6d5dfc, #a855f7);
      color: #fff;
      font-size: 10.5px;
      font-weight: 700;
    }

    .ai-model-label {
      flex-shrink: 0;
      font-size: 11px;
      color: #94a3b8;
    }

    .ai-concept {
      margin: 0 0 12px;
      font-size: 12.5px;
      line-height: 1.75;
      color: #475569;
    }

    .ai-result-grid {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ai-palette {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .ai-swatch {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 8px 3px 4px;
      border-radius: 999px;
      background: #fff;
      border: 1px solid #e9e5f7;
      i {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 1.5px solid #fff;
        box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.1);
      }
      em {
        font-style: normal;
        font-size: 10.5px;
        color: #64748b;
      }
    }

    .ai-result-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 16px;
      font-size: 11.5px;
      color: #64748b;
      line-height: 1.6;
    }
  }

  .ai-palette-item {
    border-color: #c4b5fd !important;
    background: #faf5ff !important;

    .palette-name {
      color: #6d28d9 !important;
      font-weight: 600;
    }

    &.active {
      border-color: #7c3aed !important;
      box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.16) !important;
    }
  }

  .publish-form {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 14px;

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;

      label {
        font-size: 12px;
        color: #475569;
        font-weight: 600;
        em {
          color: #ef4444;
          font-style: normal;
        }
      }
      &.span-2 {
        grid-column: span 2;
      }
      :deep(.el-select),
      :deep(.el-radio-group) {
        width: 100%;
      }
    }
  }

  .studio-note {
    display: flex;
    align-items: flex-start;
    gap: 7px;
    margin-top: 14px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fffbeb;
    border: 1px solid #fde68a;
    color: #92400e;
    font-size: 12px;
    line-height: 1.65;
    .el-icon {
      margin-top: 2px;
      flex-shrink: 0;
    }
  }

  .studio-preview-panel {
    position: sticky;
    top: 12px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .preview-card {
    padding-bottom: 16px;
  }

  .preview-stage {
    position: relative;
    min-height: 360px;
    max-height: 640px;
    overflow-y: auto;
    scrollbar-gutter: stable;
    border-radius: 14px;
    background: #eef2f6;

    &::-webkit-scrollbar {
      width: 7px;
    }
    &::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 999px;
    }
  }

  .preview-stage-inner {
    opacity: 1;
    transition: opacity 0.2s ease;
    &.is-loading {
      opacity: 0.45;
      pointer-events: none;
    }
  }

  .preview-placeholder {
    min-height: 360px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: #64748b;
    font-size: 13px;
    text-align: center;
    padding: 20px;

    p {
      margin: 0;
      line-height: 1.6;
    }
  }

  .preview-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: rgba(248, 250, 252, 0.66);
    backdrop-filter: blur(2px);
    color: #0f766e;
    font-size: 12px;
    z-index: 2;
  }

  .generated-meta {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-top: 12px;

    .meta-item {
      padding: 9px 10px;
      border-radius: 10px;
      background: #f8fafc;
      border: 1px solid #eef2f7;
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;

      span {
        font-size: 11px;
        color: #94a3b8;
      }
      strong {
        font-size: 12px;
        color: #1e293b;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }

  .cover-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .cover-preview-row {
    display: flex;
    gap: 14px;
    align-items: stretch;
  }

  .cover-preview-box {
    width: 118px;
    height: 158px;
    flex-shrink: 0;
    border-radius: 10px;
    border: 1px dashed #cbd5e1;
    background: #f8fafc;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;

    &.has-cover {
      border-style: solid;
      border-color: #e2e8f0;
      box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .cover-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      color: #94a3b8;
      font-size: 11px;
    }
  }

  .cover-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    justify-content: center;

    p {
      margin: 0;
      font-size: 12px;
      line-height: 1.65;
      color: #475569;
    }
    .cover-error {
      color: #dc2626;
    }
    .cover-tip {
      color: #94a3b8;
      font-size: 11.5px;
    }
  }

  .publish-summary {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px 14px;
    border-radius: 12px;
    background: #f8fafc;
    border: 1px solid #eef2f7;

    .summary-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: 12.5px;
      span {
        color: #64748b;
        flex-shrink: 0;
      }
      strong {
        color: #1e293b;
        font-weight: 600;
        text-align: right;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 11px;
        color: #0f766e;
        background: #ecfdf5;
        padding: 2px 6px;
        border-radius: 6px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 68%;
      }
    }
  }

  .material-options {
    margin-top: 12px;
    padding: 12px 13px;
    border-radius: 12px;
    background: #f8fafc;
    border: 1px solid #e8eef5;

    .material-check {
      :deep(.el-checkbox__label) {
        font-size: 13px;
        font-weight: 600;
        color: #1e293b;
      }
    }

    .material-sub {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed #e2e8f0;

      p {
        margin: 6px 0 0;
        font-size: 11.5px;
        line-height: 1.65;
        color: #64748b;
      }

      &.is-seo {
        border-top: none;
        padding-top: 0;
        margin-top: 6px;
        font-size: 11.5px;
        line-height: 1.65;
        color: #0f766e;
      }
    }

    .executor-status {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 7px;
      font-size: 11.5px;
      color: #b45309;

      &.ok {
        color: #0f766e;
      }
    }
  }

  .publish-job-box {
    margin-top: 12px;
    padding: 12px 13px;
    border-radius: 12px;
    background: #f5f3ff;
    border: 1px solid #ddd6fe;

    &.is-success {
      background: #f0fdf4;
      border-color: #bbf7d0;
    }

    &.is-failed {
      background: #fef2f2;
      border-color: #fecaca;
    }

    .job-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 8px;

      strong {
        font-size: 12.5px;
        color: #1e293b;
      }

      .job-status {
        flex-shrink: 0;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.7);
        border: 1px solid rgba(100, 116, 139, 0.18);
        font-size: 10.5px;
        color: #64748b;
        text-transform: uppercase;
      }
    }

    .job-error {
      margin: 8px 0 0;
      font-size: 12px;
      line-height: 1.6;
      color: #b91c1c;
      word-break: break-word;
    }

    .job-warn {
      margin: 8px 0 0;
      font-size: 12px;
      line-height: 1.6;
      color: #b45309;
    }

    .job-meta {
      margin: 8px 0 0;
      font-size: 12px;
      line-height: 1.6;
      color: #0f766e;
    }

    .job-logs {
      margin: 8px 0 0;
      padding: 8px 10px;
      max-height: 120px;
      overflow: auto;
      border-radius: 8px;
      background: rgba(15, 23, 42, 0.06);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
      line-height: 1.55;
      color: #475569;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .job-actions {
      margin-top: 10px;
    }
  }

  .publish-buttons {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 14px;

    :deep(.el-button) {
      width: 100%;
      margin-left: 0;
    }

    .publish-main-btn {
      height: 44px;
      font-size: 15px;
      font-weight: 600;
      background: linear-gradient(120deg, #0f9f7f 0%, #0d9488 55%, #0e7490 100%);
      border: none;
      box-shadow: 0 8px 18px rgba(13, 148, 136, 0.28);
      &:hover {
        filter: brightness(1.06);
      }
    }
  }

  .publish-success {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 12px;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;

    strong {
      display: block;
      font-size: 14px;
      color: #166534;
    }
    p {
      margin: 3px 0 0;
      font-size: 12px;
      color: #15803d;
    }
  }

  .publish-success-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;

    :deep(.el-button) {
      margin-left: 0;
    }
  }

  @media (max-width: 1360px) {
    .studio-layout {
      grid-template-columns: minmax(0, 1fr) 430px;
    }
    .palette-grid,
    .typography-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  @media (max-width: 1100px) {
    .studio-layout {
      grid-template-columns: 1fr;
    }
    .studio-preview-panel {
      position: static;
    }
    .preview-stage {
      max-height: 560px;
    }
  }

  @media (max-width: 768px) {
    .studio-hero {
      flex-direction: column;
      padding: 20px 18px;
      h2 {
        font-size: 22px;
      }
      .hero-actions {
        flex-direction: row;
        align-items: stretch;
        flex-wrap: wrap;
      }
    }
    .studio-card {
      padding: 14px;
      border-radius: 14px;
    }
    .archetype-grid,
    .content-form,
    .publish-form,
    .ai-form {
      grid-template-columns: 1fr;
    }
    .publish-form .form-field.span-2,
    .ai-form .form-field.span-2 {
      grid-column: span 1;
    }
    .ai-card-head {
      flex-direction: column;
    }
    .ai-result-head {
      flex-direction: column;
      align-items: flex-start;
    }
    .palette-grid,
    .typography-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .generated-meta {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .card-head {
      flex-wrap: wrap;
    }
    .archetype-search {
      width: 100%;
    }
  }
</style>
