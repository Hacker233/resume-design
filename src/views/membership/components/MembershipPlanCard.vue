<template>
  <div
    class="plan-card"
    :class="[`plan-${planVisualType}`, { active: selected, recommended: plan.recommended && !selected }]"
    role="button"
    tabindex="0"
    :aria-pressed="selected"
    @click="$emit('select', plan)"
    @keydown.enter.prevent="$emit('select', plan)"
    @keydown.space.prevent="$emit('select', plan)"
  >
    <div class="plan-top">
      <div class="plan-icon">
        <el-icon :size="22"><component :is="planIcon" /></el-icon>
      </div>
      <div class="plan-badges">
        <span v-if="current" class="plan-current">{{ expired ? '已过期' : '当前套餐' }}</span>
        <span v-if="plan.badge" class="plan-badge">{{ plan.badge }}</span>
      </div>
    </div>

    <div class="plan-title">{{ plan.label }}</div>
    <div class="plan-desc">{{ plan.description || defaultDesc }}</div>

    <div class="plan-price-row">
      <span class="currency">¥</span>
      <span class="price">{{ formatPrice(plan.price) }}</span>
      <span v-if="plan.type !== 'lifetime'" class="period">/ {{ periodText }}</span>
    </div>

    <div class="plan-original-row">
      <template v-if="plan.originalPrice > plan.price">
        <span class="original">原价 ¥{{ formatPrice(plan.originalPrice) }}</span>
        <span v-if="plan.discountLabel" class="discount">{{ plan.discountLabel }}</span>
      </template>
      <span v-else class="duration-tag">{{ durationText }}</span>
    </div>

    <div class="plan-perday">{{ formatPlanPerDay(plan) }}</div>

    <div class="plan-footer">
      <span class="plan-select-hint">
        <el-icon v-if="selected" :size="16"><CircleCheckFilled /></el-icon>
        <span>{{ selected ? '已选择该套餐' : '点击选择' }}</span>
      </span>
      <span v-if="expired" class="renew-hint">续费恢复权益</span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import {
    Calendar,
    CircleCheckFilled,
    StarFilled,
    Trophy
  } from '@element-plus/icons-vue';
  import { formatPlanPerDay, type MembershipPlan } from '@/config/membership';

  const props = defineProps<{
    plan: MembershipPlan;
    selected: boolean;
    current?: boolean;
    expired?: boolean;
  }>();

  defineEmits<{
    (e: 'select', plan: MembershipPlan): void;
  }>();

  const planVisualType = computed(() => {
    return ['monthly', 'yearly', 'lifetime'].includes(props.plan.type)
      ? props.plan.type
      : 'monthly';
  });

  const planIcon = computed(() => {
    if (planVisualType.value === 'lifetime') return Trophy;
    if (planVisualType.value === 'yearly') return StarFilled;
    return Calendar;
  });

  const defaultDesc = computed(() => {
    if (planVisualType.value === 'lifetime') return '一次买断，长期有效';
    if (planVisualType.value === 'yearly') return '高频求职，性价比之选';
    return '灵活体验，按月开通';
  });

  const periodText = computed(() => {
    return planVisualType.value === 'yearly' ? '年' : '月';
  });

  const durationText = computed(() => {
    if (props.plan.type === 'lifetime') return '永久有效 · 一次买断';
    const days = Number(props.plan.durationDays || 0);
    return days > 0 ? `${days} 天有效期` : '以实际开通时长为准';
  });

  const formatPrice = (value: any) => {
    const num = Number(value || 0);
    if (!Number.isFinite(num)) return '0';
    return Number.isInteger(num) ? String(num) : num.toFixed(2);
  };
</script>

<style lang="scss" scoped>
  .plan-card {
    --plan-accent: #2563eb;
    --plan-accent-soft: #eff6ff;
    --plan-accent-border: #bfdbfe;
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 20px 18px 16px;
    border-radius: 18px;
    background: #fff;
    border: 1.5px solid #e6ebf2;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    overflow: hidden;
    user-select: none;
    outline: none;

    &::before {
      content: '';
      position: absolute;
      inset: 0 0 auto 0;
      height: 4px;
      background: linear-gradient(90deg, var(--plan-accent), transparent 120%);
      opacity: 0.55;
      transition: opacity 0.2s ease;
    }

    &.plan-yearly {
      --plan-accent: #d97706;
      --plan-accent-soft: #fffbeb;
      --plan-accent-border: #fde68a;
    }

    &.plan-lifetime {
      --plan-accent: #7c3aed;
      --plan-accent-soft: #f5f3ff;
      --plan-accent-border: #ddd6fe;
    }

    &:hover {
      transform: translateY(-3px);
      border-color: var(--plan-accent-border);
      box-shadow: 0 16px 34px rgba(15, 23, 42, 0.1);
    }

    &:focus-visible {
      box-shadow: 0 0 0 3px rgba(15, 159, 127, 0.26);
    }

    &.active {
      border-color: var(--plan-accent);
      background: linear-gradient(180deg, #fff 0%, var(--plan-accent-soft) 100%);
      box-shadow: 0 16px 36px rgba(15, 23, 42, 0.12), 0 0 0 3px rgba(15, 159, 127, 0.08);

      &::before {
        opacity: 1;
      }

      .plan-icon {
        background: var(--plan-accent);
        color: #fff;
        box-shadow: 0 8px 16px rgba(15, 23, 42, 0.16);
      }
    }

    &.recommended {
      border-color: var(--plan-accent-border);
    }
  }

  .plan-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
  }

  .plan-icon {
    width: 42px;
    height: 42px;
    border-radius: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--plan-accent-soft);
    color: var(--plan-accent);
    border: 1px solid var(--plan-accent-border);
    transition: all 0.2s ease;
  }

  .plan-badges {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .plan-badge,
  .plan-current {
    font-size: 11px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 999px;
    line-height: 1.35;
    white-space: nowrap;
  }

  .plan-badge {
    background: var(--plan-accent);
    color: #fff;
  }

  .plan-current {
    background: #ecfdf5;
    color: #0f766e;
    border: 1px solid #a7f3d0;
  }

  .plan-title {
    font-size: 19px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.35;
  }

  .plan-desc {
    margin-top: 4px;
    min-height: 36px;
    font-size: 12.5px;
    line-height: 1.5;
    color: #64748b;
  }

  .plan-price-row {
    margin-top: 10px;
    display: flex;
    align-items: baseline;
    gap: 3px;
    color: #0f172a;

    .currency {
      font-size: 16px;
      font-weight: 700;
    }

    .price {
      font-size: 36px;
      line-height: 1.1;
      font-weight: 800;
      letter-spacing: -0.5px;
    }

    .period {
      font-size: 12.5px;
      color: #64748b;
      margin-left: 2px;
    }
  }

  .plan-original-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
    min-height: 20px;

    .original {
      font-size: 12px;
      color: #94a3b8;
      text-decoration: line-through;
    }

    .discount {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: 999px;
      background: #fff1f2;
      color: #e11d48;
      border: 1px solid #fecdd3;
    }

    .duration-tag {
      font-size: 12px;
      color: #64748b;
    }
  }

  .plan-perday {
    margin-top: 8px;
    font-size: 12px;
    color: #475569;
    line-height: 1.5;
  }

  .plan-footer {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px dashed #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;

    .plan-select-hint {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #64748b;
      font-weight: 500;
    }

    .renew-hint {
      color: #d97706;
      font-weight: 600;
    }
  }

  .plan-card.active .plan-footer .plan-select-hint {
    color: var(--plan-accent);
    font-weight: 700;
  }

  @media (max-width: 640px) {
    .plan-card {
      padding: 16px 14px 14px;
      border-radius: 15px;
    }
    .plan-price-row .price {
      font-size: 32px;
    }
    .plan-desc {
      min-height: 0;
    }
  }
</style>
