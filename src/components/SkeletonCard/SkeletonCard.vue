<template>
  <div class="skeleton-custom-box">
    <el-skeleton class="skeleton-custom-skeleton" animated :throttle="500">
      <template #template>
        <el-skeleton-item variant="image" class="skeleton-custom-image" />
        <div class="skeleton-custom-meta">
          <el-skeleton-item variant="h3" class="skeleton-custom-line" />
        </div>
      </template>
    </el-skeleton>
  </div>
</template>

<style lang="scss" scoped>
  .skeleton-custom-box {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 310px;
    border: 1px solid var(--ui-border, #e7eef4);
    border-radius: 16px;
    background: var(--ui-surface, #fff);
    box-shadow: var(--ui-shadow-sm, 0 4px 14px rgba(15, 23, 42, 0.04));
    overflow: hidden;
  }

  .skeleton-custom-skeleton {
    width: 100%;
  }

  .skeleton-custom-image {
    width: 100% !important;
    height: auto !important;
    aspect-ratio: 300 / 400;
    border-radius: 0;
  }

  .skeleton-custom-meta {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0 12px;
    box-sizing: border-box;
  }

  .skeleton-custom-line {
    width: 78%;
    height: 14px;
    border-radius: 999px;
  }
</style>
