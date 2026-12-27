<template>
  <el-config-provider size="default" :locale="zhCn">
    <!-- 导航栏 -->
    <nav-bar
      v-if="route.meta.isShowComNav"
      :key="refreshUuid"
      bg-color="#fff"
      font-color="green"
      position="sticky"
      icon-color="green"
    ></nav-bar>
    <router-view v-show="!isLoading" v-slot="{}" :key="refreshUuid"></router-view>
    <loading-com-vue v-show="isLoading"></loading-com-vue>
    <mobile-desktop-tip></mobile-desktop-tip>
    <membership-paywall-dialog></membership-paywall-dialog>
    <membership-expiry-notice></membership-expiry-notice>
  </el-config-provider>
</template>
<script lang="ts" setup>
  import LoadingComVue from '@/components/Loading/LoadingCom.vue';
  import MobileDesktopTip from '@/components/MobileDesktopTip/MobileDesktopTip.vue'; // 全局等待层
  import MembershipPaywallDialog from '@/components/MembershipPaywallDialog/index.vue';
  import MembershipExpiryNotice from '@/components/MembershipExpiryNotice/index.vue';

  import appStore from './store';
  import { storeToRefs } from 'pinia';
  // import { openAndCloseLoadingByTime } from './utils/common';
  import zhCn from 'element-plus/es/locale/lang/zh-cn';
  import { addWebsiteViewsAsync } from './http/api/panel';
  import { createWebHashHistory } from 'vue-router';

  const { isLoading } = storeToRefs(appStore.useLoadingStore);
  // openAndCloseLoadingByTime(1500); // 等待动画层
  const { refreshUuid } = appStore.useRefreshStore;
  const route = useRoute();

  // 查询和更新用户信息
  const { getAndUpdateUserInfo } = appStore.useUserInfoStore;
  const { token } = appStore.useTokenStore;
  if (token) {
    getAndUpdateUserInfo();
  }

  // 查询用简币信息
  const { getUserIntegralTotal } = appStore.useUserInfoStore;
  if (token) {
    getUserIntegralTotal();
  }

  // 增加网站访问量
  const addWebsiteViews = () => {
    addWebsiteViewsAsync();
  };
  addWebsiteViews();

  // 查询网站配置
  const { getWebsiteConfig } = appStore.useWebsiteConfigStore;
  getWebsiteConfig();

  // 页面重新获得焦点 / 切回前台时刷新会员状态，避免长时间停留导致本地会员状态过期
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible' && appStore.useTokenStore.token) {
      appStore.useMembershipStore.refreshMembershipState();
    }
  };
  onMounted(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);
  });
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('focus', handleVisibilityChange);
  });

  // 动态修复哈希路由（canonical 统一由路由守卫与页面 useHead 维护，避免重复标签）
  const router = useRouter();
  const isFirstLoad = ref(true);

  watchEffect(() => {
    if (!isFirstLoad.value) return;
    if (router.options.history instanceof createWebHashHistory().constructor) {
      window.history.replaceState(null, '', route.fullPath);
    }
    isFirstLoad.value = false;
  });
</script>
<style>
  /* 设置了打印会出现问题 */
  #app {
    /* min-width: 1300px; */
  }
</style>
