<template>
  <div class="product-price-box">
    <!-- 选版本建议 -->
    <div class="recommend-banner">
      <div class="recommend-icon">★</div>
      <div class="recommend-copy">
        <strong>选版本建议：正式上线 / 长期运营，强烈建议直接选择永久更新版</strong>
        <p>
          基础版仍是老版设计器，部署较麻烦；升级版部署也较复杂、没有完整 SEO 体系；永久更新版支持一键部署、完整 SEO、全套 AI 能力与永久更新，能省下大量部署和维护时间。
        </p>
      </div>
      <div class="recommend-tag">899 元 · 一步到位</div>
    </div>

    <!-- 定价卡片 -->
    <div class="plans-grid">
      <div
        v-for="plan in displayPlans"
        :key="plan.productCode || plan.title"
        class="plan-card"
        :class="{
          'is-recommended': plan.recommended,
          'is-current': isBlocked(plan)
        }"
        :style="{ '--plan-accent': plan.accentColor }"
      >
        <div class="plan-badge">{{ plan.badge }}</div>
        <div class="plan-head">
          <h3>{{ plan.title }}</h3>
          <p class="plan-subtitle">{{ plan.subtitle }}</p>
          <div class="plan-price-row">
            <span v-if="planOriginalPrice(plan) !== null" class="plan-origin-price">
              ￥{{ formatPrice(planOriginalPrice(plan)) }}
            </span>
            <div class="plan-price">
              <span>￥</span>
              <strong>{{ formatPrice(planPayable(plan)) }}</strong>
            </div>
          </div>
          <p class="plan-price-note" :class="{ 'is-warn': isBlocked(plan), 'is-credit': hasCredit(plan) }">
            {{ planPriceNote(plan) }}
          </p>
          <button
            class="plan-cta"
            :class="{ 'is-disabled': isBlocked(plan), 'is-free': plan.title === '免费版' }"
            :disabled="isBlocked(plan)"
            @click="handleButtonClick(plan)"
          >
            {{ planButtonText(plan) }}
          </button>
        </div>

        <ul class="plan-highlights">
          <li v-for="(item, i) in plan.highlights" :key="i">
            <span class="hl-check">✓</span>
            <span>{{ item }}</span>
          </li>
        </ul>

        <div class="plan-bottom">
          <strong>{{ plan.bottomText }}</strong>
          <span v-if="plan.bottomDesc">{{ plan.bottomDesc }}</span>
        </div>
      </div>
    </div>

    <!-- 完整权益对比 -->
    <div class="compare-panel">
      <div class="compare-head">
        <div>
          <h3>付费版本核心差异对比</h3>
          <p>共 {{ compareRows.length }} 项差异对比：基础版 399 / 升级版 699 / 永久更新版 899</p>
        </div>
        <el-button text type="primary" @click="showAllFeatures = !showAllFeatures">
          {{ showAllFeatures ? '收起差异对比' : `展开全部 ${compareRows.length} 项差异` }}
        </el-button>
      </div>
      <div class="compare-scroll">
        <table class="compare-table">
          <thead>
            <tr>
              <th class="feature-col">差异项</th>
              <th
                v-for="(plan, planIndex) in paidPlans"
                :key="plan.title"
                :class="{ 'is-recommended': plan.recommended, 'is-best-col': planIndex === 2 }"
                :style="{ '--plan-accent': plan.accentColor }"
              >
                <span>{{ plan.title }}</span>
                <small>￥{{ formatPrice(plan.price) }}</small>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in visibleCompareRows" :key="row.label">
              <td class="feature-col">{{ row.label }}</td>
              <td
                v-for="(plan, planIndex) in paidPlans"
                :key="plan.title"
                :class="[
                  'compare-cell',
                  `state-${row.values[planIndex]?.state || 'neutral'}`,
                  { 'is-best-col': planIndex === 2 }
                ]"
              >
                <span class="cell-icon">{{ compareIcon(row.values[planIndex]?.state) }}</span>
                <span class="cell-text">{{ row.values[planIndex]?.text || '-' }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 确认购买源码版本 -->
    <el-dialog
      v-model="planDialogVisible"
      class="pay-dialog-wrapper source-pay-dialog"
      width="500px"
      destroy-on-close
    >
      <div class="source-plan-summary">
        <div class="source-plan-info">
          <div class="source-dialog-badge" :style="{ background: currentPlan?.accentColor }">
            {{ currentPlan?.badge }}
          </div>
          <h3>{{ currentPlan?.title }}</h3>
          <p>{{ currentPlan?.bottomDesc || currentPlan?.bottomText }}</p>
        </div>
        <div class="source-plan-price">
          <span>￥</span>{{ formatPrice(payablePrice) }}
        </div>
      </div>

      <div class="source-dialog-benefits">
        <span>✓ 支付成功自动发放源码授权</span>
        <span>✓ 个人中心自助下载源码包</span>
        <span>✓ 版本更新邮件推送</span>
      </div>

      <div v-if="quoteLoading" class="source-upgrade-credit is-loading">
        正在计算旧版本升级抵扣...
      </div>
      <div v-else-if="upgradeQuote?.blocked" class="source-upgrade-blocked">
        {{ upgradeQuote.blockReason }}
      </div>
      <div v-else-if="upgradeQuote?.creditCents > 0" class="source-upgrade-credit">
        <div class="credit-line">
          <span>商品原价</span>
          <strong>￥{{ formatPrice(upgradeQuote.price) }}</strong>
        </div>
        <div class="credit-line credit-line-off">
          <span>旧版「{{ upgradeQuote.fromTierLabel }}」授权抵扣</span>
          <strong>-￥{{ formatPrice(upgradeQuote.credit) }}</strong>
        </div>
        <div class="credit-line credit-line-total">
          <span>本次应付</span>
          <strong>￥{{ formatPrice(upgradeQuote.payable) }}</strong>
        </div>
      </div>

      <div class="source-payway-row">
        <span class="source-payway-label">选择支付方式</span>
        <div
          class="source-payway"
          :class="{ active: payChannel === 'zfb' }"
          @click="payChannel = 'zfb'"
        >
          <img src="@/assets/images/pay/zfb1.png" alt="支付宝" />
          <div>
            <strong>支付宝</strong>
            <small>扫码即时到账</small>
          </div>
          <span class="payway-radio"></span>
        </div>
        <div
          class="source-payway"
          :class="{ active: payChannel === 'wxpay' }"
          @click="payChannel = 'wxpay'"
        >
          <img src="@/assets/images/pay/wxpay.png" alt="微信支付" />
          <div>
            <strong>微信支付</strong>
            <small>微信扫码支付</small>
          </div>
          <span class="payway-radio"></span>
        </div>
      </div>

      <p class="source-pay-tip">
        支付成功后系统会自动生成源码授权记录、赠送对应会员；可在「个人中心 → 源码授权」查看授权码、升级权益与可下载版本，后续版本更新会通过邮箱推送。如需部署协助可添加作者微信 LHQfighting。
      </p>
      <el-button
        type="primary"
        size="large"
        class="source-pay-submit"
        :disabled="quoteLoading || Boolean(upgradeQuote?.blocked)"
        @click="confirmSourcePay"
      >
        {{ upgradeQuote?.blocked ? '当前授权无需重复购买' : `立即支付 ￥${formatPrice(payablePrice)}` }}
      </el-button>
    </el-dialog>

    <!-- 支付宝扫码 -->
    <buy-qr-code-dialog
      :model-value="qrVisible"
      :product-code="currentPlan?.productCode || ''"
      :total-amount="payablePrice"
      :subject="sourceSubject"
      @pay-success="handleSourcePaySuccess"
      @cancel="qrVisible = false"
    ></buy-qr-code-dialog>

    <!-- 微信扫码 -->
    <w-x-buy-qr-code-dialog
      :model-value="wxVisible"
      :product-code="currentPlan?.productCode || ''"
      :total-amount="payablePrice"
      pay-type="wxpay"
      :subject="sourceSubject"
      @pay-success="handleSourcePaySuccess"
      @cancel="wxVisible = false"
    ></w-x-buy-qr-code-dialog>

    <!-- 购买成功 -->
    <el-dialog v-model="successVisible" width="460px" class="source-success-dialog" append-to-body>
      <div class="source-success">
        <div class="success-mark">✓</div>
        <h3>支付成功，源码授权已生成</h3>
        <p>订单号：{{ lastOrder?.orderNo || '-' }}</p>
        <p>商品：{{ lastOrder?.productName || currentPlan?.title || '-' }}</p>
        <p class="tip">
          源码授权已生效，可在「个人中心 → 源码授权」查看授权码与下载最新源码版本；后续版本更新会通过邮箱通知。
        </p>
        <div class="source-success-actions">
          <el-button type="primary" @click="goMySourceLicense">查看我的源码授权</el-button>
          <el-button @click="successVisible = false">我知道了</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import { pricePlans, sourceComparisonRows } from './pricePlans';
  import type { PricePlan } from './pricePlans';
  import BuyQrCodeDialog from '@/components/BuyQrcodeDialog/index.vue';
  import WXBuyQrCodeDialog from '@/components/WXBuyQrcodeDialog/index.vue';
  import LoginDialog from '@/components/LoginDialog/LoginDialog';
  import { getPayProductsAsync, getSourceUpgradeQuoteAsync } from '@/http/api/pay';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const props = defineProps<{
    entitlement?: any;
  }>();
  const emit = defineEmits(['paid']);

  const router = useRouter();

  const serverProducts = ref<any[]>([]);
  const displayPlans = computed<PricePlan[]>(() =>
    pricePlans.map((plan) => {
      if (!plan.productCode) return plan;
      const product = serverProducts.value.find((item: any) => item.code === plan.productCode);
      if (!product) return plan;
      const price = Number(product.priceCents) / 100;
      return {
        ...plan,
        price: Number.isFinite(price) && price > 0 ? price : plan.price
      };
    })
  );

  const loadServerProducts = async () => {
    try {
      const data = await getPayProductsAsync('source_license');
      const res = normalizeApiResponse(data);
      if (Array.isArray(res.data)) {
        serverProducts.value = res.data;
      }
    } catch (error) {
      serverProducts.value = [];
    }
  };

  const TIER_RANK: Record<string, number> = {
    basic: 1,
    upgrade: 2,
    lifetime: 3
  };
  const upgradeQuotes = ref<Record<string, any>>({});
  const quoteLoadingMap = ref<Record<string, boolean>>({});
  let quoteRequestId = 0;

  const loadUpgradeQuotes = async () => {
    const requestId = ++quoteRequestId;
    upgradeQuotes.value = {};
    quoteLoadingMap.value = {};
    if (!localStorage.getItem('token')) return;
    const paidPlans = pricePlans.filter((plan) => plan.productCode);
    await Promise.all(
      paidPlans.map(async (plan) => {
        const code = plan.productCode as string;
        quoteLoadingMap.value = { ...quoteLoadingMap.value, [code]: true };
        try {
          const res = normalizeApiResponse(await getSourceUpgradeQuoteAsync(code));
          if (requestId === quoteRequestId && res.status === 200 && res.data) {
            upgradeQuotes.value = { ...upgradeQuotes.value, [code]: res.data };
          }
        } catch (error) {
          // 报价失败不阻断购买，进入购买弹窗时会再次请求
        } finally {
          if (requestId === quoteRequestId) {
            quoteLoadingMap.value = { ...quoteLoadingMap.value, [code]: false };
          }
        }
      })
    );
  };

  onMounted(async () => {
    await loadServerProducts();
    await loadUpgradeQuotes();
  });

  watch(
    () => props.entitlement,
    () => {
      loadUpgradeQuotes();
    },
    { deep: true }
  );

  const planDialogVisible = ref(false);
  const qrVisible = ref(false);
  const wxVisible = ref(false);
  const successVisible = ref(false);
  const payChannel = ref<'zfb' | 'wxpay'>('zfb');
  const currentPlan = ref<PricePlan | null>(null);
  const lastOrder = ref<any>(null);
  const upgradeQuote = ref<any>(null);
  const quoteLoading = ref(false);
  const showAllFeatures = ref(false);

  const compareRows = sourceComparisonRows;
  const paidPlans = computed(() =>
    displayPlans.value.filter((plan) => Boolean(plan.productCode))
  );
  const visibleCompareRows = computed(() =>
    showAllFeatures.value ? compareRows : compareRows.slice(0, 10)
  );
  const compareIcon = (state?: string) => {
    if (state === 'yes' || state === 'best') return '✓';
    if (state === 'no') return '—';
    if (state === 'warn') return '!';
    return '·';
  };

  const sourceSubject = computed(() => `购买源码-${currentPlan.value?.title || '源码'}`);
  const payablePrice = computed(() => {
    const quote = upgradeQuote.value;
    if (quote && !quote.blocked && Number(quote.payableCents) >= 0) {
      return Number(quote.payable) || 0;
    }
    return Number(currentPlan.value?.price || 0);
  });
  const formatPrice = (value: any) => {
    const price = Number(value || 0);
    return Number.isInteger(price) ? String(price) : price.toFixed(2);
  };

  const getQuote = (plan: PricePlan) =>
    plan.productCode ? upgradeQuotes.value[plan.productCode] : null;

  const isBlocked = (plan: PricePlan) => {
    if (!plan.productCode) return false;
    const quote = getQuote(plan);
    if (quote?.blocked) return true;
    if (!quote && props.entitlement?.hasLicense) {
      const targetTier = plan.productCode.replace(/^source_/, '');
      const targetRank = TIER_RANK[targetTier] || 0;
      const currentRank = TIER_RANK[props.entitlement.tier] || 0;
      return currentRank > 0 && currentRank >= targetRank;
    }
    return false;
  };

  const hasCredit = (plan: PricePlan) => {
    const quote = getQuote(plan);
    return Boolean(quote && !quote.blocked && Number(quote.creditCents) > 0);
  };

  const planPayable = (plan: PricePlan) => {
    const quote = getQuote(plan);
    if (quote && !quote.blocked && Number(quote.creditCents) > 0) {
      return Number(quote.payable) || 0;
    }
    return Number(plan.price) || 0;
  };

  const planOriginalPrice = (plan: PricePlan) => {
    if (!hasCredit(plan)) return null;
    const quote = getQuote(plan);
    return Number(quote.price) || 0;
  };

  const planPriceNote = (plan: PricePlan) => {
    if (plan.title === '免费版') return '开源免费，适合先体验';
    const quote = getQuote(plan);
    if (quote?.blocked) return quote.blockReason || '已拥有该授权';
    if (quote && Number(quote.creditCents) > 0) {
      return `旧版「${quote.fromTierLabel}」可抵扣 ￥${formatPrice(quote.credit)}`;
    }
    if (quoteLoadingMap.value[plan.productCode || '']) return '正在计算升级抵扣...';
    if (props.entitlement?.hasLicense) return '可选择更高版本按旧授权价值抵扣升级';
    return '支持支付宝 / 微信在线支付';
  };

  const planButtonText = (plan: PricePlan) => {
    if (plan.title === '免费版') return plan.buttonText;
    if (isBlocked(plan)) return '已拥有该授权';
    const quote = getQuote(plan);
    if (quote && !quote.blocked && Number(quote.creditCents) > 0) {
      return `￥${formatPrice(quote.payable)} 立即升级`;
    }
    return plan.buttonText;
  };

  const loadUpgradeQuote = async (plan: PricePlan) => {
    upgradeQuote.value = null;
    if (!plan.productCode || !localStorage.getItem('token')) return;
    quoteLoading.value = true;
    try {
      const res = normalizeApiResponse(await getSourceUpgradeQuoteAsync(plan.productCode));
      if (res.status === 200 && res.data && currentPlan.value === plan) {
        upgradeQuote.value = res.data;
        upgradeQuotes.value = { ...upgradeQuotes.value, [plan.productCode]: res.data };
      }
    } catch (error) {
      upgradeQuote.value = null;
    } finally {
      quoteLoading.value = false;
    }
  };

  const handleButtonClick = (plan: PricePlan) => {
    if (plan.title === '免费版') {
      window.open('https://github.com/Hacker233/resume-design', '_blank');
      return;
    }
    if (!plan.productCode) return;
    if (!localStorage.getItem('token')) {
      ElMessage.info('请先登录后再购买源码授权');
      LoginDialog(true);
      return;
    }
    currentPlan.value = plan;
    payChannel.value = 'zfb';
    planDialogVisible.value = true;
    const cached = getQuote(plan);
    if (cached) {
      upgradeQuote.value = cached;
      quoteLoading.value = false;
    } else {
      loadUpgradeQuote(plan);
    }
  };

  const confirmSourcePay = () => {
    if (!currentPlan.value?.productCode) return;
    if (upgradeQuote.value?.blocked) {
      ElMessage.warning(upgradeQuote.value.blockReason || '当前授权无需重复购买');
      return;
    }
    planDialogVisible.value = false;
    if (payChannel.value === 'zfb') {
      qrVisible.value = true;
    } else {
      wxVisible.value = true;
    }
  };

  const handleSourcePaySuccess = (order?: any) => {
    qrVisible.value = false;
    wxVisible.value = false;
    planDialogVisible.value = false;
    lastOrder.value = order || null;
    successVisible.value = true;
    emit('paid', order || null);
  };

  const goMySourceLicense = () => {
    successVisible.value = false;
    router.push('/person/sourceLicense');
  };
</script>
<style lang="scss" scoped>
  .product-price-box {
    position: relative;
  }

  .recommend-banner {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 34px;
    padding: 16px 20px;
    border-radius: 16px;
    border: 1px solid #f3dfb6;
    background: linear-gradient(135deg, #fffaf0 0%, #fff6e2 55%, #fffdf8 100%);
    box-shadow: 0 8px 22px rgba(217, 119, 6, 0.08);

    .recommend-icon {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 42px;
      height: 42px;
      border-radius: 12px;
      color: #ffffff;
      font-size: 18px;
      background: linear-gradient(135deg, #f59e0b, #d97706);
      box-shadow: 0 8px 16px rgba(217, 119, 6, 0.26);
    }

    .recommend-copy {
      flex: 1;
      min-width: 0;

      strong {
        display: block;
        margin-bottom: 4px;
        font-size: 15px;
        color: #7c3f06;
      }

      p {
        margin: 0;
        font-size: 12.5px;
        line-height: 1.7;
        color: #8a5b1b;
      }
    }

    .recommend-tag {
      flex-shrink: 0;
      padding: 8px 14px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid #f1d59d;
      color: #b45309;
      font-size: 12px;
      font-weight: 800;
      white-space: nowrap;
    }
  }

  .plans-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
    align-items: stretch;
    margin-top: 24px;
  }

  .plan-card {
    --plan-accent: #10b981;
    position: relative;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #e6edf6;
    box-shadow: 0 8px 26px rgba(15, 23, 42, 0.06);
    overflow: hidden;
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;

    &::before {
      content: '';
      position: absolute;
      inset: 0 0 auto 0;
      height: 4px;
      background: linear-gradient(90deg, var(--plan-accent), color-mix(in srgb, var(--plan-accent) 55%, #ffffff));
    }

    &:hover {
      transform: translateY(-6px);
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
      border-color: color-mix(in srgb, var(--plan-accent) 35%, #e6edf6);
    }

    &.is-recommended {
      border-color: var(--plan-accent);
      box-shadow: 0 16px 42px color-mix(in srgb, var(--plan-accent) 22%, transparent);
      background: linear-gradient(180deg, #f5fffb 0%, #ffffff 32%);
    }

    &.is-current {
      opacity: 0.88;
    }
  }

  .plan-badge {
    position: absolute;
    top: 16px;
    right: 16px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.4px;
    color: #ffffff;
    background: var(--plan-accent);
    box-shadow: 0 4px 10px color-mix(in srgb, var(--plan-accent) 35%, transparent);
  }

  .plan-head {
    padding: 28px 22px 18px;
    text-align: left;

    h3 {
      margin: 0 0 6px;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
    }
  }

  .plan-subtitle {
    margin: 0 0 18px;
    min-height: 36px;
    font-size: 12px;
    line-height: 1.55;
    color: #7c8aa0;
  }

  .plan-price-row {
    display: flex;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 6px;
    min-height: 52px;
  }

  .plan-origin-price {
    font-size: 13px;
    color: #9aa6b8;
    text-decoration: line-through;
    padding-bottom: 6px;
  }

  .plan-price {
    display: flex;
    align-items: baseline;
    color: #0f172a;
    font-weight: 800;

    span {
      font-size: 16px;
      margin-right: 2px;
    }

    strong {
      font-size: 38px;
      line-height: 1;
      letter-spacing: -1px;
      color: var(--plan-accent);
    }
  }

  .plan-price-note {
    margin: 10px 0 16px;
    min-height: 34px;
    font-size: 12px;
    line-height: 1.5;
    color: #7c8aa0;

    &.is-credit {
      color: #0f9d6f;
      font-weight: 600;
    }

    &.is-warn {
      color: #b45309;
    }
  }

  .plan-cta {
    width: 100%;
    height: 42px;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #ffffff;
    background: linear-gradient(135deg, var(--plan-accent), color-mix(in srgb, var(--plan-accent) 78%, #1e293b));
    box-shadow: 0 8px 18px color-mix(in srgb, var(--plan-accent) 28%, transparent);
    transition: transform 0.2s ease, opacity 0.2s ease;

    &:hover:not(:disabled) {
      transform: translateY(-2px);
      opacity: 0.94;
    }

    &.is-free {
      color: #334155;
      background: #eef2f7;
      box-shadow: none;
      border: 1px solid #dbe4ef;
    }

    &.is-disabled,
    &:disabled {
      cursor: not-allowed;
      color: #8a97a8;
      background: #edf1f6;
      box-shadow: none;
    }
  }

  .plan-highlights {
    list-style: none;
    margin: 0;
    padding: 4px 22px 18px;
    flex: 1;

    li {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 6px 0;
      font-size: 13px;
      line-height: 1.55;
      color: #3f4c5f;
    }

    .hl-check {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 17px;
      height: 17px;
      margin-top: 2px;
      border-radius: 50%;
      font-size: 10px;
      font-weight: 800;
      color: var(--plan-accent);
      background: color-mix(in srgb, var(--plan-accent) 12%, #ffffff);
    }
  }

  .plan-bottom {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 14px 22px 18px;
    border-top: 1px dashed #e6edf6;
    background: #fbfdff;

    strong {
      font-size: 13px;
      color: #1f2937;
    }

    span {
      font-size: 12px;
      line-height: 1.55;
      color: #8a97a8;
    }
  }

  .compare-panel {
    margin-top: 36px;
    padding: 22px 24px 18px;
    border-radius: 20px;
    border: 1px solid #e6edf6;
    background: #ffffff;
    box-shadow: 0 8px 26px rgba(15, 23, 42, 0.04);
  }

  .compare-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 14px;

    h3 {
      margin: 0 0 4px;
      font-size: 18px;
      color: #0f172a;
    }

    p {
      margin: 0;
      font-size: 12px;
      color: #7c8aa0;
    }
  }

  .compare-scroll {
    overflow-x: auto;
    border-radius: 12px;
    border: 1px solid #edf2f8;
  }

  .compare-table {
    width: 100%;
    min-width: 980px;
    border-collapse: collapse;
    font-size: 13px;

    th,
    td {
      padding: 12px 14px;
      border-bottom: 1px solid #eef3f9;
      text-align: left;
      color: #475569;
      vertical-align: top;
    }

    thead th {
      background: #f8fafc;
      font-weight: 700;
      color: #1f2937;
      border-bottom: 1px solid #e6edf6;
      text-align: center;
      vertical-align: middle;

      span {
        display: block;
      }

      small {
        display: inline-block;
        margin-top: 4px;
        font-size: 12px;
        font-weight: 600;
        color: var(--plan-accent);
      }

      &.is-recommended {
        background: #fff8e8;
        color: #92400e;
      }
    }

    tbody tr:last-child td {
      border-bottom: none;
    }

    tbody tr:hover td {
      background: #fafcff;
    }

    .feature-col {
      width: 20%;
      min-width: 150px;
      color: #1e293b;
      font-weight: 700;
      background: #fcfdff;
    }

    .compare-cell {
      line-height: 1.6;

      .cell-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        margin-right: 6px;
        border-radius: 50%;
        font-size: 11px;
        font-weight: 800;
        vertical-align: 1px;
        background: #eef2f7;
        color: #64748b;
      }

      .cell-text {
        font-weight: 500;
      }

      &.is-best-col {
        background: #fffdf6;
      }

      &.state-yes,
      &.state-best {
        .cell-icon {
          background: #e8faf3;
          color: #0f9d6f;
        }
      }

      &.state-best {
        color: #1f2937;

        .cell-text {
          font-weight: 700;
        }
      }

      &.state-warn {
        color: #8a5b13;

        .cell-icon {
          background: #fff4dc;
          color: #d97706;
        }
      }

      &.state-no {
        color: #94a3b8;

        .cell-icon {
          background: #f1f5f9;
          color: #94a3b8;
        }
      }

      &.state-neutral {
        color: #475569;
      }
    }
  }

  .source-plan-summary {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding: 16px 18px;
    border-radius: 14px;
    background: linear-gradient(135deg, #f5f9ff, #f4fbf8);
    border: 1px solid #e3edfb;

    .source-plan-info {
      min-width: 0;

      h3 {
        margin: 6px 0 6px;
        font-size: 19px;
        color: #0f172a;
      }

      p {
        margin: 0;
        font-size: 12px;
        line-height: 1.6;
        color: #64748b;
      }
    }

    .source-dialog-badge {
      display: inline-flex;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 700;
      color: #fff;
    }

    .source-plan-price {
      flex-shrink: 0;
      font-size: 28px;
      font-weight: 800;
      color: #e45b3c;

      span {
        font-size: 14px;
        margin-right: 2px;
      }
    }
  }

  .source-dialog-benefits {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    margin-top: 12px;
    font-size: 12px;
    color: #3a7a62;
  }

  .source-payway-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 16px;

    .source-payway-label {
      width: 100%;
      font-size: 13px;
      font-weight: 700;
      color: #334155;
    }

    .source-payway {
      position: relative;
      flex: 1;
      min-width: 160px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      cursor: pointer;
      color: #334155;
      background: #fff;
      transition: all 0.2s ease;

      img {
        width: 26px;
        height: 26px;
        object-fit: contain;
      }

      div {
        display: flex;
        flex-direction: column;
        line-height: 1.35;
      }

      strong {
        font-size: 13px;
      }

      small {
        font-size: 11px;
        color: #8a97a8;
      }

      .payway-radio {
        margin-left: auto;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 1.5px solid #cbd5e1;
      }

      &.active {
        border-color: #6e8cff;
        background: #f2f6ff;

        .payway-radio {
          border-color: #6e8cff;
          box-shadow: inset 0 0 0 4px #6e8cff;
        }
      }
    }
  }

  .source-upgrade-credit,
  .source-upgrade-blocked {
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 12px;
    line-height: 1.6;
  }

  .source-upgrade-credit {
    background: #f0fdf8;
    border: 1px solid #d1fae5;
    color: #166534;

    &.is-loading {
      color: #64748b;
      background: #f8fafc;
      border-color: #e2e8f0;
    }
  }

  .credit-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 2px 0;

    &-off {
      color: #0f9d6f;
    }

    &-total {
      margin-top: 4px;
      padding-top: 6px;
      border-top: 1px dashed #bfe8d7;
      font-size: 13px;

      strong {
        color: #0b7a56;
      }
    }
  }

  .source-upgrade-blocked {
    background: #fff4ed;
    border: 1px solid #ffd9bf;
    color: #b3521c;
  }

  .source-pay-tip {
    margin: 14px 0 16px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fff8ec;
    color: #8a5b13;
    font-size: 12px;
    line-height: 1.65;
  }

  .source-pay-submit {
    width: 100%;
    border-radius: 12px;
  }

  .source-success-dialog {
    max-width: calc(100vw - 24px);
  }

  .source-success {
    text-align: center;
    padding: 4px 4px 8px;

    .success-mark {
      width: 54px;
      height: 54px;
      margin: 0 auto 12px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      color: #fff;
      background: linear-gradient(135deg, #35c28b, #1fae7a);
    }

    h3 {
      margin: 0 0 12px;
      font-size: 18px;
      color: #1f2937;
    }

    p {
      margin: 6px 0;
      font-size: 13px;
      color: #4b5563;
      word-break: break-all;
    }

    .tip {
      margin: 14px 0 18px;
      padding: 10px 12px;
      border-radius: 9px;
      background: #f5f8ff;
      color: #52627a;
      line-height: 1.6;
      text-align: left;
    }
  }

  .source-success-actions {
    display: flex;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  @media screen and (max-width: 1280px) {
    .plans-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 760px) {
    .recommend-banner {
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 10px;
      margin-top: 24px;
      padding: 14px;

      .recommend-copy strong {
        font-size: 14px;
      }

      .recommend-tag {
        margin-left: 52px;
      }
    }

    .plans-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
      margin-top: 18px;
    }

    .plan-head {
      padding: 24px 18px 16px;
    }

    .plan-highlights {
      padding: 4px 18px 16px;
    }

    .plan-bottom {
      padding: 12px 18px 16px;
    }

    .compare-panel {
      margin-top: 24px;
      padding: 16px 14px 12px;
    }

    .compare-head {
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }

    .source-plan-summary {
      flex-direction: column;

      .source-plan-price {
        font-size: 24px;
      }
    }
  }
</style>
