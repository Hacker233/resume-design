import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { ElMessageBox } from 'element-plus';
import appStore from '@/store';
import LoginDialog from '@/components/LoginDialog/LoginDialog';

/**
 * 图片 / 证书模块的会员权限判断
 * - 有效会员：membershipInfo.hasMembership 且未过期
 * - 全站免费 / 纯净模式账号视为可用（与下载等功能的现有权限保持一致）
 */
export function useImageFeatureAccess() {
  const { membershipInfo } = storeToRefs(appStore.useMembershipStore);
  const { userInfo } = storeToRefs(appStore.useUserInfoStore);
  const { websiteConfig } = storeToRefs(appStore.useWebsiteConfigStore);
  const { token } = storeToRefs(appStore.useTokenStore);

  const isMember = computed(() =>
    Boolean(membershipInfo.value?.hasMembership && !membershipInfo.value?.isExpired)
  );

  const isAllFree = computed(() =>
    Boolean(userInfo.value?.isAllFree || websiteConfig.value?.all_free)
  );

  const canUseImage = computed(() => isMember.value || isAllFree.value);

  const promptMembership = async () => {
    if (!token.value) {
      LoginDialog(true);
      return;
    }
    try {
      await ElMessageBox.confirm(
        '图片 / 证书模块为会员专享功能，开通会员后即可插入图片并调整图片尺寸。',
        '会员专享功能',
        {
          confirmButtonText: '去开通会员',
          cancelButtonText: '暂不需要',
          type: 'warning'
        }
      );
      window.open('/membership', '_blank');
    } catch (error) {
      // 用户取消开通
    }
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
