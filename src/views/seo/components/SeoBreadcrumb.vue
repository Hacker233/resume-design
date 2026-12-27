<template>
  <nav class="seo-breadcrumb" aria-label="面包屑导航">
    <ol>
      <li v-for="(item, index) in items" :key="index">
        <a v-if="item.href && index < items.length - 1" :href="item.href">{{ item.name }}</a>
        <span v-else aria-current="page">{{ item.name }}</span>
        <span v-if="index < items.length - 1" class="sep">/</span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
  import type { SeoBreadcrumbItem } from '@/utils/seo';

  defineProps<{
    items: SeoBreadcrumbItem[];
  }>();
</script>

<style lang="scss" scoped>
  .seo-breadcrumb {
    margin-bottom: 18px;
    font-size: 13px;
    color: #6b7280;

    ol {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      list-style: none;
      margin: 0;
      padding: 0;
    }

    li {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-width: 0;
    }

    a {
      color: #059669;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    .sep {
      margin: 0 4px;
      color: #c0c4cc;
    }

    span[aria-current='page'] {
      color: #4b5563;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 220px;
    }
  }
</style>
