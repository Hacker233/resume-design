<template>
  <div class="admin-box" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    <div class="admin-route-progress" :class="{ 'is-active': routeLoading }"></div>
    <div
      v-if="mobileMenuOpen"
      class="mobile-menu-mask"
      @click="mobileMenuOpen = false"
    ></div>

    <aside class="admin-sidebar" :class="{ 'mobile-menu-open': mobileMenuOpen }">
      <router-link to="/admin/panel" class="sidebar-brand">
        <span class="brand-mark">猫</span>
        <span v-if="!sidebarCollapsed" class="brand-text">
          <strong>猫步简历</strong>
          <em>管理后台</em>
        </span>
      </router-link>

      <div class="sidebar-menu">
        <component
          :is="menuComponent"
          :collapsed="sidebarCollapsed"
          @navigate="mobileMenuOpen = false"
        />
      </div>

      <div class="sidebar-footer">
        <button
          type="button"
          class="collapse-btn"
          :title="sidebarCollapsed ? '展开菜单' : '收起菜单'"
          @click="toggleSidebar"
        >
          <el-icon :size="18">
            <Expand v-if="sidebarCollapsed" />
            <Fold v-else />
          </el-icon>
          <span v-if="!sidebarCollapsed">收起菜单</span>
        </button>
      </div>
    </aside>

    <section class="admin-main">
      <header class="admin-header">
        <button
          type="button"
          class="mobile-menu-btn"
          aria-label="打开菜单"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <el-icon :size="19"><Expand /></el-icon>
        </button>

        <div class="header-title">
          <nav class="header-breadcrumb" aria-label="面包屑">
            <span>管理后台</span>
            <i>/</i>
            <span class="is-current">{{ pageTitle }}</span>
          </nav>
          <h1>{{ pageTitle }}</h1>
        </div>

        <div class="header-actions">
          <el-tooltip content="刷新当前页面" placement="bottom">
            <button type="button" class="icon-action" @click="refreshPage">
              <el-icon :size="18"><Refresh /></el-icon>
            </button>
          </el-tooltip>
          <el-tooltip content="访问前台网站" placement="bottom">
            <a class="icon-action" href="/" target="_blank" rel="noopener noreferrer">
              <el-icon :size="18"><HomeFilled /></el-icon>
            </a>
          </el-tooltip>
          <div class="admin-user">
            <div class="user-avatar">
              <img v-if="avatarUrl" :src="avatarUrl" :alt="userName" />
              <span v-else>{{ userInitial }}</span>
            </div>
            <div class="user-info">
              <strong>{{ userName }}</strong>
              <span>{{ userEmail || '管理员' }}</span>
            </div>
          </div>
        </div>
      </header>

      <main class="admin-content">
        <div class="content">
          <router-view v-slot="{ Component }">
            <transition name="admin-fade" mode="out-in">
              <component
                :is="Component"
                :key="`${route.fullPath}-${renderVersion}`"
              />
            </transition>
          </router-view>
        </div>
      </main>
    </section>
  </div>
</template>

<script lang="ts" setup>
  import type { Component } from 'vue';
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import { Expand, Fold, HomeFilled, Refresh } from '@element-plus/icons-vue';
  import appStore from '@/store';

  defineProps<{
    menuComponent: Component;
  }>();

  const route = useRoute();
  const mobileMenuOpen = ref(false);
  const routeLoading = ref(false);
  let routeTimer: ReturnType<typeof setTimeout> | null = null;
  const renderVersion = ref(0);
  const SIDEBAR_KEY = 'maobu_admin_sidebar_collapsed';
  const sidebarCollapsed = ref(localStorage.getItem(SIDEBAR_KEY) === '1');

  const userInfo = computed(() => appStore.useUserInfoStore.userInfo || {});
  const userName = computed(() => userInfo.value?.name || '管理员');
  const userEmail = computed(() => userInfo.value?.email || '');
  const avatarUrl = computed(() => userInfo.value?.photos?.profilePic?.url || '');
  const userInitial = computed(() => userName.value.slice(0, 1).toUpperCase());

  const pageTitle = computed(() => {
    const current = String(route.meta?.title || '').trim();
    return current && current !== '管理员后台' ? current : '工作台';
  });

  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value;
    localStorage.setItem(SIDEBAR_KEY, sidebarCollapsed.value ? '1' : '0');
  };

  const refreshPage = () => {
    renderVersion.value += 1;
  };

  watch(
    () => route.fullPath,
    () => {
      mobileMenuOpen.value = false;
      routeLoading.value = true;
      if (routeTimer) clearTimeout(routeTimer);
      routeTimer = setTimeout(() => {
        routeLoading.value = false;
      }, 420);
    }
  );

  onMounted(() => {
    document.body.classList.add('admin-theme');
  });

  onBeforeUnmount(() => {
    if (routeTimer) clearTimeout(routeTimer);
    document.body.classList.remove('admin-theme');
  });
</script>

<style lang="scss" scoped>
  .admin-box {
    --admin-sidebar-width: 248px;
    display: flex;
    height: 100dvh;
    overflow: hidden;
    background: var(--admin-bg);

    &.sidebar-collapsed {
      --admin-sidebar-width: 78px;
    }

    .mobile-menu-mask {
      display: none;
    }
  }

  .admin-route-progress {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    z-index: 2000;
    background: linear-gradient(90deg, #2dd4bf, #38bdf8, #0f9f7f);
    transform: scaleX(0);
    transform-origin: left center;
    opacity: 0;
    transition: transform 0.42s ease, opacity 0.2s ease;
    pointer-events: none;
    &.is-active {
      transform: scaleX(0.86);
      opacity: 1;
    }
  }

  .admin-fade-enter-active,
  .admin-fade-leave-active {
    transition: opacity 0.14s ease, transform 0.14s ease;
  }
  .admin-fade-enter-from {
    opacity: 0;
    transform: translateY(4px);
  }
  .admin-fade-leave-to {
    opacity: 0;
    transform: translateY(-2px);
  }

  .admin-sidebar {
    width: var(--admin-sidebar-width);
    flex: none;
    height: 100dvh;
    background:
      radial-gradient(circle at 20% 0%, rgba(45, 212, 191, 0.16), transparent 34%),
      linear-gradient(180deg, #0f1d31 0%, #0d192a 100%);
    color: #cbd5e1;
    display: flex;
    flex-direction: column;
    transition: width 0.22s ease;
    z-index: 30;
    box-shadow: 8px 0 28px rgba(15, 23, 42, 0.08);
  }

  .sidebar-brand {
    height: 68px;
    flex: none;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 18px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.14);
    overflow: hidden;
    white-space: nowrap;
    text-decoration: none;

    .brand-mark {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      flex: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #0f2a2a;
      font-size: 18px;
      font-weight: 800;
      background: linear-gradient(135deg, #99f6e4, #2dd4bf 55%, #38bdf8);
      box-shadow: 0 8px 20px rgba(45, 212, 191, 0.25);
    }

    .brand-text {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
      strong {
        color: #fff;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 1px;
      }
      em {
        font-style: normal;
        color: #7dd3c7;
        font-size: 11px;
        letter-spacing: 2px;
        margin-top: 3px;
      }
    }
  }

  .admin-box.sidebar-collapsed .sidebar-brand {
    padding: 0;
    justify-content: center;
  }

  .sidebar-menu {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  .sidebar-footer {
    flex: none;
    padding: 12px 14px 16px;
    border-top: 1px solid rgba(148, 163, 184, 0.14);
  }

  .collapse-btn {
    width: 100%;
    height: 38px;
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.04);
    color: #94a3b8;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.18s ease;
    &:hover {
      color: #fff;
      background: rgba(94, 234, 212, 0.12);
      border-color: rgba(94, 234, 212, 0.28);
    }
  }

  .admin-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    height: 100dvh;
  }

  .admin-header {
    flex: none;
    height: 68px;
    padding: 0 24px;
    display: flex;
    align-items: center;
    gap: 16px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--admin-border);
    position: relative;
    z-index: 20;

    .mobile-menu-btn {
      display: none;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      border: 1px solid var(--admin-border);
      background: #fff;
      color: #0f766e;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .header-title {
      min-width: 0;
      flex: 1;
      .header-breadcrumb {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 12px;
        color: #94a3b8;
        margin-bottom: 3px;
        i {
          font-style: normal;
          color: #cbd5e1;
        }
        .is-current {
          color: #0f766e;
          font-weight: 600;
        }
      }
      h1 {
        font-size: 19px;
        font-weight: 800;
        color: #0f172a;
        letter-spacing: -0.2px;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: none;

      .icon-action {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: 1px solid #e6edf5;
        background: #fff;
        color: #64748b;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.18s ease;
        text-decoration: none;
        &:hover {
          color: var(--el-color-primary);
          border-color: rgba(15, 159, 127, 0.28);
          background: #f2fbf8;
        }
      }

      .admin-user {
        display: flex;
        align-items: center;
        gap: 10px;
        padding-left: 10px;
        margin-left: 4px;
        border-left: 1px solid #e6edf5;
        .user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 12px;
          overflow: hidden;
          background: linear-gradient(135deg, #0f9f7f, #2563eb);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 14px;
          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
        .user-info {
          display: flex;
          flex-direction: column;
          line-height: 1.25;
          max-width: 170px;
          strong {
            font-size: 13px;
            color: #0f172a;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          span {
            font-size: 11px;
            color: #94a3b8;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }
  }

  .admin-content {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 20px 24px 28px;

    .content {
      min-height: 100%;
      max-width: 1680px;
      margin: 0 auto;
    }
  }

  @media screen and (max-width: 1024px) {
    .admin-box {
      --admin-sidebar-width: 248px;
    }

    .admin-sidebar {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: 258px;
      max-width: 84vw;
      transform: translateX(-105%);
      transition: transform 0.24s ease;
      z-index: 1100;
      &.mobile-menu-open {
        transform: translateX(0);
      }
      .sidebar-footer {
        display: none;
      }
    }

    .mobile-menu-mask {
      display: block !important;
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      backdrop-filter: blur(2px);
      z-index: 1090;
    }

    .admin-header {
      height: 62px;
      padding: 0 12px;
      gap: 10px;
      .mobile-menu-btn {
        display: flex;
      }
      .header-title {
        h1 {
          font-size: 16px;
        }
        .header-breadcrumb {
          display: none;
        }
      }
      .header-actions {
        gap: 6px;
        .icon-action {
          width: 34px;
          height: 34px;
        }
        .admin-user {
          padding-left: 6px;
          margin-left: 0;
          border-left: none;
          .user-info {
            display: none;
          }
        }
      }
    }

    .admin-content {
      padding: 12px 12px 22px;
    }
  }

  @media screen and (max-width: 420px) {
    .header-actions .icon-action:first-child {
      display: none;
    }
  }
</style>
