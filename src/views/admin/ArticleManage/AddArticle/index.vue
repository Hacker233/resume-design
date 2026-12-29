<template>
  <div class="add-article-box">
    <!-- 工具栏 -->
    <div class="add-article-toolbar-container">
      <div class="toolbar-left">
        <el-button link :icon="ArrowLeft" class="back-btn" @click="goBack">文章列表</el-button>
        <span class="mode-badge" :class="{ edit: isEdit }">{{ isEdit ? '编辑文章' : '写新文章' }}</span>
      </div>
      <div class="toolbar-editor">
        <Toolbar :editor="editorRef" :default-config="toolbarConfig" :mode="mode" />
      </div>
      <div class="toolbar-publish">
        <publish-pop
          :title="title"
          :value-html="valueHtml"
          :editor="editorRef"
          :publish-info="publishInfo"
          @saved="handleSaved"
        ></publish-pop>
      </div>
    </div>

    <div class="content-box">
      <!-- 文章目录 -->
      <catalog-card ref="catalogRef" container=".w-e-text-container"></catalog-card>

      <!-- 编辑器 -->
      <div class="add-article-editor-container">
        <div v-loading="loading" class="editor-box" element-loading-text="正在加载文章内容...">
          <div class="title-container">
            <el-input
              v-model.trim="title"
              placeholder="请输入文章标题（建议 20-32 字，包含核心搜索关键词）"
              :maxlength="80"
              show-word-limit
              size="large"
              :disabled="loading"
            ></el-input>
          </div>
          <Editor
            id="markdown-body"
            v-model="valueHtml"
            :default-config="editorConfig"
            :mode="mode"
            @on-created="handleCreated"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import '@wangeditor/editor/dist/css/style.css'; // 引入 css
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { Editor, Toolbar } from '@wangeditor/editor-for-vue';
  import { ArrowLeft } from '@element-plus/icons-vue';
  import { ElMessage } from 'element-plus';
  import PublishPop from './components/PublishPop.vue';
  import CONFIG from '@/config';
  import appStore from '@/store';
  import { getArticleInfoAsync } from '@/http/api/article';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const route = useRoute();
  const router = useRouter();

  // 模式
  const mode = ref<string>('default');
  // 标题
  const title = ref<string>('');
  // 编辑器实例，必须用 shallowRef
  const editorRef = shallowRef<any>();
  // 内容 HTML
  const valueHtml = ref<string>('');
  const catalogRef = ref<any>(null);
  const loading = ref(false);
  const articleId = computed(() => String(route.query.articleId || '').trim());
  const isEdit = computed(() => Boolean(articleId.value));

  watch(
    () => valueHtml.value,
    () => {
      catalogRef.value?.getTitles?.();
    },
    { deep: true }
  );

  // 编辑文章时回填内容
  const articleInfo = ref<any>(null);
  const publishInfo = ref<any>(null);

  const loadArticle = async (id: string) => {
    if (!id) return;
    loading.value = true;
    try {
      const res = normalizeApiResponse(await getArticleInfoAsync(id));
      if (res.status === 200 && res.data) {
        const info = res.data;
        articleInfo.value = info;
        title.value = info.article_title || '';
        valueHtml.value = info.article_html_content || '';
        publishInfo.value = {
          id: info._id,
          category: info.article_category || '',
          abstract: info.article_abstract || '',
          imageUrl: info.article_cover || '',
          dynamicTags: Array.isArray(info.article_tags) ? info.article_tags : [],
          isNeedAuth: Boolean(info.article_code_buy_code),
          isPublic:
            info.article_seo_public !== undefined ? Boolean(info.article_seo_public) : true,
          status: info.article_status || 'published',
          slug: info.slug || '',
          seoTitle: info.article_seo_title || '',
          seoDescription: info.article_seo_description || '',
          seoKeywords: Array.isArray(info.article_seo_keywords)
            ? info.article_seo_keywords
            : []
        };
        await nextTick();
        catalogRef.value?.getTitles?.();
      } else {
        ElMessage.error(res.message || '获取文章信息失败');
      }
    } catch (error: any) {
      if (!error?.isNetworkError) {
        ElMessage.error(error?.message || '获取文章信息失败');
      }
    } finally {
      loading.value = false;
    }
  };

  onMounted(async () => {
    if (articleId.value) {
      await loadArticle(articleId.value);
    }
  });

  watch(
    () => route.query.articleId,
    (nextId, prevId) => {
      if (nextId && nextId !== prevId) {
        loadArticle(String(nextId));
      } else if (!nextId && prevId) {
        // 从编辑页切到新建时重置
        title.value = '';
        valueHtml.value = '';
        publishInfo.value = null;
        articleInfo.value = null;
      }
    }
  );

  const goBack = () => {
    router.push('/admin/articleList');
  };

  const handleSaved = () => {
    // 发布组件内已处理跳转，这里保留扩展点
  };

  const toolbarConfig = {};

  // 组件销毁时，及时销毁编辑器
  onBeforeUnmount(() => {
    const editor = editorRef.value;
    if (editor == null) return;
    editor.destroy();
  });

  const handleCreated = async (editor: any) => {
    editorRef.value = editor; // 记录 editor 实例
    await nextTick();
    catalogRef.value?.getTitles?.();
  };

  const customCheckVideoFn = (src: string): boolean | string | undefined => {
    if (!src) {
      return;
    }
    return true;
  };

  const customParseVideoSrc = (src: string): string => {
    return src;
  };

  // 编辑器配置
  const editorConfig = {
    placeholder: '请输入文章正文，支持标题、列表、引用、图片与视频...',
    scroll: false,
    MENU_CONF: {
      // 图片上传配置
      uploadImage: {
        server: CONFIG.serverAddress + '/huajian/upload/file/article',
        fieldName: 'file',
        allowedFileTypes: ['image/*'],
        metaWithUrl: false,
        headers: {
          Authorization: appStore.useTokenStore.token
        },
        timeout: 30 * 1000,
        maxFileSize: 5 * 1024 * 1024,
        customInsert(res: any, insertFn: any) {
          const data = res?.data?.data || res?.data || {};
          const url = data.fileUrl || data.url || '';
          const alt = data.fileName || '';
          if (!url) {
            ElMessage.error('图片上传失败：未返回图片地址');
            return;
          }
          insertFn(url, alt, url);
        },
        onBeforeUpload(files: any) {
          return files;
        },
        onFailed(file: File, res: any) {
          ElMessage.error(`${file.name} 上传失败，请检查图片大小后重试`);
          console.error(`${file.name} 上传失败`, res);
        }
      },
      // 视频配置
      insertVideo: {
        onInsertedVideo(videoNode: HTMLVideoElement | null) {
          if (videoNode == null) return;
        },
        checkVideo: customCheckVideoFn,
        parseVideoSrc: customParseVideoSrc
      }
    }
  };
</script>
<style lang="scss" scoped>
  .add-article-box {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;

    .add-article-toolbar-container {
      position: sticky;
      top: -15px;
      z-index: 1000;
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 8px 12px;
      background: rgba(255, 255, 255, 0.97);
      backdrop-filter: blur(8px);
      border: 1px solid #edf1f5;
      border-radius: 12px;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
      box-sizing: border-box;

      .toolbar-left {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;

        .back-btn {
          padding: 0 4px;
          color: #52627a;
          font-weight: 600;

          &:hover {
            color: #0f9d6f;
          }
        }

        .mode-badge {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border-radius: 999px;
          background: #eef8f4;
          color: #0f766e;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;

          &.edit {
            background: #eef4ff;
            color: #2563eb;
          }
        }
      }

      .toolbar-editor {
        flex: 1;
        min-width: 0;
        overflow-x: auto;

        :deep(.toolbar-container) {
          display: flex;
          align-items: center;
          min-width: max-content;
          border-bottom: none;
        }
      }

      .toolbar-publish {
        flex-shrink: 0;
      }
    }

    .content-box {
      display: flex;
      justify-content: center;
      align-items: flex-start;
      gap: 18px;
      padding: 22px 8px 32px;
      width: 100%;
      box-sizing: border-box;

      :deep(.catalog-card) {
        width: 200px;
        flex: none;
        position: sticky;
        top: 66px;
        margin-left: 0;
        border-radius: 12px;
        border: 1px solid #eef2f5;
        box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
      }

      .add-article-editor-container {
        flex: 1;
        min-width: 0;
        display: flex;
        justify-content: center;
        align-items: flex-start;

        .editor-box {
          background-color: #fff;
          width: 860px;
          max-width: 100%;
          min-height: 900px;
          padding: 16px 42px 42px;
          border: 1px solid #e6edf2;
          border-radius: 14px;
          box-shadow: 0 8px 26px rgba(15, 50, 40, 0.05);
          box-sizing: border-box;

          .title-container {
            padding: 14px 0 16px;
            border-bottom: 1px solid #eef2f5;

            :deep(.el-input) {
              .el-input__wrapper {
                border: none;
                padding: 0;
                box-shadow: none;
                background: transparent;

                .el-input__inner {
                  height: auto;
                  font-size: 26px;
                  line-height: 1.4;
                  font-weight: 700;
                  border: 0;
                  outline: none;
                  width: 100%;
                  color: #162033;
                }
              }

              .el-input__count {
                background: transparent;
                color: #94a3b8;
                font-size: 11px;
              }
            }
          }

          :deep(.w-e-scroll) {
            min-height: 760px;

            #w-e-textarea-1 {
              min-height: 700px;
            }
          }

          :deep(.w-e-text-container) {
            min-height: 760px;
            font-size: 15px;
            line-height: 1.8;
            color: #334155;
          }

          :deep(.w-e-text-placeholder) {
            top: 12px;
            font-style: normal;
            color: #a8b4c2;
          }

          :deep(.w-e-bar) {
            background: #ffffff;
          }
        }
      }
    }
  }

  @media screen and (max-width: 1200px) {
    .add-article-box {
      .content-box {
        :deep(.catalog-card) {
          display: none;
        }
      }
    }
  }

  @media screen and (max-width: 768px) {
    .add-article-box {
      .add-article-toolbar-container {
        top: -10px;
        flex-wrap: wrap;
        gap: 6px;
        padding: 8px 10px;

        .toolbar-left {
          flex: 1;
        }

        .toolbar-editor {
          order: 3;
          flex: 1 1 100%;
          padding-top: 4px;
          border-top: 1px dashed #eef2f5;
        }

        .toolbar-publish {
          order: 2;
        }
      }

      .content-box {
        padding: 14px 0 24px;

        .add-article-editor-container {
          .editor-box {
            width: 100%;
            min-height: 700px;
            padding: 12px 14px 28px;
            border-radius: 12px;

            .title-container {
              padding: 8px 0 12px;

              :deep(.el-input .el-input__wrapper .el-input__inner) {
                font-size: 20px;
              }
            }

            :deep(.w-e-scroll),
            :deep(.w-e-text-container) {
              min-height: 600px;
            }

            :deep(.w-e-text-container) {
              font-size: 14px;
            }
          }
        }
      }
    }
  }
</style>
