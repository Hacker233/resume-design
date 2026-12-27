import { getUserIntegralTotalAsync } from '@/http/api/integral';
import { getUserInfoAsync } from '@/http/api/user';
import { defineStore } from 'pinia';
import appStore from './index';
import { normalizeApiResponse } from '@/utils/apiResponse';

// 用户信息
export const useUserInfoStore = defineStore('userInfoStore', () => {
  const userInfo = ref<any>(
    localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') as string) : ''
  );
  // 用户简币
  const userIntegralInfo = ref<any>(0);

  function saveUserInfo(userInfoObj: any) {
    userInfo.value = userInfoObj;
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value));
  }

  function saveIntegralInfo(integalInfo: any) {
    userIntegralInfo.value = integalInfo;
  }

  // 查询用户信息
  async function getAndUpdateUserInfo() {
    const email = userInfo.value ? userInfo.value.email : '';
    const res = normalizeApiResponse(await getUserInfoAsync(email));
    if (res.status === 200 && res.data) {
      saveUserInfo(res.data);
      // 同步保存用户会员信息（接口未返回会员字段时不覆盖已有会员状态）
      if (res.data.membershipInfo) {
        const { saveMembershipInfo } = appStore.useMembershipStore;
        saveMembershipInfo(res.data.membershipInfo);
      }
    } else {
      ElMessage({
        message: res.message || '获取用户信息失败',
        type: 'error'
      });
    }
  }

  // 查询用户当前用户简币信息
  async function getUserIntegralTotal() {
    const res = normalizeApiResponse(await getUserIntegralTotalAsync());
    if (res.status === 200) {
      saveIntegralInfo(res.data);
    } else {
      ElMessage({
        message: res.message || '获取简币信息失败',
        type: 'error'
      });
    }
  }
  return {
    userInfo,
    userIntegralInfo,
    saveUserInfo,
    saveIntegralInfo,
    getAndUpdateUserInfo,
    getUserIntegralTotal
  };
});
