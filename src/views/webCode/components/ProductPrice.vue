<template>
  <div class="product-price-box">
    <!-- 动态渲染权益卡片 -->
    <div v-for="(plan, index) in displayPlans" :key="plan.productCode || plan.title" class="card">
      <div class="top" :style="{ backgroundColor: plan.buttonColor }">
        <h3>{{ plan.title }}</h3>
        <div :class="['price-box', { 'price-pay': index !== 0 }]">
          <span>￥</span>
          <p>{{ plan.price }}</p>
        </div>
        <div class="button button-pay" @click="handleButtonClick(plan)">
          {{ plan.buttonText }}
        </div>
      </div>
      <div class="center">
        <ul>
          <li v-for="(feature, i) in plan.features" :key="i">
            {{ feature.text }}
            <template v-if="feature.desc">
              <span>{{ feature.desc }}</span>
            </template>
            <template v-else>
              <svg-icon
                v-if="feature.included"
                icon-name="icon-duigou_kuai"
                color="#2ddd9d"
                size="22px"
              />
              <svg-icon v-else icon-name="icon-shanchu_huaban" color="#333" size="16px" />
            </template>
          </li>
        </ul>
      </div>
      <div class="bottom">
        <p>{{ plan.bottomText }}</p>
        <span v-if="plan.bottomDesc">{{ plan.bottomDesc }}</span>
      </div>
    </div>

    <!-- 确认购买源码版本 -->
    <el-dialog v-model="planDialogVisible" class="pay-dialog-wrapper source-pay-dialog" width="480px" destroy-on-close>
      <div class="source-plan-summary">
        <div class="source-plan-info">
          <h3>{{ currentPlan?.title }}</h3>
          <p>{{ currentPlan?.bottomDesc || currentPlan?.bottomText }}</p>
        </div>
        <div class="source-plan-price">
          <span>￥</span>{{ currentPlan?.price }}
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
          <span>支付宝</span>
        </div>
        <div
          class="source-payway"
          :class="{ active: payChannel === 'wxpay' }"
          @click="payChannel = 'wxpay'"
        >
          <img src="@/assets/images/pay/wxpay.png" alt="微信支付" />
          <span>微信支付</span>
        </div>
      </div>
      <p class="source-pay-tip">
        支付成功后系统会自动生成源码授权记录并赠送对应会员；请凭订单号添加作者微信领取源码包、数据库与部署文档。
      </p>
      <el-button type="primary" size="large" class="source-pay-submit" @click="confirmSourcePay">
        立即支付 ￥{{ currentPlan?.price }}
      </el-button>
    </el-dialog>

    <!-- 支付宝扫码 -->
    <buy-qr-code-dialog
      :model-value="qrVisible"
      :product-code="currentPlan?.productCode || ''"
      :total-amount="currentPlan?.price || 0"
      :subject="sourceSubject"
      @pay-success="handleSourcePaySuccess"
      @cancel="qrVisible = false"
    ></buy-qr-code-dialog>

    <!-- 微信扫码 -->
    <w-x-buy-qr-code-dialog
      :model-value="wxVisible"
      :product-code="currentPlan?.productCode || ''"
      :total-amount="currentPlan?.price || 0"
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
          请添加作者微信 <strong>LHQfighting</strong>（备注订单号），领取源码包与部署文档。
        </p>
        <el-button type="primary" @click="successVisible = false">我知道了</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { pricePlans } from './pricePlans';
  import type { PricePlan } from './pricePlans';
  import BuyQrCodeDialog from '@/components/BuyQrcodeDialog/index.vue';
  import WXBuyQrCodeDialog from '@/components/WXBuyQrcodeDialog/index.vue';
  import { getPayProductsAsync } from '@/http/api/pay';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const serverProducts = ref<any[]>([]);
  const displayPlans = computed<PricePlan[]>(() =>
    pricePlans.map((plan) => {
      if (!plan.productCode) return plan;
      const product = serverProducts.value.find(
        (item: any) => item.code === plan.productCode
      );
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
  onMounted(loadServerProducts);

  const planDialogVisible = ref(false);
  const qrVisible = ref(false);
  const wxVisible = ref(false);
  const successVisible = ref(false);
  const payChannel = ref<'zfb' | 'wxpay'>('zfb');
  const currentPlan = ref<PricePlan | null>(null);
  const lastOrder = ref<any>(null);
  const sourceSubject = computed(
    () => `购买源码-${currentPlan.value?.title || '源码'}`
  );

  const handleButtonClick = (plan: PricePlan) => {
    if (plan.title === '免费版') {
      window.open('https://github.com/Hacker233/resume-design', '_blank');
      return;
    }
    if (!plan.productCode) return;
    currentPlan.value = plan;
    payChannel.value = 'zfb';
    planDialogVisible.value = true;
  };

  const confirmSourcePay = () => {
    if (!currentPlan.value?.productCode) return;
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
  };
</script>
<style lang="scss" scoped>
  .product-price-box {
    display: flex;
    justify-content: center;
    margin: 60px 0 150px 0;
    .card {
      width: 330px;
      min-height: 500px;
      background-color: #ffffff;
      box-shadow: 0px 5px 4px 0px rgba(74, 75, 77, 0.08);
      border-radius: 6px;
      flex-shrink: 0;
      margin: 0 20px;
      overflow: hidden;
      transition: all 0.3s;
      &:hover {
        box-shadow: 5px 5px 20px rgba(203, 205, 211, 0.5);
      }
      .top {
        width: 100%;
        height: 250px;
        padding: 30px 0;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        opacity: 0.8;
        h3 {
          margin: 0;
          color: #202327;
          font-size: 24px;
          text-align: center;
          letter-spacing: 1px;
          font-weight: 400;
        }
        .price-box {
          display: flex;
          justify-content: center;
          align-items: flex-end;
          color: #6d7581;
          font-weight: 600;

          span {
            font-size: 18px;
            padding-bottom: 5px;
          }
          p {
            font-size: 42px;
            letter-spacing: 1px;
          }
        }

        .price-pay {
          color: #fff;
          font-weight: 600;
        }
        .button {
          width: 110px;
          height: 40px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
          letter-spacing: 2px;
          font-size: 14px;
          border-radius: 50px;
          cursor: pointer;
          user-select: none;
        }
        .button-free {
          color: #574537;
          background-color: #e0e7f1;
          cursor: not-allowed;
        }
        .button-pay {
          color: #574537;
          background-color: #fff;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s;
          &:hover {
            opacity: 0.8;
          }
        }
      }
      .color-1 {
        background-color: #ecf1f9;
      }
      .color-2 {
        background-color: #6ed6bd;
      }
      .color-3 {
        background-color: #9a95eb;
      }
      .color-4 {
        background-color: #bd9772;
      }

      .center {
        width: 100%;
        padding: 10px 30px;
        ul {
          display: flex;
          flex-direction: column;
          li {
            position: relative;
            display: flex;
            align-items: center;
            line-height: 40px;
            color: #5f656f;
            justify-content: center;
            font-size: 14px;
            .svg-icon {
              position: absolute;
              right: 0;
              top: 50%;
              transform: translate(0, -50%);
            }
            span {
              position: absolute;
              right: 0;
              top: 50%;
              transform: translate(0, -50%);
            }
          }
        }
      }

      .bottom {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        border-top: 1px solid #eee;
        height: 80px;
        p {
          font-size: 16px;
          font-weight: bold;
          letter-spacing: 1px;
        }
        span {
          display: inline-block;
          text-align: justify;
          font-size: 12px;
          color: #727272;
          margin-top: 10px;
          padding: 0 20px;
          line-height: 1.5;
        }
      }
    }

    .pay-img-box {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      margin-bottom: 20px;
      img {
        width: 300px;
        height: 420px;
        border-radius: 5px;
        box-shadow: 0px 16px 22px 2px rgb(0 37 58 / 10%);
      }
    }
    .pay-tips {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      p {
        line-height: 2;
      }
      .vx {
        font-size: 16px;
        font-weight: 600;
      }
    }
  }

  @media screen and (max-width: 1024px) {
    .product-price-box {
      flex-wrap: wrap;
      margin: 30px 0 60px;

      .card {
        width: calc(50% - 16px);
        max-width: 420px;
        margin: 0 8px 16px;
      }
    }
  }

  @media screen and (max-width: 640px) {
    .product-price-box {
      flex-direction: column;
      align-items: center;
      margin: 20px 0 40px;

      .card {
        width: calc(100% - 24px);
        max-width: 460px;
        min-height: auto;
        margin: 0 0 14px;
      }
    }
  }

  .source-pay-dialog {
    max-width: calc(100vw - 24px);
    .el-dialog__body {
      padding-top: 8px;
    }
  }

  .source-plan-summary {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding: 14px 16px;
    border-radius: 12px;
    background: linear-gradient(135deg, #f5f9ff, #f7fbf8);
    border: 1px solid #e6eefb;

    .source-plan-info {
      min-width: 0;
      h3 {
        margin: 0 0 6px;
        font-size: 17px;
        color: #1f2937;
      }
      p {
        margin: 0;
        font-size: 12px;
        line-height: 1.6;
        color: #6b7280;
      }
    }
    .source-plan-price {
      flex-shrink: 0;
      font-size: 26px;
      font-weight: 700;
      color: #e45b3c;
      span {
        font-size: 14px;
        margin-right: 2px;
      }
    }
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
      font-weight: 600;
      color: #4b5563;
    }
    .source-payway {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border: 1.5px solid #e5e7eb;
      border-radius: 10px;
      cursor: pointer;
      font-size: 13px;
      color: #374151;
      img {
        width: 22px;
        height: 22px;
        object-fit: contain;
      }
      &.active {
        border-color: #6e8cff;
        background: #f2f6ff;
        color: #3158c9;
        font-weight: 600;
      }
    }
  }

  .source-pay-tip {
    margin: 14px 0 16px;
    padding: 10px 12px;
    border-radius: 9px;
    background: #fff8ec;
    color: #8a5b13;
    font-size: 12px;
    line-height: 1.6;
  }

  .source-pay-submit {
    width: 100%;
    border-radius: 10px;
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
    }
  }

</style>
