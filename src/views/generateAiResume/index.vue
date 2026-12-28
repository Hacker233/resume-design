<template>
  <div class="generate-ai-resume-box">
    <div class="genetate-content-box">
      <!-- 步骤条 -->
      <el-steps
        :active="active"
        align-center
        class="custom-steps-horizontal"
        finish-status="success"
      >
        <el-step title="第一步" description="填写简历关键信息">
          <template #icon>
            <div class="step-icon">
              <div class="progress-bar"></div>
              <span class="step-number">1</span>
            </div>
          </template>
        </el-step>
        <el-step v-if="!templateId" :title="templateId ? '' : '第二步'" description="选择生成方式">
          <template #icon>
            <div class="step-icon">
              <div class="progress-bar"></div>
              <span class="step-number">2</span>
            </div>
          </template>
        </el-step>
        <el-step :title="templateId ? '第二步' : '第三步'" description="AI智能生成简历">
          <template #icon>
            <div class="step-icon">
              <div class="progress-bar"></div>
              <span class="step-number">{{ lastActive + 1 }}</span>
            </div>
          </template>
        </el-step>
      </el-steps>
      <!-- 步骤具体内容 -->
      <div class="steps-components-box">
        <!-- 关键词填写区域 -->
        <key-words v-show="active === 0" ref="keyWordsRef"></key-words>
        <template v-if="!templateId">
          <!-- 模版选择区域 -->
          <ai-template-select v-if="active === 1" ref="aiTemplateSelectRef"></ai-template-select>
        </template>
        <!-- AI 简历生成区域 -->
        <ai-model-select
          v-if="active === lastActive && !isAiLoading && !generateResumeSuccess"
          ref="aiModelSelectRef"
        ></ai-model-select>
        <ResumeGenerateWorkspace
          v-if="active === lastActive && isAiLoading && !mdResume"
          :sections="taskSections"
          :progress="taskProgress"
          :message="loadingMessage"
          @cancel="cancleGenerateResume"
        />
        <!-- 生成的简历预览 -->
        <div
          v-if="active === lastActive && !isAiLoading && generateResumeSuccess && !mdResume"
          class="resume-preview-container"
        >
          <ResumePreview />
          <div class="preview-overlay">
            <!-- 毛玻璃遮罩层 -->
            <div class="frosted-glass"></div>
            <h3 class="cyber-title">全部内容查看请前往编辑页面</h3>
          </div>
        </div>
        <!-- Markdown简历生成结果 -->
        <transition v-if="mdResume" name="fade">
          <el-card class="detailed-report" shadow="hover">
            <!-- 等待效果 -->
            <div v-if="isAiLoading" class="report-loading">
              <ResumeGenerateWorkspace
                compact
                :sections="taskSections"
                :progress="taskProgress"
                :message="loadingMessage"
                @cancel="cancleGenerateResume"
              />
            </div>

            <!-- 诊断内容滚动区域 -->
            <div
              ref="reportContentRef"
              v-dompurify-html="renderedContent"
              class="ai-optimize-content markdown-body scrollable-content"
            ></div>
          </el-card>
        </transition>
      </div>
      <!-- 生成结果工具箱：JD 匹配度 + 单段优化 -->
      <div v-if="generateResumeSuccess && generatedDraft" class="ai-result-toolbox">
        <div v-if="jdMatchReport" class="jd-match-card">
          <div class="jd-match-head">
            <span class="jd-match-title">岗位 JD 匹配度</span>
            <strong class="jd-match-score">{{ jdMatchReport.score }}%</strong>
          </div>
          <div class="jd-match-tags">
            <span
              v-for="keyword in (jdMatchReport.matchedKeywords || []).slice(0, 10)"
              :key="`matched-${keyword}`"
              class="jd-tag is-matched"
            >
              ✓ {{ keyword }}
            </span>
            <span
              v-for="keyword in (jdMatchReport.missingKeywords || []).slice(0, 8)"
              :key="`missing-${keyword}`"
              class="jd-tag is-missing"
            >
              待补充 {{ keyword }}
            </span>
          </div>
          <p v-if="jdMatchReport.suggestions?.length" class="jd-match-tip">
            {{ jdMatchReport.suggestions[0] }}
          </p>
        </div>

        <div class="ai-rewrite-card" :class="{ 'is-busy': rewritingSection }">
          <div class="rewrite-card-head">
            <div class="rewrite-head-left">
              <span class="rewrite-spark">✦</span>
              <div>
                <div class="rewrite-title">AI 内容优化</div>
                <div class="rewrite-subtitle">
                  只优化所选模块，不影响其他内容；本次优化不额外扣简币，可撤销
                </div>
              </div>
            </div>
            <span class="rewrite-rule-badge">单模块优化</span>
          </div>

          <div class="rewrite-controls">
            <div class="rewrite-control-item">
              <label>选择模块</label>
              <el-select
                v-model="rewriteSectionKey"
                size="default"
                :disabled="rewritingSection"
                class="rewrite-section-select"
              >
                <el-option
                  v-for="item in rewriteSectionOptions"
                  :key="item.key"
                  :label="item.label"
                  :value="item.key"
                />
              </el-select>
            </div>

            <div class="rewrite-control-item">
              <label>优化方式</label>
              <el-select
                v-model="rewriteDirection"
                size="default"
                :disabled="rewritingSection"
                class="rewrite-direction-select"
              >
                <el-option
                  v-for="item in rewriteDirectionOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </div>

            <div class="rewrite-actions">
              <el-button
                type="primary"
                :loading="rewritingSection"
                @click="rewriteResumeSection('rewrite')"
              >
                优化本段
              </el-button>
              <el-tooltip
                :disabled="hasJobDescription"
                content="请先在关键词表单中填写目标岗位 JD"
                placement="top"
              >
                <span class="jd-optimize-wrap">
                  <el-button
                    :loading="rewritingSection"
                    :disabled="!hasJobDescription"
                    @click="rewriteResumeSection('jd')"
                  >
                    按 JD 优化本段
                  </el-button>
                </span>
              </el-tooltip>
            </div>
          </div>

          <div v-if="rewritingSection" class="rewrite-progress">
            <span class="rewrite-progress-dot"></span>
            <span>正在优化「{{ selectedRewriteLabel }}」内容，请稍候...</span>
          </div>
          <div
            v-else-if="rewriteStatus"
            class="rewrite-status"
            :class="{ 'is-error': rewriteStatusType === 'error' }"
          >
            <span class="rewrite-status-text">{{ rewriteStatus }}</span>
            <el-button
              v-if="rewriteStatusType === 'success' && rewriteHistory.length"
              link
              type="primary"
              size="small"
              @click="undoRewrite"
            >
              撤销上次修改
            </el-button>
          </div>
          <div v-else-if="rewriteHistory.length" class="rewrite-status is-info">
            <span class="rewrite-status-text">已保留上一次优化前的内容，可随时撤销。</span>
            <el-button link type="primary" size="small" @click="undoRewrite">
              撤销上次修改
            </el-button>
          </div>
        </div>
      </div>
      <template v-if="!generateResumeSuccess">
        <!-- 下一步 -->
        <template v-if="!isAiLoading">
          <div class="next-step-box">
            <div v-if="active !== 0" class="next-step">
              <el-button class="custom-button" @click="prevStep">上一步</el-button>
            </div>
            <div v-if="active !== lastActive" class="next-step">
              <el-button class="custom-button" @click="nextStep">下一步</el-button>
            </div>
            <div v-else class="next-step">
              <el-button class="custom-button" @click="generateResume">立即生成简历</el-button>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="next-step-box">
            <div class="next-step">
              <el-button class="custom-button" @click="cancleGenerateResume">取消生成</el-button>
            </div>
          </div>
        </template>
      </template>
      <template v-else>
        <div class="next-step-box">
          <div v-if="active !== 0" class="next-step">
            <el-button class="custom-button" @click="prevStep">上一步</el-button>
          </div>
          <div class="next-step">
            <el-button v-if="!mdResume" class="custom-button" :loading="isEditing" @click="goEdit">
              {{ isEditing ? '处理中...' : '前往编辑' }}
            </el-button>
            <el-button
              v-else
              class="custom-button"
              :loading="mdResumeLoading"
              @click="downloadReport"
            >
              {{ mdResumeLoading ? '正在生成中...' : '立即下载' }}
            </el-button>
          </div>
        </div>
      </template>
    </div>
  </div>

  <!-- 选择简历模版，或者直接生成Markdown -->
  <select-way-dialog
    :dialog-select-way-visible="dialogSelectWayVisible"
    @cancle="handleWayCancle"
    @update-success="handleWayUpdateSuccess"
  ></select-way-dialog>
  <footer-com />
</template>

<script lang="ts" setup>
  import { watch } from 'vue';
  import KeyWords from './components/KeyWords.vue';
  import AiTemplateSelect from './components/AiTemplateSelect.vue';
  import { getTemplateByIdAsync, getUsertemplateAsync } from '@/http/api/createTemplate';
  import AiModelSelect from './components/AiModelSelect.vue';
  import SelectWayDialog from './components/SelectWayDialog.vue';
  import {
  extractOptimizedResumeData,
  formatNumberWithCommas,
  restoreDataWithValidation
} from '@/utils/common';
  import appStore from '@/store';
  import { storeToRefs } from 'pinia';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';
  import {
    cancelResumeTaskAsync,
    getSerialNumberAsync,
    rewriteResumeSectionAsync,
    saveAiResumeDataAsync,
    startResumeTaskAsync,
    streamResumeTaskAsync
  } from '@/http/api/ai';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { cloneDeep } from 'lodash';
  import ResumeGenerateWorkspace from './components/ResumeGenerateWorkspace.vue';
  import ResumePreview from './components/ResumePreview.vue';
  import { ElNotification, ElMessage, ElMessageBox } from 'element-plus';
  import jianBImage from '@/assets/images/jianB.png';
  import LoginDialog from '@/components/LoginDialog/LoginDialog';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import { Loading } from '@element-plus/icons-vue';
  import MarkdownIt from 'markdown-it';

  const active = ref(0);
  const isEditing = ref(false); // 是否正在处理编辑
  const { userInfo } = storeToRefs(appStore.useUserInfoStore);

  const generateParams = ref({
    model: '',
    keyWords: '',
    template: null
  });

  // 下一步
  const keyWordsRef = ref<any>(null);
  const aiModelSelectRef = ref<any>(null);
  const aiTemplateSelectRef = ref<any>(null);
  const selectTemplateId = ref(''); // 选中的模版id
  const dialogSelectWayVisible = ref(false); // 选择生成方式弹窗

  const nextStep = () => {
    // 判断是否登录
    const { token } = appStore.useTokenStore;
    if (!token) {
      LoginDialog(true);
      return;
    }
    if (active.value === 0) {
      if (keyWordsRef.value) {
        keyWordsRef.value.ruleFormRef.validate((valid: any) => {
          if (valid) {
            const payload = keyWordsRef.value.getPayload();
            if (!keyWordsRef.value.hasAnySource()) {
              ElMessage.warning(
                '请至少填写一项教育经历、工作/实习经历、项目经历、技能或其他补充信息，避免生成空泛简历'
              );
              return;
            }
            generateParams.value.keyWords = payload;
            // 弹出弹窗：模版生成、直接生成Markdown
            if (!templateId) {
              dialogSelectWayVisible.value = true;
            } else {
              active.value++;
            }
          } else {
            ElMessage.warning('有必填项未填哦');
            return;
          }
        });
      }
    } else if (active.value === 1) {
      // 判断是否选中模版
      if (!aiTemplateSelectRef.value.selectTemplateId) {
        ElMessage.warning('请选择模版哦');
        return;
      }
      active.value++;
      selectTemplateId.value = aiTemplateSelectRef.value.selectTemplateId;
      // 查询简历模版JSON
      getTemplateData();
    }
  };

  // Markdown 渲染
  const md = new MarkdownIt({
    html: true,
    breaks: true,
    linkify: true,
    typographer: true
  });
  const renderedContent = computed(() => {
    // 去除开头和结尾的 ```markdown 或 ```
    const cleanedStr = str.value.replace(/^```markdown|```$/gm, '');
    return md.render(cleanedStr);
  });

  // 选择生成方式弹窗取消
  const handleWayCancle = () => {
    dialogSelectWayVisible.value = false;
  };

  // 选择生成方式弹窗更新成功
  const selectedOption = ref('template');
  const handleWayUpdateSuccess = (value: string) => {
    selectedOption.value = value;
    if (selectedOption.value === 'template') {
      dialogSelectWayVisible.value = false;
      active.value++;
    } else if (selectedOption.value === 'markdown') {
      dialogSelectWayVisible.value = false;
      active.value = 2;
    }
  };

  // 下载Markdown简历
  const downloadReport = () => {
    const blob = new Blob([str.value], { type: 'text/markdown;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `简历_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 查询模版数据
  const getTemplateData = async () => {
    const data = await getTemplateByIdAsync(selectTemplateId.value);
    if (data.status === 200) {
      generateParams.value.template = data.data.template_json;
    } else {
      generateParams.value.template = null;
      ElMessage.warning('未查询到该模版');
    }
  };

  // 判断是否带有模版ID
  const route = useRoute();
  const templateId = route.query.templateId as string;
  const lastActive = ref(2); // 最后一步的active
  if (templateId) {
    selectTemplateId.value = templateId;
    lastActive.value = 1;
    getTemplateData();
  }

  // 上一步
  const prevStep = () => {
    // 如果是生成MD简历, 直接回到第一步
    if (mdResume.value || selectedOption.value === 'markdown') {
      mdResume.value = false;
      isAiLoading.value = false;
      mdResumeLoading.value = false;
      generateResumeSuccess.value = false;
      active.value = 0;
      selectedOption.value = 'template';
      // 取消未完成的生成任务
      if (taskStreamController.value) {
        taskStreamController.value.abort();
        taskStreamController.value = null;
      }
      if (currentTaskId.value) {
        cancelResumeTaskAsync(currentTaskId.value).catch(() => {
          // ignore
        });
        currentTaskId.value = '';
      }
      taskProgress.value = 0;
      taskSections.value = defaultTaskSections();
      generatedDraft.value = null;
      generatedTaskId.value = '';
      jdMatchReport.value = null;
      resetRewriteState();
      sessionStorage.removeItem(pendingTaskStorageKey);
    }
    if (active.value === 0) {
      return;
    } else {
      isAiLoading.value = false;
      generateResumeSuccess.value = false;
      active.value--;
    }
  };

  // 判断是否是会员（统一权限层）
  const { isActiveMember: isMember } = useMembershipAccess();

  // 生成简历
  const isAiLoading = ref(false); // AI是否正在返回
  const modelObj = ref<any>(null);
  const generateResumeSuccess = ref(false); // 生成简历是否成功
  const { getUserIntegralTotal } = appStore.useUserInfoStore;
  const { userIntegralInfo } = storeToRefs(appStore.useUserInfoStore);
  const { HJNewJsonStore, fromAiGenerate } = storeToRefs(appStore.useCreateTemplateStore);
  let str = ref('');
  const serialNumber = ref('');
  const cancelRequested = ref(false);
  const mdResume = ref(false); // 是否生成的是md简历
  const mdResumeLoading = ref(false); // md简历是否正在生成
  const loadingMessage = ref('正在准备生成...');

  const pendingTaskStorageKey = 'aiResumePendingTask';
  const taskSections = ref<any[]>([]);
  const taskProgress = ref(0);
  const currentTaskId = ref('');
  const taskStreamController = ref<AbortController | null>(null);
  const taskReconnectAttempts = ref(0);
  const taskFinalReceived = ref(false);
  const generatedDraft = ref<any>(null);
  const generatedTaskId = ref('');
  const jdMatchReport = ref<any>(null);
  const rewriteSectionKey = ref('work');
  const rewriteDirection = ref<'professional' | 'concise' | 'achievement'>(
    'professional'
  );
  const rewriteDirectionOptions = [
    { value: 'professional', label: '更专业规范' },
    { value: 'concise', label: '更精简凝练' },
    { value: 'achievement', label: '突出职责成果' }
  ];
  const rewritingSection = ref(false);
  const rewriteStatus = ref('');
  const rewriteStatusType = ref<'success' | 'error' | ''>('');
  const rewriteHistory = ref<any[]>([]);
  const defaultRewriteSectionOptions = [
    { key: 'profile', label: '基本资料与个人简介' },
    { key: 'education', label: '教育背景' },
    { key: 'work', label: '工作 / 实习经历' },
    { key: 'projects', label: '项目经历' },
    { key: 'skills', label: '技能与证书' }
  ];

  const rewriteSectionOptions = computed(() => {
    const allowedKeys = ['profile', 'education', 'work', 'projects', 'skills'];
    const generated = (taskSections.value || [])
      .filter(
        (section: any) =>
          section?.key &&
          allowedKeys.includes(section.key) &&
          section.status === 'completed'
      )
      .map((section: any) => ({
        key: section.key,
        label: section.title || section.key
      }));
    return generated.length ? generated : defaultRewriteSectionOptions;
  });

  const selectedRewriteLabel = computed(
    () =>
      rewriteSectionOptions.value.find(
        (item: any) => item.key === rewriteSectionKey.value
      )?.label ||
      rewriteSectionOptions.value.find((item: any) => item.key === 'work')
        ?.label ||
      '所选模块'
  );

  const hasJobDescription = computed(() =>
    Boolean(String(generateParams.value.keyWords?.jobDescription || '').trim())
  );

  watch(
    rewriteSectionOptions,
    (options: any[]) => {
      if (!options.length) return;
      if (!options.some((item) => item.key === rewriteSectionKey.value)) {
        rewriteSectionKey.value =
          options.find((item) => item.key === 'work')?.key || options[0].key;
      }
    },
    { immediate: true }
  );

  const resetRewriteState = () => {
    rewriteStatus.value = '';
    rewriteStatusType.value = '';
    rewriteHistory.value = [];
    rewritingSection.value = false;
  };

  const rewriteResumeSection = async (action: 'rewrite' | 'jd') => {
    if (rewritingSection.value || !generatedDraft.value) return;
    if (action === 'jd' && !hasJobDescription.value) {
      ElMessage.warning('请先在关键词表单中填写目标岗位 JD，再使用按 JD 优化');
      return;
    }
    const targetLabel = selectedRewriteLabel.value;
    const snapshot = {
      draft: cloneDeep(generatedDraft.value),
      templateStore: cloneDeep(HJNewJsonStore.value),
      markdown: str.value,
      jdMatch: cloneDeep(jdMatchReport.value),
      label: targetLabel,
      mode: selectedOption.value === 'markdown' ? 'markdown' : 'template'
    };
    rewritingSection.value = true;
    rewriteStatus.value = '';
    rewriteStatusType.value = '';
    try {
      if (!generatedTaskId.value) {
        throw new Error('缺少本次生成任务标识，请重新生成简历后再使用单段优化');
      }
      const mode = selectedOption.value === 'markdown' ? 'markdown' : 'template';
      const params: any = {
        taskId: generatedTaskId.value,
        sectionKey: rewriteSectionKey.value,
        action,
        direction: action === 'jd' ? 'jd' : rewriteDirection.value,
        mode
      };
      const response = normalizeApiResponse(await rewriteResumeSectionAsync(params));
      if (response.status !== 200 || !response.data) {
        throw new Error(response.message || '重新生成失败，请重试');
      }
      const data = response.data;
      generatedDraft.value = data.draft || generatedDraft.value;
      jdMatchReport.value = data.jdMatch || jdMatchReport.value;
      if (mode === 'template' && data.modules) {
        const mergedData = restoreDataWithValidation(
          cloneDeep(HJNewJsonStore.value),
          data.modules
        );
        HJNewJsonStore.value = hideEmptyResumeModules(mergedData);
      } else if (data.markdown) {
        str.value = String(data.markdown);
      }
      rewriteHistory.value.push(snapshot);
      if (rewriteHistory.value.length > 3) {
        rewriteHistory.value.shift();
      }
      const directionLabel =
        rewriteDirectionOptions.find((item) => item.value === rewriteDirection.value)
          ?.label || '更专业规范';
      rewriteStatus.value =
        action === 'jd'
          ? `已按 JD 优化「${targetLabel}」`
          : `已按「${directionLabel}」优化「${targetLabel}」`;
      rewriteStatusType.value = 'success';
      ElMessage.success(
        action === 'jd' ? '已按 JD 优化本段内容' : '本段内容已优化'
      );
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error?.message || '优化失败，请重试';
      rewriteStatus.value = message;
      rewriteStatusType.value = 'error';
      ElMessage.error(message);
    } finally {
      rewritingSection.value = false;
    }
  };

  const undoRewrite = () => {
    const last = rewriteHistory.value.pop();
    if (!last) return;
    generatedDraft.value = last.draft;
    jdMatchReport.value = last.jdMatch;
    HJNewJsonStore.value = last.templateStore;
    str.value = last.markdown;
    rewriteStatus.value = `已撤销对「${last.label}」的修改`;
    rewriteStatusType.value = 'success';
    ElMessage.success('已撤销上次修改');
  };

  const defaultTaskSections = () => [
    {
      key: 'profile',
      title: '基本资料与个人简介',
      description: '补全基本信息、求职意向、个人简介与自我评价',
      status: 'pending',
      source: '',
      preview: []
    },
    {
      key: 'education',
      title: '教育背景',
      description: '整理学校、专业、学历、时间与主修课程',
      status: 'pending',
      source: '',
      preview: []
    },
    {
      key: 'work',
      title: '工作 / 实习经历',
      description: '按目标岗位与年限生成工作职责与成果',
      status: 'pending',
      source: '',
      preview: []
    },
    {
      key: 'projects',
      title: '项目经历',
      description: '生成与岗位相关的项目案例与亮点',
      status: 'pending',
      source: '',
      preview: []
    },
    {
      key: 'skills',
      title: '技能与证书',
      description: '整理技能特长、熟练度与证书奖项',
      status: 'pending',
      source: '',
      preview: []
    }
  ];

  const resetGenerationState = () => {
    isAiLoading.value = false;
    mdResumeLoading.value = false;
  };

  const hideEmptyResumeModules = (resumeData: any) => {
    const valueHasContent = (val: any): boolean => {
      if (val === null || val === undefined) return false;
      if (Array.isArray(val)) {
        return val.some((item: any) => {
          if (item === null || item === undefined) return false;
          if (typeof item === 'string' || typeof item === 'number') {
            return String(item).trim() !== '';
          }
          if (typeof item === 'object') {
            if (item.content && typeof item.content === 'object' && 'value' in item.content) {
              return valueHasContent(item.content.value);
            }
            if ('value' in item) return valueHasContent(item.value);
            return Object.values(item).some((inner) => valueHasContent(inner));
          }
          return false;
        });
      }
      return String(val).trim() !== '';
    };

    (resumeData?.componentsTree || []).forEach((module: any) => {
      if (!module) return;
      const ds = module.dataSource || {};
      let hasContent = false;
      if (ds.list && Array.isArray(ds.list.value)) {
        hasContent = ds.list.value.some((item: any) =>
          Object.keys(item || {}).some((key) => {
            if (key === 'avatar') return false;
            const field = item[key];
            const value =
              field && typeof field === 'object' && 'value' in field
                ? field.value
                : field;
            return valueHasContent(value);
          })
        );
      } else {
        hasContent = Object.keys(ds).some((key) => {
          if (key === 'avatar') return false;
          const field = ds[key];
          const value =
            field && typeof field === 'object' && 'value' in field
              ? field.value
              : field;
          return valueHasContent(value);
        });
      }
      if (!hasContent && module.customProps) {
        module.customProps.showModule = false;
      }
    });
    return resumeData;
  };

  const showMissingInfoTips = (data: any) => {
    const aiSuggested: string[] = data?.aiSuggested || [];
    const fallbackSections: string[] = data?.fallbackSections || [];
    if (!aiSuggested.length && !fallbackSections.length) return;
    ElNotification({
      title: '完整简历已生成',
      message: fallbackSections.length
        ? `部分模块（${fallbackSections.join('、')}）已由岗位知识库兜底补全，请进入编辑页核对修改后使用。`
        : '已根据目标岗位自动补全部分示例信息，请进入编辑页核对修改后使用。',
      type: 'success',
      duration: 6000
    });
  };

  const failGeneration = (message: string) => {
    if (cancelRequested.value) return;
    if (taskStreamController.value) {
      taskStreamController.value.abort();
      taskStreamController.value = null;
    }
    resetGenerationState();
    generateResumeSuccess.value = false;
    generatedDraft.value = null;
    generatedTaskId.value = '';
    jdMatchReport.value = null;
    resetRewriteState();
    mdResume.value = false;
    currentTaskId.value = '';
    taskProgress.value = 0;
    sessionStorage.removeItem(pendingTaskStorageKey);
    ElMessage.error(message || 'AI 智能简历生成失败，请重试');
  };

  const finalizeTaskResult = (data: any) => {
    const finishedTaskId = data?.taskId || currentTaskId.value;
    resetGenerationState();
    resetRewriteState();
    taskStreamController.value = null;
    currentTaskId.value = '';
    generatedTaskId.value = finishedTaskId || generatedTaskId.value;
    generatedDraft.value = data?.draft || null;
    jdMatchReport.value = data?.jdMatch || null;
    sessionStorage.removeItem(pendingTaskStorageKey);
    try {
      if (selectedOption.value === 'template') {
        const modules = data?.modules;
        if (!modules || typeof modules !== 'object' || !Object.keys(modules).length) {
          throw new Error('AI 未返回有效的简历内容');
        }
        const mergedData = restoreDataWithValidation(
          cloneDeep(HJNewJsonStore.value),
          modules
        );
        const resetData = hideEmptyResumeModules(mergedData);
        HJNewJsonStore.value = resetData;
        mdResume.value = false;
        ElMessage.success('AI简历生成成功');
        generateResumeSuccess.value = true;
        if (!userInfo.value.isAllFree && !modelObj.value?.model_is_free) {
          getUserIntegralTotal();
        }
        showMissingInfoTips(data);
        saveAiResumeDataAsync({
          serial_number: serialNumber.value,
          ai_model: generateParams.value.model,
          ai_content: JSON.stringify(resetData),
          resume_id: selectTemplateId.value,
          resume_type: 'TEMPLATE'
        }).catch(() => {
          // 保存记录失败不影响已生成简历
        });
      } else {
        const markdown = data?.markdown || '';
        if (!String(markdown).trim()) {
          throw new Error('AI 返回的 Markdown 内容为空');
        }
        str.value = String(markdown);
        mdResume.value = true;
        generateResumeSuccess.value = true;
        ElMessage.success('AI简历生成成功');
        if (!userInfo.value.isAllFree && !modelObj.value?.model_is_free) {
          getUserIntegralTotal();
        }
        showMissingInfoTips(data);
        saveAiResumeDataAsync({
          serial_number: serialNumber.value,
          ai_model: generateParams.value.model,
          ai_content: str.value,
          resume_id: '',
          resume_type: 'MD'
        }).catch(() => {
          // 保存记录失败不影响已生成简历
        });
      }
    } catch (error: any) {
      console.error('生成结果处理失败:', error);
      generateResumeSuccess.value = false;
      mdResume.value = false;
      ElMessage.error(error?.message || '简历结果处理失败，请重试');
    }
  };

  const handleTaskEvent = (event: any) => {
    if (!event || typeof event !== 'object') return;
    const type = event.type;
    if (type === 'task') {
      if (event.mode) {
        selectedOption.value = event.mode === 'markdown' ? 'markdown' : 'template';
        if (event.mode === 'markdown') mdResume.value = true;
      }
      if (Array.isArray(event.sections) && event.sections.length) {
        taskSections.value = event.sections;
      }
      if (typeof event.progress === 'number') taskProgress.value = event.progress;
      if (event.message) loadingMessage.value = event.message;
      return;
    }
    if (type === 'progress') {
      if (event.message) loadingMessage.value = event.message;
      if (typeof event.progress === 'number') taskProgress.value = event.progress;
      if (Array.isArray(event.sections) && event.sections.length) {
        taskSections.value = event.sections;
      }
      return;
    }
    if (type === 'section') {
      const section = event.section;
      if (section?.key) {
        const index = taskSections.value.findIndex((item) => item.key === section.key);
        if (index >= 0) {
          taskSections.value.splice(index, 1, {
            ...taskSections.value[index],
            ...section
          });
        } else {
          taskSections.value.push(section);
        }
      }
      if (typeof event.progress === 'number') taskProgress.value = event.progress;
      if (event.message) loadingMessage.value = event.message;
      if (typeof event.completed === 'number' && typeof event.total === 'number' && event.total > 0) {
        const calc = Math.round((event.completed / event.total) * 95) + 3;
        if (calc > taskProgress.value) taskProgress.value = Math.min(98, calc);
      }
      return;
    }
    if (type === 'cancelled') {
      failGeneration(event.message || '生成已取消');
      return;
    }
    if (type === 'complete') {
      taskFinalReceived.value = true;
      taskProgress.value = 100;
      finalizeTaskResult(event.data);
      return;
    }
  };

  const handleTaskError = (error: any) => {
    if (cancelRequested.value) return;
    const message = error?.message || 'AI 智能简历生成失败，请重试';
    const canReconnect =
      Boolean(currentTaskId.value) &&
      !taskFinalReceived.value &&
      taskReconnectAttempts.value < 2 &&
      /连接已中断|网络|Network|Failed to fetch|超时|timeout/i.test(message);
    if (canReconnect) {
      taskReconnectAttempts.value += 1;
      loadingMessage.value = '生成连接中断，正在重新连接生成任务...';
      const taskId = currentTaskId.value;
      window.setTimeout(() => {
        if (taskId && currentTaskId.value === taskId && !taskFinalReceived.value) {
          attachTaskStream(taskId);
        }
      }, 1200);
      return;
    }
    failGeneration(message);
  };

  const handleTaskComplete = () => {
    if (cancelRequested.value) return;
    if (taskFinalReceived.value) return;
    const canReconnect =
      Boolean(currentTaskId.value) && taskReconnectAttempts.value < 2;
    if (canReconnect) {
      taskReconnectAttempts.value += 1;
      const taskId = currentTaskId.value;
      window.setTimeout(() => {
        if (taskId && currentTaskId.value === taskId && !taskFinalReceived.value) {
          attachTaskStream(taskId);
        }
      }, 1000);
      return;
    }
    failGeneration('生成连接已中断，请重试');
  };

  const attachTaskStream = (taskId: string) => {
    if (taskStreamController.value) {
      try {
        taskStreamController.value.abort();
      } catch {
        // ignore
      }
      taskStreamController.value = null;
    }
    taskStreamController.value = streamResumeTaskAsync(
      taskId,
      handleTaskEvent,
      handleTaskError,
      handleTaskComplete
    );
  };

  const startGenerationTask = async () => {
    let serialNumberResult: any;
    try {
      serialNumberResult = normalizeApiResponse(await getSerialNumberAsync());
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message || error?.message || '流水号生成失败');
      return;
    }
    if (serialNumberResult.status !== 200 || !serialNumberResult.data) {
      ElMessage.error(serialNumberResult.message || '流水号生成失败');
      return;
    }
    serialNumber.value = String(serialNumberResult.data);

    cancelRequested.value = false;
    taskReconnectAttempts.value = 0;
    taskFinalReceived.value = false;
    taskProgress.value = 0;
    generatedDraft.value = null;
    generatedTaskId.value = '';
    jdMatchReport.value = null;
    resetRewriteState();
    taskSections.value = defaultTaskSections();
    isAiLoading.value = true;
    mdResumeLoading.value = selectedOption.value === 'markdown';
    mdResume.value = selectedOption.value === 'markdown';
    generateResumeSuccess.value = false;
    loadingMessage.value = '正在创建生成任务...';

    const mode = selectedOption.value === 'markdown' ? 'markdown' : 'template';
    const params: any = {
      model: generateParams.value.model,
      keywords: generateParams.value.keyWords,
      serialNumber: serialNumber.value,
      mode
    };
    if (mode === 'template') {
      params.template = extractOptimizedResumeData(cloneDeep(HJNewJsonStore.value));
    }

    let startResponse: any;
    try {
      startResponse = normalizeApiResponse(await startResumeTaskAsync(params));
    } catch (error: any) {
      failGeneration(error?.response?.data?.message || error?.message || '创建生成任务失败');
      return;
    }
    if (
      startResponse.status !== 200 ||
      !startResponse.data?.taskId
    ) {
      failGeneration(startResponse.message || '创建生成任务失败');
      return;
    }

    currentTaskId.value = startResponse.data.taskId;
    if (Array.isArray(startResponse.data.sections) && startResponse.data.sections.length) {
      taskSections.value = startResponse.data.sections;
    }
    loadingMessage.value = '任务已创建，正在连接生成进度...';

    try {
      sessionStorage.setItem(
        pendingTaskStorageKey,
        JSON.stringify({
          taskId: currentTaskId.value,
          mode,
          template: mode === 'template' ? generateParams.value.template : null,
          templateId: selectTemplateId.value,
          serialNumber: serialNumber.value,
          model: generateParams.value.model,
          keywords: generateParams.value.keyWords
        })
      );
    } catch {
      // sessionStorage 不可用不影响当前流程
    }

    attachTaskStream(currentTaskId.value);
  };

  const generateResume = async () => {
    generateParams.value.model = aiModelSelectRef.value?.selectedModel || '';
    modelObj.value = aiModelSelectRef.value?.aiModelObj || {};
    if (!generateParams.value.model) {
      ElMessage.warning('请先选择AI模型');
      return;
    }
    if (!generateParams.value.keyWords) {
      ElMessage.warning('请填写关键词');
      return;
    } else if (selectedOption.value === 'template' && !generateParams.value.template) {
      ElMessage.warning('请选择模版');
      return;
    }

    if (!userInfo.value.isAllFree) {
      const payValue = Math.abs(Number(aiModelSelectRef.value?.payValue) || 0);
      if (!modelObj.value?.model_is_free) {
        if (userIntegralInfo.value.integralTotal < payValue) {
          ElMessage.warning('简币不足');
          return;
        }
        try {
          await ElMessageBox.confirm(
            `<div style="display: flex; align-items: center;">本次操作将消耗 ${formatNumberWithCommas(
              payValue
            )} <img style="margin-left: 5px;" width="22" src="${jianBImage}" alt="简币" />，是否继续？</div>`,
            '提示',
            {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning',
              dangerouslyUseHTMLString: true
            }
          );
        } catch (error) {
          return;
        }
      } else if (!isMember.value) {
        ElMessage.warning('该模型为会员专享，请开通会员或选择其他模型');
        return;
      }
    }

    if (selectedOption.value === 'template') {
      if (!generateParams.value.template) {
        ElMessage.warning('请先选择简历模板');
        return;
      }
      HJNewJsonStore.value = generateParams.value.template;
      mdResume.value = false;
    } else {
      mdResume.value = true;
    }
    startGenerationTask();
  };

  const cancleGenerateResume = () => {
    cancelRequested.value = true;
    if (currentTaskId.value) {
      cancelResumeTaskAsync(currentTaskId.value).catch(() => {
        // 取消失败不影响本地关闭进度
      });
    }
    if (taskStreamController.value) {
      taskStreamController.value.abort();
      taskStreamController.value = null;
    }
    resetGenerationState();
    generateResumeSuccess.value = false;
    generatedDraft.value = null;
    generatedTaskId.value = '';
    jdMatchReport.value = null;
    resetRewriteState();
    mdResume.value = false;
    currentTaskId.value = '';
    taskProgress.value = 0;
    taskSections.value = defaultTaskSections();
    sessionStorage.removeItem(pendingTaskStorageKey);
  };

  const restorePendingTask = () => {
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(pendingTaskStorageKey);
      if (!raw) return;
      const payload = JSON.parse(raw);
      if (!payload?.taskId) {
        sessionStorage.removeItem(pendingTaskStorageKey);
        return;
      }
      selectedOption.value = payload.mode === 'markdown' ? 'markdown' : 'template';
      if (payload.mode === 'template' && payload.template) {
        generateParams.value.template = payload.template;
        selectTemplateId.value = payload.templateId || selectTemplateId.value;
        HJNewJsonStore.value = payload.template;
      }
      if (payload.serialNumber) serialNumber.value = payload.serialNumber;
      if (payload.model) generateParams.value.model = payload.model;
      if (payload.keywords) generateParams.value.keyWords = payload.keywords;
      active.value = lastActive.value;
      currentTaskId.value = payload.taskId;
      cancelRequested.value = false;
      taskReconnectAttempts.value = 0;
      taskFinalReceived.value = false;
      taskProgress.value = 0;
      generatedDraft.value = null;
      generatedTaskId.value = '';
      jdMatchReport.value = null;
      resetRewriteState();
      taskSections.value = defaultTaskSections();
      isAiLoading.value = true;
      mdResumeLoading.value = payload.mode === 'markdown';
      mdResume.value = payload.mode === 'markdown';
      generateResumeSuccess.value = false;
      loadingMessage.value = '正在恢复生成任务...';
      attachTaskStream(payload.taskId);
    } catch {
      sessionStorage.removeItem(pendingTaskStorageKey);
    }
  };

  onMounted(() => {
    restorePendingTask();
  });

  // 前往编辑
  const router = useRouter();
  const goEdit = async () => {
    if (!generateResumeSuccess.value || !selectTemplateId.value) {
      ElMessage.warning('请先生成简历哦');
      return;
    }

    isEditing.value = true;
    try {
      // 查询用户是否使用过该模版创建过简历
      const { data } = await getUsertemplateAsync(selectTemplateId.value);
      if (data.status === 200) {
        // 使用ElMessageBox代替ElMessage.warning
        try {
          await ElMessageBox.confirm(
            '检测到您已经使用过该模板创建过简历，此操作将覆盖原有数据，请谨慎操作？',
            '提示',
            {
              confirmButtonText: '继续编辑',
              cancelButtonText: '取消',
              type: 'warning'
            }
          );
          fromAiGenerate.value = true;
          router.push({
            path: `/designResume/${selectTemplateId.value}`
          });
        } catch (error) {
          // 用户点击了"取消"或关闭了对话框
          console.log('用户取消了编辑操作');
          return;
        }
      } else {
        fromAiGenerate.value = true;
        router.push({
          path: `/designResume/${selectTemplateId.value}`
        });
      }
    } catch (error) {
      ElMessage.error('处理编辑请求时出错');
    } finally {
      isEditing.value = false;
    }
  };
</script>
<style src="../../style/markdown.css"></style>
<style lang="scss" scoped>
  .generate-ai-resume-box {
    width: 100vw;
    min-height: calc(100vh - 65px);
    background: linear-gradient(180deg, #efe5fd 0%, #fbf9fe 100%);
    display: flex;
    align-items: flex-start;
    justify-content: center;

    .genetate-content-box {
      width: 80%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding-top: 40px;

      .custom-steps-horizontal {
        width: 80%;
        max-width: 1400px;
        padding: 40px 0;
        background: rgba(255, 255, 255, 0.95);
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(143, 102, 214, 0.15);
        backdrop-filter: blur(8px);
        :deep(.el-step__head) {
          &.is-process,
          &.is-success {
            .step-icon {
              border-color: #8e6cf7;

              .step-number {
                color: #fff;
              }

              .progress-bar {
                width: 100%;
                background: #8e6cf7;
              }
            }
          }

          &.is-wait {
            .step-icon {
              border-color: #e0d6ff;

              .progress-bar {
                background: #e0d6ff;
              }
            }
          }
        }

        :deep(.el-step__title) {
          font-size: 18px;
          color: #2d264b;
          font-weight: 600;
          margin-top: 12px;
        }

        :deep(.el-step__description) {
          font-size: 14px;
          color: #6c6a8a;
          display: flex;
          margin: 8px auto 0;
          justify-content: center;
        }

        :deep(.el-step__line) {
          top: 16px;
          background: linear-gradient(to right, #e0d6ff 50%, #8e6cf7);
        }
      }

      .step-icon {
        width: 56px;
        height: 56px;
        border: 2px solid;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        background: white;
        transition: all 0.3s ease;
        flex-shrink: 0;

        .step-number {
          font-size: 20px;
          font-weight: 700;
          position: relative;
          z-index: 2;
          transition: color 0.3s ease;
        }

        .progress-bar {
          position: absolute;
          width: 0%;
          height: 56px;
          border-radius: 28px;
          background: #e0d6ff;
          transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
      }
    }
    .steps-components-box {
      width: 80%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding-top: 40px;
    }
    .next-step-box {
      width: 80%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 40px 0;

      .next-step {
        background: #fff0f9;
        border-radius: 99px;
        box-shadow: 0 3px 24px 1px #aba9ad66;
        cursor: pointer;
        height: 60px;
        overflow: hidden;
        padding: 8px;
        width: 280px;
        transition: all 0.3s ease;

        &:first-child {
          margin: 0 10px;
        }

        &:last-child {
          margin: 0 10px;
        }

        &:hover {
          opacity: 0.7;
        }
      }
    }
  }

  // 自定义按钮样式
  .custom-button {
    background: linear-gradient(138deg, #3b2af9, #562cf7 22%, #dd34ee 89%, #f5e17d) !important;
    border-radius: 99px !important;
    box-shadow: 0 0 4px 1px #9569c066 !important;
    color: #fff !important;
    font-size: 18px !important;
    height: 100% !important;
    width: 100% !important;
    letter-spacing: 2px !important;
    border: none !important;
    padding: 0 !important;
    transition: all 0.3s ease !important;

    &.is-loading {
      opacity: 0.7;
    }
  }

  .resume-preview-container {
    position: relative;
    width: 820px;
  }

  .preview-overlay {
    height: 60px;
    width: 100%;
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    .frosted-glass {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(218, 232, 254, 0.6);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      z-index: 10;
    }

    .cyber-title {
      font-family: 'Orbitron', sans-serif;
      color: #5a4ff3;
      text-shadow: 0 0 10px rgba(90, 79, 243, 0.3), 0 0 20px rgba(90, 79, 243, 0.2);
      margin-bottom: 16px;
      font-size: 18px;
      letter-spacing: 1px;
      background: linear-gradient(90deg, #5a4ff3, #00d2ff);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: textGlow 2s infinite alternate;
      margin: 0;
      padding: 0;
      z-index: 11;
    }
  }

  /* 报告卡片 */
  .detailed-report {
    margin-top: 22px;
    min-width: 820px;
    max-width: 1200px;

    :deep(.el-card__body) {
      padding: 20px;
    }

    h3 {
      font-size: 1.2rem;
      margin-bottom: 30px;
      color: #333;
    }
    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;

      h3 {
        font-size: 1.2rem;
        color: #333;
        margin: 0;
      }

      .download-btn {
        font-size: 0.85rem;
        padding: 6px 12px;
        height: auto;
        background-color: #4096ff;
        border-color: #4096ff;

        &:hover {
          background-color: #337ecc;
          border-color: #337ecc;
        }
      }
    }

    .report-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      .loading-tip {
        margin-top: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
        color: #888;
        font-size: 0.95rem;
      }
    }
  }

  /* 过渡 */
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.2s;
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }

  /* 响应式 */
  @media screen and (max-width: 1024px) {
    .generate-ai-resume-box {
      .genetate-content-box {
        width: 100%;
        padding: 16px 12px 24px;
        box-sizing: border-box;

        .custom-steps-horizontal {
          width: 100%;
          padding: 20px 8px;
          box-sizing: border-box;

          :deep(.el-step__title) {
            font-size: 14px;
            margin-top: 8px;
          }

          :deep(.el-step__description) {
            font-size: 12px;
          }
        }

        .steps-components-box {
          width: 100%;
          padding-top: 12px;
          box-sizing: border-box;
        }

        .next-step-box {
          width: 100%;
          margin: 20px 0;
          flex-wrap: wrap;
          gap: 10px;

          .next-step {
            width: 100%;
            max-width: 280px;
            height: 52px;
            margin: 0 !important;
          }
        }
      }

      .resume-preview-container {
        width: 100%;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }
    }

    .detailed-report {
      min-width: 0 !important;
      width: 100%;
      margin-top: 12px;
    }
  }

  @media screen and (max-width: 768px) {
    .page-header .title {
      font-size: 1.9rem;
    }
    .action-buttons {
      flex-direction: column;
    }
    .upload-btn,
    .diagnose-btn {
      width: 100%;
    }
    .report-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }
  }
  .scrollable-content {
    padding: 20px;
    border: 1px solid #ebeef5;
    border-radius: 6px;
    background-color: #fff;
  }

  .scroll-to-bottom-btn {
    position: fixed;
    bottom: 80px; /* 距离底部，可调整 */
    right: 40px; /* 距离右侧 */
    z-index: 1000;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }

  .ai-result-toolbox {
    width: min(920px, 100%);
    margin: 18px auto 4px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-sizing: border-box;
  }

  .jd-match-card {
    padding: 14px 16px;
    border-radius: 14px;
    border: 1px solid #e3ecfb;
    background: #fff;
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.08);

    .jd-match-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }

    .jd-match-title {
      font-size: 14px;
      font-weight: 700;
      color: #303133;
    }

    .jd-match-score {
      font-size: 20px;
      font-weight: 800;
      color: #3d6fe0;
      line-height: 1;
    }

    .jd-match-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .jd-tag {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      line-height: 1.6;
      white-space: nowrap;

      &.is-matched {
        background: #eaf8f0;
        color: #238a5c;
      }

      &.is-missing {
        background: #fff6e8;
        color: #b26a00;
      }
    }

    .jd-match-tip {
      margin: 10px 0 0;
      font-size: 12px;
      color: #7b8799;
      line-height: 1.6;
    }
  }

  .ai-rewrite-card {
    padding: 16px 18px;
    border-radius: 16px;
    border: 1px solid #e7edf9;
    background: linear-gradient(135deg, #ffffff 0%, #f8fbff 100%);
    box-shadow: 0 8px 24px rgba(102, 126, 234, 0.08);
    transition: border-color 0.2s, box-shadow 0.2s;

    &.is-busy {
      border-color: #cbdafe;
      box-shadow: 0 10px 28px rgba(102, 126, 234, 0.14);
    }
  }

  .rewrite-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }

  .rewrite-head-left {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-width: 0;
  }

  .rewrite-spark {
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 15px;
    background: linear-gradient(135deg, #6e8cff, #9a6be8);
    box-shadow: 0 4px 10px rgba(110, 140, 255, 0.28);
  }

  .rewrite-title {
    font-size: 15px;
    font-weight: 700;
    color: #303133;
    line-height: 1.4;
  }

  .rewrite-subtitle {
    margin-top: 3px;
    font-size: 12px;
    color: #8f99a8;
    line-height: 1.5;
  }

  .rewrite-rule-badge {
    flex-shrink: 0;
    padding: 3px 9px;
    border-radius: 999px;
    background: #eef5ff;
    color: #3b67d6;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }

  .rewrite-controls {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr) auto;
    gap: 12px;
    align-items: end;
  }

  .rewrite-control-item {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;

    label {
      font-size: 12px;
      color: #7b8799;
      line-height: 1.4;
    }
  }

  .rewrite-section-select,
  .rewrite-direction-select {
    width: 100%;
  }

  .rewrite-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    padding-bottom: 1px;

    .el-button {
      min-width: 104px;
      margin-left: 0 !important;
      border-radius: 9px;
    }

    .el-button--primary {
      border: none;
      background: linear-gradient(135deg, #6e8cff 0%, #8467e8 100%);
      box-shadow: 0 5px 14px rgba(110, 140, 255, 0.28);

      &:hover:not(.is-disabled) {
        background: linear-gradient(135deg, #5d7df8 0%, #7556dc 100%);
      }
    }
  }

  .jd-optimize-wrap {
    display: inline-flex;
  }

  .rewrite-progress,
  .rewrite-status {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-top: 12px;
    padding: 8px 11px;
    border-radius: 9px;
    font-size: 12px;
    line-height: 1.5;
  }

  .rewrite-progress {
    background: #f2f7ff;
    color: #3f63d4;
  }

  .rewrite-progress-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    background: #5a7bf3;
    animation: rewritePulse 1.1s ease-in-out infinite;
  }

  .rewrite-status {
    background: #eefaf4;
    color: #24845a;

    &.is-error {
      background: #fff2f0;
      color: #c45656;
    }

    &.is-info {
      background: #f5f7fb;
      color: #7b8799;
    }
  }

  .rewrite-status-text {
    min-width: 0;
  }

  @keyframes rewritePulse {
    0%,
    100% {
      opacity: 0.45;
      transform: scale(0.9);
    }
    50% {
      opacity: 1;
      transform: scale(1.25);
    }
  }

  @media screen and (max-width: 768px) {
    .ai-result-toolbox {
      width: 100%;
      padding: 0 12px;
    }

    .ai-rewrite-card {
      padding: 13px 12px;
    }

    .rewrite-card-head {
      flex-direction: column;
      gap: 6px;
    }

    .rewrite-controls {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    .rewrite-actions {
      flex-direction: column;
      align-items: stretch;
      padding-bottom: 0;

      .el-button,
      .jd-optimize-wrap {
        width: 100%;
      }

      .jd-optimize-wrap .el-button {
        width: 100%;
      }
    }
  }
</style>
