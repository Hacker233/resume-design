<template>
  <div class="ai-model-select-cpt">
    <!-- 顶部资产栏 -->
    <div class="ai-model-topbar">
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

    <!-- 模型选择器 -->
    <div class="model-section">
      <div class="section-head">
        <div>
          <h3 class="section-title">选择 AI 模型</h3>
          <p class="section-subtitle">不同模型能力和速度不同，可随时切换</p>
        </div>
        <span v-if="modelObj?.model_name" class="selected-model-pill">
          已选：{{ modelObj.model_name }}
        </span>
      </div>

      <AiModelPicker
        :model-value="selectedModel"
        :models="modelList"
        :pay-value="payValue"
        :is-all-free="Boolean(userInfo.isAllFree)"
        :is-member="isMember"
        :loading="modelsLoading"
        empty-text="暂无可用模型"
        @update:model-value="handleModelChange"
      >
        <template #empty-action>
          <el-button size="small" plain @click="loadModels">重新加载</el-button>
        </template>
      </AiModelPicker>
    </div>
  </div>

  <!-- 获取简币弹窗 -->
  <pay-integral-dialog
    :title="title"
    :dialog-get-integral-visible="dialogGetIntegralVisible"
    :pay-number="-Math.abs(payValue) || 0"
    placeholder="获取简币"
    @cancle="handleCancleDialog"
    @confirm="handleConfirmDialog"
  />
</template>

<script lang="ts" setup>
  import { ref, computed, onMounted } from 'vue';
  import { ElMessage } from 'element-plus';
  import {
    getGenerateResumeIntegralAsync,
    getGenerateResumeModelListAsync,
    getOptimizeResumeIntegralAsync,
    getOptimizeResumeModelListAsync
  } from '@/http/api/ai';
  import { formatNumberWithCommas } from '@/utils/common';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import appStore from '@/store';
  import { storeToRefs } from 'pinia';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';

  const emit = defineEmits(['handleModelChange']);

  const { userInfo } = storeToRefs(appStore.useUserInfoStore);

  interface TDialog {
    dialogAiOptimizeVisible?: boolean;
    aiType?: string;
  }

  const props = withDefaults(defineProps<TDialog>(), {
    dialogAiOptimizeVisible: false,
    aiType: 'optimizeResume'
  });

  // 判断是否是会员（统一权限层）
  const { isActiveMember: isMember } = useMembershipAccess();

  // 响应式数据
  const selectedModel = ref<string>('');
  const modelList = ref<any[]>([]);
  const payValue = ref<number>(0);
  const modelsLoading = ref<boolean>(false);
  const dialogGetIntegralVisible = ref<boolean>(false);
  const title = ref<string>('');
  const modelObj = ref<any>({});

  // 计算属性
  const formattedIntegral = computed(() => {
    return formatNumberWithCommas(appStore.useUserInfoStore.userIntegralInfo.integralTotal);
  });
  const payAbs = computed(() => Math.abs(Number(payValue.value) || 0));
  const costHint = computed(() => {
    if (userInfo.value?.isAllFree) return '全站免费模式，所有模型免费使用';
    if (isMember.value) return '会员可免费使用「会员免费」模型，其他模型按次消耗简币';
    return '付费模型按次消耗简币，「会员免费」模型需开通会员';
  });

  const isModelDisabled = (item: any) => {
    if (userInfo.value?.isAllFree) return false;
    return Boolean(item?.model_is_free) && !isMember.value;
  };

  // 同步选中模型并通知父组件
  const emitSelection = () => {
    modelObj.value =
      modelList.value.find((item: any) => item.model_name === selectedModel.value) || {};
    emit('handleModelChange', {
      value: selectedModel.value,
      payValue: payValue.value,
      modelObj: modelObj.value
    });
  };

  const applyDefaultModel = () => {
    if (!modelList.value.length) {
      selectedModel.value = '';
      modelObj.value = {};
      return;
    }
    const current = modelList.value.find((item: any) => item.model_name === selectedModel.value);
    if (current && !isModelDisabled(current)) return;
    const firstEnabled = modelList.value.find((item: any) => !isModelDisabled(item));
    selectedModel.value = firstEnabled?.model_name || '';
  };

  // 模型切换
  const handleModelChange = (value: any) => {
    selectedModel.value = String(value || '');
    emitSelection();
  };

  onMounted(async () => {
    await Promise.all([loadCoin(), loadModels()]);
    // 简币与模型加载完成后，再同步一次最新消耗信息
    if (selectedModel.value) emitSelection();
  });

  const loadCoin = async () => {
    try {
      const fetcher =
        props.aiType === 'generateResume'
          ? getGenerateResumeIntegralAsync
          : getOptimizeResumeIntegralAsync;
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

  const loadModels = async () => {
    modelsLoading.value = true;
    try {
      const fetcher =
        props.aiType === 'generateResume'
          ? getGenerateResumeModelListAsync
          : getOptimizeResumeModelListAsync;
      const response = normalizeApiResponse(await fetcher());
      if (response.status === 200) {
        modelList.value = Array.isArray(response.data)
          ? response.data.filter(Boolean)
          : [];
        applyDefaultModel();
        emitSelection();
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
</script>

<style lang="scss" scoped>
  .ai-model-select-cpt {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
    min-width: 0;
    font-size: 13px;
    color: #303133;

    .ai-model-topbar {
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

    .model-section {
      min-width: 0;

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
  }

  @media screen and (max-width: 768px) {
    .ai-model-select-cpt {
      gap: 11px;

      .ai-model-topbar {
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

      .model-section {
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
    }
  }
</style>
