<template>
  <div class="admin-left-menu-box" :class="{ 'is-collapsed': collapsed }">
    <div v-if="!collapsed" class="menu-search">
      <el-input
        v-model="keyword"
        placeholder="搜索菜单..."
        clearable
        :prefix-icon="Search"
      />
    </div>
    <c-scrollbar trigger="hover" class="menu-scroll">
      <el-menu
        :default-active="route.path"
        class="el-menu-demo admin-menu"
        :collapse="collapsed"
        :collapse-transition="false"
        :ellipsis="false"
        router
        :popper-offset="10"
        @select="handleSelect"
      >
        <template v-for="(item, index) in filteredMenuList" :key="index">
          <admin-menu-item
            v-if="item.status === 1"
            :item="item"
            :key-index="item.name + index"
          />
        </template>
      </el-menu>
      <div v-if="!filteredMenuList.length && !collapsed" class="menu-empty">
        没有匹配的菜单
      </div>
    </c-scrollbar>
  </div>
</template>

<script lang="ts" setup>
  import { computed, ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRoute } from 'vue-router';
  import { Search } from '@element-plus/icons-vue';
  import appStore from '@/store';
  import AdminMenuItem from './components/AdminMenuItem.vue';

  withDefaults(
    defineProps<{
      collapsed?: boolean;
    }>(),
    { collapsed: false }
  );
  const emit = defineEmits<{ (e: 'navigate'): void }>();

  const { getAdminMenuList } = appStore.useIndexMenuStore;
  getAdminMenuList();

  const { adminMenuList } = storeToRefs(appStore.useIndexMenuStore);
  const route = useRoute();
  const keyword = ref('');

  const filterNodes = (nodes: any[], kw: string): any[] => {
    const result: any[] = [];
    for (const node of nodes || []) {
      const selfMatched =
        String(node.title || '').toLowerCase().includes(kw) ||
        String(node.path || '').toLowerCase().includes(kw);
      const children = Array.isArray(node.children) && node.children.length
        ? filterNodes(node.children, kw)
        : [];
      if (selfMatched) {
        result.push(node);
      } else if (children.length) {
        result.push({ ...node, children });
      }
    }
    return result;
  };

  const filteredMenuList = computed(() => {
    const kw = keyword.value.trim().toLowerCase();
    if (!kw) return adminMenuList.value || [];
    return filterNodes(adminMenuList.value || [], kw);
  });

  const handleSelect = () => {
    emit('navigate');
  };
</script>

<style lang="scss">
  .admin-left-menu-box {
    height: 100%;
    width: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .menu-search {
      padding: 14px 14px 6px;
      flex: none;
      .el-input__wrapper {
        background: rgba(255, 255, 255, 0.06) !important;
        box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.16) inset !important;
        border-radius: 10px;
        .el-input__inner {
          color: #e2e8f0;
          &::placeholder {
            color: #64748b;
          }
        }
        .el-input__prefix {
          color: #64748b;
        }
      }
    }

    .menu-scroll {
      flex: 1;
      min-height: 0;
    }

    .iconfont {
      margin-right: 10px;
      flex: none;
    }

    .admin-menu {
      border: none;
      background: transparent;
      padding: 8px 10px 16px;
      --el-menu-bg-color: transparent;
      --el-menu-hover-bg-color: rgba(255, 255, 255, 0.06);
      --el-menu-text-color: #cbd5e1;
      --el-menu-active-color: #5eead4;
      --el-menu-item-height: 44px;
      --el-menu-sub-item-height: 40px;
      user-select: none;

      .el-menu-item,
      .el-sub-menu__title {
        height: 44px;
        line-height: 44px;
        margin-bottom: 4px;
        border-radius: 10px;
        color: #cbd5e1;
        font-size: 13.5px;
        font-weight: 500;
        padding-left: 14px !important;
        transition: all 0.16s ease;
        &:hover {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.07);
        }
      }

      .el-menu-item.is-active {
        color: #5eead4;
        background: linear-gradient(
          90deg,
          rgba(45, 212, 191, 0.2),
          rgba(45, 212, 191, 0.08)
        );
        box-shadow: inset 3px 0 0 #5eead4;
        font-weight: 700;
      }

      .el-sub-menu.is-active > .el-sub-menu__title {
        color: #ffffff;
      }

      .el-sub-menu .el-menu {
        background: transparent;
        padding-left: 8px;
      }

      .el-sub-menu .el-menu-item {
        height: 38px;
        line-height: 38px;
        padding-left: 34px !important;
        font-size: 13px;
      }

      &.el-menu--collapse {
        width: 100%;
        padding: 10px 8px;
        .el-menu-item,
        .el-sub-menu__title {
          padding-left: 0 !important;
          justify-content: center;
          text-align: center;
        }
        .iconfont {
          margin-right: 0;
        }
      }

      &:not(.el-menu--collapse) {
        width: 100%;
      }
    }

    .menu-empty {
      padding: 28px 16px;
      text-align: center;
      color: #64748b;
      font-size: 12px;
    }
  }

  /* 折叠时弹出的子菜单也使用深色主题 */
  .admin-menu-popper {
    background: #13233a !important;
    border: 1px solid rgba(148, 163, 184, 0.16) !important;
    border-radius: 12px !important;
    padding: 6px !important;
    .el-menu {
      background: transparent;
      .el-menu-item {
        color: #cbd5e1;
        border-radius: 8px;
        height: 38px;
        line-height: 38px;
        &:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.08);
        }
        &.is-active {
          color: #5eead4;
          background: rgba(45, 212, 191, 0.14);
        }
      }
    }
  }
</style>
