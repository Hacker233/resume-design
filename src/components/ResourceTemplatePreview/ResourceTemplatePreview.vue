<template>
  <div class="resource-preview-shell" :class="`is-${kind}`">
    <div class="resource-preview">
      <div class="preview-container">
        <!-- 顶部返回与面包屑 -->
        <div class="preview-topbar">
          <button type="button" class="back-btn" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            <span>返回{{ kindLabel }}模板</span>
          </button>
          <div class="breadcrumb">
            <span>模板下载</span>
            <i>/</i>
            <span>{{ kindLabel }}模板</span>
            <i>/</i>
            <span class="is-current">{{ info?.name || '模板详情' }}</span>
          </div>
        </div>

        <!-- 加载中 -->
        <div v-if="loading" class="preview-skeleton">
          <el-skeleton animated :rows="0">
            <template #template>
              <el-skeleton-item variant="h1" style="width: 48%; height: 30px" />
              <el-skeleton-item variant="text" style="width: 72%; margin-top: 12px" />
              <div class="skeleton-grid">
                <el-skeleton-item variant="image" class="skeleton-viewer" />
                <div class="skeleton-side">
                  <el-skeleton-item variant="rect" style="height: 150px; border-radius: 16px" />
                  <el-skeleton-item variant="rect" style="height: 220px; margin-top: 16px; border-radius: 16px" />
                </div>
              </div>
            </template>
          </el-skeleton>
        </div>

        <!-- 加载失败 -->
        <div v-else-if="error" class="state-panel">
          <div class="state-icon">
            <el-icon :size="30"><WarningFilled /></el-icon>
          </div>
          <h3>模板信息加载失败</h3>
          <p>{{ error }}</p>
          <div class="state-actions">
            <el-button type="primary" plain @click="fetchInfo">
              <el-icon><RefreshRight /></el-icon>
              <span>重新加载</span>
            </el-button>
            <el-button @click="goBack">返回模板列表</el-button>
          </div>
        </div>

        <!-- 内容 -->
        <template v-else-if="info">
          <section class="preview-hero">
            <div class="hero-badge">
              <el-icon><component :is="kind === 'word' ? Document : Monitor" /></el-icon>
              {{ kindLabel }} 简历模板
            </div>
            <h1>{{ info.name || '未命名模板' }}</h1>
            <p class="hero-desc">{{ info.profile || '暂无模板简介' }}</p>
            <div class="hero-stats">
              <div class="hero-stat">
                <el-icon><Download /></el-icon>
                <strong>{{ formatCount(info.downloads) }}</strong>
                <span>下载量</span>
              </div>
              <div class="hero-stat">
                <el-icon><View /></el-icon>
                <strong>{{ formatCount(info.views) }}</strong>
                <span>浏览量</span>
              </div>
              <div v-config:open_comment class="hero-stat">
                <el-icon><ChatDotRound /></el-icon>
                <strong>{{ formatCount(info.commentCount || 0) }}</strong>
                <span>评论数</span>
              </div>
            </div>
          </section>

          <div class="preview-grid">
            <!-- 预览查看器：Word 直接渲染简历内容，PPT 仍使用预览图 -->
            <section class="viewer-card">
              <div class="viewer-main" :class="{ 'is-word-html': hasWordHtml && !previewList.length }">
                <el-image
                  v-if="previewList.length && bigPreviewUrl"
                  class="viewer-image"
                  :src="bigPreviewUrl"
                  :preview-src-list="previewUrls"
                  :initial-index="currentIndex"
                  fit="contain"
                  hide-on-click-modal
                  :preview-teleported="true"
                >
                  <template #error>
                    <div class="viewer-empty">
                      <el-icon :size="32"><Picture /></el-icon>
                      <span>预览图加载失败</span>
                    </div>
                  </template>
                </el-image>
                <WordDocumentPreview
                  v-else-if="hasWordHtml"
                  :html="info.htmlContent"
                  mode="full"
                  class="word-html-viewer"
                />
                <div v-else class="viewer-empty">
                  <el-icon :size="34"><Picture /></el-icon>
                  <span>暂无预览图</span>
                </div>
              </div>

              <div v-if="previewList.length > 1" class="viewer-thumbs">
                <button
                  v-for="(item, index) in previewList"
                  :key="index"
                  type="button"
                  class="thumb-item"
                  :class="{ active: currentIndex === index }"
                  @click="selectPreview(item, index)"
                >
                  <img :src="item.url" :alt="`第 ${index + 1} 页预览`" loading="lazy" />
                  <span class="thumb-index">{{ index + 1 }}</span>
                </button>
              </div>

              <div v-if="hasWordHtml && previewList.length" class="viewer-tip">
                <el-icon><Picture /></el-icon>
                <span>以上为 Word 实际排版截图，共 {{ previewList.length }} 页，点击大图可放大查看；下载后可在 Word / WPS 中编辑</span>
              </div>
              <div v-else-if="hasWordHtml" class="viewer-tip">
                <el-icon><Document /></el-icon>
                <span>以上内容由 Word 模板文件解析渲染，实际下载文件可在 Word / WPS 中编辑</span>
              </div>
              <div v-else-if="previewList.length" class="viewer-tip">
                <el-icon><ZoomIn /></el-icon>
                <span>共 {{ previewList.length }} 页预览，点击大图可放大查看</span>
              </div>
              <details v-if="hasWordHtml" class="word-text-details">
                <summary>查看文字版简历内容</summary>
                <div class="word-text-content" v-html="info.htmlContent"></div>
              </details>
            </section>

            <!-- 操作与信息 -->
            <aside class="info-panel">
              <div class="action-card">
                <template v-if="needPay">
                  <div class="action-price">
                    <span class="price-label">下载所需</span>
                    <span class="price-value">
                      {{ payValue }}
                      <img :src="jianBImage" width="18" height="18" alt="简币" />
                      <em>简币</em>
                    </span>
                  </div>
                  <div class="price-note">一次支付即可重复下载该模板</div>
                </template>
                <div v-else class="action-free">
                  <el-icon :size="18"><CircleCheckFilled /></el-icon>
                  <span>{{ downloadHint }}</span>
                </div>

                <button
                  type="button"
                  class="download-btn"
                  :disabled="downloading"
                  @click="download"
                >
                  <el-icon v-if="!downloading"><Download /></el-icon>
                  <el-icon v-else class="is-loading"><Loading /></el-icon>
                  <span>{{ downloadButtonText }}</span>
                </button>

                <p v-if="needPay" class="action-tip">
                  开通会员可免费下载全部 Word / PPT 模板，
                  <router-link to="/membership">了解会员权益</router-link>
                </p>

                <div class="action-benefits">
                  <span><el-icon><Check /></el-icon>正版可编辑模板</span>
                  <span><el-icon><Check /></el-icon>下载后长期可用</span>
                </div>
              </div>

              <div class="info-card">
                <h3 class="info-title">模板信息</h3>
                <dl class="info-list">
                  <div class="info-row">
                    <dt>模板简介</dt>
                    <dd>{{ info.profile || '暂无模板简介' }}</dd>
                  </div>
                  <template v-if="kind === 'ppt'">
                    <div class="info-row">
                      <dt>模板效果</dt>
                      <dd>{{ info.effect || '-' }} PPT</dd>
                    </div>
                    <div class="info-row">
                      <dt>画面比例</dt>
                      <dd>{{ info.proportion || '-' }}</dd>
                    </div>
                    <div class="info-row">
                      <dt>模板页数</dt>
                      <dd>{{ info.pages || '-' }} 页</dd>
                    </div>
                  </template>
                  <div class="info-row">
                    <dt>模板分类</dt>
                    <dd class="tag-list">
                      <span v-for="label in categoryLabels" :key="label" class="info-tag is-category">
                        {{ label }}
                      </span>
                      <span v-if="!categoryLabels.length" class="muted">-</span>
                    </dd>
                  </div>
                  <div class="info-row">
                    <dt>模板标签</dt>
                    <dd class="tag-list">
                      <span v-for="tagItem in info.tags || []" :key="tagItem" class="info-tag">
                        # {{ tagItem }}
                      </span>
                      <span v-if="!(info.tags || []).length" class="muted">-</span>
                    </dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>

          <!-- 评论 -->
          <section v-config:open_comment class="comment-card">
            <div class="section-head">
              <div>
                <span class="section-eyebrow">COMMENTS</span>
                <h2>用户评论</h2>
              </div>
              <span class="section-count">{{ info.commentCount || 0 }} 条评论</span>
            </div>
            <comment-com
              width="100%"
              :comment-type-id="id"
              :comment-type="kind === 'word' ? 'resumeTemplate' : 'pptTemplate'"
            />
          </section>
        </template>
      </div>

      <pay-integral-dialog
        :dialog-get-integral-visible="dialogGetIntegralVisible"
        title="确定消费简币下载模板？只需一次支付，即可多次下载！"
        btn-text="确认下载"
        :confirm-disabled="confirmDisabled"
        :confirm-tip="confirmTip"
        @cancle="cancleDialog"
        @confirm="confirmDialog"
      />

      <el-backtop :right="36" :bottom="72" />
    </div>
    <FooterCom />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import { useHead } from '@vueuse/head';
  import {
    ArrowLeft,
    ChatDotRound,
    Check,
    CircleCheckFilled,
    Document,
    Download,
    Loading,
    Monitor,
    Picture,
    RefreshRight,
    View,
    WarningFilled,
    ZoomIn
  } from '@element-plus/icons-vue';
  import appStore from '@/store';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import WordDocumentPreview from '@/components/WordDocumentPreview/WordDocumentPreview.vue';
  import LoginDialog from '@/components/LoginDialog/LoginDialog';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import { downloadFileUtil } from '@/utils/common';
  import { useUserIsPayGoods } from '@/hooks/useUsrIsPayGoods';
  import { useMembershipAccess } from '@/hooks/useMembershipAccess';
  import { title as defaultSeoTitle } from '@/config/seo';
  import jianBImage from '@/assets/images/jianB.png';
  import {
    getWordCategoryListAsync,
    getWordTemplateInfoAsync,
    wordDownloadUrl
  } from '@/http/api/wordTemplate';
  import {
    getPPTCategoryListAsync,
    getPPTTemplateInfoAsync,
    pptDownloadUrl
  } from '@/http/api/pptTemplate';

  const props = defineProps<{ kind: 'word' | 'ppt' }>();

  const route = useRoute();
  const router = useRouter();
  const kindLabel = computed(() => (props.kind === 'word' ? 'Word' : 'PPT'));
  const isWord = computed(() => props.kind === 'word');
  const id = computed(() => String(route.params.id || ''));

  const { isActiveMember, isAllFree } = useMembershipAccess();

  const loading = ref(true);
  const error = ref('');
  const info = ref<any>(null);
  const previewList = ref<Array<{ url: string; name?: string }>>([]);
  const currentIndex = ref(0);
  const bigPreviewUrl = ref('');
  const categoryMap = ref<Record<string, string>>({});
  const isPay = ref(false);
  const downloading = ref(false);

  const dialogGetIntegralVisible = ref(false);
  const confirmDisabled = ref(false);
  const confirmTip = ref('');

  const previewUrls = computed(() => previewList.value.map((item) => item.url));
  const hasWordHtml = computed(
    () => isWord.value && Boolean(String(info.value?.htmlContent || '').trim())
  );
  const categoryLabels = computed(() => {
    const categories = Array.isArray(info.value?.category)
      ? info.value.category
      : info.value?.category
        ? [info.value.category]
        : [];
    return categories.map((item: string) => categoryMap.value[item]).filter(Boolean);
  });

  const payValue = computed(() => Math.abs(Number(info.value?.payValue || 0)));
  const needPay = computed(() => !isAllFree.value && !isActiveMember.value && !isPay.value);

  const downloadHint = computed(() => {
    if (isAllFree.value) return '全站免费模式，可直接下载';
    if (isActiveMember.value) return '会员权益生效中，免费下载';
    if (isPay.value) return '您已解锁该模板，可重复下载';
    return '可直接下载该模板';
  });

  const downloadButtonText = computed(() => {
    if (downloading.value) return '正在获取下载链接...';
    if (needPay.value) return `使用 ${payValue.value} 简币下载`;
    return `免费下载${kindLabel.value}模板`;
  });

  const formatCount = (value: any) => {
    const num = Number(value || 0);
    if (!Number.isFinite(num)) return '0';
    if (num >= 10000) return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}万`;
    if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    return String(num);
  };

  const parsePreviewList = (raw: any): Array<{ url: string; name?: string }> => {
    if (!raw) return [];
    let parsed = raw;
    if (typeof raw === 'string') {
      const text = raw.trim();
      if (!text) return [];
      if (text.startsWith('[') || text.startsWith('{')) {
        try {
          parsed = JSON.parse(text);
        } catch (_) {
          return [];
        }
      } else {
        return [{ url: text }];
      }
    }
    const list = Array.isArray(parsed) ? parsed : parsed?.url ? [parsed] : [];
    return list
      .map((item: any) => {
        if (typeof item === 'string') return { url: item };
        return { url: String(item?.url || ''), name: item?.name };
      })
      .filter((item: any) => item.url);
  };

  const selectPreview = (item: { url: string }, index: number) => {
    bigPreviewUrl.value = item.url;
    currentIndex.value = index;
  };

  const fetchInfo = async () => {
    if (!id.value) {
      error.value = '缺少模板 ID';
      loading.value = false;
      return;
    }
    loading.value = true;
    error.value = '';
    try {
      const response = isWord.value
        ? await getWordTemplateInfoAsync(id.value)
        : await getPPTTemplateInfoAsync(id.value);
      const res = normalizeApiResponse(response);
      if (res.status === 200 && res.data) {
        info.value = res.data;
        previewList.value = parsePreviewList(res.data.previewUrl);
        currentIndex.value = 0;
        bigPreviewUrl.value = previewList.value[0]?.url || '';
        const pageTitle = `${info.value.name || 'Word 简历模板'} - 在线预览与下载 | 猫步简历`;
        const headMeta: any[] = [];
        if (isWord.value) {
          const desc = String(
            info.value.profile ||
              info.value.htmlExcerpt ||
              `在线预览并下载可编辑的 ${info.value.name || 'Word 简历模板'}`
          ).slice(0, 160);
          headMeta.push({ name: 'description', content: desc });
          headMeta.push({
            name: 'keywords',
            content: [info.value.name, 'Word简历模板', '简历模板', '可编辑简历模板', '猫步简历']
              .filter(Boolean)
              .join(',')
          });
          useHead({
            title: pageTitle,
            meta: headMeta
          });
        } else {
          useHead({ title: info.value.name || defaultSeoTitle });
        }
      } else {
        error.value = res.message || '模板不存在或已下架';
      }
    } catch (err: any) {
      error.value = err?.message || '网络异常，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  const fetchCategories = async () => {
    try {
      const response = isWord.value
        ? await getWordCategoryListAsync()
        : await getPPTCategoryListAsync();
      const res = normalizeApiResponse(response);
      if (res.status === 200 && Array.isArray(res.data)) {
        const map: Record<string, string> = {};
        res.data.forEach((item: any) => {
          if (item?._id) map[item._id] = item.name || item.category_label || '';
        });
        categoryMap.value = map;
      }
    } catch (_) {
      // 分类名称失败不影响主要功能
    }
  };

  const goBack = () => {
    router.push({ path: `/${props.kind}` });
  };

  const download = async () => {
    if (!appStore.useTokenStore.token) {
      LoginDialog(true, '', async () => {
        isPay.value = await useUserIsPayGoods(id.value);
      });
      return;
    }
    if (isAllFree.value || isActiveMember.value || isPay.value) {
      await downloadTemplate();
      return;
    }
    const integralTotal = Number(
      appStore.useUserInfoStore.userIntegralInfo?.integralTotal || 0
    );
    if (integralTotal < payValue.value) {
      confirmDisabled.value = true;
      confirmTip.value = '您的简币数量不足！';
      dialogGetIntegralVisible.value = true;
      return;
    }
    confirmDisabled.value = false;
    confirmTip.value = '';
    dialogGetIntegralVisible.value = true;
  };

  const cancleDialog = () => {
    dialogGetIntegralVisible.value = false;
  };

  const confirmDialog = () => {
    dialogGetIntegralVisible.value = false;
    downloadTemplate();
  };

  const downloadTemplate = async () => {
    if (downloading.value) return;
    downloading.value = true;
    try {
      const response = isWord.value
        ? await wordDownloadUrl(id.value)
        : await pptDownloadUrl(id.value);
      const res = normalizeApiResponse(response);
      if (res.status === 200 && res.data) {
        let fileUrl = '';
        const raw = res.data.fileUrl;
        if (Array.isArray(raw)) {
          fileUrl = raw[0]?.url || '';
        } else if (typeof raw === 'string') {
          try {
            const parsed = JSON.parse(raw);
            fileUrl = Array.isArray(parsed) ? parsed[0]?.url || '' : parsed?.url || raw;
          } catch (_) {
            fileUrl = raw;
          }
        } else if (raw?.url) {
          fileUrl = raw.url;
        }
        if (!fileUrl) {
          ElMessage.error('未获取到下载地址，请稍后重试');
          return;
        }
        ElMessage.success('即将开始下载');
        downloadFileUtil(fileUrl);
        isPay.value = await useUserIsPayGoods(id.value);
      } else {
        ElMessage.error(res.message || '下载失败');
      }
    } catch (err: any) {
      ElMessage.error(err?.message || '下载失败，请稍后重试');
    } finally {
      downloading.value = false;
    }
  };

  onMounted(async () => {
    fetchCategories();
    fetchInfo();
    isPay.value = await useUserIsPayGoods(id.value);
  });
</script>

<style lang="scss" scoped>
  .resource-preview-shell {
    --preview-accent: #0f9f7f;
    --preview-accent-2: #0e7490;
    --preview-hero: linear-gradient(125deg, #0a3042 0%, #0c4a5e 48%, #0f766e 100%);
    width: 100%;
    min-height: 100vh;
    background:
      radial-gradient(circle at 4% 0%, rgba(45, 212, 191, 0.1), transparent 26%),
      linear-gradient(180deg, #f2f7f8 0%, #f6f8fb 46%, #f8fafc 100%);
  }

  .resource-preview-shell.is-ppt {
    --preview-accent: #6d5dfc;
    --preview-accent-2: #d946ef;
    --preview-hero: linear-gradient(125deg, #1b1747 0%, #312e81 48%, #6d28d9 100%);
  }

  .resource-preview {
    padding: 20px 0 40px;
  }

  .preview-container {
    max-width: 1224px;
    margin: 0 auto;
    padding: 0 18px;
    box-sizing: border-box;
  }

  .preview-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 14px;

    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 1px solid #e2e8f0;
      background: #fff;
      color: #475569;
      font-size: 12.5px;
      font-weight: 500;
      padding: 7px 12px;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.18s ease;
      font-family: inherit;
      flex-shrink: 0;

      &:hover {
        color: var(--preview-accent);
        border-color: #b7e4db;
        background: #f0fdfa;
      }
    }

    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 12px;
      color: #94a3b8;
      min-width: 0;

      i {
        font-style: normal;
        color: #cbd5e1;
      }

      .is-current {
        color: #475569;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 420px;
      }
    }
  }

  .preview-hero {
    padding: 24px 26px;
    border-radius: 22px;
    background: var(--preview-hero);
    color: #fff;
    box-shadow: 0 18px 38px rgba(15, 23, 42, 0.18);
    position: relative;
    overflow: hidden;

    &::after {
      content: '';
      position: absolute;
      right: -60px;
      top: -100px;
      width: 260px;
      height: 260px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(253, 224, 71, 0.28) 0%, transparent 68%);
      pointer-events: none;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 11px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.13);
      border: 1px solid rgba(255, 255, 255, 0.18);
      font-size: 11.5px;
      color: #e0f2fe;
      margin-bottom: 10px;
    }

    h1 {
      margin: 0;
      font-size: 25px;
      line-height: 1.35;
      font-weight: 700;
      letter-spacing: 0.3px;
      color: #fff;
      max-width: 900px;
    }

    .hero-desc {
      margin: 8px 0 0;
      font-size: 13px;
      line-height: 1.75;
      color: rgba(240, 249, 255, 0.78);
      max-width: 820px;
    }

    .hero-stats {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 16px;

      .hero-stat {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 11px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.14);
        font-size: 12px;
        color: rgba(236, 253, 245, 0.78);

        strong {
          color: #fff;
          font-size: 13px;
          font-weight: 700;
        }
      }
    }
  }

  .preview-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 360px;
    gap: 18px;
    margin-top: 18px;
    align-items: start;
  }

  .viewer-card {
    background: #fff;
    border: 1px solid #e6edf4;
    border-radius: 20px;
    padding: 16px;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.06);
    min-width: 0;
  }

  .viewer-main {
    width: 100%;
    min-height: 420px;
    border-radius: 14px;
    background:
      radial-gradient(circle at 50% 0%, rgba(15, 159, 127, 0.05), transparent 40%),
      #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .resource-preview-shell.is-ppt .viewer-main {
    background:
      radial-gradient(circle at 50% 0%, rgba(109, 93, 252, 0.08), transparent 42%),
      #f3f2fb;
  }

  .viewer-main.is-word-html {
    align-items: flex-start;
    padding: 12px;
    background: #eef2f7;
    overflow: auto;
  }

  .word-html-viewer {
    width: 100%;
  }

  .word-text-details {
    margin-top: 12px;
    padding: 10px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: #f8fafc;
    font-size: 12.5px;
    color: #475569;

    summary {
      cursor: pointer;
      font-weight: 600;
      color: #334155;
    }

    .word-text-content {
      margin-top: 10px;
      max-height: 420px;
      overflow: auto;
      padding: 12px;
      border-radius: 8px;
      background: #fff;
      color: #1f2937;
      line-height: 1.75;

      :deep(img) {
        max-width: 100%;
        height: auto;
      }

      :deep(table) {
        border-collapse: collapse;
        width: 100%;
      }

      :deep(td),
      :deep(th) {
        border: 1px solid #cbd5e1;
        padding: 4px 6px;
      }
    }
  }

  .viewer-image {
    width: 100%;
    height: 100%;
    max-height: 760px;
    display: block;
    cursor: zoom-in;
  }

  .resource-preview-shell.is-word .viewer-image {
    height: 760px;
    max-height: 76vh;
  }

  .resource-preview-shell.is-ppt .viewer-image {
    height: auto;
    aspect-ratio: 16 / 9;
    max-height: 560px;
  }

  .viewer-empty {
    min-height: 420px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #94a3b8;
    font-size: 13px;
  }

  .viewer-thumbs {
    display: flex;
    gap: 10px;
    margin-top: 12px;
    overflow-x: auto;
    padding-bottom: 4px;
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar {
      height: 6px;
    }
    &::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 999px;
    }

    .thumb-item {
      position: relative;
      flex-shrink: 0;
      width: 76px;
      height: 100px;
      border-radius: 9px;
      border: 2px solid transparent;
      background: #f1f5f9;
      padding: 0;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.18s ease;
      font-family: inherit;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: top center;
        display: block;
      }

      .thumb-index {
        position: absolute;
        left: 4px;
        top: 4px;
        min-width: 18px;
        height: 18px;
        padding: 0 4px;
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.62);
        color: #fff;
        font-size: 10.5px;
        font-weight: 600;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      &:hover {
        border-color: #99f6e4;
      }

      &.active {
        border-color: var(--preview-accent);
        box-shadow: 0 0 0 3px rgba(15, 159, 127, 0.12);
      }
    }
  }

  .resource-preview-shell.is-ppt .viewer-thumbs {
    .thumb-item {
      width: 142px;
      height: 80px;

      img {
        object-fit: cover;
        object-position: center;
      }
    }
  }

  .viewer-tip {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-top: 10px;
    font-size: 11.5px;
    color: #94a3b8;
  }

  .info-panel {
    display: flex;
    flex-direction: column;
    gap: 14px;
    position: sticky;
    top: 84px;
  }

  .action-card {
    background: #fff;
    border: 1px solid #e6edf4;
    border-radius: 18px;
    padding: 18px;
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.06);

    .action-price {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 11px 13px;
      border-radius: 12px;
      background: #fff7ed;
      border: 1px solid #fed7aa;

      .price-label {
        font-size: 12.5px;
        color: #9a3412;
        font-weight: 500;
      }

      .price-value {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 22px;
        font-weight: 800;
        color: #ea580c;
        line-height: 1;

        em {
          font-style: normal;
          font-size: 12px;
          font-weight: 600;
          color: #c2410c;
        }
      }
    }

    .price-note {
      margin-top: 6px;
      font-size: 11.5px;
      color: #94a3b8;
    }

    .action-free {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 12px;
      border-radius: 12px;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      color: #0f766e;
      font-size: 12.5px;
      font-weight: 600;
    }

    .download-btn {
      width: 100%;
      height: 46px;
      margin-top: 12px;
      border: none;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 14.5px;
      font-weight: 700;
      color: #fff;
      cursor: pointer;
      background: linear-gradient(120deg, var(--preview-accent) 0%, var(--preview-accent-2) 100%);
      box-shadow: 0 10px 22px rgba(15, 159, 127, 0.22);
      transition: all 0.18s ease;
      font-family: inherit;

      &:hover:not(:disabled) {
        filter: brightness(1.05);
        transform: translateY(-1px);
      }

      &:disabled {
        opacity: 0.7;
        cursor: not-allowed;
      }
    }

    .action-tip {
      margin: 10px 0 0;
      font-size: 11.5px;
      line-height: 1.65;
      color: #94a3b8;

      a {
        color: var(--preview-accent);
        font-weight: 600;
        text-decoration: none;
        &:hover {
          text-decoration: underline;
        }
      }
    }

    .action-benefits {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 14px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px dashed #e2e8f0;

      span {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11.5px;
        color: #64748b;
        .el-icon {
          color: var(--preview-accent);
        }
      }
    }
  }

  .info-card {
    background: #fff;
    border: 1px solid #e6edf4;
    border-radius: 18px;
    padding: 18px;
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.05);

    .info-title {
      margin: 0 0 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid #eef2f7;
      font-size: 15px;
      font-weight: 700;
      color: #0f172a;
    }

    .info-list {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }

    .info-row {
      display: flex;
      gap: 10px;
      font-size: 12.5px;
      line-height: 1.65;

      dt {
        flex-shrink: 0;
        width: 60px;
        color: #94a3b8;
      }

      dd {
        margin: 0;
        flex: 1;
        min-width: 0;
        color: #334155;
        word-break: break-word;
      }
    }

    .tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;

      .info-tag {
        font-size: 11px;
        padding: 2px 8px;
        border-radius: 999px;
        background: #f1f5f9;
        color: #64748b;
        line-height: 1.6;

        &.is-category {
          background: #ecfdf5;
          color: #0f766e;
        }
      }

      .muted {
        color: #94a3b8;
      }
    }
  }

  .resource-preview-shell.is-ppt .info-card .tag-list .info-tag.is-category {
    background: #f5f3ff;
    color: #6d28d9;
  }

  .comment-card {
    margin-top: 20px;
    background: #fff;
    border: 1px solid #e6edf4;
    border-radius: 20px;
    padding: 20px;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
  }

  .section-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;

    .section-eyebrow {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 1.4px;
      color: var(--preview-accent);
      margin-bottom: 3px;
    }

    h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: #0f172a;
    }

    .section-count {
      font-size: 12px;
      color: #94a3b8;
    }
  }

  .preview-skeleton {
    background: #fff;
    border: 1px solid #e6edf4;
    border-radius: 20px;
    padding: 24px;

    .skeleton-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 360px;
      gap: 18px;
      margin-top: 20px;
    }

    .skeleton-viewer {
      height: 520px;
      border-radius: 14px;
    }

    .skeleton-side {
      display: flex;
      flex-direction: column;
    }
  }

  .state-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 56px 20px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e6edf4;
    text-align: center;

    .state-icon {
      width: 64px;
      height: 64px;
      border-radius: 20px;
      background: #fff7ed;
      color: #ea580c;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
    }

    h3 {
      margin: 0 0 6px;
      font-size: 17px;
      color: #1e293b;
    }

    p {
      margin: 0 0 16px;
      font-size: 13px;
      color: #64748b;
    }

    .state-actions {
      display: flex;
      gap: 8px;
    }
  }

  @media (max-width: 1024px) {
    .preview-grid,
    .preview-skeleton .skeleton-grid {
      grid-template-columns: 1fr;
    }

    .info-panel {
      position: static;
    }

    .resource-preview-shell.is-word .viewer-image {
      height: auto;
      max-height: 70vh;
      aspect-ratio: 3 / 4;
      width: auto;
      max-width: 100%;
      margin: 0 auto;
    }

    .viewer-main {
      min-height: 320px;
    }
  }

  @media (max-width: 768px) {
    .resource-preview {
      padding: 12px 0 28px;
    }

    .preview-container {
      padding: 0 12px;
    }

    .preview-topbar {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;

      .breadcrumb .is-current {
        max-width: 180px;
      }
    }

    .preview-hero {
      padding: 18px 16px;
      border-radius: 18px;

      h1 {
        font-size: 20px;
      }
    }

    .viewer-card,
    .comment-card {
      padding: 12px;
      border-radius: 16px;
    }

    .viewer-main {
      min-height: 240px;
      border-radius: 12px;
    }

    .info-card,
    .action-card {
      padding: 14px;
      border-radius: 16px;
    }

    .resource-preview-shell.is-ppt .viewer-thumbs .thumb-item {
      width: 116px;
      height: 65px;
    }

    .viewer-thumbs .thumb-item {
      width: 64px;
      height: 84px;
    }
  }
</style>
