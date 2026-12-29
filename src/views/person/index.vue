<template>
  <div class="person-page">
    <!-- 顶部概览 -->
    <div class="person-hero">
      <div class="hero-grid"></div>
      <div class="hero-glow hero-glow-a"></div>
      <div class="hero-glow hero-glow-b"></div>
      <div class="hero-inner">
        <div class="hero-copy">
          <button class="hero-back" @click="goHome">
            <span>←</span> 返回首页
          </button>
          <h1>{{ userInfo?.name || '个人中心' }}，欢迎回来</h1>
          <p>管理你的简历、会员资产、源码授权与账号安全</p>
        </div>
        <div class="hero-stats">
          <button v-if="!isAllFree" class="hero-stat" @click="goIntegral">
            <span class="stat-label">简币余额</span>
            <strong>{{ integralTotal }}</strong>
            <small>查看资产明细 →</small>
          </button>
          <button class="hero-stat" @click="goSourceLicense">
            <span class="stat-label">源码授权</span>
            <strong :class="{ 'is-muted': !sourceSummary.hasLicense }">
              {{ sourceSummary.hasLicense ? sourceSummary.label : '未开通' }}
            </strong>
            <small>{{ sourceSummary.detail }} →</small>
          </button>
          <button v-if="!isAllFree" class="hero-stat" @click="goMembership">
            <span class="stat-label">会员状态</span>
            <strong :class="{ 'is-muted': !isActiveMember }">{{ membershipLabel }}</strong>
            <small>{{ isActiveMember ? '查看会员权益 →' : '开通 / 续费会员 →' }}</small>
          </button>
        </div>
      </div>
    </div>

    <!-- 主体 -->
    <div class="person-main">
      <LeftCardVue />
      <RightContentVue />
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { storeToRefs } from 'pinia';
  import appStore from '@/store';
  import LeftCardVue from './components/LeftCard.vue';
  import RightContentVue from './components/RightContent.vue';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';
  import { getMySourceLicenseAsync } from '@/http/api/sourceLicense';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const router = useRouter();
  const { userInfo, userIntegralInfo } = storeToRefs(appStore.useUserInfoStore);
  const { getAndUpdateUserInfo, getUserIntegralTotal } =
    appStore.useUserInfoStore;
  const { isActiveMember, isAllFree, membershipInfo } = useMembershipAccess();

  const sourceSummary = ref({
    hasLicense: false,
    label: '',
    detail: '查看源码授权'
  });

  const integralTotal = computed(
    () => Number(userIntegralInfo.value?.integralTotal || 0)
  );
  const membershipLabel = computed(() => {
    if (!membershipInfo.value?.hasMembership) return '未开通';
    if (membershipInfo.value.type === 'lifetime') return '永久会员';
    if (Number(membershipInfo.value.daysRemaining) > 0) {
      return `剩余 ${membershipInfo.value.daysRemaining} 天`;
    }
    return '已过期';
  });

  const loadSourceSummary = async () => {
    if (!localStorage.getItem('token')) return;
    try {
      const res = normalizeApiResponse(await getMySourceLicenseAsync());
      const entitlement = res.data?.entitlement;
      if (entitlement?.hasLicense) {
        sourceSummary.value = {
          hasLicense: true,
          label: entitlement.tierLabel || '已授权',
          detail: entitlement.lifetime
            ? '永久更新 · 查看授权与下载'
            : entitlement.updateEligible
              ? `更新至 ${entitlement.updateUntil || '长期'} · 查看授权`
              : `更新已于 ${entitlement.updateUntil || '-'} 到期`
        };
      } else {
        sourceSummary.value = {
          hasLicense: false,
          label: '未开通',
          detail: '查看源码授权'
        };
      }
    } catch (error) {
      sourceSummary.value = {
        hasLicense: false,
        label: '未开通',
        detail: '查看源码授权'
      };
    }
  };

  onMounted(() => {
    getAndUpdateUserInfo();
    if (!isAllFree.value) {
      getUserIntegralTotal();
    }
    loadSourceSummary();
  });

  const goHome = () => router.push('/');
  const goIntegral = () => router.push('/person/personIntegral');
  const goSourceLicense = () => router.push('/person/sourceLicense');
  const goMembership = () => router.push('/membership');
</script>

<style lang="scss" scoped>
  .person-page {
    min-height: 100vh;
    padding-bottom: 60px;
    background: #f4f7fb;
  }

  .person-hero {
    position: relative;
    min-height: 240px;
    padding: 34px 0 86px;
    overflow: hidden;
    color: #ffffff;
    background: linear-gradient(135deg, #263b8f 0%, #4457d6 44%, #6f4de0 100%);

    .hero-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
      background-size: 36px 36px;
      mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.85), transparent 95%);
      pointer-events: none;
    }

    .hero-glow {
      position: absolute;
      border-radius: 50%;
      filter: blur(70px);
      pointer-events: none;
    }

    .hero-glow-a {
      width: 360px;
      height: 360px;
      right: 4%;
      top: -140px;
      background: rgba(56, 189, 248, 0.32);
    }

    .hero-glow-b {
      width: 320px;
      height: 320px;
      left: 8%;
      bottom: -180px;
      background: rgba(167, 139, 250, 0.35);
    }
  }

  .hero-inner {
    position: relative;
    z-index: 1;
    width: 1200px;
    max-width: calc(100% - 32px);
    margin: 0 auto;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 28px;
  }

  .hero-copy {
    min-width: 0;

    .hero-back {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 18px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(255, 255, 255, 0.1);
      color: #eaf0ff;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.18);
        border-color: rgba(255, 255, 255, 0.42);
      }
    }

    h1 {
      margin: 0 0 10px;
      font-size: 34px;
      line-height: 1.3;
      font-weight: 800;
      letter-spacing: 0.5px;
      color: #ffffff;
    }

    p {
      margin: 0;
      font-size: 14px;
      color: rgba(235, 241, 255, 0.8);
    }
  }

  .hero-stats {
    display: flex;
    gap: 12px;
    flex-shrink: 0;

    .hero-stat {
      min-width: 150px;
      padding: 12px 16px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      text-align: left;
      cursor: pointer;
      backdrop-filter: blur(10px);
      transition: transform 0.22s ease, background 0.22s ease;
      display: flex;
      flex-direction: column;
      gap: 4px;

      &:hover {
        transform: translateY(-3px);
        background: rgba(255, 255, 255, 0.19);
      }

      .stat-label {
        font-size: 11px;
        color: rgba(229, 238, 255, 0.78);
      }

      strong {
        font-size: 18px;
        line-height: 1.3;
        color: #ffffff;

        &.is-muted {
          color: rgba(230, 238, 255, 0.72);
          font-size: 16px;
        }
      }

      small {
        font-size: 11px;
        color: rgba(229, 238, 255, 0.7);
      }
    }
  }

  .person-main {
    position: relative;
    z-index: 2;
    width: 1200px;
    max-width: calc(100% - 32px);
    margin: -64px auto 0;
    display: flex;
    align-items: flex-start;
    gap: 24px;
  }

  @media screen and (max-width: 1240px) {
    .hero-inner {
      flex-direction: column;
      align-items: flex-start;
      gap: 22px;
    }

    .hero-stats {
      width: 100%;
      overflow-x: auto;
      padding-bottom: 4px;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      .hero-stat {
        flex: 0 0 auto;
      }
    }

    .person-main {
      flex-direction: column;
      align-items: stretch;
    }
  }

  @media screen and (max-width: 768px) {
    .person-page {
      padding-bottom: 36px;
    }

    .person-hero {
      min-height: 200px;
      padding: 22px 0 78px;
    }

    .hero-copy {
      .hero-back {
        margin-bottom: 12px;
      }

      h1 {
        font-size: 24px;
        margin-bottom: 6px;
      }

      p {
        font-size: 12.5px;
        line-height: 1.6;
      }
    }

    .hero-stats {
      gap: 8px;

      .hero-stat {
        min-width: 132px;
        padding: 10px 12px;
        border-radius: 12px;

        strong {
          font-size: 16px;
        }
      }
    }

    .person-main {
      width: calc(100% - 24px);
      max-width: 100%;
      margin-top: -54px;
      gap: 14px;
    }
  }
</style>
