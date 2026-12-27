<template>
  <el-dialog
    :model-value="dialogAiOptimizeVisible"
    title="AI简历诊断"
    width="820px"
    append-to-body
    class="ai-optimize-dialog"
    @open="handleOpen"
    @close="cancle"
  >
    <div class="ai-content-optimize-dialog">
      <!-- 顶部资产栏 -->
      <div class="ai-optimize-topbar">
        <div v-if="!userInfo.isAllFree" class="balance-card">
          <div class="balance-info">
            <span class="balance-label">当前简币</span>
            <span class="balance-value">
              <img width="20" src="@/assets/images/jianB.png" alt="简币" />
              {{ formattedIntegral }}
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
          <span v-if="selectedModelObj" class="selected-model-pill">
            已选：{{ selectedModelObj.model_name }}
          </span>
        </div>

        <AiModelPicker
          v-model="selectedModel"
          :models="modelList"
          :pay-value="payValue"
          :is-all-free="Boolean(userInfo.isAllFree)"
          :is-member="isMember"
          :loading="isLoading"
          :empty-text="errorMessage || '暂无可用模型'"
        >
          <template #empty-action>
            <el-button size="small" plain @click="handleOpen">重新加载</el-button>
          </template>
        </AiModelPicker>
      </div>

      <!-- 操作按钮组 -->
      <div class="action-buttons">
        <!-- 历史记录 -->
        <div
          class="history-optimize-list"
          @click="handleOpenLogs"
          @mouseenter="isHistoryHover = true"
          @mouseleave="isHistoryHover = false"
        >
          <svg-icon
            icon-name="icon-jingji"
            color="#909399"
            hover-color="#4e97fb"
            :parent-hover="isHistoryHover"
            size="16px"
          ></svg-icon>
          <span>历史诊断记录</span>
        </div>

        <!-- 诊断示例 -->
        <div
          class="example-report-btn"
          @click="openExampleReport"
          @mouseenter="isExampleHover = true"
          @mouseleave="isExampleHover = false"
        >
          <svg-icon
            icon-name="icon-moban1"
            color="#909399"
            hover-color="#4e97fb"
            :parent-hover="isExampleHover"
            size="16px"
          ></svg-icon>
          <span>诊断示例</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <span class="footer-tip">{{ footerTip }}</span>
        <div class="footer-actions">
          <el-button size="default" @click="cancle">取消</el-button>
          <el-button
            size="default"
            type="primary"
            :loading="isSubmitting"
            :disabled="!selectedModel || isLoading"
            @click="submit"
          >
            开始诊断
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
  />

  <!-- 历史诊断记录弹窗 -->
  <ai-optimize-dialog-logs
    :dialog-ai-optimize-visible-logs="dialogAiOptimizeVisibleLogs"
    @cancle="handleCloseLogs"
  />

  <!-- 诊断示例弹窗 -->
  <example-report-modal v-model:visible="exampleReportVisible" />
</template>

<script lang="ts" setup>
  import { ref, computed } from 'vue';
  import { ElMessage, ElMessageBox } from 'element-plus';
  import {
    getOptimizeResumeIntegralAsync,
    getOptimizeResumeModelListAsync,
    getOptimizeResumeUploadIntegralAsync,
    getDiagnoseResumeModelListAsync
  } from '@/http/api/ai';
  import { formatNumberWithCommas } from '@/utils/common';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import appStore from '@/store';
  import jianBImage from '@/assets/images/jianB.png';
  import AiOptimizeDialogLogs from './AiOptimizeDialogLogs.vue';
  import ExampleReportModal from '@/components/ExampleReportModal/index.vue';
  import { storeToRefs } from 'pinia';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';

  const emit = defineEmits(['cancle', 'updateSuccess']);

  const { userInfo } = storeToRefs(appStore.useUserInfoStore);

  interface TDialog {
    dialogAiOptimizeVisible: boolean;
    type?: string;
  }

  const props = withDefaults(defineProps<TDialog>(), {
    dialogAiOptimizeVisible: false,
    type: ''
  });

  // 响应式数据
  const selectedModel = ref<string>('');
  const modelList = ref<any[]>([]);
  const payValue = ref<number>(0);
  const isLoading = ref<boolean>(false);
  const errorMessage = ref<string>('');
  const isSubmitting = ref<boolean>(false);
  const dialogGetIntegralVisible = ref<boolean>(false);
  const title = ref<string>('');
  const isHistoryHover = ref<boolean>(false);
  const exampleReportVisible = ref<boolean>(false);
  const isExampleHover = ref<boolean>(false);

  // 判断是否是会员（统一权限层）
  const { isActiveMember: isMember } = useMembershipAccess();

  // 计算属性
  const formattedIntegral = computed(() => {
    return formatNumberWithCommas(appStore.useUserInfoStore.userIntegralInfo.integralTotal);
  });
  const payAbs = computed(() => Math.abs(Number(payValue.value) || 0));
  const selectedModelObj = computed(
    () => modelList.value.find((item: any) => item.model_name === selectedModel.value) || null
  );
  const costHint = computed(() => {
    if (userInfo.value?.isAllFree) return '全站免费模式，所有模型免费使用';
    if (isMember.value) return '会员可免费使用「会员免费」模型，其他模型按次消耗简币';
    return '付费模型按次消耗简币，「会员免费」模型需开通会员';
  });
  const footerTip = computed(() => {
    if (!selectedModelObj.value) return '请选择 AI 模型开始诊断';
    if (userInfo.value?.isAllFree) return '全站免费模式，本次不消耗简币';
    if (selectedModelObj.value.model_is_free) return '当前模型会员免费使用';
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
    errorMessage.value = '';
    isLoading.value = true;
    selectedModel.value = '';
    try {
      await Promise.all([getOptimizeResumeUploadIntegral(), getOptimizeResumeModelList()]);
      selectDefaultModel();
    } finally {
      isLoading.value = false;
    }
  };

  // 查询上传文件进行AI优化需要的简币数量
  const getOptimizeResumeUploadIntegral = async () => {
    try {
      const response = normalizeApiResponse(await getOptimizeResumeUploadIntegralAsync());
      if (response.status === 200) {
        payValue.value = Number(response.data) || 0;
      } else {
        ElMessage.error(response.message || '获取简币数量失败');
      }
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message || error?.message || '获取简币数量失败');
    }
  };

  // 查询AI简历诊断支持的模型列表
  const getOptimizeResumeModelList = async () => {
    try {
      const response = normalizeApiResponse(await getDiagnoseResumeModelListAsync());
      if (response.status === 200) {
        modelList.value = Array.isArray(response.data)
          ? response.data.filter(Boolean)
          : [];
      } else {
        modelList.value = [];
        errorMessage.value = response.message || '获取模型列表失败';
        ElMessage.error(errorMessage.value);
      }
    } catch (error: any) {
      modelList.value = [];
      errorMessage.value =
        error?.response?.data?.message || error?.message || '获取模型列表失败';
      ElMessage.error(errorMessage.value);
    }
  };

  // 提交
  const { userIntegralInfo } = storeToRefs(appStore.useUserInfoStore);
  const submit = async () => {
    if (isSubmitting.value) return;
    const modelObj = selectedModelObj.value;
    if (!selectedModel.value || !modelObj) {
      ElMessage.error('请先选择可用的 AI 模型');
      return;
    }
    if (isModelDisabled(modelObj)) {
      ElMessage.warning('该模型为会员专享，开通会员后可免费使用');
      return;
    }

    isSubmitting.value = true;
    try {
      // 全站免费用户直接调用接口
      if (userInfo.value.isAllFree) {
        emit('updateSuccess', {
          selectedModel: selectedModel.value,
          payValue: payValue.value,
          modelObj
        });
        return;
      }

      // 付费模型：先校验简币余额
      if (!modelObj.model_is_free) {
        if (userIntegralInfo.value.integralTotal < payAbs.value) {
          ElMessage.warning('简币不足');
          return;
        }
      }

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
          return;
        }
      }

      emit('updateSuccess', {
        selectedModel: selectedModel.value,
        payValue: payValue.value,
        modelObj
      });
    } finally {
      isSubmitting.value = false;
    }
  };

  // 取消
  const cancle = () => {
    emit('cancle');
  };

  // 打开获取简币弹窗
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

  // 打开历史诊断记录弹窗
  const dialogAiOptimizeVisibleLogs = ref<boolean>(false);
  const handleOpenLogs = () => {
    dialogAiOptimizeVisibleLogs.value = true;
  };

  // 关闭历史诊断记录弹窗
  const handleCloseLogs = () => {
    dialogAiOptimizeVisibleLogs.value = false;
  };

  // 打开诊断示例弹窗
  const openExampleReport = () => {
    exampleReportVisible.value = true;
  };
</script>

<style lang="scss">
  .el-dialog.ai-optimize-dialog {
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

    .el-dialog__headerbtn {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.14);
      transition: background-color 0.2s, transform 0.2s;
      top: 50%;
      right: 18px;
      transform: translateY(-50%);

      .el-dialog__close {
        color: #fff;
      }

      &:hover {
        background: rgba(255, 255, 255, 0.26);
        transform: translateY(-50%) rotate(90deg);
      }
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

  .ai-content-optimize-dialog {
    display: flex;
    flex-direction: column;
    gap: 14px;
    font-size: 13px;
    color: #303133;
  }

  .ai-optimize-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px 16px;
    padding: 10px 14px;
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

  .el-dialog.ai-optimize-dialog .model-section {
    margin-bottom: 2px;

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

  .el-dialog.ai-optimize-dialog .action-buttons {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 2px;

    .history-optimize-list,
    .example-report-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-width: 136px;
      padding: 9px 18px;
      border: 1px solid #e4e7ed;
      border-radius: 10px;
      background: #fff;
      color: #4b5563;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      user-select: none;
      transition: border-color 0.2s, color 0.2s, background-color 0.2s;

      &:hover {
        border-color: #a9c9ff;
        background: #f8fbff;
        color: #3b82f6;
      }

      span {
        white-space: nowrap;
      }
    }
  }

  .el-dialog.ai-optimize-dialog .dialog-footer {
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

  @media screen and (max-width: 768px) {
    .el-dialog.ai-optimize-dialog {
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

      .el-dialog__headerbtn {
        right: 10px;
      }

      .el-dialog__body {
        padding: 12px 14px;
      }

      .el-dialog__footer {
        padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
      }
    }

    .ai-optimize-topbar {
      padding: 9px 11px;
      gap: 6px 10px;

      .balance-value {
        font-size: 18px;
      }

      .cost-hint {
        width: 100%;
        font-size: 11px;
      }
    }

    .el-dialog.ai-optimize-dialog .model-section {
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

    .el-dialog.ai-optimize-dialog .action-buttons {
      gap: 8px;

      .history-optimize-list,
      .example-report-btn {
        flex: 1 1 0;
        min-width: 0;
        padding: 9px 8px;
        font-size: 12px;
      }
    }

    .el-dialog.ai-optimize-dialog .dialog-footer {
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
