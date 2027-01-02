<template>
  <header
    class="site-nav"
    :class="[
      hasBackground ? 'is-solid' : 'is-transparent',
      `site-nav--${props.position || 'fixed'}`
    ]"
  >
    <div class="site-nav__inner">
      <div class="site-nav__brand">
        <logo-com />
      </div>

      <nav v-config:open_homne_menu class="site-nav__menu" aria-label="主导航">
        <div class="site-nav__menu-inner">
          <template
            v-for="(item, index) in visibleMenuList"
            :key="item._id || item.name || item.path || index"
          >
            <index-menu-item :item="item" />
          </template>
        </div>
      </nav>

      <div class="site-nav__actions">
        <div v-config:open_sign_in class="nav-checkin">
          <span class="nav-checkin__total">
            今日已签到 <strong>{{ attendanceTotal }}</strong> 人
          </span>
          <el-tooltip
            :content="isCheckedIn ? '今天已经签到啦' : '每日签到领简币'"
            placement="bottom"
            :show-after="260"
          >
            <button
              type="button"
              class="nav-pill nav-pill--checkin"
              :class="{ 'is-done': isCheckedIn }"
              @click="toAttendance"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M20 6 9 17l-5-5"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>{{ isCheckedIn ? '已签到' : '签到' }}</span>
            </button>
          </el-tooltip>
        </div>

        <template v-if="!isAllFree">
          <div v-config:open_membership class="nav-membership">
            <el-popover
              v-if="membershipStatus === 'none'"
              placement="bottom-end"
              :width="396"
              trigger="click"
              :show-arrow="false"
              :offset="12"
              popper-class="nav-membership-popper"
            >
              <template #reference>
                <button type="button" class="nav-pill nav-pill--member">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="m3 7 4.6 4L12 4.2 16.4 11 21 7l-1.9 11.2H4.9L3 7Z"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <span>开通会员</span>
                </button>
              </template>

              <div class="member-pop">
                <div class="member-pop__head">
                  <div>
                    <div class="member-pop__title">升级会员，解锁完整能力</div>
                    <div class="member-pop__sub">无限导出 · 会员免费 AI 模型 · 专属模板库</div>
                  </div>
                  <span class="member-pop__spark">PRO</span>
                </div>

                <div class="member-pop__plans">
                  <button
                    v-for="item in membershipCardList"
                    :key="item.value"
                    type="button"
                    class="member-plan"
                    :class="[
                      `member-plan--${item.value}`,
                      { 'is-recommended': item.recommended }
                    ]"
                    @click="toMembership(item.value)"
                  >
                    <span v-if="item.badge" class="member-plan__badge">{{ item.badge }}</span>
                    <span class="member-plan__name">{{ item.label }}</span>
                    <span class="member-plan__price">
                      <small>¥</small>{{ formatPrice(item.price) }}
                      <em v-if="item.originalPrice > item.price">
                        ¥{{ formatPrice(item.originalPrice) }}
                      </em>
                    </span>
                    <span class="member-plan__meta">{{ item.perDay }}</span>
                    <span class="member-plan__quota">{{ item.resumeQuota }}简历存储</span>
                    <span class="member-plan__btn">立即开通</span>
                  </button>
                </div>

                <button type="button" class="member-pop__more" @click="toMembership()">
                  查看全部会员权益
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </el-popover>

            <button
              v-else
              type="button"
              class="nav-pill nav-pill--member"
              :class="{
                'is-active': membershipStatus === 'active',
                'is-expired': membershipStatus === 'expired'
              }"
              @click="toMembership()"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="m3 7 4.6 4L12 4.2 16.4 11 21 7l-1.9 11.2H4.9L3 7Z"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                />
              </svg>
              <span v-if="membershipInfo.type === 'lifetime'">永久会员</span>
              <span v-else-if="membershipStatus === 'active'">
                会员 · 剩余{{ membershipInfo.daysRemaining }}天
              </span>
              <span v-else>{{ membershipStatusText }}</span>
            </button>
          </div>

          <div v-config:open_get_source_code class="nav-coins">
            <button type="button" class="nav-pill nav-pill--coins" @click="toMyIntegral">
              <img src="@/assets/images/jianB.png" alt="" aria-hidden="true" />
              <span class="nav-coins__value">{{ integralTotal }}</span>
              <span class="nav-coins__label">简币</span>
            </button>
          </div>
        </template>

        <div class="user-box">
          <div v-if="!isLoggedIn" class="logon-register-box">
            <button type="button" class="nav-login-btn" @click="openLoginDialog">
              <span v-config:open_sign>注册 / </span>
              <span>登录</span>
            </button>
          </div>

          <div v-else v-config:open_person_in class="nav-userbox">
            <el-dropdown
              trigger="click"
              placement="bottom-end"
              popper-class="nav-user-popper"
              :show-timeout="60"
              :hide-timeout="80"
            >
              <button
                type="button"
                class="nav-user-btn"
                :class="{ 'is-vip': isActiveMember }"
              >
                <span class="nav-avatar-wrap">
                  <el-avatar :size="32" :src="avatarUrl || undefined">
                    {{ userInitial }}
                  </el-avatar>
                  <span v-if="isActiveMember" class="nav-avatar-vip">VIP</span>
                </span>
                <span class="nav-user-meta">
                  <span class="nav-user-name">{{ userName }}</span>
                  <span class="nav-user-role">{{ userRoleText }}</span>
                </span>
                <svg class="nav-user-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="m6 9 6 6 6-6"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>

              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="toPerson">个人中心</el-dropdown-item>
                  <el-dropdown-item v-if="!isAllFree" @click="toMyIntegral">
                    我的资产
                  </el-dropdown-item>
                  <el-dropdown-item v-if="isAdmin" divided @click="toAdmin">
                    管理端
                  </el-dropdown-item>
                  <el-dropdown-item v-if="isOrgAdmin" @click="toOrgAdmin">
                    组织管理
                  </el-dropdown-item>
                  <el-dropdown-item divided class="is-danger" @click="loginout">
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>

        <button
          type="button"
          class="site-nav__mobile-toggle"
          aria-label="打开导航菜单"
          @click="mobileMenuVisible = true"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  </header>

  <el-drawer
    v-model="mobileMenuVisible"
    direction="rtl"
    size="min(88vw, 380px)"
    :with-header="false"
    append-to-body
    modal-class="nav-mobile-overlay"
    class="nav-mobile-drawer"
  >
    <div class="nav-mobile-panel">
      <div class="nav-mobile-head">
        <logo-com />
        <button
          type="button"
          class="nav-mobile-close"
          aria-label="关闭导航菜单"
          @click="mobileMenuVisible = false"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M6 6l12 12M18 6 6 18"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <div class="nav-mobile-scroll">
        <div class="nav-mobile-user" :class="{ 'is-guest': !isLoggedIn }">
          <template v-if="!isLoggedIn">
            <div>
              <div class="nav-mobile-guest-title">欢迎使用猫步简历</div>
              <div class="nav-mobile-guest-sub">登录后同步简历、会员权益与简币资产</div>
            </div>
            <button
              type="button"
              class="nav-mobile-login-btn"
              @click="mobileAction(openLoginDialog)"
            >
              注册 / 登录
            </button>
          </template>
          <template v-else>
            <span class="nav-mobile-avatar">
              <el-avatar :size="42" :src="avatarUrl || undefined">
                {{ userInitial }}
              </el-avatar>
              <span v-if="isActiveMember" class="nav-avatar-vip">VIP</span>
            </span>
            <div class="nav-mobile-user-info">
              <div class="nav-mobile-user-name">{{ userName }}</div>
              <div class="nav-mobile-user-role">{{ userRoleText }}</div>
            </div>
          </template>
        </div>

        <nav class="nav-mobile-menu" aria-label="移动端导航">
          <template
            v-for="(item, index) in visibleMenuList"
            :key="item._id || item.name || item.path || index"
          >
            <nav-mobile-menu-item :item="item" @select="handleMobileMenuItem" />
          </template>
        </nav>

        <div class="nav-mobile-extras">
          <div
            v-config:open_sign_in
            class="nav-mobile-extra"
            @click="mobileAction(toAttendance)"
          >
            <span>每日签到</span>
            <span class="nav-mobile-extra__value">{{ isCheckedIn ? '已签到' : '去签到' }}</span>
          </div>

          <div
            v-config:open_get_source_code
            class="nav-mobile-extra"
            @click="mobileAction(toMyIntegral)"
          >
            <span>我的简币</span>
            <span class="nav-mobile-extra__value">{{ integralTotal }}</span>
          </div>

          <div
            v-if="!isAllFree"
            v-config:open_membership
            class="nav-mobile-extra nav-mobile-extra--member"
            @click="mobileAction(toMembership)"
          >
            <span v-if="membershipStatus === 'none'">开通会员</span>
            <span v-else-if="membershipInfo.type === 'lifetime'">永久会员</span>
            <span v-else-if="membershipStatus === 'active'">
              会员剩余 {{ membershipInfo.daysRemaining }} 天
            </span>
            <span v-else>{{ membershipStatusText }}</span>
            <span class="nav-mobile-extra__value">查看权益 →</span>
          </div>
        </div>

        <div v-if="isLoggedIn" class="nav-mobile-account">
          <button
            type="button"
            class="nav-mobile-account__item"
            @click="mobileAction(toPerson)"
          >
            个人中心
          </button>
          <button
            v-if="!isAllFree"
            type="button"
            class="nav-mobile-account__item"
            @click="mobileAction(toMyIntegral)"
          >
            我的资产
          </button>
          <button
            v-if="isAdmin"
            type="button"
            class="nav-mobile-account__item"
            @click="mobileAction(toAdmin)"
          >
            管理端
          </button>
          <button
            v-if="isOrgAdmin"
            type="button"
            class="nav-mobile-account__item"
            @click="mobileAction(toOrgAdmin)"
          >
            组织管理
          </button>
          <button
            type="button"
            class="nav-mobile-account__item is-danger"
            @click="mobileAction(loginout)"
          >
            退出登录
          </button>
        </div>
      </div>
    </div>
  </el-drawer>

  <attendance-dialog
    :dialog-attendance-visible="dialogAttendanceVisible"
    @success="attendanceSuccess"
    @close="closeAttendanceDialog"
  />
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { storeToRefs } from 'pinia';
  import appStore from '@/store';
  import LoginDialog from '@/components/LoginDialog/LoginDialog';
  import LogoCom from '@/components/LogoCom/LogoCom.vue';
  import IndexMenuItem from './components/IndexMenuItem.vue';
  import NavMobileMenuItem from './components/NavMobileMenuItem.vue';
  import { getTodayAttendancePersonTotalAsync } from '@/http/api/integral';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';
  import { formatPlanPerDay } from '@/config/membership';

  interface INavProps {
    bgColor?: string;
    fontColor?: string;
    position?: string;
    iconColor?: string;
  }

  const props = withDefaults(defineProps<INavProps>(), {
    bgColor: '',
    fontColor: '',
    iconColor: '#fff',
    position: 'fixed'
  });

  const route = useRoute();
  const router = useRouter();
  const mobileMenuVisible = ref(false);

  const { userInfo } = storeToRefs(appStore.useUserInfoStore);
  const { indexMenuList } = storeToRefs(appStore.useIndexMenuStore);
  const { getIndexMenuList } = appStore.useIndexMenuStore;
  getIndexMenuList();

  const membershipStore = appStore.useMembershipStore;
  const { membershipInfo, membershipPlans } = storeToRefs(membershipStore);
  const { isActiveMember, isAllFree, membershipStatus, membershipStatusText } =
    useMembershipAccess();
  membershipStore.loadMembershipPlans();

  const visibleMenuList = computed(() =>
    (Array.isArray(indexMenuList.value) ? indexMenuList.value : []).filter(
      (item: any) => item?.status === 1
    )
  );
  const hasBackground = computed(() => Boolean(props.bgColor));

  const integralInfo = computed<any>(() => {
    const info = appStore.useUserInfoStore.userIntegralInfo;
    return info && typeof info === 'object' ? info : {};
  });
  const isCheckedIn = computed(() => Boolean(integralInfo.value?.isattendance));
  const integralTotal = computed(() => Number(integralInfo.value?.integralTotal) || 0);

  const isLoggedIn = computed(() => Boolean(userInfo.value));
  const userName = computed(() => String(userInfo.value?.name || '用户'));
  const userInitial = computed(() => userName.value.trim().slice(0, 1) || '用');
  const avatarUrl = computed(() =>
    String(userInfo.value?.photos?.profilePic?.url || '')
  );
  const roles = computed<string[]>(() =>
    Array.isArray(userInfo.value?.roles) ? userInfo.value.roles : []
  );
  const isAdmin = computed(() => roles.value.includes('Admin'));
  const isOrgAdmin = computed(() => roles.value.includes('OrgAdmin'));
  const userRoleText = computed(() => {
    if (isAdmin.value) return '管理员';
    if (isOrgAdmin.value) return '组织管理员';
    if (isActiveMember.value) return '会员';
    return '普通用户';
  });

  const membershipCardList = computed(() =>
    (Array.isArray(membershipPlans.value) ? membershipPlans.value : []).map(
      (plan: any) => ({
        label: plan.label,
        value: plan.type,
        price: plan.price,
        originalPrice: plan.originalPrice,
        badge: plan.badge,
        description: plan.description,
        perDay: formatPlanPerDay(plan),
        resumeQuota:
          plan.type === 'monthly' ? '4份' : plan.type === 'yearly' ? '8份' : '无限',
        recommended: Boolean(plan.recommended) || plan.type === 'yearly'
      })
    )
  );

  function formatPrice(value: any) {
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value ?? '');
    return Number.isInteger(num)
      ? String(num)
      : num.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  }

  // 移动端导航抽屉
  const mobileAction = (fn: () => void) => {
    mobileMenuVisible.value = false;
    fn();
  };

  const handleMobileMenuItem = (item: any) => {
    mobileMenuVisible.value = false;
    const path = String(item?.path || '').trim();
    if (!path) return;
    if (/^https?:\/\//i.test(path)) {
      window.open(path, '_blank', 'noopener,noreferrer');
      return;
    }
    router.push(path.startsWith('/') ? path : `/${path}`);
  };

  watch(
    () => route.fullPath,
    () => {
      mobileMenuVisible.value = false;
    }
  );

  // 打开登录弹窗
  const openLoginDialog = () => {
    LoginDialog(true);
  };

  const toPerson = () => {
    router.push('/person');
  };

  const toAdmin = () => {
    router.push('/admin');
  };

  const toOrgAdmin = () => {
    router.push('/orgAdmin');
  };

  const toMembership = (planType?: string) => {
    if (typeof planType === 'string' && planType) {
      router.push({ path: '/membership', query: { plan: planType } });
    } else {
      router.push('/membership');
    }
  };

  const toMyIntegral = () => {
    router.push('/person/personIntegral');
  };

  const { saveToken } = appStore.useTokenStore;
  const { saveUserInfo } = appStore.useUserInfoStore;
  const { saveIntegralInfo } = appStore.useUserInfoStore;
  const { saveMembershipInfo } = appStore.useMembershipStore;
  const { setUuid } = appStore.useRefreshStore;
  const loginout = () => {
    saveToken('');
    saveUserInfo('');
    saveIntegralInfo('');
    saveMembershipInfo('');
    setUuid();
    router.push('/');
  };

  // 签到
  const dialogAttendanceVisible = ref(false);
  const toAttendance = () => {
    dialogAttendanceVisible.value = true;
  };

  const attendanceSuccess = () => {
    getTodayAttendancePersonTotal();
  };

  const closeAttendanceDialog = () => {
    dialogAttendanceVisible.value = false;
  };

  const attendanceTotal = ref(0);
  const getTodayAttendancePersonTotal = async () => {
    try {
      const data = await getTodayAttendancePersonTotalAsync();
      if (data?.status === 200) {
        attendanceTotal.value = Number(data.data) || 0;
      }
    } catch (_) {
      // 签到人数展示失败不影响导航使用
    }
  };
  getTodayAttendancePersonTotal();
</script>

<style lang="scss">
  .site-nav {
    --nav-green: #0ea472;
    --nav-green-dark: #0b7f59;
    --nav-green-soft: rgba(14, 164, 114, 0.1);
    --nav-ink: #0f172a;
    --nav-muted: #64748b;
    --nav-border: rgba(15, 23, 42, 0.08);
    position: v-bind('props.position');
    top: 0;
    left: 0;
    right: 0;
    z-index: 900;
    width: 100%;
    height: 68px;
    box-sizing: border-box;
    user-select: none;
    transition:
      background-color 0.25s ease,
      border-color 0.25s ease,
      box-shadow 0.25s ease,
      backdrop-filter 0.25s ease;

    &.is-transparent {
      background: transparent;
      border-bottom: 1px solid transparent;
      box-shadow: none;
    }

    &.is-solid {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      border-bottom: 1px solid rgba(15, 23, 42, 0.06);
      box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
    }

    @supports not (backdrop-filter: blur(18px)) {
      &.is-solid {
        background: #fff;
      }
    }
  }

  .site-nav__inner {
    width: 100%;
    max-width: 1560px;
    height: 100%;
    margin: 0 auto;
    padding: 0 28px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 18px;
  }

  .site-nav__brand {
    display: flex;
    align-items: center;
    flex-shrink: 0;

    .logo {
      height: 36px;
    }

    .logo img {
      display: block;
      width: auto;
      height: 100%;
      object-fit: contain;
    }
  }

  .site-nav__menu {
    flex: 1;
    min-width: 0;
    height: 100%;
    display: flex;
    align-items: center;
    margin-left: 4px;
  }

  .site-nav__menu-inner {
    display: flex;
    align-items: center;
    gap: 2px;
    height: 100%;
  }

  .site-nav__actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  /* ---------- 桌面端导航项与多级下拉 ---------- */
  .site-nav .nav-entry {
    position: relative;
    display: flex;
    align-items: center;
  }

  .site-nav .nav-entry:not(.is-nested) {
    height: 40px;
  }

  .site-nav .nav-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 38px;
    padding: 0 13px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #334155;
    font-family: inherit;
    font-size: 14.5px;
    font-weight: 550;
    line-height: 1;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    transition:
      color 0.18s ease,
      background-color 0.18s ease;
  }

  .site-nav .nav-entry:not(.is-nested) > .nav-link:hover,
  .site-nav .nav-entry:not(.is-nested).is-group:hover > .nav-trigger {
    color: var(--nav-green-dark);
    background: rgba(14, 164, 114, 0.08);
  }

  .site-nav .nav-entry:not(.is-nested) > .nav-link.is-active,
  .site-nav .nav-entry:not(.is-nested).is-group.is-active > .nav-trigger {
    color: var(--nav-green-dark);
    background: rgba(14, 164, 114, 0.12);
    font-weight: 650;
  }

  .site-nav .nav-link.is-disabled {
    cursor: default;
    opacity: 0.55;
  }

  .site-nav .nav-chevron {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    opacity: 0.62;
    transition:
      transform 0.18s ease,
      opacity 0.18s ease;
  }

  .site-nav .nav-entry.is-group:hover > .nav-trigger .nav-chevron,
  .site-nav .nav-entry.is-group:focus-within > .nav-trigger .nav-chevron {
    transform: rotate(180deg);
    opacity: 1;
  }

  .site-nav .nav-ext-icon {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    opacity: 0.52;
  }

  .site-nav .nav-dropdown {
    position: absolute;
    top: calc(100% + 10px);
    left: 0;
    z-index: 60;
    min-width: 208px;
    padding: 8px;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 14px;
    background: #fff;
    box-shadow:
      0 18px 48px rgba(15, 23, 42, 0.14),
      0 2px 8px rgba(15, 23, 42, 0.05);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translateY(6px);
    transition:
      opacity 0.16s ease,
      transform 0.16s ease,
      visibility 0.16s ease;
  }

  .site-nav .nav-dropdown::before {
    content: '';
    position: absolute;
    top: -12px;
    left: 0;
    right: 0;
    height: 12px;
  }

  .site-nav .nav-dropdown-inner {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .site-nav .nav-entry.is-group:hover > .nav-dropdown,
  .site-nav .nav-entry.is-group:focus-within > .nav-dropdown {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translateY(0);
  }

  .site-nav .nav-entry.is-nested {
    width: 100%;
    display: block;
  }

  .site-nav .nav-entry.is-nested > .nav-link {
    width: 100%;
    height: 38px;
    padding: 0 10px 0 12px;
    justify-content: space-between;
    box-sizing: border-box;
    border-radius: 9px;
    font-size: 14px;
    font-weight: 500;
  }

  .site-nav .nav-entry.is-nested > .nav-link:hover,
  .site-nav .nav-entry.is-nested.is-group:hover > .nav-trigger {
    color: var(--nav-green-dark);
    background: #f1fbf7;
  }

  .site-nav .nav-entry.is-nested > .nav-link.is-active,
  .site-nav .nav-entry.is-nested.is-group.is-active > .nav-trigger {
    color: var(--nav-green-dark);
    background: #eefaf5;
    font-weight: 600;
  }

  .site-nav .nav-entry.is-nested > .nav-dropdown {
    top: -9px;
    left: calc(100% + 8px);
    min-width: 190px;
    transform: translateX(-6px);
  }

  .site-nav .nav-entry.is-nested > .nav-dropdown::before {
    top: 0;
    bottom: 0;
    left: -10px;
    right: auto;
    width: 10px;
    height: auto;
  }

  .site-nav .nav-entry.is-nested.is-group:hover > .nav-dropdown,
  .site-nav .nav-entry.is-nested.is-group:focus-within > .nav-dropdown {
    transform: translateX(0);
  }

  .site-nav .nav-entry.is-nested.is-group > .nav-trigger .nav-chevron {
    transform: rotate(-90deg);
  }

  .site-nav .nav-entry.is-nested.is-group:hover > .nav-trigger .nav-chevron,
  .site-nav .nav-entry.is-nested.is-group:focus-within > .nav-trigger .nav-chevron {
    transform: rotate(-90deg);
  }

  /* ---------- 右侧功能按钮 ---------- */
  .nav-checkin {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .nav-checkin__total {
    font-size: 12px;
    color: var(--nav-muted);
    white-space: nowrap;

    strong {
      margin: 0 2px;
      color: var(--nav-green-dark);
      font-weight: 750;
      font-variant-numeric: tabular-nums;
    }
  }

  .nav-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 36px;
    padding: 0 12px;
    margin: 0;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 10px;
    background: rgba(248, 250, 252, 0.9);
    color: #334155;
    font-family: inherit;
    font-size: 13px;
    font-weight: 550;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    box-sizing: border-box;
    transition:
      color 0.18s ease,
      background-color 0.18s ease,
      border-color 0.18s ease,
      box-shadow 0.18s ease,
      transform 0.18s ease;

    svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }

    &:hover {
      border-color: rgba(14, 164, 114, 0.28);
      background: #fff;
      color: var(--nav-green-dark);
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
      transform: translateY(-1px);
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.35);
      outline-offset: 2px;
    }
  }

  .nav-pill--checkin {
    border-color: rgba(14, 164, 114, 0.16);
    background: rgba(236, 253, 245, 0.88);
    color: var(--nav-green-dark);

    &.is-done {
      border-color: rgba(15, 23, 42, 0.08);
      background: rgba(248, 250, 252, 0.88);
      color: #64748b;
    }
  }

  .nav-pill--member {
    border-color: transparent;
    background: linear-gradient(135deg, #11ad79, #0b8f65);
    color: #fff;
    font-weight: 650;
    box-shadow: 0 5px 16px rgba(14, 164, 114, 0.22);

    &:hover {
      border-color: transparent;
      background: linear-gradient(135deg, #14bb83, #0d986b);
      color: #fff;
      box-shadow: 0 8px 20px rgba(14, 164, 114, 0.28);
    }

    &.is-active {
      background: linear-gradient(135deg, #1e293b, #0f172a);
      color: #f6dc93;
      box-shadow: 0 5px 16px rgba(15, 23, 42, 0.18);

      &:hover {
        background: linear-gradient(135deg, #273549, #111c2e);
        color: #ffe6a3;
      }
    }

    &.is-expired {
      border-color: rgba(15, 23, 42, 0.08);
      background: #f1f5f9;
      color: #64748b;
      box-shadow: none;

      &:hover {
        background: #e9eff5;
        color: #475569;
      }
    }
  }

  .nav-pill--coins {
    border-color: rgba(245, 158, 11, 0.24);
    background: rgba(255, 251, 235, 0.92);
    color: #92400e;

    img {
      width: 16px;
      height: 16px;
      object-fit: contain;
    }

    &:hover {
      border-color: rgba(245, 158, 11, 0.4);
      color: #92400e;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.12);
    }
  }

  .nav-coins__value {
    color: #b45309;
    font-size: 13px;
    font-weight: 750;
    font-variant-numeric: tabular-nums;
  }

  .nav-coins__label {
    margin-left: -2px;
    color: #a16207;
    font-size: 11.5px;
    font-weight: 500;
  }

  .site-nav .user-box {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .site-nav .logon-register-box {
    display: flex;
    align-items: center;
  }

  .nav-login-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    height: 38px;
    padding: 0 16px;
    border: 0;
    border-radius: 10px;
    background: linear-gradient(135deg, #12b57f, #0b8f65);
    color: #fff;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 650;
    white-space: nowrap;
    cursor: pointer;
    box-shadow: 0 6px 16px rgba(14, 164, 114, 0.22);
    transition:
      transform 0.18s ease,
      box-shadow 0.18s ease,
      filter 0.18s ease;

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 8px 20px rgba(14, 164, 114, 0.28);
      filter: brightness(1.03);
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.35);
      outline-offset: 2px;
    }
  }

  .nav-user-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 40px;
    padding: 4px 9px 4px 4px;
    margin: 0;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.78);
    color: #334155;
    font-family: inherit;
    cursor: pointer;
    transition:
      border-color 0.18s ease,
      box-shadow 0.18s ease,
      background-color 0.18s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.26);
      background: #fff;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.35);
      outline-offset: 2px;
    }
  }

  .nav-avatar-wrap {
    position: relative;
    display: inline-flex;
    width: 32px;
    height: 32px;
    flex-shrink: 0;

    .el-avatar {
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, #11ad79, #0b8f65);
      color: #fff;
      font-size: 13px;
      font-weight: 650;
    }

    &::after {
      content: '';
      position: absolute;
      inset: -2px;
      border: 2px solid transparent;
      border-radius: 50%;
      pointer-events: none;
      transition: border-color 0.18s ease;
    }
  }

  .nav-user-btn.is-vip .nav-avatar-wrap::after {
    border-color: #f2c14e;
    box-shadow: 0 0 0 2px rgba(242, 193, 78, 0.16);
  }

  .nav-avatar-vip {
    position: absolute;
    right: -5px;
    bottom: -3px;
    z-index: 1;
    padding: 1px 4px;
    border: 1px solid #fff;
    border-radius: 999px;
    background: linear-gradient(135deg, #f6d365, #fda085);
    color: #5b3a00;
    font-size: 8px;
    font-weight: 800;
    line-height: 1.25;
    letter-spacing: 0.2px;
  }

  .nav-user-meta {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    max-width: 92px;
    line-height: 1.1;
  }

  .nav-user-name {
    max-width: 92px;
    overflow: hidden;
    color: #1e293b;
    font-size: 13px;
    font-weight: 650;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .nav-user-role {
    color: #94a3b8;
    font-size: 10.5px;
    font-weight: 500;
  }

  .nav-user-chevron {
    width: 13px;
    height: 13px;
    flex-shrink: 0;
    color: #94a3b8;
  }

  .site-nav__mobile-toggle {
    display: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 11px;
    background: rgba(255, 255, 255, 0.8);
    color: #1e293b;
    cursor: pointer;
    flex-shrink: 0;
    transition:
      background-color 0.18s ease,
      color 0.18s ease,
      border-color 0.18s ease;

    svg {
      width: 20px;
      height: 20px;
    }

    &:hover {
      border-color: rgba(14, 164, 114, 0.25);
      background: #fff;
      color: var(--nav-green-dark);
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.35);
      outline-offset: 2px;
    }
  }

  /* 首页透明导航上的按钮需要轻微底色保证可读性 */
  .site-nav.is-transparent {
    .nav-pill,
    .nav-user-btn,
    .site-nav__mobile-toggle {
      border-color: rgba(255, 255, 255, 0.78);
      background: rgba(255, 255, 255, 0.72);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
    }

    .nav-pill--member {
      border-color: transparent;
      background: linear-gradient(135deg, #11ad79, #0b8f65);
      color: #fff;
    }

    .nav-pill--member.is-active {
      border-color: transparent;
      background: linear-gradient(135deg, #1e293b, #0f172a);
      color: #f6dc93;
    }

    .nav-pill--member.is-expired {
      border-color: rgba(255, 255, 255, 0.78);
      background: rgba(241, 245, 249, 0.88);
      color: #64748b;
    }
  }

  /* ---------- 会员套餐浮层 ---------- */
  .nav-membership-popper.el-popper {
    padding: 0 !important;
    border: none !important;
    border-radius: 16px !important;
    background: #fff !important;
    box-shadow:
      0 24px 64px rgba(15, 23, 42, 0.16),
      0 4px 14px rgba(15, 23, 42, 0.06) !important;
    overflow: hidden;
  }

  .nav-membership-popper .member-pop {
    padding: 16px;
    background: linear-gradient(180deg, #f7fffc 0%, #fff 46%);
  }

  .nav-membership-popper .member-pop__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 2px 2px 0;
    margin-bottom: 14px;
  }

  .nav-membership-popper .member-pop__title {
    color: #0f172a;
    font-size: 15px;
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .nav-membership-popper .member-pop__sub {
    margin-top: 4px;
    color: #64748b;
    font-size: 11.5px;
    line-height: 1.4;
  }

  .nav-membership-popper .member-pop__spark {
    flex-shrink: 0;
    padding: 3px 7px;
    border: 1px solid rgba(14, 164, 114, 0.16);
    border-radius: 999px;
    background: #e8fbf3;
    color: #0b8f62;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  .nav-membership-popper .member-pop__plans {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .nav-membership-popper .member-plan {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-height: 152px;
    padding: 14px 10px 9px;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 12px;
    background: #fff;
    color: #334155;
    text-align: left;
    font-family: inherit;
    cursor: pointer;
    box-sizing: border-box;
    transition:
      transform 0.18s ease,
      border-color 0.18s ease,
      box-shadow 0.18s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.36);
      box-shadow: 0 10px 24px rgba(14, 164, 114, 0.12);
      transform: translateY(-2px);
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.35);
      outline-offset: 2px;
    }

    &.is-recommended {
      border-color: rgba(14, 164, 114, 0.5);
      background: linear-gradient(180deg, #f2fdf9, #fff);
      box-shadow: 0 8px 20px rgba(14, 164, 114, 0.1);
    }
  }

  .nav-membership-popper .member-plan__badge {
    position: absolute;
    top: -8px;
    left: 8px;
    padding: 1px 7px;
    border-radius: 999px;
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    color: #fff;
    font-size: 9.5px;
    font-weight: 700;
    line-height: 1.5;
    white-space: nowrap;
  }

  .nav-membership-popper .member-plan__name {
    color: #1e293b;
    font-size: 12.5px;
    font-weight: 650;
  }

  .nav-membership-popper .member-plan__price {
    display: flex;
    align-items: baseline;
    gap: 4px;
    margin-top: 6px;
    color: #0f172a;
    font-size: 20px;
    font-weight: 800;
    line-height: 1;
    font-variant-numeric: tabular-nums;

    small {
      margin-right: -2px;
      color: #64748b;
      font-size: 11px;
      font-weight: 650;
    }

    em {
      color: #94a3b8;
      font-size: 10px;
      font-style: normal;
      font-weight: 500;
      text-decoration: line-through;
    }
  }

  .nav-membership-popper .member-plan__meta {
    min-height: 28px;
    margin-top: 6px;
    color: #64748b;
    font-size: 10px;
    line-height: 1.35;
  }

  .nav-membership-popper .member-plan__quota {
    margin-top: 3px;
    color: #0b8f62;
    font-size: 10px;
    font-weight: 600;
  }

  .nav-membership-popper .member-plan__btn {
    width: 100%;
    margin-top: auto;
    padding-top: 8px;
    border-top: 1px solid rgba(15, 23, 42, 0.06);
    color: #0b8f62;
    font-size: 10.5px;
    font-weight: 700;
    text-align: center;
  }

  .nav-membership-popper .member-pop__more {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    margin: 12px auto 0;
    padding: 4px 8px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #64748b;
    font-family: inherit;
    font-size: 11.5px;
    cursor: pointer;
    transition: color 0.18s ease;

    &:hover {
      color: var(--nav-green-dark);
    }
  }

  /* ---------- 用户下拉菜单浮层 ---------- */
  .nav-user-popper.el-popper {
    padding: 0 !important;
    border: none !important;
    border-radius: 14px !important;
    box-shadow:
      0 18px 48px rgba(15, 23, 42, 0.16),
      0 2px 8px rgba(15, 23, 42, 0.06) !important;
    overflow: hidden;
  }

  .nav-user-popper .el-dropdown-menu {
    min-width: 176px;
    padding: 6px;
    border-radius: 14px;
  }

  .nav-user-popper .el-dropdown-menu__item {
    gap: 8px;
    padding: 9px 12px;
    border-radius: 9px;
    color: #334155;
    font-size: 13.5px;
    line-height: 1.2;

    &:not(.is-disabled):hover {
      background: #f0fbf7;
      color: var(--nav-green-dark);
    }

    &.is-danger {
      color: #dc2626;

      &:not(.is-disabled):hover {
        background: #fef2f2;
        color: #b91c1c;
      }
    }
  }

  .nav-user-popper .el-dropdown-menu__item--divided {
    margin: 5px 0 0;
    border-top-color: rgba(15, 23, 42, 0.06);
  }

  /* ---------- 移动端抽屉 ---------- */
  .nav-mobile-overlay {
    backdrop-filter: blur(2px);
  }

  .nav-mobile-drawer.el-drawer {
    max-width: 88vw;
    background: #f8fafc;
  }

  .nav-mobile-drawer .el-drawer__body {
    padding: 0 !important;
    overflow: hidden;
  }

  .nav-mobile-drawer .nav-mobile-panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: linear-gradient(180deg, #fff 0%, #f7fbfa 100%);
  }

  .nav-mobile-drawer .nav-mobile-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    padding: 14px 18px;
    border-bottom: 1px solid rgba(15, 23, 42, 0.06);
    background: #fff;

    .logo {
      height: 32px;
    }

    .logo img {
      display: block;
      width: auto;
      height: 100%;
      object-fit: contain;
    }
  }

  .nav-mobile-drawer .nav-mobile-close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 0;
    border-radius: 10px;
    background: #f1f5f9;
    color: #475569;
    cursor: pointer;
    transition:
      background-color 0.18s ease,
      color 0.18s ease;

    svg {
      width: 18px;
      height: 18px;
    }

    &:hover {
      background: #e2e8f0;
      color: #0f172a;
    }
  }

  .nav-mobile-drawer .nav-mobile-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 16px 16px calc(24px + env(safe-area-inset-bottom, 0px));
    box-sizing: border-box;
    -webkit-overflow-scrolling: touch;
  }

  .nav-mobile-drawer .nav-mobile-user {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    padding: 16px;
    border-radius: 16px;
    background: linear-gradient(135deg, #0b8f65 0%, #10b981 55%, #34d399 100%);
    color: #fff;
    box-shadow: 0 10px 24px rgba(14, 164, 114, 0.18);

    &.is-guest {
      flex-direction: column;
      align-items: stretch;
      gap: 12px;
      border: 1px solid rgba(14, 164, 114, 0.14);
      background: linear-gradient(135deg, #f0fdf9, #eef6ff);
      color: #0f172a;
      box-shadow: none;
    }
  }

  .nav-mobile-guest-title {
    color: #0f172a;
    font-size: 14.5px;
    font-weight: 700;
  }

  .nav-mobile-guest-sub {
    margin-top: 4px;
    color: #64748b;
    font-size: 11.5px;
    line-height: 1.45;
  }

  .nav-mobile-login-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 40px;
    border: 0;
    border-radius: 10px;
    background: linear-gradient(135deg, #12b57f, #0b8f65);
    color: #fff;
    font-family: inherit;
    font-size: 14px;
    font-weight: 650;
    cursor: pointer;
  }

  .nav-mobile-avatar {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;

    .el-avatar {
      width: 42px;
      height: 42px;
      border: 2px solid rgba(255, 255, 255, 0.72);
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
      font-size: 16px;
      font-weight: 650;
    }
  }

  .nav-mobile-user-info {
    min-width: 0;
  }

  .nav-mobile-user-name {
    overflow: hidden;
    color: #fff;
    font-size: 15px;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .nav-mobile-user-role {
    margin-top: 3px;
    color: rgba(255, 255, 255, 0.82);
    font-size: 11.5px;
  }

  .nav-mobile-drawer .nav-mobile-menu {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .nav-mobile-drawer .nav-m-group {
    margin-top: 6px;

    &.is-nested {
      margin-top: 0;
    }
  }

  .nav-mobile-drawer .nav-m-group-title {
    padding: 8px 10px 4px;
    color: #94a3b8;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }

  .nav-mobile-drawer .nav-m-subgroup-title {
    padding: 8px 10px 4px;
    color: #64748b;
    font-size: 11.5px;
    font-weight: 650;
  }

  .nav-mobile-drawer .nav-m-group-body {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .nav-mobile-drawer .nav-m-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    min-height: 44px;
    padding: 0 12px;
    border: 0;
    border-radius: 11px;
    background: transparent;
    color: #1e293b;
    font-family: inherit;
    font-size: 15px;
    font-weight: 520;
    text-align: left;
    cursor: pointer;
    transition:
      color 0.16s ease,
      background-color 0.16s ease;

    &:hover,
    &.is-active {
      background: #eafaf4;
      color: var(--nav-green-dark);
    }

    &.is-active {
      font-weight: 650;
    }
  }

  .nav-mobile-drawer .nav-m-group-body .nav-m-group-body .nav-m-item {
    padding-left: 22px;
  }

  .nav-m-item__title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .nav-m-item__arrow {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
    color: #94a3b8;
  }

  .nav-mobile-drawer .nav-mobile-extras {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
    margin-top: 18px;
  }

  .nav-mobile-extra {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 48px;
    padding: 0 12px;
    border: 1px solid rgba(15, 23, 42, 0.07);
    border-radius: 12px;
    background: #fff;
    color: #334155;
    font-size: 13px;
    font-weight: 550;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  }

  .nav-mobile-extra__value {
    color: var(--nav-green-dark);
    font-weight: 700;
    white-space: nowrap;
  }

  .nav-mobile-extra--member {
    grid-column: 1 / -1;
    border-color: transparent;
    background: linear-gradient(135deg, #0b8f65, #12b57f);
    color: #fff;

    .nav-mobile-extra__value {
      color: rgba(255, 255, 255, 0.9);
    }
  }

  .nav-mobile-drawer .nav-mobile-account {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-top: 16px;
    padding: 8px;
    border: 1px solid rgba(15, 23, 42, 0.06);
    border-radius: 14px;
    background: #fff;
  }

  .nav-mobile-account__item {
    min-height: 42px;
    padding: 0 10px;
    border: 0;
    border-radius: 9px;
    background: transparent;
    color: #475569;
    font-family: inherit;
    font-size: 13.5px;
    text-align: left;
    cursor: pointer;
    transition:
      color 0.16s ease,
      background-color 0.16s ease;

    &:hover {
      background: #f1f5f9;
      color: #0f172a;
    }

    &.is-danger {
      color: #dc2626;

      &:hover {
        background: #fef2f2;
        color: #b91c1c;
      }
    }
  }

  /* ---------- 响应式 ---------- */
  @media (max-width: 1400px) {
    .site-nav__inner {
      padding: 0 22px;
      gap: 14px;
    }

    .site-nav .nav-link {
      padding: 0 11px;
      font-size: 14px;
    }

    .nav-checkin__total {
      display: none;
    }

    .nav-user-meta {
      max-width: 72px;
    }

    .nav-user-name {
      max-width: 72px;
    }
  }

  @media (max-width: 1260px) {
    .site-nav__inner {
      padding: 0 18px;
      gap: 10px;
    }

    .site-nav__actions {
      gap: 8px;
    }

    .nav-pill {
      padding: 0 10px;
    }

    .nav-user-meta {
      display: none;
    }

    .nav-user-btn {
      padding: 4px 7px 4px 4px;
    }
  }

  @media (max-width: 1180px) {
    .site-nav {
      height: 60px;
    }

    .site-nav__inner {
      padding: 0 16px;
    }

    .site-nav__brand .logo {
      height: 32px;
    }

    .site-nav__menu,
    .nav-checkin,
    .nav-membership,
    .nav-coins {
      display: none !important;
    }

    .site-nav__actions {
      margin-left: auto;
      gap: 8px;
    }

    .site-nav__mobile-toggle {
      display: inline-flex;
    }
  }

  @media (max-width: 640px) {
    .site-nav__inner {
      padding: 0 14px;
    }

    .site-nav__brand .logo {
      height: 30px;
    }

    .nav-login-btn {
      height: 36px;
      padding: 0 13px;
      font-size: 13px;
    }

    .nav-user-btn {
      height: 38px;
      padding: 3px 6px 3px 3px;
    }

    .nav-avatar-wrap,
    .nav-avatar-wrap .el-avatar {
      width: 30px;
      height: 30px;
    }

    .nav-user-chevron {
      display: none;
    }

    .site-nav__mobile-toggle {
      width: 38px;
      height: 38px;
    }
  }
</style>
