<template>
  <div class="membership-page">
    <div class="membership-container">
      <MembershipHero
        :user="userInfo"
        :has-token="!!token"
        :membership-info="membershipInfo"
        :membership-status="membershipStatus"
        :membership-status-text="membershipStatusText"
        :is-active-member="isActiveMember"
        :is-all-free="isAllFree"
        :header-desc="headerDesc"
        :refreshing="refreshingMembership"
        @refresh="refreshState"
        @orders="goOrders"
        @choose="scrollToPlans"
      />

      <transition name="banner-fade">
        <div v-if="paymentSuccessVisible" class="pay-success-banner">
          <div class="success-icon">
            <el-icon :size="22"><CircleCheckFilled /></el-icon>
          </div>
          <div class="success-copy">
            <strong>支付成功，会员权益已生效</strong>
            <p>{{ paySuccessDesc }}</p>
          </div>
          <button type="button" class="banner-close" aria-label="关闭提示" @click="paymentSuccessVisible = false">
            <el-icon><Close /></el-icon>
          </button>
        </div>
      </transition>

      <!-- 套餐选择 -->
      <section id="membership-plans" class="membership-section plans-section">
        <div class="section-heading">
          <div>
            <span class="section-eyebrow">MEMBERSHIP PLANS</span>
            <h2>选择适合你的会员方案</h2>
            <p>所有套餐均为一次性购买，不自动续费；有效期内续费自动顺延，升级高等级套餐支持按剩余时长抵扣。</p>
          </div>
          <div v-if="selectedPlan" class="heading-current">
            <span>已选择</span>
            <strong>{{ selectedPlan.label }}</strong>
          </div>
        </div>

        <div v-if="isLoadingPlans && !plans.length" class="plans-skeleton">
          <div v-for="index in 3" :key="index" class="plan-skeleton-card">
            <el-skeleton animated>
              <template #template>
                <el-skeleton-item variant="circle" style="width: 42px; height: 42px" />
                <el-skeleton-item variant="h3" style="width: 50%; margin-top: 18px" />
                <el-skeleton-item variant="text" style="width: 80%; margin-top: 10px" />
                <el-skeleton-item variant="h1" style="width: 45%; margin-top: 22px" />
                <el-skeleton-item variant="text" style="width: 65%; margin-top: 12px" />
                <el-skeleton-item variant="button" style="width: 100%; margin-top: 22px; height: 36px" />
              </template>
            </el-skeleton>
          </div>
        </div>

        <div v-else-if="plansError && !plans.length" class="plans-state-card">
          <el-icon :size="34" color="#f59e0b"><WarningFilled /></el-icon>
          <strong>会员套餐加载失败</strong>
          <p>{{ plansError }}</p>
          <el-button type="primary" plain @click="retryLoadPlans">重新加载套餐</el-button>
        </div>

        <div v-else class="plans-grid">
          <MembershipPlanCard
            v-for="plan in plans"
            :key="plan.type"
            :plan="plan"
            :selected="selectedMembership === plan.type"
            :current="isCurrentPlan(plan)"
            :expired="isExpiredPlan(plan)"
            @select="handleMembership"
          />
        </div>

        <div class="plans-footnote">
          <span><el-icon><CircleCheck /></el-icon>支付成功后立即生效</span>
          <span><el-icon><CircleCheck /></el-icon>会员到期不影响已保存的简历数据</span>
          <span><el-icon><CircleCheck /></el-icon>旗舰 AI 模型按次消耗简币</span>
        </div>
      </section>

      <!-- 确认订单 -->
      <section class="membership-section">
        <div class="checkout-card">
          <div class="checkout-main">
            <div class="checkout-head">
              <div>
                <span class="section-eyebrow">CHECKOUT</span>
                <h3>确认订单</h3>
              </div>
              <span v-if="selectedPlan" class="checkout-plan-pill">
                {{ selectedPlan.label }}
                <em v-if="selectedPlan.badge">{{ selectedPlan.badge }}</em>
              </span>
            </div>

            <div v-if="!selectedPlan" class="checkout-empty">
              请先在上方选择一个会员套餐
            </div>

            <template v-else>
              <template v-if="canPurchase">
              <div class="order-lines">
                <div class="order-line">
                  <span class="line-label">{{ selectedPlan.label }}套餐</span>
                  <span class="line-value">¥{{ formatMoney(selectedPrice) }}</span>
                </div>
                <div v-if="upgradeCredit > 0" class="order-line is-credit">
                  <span class="line-label">
                    升级抵扣
                    <em>{{ upgradeQuote?.fromLabel || '当前会员' }}剩余时长折算</em>
                  </span>
                  <span class="line-value">-¥{{ formatMoney(upgradeCredit) }}</span>
                </div>
                <div v-if="renewalHint" class="order-tip is-renewal">
                  <el-icon><InfoFilled /></el-icon>
                  <span>{{ renewalHint }}</span>
                </div>
                <div v-if="upgradeQuoteLoading" class="order-tip is-loading">
                  <el-icon class="is-loading"><Loading /></el-icon>
                  <span>正在计算升级抵扣，请稍候...</span>
                </div>
                <div v-else-if="upgradeQuote?.blocked" class="order-tip is-warning">
                  <el-icon><WarningFilled /></el-icon>
                  <span>{{ upgradeQuote.blockReason || '当前会员等级暂不可购买该套餐' }}</span>
                </div>
                <div v-else-if="upgradeQuoteError" class="order-tip is-muted">
                  <el-icon><InfoFilled /></el-icon>
                  <span>暂未获取到升级抵扣信息，本次将按套餐原价计算</span>
                </div>
              </div>

              <div class="order-total">
                <div class="total-label">
                  <span>应付金额</span>
                  <em v-if="upgradeCredit > 0">已抵扣 ¥{{ formatMoney(upgradeCredit) }}</em>
                </div>
                <div class="total-price">
                  <span class="currency">¥</span>
                  <strong>{{ formatMoney(payablePrice) }}</strong>
                </div>
              </div>

              <div class="pay-methods">
                <div class="pay-methods-title">支付方式</div>
                <div class="pay-methods-grid">
                  <button
                    type="button"
                    class="pay-method-btn"
                    :class="{ active: payType === 'zfb' }"
                    @click="selectPayWay('zfb')"
                  >
                    <img src="@/assets/images/pay/zfb1.png" alt="支付宝" />
                    <span class="method-name">支付宝</span>
                    <span class="method-radio"><i></i></span>
                  </button>
                  <button
                    type="button"
                    class="pay-method-btn"
                    :class="{ active: payType === 'wxpay' }"
                    @click="selectPayWay('wxpay')"
                  >
                    <img src="@/assets/images/pay/wxpay.png" alt="微信支付" />
                    <span class="method-name">微信支付</span>
                    <span class="method-radio"><i></i></span>
                  </button>
                </div>
              </div>

              <div class="pay-action">
                <el-button
                  class="pay-submit-btn"
                  type="primary"
                  size="large"
                  :disabled="payButtonDisabled"
                  @click="getOrderQrcode"
                >
                  {{ payButtonText }}
                </el-button>
                <div class="pay-safe-tip">
                  <el-icon><Lock /></el-icon>
                  <span>支付过程由官方渠道加密处理，扫码后请在手机上确认付款</span>
                </div>
              </div>
              </template>
              <div v-else class="owner-tip-card">
                <el-icon :size="20"><CircleCheckFilled /></el-icon>
                <span>{{ ownerTip }}</span>
              </div>
            </template>
          </div>

          <aside class="checkout-side">
            <div class="side-title">
              <el-icon><Document /></el-icon>
              <span>购买须知</span>
            </div>
            <ol class="side-list">
              <li>
                <strong>有效期如何计算？</strong>
                <p>会员自支付成功起立即生效，到期时间以本页显示为准；有效期内续费，新增天数自动顺延。</p>
              </li>
              <li>
                <strong>升级如何抵扣？</strong>
                <p>月度升级年度或永久时，系统会按旧会员剩余时长与实付金额折算抵扣，最终应付金额以结算页为准。</p>
              </li>
              <li>
                <strong>会员与简币的区别？</strong>
                <p>会员期内可免费使用会员 AI 模型并无限导出；旗舰 AI 模型按次消耗简币，适合按需使用。</p>
              </li>
              <li>
                <strong>支付后未生效？</strong>
                <p>先点击「刷新状态」；如仍未生效，可到「我的订单」查看订单，或联系客服并提供支付截图。</p>
              </li>
            </ol>
            <div class="side-actions">
              <el-button size="small" @click="goOrders">查看我的订单</el-button>
              <el-button size="small" :loading="refreshingMembership" @click="refreshState">
                刷新会员状态
              </el-button>
            </div>
          </aside>
        </div>
      </section>

      <!-- 权益对比 -->
      <section class="membership-section benefits-section">
        <div class="section-heading">
          <div>
            <span class="section-eyebrow">BENEFITS</span>
            <h2>会员权益对比</h2>
            <p>免费用户可按次使用简币解锁部分能力；开通会员后，核心 AI 与导出能力在有效期内免费使用。</p>
          </div>
        </div>
        <MembershipBenefitMatrix
          :benefits="benefits"
          :memberships="memberships"
          :selected-type="selectedMembership || selectedPlan?.type || ''"
          :current-type="isActiveMember ? membershipInfo?.type || '' : ''"
          :is-active-member="isActiveMember"
        />
      </section>

      <!-- 常见问题与快捷入口 -->
      <section class="membership-section support-section">
        <div class="support-main">
          <div class="section-heading compact">
            <div>
              <span class="section-eyebrow">FAQ</span>
              <h2>常见问题</h2>
            </div>
          </div>
          <MembershipFaq :faqs="membershipFaqs" />
        </div>
        <aside class="support-side">
          <div class="support-card">
            <div class="support-card-head">
              <div class="support-icon">
                <el-icon :size="22"><Service /></el-icon>
              </div>
              <div>
                <h3>会员帮助与快捷入口</h3>
                <p>查看使用记录、订单与权益说明</p>
              </div>
            </div>
            <div class="quick-links">
              <router-link to="/aiDiagnosticCV" class="quick-link">
                <span class="quick-link-icon"><el-icon><MagicStick /></el-icon></span>
                <span class="quick-link-text">
                  <strong>AI 简历诊断</strong>
                  <em>一键检测简历问题与优化建议</em>
                </span>
                <el-icon class="quick-link-arrow"><ArrowRight /></el-icon>
              </router-link>
              <router-link to="/resume" class="quick-link">
                <span class="quick-link-icon"><el-icon><Files /></el-icon></span>
                <span class="quick-link-text">
                  <strong>选择模板制作简历</strong>
                  <em>会员免费下载 Word / PPT 模板</em>
                </span>
                <el-icon class="quick-link-arrow"><ArrowRight /></el-icon>
              </router-link>
              <router-link to="/person/aiOptimizeLogs" class="quick-link">
                <span class="quick-link-icon"><el-icon><Clock /></el-icon></span>
                <span class="quick-link-text">
                  <strong>AI 优化记录</strong>
                  <em>查看历史优化与生成记录</em>
                </span>
                <el-icon class="quick-link-arrow"><ArrowRight /></el-icon>
              </router-link>
              <router-link to="/person/exportRecords" class="quick-link">
                <span class="quick-link-icon"><el-icon><Download /></el-icon></span>
                <span class="quick-link-text">
                  <strong>导出记录</strong>
                  <em>查看 PDF / 图片导出历史</em>
                </span>
                <el-icon class="quick-link-arrow"><ArrowRight /></el-icon>
              </router-link>
            </div>
            <div class="support-note">
              如遇重复支付、支付异常等退款问题，可点击页面右下角客服入口或通过页脚微信联系客服。
            </div>
          </div>
        </aside>
      </section>
    </div>

    <!-- 支付宝扫码弹窗 -->
    <buy-qr-code-dialog
      :model-value="dialogQrcodeVisible"
      :product-code="selectedProductCode"
      :total-amount="payablePrice"
      :subject="paySubject"
      @pay-success="handlePaySuccess"
      @cancel="handleCancel"
    />

    <!-- 微信扫码弹窗 -->
    <w-x-buy-qr-code-dialog
      :model-value="dialogWXQrcodeVisible"
      :product-code="selectedProductCode"
      :total-amount="payablePrice"
      pay-type="wxpay"
      :subject="paySubject"
      @pay-success="handleWXPaySuccess"
      @cancel="handleWXCancel"
    />

    <!-- 客服组件 -->
    <customer-service></customer-service>
  </div>

  <footer-com />
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { storeToRefs } from 'pinia';
  import { ElMessage } from 'element-plus';
  import {
    ArrowRight,
    CircleCheck,
    CircleCheckFilled,
    Clock,
    Close,
    Document,
    Download,
    Files,
    InfoFilled,
    Loading,
    Lock,
    MagicStick,
    Service,
    WarningFilled
  } from '@element-plus/icons-vue';
  import appStore from '@/store';
  import BuyQrCodeDialog from '@/components/BuyQrcodeDialog/index.vue';
  import WXBuyQrCodeDialog from '@/components/WXBuyQrcodeDialog/index.vue';
  import LoginDialog from '@/components/LoginDialog/LoginDialog';
  import MembershipHero from './components/MembershipHero.vue';
  import MembershipPlanCard from './components/MembershipPlanCard.vue';
  import MembershipBenefitMatrix from './components/MembershipBenefitMatrix.vue';
  import MembershipFaq from './components/MembershipFaq.vue';
  import {
    MEMBERSHIP_BENEFITS,
    MEMBERSHIP_FAQS,
    buildMembershipBenefitTable,
    formatMembershipDate,
    type MembershipPlan
  } from '@/config/membership';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';
  import { trackMembershipEvent } from '@/utils/membershipTracking';
  import { getMembershipUpgradeQuoteAsync } from '@/http/api/pay';
  import { getMembershipEntitlementMatrixAsync } from '@/http/api/membership';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const emit = defineEmits(['paySuccess', 'cancel']);
  const route = useRoute();
  const router = useRouter();

  const membershipStore = appStore.useMembershipStore;
  const {
    membershipInfo,
    membershipPlans: plans,
    membershipPlansLoading: isLoadingPlans,
    membershipPlansError: plansError,
    refreshingMembership
  } = storeToRefs(membershipStore);
  const { token } = storeToRefs(appStore.useTokenStore);
  const { userInfo } = storeToRefs(appStore.useUserInfoStore);
  const { isActiveMember, isAllFree, membershipStatus, membershipStatusText } =
    useMembershipAccess();

  const pageSource = computed(() => String(route.query.from || 'membership_page'));

  // ========== 头部状态 ==========
  const headerDesc = computed(() => {
    if (isAllFree.value) return '当前账号已开启全站免费 / 纯净模式，可直接使用全部功能';
    if (isActiveMember.value) {
      if (membershipInfo.value?.type === 'lifetime') return '永久会员权益生效中，感谢支持猫步简历';
      const date = formatMembershipDate(membershipInfo.value?.expiresAt);
      return date
        ? `会员有效期至 ${date}，续费天数会自动顺延`
        : `会员权益生效中，还剩 ${membershipInfo.value?.daysRemaining || 0} 天`;
    }
    if (membershipStatus.value === 'expired') {
      return '会员已过期，续费后可恢复全部权益，简历数据不会丢失';
    }
    return '开通会员，解锁 AI 简历、无限导出与图片证书等全部功能';
  });

  const paySuccessDesc = computed(() => {
    if (isActiveMember.value) {
      if (membershipInfo.value?.type === 'lifetime') return '永久会员已生效，现在可以使用全部会员权益。';
      const date = formatMembershipDate(membershipInfo.value?.expiresAt);
      if (date) return `会员有效期至 ${date}，现在可以继续制作和导出简历。`;
      return `会员还剩 ${membershipInfo.value?.daysRemaining || 0} 天，现在可以使用全部会员权益。`;
    }
    return '会员权益已开通，可点击「刷新会员状态」或稍等片刻。';
  });

  const paymentSuccessVisible = ref(false);
  let successTimer: ReturnType<typeof setTimeout> | null = null;
  const showPaymentSuccess = () => {
    paymentSuccessVisible.value = true;
    if (successTimer) clearTimeout(successTimer);
    successTimer = setTimeout(() => {
      paymentSuccessVisible.value = false;
    }, 8000);
  };

  // ========== 套餐选择 ==========
  const selectedMembership = ref<string>('');
  const selectedPlan = computed<MembershipPlan | null>(() => {
    if (!plans.value.length) return null;
    return (
      plans.value.find((plan) => plan.type === selectedMembership.value) ||
      plans.value.find((plan) => plan.recommended) ||
      plans.value[0] ||
      null
    );
  });
  const selectedPrice = computed(() => Number(selectedPlan.value?.price || 0));
  const selectedProductCode = computed(() => {
    const type = selectedMembership.value || selectedPlan.value?.type || '';
    return type ? `membership_${type}` : '';
  });

  const isLifetimeMember = computed(
    () => isActiveMember.value && membershipInfo.value?.type === 'lifetime'
  );
  const canPurchase = computed(() => !isLifetimeMember.value && !isAllFree.value);
  const ownerTip = computed(() => {
    if (isLifetimeMember.value) {
      return '您已开通永久会员，无需再次购买，可继续使用全部会员权益。';
    }
    if (isAllFree.value) {
      return '当前账号已开启全站免费 / 纯净模式，可直接使用全部功能，无需开通会员。';
    }
    return '';
  });

  const isCurrentPlan = (plan: MembershipPlan) => {
    return (
      isActiveMember.value &&
      String(membershipInfo.value?.type || '') === String(plan.type || '')
    );
  };
  const isExpiredPlan = (plan: MembershipPlan) => {
    return (
      !isActiveMember.value &&
      membershipStatus.value === 'expired' &&
      String(membershipInfo.value?.type || '') === String(plan.type || '')
    );
  };

  const chooseDefaultPlan = () => {
    if (!plans.value.length) return;
    const queryPlan = typeof route.query.plan === 'string' ? route.query.plan : '';
    let preferred = plans.value.find((plan) => plan.recommended)?.type || plans.value[0].type;
    if (queryPlan && plans.value.some((plan) => plan.type === queryPlan)) {
      preferred = queryPlan;
    } else if (
      isLifetimeMember.value &&
      plans.value.some((plan) => plan.type === 'lifetime')
    ) {
      preferred = 'lifetime';
    }
    if (
      !selectedMembership.value ||
      !plans.value.some((plan) => plan.type === selectedMembership.value)
    ) {
      selectedMembership.value = preferred;
    }
  };

  const loadPlans = async (force = false) => {
    await membershipStore.loadMembershipPlans(force);
    chooseDefaultPlan();
  };
  const retryLoadPlans = () => loadPlans(true);

  watch(
    () => plans.value.map((plan) => plan.type).join(','),
    () => chooseDefaultPlan()
  );
  watch(isLifetimeMember, (val) => {
    if (val && !route.query.plan && plans.value.some((plan) => plan.type === 'lifetime')) {
      selectedMembership.value = 'lifetime';
    }
  });

  const handleMembership = (plan: MembershipPlan) => {
    selectedMembership.value = plan.type;
    trackMembershipEvent('plan_select', {
      source: pageSource.value,
      plan: plan.type,
      price: plan.price
    });
  };

  const scrollToPlans = () => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('membership-plans');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ========== 升级报价 ==========
  const upgradeQuote = ref<any>(null);
  const upgradeQuoteLoading = ref(false);
  const upgradeQuoteError = ref(false);
  let upgradeQuoteSeq = 0;

  const payablePrice = computed(() => {
    const quote = upgradeQuote.value;
    if (quote && !quote.blocked && Number(quote.creditCents) > 0) {
      return Number(quote.payableCents || Math.round(selectedPrice.value * 100)) / 100;
    }
    return selectedPrice.value;
  });
  const upgradeCredit = computed(() => {
    const quote = upgradeQuote.value;
    if (!quote || quote.blocked) return 0;
    return Number(quote.creditCents || 0) / 100;
  });

  const loadUpgradeQuote = async () => {
    const seq = ++upgradeQuoteSeq;
    upgradeQuote.value = null;
    upgradeQuoteError.value = false;
    if (!token.value || !selectedProductCode.value) {
      upgradeQuoteLoading.value = false;
      return;
    }
    upgradeQuoteLoading.value = true;
    try {
      const res = normalizeApiResponse(
        await getMembershipUpgradeQuoteAsync(selectedProductCode.value)
      );
      if (seq !== upgradeQuoteSeq) return;
      if (res.status === 200 && res.data) {
        upgradeQuote.value = res.data;
      } else {
        upgradeQuoteError.value = true;
      }
    } catch (_) {
      if (seq === upgradeQuoteSeq) {
        upgradeQuote.value = null;
        upgradeQuoteError.value = true;
      }
    } finally {
      if (seq === upgradeQuoteSeq) upgradeQuoteLoading.value = false;
    }
  };
  watch([selectedProductCode, token], () => {
    loadUpgradeQuote();
  });

  const renewalHint = computed(() => {
    if (!isActiveMember.value || !selectedPlan.value) return '';
    if (selectedPlan.value.type === 'lifetime') return '';
    if (String(membershipInfo.value?.type || '') !== String(selectedPlan.value.type)) return '';
    const days = Number(selectedPlan.value.durationDays || 0);
    return days > 0
      ? `续费成功后，有效期将在原到期时间基础上自动顺延 ${days} 天`
      : '续费成功后，有效期将在原到期时间基础上自动顺延';
  });

  const paySubject = computed(
    () => `购买猫步简历会员-${selectedPlan.value?.label || '会员'}`
  );

  const payButtonDisabled = computed(() => {
    if (!canPurchase.value) return true;
    if (!selectedPlan.value) return true;
    if (upgradeQuoteLoading.value) return true;
    if (upgradeQuote.value?.blocked) return true;
    return false;
  });

  const payButtonText = computed(() => {
    if (!token.value) return '登录后开通会员';
    if (upgradeQuoteLoading.value) return '正在计算优惠...';
    if (upgradeQuote.value?.blocked) return '当前套餐不可购买';
    const amount = formatMoney(payablePrice.value);
    if (isActiveMember.value) {
      if (upgradeCredit.value > 0) return `立即升级 · ¥${amount}`;
      if (renewalHint.value) return `立即续费 · ¥${amount}`;
      return `立即购买 · ¥${amount}`;
    }
    if (membershipStatus.value === 'expired') return `立即续费 · ¥${amount}`;
    return `立即开通 · ¥${amount}`;
  });

  // ========== 支付 ==========
  const payType = ref<string>('zfb');
  const selectPayWay = (type: string) => {
    payType.value = type;
  };
  const dialogQrcodeVisible = ref<boolean>(false);
  const dialogWXQrcodeVisible = ref<boolean>(false);

  const getOrderQrcode = async () => {
    if (!token.value) {
      LoginDialog(true, '', () => {
        getOrderQrcode();
      });
      return;
    }
    if (isLifetimeMember.value) {
      ElMessage.info('您已开通永久会员，无需重复购买');
      return;
    }
    if (upgradeQuoteLoading.value) {
      ElMessage.info('正在计算会员升级优惠，请稍候再试');
      return;
    }
    if (upgradeQuote.value?.blocked) {
      ElMessage.warning(upgradeQuote.value.blockReason || '当前会员暂不可购买该套餐');
      return;
    }
    if (isAllFree.value) {
      ElMessage.info('当前账号已开启全站免费 / 纯净模式，无需开通会员');
      return;
    }
    const plan = selectedPlan.value;
    if (!plan) {
      ElMessage.warning('会员套餐加载中，请稍后重试');
      return;
    }
    trackMembershipEvent('pay_start', {
      source: pageSource.value,
      plan: plan.type,
      price: payablePrice.value,
      payType: payType.value
    });
    if (payType.value === 'zfb') {
      dialogQrcodeVisible.value = true;
    } else if (payType.value === 'wxpay') {
      dialogWXQrcodeVisible.value = true;
    }
  };

  const afterPaySuccess = async () => {
    await membershipStore.refreshMembershipState();
    await loadUpgradeQuote();
    showPaymentSuccess();
    trackMembershipEvent('pay_success', {
      source: pageSource.value,
      plan: selectedPlan.value?.type || selectedMembership.value,
      price: payablePrice.value
    });
    emit('paySuccess');
  };

  const handlePaySuccess = async () => {
    dialogQrcodeVisible.value = false;
    await afterPaySuccess();
  };
  const handleCancel = () => {
    dialogQrcodeVisible.value = false;
    emit('cancel');
  };
  const handleWXPaySuccess = async () => {
    dialogWXQRcodeVisible.value = false;
    await afterPaySuccess();
  };
  const handleWXCancel = () => {
    dialogWXQRcodeVisible.value = false;
    emit('cancel');
  };

  const goOrders = () => {
    router.push({ path: '/person/personIntegral', query: { tab: 'orderList' } });
  };

  const refreshState = async () => {
    await membershipStore.refreshMembershipState();
    await loadUpgradeQuote();
    ElMessage.success('会员状态已刷新');
  };

  // ========== 权益矩阵 & FAQ ==========
  const benefits = ref(
    MEMBERSHIP_BENEFITS.map((row) => ({ name: row.name }))
  );
  const memberships = ref(buildMembershipBenefitTable());
  const membershipFaqs = ref(MEMBERSHIP_FAQS);
  const loadEntitlementMatrix = async () => {
    try {
      const res = normalizeApiResponse(await getMembershipEntitlementMatrixAsync());
      if (res.status === 200 && res.data) {
        if (Array.isArray(res.data.benefits) && res.data.benefits.length) {
          memberships.value = res.data.benefits;
        }
        if (Array.isArray(res.data.benefitRows) && res.data.benefitRows.length) {
          benefits.value = res.data.benefitRows.map((row: any) => ({
            name: row.name
          }));
        }
        if (Array.isArray(res.data.faqs) && res.data.faqs.length) {
          membershipFaqs.value = res.data.faqs;
        }
      }
    } catch (_) {
      // 使用本地默认配置
    }
  };

  const formatMoney = (value: any) => {
    const num = Number(value || 0);
    if (!Number.isFinite(num)) return '0.00';
    return num.toFixed(2);
  };

  // 初始化
  if (token.value) {
    membershipStore.refreshMembershipState();
  }
  loadPlans();
  loadEntitlementMatrix();
  loadUpgradeQuote();
  trackMembershipEvent('view', {
    source: pageSource.value
  });

  onBeforeUnmount(() => {
    if (successTimer) clearTimeout(successTimer);
  });
</script>

<style lang="scss" scoped>
  .membership-page {
    width: 100%;
    min-height: 100vh;
    padding: 26px 0 40px;
    background:
      radial-gradient(circle at 8% 0%, rgba(45, 212, 191, 0.12), transparent 28%),
      radial-gradient(circle at 96% 4%, rgba(250, 204, 21, 0.14), transparent 24%),
      linear-gradient(180deg, #f3f7f6 0%, #f6f8fb 42%, #f7f9fc 100%);
    box-sizing: border-box;
  }

  .membership-container {
    width: 100%;
    max-width: 1180px;
    margin: 0 auto;
    padding: 0 18px;
    box-sizing: border-box;
  }

  .pay-success-banner {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 16px;
    padding: 14px 16px;
    border-radius: 16px;
    background: linear-gradient(120deg, #ecfdf5 0%, #f0fdfa 100%);
    border: 1px solid #a7f3d0;
    box-shadow: 0 10px 24px rgba(16, 185, 129, 0.08);

    .success-icon {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: #d1fae5;
      color: #059669;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .success-copy {
      flex: 1;
      min-width: 0;
      strong {
        display: block;
        font-size: 14px;
        color: #065f46;
      }
      p {
        margin: 3px 0 0;
        font-size: 12.5px;
        color: #047857;
        line-height: 1.5;
      }
    }

    .banner-close {
      border: none;
      background: transparent;
      color: #059669;
      width: 30px;
      height: 30px;
      border-radius: 9px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      &:hover {
        background: #d1fae5;
      }
    }
  }

  .banner-fade-enter-active,
  .banner-fade-leave-active {
    transition: all 0.25s ease;
  }
  .banner-fade-enter-from,
  .banner-fade-leave-to {
    opacity: 0;
    transform: translateY(-8px);
  }

  .membership-section {
    margin-top: 34px;
  }

  .section-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 18px;

    &.compact {
      margin-bottom: 14px;
    }

    .section-eyebrow {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.6px;
      color: #0f9f7f;
      margin-bottom: 6px;
    }

    h2 {
      margin: 0;
      font-size: 24px;
      line-height: 1.3;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: 0.2px;
    }

    p {
      margin: 8px 0 0;
      max-width: 720px;
      font-size: 13px;
      line-height: 1.75;
      color: #64748b;
    }

    .heading-current {
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 3px;
      padding: 9px 14px;
      border-radius: 13px;
      background: #fff;
      border: 1px solid #e2e8f0;
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.04);
      span {
        font-size: 11px;
        color: #94a3b8;
      }
      strong {
        font-size: 14px;
        color: #0f766e;
      }
    }
  }

  .plans-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }

  .plans-skeleton {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;

    .plan-skeleton-card {
      background: #fff;
      border: 1px solid #e8edf4;
      border-radius: 18px;
      padding: 20px 18px;
    }
  }

  .plans-state-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 40px 20px;
    background: #fff;
    border-radius: 18px;
    border: 1px solid #e8edf4;
    color: #64748b;
    font-size: 13px;

    strong {
      font-size: 15px;
      color: #1e293b;
    }
    p {
      margin: 0 0 6px;
    }
  }

  .plans-footnote {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 24px;
    margin-top: 14px;
    font-size: 12px;
    color: #64748b;

    span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      .el-icon {
        color: #0f9f7f;
      }
    }
  }

  /* 结算卡片 */
  .checkout-card {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 360px;
    border-radius: 22px;
    background: #fff;
    border: 1px solid #e6edf4;
    box-shadow: 0 16px 40px rgba(15, 23, 42, 0.07);
    overflow: hidden;
  }

  .checkout-main {
    padding: 24px 26px 26px;
    min-width: 0;
  }

  .checkout-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;

    .section-eyebrow {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1.5px;
      color: #0f9f7f;
      margin-bottom: 4px;
    }

    h3 {
      margin: 0;
      font-size: 20px;
      color: #0f172a;
      font-weight: 700;
    }
  }

  .checkout-plan-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 999px;
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    font-size: 12px;
    font-weight: 600;
    color: #0f766e;
    white-space: nowrap;

    em {
      font-style: normal;
      font-size: 10.5px;
      padding: 1px 6px;
      border-radius: 999px;
      background: #0f9f7f;
      color: #fff;
    }
  }

  .checkout-empty {
    padding: 28px 16px;
    text-align: center;
    font-size: 13px;
    color: #94a3b8;
    background: #f8fafc;
    border-radius: 12px;
  }

  .order-lines {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px 16px;
    border-radius: 14px;
    background: #f8fafc;
    border: 1px solid #edf2f7;

    .order-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-size: 13.5px;

      .line-label {
        color: #475569;
        display: inline-flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;

        em {
          font-style: normal;
          font-size: 11.5px;
          color: #94a3b8;
        }
      }

      .line-value {
        font-weight: 600;
        color: #1e293b;
        white-space: nowrap;
      }

      &.is-credit {
        .line-label,
        .line-value {
          color: #d97706;
        }
      }
    }

    .order-tip {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      padding: 8px 10px;
      border-radius: 10px;
      font-size: 12px;
      line-height: 1.6;

      .el-icon {
        margin-top: 2px;
        flex-shrink: 0;
      }

      &.is-renewal {
        background: #eff6ff;
        color: #1d4ed8;
        border: 1px solid #bfdbfe;
      }
      &.is-loading {
        background: #f0fdfa;
        color: #0f766e;
        border: 1px solid #99f6e4;
      }
      &.is-warning {
        background: #fff7ed;
        color: #c2410c;
        border: 1px solid #fed7aa;
      }
      &.is-muted {
        background: #f1f5f9;
        color: #64748b;
        border: 1px solid #e2e8f0;
      }
    }
  }

  .order-total {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 14px;
    margin-top: 14px;
    padding: 0 4px 14px;
    border-bottom: 1px dashed #e2e8f0;

    .total-label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      span {
        font-size: 13.5px;
        color: #475569;
        font-weight: 600;
      }
      em {
        font-style: normal;
        font-size: 11.5px;
        color: #d97706;
      }
    }

    .total-price {
      display: flex;
      align-items: baseline;
      color: #e11d48;
      .currency {
        font-size: 18px;
        font-weight: 700;
      }
      strong {
        font-size: 38px;
        line-height: 1;
        font-weight: 800;
        letter-spacing: -0.5px;
      }
    }
  }

  .pay-methods {
    margin-top: 16px;

    .pay-methods-title {
      font-size: 13px;
      font-weight: 600;
      color: #334155;
      margin-bottom: 8px;
    }

    .pay-methods-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
  }

  .pay-method-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1.5px solid #e2e8f0;
    background: #fff;
    cursor: pointer;
    transition: all 0.18s ease;
    font-family: inherit;

    img {
      height: 26px;
      width: auto;
      object-fit: contain;
      flex-shrink: 0;
    }

    .method-name {
      font-size: 13px;
      color: #334155;
      font-weight: 500;
      flex: 1;
      text-align: left;
    }

    .method-radio {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 2px solid #cbd5e1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: all 0.18s ease;

      i {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: transparent;
      }
    }

    &:hover {
      border-color: #99f6e4;
    }

    &.active {
      border-color: #0f9f7f;
      background: #f0fdfa;
      box-shadow: 0 0 0 3px rgba(15, 159, 127, 0.1);

      .method-name {
        color: #0f766e;
        font-weight: 600;
      }

      .method-radio {
        border-color: #0f9f7f;
        i {
          background: #0f9f7f;
        }
      }
    }
  }

  .pay-action {
    margin-top: 18px;
  }

  .pay-submit-btn {
    width: 100%;
    height: 46px;
    border-radius: 14px;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.2px;
    border: none;
    background: linear-gradient(120deg, #0f9f7f 0%, #0d9488 55%, #0e7490 100%);
    box-shadow: 0 10px 22px rgba(13, 148, 136, 0.24);

    &:hover:not(.is-disabled) {
      filter: brightness(1.05);
    }
    &.is-disabled {
      background: #cbd5e1;
      box-shadow: none;
      color: #fff;
    }
  }

  .pay-safe-tip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    margin-top: 10px;
    font-size: 11.5px;
    color: #94a3b8;
  }

  .owner-tip-card {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 18px;
    padding: 13px 14px;
    border-radius: 13px;
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #166534;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.6;
  }

  .checkout-side {
    padding: 24px 24px 22px;
    background:
      radial-gradient(circle at 100% 0%, rgba(15, 159, 127, 0.16), transparent 38%),
      linear-gradient(160deg, #0f2e2a 0%, #13453c 100%);
    color: #e6fffa;
    display: flex;
    flex-direction: column;

    .side-title {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 15px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 12px;
    }

    .side-list {
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;

      li {
        font-size: 12.5px;
        line-height: 1.7;
        color: rgba(236, 253, 245, 0.82);

        strong {
          display: block;
          color: #fff;
          font-size: 13px;
          margin-bottom: 2px;
        }
        p {
          margin: 0;
          color: rgba(236, 253, 245, 0.72);
        }
      }
    }

    .side-actions {
      margin-top: auto;
      padding-top: 18px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;

      :deep(.el-button) {
        margin-left: 0;
        background: rgba(255, 255, 255, 0.1);
        border-color: rgba(255, 255, 255, 0.22);
        color: #ecfdf5;
        &:hover {
          background: rgba(255, 255, 255, 0.18);
          border-color: rgba(255, 255, 255, 0.4);
          color: #fff;
        }
      }
    }
  }

  /* 支持区 */
  .support-section {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 400px;
    gap: 20px;
    align-items: start;
    margin-bottom: 10px;
  }

  .support-card {
    padding: 20px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e6edf4;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
  }

  .support-card-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;

    .support-icon {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      background: linear-gradient(135deg, #ccfbf1 0%, #fef3c7 100%);
      color: #0f766e;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    h3 {
      margin: 0;
      font-size: 16px;
      color: #0f172a;
      font-weight: 700;
    }
    p {
      margin: 3px 0 0;
      font-size: 12px;
      color: #64748b;
    }
  }

  .quick-links {
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .quick-link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid #edf2f7;
    background: #fbfcfe;
    text-decoration: none;
    transition: all 0.18s ease;

    .quick-link-icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: #ecfdf5;
      color: #0f9f7f;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .quick-link-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
      strong {
        font-size: 13px;
        color: #1e293b;
        font-weight: 600;
      }
      em {
        font-style: normal;
        font-size: 11.5px;
        color: #94a3b8;
      }
    }

    .quick-link-arrow {
      color: #cbd5e1;
      flex-shrink: 0;
      transition: all 0.18s ease;
    }

    &:hover {
      border-color: #99f6e4;
      background: #f0fdfa;
      transform: translateX(2px);
      .quick-link-arrow {
        color: #0f9f7f;
      }
    }
  }

  .support-note {
    margin-top: 14px;
    padding: 10px 12px;
    border-radius: 11px;
    background: #fffbeb;
    border: 1px solid #fde68a;
    font-size: 12px;
    line-height: 1.65;
    color: #92400e;
  }

  @media (max-width: 1024px) {
    .membership-page {
      padding-top: 18px;
    }
    .checkout-card {
      grid-template-columns: 1fr;
    }
    .checkout-side {
      order: 2;
    }
    .support-section {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 860px) {
    .plans-grid,
    .plans-skeleton {
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .section-heading {
      align-items: flex-start;
      flex-direction: column;
      gap: 10px;
      h2 {
        font-size: 21px;
      }
      .heading-current {
        align-items: flex-start;
        flex-direction: row;
        gap: 6px;
      }
    }
  }

  @media (max-width: 640px) {
    .membership-page {
      padding: 12px 0 28px;
    }
    .membership-container {
      padding: 0 12px;
    }
    .membership-section {
      margin-top: 24px;
    }
    .checkout-main {
      padding: 18px 14px 18px;
    }
    .checkout-side {
      padding: 18px 16px;
    }
    .order-total .total-price strong {
      font-size: 32px;
    }
    .pay-method-btn {
      padding: 9px 10px;
      img {
        height: 22px;
      }
      .method-name {
        font-size: 12px;
      }
    }
    .support-card {
      padding: 16px;
    }
  }
</style>
