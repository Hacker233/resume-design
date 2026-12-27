import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import appStore from '@/store';
import LoginDialog from '@/components/LoginDialog/LoginDialog';
import {
  openMembershipPaywall,
  type MembershipPaywallOptions
} from '@/utils/membershipPaywall';
import { formatMembershipDate } from '@/config/membership';

/**
 * 统一的会员访问权限 composable
 * - isActiveMember：有效付费会员 / 永久会员
 * - isAllFree：全站免费 / 纯净模式账号
 * - canUseMemberFeature：任一满足即可使用会员专享功能
 * - requireMembership：未满足时先引导登录，再打开统一付费墙
 */
export function useMembershipAccess() {
  const membershipStore = appStore.useMembershipStore;
  const { membershipInfo, isActiveMember } = storeToRefs(membershipStore);
  const { userInfo } = storeToRefs(appStore.useUserInfoStore);
  const { websiteConfig } = storeToRefs(appStore.useWebsiteConfigStore);
  const { token } = storeToRefs(appStore.useTokenStore);

  const isAllFree = computed(() =>
    Boolean((token.value && userInfo.value?.isAllFree) || websiteConfig.value?.all_free)
  );

  const canUseMemberFeature = computed(
    () => Boolean(isAllFree.value || isActiveMember.value)
  );

  const membershipStatus = computed<'active' | 'expired' | 'none'>(() => {
    if (!token.value) return 'none';
    const info: any = membershipInfo.value || {};
    if (isActiveMember.value) return 'active';
    if (info.hasMembership && info.isExpired) return 'expired';
    if (info.hasMembership && !isActiveMember.value) return 'expired';
    return 'none';
  });

  const membershipStatusText = computed(() => {
    const info: any = membershipInfo.value || {};
    if (membershipStatus.value === 'active') {
      if (info.type === 'lifetime') return '永久会员';
      const expireDate = formatMembershipDate(info.expiresAt);
      if (expireDate) return `有效期至 ${expireDate}`;
      return `还剩 ${info.daysRemaining || 0} 天`;
    }
    if (membershipStatus.value === 'expired') {
      const days = Number(info.expiredDays || 0);
      return days > 0 ? `已过期 ${days} 天` : '会员已过期';
    }
    return '普通用户';
  });

  const openPaywall = (options: MembershipPaywallOptions = {}) => {
    if (!token.value) {
      LoginDialog(true, '', async () => {
        // 忘记密码等未真正登录的场景不继续弹付费墙
        if (!token.value) return;
        // 登录后先同步会员状态：已是会员 / 全站免费账号直接继续原操作，不再误弹付费墙
        try {
          await membershipStore.refreshMembershipState();
        } catch (error) {
          console.error('登录后刷新会员状态失败:', error);
        }
        if (canUseMemberFeature.value) {
          if (options.onSuccess) {
            try {
              await options.onSuccess();
            } catch (error) {
              console.error('登录后继续原操作失败:', error);
            }
          }
          return;
        }
        openMembershipPaywall(options);
      });
      return false;
    }
    openMembershipPaywall(options);
    return false;
  };

  const requireMembership = (options: MembershipPaywallOptions = {}) => {
    if (canUseMemberFeature.value) return true;
    return openPaywall(options);
  };

  return {
    membershipInfo,
    isActiveMember,
    isAllFree,
    canUseMemberFeature,
    membershipStatus,
    membershipStatusText,
    token,
    openPaywall,
    requireMembership,
    refreshMembershipState: membershipStore.refreshMembershipState,
    loadMembershipPlans: membershipStore.loadMembershipPlans,
    membershipPlans: storeToRefs(membershipStore).membershipPlans
  };
}
