<template>
  <div class="ai-model-picker">
    <div v-if="loading" class="model-loading">
      <el-skeleton :rows="2" animated />
    </div>

    <el-radio-group
      v-else-if="models.length"
      :model-value="modelValue"
      class="model-grid"
      @update:model-value="handleChange"
    >
      <el-tooltip
        v-for="item in models"
        :key="item.model_name"
        effect="dark"
        :content="getModelTooltip(item)"
        placement="top"
        :disabled="!getModelTooltip(item)"
      >
        <el-radio
          :label="item.model_name"
          :disabled="isModelDisabled(item)"
          class="model-card"
          border
        >
          <span class="model-card-main">
            <span class="model-card-name">{{ item.model_name }}</span>
            <span class="model-card-desc">{{ item.model_description || 'AI 模型' }}</span>
          </span>
          <span class="model-card-meta">
            <template v-if="isAllFree">
              <span class="model-badge all-free">全站免费</span>
            </template>
            <template v-else-if="item.model_is_free">
              <span class="model-badge member-free">
                <img src="@/assets/images/membership.svg" alt="会员" width="12" />
                会员免费
              </span>
            </template>
            <template v-else>
              <span class="model-cost">
                {{ payAbs }}
                <img width="16" src="@/assets/images/jianB.png" alt="简币" />
              </span>
            </template>
          </span>
        </el-radio>
      </el-tooltip>
    </el-radio-group>

    <div v-else class="model-empty">
      <span>{{ emptyText }}</span>
      <slot name="empty-action"></slot>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';

  interface Props {
    modelValue: string;
    models: any[];
    payValue?: number;
    isAllFree?: boolean;
    isMember?: boolean;
    loading?: boolean;
    emptyText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
    models: () => [],
    payValue: 0,
    isAllFree: false,
    isMember: false,
    loading: false,
    emptyText: '暂无可用 AI 模型'
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
  }>();

  const payAbs = computed(() => Math.abs(Number(props.payValue) || 0));

  const isModelDisabled = (item: any) => {
    if (props.isAllFree) return false;
    return Boolean(item?.model_is_free) && !props.isMember;
  };

  const getModelTooltip = (item: any) => {
    if (props.isAllFree) return '全站免费模式，所有模型可免费使用';
    if (item?.model_is_free) {
      return props.isMember
        ? '会员免费使用该模型'
        : '该模型为会员专享，开通会员后可免费使用';
    }
    return `每次使用消耗 ${payAbs.value} 简币`;
  };

  const handleChange = (value: any) => {
    emit('update:modelValue', String(value || ''));
  };
</script>

<style lang="scss">
  .ai-model-picker {
    width: 100%;

    .model-loading {
      padding: 10px 12px;
      border: 1px solid #eef1f6;
      border-radius: 12px;
      background: #fff;
    }

    .model-empty {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 14px;
      border: 1px dashed #dcdfe6;
      border-radius: 12px;
      color: #909399;
      font-size: 13px;
      background: #fff;
    }

    .model-grid {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 9px;
      width: 100%;
      align-items: stretch;
    }

    .model-grid .el-radio.model-card {
      display: flex;
      align-items: center;
      width: 100%;
      height: auto;
      min-height: 66px;
      margin: 0 !important;
      padding: 9px 11px !important;
      box-sizing: border-box;
      border: 1px solid #e4e7ed !important;
      border-radius: 12px !important;
      background: #fff;
      white-space: normal;
      line-height: 1.35;
      transition: border-color 0.2s, background-color 0.2s, box-shadow 0.2s;

      .el-radio__input {
        flex-shrink: 0;
        margin-right: 8px;
        align-self: center;
      }

      .el-radio__label {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-left: 0;
        white-space: normal;
        font-size: 13px;
        color: #303133;
      }

      .model-card-main {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }

      .model-card-name {
        font-size: 13px;
        font-weight: 600;
        color: #303133;
        word-break: break-word;
      }

      .model-card-desc {
        font-size: 11px;
        color: #909399;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .model-card-meta {
        flex-shrink: 0;
        display: flex;
        align-items: center;
      }

      .model-cost {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        color: #4e97fb;
        font-size: 12px;
        font-weight: 700;
        white-space: nowrap;
      }

      .model-badge {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        line-height: 1.5;
        white-space: nowrap;

        &.member-free {
          background: #fff7e6;
          color: #b45309;
        }

        &.all-free {
          background: #e8f5e9;
          color: #2e7d32;
        }
      }

      &:hover:not(.is-disabled) {
        border-color: #a9c9ff !important;
        background: #f8fbff;
      }

      &.is-checked {
        border-color: #4e97fb !important;
        background: linear-gradient(180deg, #f2f8ff 0%, #ffffff 100%);
        box-shadow: 0 4px 12px rgba(78, 151, 251, 0.14);

        .model-card-name,
        .el-radio__label {
          color: #2f6fd0;
        }
      }

      &.is-disabled {
        opacity: 0.62;
        background: #fafafa;
        cursor: not-allowed;
      }
    }
  }

  @media screen and (max-width: 900px) {
    .ai-model-picker .model-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 768px) {
    .ai-model-picker .model-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;

      .el-radio.model-card {
        min-height: 58px;
        padding: 7px 8px !important;
        border-radius: 10px !important;
        align-items: flex-start;

        .el-radio__input {
          margin-right: 5px;
          margin-top: 2px;
        }

        .el-radio__label {
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-start;
          gap: 4px;
        }

        .model-card-name {
          font-size: 12px;
          line-height: 1.3;
        }

        .model-card-desc {
          font-size: 10px;
          -webkit-line-clamp: 1;
        }

        .model-badge {
          padding: 1px 6px;
          font-size: 10px;
        }

        .model-cost {
          font-size: 11px;
        }
      }
    }
  }

  @media screen and (max-width: 350px) {
    .ai-model-picker .model-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
