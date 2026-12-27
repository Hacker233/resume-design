import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import appStore from './index';
import { getUserMembershipAsync, getMembershipConfigsByUserAsync } from '@/http/api/membership';
import { normalizeApiResponse } from '@/utils/apiResponse';
import {
  normalizeMembershipInfo,
  normalizeMembershipPlans,
  type MembershipPlan
} from '@/config/membership';

export const useMembershipStore = defineStore('membershipStore', () => {
  const readStoredMembership = () => {
    // 未登录时不读取历史会员缓存，避免退出登录 / 登录态失效后仍展示旧会员身份
    if (!appStore.useTokenStore?.token) return null;
    try {
      const raw = localStorage.getItem('membershipInfo');
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  };

  const membershipInfo = ref<any>(normalizeMembershipInfo(readStoredMembership()));
  const membershipPlans = ref<MembershipPlan[]>([]);
  const membershipPlansLoading = ref(false);
  const membershipPlansError = ref('');
  const membershipPlansUpdatedAt = ref(0);
  const refreshingMembership = ref(false);
  let plansRequestPromise: Promise<MembershipPlan[]> | null = null;
  let refreshPromise: Promise<void> | null = null;

  // 统一会员有效性判断：已登录且为有效会员 / 永久会员；全站免费模式由权限 composable 叠加判断
  const isActiveMember = computed(() => {
    if (!appStore.useTokenStore?.token) return false;
    const info = membershipInfo.value || {};
    if (!info.hasMembership) return false;
    if (info.type === 'lifetime') return true;
    if (info.isExpired) return false;
    return Number(info.daysRemaining || 0) > 0;
  });

  const membershipPlansById = computed(() => {
    const map: Record<string, MembershipPlan> = {};
    for (const plan of membershipPlans.value) map[plan.type] = plan;
    return map;
  });

  // 保存用户会员信息
  function saveMembershipInfo(membershipInfoObj: any) {
    if (!membershipInfoObj || typeof membershipInfoObj !== 'object') {
      membershipInfo.value = normalizeMembershipInfo(null);
      localStorage.setItem('membershipInfo', JSON.stringify(membershipInfo.value));
      return;
    }
    membershipInfo.value = normalizeMembershipInfo(membershipInfoObj);
    localStorage.setItem('membershipInfo', JSON.stringify(membershipInfo.value));
  }

  // 查询用户会员信息（接口异常时不覆盖本地已有信息）
  async function getUserMembershipInfo() {
    try {
      const res = normalizeApiResponse(await getUserMembershipAsync());
      if (res.status === 200 && res.data) {
        saveMembershipInfo(res.data);
        return res.data;
      }
    } catch (error) {
      console.warn('获取会员信息失败:', error);
    }
    return null;
  }

  // 加载会员套餐配置（5 分钟内复用缓存，供会员页 / 付费墙 / 导航栏共享）
  async function loadMembershipPlans(force = false): Promise<MembershipPlan[]> {
    const cacheFresh =
      !force &&
      membershipPlans.value.length > 0 &&
      Date.now() - membershipPlansUpdatedAt.value < 5 * 60 * 1000;
    if (cacheFresh) return membershipPlans.value;
    if (plansRequestPromise) return plansRequestPromise;

    membershipPlansLoading.value = true;
    membershipPlansError.value = '';
    plansRequestPromise = (async () => {
      try {
        const res = normalizeApiResponse(await getMembershipConfigsByUserAsync());
        if (res.status === 200 && Array.isArray(res.data)) {
          const normalized = normalizeMembershipPlans(res.data);
          if (normalized.length > 0) {
            membershipPlans.value = normalized;
            membershipPlansUpdatedAt.value = Date.now();
            return normalized;
          }
          membershipPlansError.value = '暂无可用的会员套餐';
        } else {
          membershipPlansError.value = res.message || '获取会员套餐失败';
        }
      } catch (error: any) {
        membershipPlansError.value = error?.message || '获取会员套餐失败';
      } finally {
        membershipPlansLoading.value = false;
        plansRequestPromise = null;
      }
      return membershipPlans.value;
    })();
    return plansRequestPromise;
  }

  // 支付成功 / 页面切回前台时刷新会员、用户与简币信息
  async function refreshMembershipState() {
    if (refreshPromise) return refreshPromise;
    const requestToken = appStore.useTokenStore?.token;
    if (!requestToken) return;
    refreshingMembership.value = true;
    refreshPromise = (async () => {
      try {
        const results = await Promise.allSettled([
          appStore.useUserInfoStore.getAndUpdateUserInfo(),
          appStore.useUserInfoStore.getUserIntegralTotal(),
          getUserMembershipInfo()
        ]);
        // 请求期间退出登录 / 切换账号时丢弃旧结果，避免覆盖新状态
        if (!appStore.useTokenStore?.token || appStore.useTokenStore.token !== requestToken) return;
        const latest = results[2];
        if (latest.status === 'fulfilled' && latest.value) {
          saveMembershipInfo(latest.value);
        }
      } finally {
        refreshingMembership.value = false;
        refreshPromise = null;
      }
    })();
    return refreshPromise;
  }

  return {
    membershipInfo,
    isActiveMember,
    membershipPlans,
    membershipPlansById,
    membershipPlansLoading,
    membershipPlansError,
    membershipPlansUpdatedAt,
    refreshingMembership,
    saveMembershipInfo,
    getUserMembershipInfo,
    loadMembershipPlans,
    refreshMembershipState
  };
});
