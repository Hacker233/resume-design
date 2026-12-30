<template>
  <el-sub-menu
    v-if="item.children && item.children.length > 0"
    popper-class="admin-menu-popper"
    :index="keyIndex"
    :show-timeout="0"
    :hide-timeout="100"
  >
    <template #title>
      <svg-icon
        :icon-name="item.iconfont"
        class="iconfont"
        :color="isActive ? '#5eead4' : '#94a3b8'"
        size="19px"
      ></svg-icon>
      <span>{{ item.title }}</span>
    </template>
    <template v-for="(child, index) in item.children" :key="index">
      <admin-menu-item
        v-if="child.status === 1"
        :item="child"
        :key-index="`${keyIndex}-${index}`"
      />
    </template>
  </el-sub-menu>
  <el-menu-item v-else :index="item.path">
    <svg-icon
      :icon-name="item.iconfont"
      class="iconfont"
      :color="isActive ? '#5eead4' : '#94a3b8'"
      size="18px"
    ></svg-icon>
    <template #title>
      <span>{{ item.title }}</span>
    </template>
  </el-menu-item>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';

  interface MenuItem {
    iconfont: string;
    name: string;
    path: string;
    title: string;
    status: number;
    children?: MenuItem[];
  }

  const props = defineProps({
    item: {
      type: Object as () => MenuItem,
      required: true
    },
    keyIndex: {
      type: String,
      required: true
    }
  });

  const route = useRoute();
  const isActive = computed(() => {
    const path = String(props.item.path || '');
    if (!path) return false;
    return route.path === path || route.path.startsWith(`${path}/`);
  });
</script>
