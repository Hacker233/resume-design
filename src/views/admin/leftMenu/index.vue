<template>
  <div class="admin-left-menu-box">
    <c-scrollbar trigger="hover" style="height: 100%">
      <el-menu
        :default-active="route.path"
        class="el-menu-demo"
        :ellipsis="false"
        router
        :popper-offset="10"
        @select="handleSelect"
      >
        <template v-for="(item, index) in adminMenuList" :key="index">
          <admin-menu-item
            v-if="item.status === 1"
            :item="item"
            :key-index="item.name + index"
            :current-index="currentIndex"
          />
        </template>
      </el-menu>
    </c-scrollbar>
  </div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRoute } from 'vue-router';
  import appStore from '@/store';
  import AdminMenuItem from './components/AdminMenuItem.vue';

  const { getAdminMenuList } = appStore.useIndexMenuStore;
  getAdminMenuList();

  const { adminMenuList } = storeToRefs(appStore.useIndexMenuStore);

  const route = useRoute();
  const currentIndex = ref<any>(route.name);

  const handleSelect = (index: string) => {
    currentIndex.value = index;
  };
</script>

<style lang="scss">
  .admin-left-menu-box {
    height: calc(100vh - 50px);
    width: 210px;
    background-color: #fff;

    .iconfont {
      margin-right: 10px;
    }

    .el-menu {
      height: 100%;
      border: none;
      user-select: none;
    }
  }
</style>
