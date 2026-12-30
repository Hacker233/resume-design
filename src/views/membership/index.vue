<template>
  <div class="membership-box">
    <!-- 背景图 -->
    <div class="bg-box">
      <img src="@/assets/images/membership/member-bgc.png" />
    </div>
    <!-- 内容区 -->
    <div class="membership-content-box">
      <!-- 头部区域 -->
      <div class="head">
        <div class="left">
          <el-avatar
            v-if="appStore.useUserInfoStore.userInfo?.photos?.profilePic?.url"
            :size="43"
            :src="appStore.useUserInfoStore.userInfo?.photos?.profilePic?.url"
          />
          <div class="membership-time">
            <div class="user-info-box">
              <h1>{{ appStore.useUserInfoStore.userInfo?.name || '未登录用户' }}</h1>
              <div
                v-if="!isActiveMember && membershipStatus !== 'expired'"
                class="not-membership-img"
              ></div>
              <div v-else-if="isActiveMember" class="content-box">
                <span>{{ membershipStatusText }}</span>
              </div>
              <div v-else class="content-box expiredDays">
                <span>{{ membershipStatusText }}</span>
              </div>
            </div>
            <p>
              {{ headerDesc }}
              <a
                v-if="membershipStatus === 'none'"
                href="/aiDiagnosticCV"
                class="head-try-link"
              >
                先免费体验 AI 诊断 →
              </a>
            </p>
          </div>
        </div>
        <div class="right"></div>
      </div>

      <el-alert
        v-if="paymentSuccessVisible"
        class="member-pay-success"
        type="success"
        show-icon
        title="支付成功，会员权益已生效"
        :description="paySuccessDesc"
        @close="paymentSuccessVisible = false"
      />

      <!-- 会员充值区域 -->
      <div class="pay-content-box" :class="{ 'is-owner': !canPurchase }">
        <div v-if="isLoadingPlans && !plans.length" class="member-plans-state">
          <el-skeleton :rows="3" animated />
        </div>
        <div v-else-if="plansError && !plans.length" class="member-plans-state">
          <p>{{ plansError }}</p>
          <el-button type="primary" plain size="small" @click="retryLoadPlans">
            重新加载套餐
          </el-button>
        </div>
        <div v-else class="member-goods-container">
          <div
            v-for="plan in plans"
            :key="plan.type"
            :class="[
              'member-goods-item',
              ['monthly', 'yearly', 'lifetime'].indexOf(plan.type) > -1 ? plan.type : 'monthly',
              { active: selectedMembership === plan.type, recommended: plan.recommended }
            ]"
            @click="handleMembership(plan)"
          >
            <div v-if="plan.badge" class="plan-badge">{{ plan.badge }}</div>
            <template v-if="['monthly', 'yearly', 'lifetime'].indexOf(plan.type) > -1">
              <img
                v-show="selectedMembership === plan.type"
                :src="getAssetsImagesFile(`membership/${plan.type}.gif`)"
                alt="会员预览"
              />
            </template>
            <template v-else>
              <div>
                <img
                  v-show="selectedMembership === plan.type"
                  :src="getAssetsImagesFile('membership/monthly.gif')"
                  alt="会员预览"
                />
              </div>
            </template>
            <div class="info-container">
              <div :class="['goods-name', `name-${plan.type}`]">{{ plan.label }}</div>
              <div :class="['goods-price', `name-${plan.type}`]">
                <span class="rmb-icon"> ¥ </span>
                <span class="price-num">{{ plan.price }}</span>
              </div>
              <div :class="['price-desc', `desc-${plan.type}`]">
                <template v-if="plan.originalPrice > plan.price">
                  原价<span class="price-line">{{ plan.originalPrice }}￥</span>
                  <span v-if="plan.discountLabel" class="plan-discount">{{ plan.discountLabel }}</span>
                </template>
                <span v-else>{{ plan.description }}</span>
              </div>
              <div class="plan-perday">{{ formatPlanPerDay(plan) }}</div>
            </div>
          </div>
        </div>
        <div class="join-membership-info-desc">
          立即生效 · 续费天数自动累加
        </div>
        <div class="buy-know">
          <div class="buy-know-title"> 购买须知： </div>
          <div class="buy-know-item">
            1. 会员有效期：以套餐标注的天数为准，在会员有效期内续费时，新增有效期会在原到期时间基础上顺延累加。
          </div>
          <div class="buy-know-item">
            2. 会员权益：购买后立即生效，具体权益以页面下方权益对照表为准；会员不会自动续费。
          </div>
          <div class="buy-know-item">
            3. 支付成功后如会员状态未及时更新，可点击「刷新会员状态」或到「个人中心 → 我的资产 → 订单信息」查看订单。
          </div>
        </div>
        <div v-if="!canPurchase" class="member-owner-tip">
          {{ ownerTip }}
        </div>
        <div v-else class="bottom-pay-wrapper">
          <div class="pay-info">
            应付金额
            <span data-v-0be21c4c="" class="rmb-icon">¥ </span>
            <span data-v-0be21c4c="" class="pay-info-num">{{ payablePrice }}</span>
            <span v-if="upgradeCredit > 0" style="font-size: 12px; color: #ea580c; margin-left: 8px; font-weight: 600">
              已抵扣 ¥{{ upgradeCredit }}（{{ upgradeQuote?.fromLabel || '当前会员' }}升级）
            </span>
            <span v-else-if="upgradeQuote?.blocked" style="font-size: 12px; color: #dc2626; margin-left: 8px">
              {{ upgradeQuote.blockReason }}
            </span>
          </div>
          <!-- 充值方式 -->
          <div class="pay-way">
            <h3>支付方式</h3>
            <div class="pay-way-box">
              <div
                :class="['pay-way-zfb', { 'pay-active': payType === 'zfb' }]"
                @click="selectPayWay('zfb')"
              >
                <img src="@/assets/images/pay/zfb1.png" alt="支付宝" />
              </div>
              <div
                :class="['pay-way-wx', { 'pay-active': payType === 'wxpay' }]"
                @click="selectPayWay('wxpay')"
              >
                <img src="@/assets/images/pay/wxpay.png" alt="微信支付" />
              </div>
            </div>
          </div>
          <div class="pay-btn" @click="getOrderQrcode">
            <div class="pay-btn-text">{{ payButtonText }}</div>
            <div class="pay-btn-light">
              <img src="@/assets/images/membership/line.png" alt="购买按钮" />
            </div>
          </div>
        </div>
      </div>
      <!-- 权益对比 -->
      <div class="member-benefit">
        <div class="title">
          <span class="title-text">权益对比</span>
          <div class="title-decoration"></div>
        </div>
        <div class="benefit-table">
          <!-- 表头 -->
          <div class="table-header">
            <div class="header-cell feature-header">功能权益</div>
            <div 
              v-for="(membership, index) in memberships" 
              :key="index"
              class="header-cell membership-header"
              :class="membership.class"
            >
              <div class="membership-name">
                {{ membership.label }}
                <span v-if="index > 0" class="info-icon" @mouseenter="showTooltip(index)" @mouseleave="hideTooltip">
                  <el-icon :size="14"><QuestionFilled /></el-icon>
                </span>
              </div>
              <div class="membership-desc">{{ membership.description }}</div>
            </div>
          </div>
          
          <!-- Tooltip -->
          <div 
            v-if="tooltipVisible"
            class="tooltip"
            :style="{ top: tooltipPosition.top + 'px', left: tooltipPosition.left + 'px' }"
          >
            <div class="tooltip-content">会员可无限制使用免费AI模型</div>
            <div class="tooltip-arrow"></div>
          </div>
          
          <!-- 表格内容 -->
          <div class="table-body">
            <div 
              v-for="(benefit, rowIndex) in benefits" 
              :key="rowIndex"
              class="table-row"
              :class="{ 'odd-row': rowIndex % 2 === 0 }"
            >
              <div class="cell feature-cell">{{ benefit.name }}</div>
              <div 
                v-for="(membership, colIndex) in memberships" 
                :key="colIndex"
                class="cell benefit-cell"
              >
                <el-icon v-if="membership.benefits[rowIndex].isCheck" :size="20" color="#52c41a">
                  <CircleCheckFilled />
                </el-icon>
                <div v-else-if="membership.benefits[rowIndex].isCoin" class="coin-content">
                  <img width="18" :src="jianBImage" alt="简币"/>
                  <span class="coin-text">需消耗</span>
                </div>
                <span v-else v-dompurify-html="membership.benefits[rowIndex].content"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 会员帮助与订单 -->
      <div class="member-help-section">
        <div class="help-card">
          <h3>会员服务</h3>
          <p>
            查看订单记录、刷新会员状态，或前往个人中心管理你的简币与会员权益。
          </p>
          <div class="help-actions">
            <el-button @click="goOrders">查看我的订单</el-button>
            <el-button :loading="refreshingMembership" @click="refreshState">
              刷新会员状态
            </el-button>
            <el-button v-if="!isActiveMember && !isAllFree" type="primary" plain @click="openRenewPaywall">
              {{ membershipStatus === 'expired' ? '立即续费' : '快捷开通会员' }}
            </el-button>
          </div>
          <div class="benefit-links">
            <span class="benefit-links-label">权益快捷入口</span>
            <router-link to="/aiDiagnosticCV">AI 简历诊断</router-link>
            <router-link to="/resume">选择模板制作简历</router-link>
            <router-link to="/person/aiOptimizeLogs">AI 诊断记录</router-link>
            <router-link to="/person/exportRecords">导出记录</router-link>
          </div>
        </div>
        <div class="help-card faq-card">
          <h3>常见问题</h3>
          <details
            v-for="(item, index) in membershipFaqs"
            :key="index"
            :open="index === 0"
          >
            <summary>{{ item.q }}</summary>
            <p>{{ item.a }}</p>
          </details>
        </div>
      </div>
    </div>

    <!-- 充值弹窗 -->
    <buy-qr-code-dialog
      :model-value="dialogQrcodeVisible"
      :product-code="selectedProductCode"
      :total-amount="payablePrice"
      :subject="paySubject"
      @pay-success="handlePaySuccess"
      @cancel="handleCancel"
    ></buy-qr-code-dialog>

    <!-- 微信充值二维码弹窗 -->
    <w-x-buy-qr-code-dialog
      :model-value="dialogWXQrcodeVisible"
      :product-code="selectedProductCode"
      :total-amount="payablePrice"
      pay-type="wxpay"
      :subject="paySubject"
      @pay-success="handleWXPaySuccess"
      @cancel="handleWXCancel"
    ></w-x-buy-qr-code-dialog>

    <!-- 客服组件 -->
    <customer-service></customer-service>
  </div>

  <footer-com />
</template>
<script setup lang="ts">
  import jianBImage from '@/assets/images/jianB.png';
  import { computed, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { storeToRefs } from 'pinia';
  import appStore from '@/store';
  import { getAssetsImagesFile } from '@/utils/common';
  import BuyQrCodeDialog from '@/components/BuyQrcodeDialog/index.vue';
  import WXBuyQrCodeDialog from '@/components/WXBuyQrcodeDialog/index.vue';
  import LoginDialog from '@/components/LoginDialog/LoginDialog';
  import { QuestionFilled, CircleCheckFilled } from '@element-plus/icons-vue';
  import {
    MEMBERSHIP_BENEFITS,
    MEMBERSHIP_FAQS,
    PAYWALL_PRESETS,
    buildMembershipBenefitTable,
    formatMembershipDate,
    formatPlanPerDay,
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
  const { isActiveMember, isAllFree, membershipStatus, membershipStatusText, openPaywall } =
    useMembershipAccess();

  // 支付方式
  const payType = ref<string>('zfb');
  const selectPayWay = (type: string) => {
    payType.value = type;
  };

  // 支付成功后的页面内提示（不再强制刷新页面）
  const paymentSuccessVisible = ref(false);

  const headerDesc = computed(() => {
    if (isAllFree.value) return '当前账号已开启全站免费 / 纯净模式，可直接使用全部功能';
    if (isActiveMember.value) {
      if (membershipInfo.value?.type === 'lifetime') return '永久会员权益生效中，感谢支持猫步简历';
      const date = formatMembershipDate(membershipInfo.value?.expiresAt);
      return date
        ? `会员有效期至 ${date}，续费天数会自动累加`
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

  // 选择套餐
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
  const upgradeQuote = ref<any>(null);
  const upgradeQuoteLoading = ref(false);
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
  let upgradeQuoteSeq = 0;
  const loadUpgradeQuote = async () => {
    const seq = ++upgradeQuoteSeq;
    upgradeQuote.value = null;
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
      upgradeQuote.value =
        res.status === 200 && res.data ? res.data : null;
    } catch (_) {
      if (seq === upgradeQuoteSeq) upgradeQuote.value = null;
    } finally {
      if (seq === upgradeQuoteSeq) upgradeQuoteLoading.value = false;
    }
  };
  watch([selectedProductCode, token], () => {
    loadUpgradeQuote();
  });
  const paySubject = computed(
    () => `购买猫步简历会员-${selectedPlan.value?.label || '会员'}`
  );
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

  const payButtonText = computed(() => {
    if (isLifetimeMember.value) return '已开通永久会员';
    if (isAllFree.value) return '当前账号免费使用';
    if (isActiveMember.value || membershipStatus.value === 'expired') return '立即续费';
    return '立即购买';
  });

  const handleMembership = (plan: MembershipPlan) => {
    selectedMembership.value = plan.type;
    trackMembershipEvent('plan_select', {
      source: String(route.query.from || 'membership_page'),
      plan: plan.type,
      price: plan.price
    });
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
    if (!selectedMembership.value || !plans.value.some((plan) => plan.type === selectedMembership.value)) {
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
    // 会员状态异步刷新为永久会员后，同步选中永久套餐
    if (val && !route.query.plan && plans.value.some((plan) => plan.type === 'lifetime')) {
      selectedMembership.value = 'lifetime';
    }
  });

  // 初始化会员状态与套餐配置
  if (token.value) {
    membershipStore.refreshMembershipState();
  }
  loadPlans();
  trackMembershipEvent('view', {
    source: String(route.query.from || 'membership_page')
  });

  // Tooltip 相关
  const tooltipVisible = ref<boolean>(false);
  const tooltipPosition = ref<{ top: number; left: number }>({ top: 0, left: 0 });
  let hideTooltipTimer: ReturnType<typeof setTimeout> | null = null;

  const showTooltip = (index: number) => {
    if (hideTooltipTimer) {
      clearTimeout(hideTooltipTimer);
      hideTooltipTimer = null;
    }
    const headerCells = document.querySelectorAll('.membership-header');
    if (headerCells[index]) {
      const tableRect = document.querySelector('.benefit-table')?.getBoundingClientRect();
      if (tableRect) {
        const cellWidth = (tableRect.width - 200) / 4;
        tooltipPosition.value = {
          top: 108,
          left: 200 + index * cellWidth + cellWidth / 2 - 80
        };
        tooltipVisible.value = true;
      }
    }
  };

  const hideTooltip = () => {
    hideTooltipTimer = setTimeout(() => {
      tooltipVisible.value = false;
    }, 100);
  };

  // 点击充值按钮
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
      source: String(route.query.from || 'membership_page'),
      plan: plan.type,
      price: plan.price,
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
    paymentSuccessVisible.value = true;
    trackMembershipEvent('pay_success', {
      source: String(route.query.from || 'membership_page'),
      plan: selectedPlan.value?.type || selectedMembership.value,
      price: payablePrice.value
    });
    emit('paySuccess');
  };

  // 支付成功
  const handlePaySuccess = async () => {
    dialogQrcodeVisible.value = false;
    await afterPaySuccess();
  };

  // 取消订单
  const handleCancel = () => {
    dialogQrcodeVisible.value = false;
    emit('cancel');
  };

  // 微信支付成功
  const handleWXPaySuccess = async () => {
    dialogWXQrcodeVisible.value = false;
    await afterPaySuccess();
  };

  // 微信取消订单
  const handleWXCancel = () => {
    dialogWXQrcodeVisible.value = false;
    emit('cancel');
  };

  const goOrders = () => {
    router.push({ path: '/person/personIntegral', query: { tab: 'orderList' } });
  };

  const refreshState = async () => {
    await membershipStore.refreshMembershipState();
    ElMessage.success('会员状态已刷新');
  };

  const openRenewPaywall = () => {
    const preset =
      membershipStatus.value === 'expired'
        ? PAYWALL_PRESETS.expiryNotice
        : PAYWALL_PRESETS.general;
    openPaywall({
      source: String(route.query.from || 'membership_page'),
      preferredPlan: selectedMembership.value || 'yearly',
      title: preset.title,
      description: preset.description,
      benefits: preset.benefits
    });
  };

  // 权益对比与套餐展示数据来自 config/membership.ts

  const benefits = ref(
    MEMBERSHIP_BENEFITS.map((row) => ({ name: row.name, special: false }))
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
            name: row.name,
            special: false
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
  loadEntitlementMatrix();
</script>
<style lang="scss" scoped>
  .membership-box {
    width: 100%;
    position: relative;
    display: flex;
    justify-content: center;
    .bg-box {
      width: 100%;
      height: 403px;
      position: absolute;
      top: 0;
      z-index: 0;
      img {
        width: 100%;
        height: 100%;
        display: block;
      }
    }
    .membership-content-box {
      width: 1024px;
      position: relative;
      z-index: 1;
      .head {
        width: 1010px;
        height: 50px;
        font-family: PingFang SC;
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 30px 0px 18px;
        .left {
          display: flex;
          align-items: center;
          .membership-time {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            margin-left: 8px;
            .user-info-box {
              display: flex;
              align-items: center;
              margin-bottom: 2px;
              h1 {
                display: flex;
                align-items: center;
                font-size: 18px;
                font-weight: 500;
                color: #fff;
                margin-right: 8px;
              }
              .content-box {
                padding: 2px 10px;
                background-color: #83ffd1;
                border-radius: 15px;
                font-size: 13px;
              }
              .not-membership-img {
                width: 65px;
                height: 20px;
                position: relative;
                background-size: contain !important;
                cursor: pointer;
                background: url(@/assets/images/membership/not-membership.png) 100% / cover
                  no-repeat;
                &::before {
                  content: '';
                  position: absolute;
                  left: 6px;
                  top: 1px;
                  width: 59px;
                  height: 16px;
                  border-radius: 17px;
                  background: linear-gradient(
                    135deg,
                    hsla(0, 0%, 100%, 0) 30%,
                    hsla(0, 0%, 100%, 0.8) 50%,
                    hsla(0, 0%, 100%, 0) 70%
                  );
                  background-size: 100px 100%;
                  background-repeat: no-repeat;
                  background-position: -100px top;
                  animation: titleAnim 6.5s ease-in-out infinite;
                }
              }
              @keyframes titleAnim {
                0% {
                  background-position: -100px top;
                }

                30%,
                100% {
                  background-position: 240px top;
                }
              }
            }
            p {
              font-size: 13px;
              margin-top: 2px;
              font-weight: 400;
              color: hsla(0, 0%, 100%, 0.4);
            }
          }
        }
      }
      .pay-content-box {
        width: 100%;
        min-height: 600px;
        height: auto;
        background-color: #fffaf0;
        border-radius: 20px;
        padding: 30px 20px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        .member-goods-container {
          display: grid;
          grid-template-columns: repeat(4, 235px); /* 每行4列，每列235px */
          grid-column-gap: 15px; /* 行间距和列间距均为20px */
          box-sizing: border-box;
          .member-goods-item {
            border: 1.5px solid transparent;
            width: 235px;
            height: 150px;
            padding: 26px 0 0 25px;
            border-radius: 12px;
            background-repeat: no-repeat;
            background-size: cover;
            position: relative;
            cursor: pointer;
            transition: all 0.3s;
            flex-shrink: 0;
            img {
              width: 94px;
              height: 94px;
              position: absolute;
              right: 16px;
              top: 14px;
              z-index: 1;
            }
            .info-container {
              box-sizing: border-box;
              .goods-name {
                font-size: 20px;
                font-weight: 600;
                line-height: 28px;
              }
              .goods-price {
                margin: 0;
                padding: 0;
                border: 0;
                font-size: 100%;
                font-weight: 400;
                vertical-align: baseline;
                .rmb-icon {
                  font-size: 20px;
                  font-weight: 600;
                  line-height: 28px;
                }
                .price-num {
                  font-size: 40px;
                  font-weight: 600;
                  line-height: 56px;
                }
              }
              .price-desc {
                font-size: 14px;
                letter-spacing: 1px;
                font-weight: 400;
                .price-line {
                  text-decoration: line-through;
                }
              }
              .name-monthly {
                background: linear-gradient(70.95deg, #3974af 29.76%, #2d537a 71.28%);
                background-clip: text;
                -webkit-text-fill-color: transparent;
              }
              .name-yearly {
                background: linear-gradient(83.16deg, #af764c 19.01%, #774d26 88.14%);
                background-clip: text;
                -webkit-text-fill-color: transparent;
              }
              .name-lifetime {
                background: linear-gradient(83.16deg, #4c50af 19.01%, #3b2677 88.14%);
                background-clip: text;
                -webkit-text-fill-color: transparent;
              }
              .desc-monthly {
                color: #6face1;
              }
              .desc-yearly {
                color: #c99b68;
              }
              .desc-lifetime {
                color: #746dbb;
              }
            }
          }
          .active {
            border: 1.5px solid #2d537a;
          }
          .monthly {
            background-image: url(@/assets/images/membership/membership-monthly.png);
          }
          .yearly {
            background-image: url(@/assets/images/membership/membership-yearly.png);
          }
          .lifetime {
            background-image: url(@/assets/images/membership/membership-lifetime.png);
          }
        }
        .join-membership-info-desc {
          font-size: 13px;
          font-weight: 400;
          color: #5286bc;
          padding: 15px 0;
          height: 44px;
          color: #5856c4;
        }
        .buy-know {
          font-size: 13px;
          margin-top: 15px;
          line-height: 23px;
          .buy-know-title {
            font-weight: 500;
          }
          .buy-know-item {
            color: #666;
            font-weight: 400;
          }
        }
        .bottom-pay-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          .pay-info {
            font-size: 15px;
            font-weight: 500;
            color: #333;
            text-align: center;
            height: 70px;
            margin-top: 20px;
            .rmb-icon {
              font-size: 25px;
              font-weight: 600;
              color: #fa5c2d;
            }
            .pay-info-num {
              font-size: 50px;
              font-weight: 600;
              color: #fa5c2d;
            }
          }
          .pay-way {
            height: 100px;
            width: 100%;
            display: flex;
            align-items: center;
            border-bottom: 1px solid #eee;
            h3 {
              font-size: 18px;
              margin-right: 30px;
            }
            .pay-way-box {
              display: flex;
              align-items: center;
              .pay-way-zfb {
                width: 116px;
                height: 40px;
                margin-right: 20px;
                border: 2px solid transparent;
                border-radius: 5px;
                padding: 3px 2px;
                cursor: pointer;
                user-select: none;
                transition: all 0.3s;
                img {
                  width: 100%;
                  height: 100%;
                }
              }
              .pay-way-wx {
                width: 116px;
                height: 40px;
                border: 2px solid transparent;
                border-radius: 5px;
                padding: 1px;
                cursor: pointer;
                user-select: none;
                transition: all 0.3s;
                padding: 4px;
                img {
                  width: 100%;
                  height: 100%;
                }
              }
              .pay-active {
                border-color: #00c091;
              }
            }
          }
          .pay-btn {
            position: relative;
            width: 220px;
            line-height: 40px;
            text-align: center;
            background: linear-gradient(90.64deg, #f5e4cb 1.32%, #e7b77a 108.92%);
            font-weight: 500;
            font-size: 17px;
            border-radius: 34px;
            margin: 0 auto;
            margin-top: 30px;
            cursor: pointer;
            .pay-btn-text {
              background: linear-gradient(218.83deg, #622900 22.3%, #9e6237 84.49%);
              background-clip: text;
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            }
            .pay-btn-light {
              position: absolute;
              top: 0;
              animation: lightMove 4s linear infinite;
              img {
                width: 63px;
                height: 40px;
                display: block;
              }
            }
            @keyframes lightMove {
              0% {
                visibility: visible;
                left: -4px;
              }

              20% {
                left: 78%;
              }
              21% {
                left: 78%;
                visibility: hidden;
              }
              100% {
                left: 100%;
                visibility: hidden;
              }
            }
          }
        }
      }
      .member-benefit {
        min-height: 500px;
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 60px;
        margin-top: 50px;
        padding: 0 20px;
        
        .title {
          font-size: 32px;
          font-weight: 600;
          line-height: 40px;
          letter-spacing: 0;
          color: #000;
          margin-bottom: 50px;
          position: relative;
          display: flex;
          align-items: center;
          gap: 20px;
          
          .title-text {
            background: linear-gradient(135deg, #2f80ed 0%, #56ccf2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            font-weight: 700;
          }
          
          .title-decoration {
            width: 80px;
            height: 4px;
            background: linear-gradient(90deg, #2f80ed 0%, #56ccf2 100%);
            border-radius: 2px;
            position: relative;
            
            &::after {
              content: '';
              position: absolute;
              right: 0;
              top: 50%;
              transform: translateY(-50%);
              width: 10px;
              height: 10px;
              background: #2f80ed;
              border-radius: 50%;
              box-shadow: 0 0 15px rgba(47, 128, 237, 0.8);
            }
          }
        }
        
        .benefit-table {
          width: 100%;
          max-width: 1200px;
          background: linear-gradient(135deg, #ffffff 0%, #f8fbff 100%);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 10px 40px rgba(47, 128, 237, 0.12);
          border: 1px solid rgba(47, 128, 237, 0.15);
          position: relative;
          
          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            border-radius: 20px;
            padding: 2px;
            background: linear-gradient(135deg, 
              rgba(86, 204, 242, 0.4) 0%, 
              rgba(47, 128, 237, 0.4) 100%);
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            pointer-events: none;
          }
          
          .table-header {
            display: grid;
            grid-template-columns: 200px repeat(4, 1fr);
            background: linear-gradient(135deg, #2f80ed 0%, #56ccf2 100%);
            position: relative;
            z-index: 1;
            
            .header-cell {
              padding: 24px 16px;
              text-align: center;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 8px;
              position: relative;
              
              &:not(:last-child)::after {
                content: '';
                position: absolute;
                right: 0;
                top: 20%;
                bottom: 20%;
                width: 1px;
                background: rgba(255, 255, 255, 0.3);
              }
              
              &.feature-header {
                background: rgba(255, 255, 255, 0.15);
                backdrop-filter: blur(10px);
                font-size: 16px;
                font-weight: 600;
                color: #fff;
                border-radius: 20px 0 0 0;
              }
              
              &.membership-header {
                color: #fff;
                
                .membership-name {
                  font-size: 18px;
                  font-weight: 700;
                  letter-spacing: 0.5px;
                  display: flex;
                  align-items: center;
                  gap: 6px;
                  
                  .info-icon {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    opacity: 0.8;
                    color: #fff;
                    
                    &:hover {
                      opacity: 1;
                      transform: scale(1.1);
                    }
                  }
                }
                
                .membership-desc {
                  font-size: 13px;
                  opacity: 0.9;
                  font-weight: 400;
                }
              }
            }
          }
          
          .tooltip {
            position: absolute;
            z-index: 100;
            animation: tooltipFadeIn 0.3s ease;
            
            .tooltip-content {
              background: linear-gradient(135deg, #2f80ed 0%, #56ccf2 100%);
              color: #fff;
              padding: 12px 16px;
              border-radius: 8px;
              font-size: 13px;
              font-weight: 500;
              box-shadow: 0 4px 16px rgba(47, 128, 237, 0.3);
              white-space: nowrap;
              position: relative;
            }
            
            .tooltip-arrow {
              position: absolute;
              top: -6px;
              left: 50%;
              transform: translateX(-50%);
              width: 0;
              height: 0;
              border-left: 6px solid transparent;
              border-right: 6px solid transparent;
              border-bottom: 6px solid #56ccf2;
            }
          }
          
          @keyframes tooltipFadeIn {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .table-body {
            position: relative;
            z-index: 1;
            
            .table-row {
              display: grid;
              grid-template-columns: 200px repeat(4, 1fr);
              transition: all 0.3s ease;
              border-bottom: 1px solid rgba(47, 128, 237, 0.08);
              
              &:last-child {
                border-bottom: none;
              }
              
              &:hover {
                background: rgba(86, 204, 242, 0.05);
              }
              
              &.odd-row {
                background: rgba(86, 204, 242, 0.02);
              }
              
              .cell {
                padding: 20px 16px;
                text-align: center;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                color: #4a5568;
                line-height: 1.6;
                position: relative;
                
                &:not(:last-child)::after {
                  content: '';
                  position: absolute;
                  right: 0;
                  top: 15%;
                  bottom: 15%;
                  width: 1px;
                  background: rgba(47, 128, 237, 0.1);
                }
                
                &.feature-cell {
                  font-weight: 600;
                  color: #2f80ed;
                  font-size: 15px;
                  background: rgba(47, 128, 237, 0.03);
                  justify-content: flex-start;
                  padding-left: 24px;
                }
                
                &.benefit-cell {
                  .coin-content {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    
                    .coin-text {
                      font-size: 13px;
                      font-weight: 600;
                      color: #ff9500;
                      background: linear-gradient(135deg, rgba(255, 149, 0, 0.1) 0%, rgba(255, 149, 0, 0.05) 100%);
                      padding: 4px 10px;
                      border-radius: 10px;
                      border: 1px solid rgba(255, 149, 0, 0.2);
                      transition: all 0.3s ease;
                    }
                  }
                  
                  &:hover {
                    .coin-content .coin-text {
                      background: linear-gradient(135deg, rgba(255, 149, 0, 0.15) 0%, rgba(255, 149, 0, 0.08) 100%);
                      border-color: rgba(255, 149, 0, 0.3);
                      transform: scale(1.05);
                    }
                  }
                  
                  img {
                    vertical-align: middle;
                    margin-left: 4px;
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  @media screen and (max-width: 1080px) {
    .membership-box {
      .membership-content-box {
        width: 100%;
        padding: 0 12px;
        box-sizing: border-box;

        .head {
          width: 100%;
          padding: 0 8px;
          box-sizing: border-box;
        }

        .pay-content-box {
          height: auto;
          padding: 20px 12px;

          .member-goods-container {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;

            .member-goods-item {
              width: 100%;
              box-sizing: border-box;
              padding: 18px 0 0 16px;
              height: 140px;

              img {
                width: 76px;
                height: 76px;
                right: 10px;
                top: 12px;
              }
            }
          }

          .join-membership-info-desc {
            height: auto;
            padding: 12px 0;
          }

          .buy-know {
            font-size: 12px;
            line-height: 1.7;
          }

          .bottom-pay-wrapper {
            .pay-way {
              height: auto;
              flex-wrap: wrap;
              gap: 10px;
              padding: 14px 0;
            }

            .pay-info {
              height: auto;
              margin-top: 14px;
            }
          }
        }

        .member-benefit {
          margin-top: 30px;
          padding: 0;

          .title {
            margin-bottom: 24px;
            font-size: 24px;
            gap: 10px;

            .title-decoration {
              width: 44px;
            }
          }

          .benefit-table {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;

            .table-header,
            .table-body {
              min-width: 680px;
            }

            .table-header,
            .table-row {
              grid-template-columns: 130px repeat(4, 1fr);
            }

            .cell {
              padding: 14px 8px;
              font-size: 12px;

              &.feature-cell {
                padding-left: 12px;
                font-size: 13px;
              }
            }
          }
        }
      }
    }
  }

  @media screen and (max-width: 768px) {
    .membership-box {
      .bg-box {
        height: 260px;
      }

      .membership-content-box {
        .head {
          height: auto;
          margin: 16px 0;

          .left {
            .membership-time .user-info-box {
              flex-wrap: wrap;
            }
          }
        }

        .pay-content-box {
          border-radius: 14px;

          .member-goods-container {
            grid-template-columns: 1fr;

            .member-goods-item {
              height: 120px;
              padding-top: 14px;

              .info-container {
                .goods-price .price-num {
                  font-size: 32px;
                  line-height: 44px;
                }
              }
            }
          }

          .bottom-pay-wrapper {
            .pay-btn {
              width: 100%;
              max-width: 260px;
            }
          }
        }

        .member-benefit {
          .benefit-table {
            border-radius: 12px;
            -webkit-overflow-scrolling: touch;

            .table-header,
            .table-body {
              min-width: 720px;
            }

            .header-cell.feature-header,
            .cell.feature-cell {
              position: sticky;
              left: 0;
              z-index: 2;
            }

            .header-cell.feature-header {
              background: #3b8eef;
            }

            .cell.feature-cell {
              background: #f4f9ff;
              box-shadow: 4px 0 8px rgba(47, 128, 237, 0.06);
            }
          }
        }
      }
    }
  }
</style>

<style lang="scss" scoped>
  .membership-box {
    .membership-content-box {
      .head {
        height: auto;

        .membership-time {
          p {
            .head-try-link {
              margin-left: 6px;
              color: #d1fae5;
              font-weight: 600;
              text-decoration: underline;
              cursor: pointer;
              white-space: nowrap;

              &:hover {
                color: #ffffff;
              }
            }
          }
        }
      }

      .member-pay-success {
        max-width: 1000px;
        margin: 0 auto 16px;
        border-radius: 12px;
      }

      .member-plans-state {
        min-height: 150px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        color: #6b7280;
        font-size: 14px;
      }

      .member-owner-tip {
        margin-top: 20px;
        padding: 18px 20px;
        border-radius: 12px;
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        color: #166534;
        font-size: 14px;
        font-weight: 500;
        text-align: center;
        line-height: 1.6;
      }

      .pay-content-box {
        &.is-owner {
          min-height: auto;
        }

        .member-goods-container {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;

          .member-goods-item {
            width: 100%;
            height: auto;
            min-height: 168px;
            padding: 24px 0 14px 20px;
            overflow: visible;

            .plan-badge {
              position: absolute;
              top: -10px;
              left: 16px;
              z-index: 2;
              padding: 2px 10px;
              border-radius: 999px;
              background: linear-gradient(135deg, #f97316, #ef4444);
              color: #fff;
              font-size: 11px;
              font-weight: 700;
              line-height: 1.6;
              white-space: nowrap;
              box-shadow: 0 3px 8px rgba(239, 68, 68, 0.25);
            }

            .price-desc {
              .plan-discount {
                margin-left: 6px;
                padding: 1px 5px;
                border-radius: 4px;
                background: rgba(255, 255, 255, 0.7);
                color: #c2410c;
                font-size: 12px;
                font-weight: 600;
                text-decoration: none;
              }
            }

            .plan-perday {
              margin-top: 4px;
              font-size: 12px;
              line-height: 1.5;
              color: #7c5a2b;
              opacity: 0.9;
            }

            &.active {
              border-color: #2d537a;
              box-shadow: 0 6px 16px rgba(45, 83, 122, 0.16);

              &.monthly {
                border-color: #2d537a;
              }

              &.yearly {
                border-color: #a86a35;
                box-shadow: 0 6px 16px rgba(168, 106, 53, 0.18);
              }

              &.lifetime {
                border-color: #5546b8;
                box-shadow: 0 6px 16px rgba(85, 70, 184, 0.18);
              }
            }
          }
        }
      }

      .member-help-section {
        max-width: 1200px;
        margin: 0 auto 60px;
        padding: 0 20px;
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
        gap: 20px;
        align-items: start;
        box-sizing: border-box;

        .help-card {
          padding: 22px 24px;
          border-radius: 16px;
          background: #fff;
          border: 1px solid #e5e7eb;
          box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);

          h3 {
            margin: 0 0 10px;
            font-size: 17px;
            font-weight: 700;
            color: #111827;
          }

          > p {
            margin: 0 0 14px;
            font-size: 13px;
            line-height: 1.8;
            color: #6b7280;
          }

          .help-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
          }

          .benefit-links {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            margin-top: 14px;
            padding-top: 12px;
            border-top: 1px dashed #e5e7eb;
            font-size: 12px;

            .benefit-links-label {
              color: #9ca3af;
              flex-shrink: 0;
            }

            a {
              padding: 3px 9px;
              border-radius: 999px;
              background: #f0f7ff;
              color: #1d4ed8;
              text-decoration: none;
              line-height: 1.6;

              &:hover {
                background: #dbeafe;
              }
            }
          }

          &.faq-card {
            details {
              border-bottom: 1px solid #f1f5f9;

              &:last-child {
                border-bottom: none;
              }

              summary {
                cursor: pointer;
                list-style: none;
                padding: 10px 0;
                font-size: 14px;
                font-weight: 600;
                color: #374151;
                line-height: 1.6;

                &::-webkit-details-marker {
                  display: none;
                }

                &::before {
                  content: 'Q ';
                  color: #2f80ed;
                  font-weight: 700;
                }
              }

              p {
                margin: 0 0 10px;
                padding-left: 18px;
                font-size: 13px;
                line-height: 1.8;
                color: #6b7280;
              }
            }
          }
        }
      }
    }
  }

  @media screen and (max-width: 1080px) {
    .membership-box .membership-content-box {
      .pay-content-box .member-goods-container {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;

        .member-goods-item {
          min-height: 150px;
          padding: 18px 0 12px 16px;

          .plan-perday {
            font-size: 11px;
          }
        }
      }

      .member-help-section {
        grid-template-columns: minmax(0, 1fr);
        padding: 0 12px;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .membership-box .membership-content-box {
      .head .membership-time p {
        line-height: 1.6;

        .head-try-link {
          display: inline-block;
          margin-left: 0;
        }
      }

      .pay-content-box .member-goods-container {
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;

        .member-goods-item {
          min-height: 128px;
          padding: 16px 0 12px 16px;
        }
      }

      .member-help-section {
        margin-bottom: 40px;
        gap: 12px;

        .help-card {
          padding: 16px;

          h3 {
            font-size: 15px;
          }
        }
      }
    }
  }
</style>
