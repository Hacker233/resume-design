<template>
  <span class="membership-expiry-notice-anchor" aria-hidden="true"></span>
</template>

<script setup lang="ts">
  import { watch, onBeforeUnmount } from 'vue';
  import { useRoute } from 'vue-router';
  import { storeToRefs } from 'pinia';
  import { ElNotification } from 'element-plus';
  import appStore from '@/store';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';
  import { PAYWALL_PRESETS } from '@/config/membership';
  import { trackMembershipEvent } from '@/utils/membershipTracking';

  const route = useRoute();
  const { token } = storeToRefs(appStore.useTokenStore);
  const { membershipInfo, isActiveMember, isAllFree, membershipStatus, openPaywall } =
    useMembershipAccess();

  // 使用本地日期而不是 UTC 日期，避免北京时间 0-8 点跨天重复 / 漏提醒
  const getTodayKey = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const maybeNotify = () => {
    if (!token.value || isAllFree.value) return;
    if (route.path === '/membership') return;
    const info: any = membershipInfo.value || {};
    if (!info.hasMembership) return;

    let kind = '';
    let title = '';
    let message = '';
    if (membershipStatus.value === 'expired') {
      kind = 'expired';
      title = '会员已到期';
      const days = Number(info.expiredDays || 0);
      message = days > 0
        ? `您的会员已过期 ${days} 天，点此续费可恢复 AI、导出和图片模块等全部权益。`
        : '您的会员已到期，点此续费可恢复 AI、导出和图片模块等全部权益。';
    } else if (isActiveMember.value && info.type !== 'lifetime' && Number(info.daysRemaining) <= 7) {
      kind = 'expiring';
      title = '会员即将到期';
      const days = Number(info.daysRemaining || 0);
      message = days > 1
        ? `您的会员还剩 ${days} 天到期，提前续费天数会自动累加。`
        : `您的会员将在 ${days === 1 ? '1 天内' : '今天'} 到期，续费可继续使用全部权益。`;
    }
    if (!kind) return;

    const storageKey = `membership_expiry_notice_${kind}`;
    if (localStorage.getItem(storageKey) === getTodayKey()) return;
    localStorage.setItem(storageKey, getTodayKey());

    trackMembershipEvent('expiry_notice_show', { kind, daysRemaining: info.daysRemaining || 0 });
    ElNotification({
      title,
      message,
      type: kind === 'expired' ? 'warning' : 'info',
      duration: 9000,
      position: 'bottom-right',
      customClass: 'membership-expiry-notification',
      onClick: () => {
        trackMembershipEvent('expiry_notice_click', { kind });
        const preset = PAYWALL_PRESETS.expiryNotice;
        openPaywall({
          source: 'expiryNotice',
          preferredPlan: 'yearly',
          title: preset.title,
          description: preset.description,
          benefits: preset.benefits
        });
      }
    });
  };

  let notifyTimer: ReturnType<typeof setTimeout> | null = null;
  watch(
    () => [token.value, membershipStatus.value, membershipInfo.value?.hasMembership, membershipInfo.value?.isExpired, membershipInfo.value?.daysRemaining, route.path],
    () => {
      // 等页面首屏渲染与会员状态同步后再提示，避免刚开始加载时的误判
      if (notifyTimer) clearTimeout(notifyTimer);
      notifyTimer = setTimeout(() => {
        notifyTimer = null;
        maybeNotify();
      }, 1200);
    },
    { immediate: true }
  );

  onBeforeUnmount(() => {
    if (notifyTimer) {
      clearTimeout(notifyTimer);
      notifyTimer = null;
    }
  });
</script>

<style lang="scss">
  .membership-expiry-notice-anchor {
    display: none;
  }

  .membership-expiry-notification {
    cursor: pointer;
  }
</style>
