import { getUserIntegralTotalAsync } from '@/http/api/integral';
import { getUserInfoAsync } from '@/http/api/user';
import { defineStore } from 'pinia';
import appStore from './index';
import { normalizeApiResponse } from '@/utils/apiResponse';

// 从 JWT 中解析当前账号邮箱与角色，用于缓存缺失/损坏时恢复登录态
const readTokenPayload = () => {
  try {
    const rawToken = String(localStorage.getItem('token') || '').replace(/^Bearer\s+/i, '').trim();
    if (!rawToken) return null;
    const part = rawToken.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      Array.from(atob(padded))
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('')
    );
    const payload = JSON.parse(json);
    return {
      email: String(payload?.email || '').trim(),
      roles: Array.isArray(payload?.roles) ? payload.roles : []
    };
  } catch (_) {
    return null;
  }
};

const readStoredUserInfo = () => {
  const rawToken = String(localStorage.getItem('token') || '').trim();
  if (!rawToken) {
    // token 已不存在时不再信任残留用户信息，避免出现“假登录”
    try {
      localStorage.removeItem('userInfo');
      localStorage.removeItem('membershipInfo');
    } catch (_) {
      // ignore
    }
    return '';
  }
  let parsed: any = null;
  try {
    const raw = localStorage.getItem('userInfo');
    parsed = raw ? JSON.parse(raw) : null;
  } catch (_) {
    parsed = null;
  }
  const payload = readTokenPayload();
  const tokenEmail = String(payload?.email || '').trim().toLowerCase();
  const parsedEmail = String(parsed?.email || '').trim().toLowerCase();
  if (
    parsed &&
    typeof parsed === 'object' &&
    parsedEmail &&
    (!tokenEmail || parsedEmail === tokenEmail)
  ) {
    return parsed;
  }
  // 用户资料缓存缺失、损坏或与当前 token 账号不一致时，以 token 账号为准恢复
  if (payload?.email) {
    try {
      localStorage.removeItem('membershipInfo');
    } catch (_) {
      // ignore
    }
    return {
      email: payload.email,
      roles: payload.roles,
      auth: { email: { valid: true } }
    };
  }
  try {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('token');
    localStorage.removeItem('membershipInfo');
  } catch (_) {
    // ignore
  }
  return '';
};

// 用户信息
export const useUserInfoStore = defineStore('userInfoStore', () => {
  const userInfo = ref<any>(readStoredUserInfo());
  // 用户简币
  const userIntegralInfo = ref<any>(0);

  function saveUserInfo(userInfoObj: any) {
    const prevEmail = String(userInfo.value?.email || '').trim().toLowerCase();
    const nextValue =
      userInfoObj && typeof userInfoObj === 'object' ? userInfoObj : '';
    const nextEmail = String(nextValue?.email || '').trim().toLowerCase();
    userInfo.value = nextValue;
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value));
    if (!nextValue || (prevEmail && nextEmail && prevEmail !== nextEmail)) {
      // 退出登录或切换账号时清理上一个账号的会员/积分缓存
      userIntegralInfo.value = 0;
      try {
        localStorage.removeItem('membershipInfo');
      } catch (_) {
        // ignore
      }
      if (nextValue && appStore.useMembershipStore?.saveMembershipInfo) {
        appStore.useMembershipStore.saveMembershipInfo(null);
      }
    }
  }

  function saveIntegralInfo(integalInfo: any) {
    userIntegralInfo.value = integalInfo;
  }

  // 查询用户信息
  async function getAndUpdateUserInfo() {
    let email = String(userInfo.value?.email || '').trim();
    if (!email) {
      const payload = readTokenPayload();
      if (payload?.email) {
        email = payload.email;
        userInfo.value = {
          email,
          roles: payload.roles,
          auth: { email: { valid: true } }
        };
      }
    }
    if (!email) return;
    try {
      const res = normalizeApiResponse(await getUserInfoAsync(encodeURIComponent(email)));
      if (res.status === 200 && res.data) {
        saveUserInfo(res.data);
        if (res.data.membershipInfo) {
          const { saveMembershipInfo } = appStore.useMembershipStore;
          saveMembershipInfo(res.data.membershipInfo);
        }
      } else {
        ElMessage({
          message: res.message || '????????',
          type: 'error'
        });
      }
    } catch (_) {
      // ????????????????
    }
  }

  async function getUserIntegralTotal() {
    try {
      const res = normalizeApiResponse(await getUserIntegralTotalAsync());
      if (res.status === 200) {
        saveIntegralInfo(res.data);
      } else {
        ElMessage({
          message: res.message || '????????',
          type: 'error'
        });
      }
    } catch (_) {
      // ???????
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
