<template>
  <div class="seo-template-grid" :class="`cols-${columns}`">
    <a
      v-for="tpl in templates"
      :key="tpl.id"
      class="seo-template-card"
      :href="getTemplateHref(tpl)"
      :title="tpl.title"
      @click="handleClick($event, tpl)"
    >
      <div class="cover">
        <img
          :src="tpl.cover"
          :alt="`${tpl.title}预览图`"
          loading="lazy"
          width="300"
          height="400"
        />
      </div>
      <div class="meta">
        <h3 class="title">{{ tpl.title }}</h3>
        <div class="sub">
          <span v-if="tpl.style" class="chip">{{ tpl.style }}</span>
          <span v-if="tpl.post" class="chip">{{ tpl.post }}</span>
          <span v-if="tpl.views" class="views">{{ formatViews(tpl.views) }} 使用</span>
        </div>
      </div>
    </a>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router';
  import {
    formatViews,
    getTemplateHref,
    isStaticTemplateHref,
    type SeoTemplate
  } from '../seoData';

  withDefaults(
    defineProps<{
      templates: SeoTemplate[];
      columns?: number;
    }>(),
    { columns: 3 }
  );

  const router = useRouter();

  const handleClick = (event: MouseEvent, tpl: SeoTemplate) => {
    if (isStaticTemplateHref()) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    router.push(`/resumedetail/${tpl.id}`);
  };
</script>

<style lang="scss" scoped>
  .seo-template-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;

    &.cols-2 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    &.cols-4 {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .seo-template-card {
    display: block;
    background: #fff;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid #e5e7eb;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
    text-decoration: none;
    color: inherit;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;

    &:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 26px rgba(15, 23, 42, 0.1);

      .cover img {
        transform: scale(1.02);
      }
    }

    .cover {
      aspect-ratio: 3 / 4;
      background: #f3f4f6;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.3s ease;
      }
    }

    .meta {
      padding: 10px 12px 12px;

      .title {
        margin: 0 0 6px;
        font-size: 14px;
        font-weight: 600;
        line-height: 1.5;
        color: #1f2937;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        min-height: 42px;
      }

      .sub {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px;
        font-size: 12px;
        color: #6b7280;

        .chip {
          background: #f0fdf4;
          color: #047857;
          border-radius: 4px;
          padding: 1px 5px;
          line-height: 1.5;
        }

        .views {
          margin-left: auto;
          color: #9ca3af;
          white-space: nowrap;
        }
      }
    }
  }

  @media screen and (max-width: 1024px) {
    .seo-template-grid,
    .seo-template-grid.cols-4 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
  }

  @media screen and (max-width: 768px) {
    .seo-template-grid,
    .seo-template-grid.cols-4,
    .seo-template-grid.cols-2 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .seo-template-card {
      border-radius: 12px;

      .meta {
        padding: 8px 9px 10px;

        .title {
          font-size: 13px;
          min-height: 39px;
        }
      }
    }
  }
</style>
