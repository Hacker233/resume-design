<template>
  <div v-if="hasChildren" class="nav-m-group" :class="{ 'is-nested': depth > 0 }">
    <div v-if="depth === 0" class="nav-m-group-title">{{ item.title }}</div>
    <div v-else class="nav-m-subgroup-title">{{ item.title }}</div>
    <div class="nav-m-group-body">
      <NavMobileMenuItem
        v-for="(child, index) in visibleChildren"
        :key="child._id || child.name || child.path || index"
        :item="child"
        :depth="depth + 1"
        @select="emit('select', $event)"
      />
    </div>
  </div>

  <button
    v-else
    type="button"
    class="nav-m-item"
    :class="{ 'is-active': active }"
    @click="emit('select', item)"
  >
    <span class="nav-m-item__title">{{ item.title }}</span>
    <svg
      v-if="isExternalLink"
      class="nav-m-item__arrow"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 17 17 7M9 7h8v8"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <svg v-else class="nav-m-item__arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m9 6 6 6-6 6"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';

  defineOptions({ name: 'NavMobileMenuItem' });

  interface NavMenuItem {
    _id?: string;
    name?: string;
    path?: string;
    title?: string;
    status?: number;
    children?: NavMenuItem[];
  }

  const props = withDefaults(
    defineProps<{
      item: NavMenuItem;
      depth?: number;
    }>(),
    { depth: 0 }
  );
  const emit = defineEmits<{ (event: 'select', item: NavMenuItem): void }>();

  const route = useRoute();
  const visibleChildren = computed(() =>
    (Array.isArray(props.item.children) ? props.item.children : []).filter(
      (child) => child?.status === 1
    )
  );
  const hasChildren = computed(() => visibleChildren.value.length > 0);
  const path = computed(() => String(props.item.path || '').trim());
  const isExternalLink = computed(() => /^https?:\/\//i.test(path.value));
  const active = computed(() => isItemActive(props.item));

  function normalizePath(value: string) {
    const raw = String(value || '').trim();
    if (!raw || /^https?:\/\//i.test(raw)) return '';
    return raw.startsWith('/') ? raw : `/${raw}`;
  }

  function isRouteActive(value?: string) {
    const normalized = normalizePath(String(value || ''));
    if (!normalized) return false;
    if (normalized === '/') return route.path === '/';
    return route.path === normalized || route.path.startsWith(`${normalized}/`);
  }

  function isItemActive(item: NavMenuItem): boolean {
    if (item.path && isRouteActive(item.path)) return true;
    return (Array.isArray(item.children) ? item.children : []).some(
      (child) => child?.status === 1 && isItemActive(child)
    );
  }
</script>
