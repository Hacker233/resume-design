<template>
  <div class="publish-success-box">
    <div class="success-card">
      <div class="icon-box">
        <el-icon><CircleCheck /></el-icon>
      </div>
      <h2>{{ isDraft ? '草稿已保存' : isEdit ? '文章修改成功' : '文章发布成功' }}</h2>
      <p class="success-desc">
        {{
          isDraft
            ? '草稿已保存到后台，发布后才会展示在前台并被搜索引擎收录。'
            : isPublic
              ? '文章已同步到前台，并写入 sitemap，搜索引擎抓取后即可展示。'
              : '文章已保存，当前设置为仅内部可见，可在文章列表中随时开启 SEO 公开。'
        }}
      </p>

      <div v-if="article" class="article-preview-card">
        <div v-if="article.article_cover" class="preview-cover">
          <img :src="article.article_cover" alt="" />
        </div>
        <div class="preview-main">
          <strong>{{ article.article_title || '未命名文章' }}</strong>
          <div class="preview-meta">
            <el-tag size="small" :type="isDraft ? 'warning' : 'success'" effect="light">
              {{ isDraft ? '草稿' : '已发布' }}
            </el-tag>
            <el-tag size="small" effect="plain">{{ article.article_category || '未分类' }}</el-tag>
            <span v-if="article.slug" class="preview-url">/articles/{{ article.slug }}/</span>
          </div>
        </div>
      </div>

      <div class="success-actions">
        <el-button
          v-if="canView"
          type="primary"
          :icon="View"
          @click="viewArticle"
        >
          查看前台文章
        </el-button>
        <el-button v-else type="primary" :icon="EditPen" @click="editArticle">
          继续编辑
        </el-button>
        <el-button :icon="Back" @click="goList">返回文章列表</el-button>
        <el-button :icon="Plus" @click="createNew">继续写文章</el-button>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import { Back, CircleCheck, EditPen, Plus, View } from '@element-plus/icons-vue';
  import { getArticleInfoAsync } from '@/http/api/article';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const route = useRoute();
  const router = useRouter();
  const article = ref<any>(null);
  const articleId = computed(() => String(route.query.articleId || '').trim());
  const isEdit = computed(() => route.query.mode === 'edit');
  const isDraft = computed(
    () =>
      route.query.status === 'draft' ||
      article.value?.article_status === 'draft' ||
      article.value?.article_status === 'archived'
  );
  const isPublic = computed(() => {
    if (route.query.public !== undefined) return route.query.public === '1';
    return Boolean(article.value?.article_seo_public);
  });
  const canView = computed(
    () =>
      Boolean(article.value?.slug) &&
      article.value?.article_status === 'published' &&
      article.value?.article_seo_public !== false
  );

  const loadArticle = async () => {
    if (!articleId.value) return;
    try {
      const res = normalizeApiResponse(await getArticleInfoAsync(articleId.value));
      if (res.status === 200 && res.data) {
        article.value = res.data;
      }
    } catch (error) {
      // 成功页信息读取失败不影响返回列表
    }
  };

  onMounted(loadArticle);

  const viewArticle = () => {
    if (!article.value?.slug) {
      ElMessage.warning('文章还没有生成 SEO 链接');
      return;
    }
    window.open(`/articles/${encodeURIComponent(article.value.slug)}/`, '_blank', 'noopener,noreferrer');
  };
  const editArticle = () => {
    if (!articleId.value) return;
    router.push({ path: '/admin/addArticle', query: { articleId: articleId.value } });
  };
  const goList = () => {
    router.push('/admin/articleList');
  };
  const createNew = () => {
    router.push('/admin/addArticle');
  };
</script>
<style lang="scss" scoped>
  .publish-success-box {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 68vh;
    padding: 24px 12px;
    background:
      radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.08), transparent 36%),
      #fbfdfc;
    border-radius: 12px;

    .success-card {
      width: 100%;
      max-width: 620px;
      padding: 34px 28px 28px;
      border-radius: 20px;
      border: 1px solid #e3efe9;
      background: #ffffff;
      box-shadow: 0 16px 42px rgba(15, 80, 60, 0.08);
      text-align: center;

      .icon-box {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 68px;
        height: 68px;
        margin-bottom: 14px;
        border-radius: 50%;
        background: #e9fbf3;
        color: #10b981;
        font-size: 36px;
        box-shadow: 0 8px 20px rgba(16, 185, 129, 0.16);
      }

      h2 {
        margin: 0 0 8px;
        font-size: 22px;
        font-weight: 800;
        color: #162033;
      }

      .success-desc {
        margin: 0 auto 20px;
        max-width: 460px;
        font-size: 13px;
        line-height: 1.75;
        color: #7c8aa0;
      }
    }

    .article-preview-card {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px;
      margin-bottom: 22px;
      border-radius: 14px;
      border: 1px solid #e9eff3;
      background: #f8fbfa;
      text-align: left;

      .preview-cover {
        flex-shrink: 0;
        width: 112px;
        height: 63px;
        border-radius: 9px;
        overflow: hidden;
        background: #eaf4f1;

        img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }
      }

      .preview-main {
        min-width: 0;
        flex: 1;

        strong {
          display: -webkit-box;
          margin-bottom: 8px;
          font-size: 14px;
          line-height: 1.5;
          font-weight: 700;
          color: #162033;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      }

      .preview-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;

        .preview-url {
          font-size: 11px;
          color: #94a3b8;
          word-break: break-all;
        }
      }
    }

    .success-actions {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px;

      .el-button {
        margin-left: 0;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .publish-success-box {
      min-height: 60vh;
      padding: 14px 4px;

      .success-card {
        padding: 26px 16px 20px;
        border-radius: 16px;

        h2 {
          font-size: 19px;
        }
      }

      .article-preview-card {
        .preview-cover {
          width: 88px;
          height: 50px;
        }
      }

      .success-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;

        .el-button {
          width: 100%;
        }
      }
    }
  }
</style>
