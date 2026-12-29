<template>
  <div class="article-category-page">
    <div class="admin-page-head">
      <div class="head-copy">
        <h2>文章分类</h2>
        <p>维护文章分类名称与分类下的文章数量，分类改名会同步更新对应文章</p>
      </div>
      <div class="head-actions">
        <el-button type="primary" :icon="Plus" @click="openAddDialog">新增分类</el-button>
        <el-button :icon="Refresh" :loading="loading" @click="getArticleCategoryList">刷新</el-button>
      </div>
    </div>

    <div class="category-overview">
      <div class="overview-item">
        <span class="overview-label">全部分类</span>
        <strong>{{ categoryList.length }}</strong>
      </div>
      <div class="overview-item">
        <span class="overview-label">使用中的分类</span>
        <strong>{{ usedCount }}</strong>
      </div>
      <div class="overview-item">
        <span class="overview-label">空分类</span>
        <strong>{{ emptyCount }}</strong>
      </div>
      <div class="overview-search">
        <el-input
          v-model.trim="keyword"
          placeholder="搜索分类名称"
          clearable
          :prefix-icon="Search"
          style="width: 240px"
        />
      </div>
    </div>

    <!-- 表格列表 -->
    <el-table
      v-loading="loading"
      class="template-list-table category-table admin-desktop-table"
      :data="filteredCategories"
      style="width: 100%"
      size="default"
      row-key="_id"
      stripe
    >
      <el-table-column label="分类名称" min-width="220">
        <template #default="scope">
          <div class="category-name-cell">
            <span class="category-icon"><el-icon><CollectionTag /></el-icon></span>
            <div class="category-name-copy">
              <strong>{{ scope.row.name || '未命名分类' }}</strong>
              <span class="category-id">ID：{{ scope.row._id }}</span>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="文章数量" width="140" align="center">
        <template #default="scope">
          <button
            v-if="Number(scope.row.articleCount) > 0"
            type="button"
            class="count-link"
            @click="viewCategoryArticles(scope.row)"
          >
            {{ scope.row.articleCount }} 篇
          </button>
          <span v-else class="count-empty">0 篇</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="120" align="center">
        <template #default="scope">
          <el-tag
            size="small"
            :type="Number(scope.row.articleCount) > 0 ? 'success' : 'info'"
            effect="light"
          >
            {{ Number(scope.row.articleCount) > 0 ? '使用中' : '空分类' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createDate" label="创建日期" width="170">
        <template #default="scope">
          <span class="date-text">{{ formatListDate(scope.row.createDate) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="updateDate" label="更新日期" width="170">
        <template #default="scope">
          <span class="date-text">{{ formatListDate(scope.row.updateDate) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="scope">
          <div class="row-actions">
            <el-button link type="primary" size="small" :icon="EditPen" @click="edit(scope.row)">
              编辑
            </el-button>
            <el-tooltip
              v-if="Number(scope.row.articleCount) > 0"
              content="查看该分类下的文章"
              placement="top"
            >
              <el-button
                link
                type="success"
                size="small"
                :icon="View"
                @click="viewCategoryArticles(scope.row)"
              >
                文章
              </el-button>
            </el-tooltip>
            <el-tooltip
              v-if="Number(scope.row.articleCount) > 0"
              :content="`分类下还有 ${scope.row.articleCount} 篇文章，请先调整文章分类后再删除`"
              placement="top"
            >
              <span class="disabled-action">
                <el-button link type="danger" size="small" :icon="Delete" disabled>删除</el-button>
              </span>
            </el-tooltip>
            <el-button
              v-else
              link
              type="danger"
              size="small"
              :icon="Delete"
              @click="deleteCategory(scope.row)"
            >
              删除
            </el-button>
          </div>
        </template>
      </el-table-column>
      <template #empty>
        <div class="table-empty">
          <div class="empty-icon"><el-icon><CollectionTag /></el-icon></div>
          <h3>{{ keyword ? '没有找到匹配的分类' : '暂无文章分类' }}</h3>
          <p>{{ keyword ? '试试更换关键词，或新增一个分类。' : '新增分类后，发布文章时即可选择使用。' }}</p>
          <el-button v-if="!keyword" type="primary" :icon="Plus" @click="openAddDialog">
            新增分类
          </el-button>
        </div>
      </template>
    </el-table>

    <!-- 移动端卡片列表 -->
    <div v-if="filteredCategories.length" class="admin-mobile-cards category-mobile-list">
      <div v-for="item in filteredCategories" :key="item._id" class="admin-mobile-card">
        <div class="mobile-head">
          <div class="mobile-title-row">
            <span class="category-icon"><el-icon><CollectionTag /></el-icon></span>
            <strong>{{ item.name || '未命名分类' }}</strong>
          </div>
          <el-tag
            size="small"
            :type="Number(item.articleCount) > 0 ? 'success' : 'info'"
            effect="light"
          >
            {{ Number(item.articleCount) > 0 ? '使用中' : '空分类' }}
          </el-tag>
        </div>
        <div class="admin-card-info">
          <div class="admin-card-row">
            <span class="admin-card-label">文章数量</span>
            <span class="admin-card-value">
              <button
                v-if="Number(item.articleCount) > 0"
                type="button"
                class="count-link"
                @click="viewCategoryArticles(item)"
              >
                {{ item.articleCount }} 篇
              </button>
              <span v-else>0 篇</span>
            </span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">创建日期</span>
            <span class="admin-card-value">{{ formatListDate(item.createDate) }}</span>
          </div>
          <div class="admin-card-row">
            <span class="admin-card-label">更新日期</span>
            <span class="admin-card-value">{{ formatListDate(item.updateDate) }}</span>
          </div>
        </div>
        <div class="admin-card-actions">
          <el-button link type="primary" size="small" @click="edit(item)">编辑</el-button>
          <el-button
            v-if="Number(item.articleCount) > 0"
            link
            type="success"
            size="small"
            @click="viewCategoryArticles(item)"
          >
            查看文章
          </el-button>
          <el-button
            v-if="Number(item.articleCount) === 0"
            link
            type="danger"
            size="small"
            @click="deleteCategory(item)"
          >
            删除
          </el-button>
          <el-button v-else link type="danger" size="small" disabled>删除</el-button>
        </div>
      </div>
    </div>
    <div v-else-if="!loading" class="admin-empty admin-mobile-cards">
      <div class="table-empty">
        <div class="empty-icon"><el-icon><CollectionTag /></el-icon></div>
        <h3>{{ keyword ? '没有找到匹配的分类' : '暂无文章分类' }}</h3>
        <p>{{ keyword ? '试试更换关键词。' : '新增分类后即可在发布文章时使用。' }}</p>
        <el-button v-if="!keyword" type="primary" :icon="Plus" @click="openAddDialog">
          新增分类
        </el-button>
      </div>
    </div>

    <!-- 新增和编辑分类弹窗 -->
    <category-dialog
      :dialog-article-visible="dialogArticleVisible"
      :row="row"
      :title="title"
      :btn-text="btnText"
      @cancle="closeDialog"
      @update-success="updateSuccess"
    ></category-dialog>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage, ElMessageBox } from 'element-plus';
  import {
    CollectionTag,
    Delete,
    EditPen,
    Plus,
    Refresh,
    Search,
    View
  } from '@element-plus/icons-vue';
  import { articleCategoryDeleteAsync, getArticleCategoryListAsync } from '@/http/api/article';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { formatListDate } from '@/utils/common';
  import CategoryDialog from './components/CategoryDialog.vue';

  const router = useRouter();
  const loading = ref(false);
  const keyword = ref('');
  const dialogArticleVisible = ref(false);
  const row = ref<any>(null);
  const title = ref('新增分类');
  const btnText = ref('添加');

  const categoryList = ref<any[]>([]);
  const filteredCategories = computed(() => {
    const query = keyword.value.trim().toLowerCase();
    if (!query) return categoryList.value;
    return categoryList.value.filter((item: any) =>
      String(item.name || '').toLowerCase().includes(query)
    );
  });
  const usedCount = computed(
    () => categoryList.value.filter((item: any) => Number(item.articleCount) > 0).length
  );
  const emptyCount = computed(() => categoryList.value.length - usedCount.value);

  const getArticleCategoryList = async () => {
    loading.value = true;
    try {
      const res = normalizeApiResponse(await getArticleCategoryListAsync());
      if (res.status === 200) {
        categoryList.value = Array.isArray(res.data) ? res.data : [];
      } else {
        categoryList.value = [];
        ElMessage.error(res.message || '获取分类列表失败');
      }
    } catch (error: any) {
      categoryList.value = [];
      if (!error?.isNetworkError) {
        ElMessage.error(error?.message || '获取分类列表失败');
      }
    } finally {
      loading.value = false;
    }
  };

  const openAddDialog = () => {
    row.value = null;
    btnText.value = '添加';
    title.value = '新增分类';
    dialogArticleVisible.value = true;
  };

  const closeDialog = () => {
    dialogArticleVisible.value = false;
    row.value = null;
  };

  const updateSuccess = () => {
    closeDialog();
    getArticleCategoryList();
  };

  const edit = (item: any) => {
    row.value = item;
    btnText.value = '保存';
    title.value = '编辑分类';
    dialogArticleVisible.value = true;
  };

  const viewCategoryArticles = (item: any) => {
    router.push({
      path: '/admin/articleList',
      query: { category: item.name }
    });
  };

  const deleteCategory = (item: any) => {
    if (Number(item.articleCount) > 0) {
      ElMessage.warning(`分类下还有 ${item.articleCount} 篇文章，请先调整文章分类`);
      return;
    }
    ElMessageBox.confirm(`确定删除分类「${item.name}」吗？删除后无法恢复。`, '删除分类', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning',
      confirmButtonClass: 'el-button--danger'
    })
      .then(async () => {
        try {
          const res = normalizeApiResponse(await articleCategoryDeleteAsync(item._id));
          if (res.status === 200) {
            ElMessage.success('删除成功');
            getArticleCategoryList();
          } else {
            ElMessage.error(res.message || '删除失败');
          }
        } catch (error: any) {
          if (!error?.isNetworkError) {
            ElMessage.error(error?.message || '删除失败');
          }
        }
      })
      .catch(() => {});
  };

  onMounted(getArticleCategoryList);
</script>

<style lang="scss" scoped>
  .article-category-page {
    color: #162033;
  }

  .admin-page-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 16px;

    .head-copy {
      min-width: 0;

      h2 {
        margin: 0 0 6px;
        font-size: 20px;
        line-height: 1.4;
        font-weight: 800;
        color: #162033;
      }

      p {
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
        color: #7c8aa0;
      }
    }

    .head-actions {
      display: flex;
      gap: 8px;
      flex-shrink: 0;
    }
  }

  .category-overview {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px 14px;
    margin-bottom: 14px;
    border: 1px solid #e8eef4;
    border-radius: 14px;
    background: #fbfdfe;

    .overview-item {
      display: flex;
      align-items: baseline;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 9px;
      background: #ffffff;
      border: 1px solid #edf2f6;

      .overview-label {
        font-size: 12px;
        color: #7c8aa0;
      }

      strong {
        font-size: 17px;
        font-weight: 800;
        color: #162033;
      }
    }

    .overview-search {
      margin-left: auto;
    }
  }

  .category-table {
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #edf1f5;

    :deep(th.el-table__cell) {
      background: #f5f9f8 !important;
      color: #3f5166;
      font-weight: 700;
    }

    :deep(.cell) {
      line-height: 1.45;
    }
  }

  .category-name-cell {
    display: flex;
    align-items: center;
    gap: 10px;

    .category-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: #eef8f4;
      color: #0f9d6f;
      font-size: 17px;
    }

    .category-name-copy {
      display: flex;
      flex-direction: column;
      min-width: 0;

      strong {
        font-size: 14px;
        font-weight: 700;
        color: #263449;
      }

      .category-id {
        margin-top: 2px;
        font-size: 11px;
        color: #a0adbc;
      }
    }
  }

  .count-link {
    padding: 3px 9px;
    border: 1px solid #cdeae1;
    border-radius: 999px;
    background: #f2fbf8;
    color: #0f8a68;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.16s ease;

    &:hover {
      background: #e4f8f0;
      border-color: #9adcc4;
    }
  }

  .count-empty {
    font-size: 12px;
    color: #a0adbc;
  }

  .date-text {
    font-size: 12px;
    color: #6b7c93;
  }

  .row-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 2px 4px;

    :deep(.el-button + .el-button) {
      margin-left: 2px;
    }
  }

  .disabled-action {
    display: inline-flex;
  }

  .table-empty {
    padding: 34px 16px;
    text-align: center;

    .empty-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 54px;
      height: 54px;
      margin-bottom: 10px;
      border-radius: 15px;
      background: #f1f7f5;
      color: #7fb8a5;
      font-size: 25px;
    }

    h3 {
      margin: 0 0 6px;
      font-size: 15px;
      color: #334155;
    }

    p {
      margin: 0 0 14px;
      font-size: 12px;
      color: #94a3b8;
    }
  }

  @media screen and (max-width: 768px) {
    .admin-page-head {
      .head-actions {
        width: 100%;

        .el-button {
          flex: 1;
          margin-left: 0;
        }
      }
    }

    .category-overview {
      .overview-search {
        flex: 1 1 100%;
        margin-left: 0;

        :deep(.el-input) {
          width: 100% !important;
        }
      }
    }

    .category-mobile-list {
      .mobile-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }

      .mobile-title-row {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;

        strong {
          font-size: 15px;
          color: #263449;
          word-break: break-word;
        }

        .category-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          border-radius: 9px;
          background: #eef8f4;
          color: #0f9d6f;
          font-size: 16px;
        }
      }
    }
  }
</style>
