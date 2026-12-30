<template>
  <div class="buy-integral-box">
    <div class="coin-hero">
      <div class="coin-hero-left">
        <span class="coin-hero-label">当前简币余额</span>
        <div class="coin-hero-value">
          <span>{{ formatNumberWithCommas(currentIntegral) }}</span>
          <img width="22" height="22" src="@/assets/images/jianB.png" alt="简币" />
        </div>
      </div>
      <div class="coin-hero-right">
        <span>充值即时到账 · 简币多买多送</span>
      </div>
    </div>

    <div class="buy-section">
      <div class="buy-section-head">
        <div>
          <h4>选择充值套餐</h4>
          <p>简币可用于 AI 生成简历、导出文档与模板下载</p>
        </div>
      </div>
      <div v-if="loadingProducts" class="package-loading">正在加载充值套餐...</div>
      <div v-else-if="!packageList.length" class="package-empty">
        暂无可购买的简币套餐，请稍后重试
      </div>
      <div v-else class="package-grid">
        <button
          v-for="item in packageList"
          :key="item.code"
          type="button"
          class="package-card"
          :class="{ active: selectedCode === item.code }"
          @click="selectPackage(item)"
        >
          <span v-if="item.recommended" class="package-badge">推荐</span>
          <span class="package-price"><small>¥</small>{{ formatPrice(item.price) }}</span>
          <span class="package-coins">{{ item.coinAmount }}<small>简币</small></span>
          <span class="package-unit">约 ¥{{ formatUnitPrice(item) }}/简币</span>
          <span v-if="item.description" class="package-desc">{{ item.description }}</span>
          <span class="package-check" aria-hidden="true">✓</span>
        </button>
      </div>
    </div>

    <div class="buy-section">
      <div class="buy-section-head">
        <div>
          <h4>支付方式</h4>
          <p>支付完成后简币自动到账，可在个人中心查看明细</p>
        </div>
      </div>
      <div class="pay-way-grid">
        <button
          type="button"
          class="pay-way-item"
          :class="{ active: payType === 'zfb' }"
          @click="selectPayWay('zfb')"
        >
          <img src="@/assets/images/pay/zfb1.png" alt="支付宝" />
          <span>支付宝</span>
          <i class="way-check" aria-hidden="true">✓</i>
        </button>
        <button
          type="button"
          class="pay-way-item"
          :class="{ active: payType === 'wxpay' }"
          @click="selectPayWay('wxpay')"
        >
          <img src="@/assets/images/pay/wxpay.png" alt="微信支付" />
          <span>微信支付</span>
          <i class="way-check" aria-hidden="true">✓</i>
        </button>
      </div>
    </div>

    <div class="pay-summary-bar">
      <div class="pay-summary-info">
        <div class="summary-row">
          <span>应付金额</span>
          <strong>¥{{ formatPrice(totalAmount) }}</strong>
        </div>
        <div class="summary-row">
          <span>预计到账</span>
          <strong class="summary-coins">{{ selectedProduct?.coinAmount || 0 }} 简币</strong>
        </div>
      </div>
      <el-button
        class="pay-submit-btn"
        type="primary"
        size="large"
        :disabled="payDisabled"
        @click="getOrderQrcode"
      >
        立即充值 ¥{{ formatPrice(totalAmount) }}
      </el-button>
    </div>
  </div>

  <!-- 支付宝充值弹窗 -->
  <buy-qr-code-dialog
    :model-value="dialogQrcodeVisible"
    :product-code="selectedProductCode"
    :total-amount="totalAmount"
    :subject="paySubject"
    @pay-success="handlePaySuccess"
    @cancel="handleCancel"
  ></buy-qr-code-dialog>

  <!-- 微信充值二维码弹窗 -->
  <w-x-buy-qr-code-dialog
    :model-value="dialogWXQrcodeVisible"
    :product-code="selectedProductCode"
    :total-amount="totalAmount"
    pay-type="wxpay"
    :subject="paySubject"
    @pay-success="handleWXPaySuccess"
    @cancel="handleWXCancel"
  ></w-x-buy-qr-code-dialog>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import BuyQrCodeDialog from '@/components/BuyQrcodeDialog/index.vue';
  import WXBuyQrCodeDialog from '@/components/WXBuyQrcodeDialog/index.vue';
  import appStore from '@/store';
  import { formatNumberWithCommas } from '@/utils/common';
  import { getPayProductsAsync } from '@/http/api/pay';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { ElMessage } from 'element-plus';

  const emit = defineEmits(['paySuccess', 'cancel']);

  const fallbackPackages = [
    { code: 'coins_10', price: 1, coinAmount: 10, recommended: false, description: '适合单次下载或体验 AI 功能' },
    { code: 'coins_50', price: 5, coinAmount: 55, recommended: false, description: '加赠 5 简币' },
    { code: 'coins_100', price: 10, coinAmount: 115, recommended: true, description: '加赠 15 简币' },
    { code: 'coins_200', price: 20, coinAmount: 240, recommended: false, description: '加赠 40 简币' },
    { code: 'coins_300', price: 30, coinAmount: 375, recommended: false, description: '加赠 75 简币' }
  ];
  const packageList = ref<any[]>([]);
  const loadingProducts = ref(false);
  const selectedCode = ref('');
  const payType = ref<string>('zfb');
  const dialogQrcodeVisible = ref<boolean>(false);
  const dialogWXQrcodeVisible = ref<boolean>(false);

  const currentIntegral = computed(
    () => Number(appStore.useUserInfoStore.userIntegralInfo?.integralTotal || 0)
  );
  const selectedProduct = computed(
    () =>
      packageList.value.find((item) => item.code === selectedCode.value) ||
      packageList.value[0] ||
      null
  );
  const selectedProductCode = computed(() => selectedProduct.value?.code || '');
  const totalAmount = computed(() => Number(selectedProduct.value?.price || 0));
  const paySubject = computed(
    () =>
      `购买简币-${selectedProduct.value?.coinAmount || 0}简币`
  );
  const payDisabled = computed(
    () => !selectedProduct.value || totalAmount.value <= 0
  );

  const formatPrice = (value: number) => {
    const price = Number(value || 0);
    if (!Number.isFinite(price)) return '0';
    return Number.isInteger(price) ? String(price) : price.toFixed(2);
  };
  const formatUnitPrice = (item: any) => {
    const price = Number(item?.price || 0);
    const coins = Number(item?.coinAmount || 0);
    if (price <= 0 || coins <= 0) return '-';
    return (price / coins).toFixed(2);
  };

  const loadProducts = async () => {
    loadingProducts.value = true;
    try {
      const data = await getPayProductsAsync('coins');
      const res = normalizeApiResponse(data);
      const rows = Array.isArray(res.data) ? res.data : [];
      packageList.value = rows
        .filter((item: any) => item && item.code)
        .map((item: any) => ({
          code: item.code,
          price: Number(item.priceCents ?? Number(item.price) * 100) / 100,
          coinAmount: Number(item.coinAmount || 0),
          recommended: Boolean(item.recommended)
        }))
        .filter((item: any) => item.price > 0 && item.coinAmount > 0);
    } catch (error) {
      packageList.value = [];
    } finally {
      if (!packageList.value.length) {
        packageList.value = fallbackPackages.map((item) => ({ ...item }));
      }
      const recommended =
        packageList.value.find((item) => item.recommended) ||
        packageList.value[0];
      if (
        recommended &&
        !packageList.value.some((item) => item.code === selectedCode.value)
      ) {
        selectedCode.value = recommended.code;
      }
      loadingProducts.value = false;
    }
  };
  onMounted(loadProducts);

  const selectPayWay = (type: string) => {
    payType.value = type;
  };
  const selectPackage = (item: any) => {
    selectedCode.value = item.code;
  };

  const getOrderQrcode = () => {
    if (!selectedProduct.value) {
      ElMessage.warning('请选择充值套餐');
      return;
    }
    if (payType.value === 'zfb') {
      dialogQrcodeVisible.value = true;
    } else {
      dialogWXQrcodeVisible.value = true;
    }
  };

  const handlePaySuccess = (order?: any) => {
    dialogQrcodeVisible.value = false;
    dialogWXQrcodeVisible.value = false;
    emit('paySuccess', order);
  };
  const handleWXPaySuccess = (order?: any) => {
    dialogWXQrcodeVisible.value = false;
    emit('paySuccess', order);
  };
  const handleWXCancel = () => {
    dialogWXQrcodeVisible.value = false;
    emit('cancel');
  };
  const handleCancel = () => {
    dialogQrcodeVisible.value = false;
    emit('cancel');
  };
</script>

<style lang="scss" scoped>
  .buy-integral-box {
    display: flex;
    flex-direction: column;
    gap: 12px;
    color: #1f2937;
  }

  .coin-hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 18px;
    border-radius: 14px;
    background: linear-gradient(135deg, #5f7df8 0%, #7c5ce6 100%);
    color: #fff;
    box-shadow: 0 8px 20px rgba(95, 125, 248, 0.22);

    .coin-hero-left {
      min-width: 0;
    }
    .coin-hero-label {
      display: block;
      font-size: 12px;
      line-height: 1.4;
      opacity: 0.86;
    }
    .coin-hero-value {
      display: flex;
      align-items: center;
      gap: 7px;
      margin-top: 2px;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: 0.5px;
      line-height: 1.25;
      img {
        width: 22px;
        height: 22px;
        object-fit: contain;
      }
    }
    .coin-hero-right {
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
      font-size: 11px;
      line-height: 1.4;
      opacity: 0.88;
      white-space: nowrap;
    }
  }

  .buy-section {
    padding: 14px;
    border: 1px solid #e9eef7;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 2px 10px rgba(31, 41, 55, 0.03);
  }

  .buy-section-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;

    h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      color: #263244;
      line-height: 1.4;
    }
    p {
      margin: 2px 0 0;
      font-size: 11px;
      line-height: 1.5;
      color: #8a95a6;
    }
  }

  .package-loading,
  .package-empty {
    padding: 20px 8px;
    border: 1px dashed #dce4f0;
    border-radius: 10px;
    background: #fafcff;
    color: #8a95a6;
    font-size: 12px;
    text-align: center;
  }

  .package-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 8px;
  }

  .package-card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    min-height: 88px;
    padding: 10px 6px 8px;
    border: 1.5px solid #e5ebf5;
    border-radius: 11px;
    background: #fff;
    color: #2f3a4b;
    cursor: pointer;
    transition: all 0.18s ease;
    font: inherit;

    &:hover {
      border-color: #b9c9fb;
      transform: translateY(-1px);
    }
    &.active {
      border-color: #6b82f4;
      background: linear-gradient(180deg, #f4f7ff 0%, #ffffff 100%);
      box-shadow: 0 5px 14px rgba(107, 130, 244, 0.16);
    }
    &.active .package-check {
      opacity: 1;
      transform: scale(1);
    }
    &.active .package-price {
      color: #4864e0;
    }
  }

  .package-badge {
    position: absolute;
    top: -8px;
    left: 50%;
    transform: translateX(-50%);
    padding: 1px 7px;
    border-radius: 999px;
    background: linear-gradient(135deg, #ffb347, #ff8a3d);
    color: #fff;
    font-size: 10px;
    font-weight: 600;
    line-height: 1.5;
    white-space: nowrap;
    box-shadow: 0 2px 6px rgba(255, 138, 61, 0.25);
  }

  .package-price {
    font-size: 19px;
    font-weight: 700;
    line-height: 1.25;
    color: #2f3a4b;
    transition: color 0.18s ease;

    small {
      margin-right: 1px;
      font-size: 12px;
      font-weight: 600;
    }
  }

  .package-coins {
    display: inline-flex;
    align-items: baseline;
    gap: 2px;
    color: #6b7890;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.3;

    small {
      font-size: 10px;
      font-weight: 400;
      color: #98a3b4;
    }
  }

  .package-unit {
    font-size: 10px;
    color: #a0aabb;
    line-height: 1.3;
    white-space: nowrap;
  }

  .package-desc {
    font-size: 9px;
    color: #94a3b8;
    line-height: 1.3;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }

  .package-check {
    position: absolute;
    top: 5px;
    right: 5px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #6b82f4;
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    opacity: 0;
    transform: scale(0.6);
    transition: all 0.18s ease;
  }

  .pay-way-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .pay-way-item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 46px;
    padding: 0 12px;
    border: 1.5px solid #e5ebf5;
    border-radius: 11px;
    background: #fff;
    color: #4b5563;
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.18s ease;

    img {
      width: 22px;
      height: 22px;
      object-fit: contain;
    }
    &:hover {
      border-color: #b9c9fb;
    }
    &.active {
      border-color: #6b82f4;
      background: #f4f7ff;
      color: #3e5bd8;
      font-weight: 600;
    }
    &.active .way-check {
      opacity: 1;
    }
  }

  .way-check {
    position: absolute;
    top: 5px;
    right: 6px;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #6b82f4;
    color: #fff;
    font-size: 9px;
    font-style: normal;
    font-weight: 700;
    opacity: 0;
    transition: opacity 0.18s ease;
  }

  .pay-summary-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 14px;
    border: 1px solid #e3eaf8;
    border-radius: 14px;
    background: linear-gradient(135deg, #f7f9ff 0%, #fbfcff 100%);
  }

  .pay-summary-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .summary-row {
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-size: 12px;
    line-height: 1.4;
    color: #7b8799;

    strong {
      font-size: 17px;
      color: #e0522f;
      line-height: 1.2;
    }
    .summary-coins {
      font-size: 13px;
      color: #4864e0;
    }
  }

  .pay-submit-btn {
    flex-shrink: 0;
    min-width: 168px;
    height: 42px;
    border: none;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    background: linear-gradient(135deg, #667eea 0%, #7c5ce6 100%);
    box-shadow: 0 6px 14px rgba(102, 126, 234, 0.28);

    &:hover:not(.is-disabled) {
      opacity: 0.92;
    }
    &.is-disabled {
      background: #cfd6e6;
      box-shadow: none;
    }
  }

  @media screen and (max-width: 640px) {
    .coin-hero {
      padding: 12px 14px;
      .coin-hero-value {
        font-size: 24px;
      }
      .coin-hero-right {
        font-size: 10px;
      }
    }

    .buy-section {
      padding: 12px;
    }

    .package-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .package-card {
      min-height: 82px;
    }

    .pay-summary-bar {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
    }

    .pay-submit-btn {
      width: 100%;
    }
  }

  @media screen and (max-width: 380px) {
    .package-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
