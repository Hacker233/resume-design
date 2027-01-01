<template>
  <div class="template-list-wrap">
    <div v-if="loading" class="tpl-grid" aria-busy="true" aria-label="模板加载中">
      <div v-for="index in skeletonCount" :key="index" class="skeleton-card">
        <div class="skeleton-cover"></div>
        <div class="skeleton-body">
          <span class="skeleton-line is-title"></span>
          <span class="skeleton-line is-title-short"></span>
          <span class="skeleton-tags">
            <i></i>
            <i></i>
          </span>
          <span class="skeleton-foot">
            <i></i>
            <i></i>
          </span>
        </div>
      </div>
    </div>

    <div v-else-if="error" class="state-panel is-error">
      <div class="state-icon">
        <el-icon><CircleClose /></el-icon>
      </div>
      <h3>简历模板加载失败</h3>
      <p>{{ error }}</p>
      <el-button type="primary" round @click="emit('retry')">
        <el-icon class="btn-icon"><Refresh /></el-icon>
        重新加载
      </el-button>
    </div>

    <div v-else-if="!templateList.length" class="state-panel">
      <div class="state-icon">
        <el-icon><Picture /></el-icon>
      </div>
      <h3>没有找到匹配的简历模板</h3>
      <p>换个关键词，或减少筛选条件后再试试，更多精选模板也在持续上新中。</p>
      <el-button v-if="hasActiveFilters" type="primary" round @click="emit('clear')">
        <el-icon class="btn-icon"><Refresh /></el-icon>
        清空筛选条件
      </el-button>
    </div>

    <div v-else class="tpl-grid">
      <TemplateCard
        v-for="item in templateList"
        :key="item._id"
        :item="item"
        :href="resolveHref(item)"
        :open-in-new-tab="openInNewTab"
        @open="emit('open', item)"
        @preview="emit('preview', item)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { CircleClose, Picture, Refresh } from '@element-plus/icons-vue';
  import TemplateCard from './TemplateCard.vue';
  import type { TemplateItem } from '../helpers';

  withDefaults(
    defineProps<{
      templateList: TemplateItem[];
      loading?: boolean;
      error?: string;
      hasActiveFilters?: boolean;
      resolveHref: (item: TemplateItem) => string;
      openInNewTab?: boolean;
      skeletonCount?: number;
    }>(),
    {
      loading: false,
      error: '',
      hasActiveFilters: false,
      openInNewTab: false,
      skeletonCount: 8
    }
  );

  const emit = defineEmits<{
    (event: 'open', item: TemplateItem): void;
    (event: 'preview', item: TemplateItem): void;
    (event: 'retry'): void;
    (event: 'clear'): void;
  }>();
</script>

<style scoped lang="scss">
  .template-list-wrap {
    width: 100%;
  }

  .tpl-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 22px;
  }

  .skeleton-card {
    border-radius: 18px;
    background: #fff;
    border: 1px solid #e8eef4;
    box-shadow: 0 8px 22px rgba(15, 23, 42, 0.045);
    overflow: hidden;
  }

  .skeleton-cover {
    aspect-ratio: 3 / 4;
    background: linear-gradient(100deg, #eef2f7 20%, #f8fafc 40%, #eef2f7 60%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite linear;
  }

  .skeleton-body {
    display: flex;
    flex-direction: column;
    gap: 9px;
    padding: 14px 14px 13px;
  }

  .skeleton-line {
    height: 12px;
    border-radius: 999px;
    background: #eef2f7;

    &.is-title {
      width: 88%;
      height: 14px;
    }

    &.is-title-short {
      width: 56%;
    }
  }

  .skeleton-tags {
    display: flex;
    gap: 6px;
    margin-top: 2px;

    i {
      width: 52px;
      height: 18px;
      border-radius: 999px;
      background: #f1f5f9;
    }

    i:last-child {
      width: 40px;
    }
  }

  .skeleton-foot {
    display: flex;
    justify-content: space-between;
    margin-top: 4px;
    padding-top: 9px;
    border-top: 1px dashed #edf2f7;

    i {
      width: 68px;
      height: 10px;
      border-radius: 999px;
      background: #f1f5f9;
    }

    i:last-child {
      width: 44px;
    }
  }

  @keyframes shimmer {
    0% {
      background-position: 200% 0;
    }

    100% {
      background-position: -200% 0;
    }
  }

  .state-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 58px 20px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e8edf4;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
    text-align: center;

    .state-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      margin-bottom: 14px;
      border-radius: 20px;
      background: #eef8f5;
      color: #0f9f7f;

      .el-icon {
        font-size: 30px;
      }
    }

    h3 {
      margin: 0 0 6px;
      font-size: 17px;
      color: #1e293b;
    }

    p {
      margin: 0 0 18px;
      max-width: 420px;
      font-size: 13px;
      line-height: 1.7;
      color: #64748b;
    }

    &.is-error .state-icon {
      background: #fef2f2;
      color: #ef4444;
    }

    :deep(.el-button) {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border-color: #0f9f7f;
      background: linear-gradient(120deg, #0f9f7f, #0e7490);
      box-shadow: 0 8px 18px rgba(15, 159, 127, 0.24);
    }

    .btn-icon {
      font-size: 13px;
    }
  }

  @media (max-width: 1120px) {
    .tpl-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }

    .skeleton-card:nth-child(n + 10) {
      display: none;
    }
  }

  @media (max-width: 768px) {
    .tpl-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px 10px;
    }

    .skeleton-card {
      border-radius: 15px;
    }

    .skeleton-body {
      gap: 7px;
      padding: 10px 10px 9px;
    }

    .skeleton-line {
      height: 10px;

      &.is-title {
        height: 12px;
      }
    }

    .skeleton-tags i {
      width: 40px;
      height: 16px;
    }

    .skeleton-card:nth-child(n + 9) {
      display: none;
    }

    .state-panel {
      padding: 42px 16px;

      .state-icon {
        width: 56px;
        height: 56px;
        border-radius: 18px;

        .el-icon {
          font-size: 26px;
        }
      }

      h3 {
        font-size: 15.5px;
      }
    }
  }
</style>
