<template>
  <div class="pagination-box" :class="{ 'is-page-sizes': isPageSizes }">
    <el-pagination
      background
      :layout="layout"
      :total="total"
      :page-size="limit"
      :page-sizes="[10, 20, 30, 40, 50, 100, 150]"
      :pager-count="pagerCount"
      :current-page="currentPage"
      :disabled="loading"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    />
  </div>
</template>
<script lang="ts" setup>
  const emit = defineEmits(['handleCurrentChange', 'handleSizeChange']);
  const props = defineProps<{
    total: number;
    limit: number;
    currentPage: number;
    isPageSizes?: boolean;
    loading?: boolean;
  }>();

  // 设置是否有每页展示数量
  let layout = ref<string>('prev, pager, next');
  if (props.isPageSizes) {
    layout.value = 'total, sizes, prev, pager, next, jumper';
  } else {
    layout.value = 'prev, pager, next';
  }

  // 改变页时出发
  const handleCurrentChange = (currentPage: number) => {
    if (props.loading) return;
    console.log('页码改变');
    emit('handleCurrentChange', currentPage);
  };

  // 改变每页数量时触发
  const handleSizeChange = (val: number) => {
    if (props.loading) return;
    emit('handleSizeChange', val);
  };

  // 移动端减少页码按钮数量，避免上一页/下一页换行
  const isMobile = ref(false);
  let mediaQuery: MediaQueryList | null = null;
  const handleMediaChange = (event: MediaQueryListEvent | MediaQueryList) => {
    isMobile.value = event.matches;
  };
  onMounted(() => {
    mediaQuery = window.matchMedia('(max-width: 768px)');
    handleMediaChange(mediaQuery);
    mediaQuery.addEventListener?.('change', handleMediaChange);
  });
  onBeforeUnmount(() => {
    mediaQuery?.removeEventListener?.('change', handleMediaChange);
  });
  const pagerCount = computed(() => (isMobile.value ? 5 : 7));
</script>
<style lang="scss" scoped>
  .pagination-box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 60px;
    height: auto;
    padding: 6px 0;
    box-sizing: border-box;

    @media screen and (max-width: 768px) {
      min-height: 56px;
      padding: 8px 0;

      :deep(.el-pagination) {
        flex-wrap: nowrap;
        justify-content: center;
        align-items: center;
        column-gap: 4px;
        width: 100%;
        padding: 0;
      }

      :deep(.el-pagination .btn-prev),
      :deep(.el-pagination .btn-next) {
        width: 32px;
        min-width: 32px;
        height: 32px;
        margin: 0;
      }

      :deep(.el-pager) {
        display: flex;
        align-items: center;
        margin: 0;
        padding: 0;
      }

      :deep(.el-pager li) {
        width: 28px;
        min-width: 28px;
        height: 32px;
        line-height: 32px;
        margin: 0 2px;
        padding: 0;
        font-size: 13px;
      }

      :deep(.el-pagination__total) {
        margin-right: 4px;
        font-size: 13px;
      }

      &.is-page-sizes {
        :deep(.el-pagination) {
          flex-wrap: wrap;
          row-gap: 8px;
        }

        :deep(.el-pagination__sizes),
        :deep(.el-pagination__jump) {
          display: none;
        }
      }
    }
  }
</style>
