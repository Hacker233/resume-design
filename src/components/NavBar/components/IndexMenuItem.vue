<template>
  <div
    class="nav-entry"
    :class="{
      'is-group': hasChildren,
      'is-nested': depth > 0,
      'is-active': active
    }"
  >
    <template v-if="hasChildren">
      <button
        type="button"
        class="nav-link nav-trigger"
        :class="{ 'is-active': active }"
        aria-haspopup="true"
      >
        <span>{{ item.title }}</span>
        <svg class="nav-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="m6 9 6 6 6-6"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
      <div class="nav-dropdown">
        <div class="nav-dropdown-inner">
          <IndexMenuItem
            v-for="(child, index) in visibleChildren"
            :key="child._id || child.name || child.path || index"
            :item="child"
            :depth="depth + 1"
          />
        </div>
      </div>
    </template>

    <router-link
      v-else-if="isInternalLink"
      :to="to"
      class="nav-link"
      :class="{ 'is-active': active }"
    >
      <span>{{ item.title }}</span>
    </router-link>

    <a
      v-else-if="isExternalLink"
      :href="path"
      class="nav-link"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span>{{ item.title }}</span>
      <svg class="nav-ext-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M7 17 17 7M9 7h8v8"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </a>

    <span v-else class="nav-link is-disabled">{{ item.title }}</span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';

  defineOptions({ name: 'IndexMenuItem' });

  interface NavMenuItem {
    _id?: string;
    name?: string;
    path?: string;
    title?: string;
    status?: number;
    isRouter?: number | string;
    iconfont?: string;
    children?: NavMenuItem[];
  }

  const props = withDefaults(
    defineProps<{
      item: NavMenuItem;
      depth?: number;
    }>(),
    { depth: 0 }
  );

  const route = useRoute();
  const visibleChildren = computed(() =>
    (Array.isArray(props.item.children) ? props.item.children : []).filter(
      (child) => child?.status === 1
    )
  );
  const hasChildren = computed(() => visibleChildren.value.length > 0);
  const path = computed(() => String(props.item.path || '').trim());
  const isExternalLink = computed(() => /^https?:\/\//i.test(path.value));
  const isInternalLink = computed(() => Boolean(path.value) && !isExternalLink.value);
  const to = computed(() => {
    const raw = path.value;
    if (!raw) return '/';
    return raw.startsWith('/') ? raw : `/${raw}`;
  });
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
