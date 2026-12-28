<template>
  <el-dialog
    :model-value="dialogGenerateVisible"
    title="AI智能生成简历"
    width="830px"
    :show-close="false"
    :close-on-click-modal="false"
    append-to-body
    class="ai-generate-dialog"
    @open="handleOpen"
  >
    <div class="ai-generate-dialog-content">
      <!-- 关键词填写 -->
      <key-words v-show="active === 0 && !isAiLoading" ref="keyWordsRef"></key-words>
      <!-- 模型选择 -->
      <ai-model-select
        v-show="active === 1 && !isAiLoading"
        ref="aiModelSelectRef"
      ></ai-model-select>
      <!-- AI生成中 -->
      <div v-if="active === 1 && isAiLoading" class="ai-generate-loading">
        <ResumeGenerateWorkspace
          compact
          title="AI 正在生成简历内容"
          :sections="taskSections"
          :progress="taskProgress"
          :message="loadingMessage"
          @cancel="cancle"
        />
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancle">取消</el-button>
        <el-button v-if="active === 1 && !isAiLoading" type="primary" @click="prevStep"
          >上一步</el-button
        >
        <el-button
          type="primary"
          :loading="isAiLoading"
          :disabled="isAiLoading"
          @click="nextStep"
          >{{ submitButtonName }}</el-button
        >
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
  import KeyWords from '@/views/generateAiResume/components/KeyWords.vue';
  import AiModelSelect from '@/views/generateAiResume/components/AiModelSelect.vue';
  import appStore from '@/store';
  import { storeToRefs } from 'pinia';
  import { cloneDeep } from 'lodash';
  import {
    extractOptimizedResumeData,
    formatNumberWithCommas,
    restoreDataWithValidation
  } from '@/utils/common';
  import { ElMessage, ElMessageBox, ElNotification } from 'element-plus';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import jianBImage from '@/assets/images/jianB.png';
  import {
    cancelResumeTaskAsync,
    getSerialNumberAsync,
    startResumeTaskAsync,
    streamResumeTaskAsync
  } from '@/http/api/ai';
  import ResumeGenerateWorkspace from '@/views/generateAiResume/components/ResumeGenerateWorkspace.vue';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';

  const emit = defineEmits(['cancle', 'updateSuccess']);

  interface TDialog {
    dialogGenerateVisible: boolean;
  }

  withDefaults(defineProps<TDialog>(), {
    dialogGenerateVisible: false
  });

  const { userInfo } = storeToRefs(appStore.useUserInfoStore);
  const { userIntegralInfo } = storeToRefs(appStore.useUserInfoStore);
  const { isActiveMember: isMember } = useMembershipAccess();

  const submitButtonName = ref('下一步');
  const active = ref(0);
  const generateParams = ref({
    model: '',
    keyWords: null as any,
    template: null as any
  });

  const isAiLoading = ref(false);
  const loadingMessage = ref('正在准备生成...');
  const { HJNewJsonStore, fromAiGenerate } = storeToRefs(appStore.useCreateTemplateStore);
  const { getUserIntegralTotal } = appStore.useUserInfoStore;
  const serialNumber = ref('');
  const cancelRequested = ref(false);

  const taskSections = ref<any[]>([]);
  const taskProgress = ref(0);
  const currentTaskId = ref('');
  const taskStreamController = ref<AbortController | null>(null);
  const taskReconnectAttempts = ref(0);
  const taskFinalReceived = ref(false);

  const defaultTaskSections = () => [
    { key: 'profile', title: '基本资料与个人简介', description: '补全基本信息、求职意向、个人简介与自我评价', status: 'pending', source: '', preview: [] },
    { key: 'education', title: '教育背景', description: '整理学校、专业、学历、时间与主修课程', status: 'pending', source: '', preview: [] },
    { key: 'work', title: '工作 / 实习经历', description: '按目标岗位与年限生成工作职责与成果', status: 'pending', source: '', preview: [] },
    { key: 'projects', title: '项目经历', description: '生成与岗位相关的项目案例与亮点', status: 'pending', source: '', preview: [] },
    { key: 'skills', title: '技能与证书', description: '整理技能特长、熟练度与证书奖项', status: 'pending', source: '', preview: [] }
  ];

  const stopTaskStream = () => {
    if (taskStreamController.value) {
      try {
        taskStreamController.value.abort();
      } catch {
        // ignore
      }
      taskStreamController.value = null;
    }
  };

  // 取消
  const cancle = () => {
    cancelRequested.value = true;
    if (currentTaskId.value) {
      cancelResumeTaskAsync(currentTaskId.value).catch(() => {});
      currentTaskId.value = '';
    }
    stopTaskStream();
    isAiLoading.value = false;
    fromAiGenerate.value = false;
    emit('cancle');
  };

  const handleOpen = () => {
    active.value = 0;
    submitButtonName.value = '下一步';
    fromAiGenerate.value = true;
    isAiLoading.value = false;
    loadingMessage.value = '正在准备生成...';
    taskSections.value = defaultTaskSections();
    taskProgress.value = 0;
    currentTaskId.value = '';
    cancelRequested.value = false;
    taskFinalReceived.value = false;
  };

  const prevStep = () => {
    if (active.value === 0) return;
    isAiLoading.value = false;
    active.value--;
  };

  const keyWordsRef = ref<any>(null);
  const aiModelSelectRef = ref<any>(null);
  const modelObj = ref<any>(null);

  const nextStep = async () => {
    if (isAiLoading.value) return;
    if (active.value === 0) {
      if (keyWordsRef.value) {
        keyWordsRef.value.ruleFormRef.validate((valid: any) => {
          if (valid) {
            if (!keyWordsRef.value.hasAnySource()) {
              ElMessage.warning(
                '请至少填写一项教育经历、工作/实习经历、项目经历、技能或其他补充信息'
              );
              return;
            }
            generateParams.value.keyWords = keyWordsRef.value.getPayload();
            active.value++;
            submitButtonName.value = '立即生成';
          } else {
            ElMessage.warning('有必填项未填哦');
          }
        });
      }
    } else if (active.value === 1) {
      generateParams.value.model = aiModelSelectRef.value.selectedModel;
      modelObj.value = aiModelSelectRef.value.aiModelObj || {};
      if (!generateParams.value.keyWords) {
        ElMessage.warning('请填写关键词');
        return;
      } else if (!HJNewJsonStore.value?.componentsTree?.length) {
        ElMessage.warning('简历内容不能为空');
        return;
      }
      if (!generateParams.value.model) {
        ElMessage.error('请先选择AI模型');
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
      startGenerationTask();
    }
  };

  const showMissingInfoTips = (data: any) => {
    const aiSuggested: string[] = data?.aiSuggested || [];
    const fallbackSections: string[] = data?.fallbackSections || [];
    if (!aiSuggested.length && !fallbackSections.length) return;
    ElNotification({
      title: '完整简历已生成',
      message: fallbackSections.length
        ? `部分模块（${fallbackSections.join('、')}）已由岗位知识库兜底补全，请核对修改后使用。`
        : '已根据目标岗位自动补全部分示例信息，请核对修改后使用。',
      type: 'success',
      duration: 6000
    });
  };

  const failGenerate = (message: string) => {
    if (cancelRequested.value) return;
    stopTaskStream();
    isAiLoading.value = false;
    currentTaskId.value = '';
    taskProgress.value = 0;
    ElMessage.error(message || 'AI智能简历生成失败，请重试');
  };

  const attachTaskStream = (taskId: string) => {
    stopTaskStream();
    taskStreamController.value = streamResumeTaskAsync(
      taskId,
      handleTaskEvent,
      handleTaskError,
      handleTaskComplete
    );
  };

  const handleTaskEvent = (event: any) => {
    if (!event || typeof event !== 'object') return;
    if (event.type === 'task') {
      if (Array.isArray(event.sections) && event.sections.length) {
        taskSections.value = event.sections;
      }
      if (typeof event.progress === 'number') taskProgress.value = event.progress;
      if (event.message) loadingMessage.value = event.message;
      return;
    }
    if (event.type === 'progress') {
      if (event.message) loadingMessage.value = event.message;
      if (typeof event.progress === 'number') taskProgress.value = event.progress;
      if (Array.isArray(event.sections) && event.sections.length) {
        taskSections.value = event.sections;
      }
      return;
    }
    if (event.type === 'section') {
      const section = event.section;
      if (section?.key) {
        const index = taskSections.value.findIndex((item) => item.key === section.key);
        if (index >= 0) {
          taskSections.value.splice(index, 1, { ...taskSections.value[index], ...section });
        } else {
          taskSections.value.push(section);
        }
      }
      if (typeof event.progress === 'number') taskProgress.value = event.progress;
      if (event.message) loadingMessage.value = event.message;
      return;
    }
    if (event.type === 'cancelled') {
      failGenerate(event.message || '生成已取消');
      return;
    }
    if (event.type === 'complete') {
      taskFinalReceived.value = true;
      taskProgress.value = 100;
      finalizeTaskResult(event.data);
    }
  };

  const handleTaskError = (error: any) => {
    if (cancelRequested.value) return;
    const message = error?.message || 'AI智能简历生成失败，请重试';
    const canReconnect =
      Boolean(currentTaskId.value) &&
      !taskFinalReceived.value &&
      taskReconnectAttempts.value < 2 &&
      /连接已中断|网络|Network|Failed to fetch|超时|timeout/i.test(message);
    if (canReconnect) {
      taskReconnectAttempts.value += 1;
      const taskId = currentTaskId.value;
      window.setTimeout(() => {
        if (taskId && currentTaskId.value === taskId && !taskFinalReceived.value) {
          attachTaskStream(taskId);
        }
      }, 1200);
      return;
    }
    failGenerate(message);
  };

  const handleTaskComplete = () => {
    if (cancelRequested.value) return;
    if (taskFinalReceived.value) return;
    if (currentTaskId.value && taskReconnectAttempts.value < 2) {
      taskReconnectAttempts.value += 1;
      const taskId = currentTaskId.value;
      window.setTimeout(() => {
        if (taskId && currentTaskId.value === taskId && !taskFinalReceived.value) {
          attachTaskStream(taskId);
        }
      }, 1000);
      return;
    }
    failGenerate('生成连接已中断，请重试');
  };

  const finalizeTaskResult = (data: any) => {
    isAiLoading.value = false;
    stopTaskStream();
    currentTaskId.value = '';
    try {
      const modules = data?.modules;
      if (!modules || typeof modules !== 'object' || !Object.keys(modules).length) {
        throw new Error('AI 未返回有效的简历内容');
      }
      const resetData = restoreDataWithValidation(cloneDeep(HJNewJsonStore.value), modules);
      HJNewJsonStore.value = resetData;
      ElMessage.success('AI简历生成成功');
      showMissingInfoTips(data);
      emit('updateSuccess');
      if (!userInfo.value.isAllFree && !modelObj.value?.model_is_free) {
        getUserIntegralTotal();
      }
    } catch (error: any) {
      console.error('生成结果处理失败:', error);
      ElMessage.error(error?.message || '简历结果处理失败，请重试');
    }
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
    taskFinalReceived.value = false;
    taskReconnectAttempts.value = 0;
    taskProgress.value = 0;
    taskSections.value = defaultTaskSections();
    isAiLoading.value = true;
    loadingMessage.value = '正在创建生成任务...';

    const dataSource = extractOptimizedResumeData(cloneDeep(HJNewJsonStore.value));
    const params = {
      model: generateParams.value.model,
      keywords: generateParams.value.keyWords,
      template: dataSource,
      serialNumber: serialNumber.value,
      mode: 'template'
    };

    let startResponse: any;
    try {
      startResponse = normalizeApiResponse(await startResumeTaskAsync(params));
    } catch (error: any) {
      failGenerate(error?.response?.data?.message || error?.message || '创建生成任务失败');
      return;
    }
    if (startResponse.status !== 200 || !startResponse.data?.taskId) {
      failGenerate(startResponse.message || '创建生成任务失败');
      return;
    }
    currentTaskId.value = startResponse.data.taskId;
    if (Array.isArray(startResponse.data.sections) && startResponse.data.sections.length) {
      taskSections.value = startResponse.data.sections;
    }
    loadingMessage.value = '任务已创建，正在连接生成进度...';
    attachTaskStream(currentTaskId.value);
  };
</script>


<style lang="scss" scoped>
  .dialog-footer button:first-child {
    margin-right: 10px;
  }
</style>
<style lang="scss">
  .el-dialog.ai-generate-dialog {
    max-width: calc(100vw - 24px);
    max-height: calc(100vh - 32px);
    margin: 4vh auto !important;
    border-radius: 16px;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .el-dialog__body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 18px 24px;
    }

    .el-dialog__footer {
      flex-shrink: 0;
      padding: 12px 24px;
      border-top: 1px solid #eef2f7;
      background: #fff;
    }
  }

  .ai-generate-dialog-content {
    width: 100%;

    .ai-form-container {
      width: 100%;
      padding: 0;
    }

    .aimodel-select {
      width: 100%;
      padding: 0;
    }

    .ai-generate-loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      min-height: 220px;
      padding: 24px 12px;
      color: #5b6b82;
      font-size: 14px;
      text-align: center;
    }
  }

  @media screen and (max-width: 768px) {
    .el-dialog.ai-generate-dialog {
      width: calc(100vw - 16px) !important;
      max-height: calc(100dvh - 16px);
      margin: 8px auto !important;

      .el-dialog__body {
        padding: 12px 12px;
      }

      .el-dialog__footer {
        padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
      }
    }
  }
</style>
