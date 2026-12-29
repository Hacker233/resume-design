<template>
  <div class="my-integral-box">
    <!-- 资产头部 -->
    <div class="asset-hero">
      <div class="asset-hero-glow"></div>
      <div class="asset-hero-main">
        <span class="asset-label">我的简币余额</span>
        <div class="asset-value">
          <span>{{ appStore.useUserInfoStore.userIntegralInfo.integralTotal }}</span>
          <img width="26" src="@/assets/images/jianB.png" alt="简币" />
        </div>
        <p>简币可用于 AI 简历生成、简历诊断、导出与资源下载等功能</p>
      </div>
      <div class="asset-hero-actions">
        <button class="asset-btn primary" type="button" @click="switchTab('buyIntegral')">
          充值简币
        </button>
        <button class="asset-btn ghost" type="button" @click="openGetDialog">
          如何获取简币
        </button>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="asset-quick-grid">
      <button class="quick-card" type="button" @click="switchTab('integralLog')">
        <span class="quick-icon">📒</span>
        <div>
          <strong>简币明细</strong>
          <small>查看每一笔收入与支出记录 →</small>
        </div>
      </button>
      <button class="quick-card" type="button" @click="switchTab('orderList')">
        <span class="quick-icon">🧾</span>
        <div>
          <strong>我的订单</strong>
          <small>查看历史购买与支付记录 →</small>
        </div>
      </button>
      <button
        v-config:open_invite_register
        class="quick-card"
        type="button"
        @click="openInvitationDialog"
      >
        <span class="quick-icon">🎁</span>
        <div>
          <strong>邀请有奖</strong>
          <small>邀请好友注册，双方获得简币奖励 →</small>
        </div>
      </button>
    </div>

    <!-- 标签内容 -->
    <div class="asset-tabs-card">
      <el-tabs v-model="activeName" class="integral-tabs" @tab-change="handleChange">
        <el-tab-pane label="简币概览" name="myIntegral">
          <div class="overview-panel">
            <div class="overview-card">
              <div class="overview-icon">💰</div>
              <div>
                <h4>当前可用简币</h4>
                <p>{{ appStore.useUserInfoStore.userIntegralInfo.integralTotal || 0 }} 简币</p>
              </div>
              <el-button type="primary" round @click="switchTab('buyIntegral')">
                去充值
              </el-button>
            </div>
            <div
              v-config:open_invite_register
              class="overview-card invite-card"
            >
              <div class="overview-icon">🎉</div>
              <div>
                <h4>邀请好友注册</h4>
                <p>邀请好友注册，双方都能获得简币奖励</p>
              </div>
              <el-button round @click="openInvitationDialog">立即邀请</el-button>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="充值简币" name="buyIntegral">
          <div class="buy-integral-container">
            <buy-integral></buy-integral>
          </div>
        </el-tab-pane>

        <el-tab-pane label="简币明细" name="integralLog">
          <div v-if="!isShowSkeleton">
            <div v-if="integralList.length" class="integral-log-box">
              <div class="log-list">
                <div v-for="(item, index) in integralList" :key="index" class="log-item">
                  <span class="log-type-dot" :class="item.integral_value > 0 ? 'is-add' : 'is-sub'">
                    {{ item.integral_value > 0 ? '+' : '-' }}
                  </span>
                  <div class="log-item-left">
                    <span class="log-reason">{{ item.integral_reason }}</span>
                    <span class="log-time">{{ formatListDate(item.createDate) }}</span>
                  </div>
                  <div
                    :class="[
                      'log-value',
                      { 'add-integral': item.integral_value > 0 },
                      { 'sub-integral': item.integral_value < 0 }
                    ]"
                  >
                    <span class="value-text">{{ getFormatIntegral(item.integral_value) }}</span>
                    <img src="@/assets/images/jianB.png" alt="" />
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="audit-no-data-box">
              <no-data-vue width="180px" height="180px"></no-data-vue>
              <p class="no-data-text">暂无交易记录</p>
            </div>
          </div>
          <el-skeleton v-else :rows="5" animated />

          <Pagination
            v-if="total > limit"
            :limit="limit"
            :total="total"
            :current-page="currentPage"
            @handle-current-change="handleCurrentChange"
          ></Pagination>
        </el-tab-pane>

        <el-tab-pane label="我的订单" name="orderList">
          <div class="order-list-container">
            <order-list></order-list>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <pay-integral-dialog
      :dialog-get-integral-visible="dialogGetIntegralVisible"
      title="如何获取简币"
      @cancle="cancleDialog"
      @confirm="cancleDialog"
    ></pay-integral-dialog>

    <invitation-dialog
      :dialog-invitation-visible="dialogInvitationVisible"
      @cancle="cancleInvitationDialog"
    ></invitation-dialog>
  </div>
</template>

<script lang="ts" setup>
  import { getUserIntegralLogsAsync } from '@/http/api/integral';
  import appStore from '@/store';
  import { formatListDate } from '@/utils/common';
  import NoDataVue from '@/components/NoData/NoData.vue';
  import BuyIntegral from '@/components/BuyIntegral/BuyIntegral.vue';
  import OrderList from './components/OrderList.vue';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const route = useRoute();
  const router = useRouter();
  const validTabs = ['myIntegral', 'buyIntegral', 'integralLog', 'orderList'];
  const activeName = ref(
    validTabs.includes(String(route.query.tab || '')) ? String(route.query.tab) : 'myIntegral'
  );
  const handleChange = (name: any) => {
    if (name) activeName.value = String(name);
    router.replace({ path: route.path, query: { ...route.query, tab: activeName.value } });
  };
  const switchTab = (tab: string) => {
    activeName.value = tab;
    handleChange(tab);
  };

  const { getUserIntegralTotal } = appStore.useUserInfoStore;
  const { token } = appStore.useTokenStore;
  if (token) {
    getUserIntegralTotal();
  }

  const integralList = ref<Array<any>>([]);
  const page = ref<number>(1);
  const limit = ref<number>(8);
  const total = ref<number>(0);
  const currentPage = ref<number>(1);
  const isShowSkeleton = ref<boolean>(true);
  const getUserIntegralLogs = async () => {
    const params = { page: page.value, limit: limit.value };
    const data = await getUserIntegralLogsAsync(params);
    const res = normalizeApiResponse(data);
    if (res.status === 200 && res.data) {
      integralList.value = res.data.list || [];
      total.value = res.data.page?.count || 0;
      currentPage.value = res.data.page?.currentPage || 1;
      isShowSkeleton.value = false;
    } else {
      isShowSkeleton.value = false;
      ElMessage.error(res.message || '获取简币记录失败');
    }
  };
  getUserIntegralLogs();

  const handleCurrentChange = (current: number) => {
    page.value = current;
    getUserIntegralLogs();
  };

  const getFormatIntegral = (value: number) => (value > 0 ? '+' + value : String(value));

  const dialogGetIntegralVisible = ref<boolean>(false);
  const openGetDialog = () => {
    dialogGetIntegralVisible.value = true;
  };
  const cancleDialog = () => {
    dialogGetIntegralVisible.value = false;
  };

  const dialogInvitationVisible = ref<boolean>(false);
  const openInvitationDialog = () => {
    dialogInvitationVisible.value = true;
  };
  const cancleInvitationDialog = () => {
    dialogInvitationVisible.value = false;
  };
</script>

<style lang="scss" scoped>
  .my-integral-box {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .asset-hero {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      padding: 22px 24px;
      border-radius: 18px;
      background: linear-gradient(135deg, #2b3fa8 0%, #4b57d6 52%, #6d4cd8 100%);
      color: #ffffff;
      overflow: hidden;
      box-shadow: 0 16px 34px rgba(43, 63, 168, 0.2);

      .asset-hero-glow {
        position: absolute;
        right: -50px;
        top: -100px;
        width: 220px;
        height: 220px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(125, 211, 252, 0.42), transparent 68%);
        pointer-events: none;
      }

      .asset-hero-main {
        position: relative;
        z-index: 1;
        min-width: 0;
      }

      .asset-label {
        font-size: 12px;
        color: rgba(229, 238, 255, 0.82);
      }

      .asset-value {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 4px 0 6px;

        span {
          font-size: 38px;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -1px;
        }

        img {
          vertical-align: middle;
        }
      }

      p {
        margin: 0;
        font-size: 12px;
        line-height: 1.6;
        color: rgba(229, 238, 255, 0.82);
      }

      .asset-hero-actions {
        position: relative;
        z-index: 1;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        flex-shrink: 0;
      }

      .asset-btn {
        height: 38px;
        padding: 0 16px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.26);
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          background: rgba(255, 255, 255, 0.22);
        }

        &.primary {
          border-color: transparent;
          background: #ffffff;
          color: #2b3fa8;
        }
      }
    }

    .asset-quick-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;

      .quick-card {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 13px;
        border: 1px solid #e8eef6;
        background: #ffffff;
        text-align: left;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          border-color: #c6d2f5;
          box-shadow: 0 8px 18px rgba(31, 45, 86, 0.06);
          transform: translateY(-1px);
        }

        .quick-icon {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: #f1f5ff;
          font-size: 16px;
        }

        div {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }

        strong {
          font-size: 13px;
          color: #162033;
        }

        small {
          font-size: 11px;
          color: #8a97a8;
          line-height: 1.45;
        }
      }
    }

    .asset-tabs-card {
      padding: 6px 16px 16px;
      border-radius: 16px;
      border: 1px solid #e8eef6;
      background: #ffffff;
    }

    .integral-tabs {
      :deep(.el-tabs__header) {
        margin-bottom: 16px;
      }

      :deep(.el-tabs__nav-wrap::after) {
        height: 1px;
        background: #eef2f7;
      }

      :deep(.el-tabs__item) {
        height: 44px;
        font-size: 13px;
        font-weight: 600;
        color: #7c8aa0;

        &.is-active {
          color: #4457d6;
        }
      }

      :deep(.el-tabs__active-bar) {
        background: linear-gradient(90deg, #4457d6, #7c5ce6);
        height: 3px;
        border-radius: 3px;
      }
    }

    .overview-panel {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;

      .overview-card {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        border-radius: 14px;
        border: 1px solid #e8eef6;
        background: #fbfcff;

        .overview-icon {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          background: #eef3ff;
          font-size: 18px;
        }

        > div:not(.overview-icon) {
          flex: 1;
          min-width: 0;
        }

        h4 {
          margin: 0 0 4px;
          font-size: 13px;
          color: #162033;
        }

        p {
          margin: 0;
          font-size: 12px;
          line-height: 1.55;
          color: #7c8aa0;
        }

        &.invite-card {
          background: linear-gradient(135deg, #fffbeb, #fff8e8);
          border-color: #f5e3b8;

          .overview-icon {
            background: #ffffff;
          }
        }
      }
    }

    .integral-log-box {
      .log-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .log-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 11px 12px;
        border-radius: 12px;
        border: 1px solid #eef2f7;
        background: #fbfcff;

        .log-type-dot {
          width: 28px;
          height: 28px;
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 800;

          &.is-add {
            background: #e8faf3;
            color: #0f9d6f;
          }

          &.is-sub {
            background: #fff1f1;
            color: #e15b5b;
          }
        }

        .log-item-left {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .log-reason {
          font-size: 12.5px;
          font-weight: 600;
          color: #334155;
          word-break: break-word;
        }

        .log-time {
          font-size: 11px;
          color: #94a3b8;
        }

        .log-value {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 15px;
          font-weight: 800;

          img {
            width: 16px;
            height: 16px;
          }

          &.add-integral {
            color: #0f9d6f;
          }

          &.sub-integral {
            color: #e15b5b;
          }
        }
      }
    }

    .audit-no-data-box {
      padding: 40px 0;
      text-align: center;

      .no-data-text {
        margin: 10px 0 0;
        font-size: 13px;
        color: #94a3b8;
      }
    }

    .order-list-container {
      min-width: 0;
    }
  }

  @media screen and (max-width: 900px) {
    .my-integral-box {
      .asset-quick-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .overview-panel {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  }

  @media screen and (max-width: 768px) {
    .my-integral-box {
      gap: 12px;

      .asset-hero {
        flex-direction: column;
        align-items: flex-start;
        padding: 18px;

        .asset-value span {
          font-size: 32px;
        }

        .asset-hero-actions {
          width: 100%;

          .asset-btn {
            flex: 1;
          }
        }
      }

      .asset-quick-grid {
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;

        .quick-card {
          padding: 10px 12px;
        }
      }

      .asset-tabs-card {
        padding: 2px 10px 12px;
        border-radius: 14px;
      }

      .integral-tabs {
        :deep(.el-tabs__item) {
          padding: 0 10px;
          height: 40px;
          font-size: 12px;
        }
      }

      .overview-panel .overview-card {
        flex-wrap: wrap;
        padding: 14px;

        :deep(.el-button) {
          width: 100%;
        }
      }
    }
  }
</style>
