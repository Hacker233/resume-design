import { useMembershipAccess } from '@/hooks/useMembershipAccess';
import { PAYWALL_PRESETS } from '@/config/membership';

/**
 * 图片 / 证书模块的会员权限判断
 * - 有效会员：membershipInfo.hasMembership 且未过期（统一由 useMembershipAccess 判断）
 * - 全站免费 / 纯净模式账号视为可用
 * - 未满足时打开统一会员付费墙（未登录会先引导登录）
 */
export function useImageFeatureAccess() {
  const {
    isActiveMember: isMember,
    isAllFree,
    canUseMemberFeature: canUseImage,
    openPaywall
  } = useMembershipAccess();

  const promptMembership = async () => {
    const preset = PAYWALL_PRESETS.imageModule;
    openPaywall({
      source: 'imageModule',
      title: preset.title,
      description: preset.description,
      benefits: preset.benefits,
      preferredPlan: 'yearly'
    });
  };

  const ensureImageAccess = () => {
    if (canUseImage.value) return true;
    promptMembership();
    return false;
  };

  return {
    isMember,
    isAllFree,
    canUseImage,
    promptMembership,
    ensureImageAccess
  };
}
