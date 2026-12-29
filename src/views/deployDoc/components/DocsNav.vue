<template>
  <nav class="docs-nav" aria-label="项目文档导航">
    <div v-for="category in DOC_CATEGORIES" :key="category.id" class="docs-nav-group">
      <div class="docs-nav-title">{{ category.name }}</div>
      <router-link
        v-for="doc in getDocsByCategory(category.id)"
        :key="doc.slug"
        :to="`/deployDoc/${doc.slug}`"
        class="docs-nav-link"
        :class="{ active: doc.slug === activeSlug }"
      >
        <span class="docs-nav-link-text">{{ doc.title }}</span>
      </router-link>
    </div>
  </nav>
</template>

<script lang="ts" setup>
  import { DOC_CATEGORIES, getDocsByCategory } from '../docs';

  defineProps<{
    activeSlug?: string;
  }>();
</script>

<style lang="scss" scoped>
  .docs-nav {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .docs-nav-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .docs-nav-title {
    padding: 0 10px 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1px;
    color: #94a3b8;
  }

  .docs-nav-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 9px;
    color: #52627a;
    font-size: 12.5px;
    line-height: 1.5;
    text-decoration: none;
    transition: all 0.18s ease;

    &:hover {
      color: #0f766e;
      background: #f0faf6;
    }

    &.active {
      color: #0f766e;
      background: #e8f8f1;
      font-weight: 700;
      box-shadow: inset 3px 0 0 #10b981;
    }
  }

  .docs-nav-link-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media screen and (max-width: 768px) {
    .docs-nav {
      gap: 14px;
    }

    .docs-nav-link {
      white-space: normal;
    }
  }
</style>
