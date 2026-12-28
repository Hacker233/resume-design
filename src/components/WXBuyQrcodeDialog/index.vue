<template>
  <!-- 二维码付费弹窗 -->
  <el-dialog
    class="pay-qrcode-dialog"
    :model-value="dialogWXQrcodeVisible"
    width="420px"
    :show-close="false"
    :close-on-click-modal="false"
    append-to-body
    @open="handleOpen"
    @close="handleClose"
  >
    <div class="qrcode-box">
      <p class="subject">{{ displaySubject }}</p>
      <p class="totalAmount">￥{{ displayAmount.toFixed(2) }} </p>
      <div v-loading="loading" class="qrcode-wrapper">
        <qrcode-vue :value="qrCodeLink" :size="300" level="H" foreground="#333" />
        <!-- 二维码失效遮罩层 -->
        <div v-if="orderIsFail" class="qrcode-fail">订单已失效</div>
      </div>

      <div class="countdown-box">
        <span v-if="!orderIsFail">
          （请使用微信在3分钟内完成支付：<span v-if="m < 10">0</span>{{ m }}:<span v-if="s < 10"
            >0</span
          >{{ s }}）</span
        >
        <span v-else>（订单已失效）</span>
      </div>

      <div class="manual-check-row">
        <el-button text type="primary" size="small" @click="getOrderInfo">我已支付，刷新状态</el-button>
      </div>

      <el-button class="cancel-order" @click="cancelOrder">取消订单</el-button>

      <div class="wx-tip">请使用微信扫码支付</div>
    </div>
    <template #footer> </template>
  </el-dialog>
</template>

<script lang="ts" setup>
  import { onBeforeUnmount, ref, watch } from 'vue';
  import {
    createPayOrderAsync,
    queryPayOrderAsync,
    cancelPayOrderAsync
  } from '@/http/api/pay';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import appStore from '@/store';
  import { ElMessage } from 'element-plus';
  import QrcodeVue from 'qrcode.vue';

  const emit = defineEmits(['update:modelValue', 'paySuccess', 'cancel']);

  interface TDialog {
    modelValue: boolean;
    productCode?: string;
    totalAmount?: number;
    subject?: string;
    orderType?: number;
    options?: any;
    payType?: string;
    membershipType?: string;
  }

  const props = withDefaults(defineProps<TDialog>(), {
    modelValue: false,
    productCode: '',
    totalAmount: 0,
    payType: 'wxpay',
    subject: '购买简币',
    orderType: 1,
    options: () => ({}),
    membershipType: ''
  });

  const dialogWXQrcodeVisible = ref(props.modelValue);
  const orderIsFail = ref<boolean>(false);
  const outTradeNo = ref<string>('');
  const loading = ref<boolean>(true);
  const paySuccessHandled = ref<boolean>(false);
  const qrCodeLink = ref<string>('');
  const displayAmount = ref<number>(Number(props.totalAmount) || 0);
  const displaySubject = ref<string>(props.subject || '');
  const m = ref<number>(2);
  const s = ref<number>(59);
  let settime: any = '';
  let orderTime: any = '';

  const clearTimers = () => {
    if (orderTime) {
      clearInterval(orderTime);
      orderTime = '';
    }
    if (settime) {
      clearInterval(settime);
      settime = '';
    }
  };

  watch(
    () => props.modelValue,
    (newVal) => {
      dialogWXQrcodeVisible.value = newVal;
      if (newVal) {
        loading.value = true;
        outTradeNo.value = '';
        qrCodeLink.value = '';
        orderIsFail.value = false;
        paySuccessHandled.value = false;
        displayAmount.value = Number(props.totalAmount) || 0;
        displaySubject.value = props.subject || '';
      }
    }
  );
  watch(dialogWXQrcodeVisible, (newVal) => {
    emit('update:modelValue', newVal);
  });

  const startCountdown = () => {
    clearTimers();
    m.value = 2;
    s.value = 59;
    settime = setInterval(() => {
      s.value = s.value - 1;
      if (s.value === 0) {
        if (m.value > 0) {
          m.value = m.value - 1;
          s.value = 60;
        } else {
          orderIsFail.value = true;
          if (settime) {
            clearInterval(settime);
            settime = '';
          }
          if (orderTime) {
            clearInterval(orderTime);
            orderTime = '';
          }
        }
      }
    }, 1000);
  };

  const closeDialog = (fromDialogEvent = false) => {
    dialogWXQrcodeVisible.value = false;
    clearTimers();
    if (!fromDialogEvent) emit('cancel');
  };

  const handleClose = () => {
    closeDialog(true);
  };

  const getOrderQrcode = async () => {
    loading.value = true;
    if (!props.productCode) {
      ElMessage.error('缺少商品信息，请刷新页面后重试');
      loading.value = false;
      closeDialog();
      return;
    }
    try {
      const data = await createPayOrderAsync({
        productCode: props.productCode,
        channel: 'yipay',
        payType: props.payType || 'wxpay'
      });
      const res = normalizeApiResponse(data);
      if (res.status === 200 && res.data?.qrCode) {
        qrCodeLink.value = res.data.qrCode;
        outTradeNo.value = res.data.orderNo || '';
        displayAmount.value = Number(res.data.amount ?? props.totalAmount) || 0;
        displaySubject.value = res.data.productName || props.subject || '';
        loading.value = false;
      } else {
        ElMessage.error(res.message || '获取支付二维码失败');
        loading.value = false;
        closeDialog();
      }
    } catch (error: any) {
      ElMessage.error(
        error?.response?.data?.message || error?.message || '获取支付二维码失败'
      );
      loading.value = false;
      closeDialog();
    }
  };

  const handleOpen = () => {
    clearTimers();
    orderIsFail.value = false;
    paySuccessHandled.value = false;
    getOrderQrcode();
    startCountdown();
    orderTime = setInterval(() => {
      getOrderInfo();
    }, 3000);
  };

  const { getUserIntegralTotal, getAndUpdateUserInfo } = appStore.useUserInfoStore;
  const getOrderInfo = async () => {
    if (!outTradeNo.value || paySuccessHandled.value) return;
    try {
      const data = await queryPayOrderAsync(outTradeNo.value);
      const res = normalizeApiResponse(data);
      if (res.status !== 200 || !res.data) return;
      const order = res.data;
      if (order.status === 'closed' || order.status === 'refunded') {
        orderIsFail.value = true;
        clearTimers();
        return;
      }
      if (order.status === 'fulfilled' || order.fulfilled === true) {
        if (paySuccessHandled.value) return;
        paySuccessHandled.value = true;
        dialogWXQrcodeVisible.value = false;
        outTradeNo.value = '';
        clearTimers();
        ElMessage.success('支付成功');
        await Promise.allSettled([getAndUpdateUserInfo(), getUserIntegralTotal()]);
        emit('paySuccess', order);
      }
    } catch (error) {
      // 轮询失败保持当前弹窗
    }
  };

  const cancelOrder = async () => {
    const orderNo = outTradeNo.value;
    clearTimers();
    if (orderNo) {
      try {
        await cancelPayOrderAsync(orderNo);
      } catch (error) {
        // 忽略取消失败
      }
      outTradeNo.value = '';
    }
    closeDialog();
  };

  onBeforeUnmount(() => {
    clearTimers();
  });
</script>

<style lang="scss" scoped>
  .qrcode-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    border-radius: 10px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    background-color: #ffffff;
    text-align: center;
    background: #fff;
    border-radius: 15px;
    box-shadow: 0 5px 15px 0 #ddd;
    overflow: hidden;
    padding-top: 30px;

    .qrcode-wrapper {
      position: relative;
      width: 300px;
      height: 300px;
      overflow: hidden;
      margin-bottom: 15px;
      transition: transform 0.3s;

      .qrcode-fail {
        width: 100%;
        height: 100%;
        font-size: 16px;
        background-color: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        top: 0;
        left: 0;
        backdrop-filter: blur(2px);
        border-radius: 10px;
        color: #ff4d4f;
      }
    }
    .subject {
      font-size: 16px;
      color: #000;
    }
    .totalAmount {
      font-size: 40px;
      margin: 10px;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }

  .countdown-box {
    font-size: 14px;
    color: #e6a23c;
    margin-top: 15px;
    font-weight: bold;
  }
  .manual-check-row {
    margin-top: 6px;
  }
  .wx-tip {
    font-size: 16px;
    width: 100%;
    background: #222;
    color: #fff;
    padding: 20px;
    letter-spacing: 1px;
  }

  .cancel-order {
    height: 40px;
    font-size: 16px;
    margin: 20px 0;
    letter-spacing: 1px;
    background-color: #f56c6c;
    color: white;
    border: none;
    border-radius: 5px;
    transition: background-color 0.3s;

    &:hover {
      background-color: #ff7875;
    }
  }
</style>
<style lang="scss">
  // 弹窗样式
  .pay-qrcode-dialog {
    padding: 30px 0 0 0;
    box-shadow: 0 5px 15px 0 #ddd;
    border-radius: 18px;
    .el-dialog__header {
      display: none !important;
    }
    .el-dialog__footer {
      display: none !important;
    }
    .el-dialog__body {
      padding: 0 !important;
    }
  }
</style>
