<!-- 首页标题栏 -->
<template>
  <div :class="['nav-bar-box', { 'background-nav': props.bgColor ? true : false }]">
    <logo-com></logo-com>
    <div v-config:open_homne_menu class="center">
      <el-menu
        :default-active="route.path"
        class="el-menu-demo"
        mode="horizontal"
        :ellipsis="false"
        router
        :popper-offset="10"
      >
        <template v-for="(item, index) in indexMenuList" :key="index">
          <!-- 只显示启用中的 -->
          <index-menu-item v-if="item.status === 1" :item="item" :key-index="item.name + index" />
        </template>
        <!-- <el-menu-item @click="toArticles">求职攻略</el-menu-item> -->
      </el-menu>
    </div>
    <!-- GitHub -->
    <div class="right">
      <!-- 今日签到总人数 -->
      <span v-config:open_sign_in class="attendance-total">今日已签到{{ attendanceTotal }}人~</span>
      <!-- 签到按钮 -->
      <div v-config:open_sign_in class="attendance-box">
        <div
          v-if="!appStore.useUserInfoStore.userIntegralInfo.isattendance"
          class="button"
          @click="toAttendance"
        >
          <svg-icon icon-name="icon-tubiao_bianji" size="12px" color="#789e45"></svg-icon>
          <span> 签到 </span>
        </div>
        <el-tooltip v-else content="今天您已经签过到啦~">
          <div class="button" @click="toAttendance">已签到</div>
        </el-tooltip>
      </div>
      <!-- 全站免费用户则不显示 -->
      <template v-if="!isAllFree">
        <!-- 开通会员 -->
        <div v-config:open_membership class="membership-box" @click="toMembership">
          <template v-if="membershipStatus === 'none'">
            <el-popover popper-class="create-membership-popper">
              <template #reference>
                <div class="content-box not-membership">
                  <img
                    src="@/assets/images/membership.svg"
                    alt="猫步会员"
                    title="会员"
                    width="20"
                  />
                  <span>开通会员</span>
                </div>
              </template>
              <div class="create-membership-pop-content">
                <div
                  v-for="(item, index) in membershipCardList"
                  :key="index"
                  :class="[
                    'member-goods-item',
                    ['monthly', 'yearly', 'lifetime'].indexOf(item.value) > -1
                      ? item.value
                      : 'monthly'
                  ]"
                >
                  <template v-if="['monthly', 'yearly', 'lifetime'].indexOf(item.value) > -1">
                    <img :src="getAssetsImagesFile(`membership/${item.value}.gif`)" />
                  </template>
                  <template v-else>
                    <div>
                      <img :src="getAssetsImagesFile(`membership/monthly.gif`)" />
                    </div>
                  </template>
                  <div class="info-container">
                    <div :class="['goods-name', `name-${item.value}`]">
                      <img
                        src="@/assets/images/membership.svg"
                        alt="猫步会员"
                        title="会员"
                        width="20"
                      />
                      开通{{ item.label }}
                    </div>
                    <div v-if="item.badge" class="nav-plan-badge">{{ item.badge }}</div>
                    <div class="goods-tips">
                      <p>{{ item.description }}</p>
                      <p>{{ item.resumeQuota }}简历存储</p>
                      <p>无限制导出</p>
                      <p>无限制使用AI</p>
                    </div>
                    <div
                      :class="['price-desc', `desc-${item.value}`]"
                      @click.stop="toMembership(item.value)"
                    >
                      立即开通
                    </div>
                  </div>
                </div>
              </div>
            </el-popover>
          </template>

          <div
            v-else-if="isActiveMember"
            class="content-box is-membership"
          >
            <!-- <svg-icon icon-name="icon-VIP" size="20px" color="#789e45"></svg-icon> -->
            <img src="@/assets/images/membership.svg" alt="会员" title="会员" width="20" />
            <span v-if="membershipInfo.type === 'lifetime'">永久会员</span>
            <span v-else>剩余{{ membershipInfo.daysRemaining }}天</span>
          </div>
          <!-- 已过期 -->
          <div v-else class="content-box expiredDays">
            <span>{{ membershipStatusText }}</span>
          </div>
        </div>
        <!-- 简币 -->
        <div v-config:open_get_source_code class="jb-num-box" @click="toMyIntegral">
          <div class="content">
            <img
              width="18"
              src="@/assets/images/jianB.png"
              alt="简币"
              title="简币 - 您的专属虚拟货币"
            />
            <span>{{ appStore.useUserInfoStore.userIntegralInfo.integralTotal || 0 }}</span>
          </div>
        </div>
      </template>
      <!-- 登录注册以及用户展示区域 -->
      <div class="user-box">
        <div v-if="!appStore.useUserInfoStore.userInfo" class="logon-register-box">
          <el-button class="login-btn" type="primary" @click="openLoginDialog">
            <span v-config:open_sign> 注册/ </span>
            登录
          </el-button>
        </div>
        <div
          v-else
          :class="[
            'user-avatar-box',
            { 'user-avatar-box-vip': isActiveMember }
          ]"
        >
          <!-- vip图标 -->
          <div
            v-if="isActiveMember"
            class="user-vip-icon"
          >
            <img src="@/assets/images/membership.svg" alt="会员" title="会员" width="18" />
          </div>
          <el-dropdown v-config:open_person_in :teleported="false">
            <span class="el-dropdown-link">
              <el-avatar
                v-if="appStore.useUserInfoStore.userInfo.photos.profilePic.url"
                :size="45"
                :src="appStore.useUserInfoStore.userInfo.photos.profilePic.url"
                alt="用户头像"
                title="用户个人头像"
              />
              <el-avatar v-else :size="45">
                {{ appStore.useUserInfoStore.userInfo.name.split('')[0] }}
              </el-avatar>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="toPerson">个人中心</el-dropdown-item>
                <el-dropdown-item v-if="!isAllFree" @click="toMyIntegral">
                  我的资产
                </el-dropdown-item>
                <!-- 管理员入口 -->
                <el-dropdown-item
                  v-if="
                    appStore.useUserInfoStore.userInfo &&
                    appStore.useUserInfoStore.userInfo.roles.indexOf('Admin') !== -1
                  "
                  @click="toAdmin"
                >
                  管理端
                </el-dropdown-item>
                <!-- 组织管理员入口 -->
                <el-dropdown-item
                  v-if="
                    appStore.useUserInfoStore.userInfo &&
                    appStore.useUserInfoStore.userInfo.roles.indexOf('OrgAdmin') !== -1
                  "
                  @click="toOrgAdmin"
                >
                  组织管理
                </el-dropdown-item>
                <el-dropdown-item @click="loginout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <!-- 移动端菜单按钮 -->
      <div class="mobile-menu-btn" @click="mobileMenuVisible = true">
        <el-icon :size="22"><Menu /></el-icon>
      </div>
    </div>
  </div>
  <!-- 移动端导航抽屉 -->
  <el-drawer
    v-model="mobileMenuVisible"
    direction="rtl"
    size="82%"
    :with-header="false"
    append-to-body
    class="mobile-nav-drawer"
  >
    <div class="mobile-nav-panel">
      <div class="mobile-nav-head">
        <logo-com></logo-com>
        <div class="mobile-nav-close" @click="mobileMenuVisible = false">
          <el-icon :size="20"><Close /></el-icon>
        </div>
      </div>
      <div class="mobile-nav-user">
        <template v-if="!appStore.useUserInfoStore.userInfo">
          <el-button class="mobile-login-btn" type="primary" @click="mobileAction(openLoginDialog)">
            注册 / 登录
          </el-button>
        </template>
        <template v-else>
          <el-avatar
            :size="40"
            :src="appStore.useUserInfoStore.userInfo.photos?.profilePic?.url || undefined"
          >
            {{ appStore.useUserInfoStore.userInfo.name?.slice(0, 1) }}
          </el-avatar>
          <div class="mobile-user-name">{{ appStore.useUserInfoStore.userInfo.name }}</div>
        </template>
      </div>
      <div class="mobile-nav-menus">
        <template v-for="(item, index) in indexMenuList" :key="index">
          <template v-if="item.status === 1">
            <div v-if="item.children && item.children.length" class="mobile-menu-group">
              <div class="mobile-menu-group-title">{{ item.title }}</div>
              <template v-for="(child, cIndex) in item.children" :key="cIndex">
                <div
                  v-if="child.status === 1"
                  class="mobile-menu-item"
                  :class="{ active: route.path === child.path }"
                  @click="handleMobileMenuItem(child)"
                >
                  {{ child.title }}
                </div>
              </template>
            </div>
            <div
              v-else
              class="mobile-menu-item"
              :class="{ active: route.path === item.path }"
              @click="handleMobileMenuItem(item)"
            >
              {{ item.title }}
            </div>
          </template>
        </template>
      </div>
      <div v-if="appStore.useUserInfoStore.userInfo" class="mobile-nav-actions">
        <div class="mobile-nav-action" @click="mobileAction(toPerson)">个人中心</div>
        <div v-if="!isAllFree" class="mobile-nav-action" @click="mobileAction(toMyIntegral)">
          我的资产
        </div>
        <div
          v-if="appStore.useUserInfoStore.userInfo.roles?.indexOf('Admin') !== -1"
          class="mobile-nav-action"
          @click="mobileAction(toAdmin)"
        >
          管理端
        </div>
        <div
          v-if="appStore.useUserInfoStore.userInfo.roles?.indexOf('OrgAdmin') !== -1"
          class="mobile-nav-action"
          @click="mobileAction(toOrgAdmin)"
        >
          组织管理
        </div>
        <div class="mobile-nav-action danger" @click="mobileAction(loginout)">退出登录</div>
      </div>
      <div class="mobile-nav-extra">
        <div v-config:open_sign_in class="mobile-extra-item" @click="mobileAction(toAttendance)">
          <span>{{ !appStore.useUserInfoStore.userIntegralInfo.isattendance ? '每日签到' : '今日已签到' }}</span>
          <span class="extra-muted">今日已签到 {{ attendanceTotal }} 人</span>
        </div>
        <template v-if="!isAllFree">
          <div v-config:open_membership class="mobile-extra-item" @click="mobileAction(toMembership)">
            <span>{{ isActiveMember ? membershipStatusText : membershipStatus === 'expired' ? '会员已过期 · 续费' : '开通会员' }}</span>
          </div>
          <div v-config:open_get_source_code class="mobile-extra-item" @click="mobileAction(toMyIntegral)">
            <span>我的简币</span>
            <span class="extra-muted">{{ appStore.useUserInfoStore.userIntegralInfo.integralTotal || 0 }}</span>
          </div>
        </template>
      </div>
    </div>
  </el-drawer>
  <!-- 签到弹窗 -->
  <attendance-dialog
    :dialog-attendance-visible="dialogAttendanceVisible"
    @success="attendanceSuccess"
    @close="closeAttendanceDialog"
  ></attendance-dialog>
</template>
<script setup lang="ts">
  import appStore from '@/store';
  import LoginDialog from '@/components/LoginDialog/LoginDialog';
  import { getTodayAttendancePersonTotalAsync } from '@/http/api/integral';
  import { storeToRefs } from 'pinia';
  import IndexMenuItem from './components/IndexMenuItem.vue';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';
  import { formatPlanPerDay } from '@/config/membership';
  import { getAssetsImagesFile } from '@/utils/common';
  import { Menu, Close } from '@element-plus/icons-vue';

  // 移动端导航抽屉
  const mobileMenuVisible = ref(false);
  const mobileAction = (fn: () => void) => {
    mobileMenuVisible.value = false;
    fn();
  };
  const handleMobileMenuItem = (item: any) => {
    mobileMenuVisible.value = false;
    if (item.isRouter === 1) {
      router.push(item.path);
      return;
    }
    if (item.path.includes('http')) {
      if (item.path.includes('jobzx')) {
        const { token } = appStore.useTokenStore;
        let id = '';
        if (token) {
          id = appStore.useUserInfoStore.userInfo._id;
        }
        window.open(item.path + '&id=' + id, '_blank', 'noopener,noreferrer');
        return;
      }
      window.open(item.path, '_blank', 'noopener,noreferrer');
    } else {
      window.open(`https://maobucv.com${item.path}`, '_blank', 'noopener,noreferrer');
    }
  };

  interface IBgcColor {
    bgColor?: string;
    fontColor?: string;
    position?: string;
    iconColor?: string;
  }
  const route = useRoute();
  const props = withDefaults(defineProps<IBgcColor>(), {
    bgColor: '',
    fontColor: '',
    iconColor: '#fff',
    position: 'fixed'
  });

  const { userInfo } = storeToRefs(appStore.useUserInfoStore);

  // 查询首页导航菜单
  const { getIndexMenuList } = appStore.useIndexMenuStore;
  getIndexMenuList();

  // 菜单列表
  const { indexMenuList } = storeToRefs(appStore.useIndexMenuStore);

  // 获取用户会员信息与统一权限判断
  const membershipStore = appStore.useMembershipStore;
  const { membershipInfo, membershipPlans } = storeToRefs(membershipStore);
  const { isActiveMember, isAllFree, membershipStatus, membershipStatusText } =
    useMembershipAccess();

  const nameColor = computed(() => {
    return props.fontColor ? '#2ddd9d' : 'green';
  });

  // 打开注册弹窗
  // const openRegisterDialog = () => {
  //   LoginDialog(false);
  // };

  // 打开登录弹窗
  const openLoginDialog = () => {
    LoginDialog(true);
  };

  const router = useRouter();

  // 跳转至个人中心页
  const toPerson = () => {
    router.push('/person');
  };

  // 跳转至源码
  // const toWebCode = () => {
  //   router.push('/webcode');
  // };

  // 跳转至管理员界面
  const toAdmin = () => {
    router.push('/admin');
  };

  // 跳转至组织管理员界面
  const toOrgAdmin = () => {
    router.push('/orgAdmin');
  };

  // 跳转至开通会员（携带套餐预选）
  const toMembership = (planType?: string) => {
    if (typeof planType === 'string' && planType) {
      router.push({ path: '/membership', query: { plan: planType } });
    } else {
      router.push('/membership');
    }
  };

  // 跳转至我的资产
  const toMyIntegral = () => {
    router.push('/person/personIntegral');
  };

  // 退出登录
  const { saveToken } = appStore.useTokenStore;
  const { saveUserInfo } = appStore.useUserInfoStore;
  const { setUuid } = appStore.useRefreshStore;
  const { saveIntegralInfo } = appStore.useUserInfoStore;
  const { saveMembershipInfo } = appStore.useMembershipStore;
  const loginout = () => {
    saveToken(''); // 清除token
    saveUserInfo(''); // 清除用户信息
    saveIntegralInfo(''); // 清除用户简币信息
    saveMembershipInfo(''); // 清除会员信息
    setUuid(); // 全局刷新
    router.push('/');
  };

  // 签到
  const dialogAttendanceVisible = ref<boolean>(false);
  const toAttendance = async () => {
    dialogAttendanceVisible.value = true;
  };

  // 签到成功
  const attendanceSuccess = async () => {
    getTodayAttendancePersonTotal(); // 重新获取今日签到人数
  };

  // 关闭签到弹窗
  const closeAttendanceDialog = () => {
    dialogAttendanceVisible.value = false;
  };

  // 获取今日签到总人数
  const attendanceTotal = ref<number>(0);
  const getTodayAttendancePersonTotal = async () => {
    const data = await getTodayAttendancePersonTotalAsync();
    if (data.status === 200) {
      attendanceTotal.value = data.data;
    } else {
      ElMessage.error(data.message);
    }
  };
  getTodayAttendancePersonTotal();

  // 会员套餐配置（统一从会员 store 缓存读取）
  const membershipCardList = computed(() =>
    membershipPlans.value.map((plan) => ({
      label: plan.label,
      value: plan.type,
      price: plan.price,
      orgPrice: plan.originalPrice,
      badge: plan.badge,
      description: plan.description,
      perDay: formatPlanPerDay(plan),
      resumeQuota: plan.type === 'monthly' ? '4份' : plan.type === 'yearly' ? '8份' : '无限'
    }))
  );
  membershipStore.loadMembershipPlans();
</script>
<style lang="scss" scoped>
  .background-nav {
    // 增强毛玻璃效果
    backdrop-filter: blur(16px); // 增加模糊强度
    -webkit-backdrop-filter: blur(12px); // Safari 和其他 WebKit 浏览器
    background-color: rgba(255, 255, 255, 0.5); // 半透明背景（浅色）
    // background-color: rgba(0, 0, 0, 0.3); // 半透明背景（深色）

    // 备用背景颜色（如果浏览器不支持毛玻璃效果）
    @supports not (backdrop-filter: blur(12px)) {
      background-color: v-bind('props.bgColor');
    }
  }
  .mobile-menu-btn {
    display: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    margin-left: 8px;
    color: #21a474;
    cursor: pointer;
    flex-shrink: 0;
  }
  .nav-bar-box {
    display: flex;
    height: 65px;
    width: 100%;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    z-index: 10;
    user-select: none;
    padding: 0 20px 0 30px;
    position: v-bind('props.position');
    top: 0;
    transition: all 0.3s;

    .center {
      flex: 1;
      height: 100%;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      padding-left: 2vw;
      .el-menu {
        border: none;
        height: 100%;
        background-color: rgba(255, 255, 255, 0);
        display: flex;
        justify-content: center;
        align-items: center;
        :deep(.el-menu-item) {
          height: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
          // 渐变字体
          background: linear-gradient(45deg, #2ddd9d, #137c56) !important; // 自定义渐变颜色
          -webkit-background-clip: text !important; // Safari 和其他 WebKit 浏览器
          background-clip: text !important;
          padding: 0 15px !important;
          letter-spacing: 1px;
          font-size: 16px;
          border-bottom: 4px solid transparent;
          transition: all 0.3s;
          color: transparent;
          font-weight: 550;
          &:hover {
            border-color: #2ddd9d;
            background-color: rgba(#ccc, 0.1);
          }
        }
        .el-sub-menu {
          height: 100%;
          // 渐变字体
          background: linear-gradient(45deg, #2ddd9d, #137c56); // 自定义渐变颜色
          -webkit-background-clip: text; // Safari 和其他 WebKit 浏览器
          background-clip: text;
          border-bottom: 4px solid transparent;
          width: 130px;
          color: transparent;
          font-weight: 550;
          &:hover {
            border-bottom: 4px solid #2ddd9d !important;
            background-color: rgba(#ccc, 0.1);
          }
          :deep(.el-sub-menu__title) {
            letter-spacing: 1px;
            font-size: 16px;
            // 渐变字体
            background: linear-gradient(45deg, #2ddd9d, #137c56); // 自定义渐变颜色
            -webkit-background-clip: text; // Safari 和其他 WebKit 浏览器
            background-clip: text;
            border: none;
            color: transparent;
            font-weight: 550;
            &:hover {
              background-color: rgba(#ccc, 0.1);
            }
            .el-sub-menu__icon-arrow {
              color: #21a474;
            }
          }
        }
        .is-active {
          background-color: rgba(255, 255, 255, 0);
          // color: #21a474;
          border-bottom: 4px solid #2ddd9d !important;
        }
      }
    }
    .right {
      display: flex;
      align-items: center;
      .attendance-total {
        font-size: 12px;
        color: v-bind('props.fontColor');
        margin-right: 20px;
        letter-spacing: 1px;
        flex-shrink: 0;
      }
      .contact-me {
        cursor: pointer;
        margin-right: 15px;
        font-size: 14px;
        color: v-bind('props.iconColor');
      }
      .svg-icon {
        cursor: pointer;
      }

      .attendance-box {
        margin-right: 10px;
        height: 28px;
        flex-shrink: 0;
        .button {
          height: 100%;
          padding: 6px 8px 6px 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          align-items: center;
          border: 1px solid v-bind('props.fontColor');
          text-align: center;
          color: v-bind('props.fontColor');
          letter-spacing: 2px;
          font-size: 13px;
          border-radius: 15px;
          overflow: visible;
          cursor: pointer;
          -webkit-transition: all 0.2s;
          -moz-transition: all 0.2s;
          -ms-transition: all 0.2s;
          transition: all 0.2s;
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
          transition: all 0.3s;
          &:hover {
            opacity: 0.7;
          }
          .svg-icon {
            margin-right: 2px;
          }
          span {
            margin-left: 2px;
          }
        }
        .have-attend {
          border: 1px solid v-bind('props.fontColor');
          color: v-bind('props.fontColor');
          padding: 6px 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          align-items: center;
          text-align: center;
          letter-spacing: 4px;
          font-size: 13px;
          border-radius: 15px;
          overflow: visible;
        }
      }
      .get-source-code {
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 10px;
        cursor: pointer;
        transition: all 0.3s;
        &:hover {
          opacity: 0.9;
        }
        .content-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 5px 10px;
          background-color: #83ffd1;
          border-radius: 15px;
          font-size: 13px;
          span {
            font-size: 12px;
            letter-spacing: 1px;
            color: #617745;
            margin: 2px 0 0 4px;
          }
          .svg-icon {
            margin-right: 5px;
          }
        }
        .expiredDays {
          background-color: #3b7962;
          span {
            color: rgb(237, 218, 218);
          }
        }
      }
      .membership-box {
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 8px;
        height: 28px;
        cursor: pointer;
        transition: all 0.3s;
        flex-shrink: 0;
        &:hover {
          opacity: 0.9;
        }
        .content-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 10px;
          height: 100%;
          background-color: #83ffd1;
          border-radius: 15px;
          font-size: 13px;
          span {
            font-size: 12px;
            letter-spacing: 1px;
            color: #617745;
            margin: 2px 0 3px 4px;
          }
          .svg-icon {
            margin-right: 5px;
          }
        }
        .not-membership {
          background: linear-gradient(
            300deg,
            #4c4d51,
            #2a2a31 10%,
            #85858a 40%,
            #393a3c 60%,
            #393838 80%,
            #5e5f62 100%
          );
          transition: all 0.3s;
          &:hover {
            opacity: 0.9;
          }
          span {
            color: #fff;
          }
        }
        .is-membership {
          background-image: linear-gradient(to right, #fa709a 0%, #f8da2c 100%);
          transition: all 0.3s;
          &:hover {
            opacity: 0.9;
          }
          span {
            color: #fff;
          }
        }
        .expiredDays {
          background: linear-gradient(
            300deg,
            #4c4d51,
            #2a2a31 10%,
            #85858a 40%,
            #393a3c 60%,
            #393838 80%,
            #5e5f62 100%
          );
          transition: all 0.3s;
          &:hover {
            opacity: 0.9;
          }
          span {
            color: #fff;
          }
        }
      }
      .jb-num-box {
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 0 0 10px;
        height: 28px;
        cursor: pointer;
        transition: all 0.3s;
        &:hover {
          opacity: 0.9;
        }
        .content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 10px;
          height: 100%;
          background-image: linear-gradient(to right, #fa709a 0%, #f8da2c 100%);
          border-radius: 15px;
          span {
            font-size: 13px;
            letter-spacing: 1px;
            color: #fff;
            margin-left: 2px;
          }
          img {
            margin-right: 2px;
          }
        }
      }
      .user-box {
        display: flex;
        .logon-register-box {
          display: flex;
          .el-button {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 30px;
            width: 65px;
          }
          .register-btn {
            margin-left: 15px;
          }
          .login-btn {
            height: 28px;
            background: #00b277;
            color: #fff;
            font-size: 12px;
            position: relative;
            padding: 0 12px;
            width: max-content;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 15px;
            border: 1px solid #00b277;
            transition: all 0.2s;
            margin-left: 15px;
            letter-spacing: 1px;
            &:hover {
              opacity: 0.9;
            }
            margin-bottom: 1px;
          }
        }
        .user-avatar-box {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: 15px;
          cursor: pointer;
          position: relative;
          right: -7px;
          bottom: 0;
          z-index: 1;
          .user-vip-icon {
            position: absolute;
            right: 13px;
            top: -12px;
            z-index: 2;
          }
          .name-content {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            color: v-bind('nameColor');
            background-color: v-bind('iconColor');
          }
          .el-dropdown {
            z-index: 1;
          }
        }
        .user-avatar-box-vip {
          position: relative;
          width: 45px; /* 同步实际头像尺寸 */
          height: 45px;
          border-radius: 50%;
          background: #fff;
        }

        .user-avatar-box-vip::before {
          content: '';
          position: absolute;
          top: -1px; /* 超细边框偏移量 */
          left: -1px;
          right: -1px;
          bottom: -1px;
          background: linear-gradient(45deg, #ffd700 25%, #ffaa00 50%, #ffd700 75%);
          background-size: 200% 100%; /* 优化小尺寸渐变效果 */
          border-radius: 50%;
          animation: vip-glow 4s linear infinite; /* 减慢动画速度 */
          z-index: -1;
        }

        .user-avatar-box-vip::after {
          content: '';
          position: absolute;
          top: 0; /* 贴合主容器 */
          left: 0;
          right: 0;
          bottom: 0;
          border-radius: 50%;
          box-shadow: 0 0 3px rgba(255, 215, 0, 0.3); /* 微型发光 */
          animation: vip-shine 2s ease-in-out infinite;
        }

        @keyframes vip-glow {
          0% {
            background-position: 200% 50%;
            transform: rotate(0deg);
          }
          100% {
            background-position: -200% 50%;
            transform: rotate(360deg);
          }
        }

        @keyframes vip-shine {
          0%,
          100% {
            opacity: 0.6;
            box-shadow: 0 0 2px #ffd70033;
          }
          50% {
            opacity: 1;
            box-shadow: 0 0 4px #ffd70066;
          }
        }
      }
    }

    @media screen and (max-width: 1366px) and (min-width: 1181px) {
      padding: 0 16px 0 20px;

      .center {
        padding-left: 12px;
      }

      .right .attendance-total {
        display: none;
      }
    }

    @media screen and (max-width: 1180px) {
      padding: 0 12px 0 16px;

      > .logo {
        height: 38px;
        flex-shrink: 0;
      }

      .center {
        display: none;
      }

      .right {
        .attendance-total,
        .attendance-box,
        .membership-box,
        .jb-num-box {
          display: none;
        }

        .user-box {
          .logon-register-box {
            .login-btn {
              margin-left: 0;
              white-space: nowrap;
            }
          }
          .user-avatar-box {
            margin-left: 0;
            right: 0;
            .el-avatar {
              width: 36px !important;
              height: 36px !important;
            }
          }
        }

        .mobile-menu-btn {
          display: flex;
        }
      }
    }

    @media screen and (max-width: 768px) {
      > .logo {
        height: 34px;
      }
    }
  }
</style>
<style lang="scss">
  .mobile-nav-drawer {
    .el-drawer__body {
      padding: 0 !important;
    }
    .mobile-nav-panel {
      height: 100%;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      padding: 16px 16px calc(20px + env(safe-area-inset-bottom, 0px));
      overflow-y: auto;
      background: #fff;
    }
    .mobile-nav-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 44px;
      margin-bottom: 12px;
      .logo {
        height: 34px;
      }
      .mobile-nav-close {
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #666;
        border-radius: 50%;
        background: #f5f7fa;
        cursor: pointer;
      }
    }
    .mobile-nav-user {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px;
      border-radius: 12px;
      background: linear-gradient(135deg, #f0fdf9, #eef6ff);
      margin-bottom: 14px;
      .mobile-login-btn {
        width: 100%;
        height: 40px;
        border-radius: 20px;
        font-size: 15px;
      }
      .mobile-user-name {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
    .mobile-nav-menus {
      flex: 1;
      .mobile-menu-group-title {
        font-size: 12px;
        color: #909399;
        padding: 8px 4px 4px;
        letter-spacing: 1px;
      }
      .mobile-menu-item {
        display: flex;
        align-items: center;
        min-height: 44px;
        padding: 0 12px;
        border-radius: 10px;
        font-size: 15px;
        color: #303133;
        cursor: pointer;
        &.active {
          color: #00b277;
          background: rgba(0, 178, 119, 0.08);
          font-weight: 600;
        }
      }
    }
    .mobile-nav-actions {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #f0f0f0;
      .mobile-nav-action {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 38px;
        border-radius: 10px;
        background: #f5f7fa;
        font-size: 13px;
        color: #606266;
        cursor: pointer;
        &.danger {
          color: #f56c6c;
        }
      }
    }
    .mobile-nav-extra {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #f0f0f0;
      .mobile-extra-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 42px;
        padding: 0 4px;
        font-size: 14px;
        color: #303133;
        cursor: pointer;
        .extra-muted {
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }
  .navbar-popper-box {
    // overflow: hidden;
    border: none;
    border-radius: 0;

    .el-menu {
      padding: 0;
      min-width: 130px;
      .el-menu-item {
        height: 50px;
        font-size: 14px;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        letter-spacing: 1px;
        // 渐变字体
        background: linear-gradient(45deg, #2ddd9d, #137c56); // 自定义渐变颜色
        -webkit-background-clip: text; // Safari 和其他 WebKit 浏览器
        background-clip: text;
      }
      .el-sub-menu {
        height: 50px;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        // 渐变字体
        background: linear-gradient(45deg, #2ddd9d, #137c56); // 自定义渐变颜色
        -webkit-background-clip: text; // Safari 和其他 WebKit 浏览器
        background-clip: text;
        padding: 0 15px !important;
        letter-spacing: 1px;
        font-size: 16px;
        border-bottom: 4px solid transparent;
        transition: all 0.3s;
        color: transparent;
        font-weight: 550;
        &:hover {
          background-color: rgba(#ccc, 0.1);
        }
        :deep(.el-sub-menu__title) {
          letter-spacing: 1px;
          font-size: 16px;
          // 渐变字体
          background: linear-gradient(45deg, #2ddd9d, #137c56); // 自定义渐变颜色
          -webkit-background-clip: text; // Safari 和其他 WebKit 浏览器
          background-clip: text;
          border: none;
          color: transparent;
          font-weight: 550;
          &:hover {
            background-color: rgba(#ccc, 0.1);
          }
          .el-sub-menu__icon-arrow {
            color: #21a474;
          }
        }
      }
    }
  }

  // 开通会员浮窗
  .create-membership-popper {
    width: 260px !important;
    padding: 15px 5px 0 5px !important;
    border-radius: 12px;
    .create-membership-pop-content {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      .member-goods-item {
        width: 235px;
        height: 150px;
        border-radius: 12px;
        background-repeat: no-repeat;
        background-size: cover;
        position: relative;
        cursor: pointer;
        transition: all 0.3s;
        flex-shrink: 0;
        margin-bottom: 15px;
        padding: 10px 15px;
        img {
          width: 94px;
          height: 94px;
          position: absolute;
          right: 16px;
          top: 14px;
          z-index: 1;
        }
        .nav-plan-badge {
          position: absolute;
          top: -12px;
          left: 12px;
          z-index: 3;
          padding: 1px 9px;
          border-radius: 999px;
          background: linear-gradient(135deg, #f97316, #ef4444);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          line-height: 1.6;
          white-space: nowrap;
          box-shadow: 0 3px 8px rgba(239, 68, 68, 0.25);
        }
        .info-container {
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          .goods-name {
            font-size: 15px;
            font-weight: 600;
            line-height: 28px;
            display: flex;
            align-items: center;
            z-index: 10;
            img {
              width: 22px;
              height: auto;
              margin-right: 5px;
              position: inherit;
              margin-bottom: 2px;
            }
          }
          .goods-tips {
            flex: 1;
            font-size: 12px;
            color: #333;
            margin: 5px 0 10px 0;
          }
          .price-desc {
            font-size: 12px;
            letter-spacing: 1px;
            font-weight: 400;
            color: #72511d !important;
            background: linear-gradient(270deg, #ada48a, #eae5b7 45%, #f5efd6);
            width: fit-content;
            padding: 2px 10px;
            border-radius: 40px;
            box-shadow: 0 0 10px rgba(26, 22, 15, 0.3);
            transition: all 0.3s;
            &:hover {
              opacity: 0.8;
            }
          }
          .name-monthly {
            background: linear-gradient(70.95deg, #3974af 29.76%, #2d537a 71.28%);
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          .name-yearly {
            background: linear-gradient(83.16deg, #af764c 19.01%, #774d26 88.14%);
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          .name-lifetime {
            background: linear-gradient(83.16deg, #4c50af 19.01%, #3b2677 88.14%);
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          .desc-monthly {
            color: #6face1;
          }
          .desc-yearly {
            color: #c99b68;
          }
          .desc-lifetime {
            color: #746dbb;
          }
        }
      }
      .active {
        border: 1.5px solid #2d537a;
      }
      .monthly {
        background-image: url(@/assets/images/membership/membership-monthly.png);
      }
      .yearly {
        background-image: url(@/assets/images/membership/membership-yearly.png);
      }
      .lifetime {
        background-image: url(@/assets/images/membership/membership-lifetime.png);
      }
    }
  }
</style>
