<template>
  <el-dialog
    :model-value="dialogAiVisible"
    :title="dialogTitle"
    width="900px"
    :show-close="false"
    :close-on-click-modal="false"
    append-to-body
    class="custom-dialog ai-edit-dialog"
    @open="handleOpen"
  >
    <div class="ai-edit-dialog-body">
      <!-- 顶部资产栏 -->
      <div class="ai-edit-topbar">
        <div v-if="!userInfo.isAllFree" class="balance-card">
          <div class="balance-info">
            <span class="balance-label">当前简币</span>
            <span class="balance-value">
              <img width="20" src="@/assets/images/jianB.png" alt="简币" />
              {{ formatNumberWithCommas(appStore.useUserInfoStore.userIntegralInfo.integralTotal) }}
            </span>
          </div>
          <button type="button" class="get-coin-btn" @click="openGetDialog">获取简币</button>
        </div>
        <div v-else class="balance-card free-mode-card">
          <span class="free-mode-badge">全站免费</span>
          <span class="free-mode-text">当前账号可直接免费使用全部 AI 模型</span>
        </div>
        <div class="cost-hint">{{ costHint }}</div>
      </div>

      <!-- 模型选择 -->
      <div class="model-section">
        <div class="section-head">
          <div>
            <h3 class="section-title">选择 AI 模型</h3>
            <p class="section-subtitle">不同模型能力和速度不同，可随时切换</p>
          </div>
          <span v-if="selectedModelInfo" class="selected-model-pill">
            已选：{{ selectedModelInfo.model_name }}
          </span>
        </div>

        <AiModelPicker
          v-model="selectedModel"
          :models="modelList"
          :pay-value="payValue"
          :is-all-free="Boolean(userInfo.isAllFree)"
          :is-member="isMember"
          :loading="modelsLoading"
          empty-text="暂无可用 AI 模型"
        >
          <template #empty-action>
            <el-button size="small" plain @click="loadModels">重新加载</el-button>
          </template>
        </AiModelPicker>
      </div>

      <!-- 内容工作台 -->
      <div class="ai-edit-workbench">
        <div class="ai-panel ai-panel-source">
          <div class="panel-header">
            <h3>{{ type === 'edit' ? '润色前' : '创作关键词' }}</h3>
            <span class="panel-tag">{{ type === 'edit' ? '原文' : '输入' }}</span>
          </div>
          <div v-if="type === 'edit'" v-dompurify-html="content" class="source-content"></div>
          <el-input
            v-else
            v-model="aiPropmt"
            type="textarea"
            :placeholder="placeholder"
            maxlength="3000"
            show-word-limit
          >
          </el-input>
        </div>

        <div class="ai-panel ai-panel-action">
          <button
            type="button"
            class="ai-run-btn"
            :class="{ 'is-loading': aiLoading }"
            :disabled="aiLoading || modelsLoading || !modelList.length"
            @click="aiEdit"
          >
            <svg-icon
              :class="{ 'ai-icon-loading': aiLoading }"
              icon-name="icon-multimediaaiduomeitiai"
              color="#fff"
              size="28px"
            />
            <span>{{ runButtonText }}</span>
          </button>
        </div>

        <div class="ai-panel ai-panel-result">
          <div class="panel-header">
            <h3>{{ type === 'edit' ? '润色后' : 'AI 创作内容' }}</h3>
            <span class="panel-tag result">可编辑</span>
          </div>
          <el-input
            v-model="aiEditContent"
            type="textarea"
            :placeholder="type === 'edit' ? 'AI 润色结果会显示在这里' : 'AI 创作内容会显示在这里'"
          >
          </el-input>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="ai-edit-footer">
        <span class="footer-tip">{{ footerTip }}</span>
        <div class="footer-actions">
          <el-button size="default" @click="cancle">取消</el-button>
          <el-button
            size="default"
            type="primary"
            :loading="submitting"
            :disabled="!canSubmit"
            @click="submit"
          >
            写入简历
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>

  <!-- 获取简币弹窗 -->
  <pay-integral-dialog
    :title="title"
    :dialog-get-integral-visible="dialogGetIntegralVisible"
    :pay-number="-Math.abs(payValue) || 0"
    placeholder="下载该创作"
    @cancle="handleCancleDialog"
    @confirm="handleConfirmDialog"
  ></pay-integral-dialog>
</template>

<script lang="ts" setup>
  import {
    polishTextStreamAsync,
    createTextStreamAsync,
    cancelPolishTextStreamAsync,
    cancelCreateTextStreamAsync,
    getPolishIntegralAsync,
    getPolishModelListAsync,
    getCreateIntegralAsync,
    getCreateModelListAsync,
    getSerialNumberAsync,
    aiFailAsync
  } from '@/http/api/ai';
  import { ElMessage, ElNotification, ElMessageBox } from 'element-plus'; // 引入 ElMessageBox
  import { ref, watch, computed } from 'vue';
  import { formatNumberWithCommas } from '@/utils/common';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import appStore from '@/store';
  import jianBImage from '@/assets/images/jianB.png';
  import { storeToRefs } from 'pinia';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';

  const emit = defineEmits(['cancle', 'updateSuccess']);
  interface TDialog {
    dialogAiVisible: boolean;
    type: string;
    module: any;
    content: any;
  }
  const props = withDefaults(defineProps<TDialog>(), {
    dialogAiVisible: false,
    type: 'new',
    module: {},
    content: ''
  });

  const dialogTitle = ref<string>('');
  const currentModule = ref<any>(null);
  const placeholder = ref<string>('请输入关键词，如毕业于猫步简历大学、计算机专业、创作项目经历等');
  const aiPropmt = ref<string>('');
  const aiLoading = ref<boolean>(false);
  const submitting = ref<boolean>(false);
  const aiEditContent = ref<string>('');
  const selectedModel = ref<string>(''); // 选中的模型
  const streamController = ref<AbortController | null>(null); // 流式请求控制器
  const modelList = ref<any[]>([]); // 模型列表
  const modelsLoading = ref<boolean>(false);
  const payValue = ref<number>(0); // 消费简币数量
  const { getAndUpdateUserInfo } = appStore.useUserInfoStore;

  const { userInfo } = storeToRefs(appStore.useUserInfoStore);

  // 判断是否是会员（统一权限层）
  const { isActiveMember: isMember } = useMembershipAccess();

  // 默认模型
  const defaultModel = computed(() => (selectedModel.value ? selectedModel.value : ''));
  const payAbs = computed(() => Math.abs(Number(payValue.value) || 0));
  const selectedModelInfo = computed(
    () => modelList.value.find((item: any) => item.model_name === selectedModel.value) || null
  );
  const canSubmit = computed(
    () => !aiLoading.value && Boolean(aiEditContent.value && aiEditContent.value.trim())
  );
  const runButtonText = computed(() => {
    const action = props.type === 'edit' ? '润色' : '创作';
    if (aiLoading.value) return `${action}中...`;
    return aiEditContent.value?.trim() ? `重新${action}` : `开始${action}`;
  });
  const costHint = computed(() => {
    if (userInfo.value?.isAllFree) return '全站免费模式，所有模型免费使用';
    if (isMember.value) return '会员可免费使用「会员免费」模型，其他模型按次消耗简币';
    return '付费模型按次消耗简币，「会员免费」模型需开通会员';
  });
  const footerTip = computed(() => {
    if (!selectedModelInfo.value) return '请选择 AI 模型开始';
    if (userInfo.value?.isAllFree) return '全站免费模式，本次不消耗简币';
    if (selectedModelInfo.value.model_is_free) return '当前模型会员免费使用';
    return `本次预计消耗 ${payAbs.value} 简币`;
  });

  const isModelDisabled = (item: any) => {
    if (userInfo.value?.isAllFree) return false;
    return Boolean(item?.model_is_free) && !isMember.value;
  };

  const selectDefaultModel = () => {
    if (!modelList.value.length) {
      selectedModel.value = '';
      return;
    }
    const current = modelList.value.find((item: any) => item.model_name === selectedModel.value);
    if (current && !isModelDisabled(current)) return;
    const firstEnabled = modelList.value.find((item: any) => !isModelDisabled(item));
    selectedModel.value = firstEnabled?.model_name || '';
  };

  // 弹窗打开
  const handleOpen = async () => {
    aiLoading.value = false;
    submitting.value = false;
    aiEditContent.value = '';
    modelList.value = [];
    selectedModel.value = '';
    await Promise.all([loadCoin(), loadModels()]);
  };

  // 查询当前场景的简币消耗
  const loadCoin = async () => {
    try {
      const fetcher = props.type === 'edit' ? getPolishIntegralAsync : getCreateIntegralAsync;
      const response = normalizeApiResponse(await fetcher());
      if (response.status === 200) {
        payValue.value = Number(response.data) || 0;
      } else {
        ElMessage.error(response.message || '获取简币数量失败');
      }
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message || error?.message || '获取简币数量失败');
    }
  };

  // 加载当前场景支持的模型列表
  const loadModels = async () => {
    modelsLoading.value = true;
    try {
      const fetcher = props.type === 'edit' ? getPolishModelListAsync : getCreateModelListAsync;
      const response = normalizeApiResponse(await fetcher());
      if (response.status === 200) {
        modelList.value = Array.isArray(response.data)
          ? response.data.filter(Boolean)
          : [];
        selectDefaultModel();
      } else {
        modelList.value = [];
        ElMessage.error(response.message || '获取模型列表失败');
      }
    } catch (error: any) {
      modelList.value = [];
      ElMessage.error(error?.response?.data?.message || error?.message || '获取模型列表失败');
    } finally {
      modelsLoading.value = false;
    }
  };

  watch(
    () => props.dialogAiVisible,
    (newVal) => {
      if (newVal) {
        dialogTitle.value =
          props.type === 'edit'
            ? `简历润色优化 - ${props.module.title}`
            : `AI简历内容创作 - ${props.module.title}`;
        currentModule.value = props.module;
        aiLoading.value = false;
        submitting.value = false;
        aiEditContent.value = '';
        selectedModel.value = '';
      }
    }
  );

  // 取消
  const cancle = () => {
    if (streamController.value) {
      const cancelMethod =
        props.type === 'edit' ? cancelPolishTextStreamAsync : cancelCreateTextStreamAsync;
      cancelMethod(streamController.value);
      streamController.value = null;
    }
    aiLoading.value = false;
    emit('cancle');
  };

  // 处理流式数据
  const handleStreamData = (chunk: string) => {
    const lines = chunk.split('\n');
    lines.forEach((line) => {
      const trimmedLine = line.trim();
      if (trimmedLine.startsWith('data:')) {
        const dataPart = trimmedLine.slice(5).trim();
        try {
          const parsedData = JSON.parse(dataPart);
          const content = parsedData.data;
          if (content) {
            aiEditContent.value += content;
          }
        } catch (e) {
          ElNotification({ title: '提示', message: dataPart || trimmedLine, type: 'error' });
        }
      }
    });
  };

  // 点击开始润色或创作
  const serialNumber = ref<string>('');
  const { userIntegralInfo } = storeToRefs(appStore.useUserInfoStore);
  const aiEdit = async () => {
    if (aiLoading.value) return;

    // 校验模型 / 内容
    if (!defaultModel.value) {
      ElMessage.warning('请先选择 AI 模型');
      return;
    }
    const modelObj = modelList.value.find((item: any) => item.model_name === defaultModel.value);
    if (!modelObj) {
      ElMessage.warning('所选 AI 模型不可用，请重新选择');
      return;
    }
    if (isModelDisabled(modelObj)) {
      ElMessage.warning('该模型为会员专享，开通会员后可免费使用');
      return;
    }
    if (userInfo.value?.isAllFree !== true && !modelObj.model_is_free && userIntegralInfo.value.integralTotal < payAbs.value) {
      ElMessage.warning('简币不足');
      return;
    }
    if (props.type !== 'edit' && !aiPropmt.value.trim()) {
      ElMessage.warning('请输入创作关键词');
      return;
    }

    aiLoading.value = true;

    // 先获取流水号
    let serialNumberResult: any;
    try {
      serialNumberResult = normalizeApiResponse(await getSerialNumberAsync());
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message || error?.message || '流水号生成失败');
      aiLoading.value = false;
      return;
    }
    if (serialNumberResult.status === 200 && serialNumberResult.data) {
      serialNumber.value = serialNumberResult.data;
    } else {
      ElMessage.error(serialNumberResult.message || '流水号生成失败');
      aiLoading.value = false;
      return;
    }

    // 如果不是全站免费用户
    if (!userInfo.value.isAllFree) {
      // 如果选择了付费模型，弹出确认框
      if (!modelObj.model_is_free) {
        try {
          await ElMessageBox.confirm(
            `<div style="display: flex; align-items: center;">本次操作将消耗 ${formatNumberWithCommas(
              payAbs.value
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
          // 用户点击了取消
          aiLoading.value = false;
          return;
        }
      }
    }

    aiEditContent.value = '';

    const params = {
      model: defaultModel.value,
      text: props.type === 'edit' ? props.content : aiPropmt.value,
      moduleTitle: props.module.title,
      serialNumber: serialNumber.value
    };

    const streamMethod = props.type === 'edit' ? polishTextStreamAsync : createTextStreamAsync;
    const controller = streamMethod(
      params,
      handleStreamData,
      (error: any) => {
        ElMessage.error(error.message || `${props.type === 'edit' ? '润色' : '创作'}失败`);
        aiLoading.value = false;
        aiFailAsync({
          serialNumber: serialNumber.value,
          errorMsg: error.message || `${props.type === 'edit' ? '润色' : '创作'}失败`
        });
      },
      () => {
        aiLoading.value = false;
        getAndUpdateUserInfo();
        if (!modelObj.model_is_free) {
          // 手动更新用户简币数量
          appStore.useUserInfoStore.userIntegralInfo.integralTotal =
            appStore.useUserInfoStore.userIntegralInfo.integralTotal + payValue.value;
        }
        ElMessage.success(`${props.type === 'edit' ? '简历润色' : '简历创作'}成功`);
      }
    );
    streamController.value = controller;
  };

  // 提交
  const submit = () => {
    if (!canSubmit.value) return;
    submitting.value = true;
    emit('updateSuccess', aiEditContent.value);
    submitting.value = false;
    cancle();
  };

  // 打开获取简币弹窗
  const dialogGetIntegralVisible = ref<boolean>(false);
  const title = ref<string>('');
  const openGetDialog = () => {
    title.value = '如何获取简币';
    dialogGetIntegralVisible.value = true;
  };

  // 取消警告弹窗
  const handleCancleDialog = () => {
    dialogGetIntegralVisible.value = false;
  };

  // 确定警告弹窗
  const handleConfirmDialog = () => {
    dialogGetIntegralVisible.value = false;
  };
</script>
<style lang="scss">
  .el-dialog.ai-edit-dialog {
    max-width: calc(100vw - 24px);
    max-height: calc(100vh - 32px);
    margin: 4vh auto !important;
    border-radius: 18px;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .el-dialog__header {
      flex-shrink: 0;
      padding: 18px 24px;
      margin-right: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-bottom: none;
      display: flex;
      align-items: center;
    }

    .el-dialog__title {
      color: #fff !important;
      font-size: 18px;
      font-weight: 600;
      line-height: 1.4;
    }

    .el-dialog__body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 18px 24px 16px;
      background: #fff;
    }

    .el-dialog__footer {
      flex-shrink: 0;
      padding: 14px 24px;
      background: #fff;
      border-top: 1px solid #eef2f7;
    }
  }

  .ai-edit-dialog-body {
    font-size: 13px;
    color: #303133;
  }

  .ai-edit-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px 16px;
    padding: 10px 14px;
    margin-bottom: 14px;
    border-radius: 12px;
    border: 1px solid #edf1f7;
    background: #f7f9fc;

    .balance-card {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .balance-info {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }

    .balance-label {
      font-size: 11px;
      color: #909399;
    }

    .balance-value {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 20px;
      font-weight: 700;
      color: #fb8444;
      letter-spacing: 0.5px;
    }

    .get-coin-btn {
      border: none;
      border-radius: 999px;
      padding: 5px 13px;
      background: linear-gradient(135deg, #70f5c4, #2cbd99);
      color: #fff;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.2s;
      white-space: nowrap;

      &:hover {
        opacity: 0.85;
      }
    }

    .free-mode-card {
      gap: 8px;
    }

    .free-mode-badge {
      padding: 3px 9px;
      border-radius: 999px;
      background: #e8f5e9;
      color: #2e7d32;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
    }

    .free-mode-text {
      font-size: 12px;
      color: #4b5563;
    }

    .cost-hint {
      font-size: 12px;
      color: #909399;
      line-height: 1.5;
    }
  }

  .model-section {
    margin-bottom: 14px;

    .section-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 9px;
    }

    .section-title {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: #303133;
      line-height: 1.4;
    }

    .section-subtitle {
      margin: 2px 0 0;
      font-size: 12px;
      color: #909399;
      line-height: 1.4;
    }

    .selected-model-pill {
      flex-shrink: 0;
      max-width: 48%;
      padding: 3px 10px;
      border-radius: 999px;
      background: #eef5ff;
      color: #3b82f6;
      font-size: 11px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }


  .ai-edit-workbench {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 84px minmax(0, 1fr);
    gap: 10px;
    align-items: stretch;
  }

  .ai-panel {
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 11px;
    box-sizing: border-box;
    border: 1px solid #edf0f5;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 3px 12px rgba(15, 23, 42, 0.04);

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;

      h3 {
        margin: 0;
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        line-height: 1.4;
      }
    }

    .panel-tag {
      flex-shrink: 0;
      padding: 2px 8px;
      border-radius: 999px;
      background: #f5f7fa;
      color: #909399;
      font-size: 11px;
      line-height: 1.5;

      &.result {
        background: #eafaf5;
        color: #21a474;
      }
    }

    .source-content {
      height: 280px;
      overflow: auto;
      box-sizing: border-box;
      padding: 10px 12px;
      border: 1px solid #e4e7ed;
      border-radius: 8px;
      background: #fafbfd;
      color: #4b5563;
      font-size: 13px;
      line-height: 1.7;
      word-break: break-word;
    }

    .el-textarea {
      flex: 1;
      display: flex;

      .el-textarea__inner {
        height: 280px;
        min-height: 280px;
        padding: 10px 12px;
        border-radius: 8px;
        border: 1px solid #e4e7ed;
        box-shadow: none;
        resize: none;
        font-size: 13px;
        line-height: 1.7;
        color: #303133;

        &:focus {
          border-color: #4e97fb;
          box-shadow: 0 0 0 2px rgba(78, 151, 251, 0.1);
        }
      }
    }
  }

  .ai-panel-action {
    border: none;
    background: transparent;
    box-shadow: none;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ai-run-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 74px;
    height: 74px;
    padding: 4px;
    border: none;
    border-radius: 50%;
    background: linear-gradient(135deg, #6aa8ff 0%, #4e7dfb 100%);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    line-height: 1.2;
    cursor: pointer;
    box-shadow: 0 8px 18px rgba(78, 125, 251, 0.28);
    transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;

    span {
      white-space: nowrap;
    }

    &:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 10px 22px rgba(78, 125, 251, 0.36);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      box-shadow: none;
    }

    .ai-icon-loading {
      animation: ai-edit-spin 1s linear infinite;
    }
  }

  .ai-edit-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;

    .footer-tip {
      min-width: 0;
      color: #909399;
      font-size: 12px;
      line-height: 1.5;
    }

    .footer-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-left: auto;

      .el-button {
        min-width: 88px;
        margin-left: 0 !important;
        border-radius: 8px;
      }
    }
  }

  @keyframes ai-edit-spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }


  @media screen and (max-width: 768px) {
    .el-dialog.ai-edit-dialog {
      width: calc(100vw - 16px) !important;
      max-width: calc(100vw - 16px);
      max-height: calc(100dvh - 16px);
      margin: 8px auto !important;
      border-radius: 16px;

      .el-dialog__header {
        padding: 13px 16px;
      }

      .el-dialog__title {
        font-size: 16px;
      }

      .el-dialog__body {
        padding: 12px 14px;
      }

      .el-dialog__footer {
        padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
      }
    }

    .ai-edit-topbar {
      padding: 9px 11px;
      margin-bottom: 11px;
      gap: 6px 10px;

      .balance-value {
        font-size: 18px;
      }

      .cost-hint {
        width: 100%;
        font-size: 11px;
      }
    }

    .model-section {
      margin-bottom: 11px;

      .section-head {
        align-items: center;
        margin-bottom: 8px;
      }

      .section-title {
        font-size: 14px;
      }

      .section-subtitle {
        display: none;
      }

      .selected-model-pill {
        max-width: 52%;
        font-size: 10px;
      }
    }


    .ai-edit-workbench {
      grid-template-columns: minmax(0, 1fr);
      gap: 9px;
    }

    .ai-panel {
      padding: 10px;

      .source-content {
        height: 150px;
        font-size: 12px;
      }

      .el-textarea .el-textarea__inner {
        height: 150px;
        min-height: 150px;
        font-size: 12px;
      }
    }

    .ai-panel-action {
      padding: 2px 0;
    }

    .ai-run-btn {
      flex-direction: row;
      width: 100%;
      height: 42px;
      border-radius: 12px;
      gap: 8px;
      font-size: 13px;

      .svg-icon {
        width: 20px !important;
        height: 20px !important;
      }
    }

    .ai-edit-footer {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;

      .footer-tip {
        text-align: center;
        font-size: 11px;
      }

      .footer-actions {
        margin-left: 0;
        width: 100%;

        .el-button {
          flex: 1;
        }
      }
    }
  }

</style>
