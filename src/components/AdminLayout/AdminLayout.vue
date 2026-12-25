<template>
  <div class="admin-box">
    <!-- 顶部导航 -->
    <div class="top">
      <div class="nav-left">
        <logo-com icon-color="#74a274" font-color="#74a274"></logo-com>
      </div>
      <div class="mobile-menu-btn" @click="mobileMenuOpen = !mobileMenuOpen">
        <el-icon :size="20"><Expand /></el-icon>
      </div>
    </div>
    <div class="bottom">
      <div v-if="mobileMenuOpen" class="mobile-menu-mask" @click="mobileMenuOpen = false"></div>
      <!-- 左侧菜单（系统管理端 / 组织管理端各自传入） -->
      <component :is="menuComponent" :class="{ 'mobile-menu-open': mobileMenuOpen }" />
      <!-- 右侧内容 -->
      <div class="bottom-right">
        <div class="content">
          <router-view></router-view>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import type { Component, PropType } from 'vue';
  import { Expand } from '@element-plus/icons-vue';

  defineProps<{
    menuComponent: Component;
  }>();

  const route = useRoute();
  const mobileMenuOpen = ref(false);

  watch(
    () => route.fullPath,
    () => {
      mobileMenuOpen.value = false;
    }
  );
</script>

<style lang="scss" scoped>
  .admin-box {
    display: flex;
    flex-direction: column;
    height: calc(100vh);

    .mobile-menu-btn,
    .mobile-menu-mask {
      display: none;
    }

    .top {
      height: 50px;
      width: 100%;
      background-color: #fff;
      position: sticky;
      top: 0;
      display: flex;
      justify-content: space-between;
      box-shadow: 0 5px 21px 0 rgb(78 78 78 / 5%);
      box-sizing: border-box;
      z-index: 10;

      .nav-left {
        width: 210px;
        display: flex;
        align-items: center;
        user-select: none;
        padding-left: 30px;
        box-sizing: border-box;

        img {
          width: 60px;
          height: 60px;
          cursor: pointer;
        }

        span {
          letter-spacing: 4px;
          font-size: 22px;
          font-weight: 600;
          color: #74a274;
          cursor: pointer;
        }
      }
    }

    .bottom {
      display: flex;
      flex: 1;

      .bottom-right {
        flex: 1;
        height: calc(100vh - 50px);
        box-sizing: border-box;
        padding: 15px;
        overflow: auto;

        .content {
          width: 100%;
          min-height: 100%;
          border-radius: 5px;
          background-color: #fff;
          padding: 15px;
          box-sizing: border-box;
        }
      }
    }
  }

  @media screen and (max-width: 1024px) {
    .admin-box {
      height: 100dvh;
      overflow: hidden;

      .top {
        flex-shrink: 0;
        z-index: 1105;
        min-height: 50px;

        .nav-left {
          width: auto;
          padding-left: 12px;

          img {
            width: 40px;
            height: 40px;
          }

          span {
            font-size: 18px;
            letter-spacing: 2px;
          }
        }
      }

      .mobile-menu-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        margin: auto 10px auto 0;
        border-radius: 8px;
        color: #74a274;
        background: #f3f8f5;
        cursor: pointer;
        flex-shrink: 0;
      }

      .bottom {
        position: relative;
        min-width: 0;
        min-height: 0;
        overflow: hidden;

        .mobile-menu-mask {
          display: block;
          position: fixed;
          inset: 50px 0 0 0;
          z-index: 1090;
          background: rgba(0, 0, 0, 0.35);
        }
      }

      :deep(.admin-left-menu-box) {
        position: fixed;
        top: 50px;
        left: 0;
        bottom: 0;
        width: 248px;
        max-width: 82vw;
        height: auto;
        z-index: 1100;
        transform: translateX(-105%);
        transition: transform 0.25s ease;
        box-shadow: 4px 0 20px rgba(0, 0, 0, 0.12);
        background: #fff;

        &.mobile-menu-open {
          transform: translateX(0);
        }
      }

      .bottom-right {
        width: 100%;
        min-width: 0;
        height: auto;
        flex: 1;
        padding: 10px;
        overflow-y: auto;
        overflow-x: hidden;

        .content {
          padding: 10px;
          min-width: 0;
        }
      }
    }
  }
</style>
