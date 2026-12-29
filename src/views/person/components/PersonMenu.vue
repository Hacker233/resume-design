<template>
  <div class="person-menu">
    <div v-for="group in visibleGroups" :key="group.title" class="menu-group">
      <div class="menu-group-title">{{ group.title }}</div>
      <button
        v-for="item in group.items"
        :key="item.index"
        type="button"
        class="menu-item"
        :class="{ active: currentIndex === item.index }"
        @click="toDetail(item)"
      >
        <span class="menu-icon">
          <svg-icon
            :icon-name="item.iconfont"
            size="18px"
            :color="currentIndex === item.index ? '#4457d6' : '#7c8aa0'"
          ></svg-icon>
        </span>
        <span class="menu-title">{{ item.title }}</span>
        <span class="menu-arrow">›</span>
        <span v-if="currentIndex === item.index" class="menu-indicator"></span>
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { ref } from 'vue';
  import appStore from '@/store';

  const menuGroups = [
    {
      title: '账户',
      items: [
        {
          index: 'PersonDetail',
          iconfont: 'icon-jibenziliao',
          title: '个人信息',
          path: '/person/personDetail',
          freeUserNotShow: false
        },
        {
          index: 'AccountSetting',
          iconfont: 'icon-shezhi',
          title: '账号设置',
          path: '/person/accountSetting',
          freeUserNotShow: false
        }
      ]
    },
    {
      title: '资产与权益',
      items: [
        {
          index: 'PersonIntegral',
          iconfont: 'icon-jifen',
          title: '我的资产',
          path: '/person/personIntegral',
          freeUserNotShow: true
        },
        {
          index: 'PersonSourceLicense',
          iconfont: 'icon-daimashili',
          title: '源码授权',
          path: '/person/sourceLicense',
          freeUserNotShow: false
        },
        {
          index: 'MyExportRecords',
          iconfont: 'icon-xiazai-wenjianxiazai-01',
          title: '导出记录',
          path: '/person/exportRecords',
          freeUserNotShow: false
        }
      ]
    },
    {
      title: '内容与记录',
      items: [
        {
          index: 'MyResume',
          iconfont: 'icon-xiangmujingli-04',
          title: '我的简历',
          path: '/person/myResume',
          freeUserNotShow: false
        },
        {
          index: 'MyOnlineResume',
          iconfont: 'icon-yulan',
          title: '在线简历',
          path: '/person/myOnlineResume',
          freeUserNotShow: false
        },
        {
          index: 'AiOptimizeLogs',
          iconfont: 'icon-zhinengyouhua',
          title: 'AI 诊断记录',
          path: '/person/aiOptimizeLogs',
          freeUserNotShow: false
        },
        {
          index: 'AiGenerateLogs',
          iconfont: 'icon-zujian',
          title: 'AI 生成记录',
          path: '/person/aiGenerateLogs',
          freeUserNotShow: false
        }
      ]
    }
  ];

  const visibleGroups = computed(() => {
    const isAllFree = Boolean(appStore.useUserInfoStore.userInfo?.isAllFree);
    return menuGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => !isAllFree || !item.freeUserNotShow)
      }))
      .filter((group) => group.items.length > 0);
  });

  const route = useRoute();
  const router = useRouter();
  const currentIndex = ref<any>(route.name);

  watch(
    () => route.name,
    (name) => {
      currentIndex.value = name;
    }
  );

  const toDetail = (item: any) => {
    currentIndex.value = item.index;
    if (route.path !== item.path) {
      router.push(item.path);
    }
  };
</script>

<style lang="scss" scoped>
  .person-menu {
    padding: 4px 12px 16px;

    .menu-group {
      padding-top: 10px;

      &:first-child {
        padding-top: 2px;
      }
    }

    .menu-group-title {
      padding: 0 10px 6px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.6px;
      color: #a0adbf;
    }

    .menu-item {
      position: relative;
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 10px;
      margin-bottom: 2px;
      border: none;
      border-radius: 10px;
      background: transparent;
      color: #4b5b70;
      cursor: pointer;
      text-align: left;
      transition: all 0.18s ease;

      .menu-icon {
        width: 28px;
        height: 28px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        background: #f4f7fb;
        flex-shrink: 0;
        transition: all 0.18s ease;
      }

      .menu-title {
        flex: 1;
        font-size: 13px;
        line-height: 1.4;
        white-space: nowrap;
      }

      .menu-arrow {
        font-size: 16px;
        color: #cbd5e1;
        line-height: 1;
      }

      .menu-indicator {
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 3px;
        height: 18px;
        border-radius: 0 4px 4px 0;
        background: linear-gradient(180deg, #4457d6, #7c5ce6);
      }

      &:hover {
        background: #f4f7fd;
        color: #2d3f8f;

        .menu-icon {
          background: #e8edff;
        }

        .menu-arrow {
          color: #7c8aa0;
        }
      }

      &.active {
        background: linear-gradient(90deg, #edf2ff 0%, #f5f7ff 100%);
        color: #3447c4;
        font-weight: 700;

        .menu-icon {
          background: #ffffff;
          box-shadow: 0 4px 10px rgba(68, 87, 214, 0.12);
        }

        .menu-arrow {
          color: #4457d6;
        }
      }
    }
  }

  @media screen and (max-width: 1240px) {
    .person-menu {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 10px 10px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      .menu-group {
        display: flex;
        align-items: center;
        gap: 4px;
        padding-top: 0;
        flex-shrink: 0;
      }

      .menu-group-title {
        display: none;
      }

      .menu-item {
        width: auto;
        flex-direction: column;
        justify-content: center;
        gap: 4px;
        min-width: 68px;
        padding: 7px 8px;
        margin-bottom: 0;
        border-radius: 10px;

        .menu-icon {
          width: 26px;
          height: 26px;
          border-radius: 8px;
        }

        .menu-title {
          flex: initial;
          font-size: 11px;
          line-height: 1.2;
        }

        .menu-arrow {
          display: none;
        }

        .menu-indicator {
          left: 50%;
          top: auto;
          bottom: 2px;
          width: 14px;
          height: 2px;
          transform: translateX(-50%);
          border-radius: 2px;
        }

        &.active {
          background: #eef2ff;
        }
      }
    }
  }
</style>
