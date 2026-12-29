<template>
  <div class="publish-pop-box">
    <el-button type="primary" size="default" :icon="Promotion" @click="openDrawer">
      {{ isEdit ? '发布设置' : '发布文章' }}
    </el-button>

    <el-drawer
      v-model="drawerVisible"
      :title="isEdit ? '编辑文章设置' : '发布文章'"
      size="min(620px, 100vw)"
      direction="rtl"
      class="article-publish-drawer"
      :close-on-click-modal="!isLoading"
      :close-on-press-escape="!isLoading"
      :show-close="!isLoading"
      append-to-body
      @closed="handleDrawerClosed"
    >
      <div class="publish-drawer-body">
        <el-form
          ref="ruleFormRef"
          :model="ruleForm"
          :rules="rules"
          label-position="top"
          class="publish-form"
          @submit.prevent
        >
          <!-- 发布设置 -->
          <section class="form-section">
            <div class="section-head">
              <h3>发布设置</h3>
              <p>选择保存草稿或立即发布，并决定是否允许搜索引擎收录</p>
            </div>

            <el-form-item label="文章状态" prop="status">
              <div class="status-options">
                <button
                  type="button"
                  class="status-option"
                  :class="{ active: ruleForm.status === 'published' }"
                  @click="ruleForm.status = 'published'"
                >
                  <span class="status-dot published"></span>
                  <span class="status-copy">
                    <strong>立即发布</strong>
                    <small>发布后前台可访问，SEO 公开时进入 sitemap</small>
                  </span>
                </button>
                <button
                  type="button"
                  class="status-option"
                  :class="{ active: ruleForm.status === 'draft' }"
                  @click="ruleForm.status = 'draft'"
                >
                  <span class="status-dot draft"></span>
                  <span class="status-copy">
                    <strong>保存草稿</strong>
                    <small>仅后台可见，稍后可以继续编辑发布</small>
                  </span>
                </button>
              </div>
            </el-form-item>

            <el-form-item label="SEO 收录">
              <div class="seo-public-box">
                <div class="seo-public-row">
                  <el-switch v-model="ruleForm.isPublic" />
                  <div class="seo-public-copy">
                    <strong>{{ ruleForm.isPublic ? '允许搜索引擎收录' : '仅内部可见' }}</strong>
                    <span>
                      {{
                        ruleForm.isPublic
                          ? '文章会展示在 /articles/ 求职攻略，并自动加入 sitemap 与结构化数据'
                          : '关闭后不会出现在 /articles/ 列表、sitemap 与搜索引擎结果中'
                      }}
                    </span>
                  </div>
                </div>
                <div v-if="ruleForm.isPublic && ruleForm.status === 'draft'" class="inline-warning">
                  当前为草稿状态，发布后才会正式对外公开。
                </div>
              </div>
            </el-form-item>
          </section>

          <!-- 基础信息 -->
          <section class="form-section">
            <div class="section-head">
              <h3>内容信息</h3>
              <p>分类、标签与摘要会用于前台筛选、相关阅读和 SEO 描述</p>
            </div>

            <div class="form-grid-two">
              <el-form-item label="文章分类" prop="category">
                <el-select
                  v-model="ruleForm.category"
                  filterable
                  allow-create
                  default-first-option
                  placeholder="选择或输入新分类"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in categoryList"
                    :key="item._id || item.name"
                    :label="`${item.name}（${item.articleCount ?? 0}）`"
                    :value="item.name"
                  />
                </el-select>
                <div class="field-hint">可直接输入新分类，发布后自动同步到分类管理</div>
              </el-form-item>

              <el-form-item label="文章标签" prop="dynamicTags">
                <el-select
                  v-model="ruleForm.dynamicTags"
                  multiple
                  filterable
                  allow-create
                  default-first-option
                  :reserve-keyword="false"
                  :multiple-limit="6"
                  placeholder="输入标签后回车，最多 6 个"
                  style="width: 100%"
                ></el-select>
                <div class="field-hint">建议 2-4 个精准标签，如：应届生、AI简历、面试</div>
              </el-form-item>
            </div>

            <el-form-item label="文章摘要">
              <el-input
                v-model="ruleForm.abstract"
                type="textarea"
                :rows="3"
                maxlength="200"
                show-word-limit
                resize="none"
                placeholder="用 80-120 字概括文章核心内容；留空将自动从正文提取"
              />
              <div class="field-actions">
                <el-button link type="primary" size="small" @click="fillAbstractFromContent">
                  从正文提取摘要
                </el-button>
              </div>
            </el-form-item>

            <el-form-item label="文章封面">
              <div class="cover-field">
                <el-upload
                  class="cover-uploader"
                  :action="uploadAddress()"
                  :headers="{ Authorization: appStore.useTokenStore.token }"
                  :show-file-list="false"
                  :on-success="handleAvatarSuccess"
                  :on-error="handleUploadError"
                  :before-upload="beforeAvatarUpload"
                  :disabled="isLoading || coverUploading"
                  accept="image/*"
                >
                  <div v-if="ruleForm.imageUrl" class="cover-preview">
                    <img :src="ruleForm.imageUrl" alt="文章封面" />
                    <div class="cover-mask">
                      <el-icon><Refresh /></el-icon>
                      <span>{{ coverUploading ? '上传中...' : '点击更换封面' }}</span>
                    </div>
                  </div>
                  <div v-else class="cover-empty">
                    <el-icon><Picture /></el-icon>
                    <strong>{{ coverUploading ? '封面上传中...' : '上传文章封面' }}</strong>
                    <small>建议 1200×675（16:9），JPG / PNG / WebP，不超过 5MB</small>
                  </div>
                </el-upload>
                <div v-if="ruleForm.imageUrl" class="cover-actions">
                  <span class="cover-url" :title="ruleForm.imageUrl">{{ ruleForm.imageUrl }}</span>
                  <el-button link type="danger" size="small" @click="ruleForm.imageUrl = ''">
                    移除封面
                  </el-button>
                </div>
                <div v-else class="field-hint">
                  封面会展示在文章列表、详情页顶部和社交分享卡片中
                </div>
              </div>
            </el-form-item>
          </section>

          <!-- SEO 优化 -->
          <section class="form-section">
            <div class="section-head">
              <h3>SEO 优化</h3>
              <p>留空会自动使用文章标题、摘要和标签，也可以按需单独优化</p>
            </div>

            <el-form-item label="SEO Slug（URL 地址）">
              <el-input
                v-model.trim="ruleForm.slug"
                placeholder="留空自动生成，例如 resume-for-fresh-graduates"
                maxlength="80"
                clearable
              >
                <template #prepend>/articles/</template>
              </el-input>
              <div class="field-hint">
                访问地址：
                <code>{{ articleUrlPreview }}</code>
                <span v-if="ruleForm.slug">（建议使用英文小写、数字和短横线）</span>
              </div>
            </el-form-item>

            <el-form-item label="SEO 标题">
              <el-input
                v-model="ruleForm.seoTitle"
                placeholder="留空默认使用文章标题，建议 20-32 字"
                maxlength="60"
                show-word-limit
                clearable
              />
            </el-form-item>

            <el-form-item label="SEO 描述">
              <el-input
                v-model="ruleForm.seoDescription"
                type="textarea"
                :rows="3"
                resize="none"
                placeholder="留空默认使用文章摘要，建议 80-120 字"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="SEO 关键词">
              <el-input
                v-model="ruleForm.seoKeywords"
                placeholder="多个关键词用英文逗号分隔，如：简历制作,求职攻略,应届生简历"
                maxlength="160"
                clearable
              />
              <div class="field-hint">留空会自动使用文章标签作为关键词</div>
            </el-form-item>

            <!-- 搜索结果预览 -->
            <div class="serp-preview">
              <div class="serp-preview-label">搜索引擎展示效果预览</div>
              <div class="serp-site">
                <span class="serp-favicon">猫</span>
                <span class="serp-url">{{ serpUrlPreview }}</span>
              </div>
              <div class="serp-title">{{ serpTitlePreview }}</div>
              <div class="serp-desc">{{ serpDescriptionPreview }}</div>
            </div>
          </section>
        </el-form>
      </div>

      <template #footer>
        <div class="drawer-footer">
          <span class="footer-tip">
            {{ ruleForm.status === 'published' ? '保存后立即发布到前台' : '保存为草稿，稍后可继续编辑' }}
          </span>
          <div class="footer-actions">
            <el-button :disabled="isLoading" @click="closeDrawer">取消</el-button>
            <el-button type="primary" :loading="isLoading" @click="submitForm(ruleFormRef)">
              {{ isEdit ? '保存修改' : ruleForm.status === 'draft' ? '保存草稿' : '发布文章' }}
            </el-button>
          </div>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, reactive, ref, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage, type FormInstance, type FormRules, type UploadProps } from 'element-plus';
  import { Picture, Promotion, Refresh } from '@element-plus/icons-vue';
  import CONFIG from '@/config';
  import appStore from '@/store';
  import {
    articleAddAsync,
    articleUpdateAsync,
    getArticleCategoryListAsync
  } from '@/http/api/article';
  import { normalizeApiResponse } from '@/utils/apiResponse';

  const props = defineProps<{
    valueHtml: string; // html 内容
    title: string; // 文章标题
    editor: any; // 编辑器实例
    publishInfo: any; // 编辑文章则此变量有值
  }>();

  const emit = defineEmits<{ (e: 'saved', payload: any): void }>();
  const router = useRouter();

  const drawerVisible = ref(false);
  const isLoading = ref(false);
  const coverUploading = ref(false);
  const ruleFormRef = ref<FormInstance>();
  const isEdit = computed(() => Boolean(props.publishInfo?.id || props.publishInfo?._id));

  const ruleForm = reactive({
    category: '',
    abstract: '',
    imageUrl: '',
    dynamicTags: [] as string[],
    isNeedAuth: false,
    isPublic: true,
    status: 'published',
    slug: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: ''
  });

  const rules = reactive<FormRules>({
    category: [{ required: true, message: '请选择或输入文章分类', trigger: 'change' }],
    dynamicTags: [
      {
        type: 'array',
        required: true,
        min: 1,
        message: '请至少添加 1 个文章标签',
        trigger: 'change'
      }
    ]
  });

  const categoryList = ref<any[]>([]);
  const loadCategories = async () => {
    try {
      const res = normalizeApiResponse(await getArticleCategoryListAsync());
      if (res.status === 200) {
        categoryList.value = Array.isArray(res.data) ? res.data : [];
      }
    } catch (error) {
      ElMessage.error('获取文章分类失败');
    }
  };
  loadCategories();

  const applyPublishInfo = (newVal: any) => {
    if (!newVal) return;
    ruleForm.category = newVal.category || '';
    ruleForm.abstract = newVal.abstract || '';
    ruleForm.imageUrl = newVal.imageUrl || '';
    ruleForm.dynamicTags = Array.isArray(newVal.dynamicTags)
      ? newVal.dynamicTags.filter(Boolean).slice(0, 6)
      : [];
    ruleForm.isNeedAuth = Boolean(newVal.isNeedAuth);
    ruleForm.isPublic = newVal.isPublic !== undefined ? Boolean(newVal.isPublic) : true;
    ruleForm.status = newVal.status === 'draft' || newVal.status === 'archived' ? 'draft' : 'published';
    ruleForm.slug = newVal.slug || '';
    ruleForm.seoTitle = newVal.seoTitle || '';
    ruleForm.seoDescription = newVal.seoDescription || '';
    ruleForm.seoKeywords = Array.isArray(newVal.seoKeywords)
      ? newVal.seoKeywords.join(',')
      : newVal.seoKeywords || '';
  };

  watch(
    () => props.publishInfo,
    (newVal) => {
      if (newVal) applyPublishInfo(newVal);
    },
    { deep: true, immediate: true }
  );

  const openDrawer = async () => {
    drawerVisible.value = true;
    await nextTick();
    ruleFormRef.value?.clearValidate();
  };

  const closeDrawer = () => {
    if (isLoading.value) return;
    drawerVisible.value = false;
  };

  const handleDrawerClosed = () => {
    ruleFormRef.value?.clearValidate();
  };

  // 上传封面
  const uploadAddress = () => {
    return CONFIG.serverAddress + '/huajian/upload/file/article';
  };

  const handleAvatarSuccess: UploadProps['onSuccess'] = (response: any) => {
    coverUploading.value = false;
    const url =
      response?.data?.data?.fileUrl ||
      response?.data?.fileUrl ||
      response?.data?.data?.url ||
      response?.fileUrl ||
      '';
    if (!url) {
      ElMessage.error('封面上传失败：未返回图片地址');
      return;
    }
    ruleForm.imageUrl = url;
    ElMessage.success('封面已上传');
  };

  const handleUploadError = () => {
    coverUploading.value = false;
    ElMessage.error('封面上传失败，请检查图片大小和网络后重试');
  };

  const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
    if (!rawFile.type?.startsWith('image/')) {
      ElMessage.error('封面只能上传图片文件');
      return false;
    }
    if (rawFile.size / 1024 / 1024 > 5) {
      ElMessage.error('封面图片不能大于 5MB');
      return false;
    }
    coverUploading.value = true;
    return true;
  };

  const cleanExcerpt = (text: string, maxLength = 120) => {
    const value = String(text || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (value.length <= maxLength) return value;
    return `${value.slice(0, maxLength - 1).trim()}…`;
  };

  const fillAbstractFromContent = () => {
    const text = props.editor?.getText?.() || '';
    if (!String(text).trim()) {
      ElMessage.warning('正文内容为空，请先输入文章内容');
      return;
    }
    ruleForm.abstract = cleanExcerpt(text, 120);
    ElMessage.success('已从正文提取摘要');
  };

  const parseKeywords = () => {
    const raw = ruleForm.seoKeywords.trim();
    if (!raw) return ruleForm.dynamicTags;
    return Array.from(
      new Set(
        raw
          .split(/[,，、\n]/)
          .map((item) => item.trim())
          .filter(Boolean)
      )
    ).slice(0, 12);
  };

  const articleUrlPreview = computed(() => {
    const slug = ruleForm.slug.trim() || '自动生成';
    return `https://maobucv.com/articles/${slug}/`;
  });

  const serpUrlPreview = computed(() => {
    const slug = ruleForm.slug.trim() || 'auto-slug';
    return `https://maobucv.com › articles › ${slug}`;
  });

  const serpTitlePreview = computed(() => {
    const title = ruleForm.seoTitle.trim() || props.title.trim() || '文章标题';
    return /猫步简历/.test(title) ? title : `${title} | 猫步简历`;
  });

  const serpDescriptionPreview = computed(() => {
    const desc =
      ruleForm.seoDescription.trim() ||
      ruleForm.abstract.trim() ||
      cleanExcerpt(props.editor?.getText?.() || '', 120) ||
      '文章摘要会展示在这里，建议用 80-120 字概括核心内容。';
    return desc;
  });

  const submitForm = async (formEl: FormInstance | undefined) => {
    if (!formEl || isLoading.value) return;
    const valid = await formEl.validate().catch(() => false);
    if (!valid) return;

    const title = props.title.trim();
    if (!title) {
      ElMessage.warning('请输入文章标题');
      return;
    }
    if (title.length > 80) {
      ElMessage.warning('文章标题不能超过 80 个字符');
      return;
    }
    if (!ruleForm.category.trim()) {
      ElMessage.warning('请选择或输入文章分类');
      return;
    }
    if (!ruleForm.dynamicTags.length) {
      ElMessage.warning('请至少添加 1 个文章标签');
      return;
    }
    const text = props.editor?.getText?.() || '';
    if (!String(text).trim()) {
      ElMessage.warning('文章正文不能为空');
      return;
    }
    if (!ruleForm.abstract.trim()) {
      ruleForm.abstract = cleanExcerpt(text, 120);
    }

    const payload = {
      title,
      content: props.valueHtml,
      valueText: text,
      category: ruleForm.category.trim(),
      abstract: ruleForm.abstract.trim(),
      imageUrl: ruleForm.imageUrl,
      dynamicTags: ruleForm.dynamicTags.map((tag) => tag.trim()).filter(Boolean),
      isNeedAuth: Boolean(ruleForm.isNeedAuth),
      isPublic: Boolean(ruleForm.isPublic),
      status: ruleForm.status,
      slug: ruleForm.slug.trim(),
      seoTitle: ruleForm.seoTitle.trim(),
      seoDescription:
        ruleForm.seoDescription.trim() || ruleForm.abstract.trim() || cleanExcerpt(text, 120),
      seoKeywords: parseKeywords()
    };

    isLoading.value = true;
    try {
      const response = isEdit.value
        ? await articleUpdateAsync({
            id: props.publishInfo?.id || props.publishInfo?._id,
            ...payload
          })
        : await articleAddAsync(payload);
      const res = normalizeApiResponse(response);
      if (res.status === 200) {
        const articleId = isEdit.value
          ? props.publishInfo?.id || props.publishInfo?._id
          : res.data;
        ElMessage.success(
          ruleForm.status === 'draft'
            ? '草稿已保存'
            : isEdit.value
              ? '文章修改成功'
              : '文章发布成功'
        );
        drawerVisible.value = false;
        emit('saved', { id: articleId, status: ruleForm.status, isPublic: ruleForm.isPublic });
        router.push({
          path: '/admin/publishSuccess',
          query: {
            articleId: String(articleId || ''),
            mode: isEdit.value ? 'edit' : 'create',
            status: ruleForm.status,
            public: ruleForm.isPublic ? '1' : '0'
          }
        });
      } else {
        ElMessage.error(res.message || (isEdit.value ? '修改文章失败' : '发布文章失败'));
      }
    } catch (error: any) {
      if (!error?.isNetworkError) {
        ElMessage.error(error?.message || (isEdit.value ? '修改文章失败' : '发布文章失败'));
      }
    } finally {
      isLoading.value = false;
    }
  };
</script>

<style lang="scss" scoped>
  .publish-pop-box {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .publish-drawer-body {
    padding: 0 22px 20px;
  }

  .form-section {
    padding-bottom: 6px;
    margin-bottom: 18px;
    border-bottom: 1px solid #eef2f6;

    &:last-child {
      margin-bottom: 0;
      border-bottom: none;
    }
  }

  .section-head {
    margin-bottom: 14px;

    h3 {
      margin: 0 0 4px;
      font-size: 15px;
      font-weight: 700;
      color: #162033;
    }

    p {
      margin: 0;
      font-size: 12px;
      line-height: 1.6;
      color: #8a97a8;
    }
  }

  .status-options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    width: 100%;
  }

  .status-option {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    padding: 11px 12px;
    border: 1px solid #e3ebf1;
    border-radius: 11px;
    background: #ffffff;
    text-align: left;
    cursor: pointer;
    transition: all 0.16s ease;

    &:hover {
      border-color: #b9e6d5;
    }

    &.active {
      border-color: #34d399;
      background: #f2fcf7;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.1);
    }

    .status-dot {
      flex-shrink: 0;
      width: 9px;
      height: 9px;
      margin-top: 5px;
      border-radius: 50%;

      &.published {
        background: #10b981;
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16);
      }

      &.draft {
        background: #f59e0b;
        box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.16);
      }
    }

    .status-copy {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;

      strong {
        font-size: 13px;
        font-weight: 700;
        color: #263449;
      }

      small {
        font-size: 11px;
        line-height: 1.5;
        color: #8a97a8;
      }
    }
  }

  .seo-public-box {
    width: 100%;
    padding: 11px 12px;
    border: 1px solid #e3f0ea;
    border-radius: 11px;
    background: #f8fcfa;

    .seo-public-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }

    .seo-public-copy {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;

      strong {
        font-size: 13px;
        font-weight: 700;
        color: #263449;
      }

      span {
        font-size: 11.5px;
        line-height: 1.55;
        color: #7c8aa0;
      }
    }

    .inline-warning {
      margin-top: 8px;
      padding: 6px 9px;
      border-radius: 7px;
      background: #fff7e6;
      border: 1px dashed #f3d19e;
      font-size: 11.5px;
      line-height: 1.5;
      color: #b88230;
    }
  }

  .form-grid-two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .field-hint {
    margin-top: 4px;
    font-size: 11.5px;
    line-height: 1.55;
    color: #94a3b8;

    code {
      padding: 1px 5px;
      border-radius: 4px;
      background: #f1f5f9;
      color: #475569;
      font-size: 11px;
      word-break: break-all;
    }
  }

  .field-actions {
    display: flex;
    justify-content: flex-end;
    width: 100%;
    margin-top: -2px;
  }

  .cover-field {
    width: 100%;
  }

  .cover-uploader {
    width: 100%;

    :deep(.el-upload) {
      display: block;
      width: 100%;
    }
  }

  .cover-empty,
  .cover-preview {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 12px;
    overflow: hidden;
  }

  .cover-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 14px;
    border: 1px dashed #c9d9e4;
    background: linear-gradient(135deg, #f5fbf9 0%, #f5f8ff 100%);
    color: #6b7c93;
    text-align: center;
    box-sizing: border-box;
    transition: all 0.16s ease;

    .el-icon {
      font-size: 30px;
      color: #68bda0;
    }

    strong {
      font-size: 13px;
      color: #3f5166;
    }

    small {
      font-size: 11.5px;
      line-height: 1.5;
      color: #94a3b8;
    }

    &:hover {
      border-color: #34d399;
      background: #f1fcf7;
    }
  }

  .cover-preview {
    border: 1px solid #e3edf1;
    background: #f4f8fa;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .cover-mask {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background: rgba(15, 23, 42, 0.5);
      color: #ffffff;
      font-size: 12px;
      opacity: 0;
      transition: opacity 0.18s ease;
    }

    &:hover .cover-mask {
      opacity: 1;
    }
  }

  .cover-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-top: 6px;

    .cover-url {
      flex: 1;
      min-width: 0;
      font-size: 11px;
      color: #94a3b8;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .serp-preview {
    margin-top: 4px;
    padding: 14px;
    border: 1px solid #edf1f5;
    border-radius: 11px;
    background: #ffffff;

    .serp-preview-label {
      margin-bottom: 10px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.4px;
      color: #94a3b8;
      text-transform: uppercase;
    }

    .serp-site {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .serp-favicon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #10b981;
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
    }

    .serp-url {
      font-size: 12px;
      color: #5f7387;
      word-break: break-all;
    }

    .serp-title {
      margin-bottom: 4px;
      font-size: 16px;
      line-height: 1.45;
      font-weight: 600;
      color: #1a4fd6;
      word-break: break-word;
    }

    .serp-desc {
      font-size: 12px;
      line-height: 1.65;
      color: #5f7387;
      word-break: break-word;
    }
  }

  .drawer-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;

    .footer-tip {
      font-size: 12px;
      color: #8a97a8;
    }

    .footer-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;

      .el-button {
        min-width: 96px;
        margin-left: 0;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .publish-drawer-body {
      padding: 0 14px 16px;
    }

    .form-grid-two {
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
    }

    .status-options {
      grid-template-columns: minmax(0, 1fr);
    }

    .drawer-footer {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;

      .footer-tip {
        text-align: center;
      }

      .footer-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  }
</style>

<style lang="scss">
  .article-publish-drawer {
    .el-drawer__header {
      margin-bottom: 0;
      padding: 16px 22px;
      border-bottom: 1px solid #eef2f6;
      color: #162033;
      font-size: 16px;
      font-weight: 700;
    }

    .el-drawer__body {
      padding: 18px 0 0;
      overflow-y: auto;
    }

    .el-drawer__footer {
      padding: 12px 22px;
      border-top: 1px solid #eef2f6;
      background: #ffffff;
    }

    .publish-form {
      .el-form-item {
        margin-bottom: 16px;
      }

      .el-form-item__label {
        margin-bottom: 6px;
        color: #3f5166;
        font-size: 13px;
        font-weight: 600;
        line-height: 1.4;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .article-publish-drawer {
      .el-drawer__header {
        padding: 14px 16px;
      }

      .el-drawer__footer {
        padding: 10px 14px;
      }
    }
  }
</style>
