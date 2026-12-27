<template>
  <el-dialog
    :model-value="visible"
    width="880px"
    class="membership-paywall-dialog"
    append-to-body
    :close-on-click-modal="false"
    :destroy-on-close="false"
    @update:model-value="handleVisibleChange"
  >
    <template #header>
      <div class="paywall-title">
        <span class="paywall-title-badge">会员专享</span>
        <span>开通猫步简历会员</span>
      </div>
    </template>

    <div v-if="!successVisible" class="paywall-body">
      <div class="paywall-hero">
        <div class="paywall-hero-main">
          <h3>{{ contextTitle }}</h3>
          <p>{{ contextDescription }}</p>
        </div>
        <ul class="paywall-benefits">
          <li v-for="(benefit, index) in contextBenefits" :key="index">
            <span class="benefit-check">✓</span>
            {{ benefit }}
          </li>
        </ul>
      </div>

      <div v-if="membershipPlansLoading && !plans.length" class="paywall-loading">
        <el-skeleton :rows="3" animated />
      </div>
      <div v-else-if="plansError && !plans.length" class="paywall-error">
        <p>{{ plansError }}</p>
        <el-button type="primary" plain size="small" @click="retryLoadPlans">重新加载套餐</el-button>
      </div>
      <div v-else class="paywall-plans">
        <div
          v-for="plan in plans"
          :key="plan.type"
          class="paywall-plan"
          :class="{
            active: selectedPlanType === plan.type,
            recommended: plan.recommended
          }"
          role="button"
          tabindex="0"
          @click="handleSelectPlan(plan)"
          @keyup.enter="handleSelectPlan(plan)"
        >
          <span v-if="plan.badge || plan.recommended" class="plan-badge">
            {{ plan.badge || '推荐' }}
          </span>
          <div class="plan-label">{{ plan.label }}</div>
          <div class="plan-desc">{{ plan.description }}</div>
          <div class="plan-price">
            <span class="price-symbol">¥</span>
            <span class="price-value">{{ plan.price }}</span>
          </div>
          <div class="plan-sub">
            <span v-if="plan.originalPrice > plan.price" class="plan-original">
              ¥{{ plan.originalPrice }}
            </span>
            <span v-if="plan.discountLabel" class="plan-discount">{{ plan.discountLabel }}</span>
          </div>
          <div class="plan-perday">{{ formatPlanPerDay(plan) }}</div>
        </div>
      </div>

      <div class="paywall-pay-row">
        <div class="payway-box">
          <span class="payway-label">支付方式</span>
          <div
            class="payway-item"
            :class="{ active: payType === 'zfb' }"
            @click="selectPayType('zfb')"
          >
            <img src="@/assets/images/pay/zfb1.png" alt="支付宝" />
          </div>
          <div
            class="payway-item"
            :class="{ active: payType === 'wxpay' }"
            @click="selectPayType('wxpay')"
          >
            <img src="@/assets/images/pay/wxpay.png" alt="微信支付" />
          </div>
        </div>
        <div class="paywall-action">
          <div class="pay-summary">
            <span class="summary-label">应付金额</span>
            <span class="summary-price">¥{{ selectedPriceText }}</span>
          </div>
          <el-button
            type="primary"
            size="large"
            class="paywall-pay-btn"
            :disabled="!selectedPlan || membershipPlansLoading"
            :loading="submitting"
            @click="handlePay"
          >
            {{ payButtonLabel }}
          </el-button>
        </div>
      </div>
      <div class="paywall-footnote">
        <span>{{ payFootnote }}</span>
        <a href="/membership" class="paywall-more-link" @click.prevent="goMembershipDetail">
          查看全部权益说明 →
        </a>
      </div>
    </div>

    <div v-else class="paywall-success">
      <div class="success-icon">✓</div>
      <h3>支付成功，会员权益已生效</h3>
      <p v-if="membershipStatusText">{{ membershipStatusText }}</p>
      <p class="success-desc">现在可以无限使用 AI 简历能力、导出 PDF / 图片 / Markdown，以及图片 / 证书模块。</p>
      <div class="success-actions">
        <el-button type="primary" size="large" @click="handleSuccessContinue">
          继续使用会员权益
        </el-button>
        <el-button size="large" @click="handleGoMembership">查看我的会员</el-button>
      </div>
    </div>
  </el-dialog>

  <!-- 支付宝扫码 -->
  <buy-qr-code-dialog
    :model-value="qrVisible"
    :total-amount="selectedPlan?.price || 0"
    :order-type="2"
    :options="qrOptions"
    :membership-type="selectedPlan?.type || ''"
    :subject="paySubject"
    @pay-success="handlePaySuccess"
    @cancel="handleQrCancel"
  ></buy-qr-code-dialog>

  <!-- 微信扫码 -->
  <w-x-buy-qr-code-dialog
    :model-value="wxVisible"
    :total-amount="selectedPlan?.price || 0"
    order-type="2"
    pay-type="wxpay"
    :options="qrOptions"
    :membership-type="selectedPlan?.type || ''"
    :subject="paySubject"
    @pay-success="handlePaySuccess"
    @cancel="handleWxCancel"
  ></w-x-buy-qr-code-dialog>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import { storeToRefs } from 'pinia';
  import { ElMessage } from 'element-plus';
  import appStore from '@/store';
  import BuyQrCodeDialog from '@/components/BuyQrcodeDialog/index.vue';
  import WXBuyQrCodeDialog from '@/components/WXBuyQrcodeDialog/index.vue';
  import {
    PAYWALL_DEFAULT_BENEFITS,
    PAYWALL_PRESETS,
    formatPlanPerDay,
    type MembershipPlan
  } from '@/config/membership';
  import {
    closeMembershipPaywall,
    useMembershipPaywallState
  } from '@/utils/membershipPaywall';
  import { trackMembershipEvent } from '@/utils/membershipTracking';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';

  const router = useRouter();
  const { visible, options } = useMembershipPaywallState();
  const {
    isActiveMember,
    isAllFree,
    membershipInfo,
    membershipStatusText,
    openPaywall
  } = useMembershipAccess();
  const { token } = storeToRefs(appStore.useTokenStore);
  const membershipStore = appStore.useMembershipStore;
  const {
    membershipPlans: plans,
    membershipPlansLoading,
    membershipPlansError
  } = storeToRefs(membershipStore);

  const selectedPlanType = ref('');
  const payType = ref<'zfb' | 'wxpay'>('zfb');
  const qrVisible = ref(false);
  const wxVisible = ref(false);
  const submitting = ref(false);
  const successVisible = ref(false);

  const plansError = computed(() => membershipPlansError.value);
  const hasFollowUpAction = computed(() => Boolean(options.value?.onSuccess));
  const payButtonLabel = computed(() =>
    hasFollowUpAction.value ? '立即开通并继续' : '立即开通会员'
  );
  const payFootnote = computed(() =>
    hasFollowUpAction.value
      ? '支付成功后立即生效，并自动继续当前操作；会员有效期内续费天数自动累加。'
      : '支付成功后立即生效；会员有效期内续费天数自动累加。'
  );
  const cannotPurchaseReason = computed(() => {
    if (isAllFree.value) return '当前账号已开启全站免费 / 纯净模式，无需开通会员';
    if (isActiveMember.value && membershipInfo.value?.type === 'lifetime') {
      return '您已开通永久会员，无需重复购买';
    }
    return '';
  });

  const preset = computed(() => {
    const source = options.value?.source || 'general';
    return PAYWALL_PRESETS[source] || PAYWALL_PRESETS.general;
  });

  const contextTitle = computed(() => options.value?.title || preset.value.title);
  const contextDescription = computed(() => options.value?.description || preset.value.description);
  const contextBenefits = computed(
    () =>
      options.value?.benefits?.length
        ? options.value.benefits
        : preset.value.benefits?.length
          ? preset.value.benefits
          : PAYWALL_DEFAULT_BENEFITS
  );

  const selectedPlan = computed<MembershipPlan | null>(() => {
    if (!plans.value.length) return null;
    return (
      plans.value.find((item) => item.type === selectedPlanType.value) ||
      plans.value.find((item) => item.recommended) ||
      plans.value[0]
    );
  });

  const selectedPriceText = computed(() => {
    const price = Number(selectedPlan.value?.price || 0);
    return Number.isInteger(price) ? String(price) : price.toFixed(2);
  });

  const qrOptions = computed(() => ({ type: selectedPlan.value?.type || '' }));
  const paySubject = computed(
    () => `购买猫步简历会员-${selectedPlan.value?.label || '会员'}`
  );

  const chooseDefaultPlan = () => {
    if (!plans.value.length) return;
    const preferred = options.value?.preferredPlan;
    if (preferred && plans.value.some((plan) => plan.type === preferred)) {
      selectedPlanType.value = preferred;
      return;
    }
    const recommended = plans.value.find((plan) => plan.recommended) || plans.value[0];
    selectedPlanType.value = recommended.type;
  };

  const loadPlans = async (force = false) => {
    const result = await membershipStore.loadMembershipPlans(force);
    if (result.length) chooseDefaultPlan();
  };

  const retryLoadPlans = () => {
    loadPlans(true);
  };

  watch(
    () => visible.value,
    async (val) => {
      if (!val) {
        qrVisible.value = false;
        wxVisible.value = false;
        submitting.value = false;
        return;
      }
      successVisible.value = false;
      payType.value = 'zfb';
      selectedPlanType.value = '';
      await nextTick();
      await loadPlans(false);
      trackMembershipEvent('paywall_view', { source: options.value?.source || 'unknown' });
    }
  );

  const handleVisibleChange = (val: boolean) => {
    if (!val) closeMembershipPaywall();
  };

  const handleSelectPlan = (plan: MembershipPlan) => {
    if (membershipPlansLoading.value) return;
    selectedPlanType.value = plan.type;
    trackMembershipEvent('plan_select', {
      source: options.value?.source || 'unknown',
      plan: plan.type,
      price: plan.price
    });
  };

  const selectPayType = (type: 'zfb' | 'wxpay') => {
    payType.value = type;
  };

  const handlePay = () => {
    if (cannotPurchaseReason.value) {
      ElMessage.info(cannotPurchaseReason.value);
      closeMembershipPaywall();
      return;
    }
    const plan = selectedPlan.value;
    if (!plan) {
      ElMessage.warning('会员套餐加载中，请稍后再试');
      return;
    }
    if (!plan.price || plan.price <= 0) {
      ElMessage.error('套餐价格配置异常，请联系客服');
      return;
    }
    if (!token.value) {
      const pending = options.value ? { ...options.value } : null;
      closeMembershipPaywall();
      if (pending) openPaywall(pending);
      return;
    }
    trackMembershipEvent('pay_start', {
      source: options.value?.source || 'unknown',
      plan: plan.type,
      price: plan.price,
      payType: payType.value
    });
    if (payType.value === 'zfb') {
      qrVisible.value = true;
    } else {
      wxVisible.value = true;
    }
  };

  const handleQrCancel = () => {
    qrVisible.value = false;
  };
  const handleWxCancel = () => {
    wxVisible.value = false;
  };

  const handlePaySuccess = async () => {
    qrVisible.value = false;
    wxVisible.value = false;
    const currentOptions = options.value;
    const plan = selectedPlan.value;
    trackMembershipEvent('pay_success', {
      source: currentOptions?.source || 'unknown',
      plan: plan?.type || '',
      price: plan?.price || 0
    });
    try {
      await membershipStore.refreshMembershipState();
    } catch (error) {
      console.error('刷新会员状态失败:', error);
    }
    if (currentOptions?.onSuccess) {
      const callback = currentOptions.onSuccess;
      closeMembershipPaywall();
      await nextTick();
      try {
        await callback();
      } catch (error) {
        console.error('支付成功后续操作失败:', error);
      }
      return;
    }
    successVisible.value = true;
  };

  const handleSuccessContinue = () => {
    closeMembershipPaywall();
  };
  const handleGoMembership = () => {
    closeMembershipPaywall();
    router.push('/membership');
  };
  const goMembershipDetail = () => {
    const source = options.value?.source || '';
    closeMembershipPaywall();
    router.push({ path: '/membership', query: source ? { from: source } : {} });
  };
</script>

<style lang="scss">
  .membership-paywall-dialog {
    max-width: calc(100vw - 24px);
    border-radius: 18px;

    .el-dialog__header {
      padding: 20px 24px 8px;
      margin-right: 0;
    }

    .el-dialog__body {
      padding: 8px 24px 22px;
    }

    .el-dialog__headerbtn {
      top: 14px;
      right: 14px;
    }
  }
</style>

<style lang="scss" scoped>
  .paywall-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 18px;
    font-weight: 700;
    color: #111827;

    .paywall-title-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 9px;
      border-radius: 999px;
      background: linear-gradient(135deg, #fde68a, #fbbf24);
      color: #78350f;
      font-size: 12px;
      font-weight: 700;
    }
  }

  .paywall-body {
    max-height: calc(88vh - 90px);
    overflow-y: auto;
    padding-right: 4px;
  }

  .paywall-hero {
    padding: 16px 18px;
    border-radius: 14px;
    background: linear-gradient(135deg, #f0fdf4 0%, #eef2ff 100%);
    border: 1px solid #d1fae5;
    display: flex;
    gap: 18px;
    align-items: center;
    margin-bottom: 16px;

    .paywall-hero-main {
      flex: 1;
      min-width: 0;

      h3 {
        margin: 0 0 6px;
        font-size: 17px;
        font-weight: 700;
        color: #064e3b;
      }

      p {
        margin: 0;
        font-size: 13px;
        line-height: 1.7;
        color: #4b5563;
      }
    }

    .paywall-benefits {
      list-style: none;
      margin: 0;
      padding: 0;
      flex-shrink: 0;
      max-width: 46%;

      li {
        display: flex;
        gap: 6px;
        align-items: flex-start;
        font-size: 12px;
        line-height: 1.8;
        color: #374151;

        .benefit-check {
          color: #059669;
          font-weight: 700;
          flex-shrink: 0;
        }
      }
    }
  }

  .paywall-loading,
  .paywall-error {
    padding: 18px;
    margin-bottom: 16px;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    text-align: center;
    color: #6b7280;
    font-size: 14px;
  }

  .paywall-plans {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }

  .paywall-plan {
    position: relative;
    padding: 18px 14px 14px;
    border-radius: 14px;
    border: 1.5px solid #e5e7eb;
    background: #fff;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;

    &:hover {
      border-color: #86efac;
      box-shadow: 0 6px 18px rgba(16, 185, 129, 0.1);
    }

    &.active {
      border-color: #10b981;
      background: linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%);
      box-shadow: 0 8px 22px rgba(16, 185, 129, 0.16);
    }

    .plan-badge {
      position: absolute;
      top: -10px;
      right: 12px;
      padding: 2px 9px;
      border-radius: 999px;
      background: linear-gradient(135deg, #f97316, #ef4444);
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      line-height: 1.6;
    }

    .plan-label {
      font-size: 15px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 3px;
    }

    .plan-desc {
      font-size: 12px;
      color: #6b7280;
      line-height: 1.5;
      margin-bottom: 10px;
      min-height: 18px;
    }

    .plan-price {
      display: flex;
      align-items: baseline;
      gap: 2px;
      color: #059669;

      .price-symbol {
        font-size: 16px;
        font-weight: 700;
      }

      .price-value {
        font-size: 32px;
        font-weight: 800;
        line-height: 1.1;
      }
    }

    .plan-sub {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 18px;
      margin-top: 2px;

      .plan-original {
        color: #9ca3af;
        font-size: 12px;
        text-decoration: line-through;
      }

      .plan-discount {
        padding: 1px 5px;
        border-radius: 4px;
        background: #fff7ed;
        color: #c2410c;
        font-size: 11px;
        font-weight: 600;
      }
    }

    .plan-perday {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed #e5e7eb;
      color: #6b7280;
      font-size: 12px;
      line-height: 1.5;
    }
  }

  .paywall-pay-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 16px;
    border-radius: 12px;
    background: #f9fafb;
    border: 1px solid #f3f4f6;

    .payway-box {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;

      .payway-label {
        font-size: 13px;
        font-weight: 600;
        color: #374151;
        margin-right: 2px;
      }

      .payway-item {
        width: 78px;
        height: 32px;
        padding: 4px 8px;
        border-radius: 6px;
        border: 1.5px solid transparent;
        box-sizing: border-box;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #fff;

        img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        &.active {
          border-color: #00c091;
        }
      }
    }

    .paywall-action {
      display: flex;
      align-items: center;
      gap: 14px;

      .pay-summary {
        text-align: right;
        line-height: 1.3;

        .summary-label {
          display: block;
          font-size: 11px;
          color: #6b7280;
        }

        .summary-price {
          font-size: 20px;
          font-weight: 800;
          color: #059669;
        }
      }

      .paywall-pay-btn {
        height: 44px;
        padding: 0 20px;
        border: none;
        border-radius: 10px;
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        font-weight: 700;
      }
    }
  }

  .paywall-footnote {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 10px;
    font-size: 12px;
    line-height: 1.6;
    color: #9ca3af;

    .paywall-more-link {
      color: #059669;
      text-decoration: none;
      white-space: nowrap;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  .paywall-success {
    padding: 22px 10px 14px;
    text-align: center;

    .success-icon {
      width: 56px;
      height: 56px;
      margin: 0 auto 14px;
      border-radius: 50%;
      background: linear-gradient(135deg, #10b981, #059669);
      color: #fff;
      font-size: 30px;
      font-weight: 700;
      line-height: 56px;
    }

    h3 {
      margin: 0 0 8px;
      font-size: 20px;
      font-weight: 700;
      color: #064e3b;
    }

    p {
      margin: 0 0 8px;
      color: #047857;
      font-size: 14px;
      font-weight: 600;
    }

    .success-desc {
      color: #6b7280;
      font-weight: 400;
      line-height: 1.7;
      margin-bottom: 18px;
    }

    .success-actions {
      display: flex;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
    }
  }

  .paywall-more-link {
    cursor: pointer;
  }

  @media screen and (max-width: 768px) {
    .paywall-hero {
      flex-direction: column;
      align-items: stretch;
      padding: 14px;

      .paywall-benefits {
        max-width: 100%;
      }
    }

    .paywall-plans {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    .paywall-plan {
      padding: 14px 14px 12px;

      .plan-desc {
        min-height: 0;
      }
    }

    .paywall-pay-row {
      flex-direction: column;
      align-items: stretch;

      .paywall-action {
        justify-content: space-between;

        .paywall-pay-btn {
          flex: 1;
        }
      }
    }

    .paywall-footnote {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
