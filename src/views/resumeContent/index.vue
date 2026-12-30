<template>
  <resume-detail-nav-bar v-if="isPrerender"></resume-detail-nav-bar>
  <nav-bar v-else bg-color="#fff" font-color="green" position="sticky" icon-color="green"></nav-bar>
  <div class="resume-content-box" :data-template-id="templateData?._id || ''">
    <div v-loading="!templateData" class="left-resume-preview">
      <resume-preview v-if="templateData" :show-line="true"></resume-preview>
    </div>
    <div v-loading="!templateData" class="right-box">
      <template v-if="templateData">
        <div class="right-box-tox">
          <!-- 标题 -->
          <div class="right-title">
            <h1>{{ templateData.template_title }} </h1>
            <img class="right-tag-img" src="@/assets/images/right-tag.svg" alt="支持PDF下载" />
            <span class="tag-tips">支持PDF下载</span>
          </div>
          <!-- 分类标签 -->
          <div class="template-tags">
            <template v-for="(key, value) in templateCategoryList" :key="key">
              <el-tag
                v-if="key"
                :data-action="'clickTag'"
                :data-key="key"
                :data-value="value"
                size="large"
                type="success"
                @click="handleClickTag(key, value)"
              >
                {{ key }}
              </el-tag>
            </template>
          </div>
          <!-- 使用人数 -->
          <p class="use-views">
            使用人数：<span>{{ templateData.template_views }}</span
            >人
          </p>
          <div class="use-template-box">
            <!-- 使用此模版 -->
            <el-button
              class="use-template-btn"
              data-action="useTemplate"
              type="primary"
              size="large"
              @click="handleToUse"
            >
              使用此模版
            </el-button>
            <!-- AI智能生成 -->
            <el-button
              class="use-template-btn ai-generate-btn"
              data-action="aiGenerate"
              type="primary"
              size="large"
              @click="toAiGenerateResume"
            >
              AI智能生成
            </el-button>
          </div>
          <!-- 特别说明 -->
          <div class="template-tips">
            <p class="tips">特此说明：</p>
            <p class="tips-content">
              目前在线编辑仅支持PDF格式的简历下载，需要word文档的用户请移步
              <span data-action="goWordTemplate" style="cursor: pointer" @click="toWordTemplate">
                模版商城
              </span>
              进行下载。
            </p>
          </div>
          <!-- 常见问题（静态页也可展开） -->
          <div v-if="templateFaqs.length" class="template-faq">
            <p class="template-faq-title">常见问题</p>
            <details v-for="(item, index) in templateFaqs" :key="index" :open="index === 0">
              <summary>{{ item.q }}</summary>
              <p>{{ item.a }}</p>
            </details>
          </div>
          <!-- 相关内链与 AI 诊断入口 -->
          <div class="template-seo-links">
            <a
              v-if="matchedRole"
              :href="`/resume-examples/${matchedRole.id}/`"
              class="seo-link-btn"
            >
              查看{{ matchedRole.title }}简历范文
            </a>
            <a
              v-if="matchedRole"
              :href="`/resume-templates/${matchedRole.industryId}/${matchedRole.id}/`"
              class="seo-link-btn"
            >
              更多{{ matchedRole.title }}简历模板
            </a>
            <a href="/aiDiagnosticCV" class="seo-link-btn ai-diagnose-link">
              免费 AI 诊断我的简历
            </a>
          </div>
        </div>
        <div class="right-box-bottom">
          <!-- 标题 -->
          <div class="right-bottom-title">
            <span class="title">相关模板推荐</span>
            <a class="more" href="/resume">
              更多
              <svg-icon icon-name="icon-chakangengduo" color="#00C091" size="14px"></svg-icon>
            </a>
          </div>
          <!-- 相关模板列表 -->
          <div class="template-list-box">
            <a
              v-for="item in relatedTemplates"
              :key="item.id"
              class="template-card"
              :href="getTemplateHref(item)"
              :title="`${item.title} - 查看模板详情`"
            >
              <div class="cover">
                <img
                  :src="item.cover || item.seo?.imageUrl"
                  :alt="`${item.title}预览图`"
                  loading="lazy"
                  width="150"
                  height="200"
                />
              </div>
              <span class="tpl-title">{{ item.title }}</span>
            </a>
          </div>
        </div>
      </template>
    </div>
  </div>
  <footer-com></footer-com>
</template>

<script setup lang="ts">
  import { getTemplateByIdAsync } from '@/http/api/createTemplate';
  import appStore from '@/store';
  import ResumePreview from './components/ResumePreview.vue';
  import { storeToRefs } from 'pinia';
  import { openGlobalLoading } from '@/utils/common';
  import templatesStatic from '@/static/templates';
  import seoIndex from '@/static/seo/index.json';
  import ResumeDetailNavBar from '@/components/NavBar/ResumeDetailNavBar.vue';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildFaqJsonLd,
    buildGraphJsonLd,
    useSeoHead
  } from '@/utils/seo';

  const { resetResumeJson } = appStore.useCreateTemplateStore;
  const { HJNewJsonStore, selectedModuleId } = storeToRefs(appStore.useCreateTemplateStore);
  const route = useRoute();

  // 是否预渲染
  const isPrerender = computed(() => {
    if (import.meta.env.MODE === 'development') {
      return false;
    } else {
      const mode = ref(import.meta.env.VITE_BUILD_MODE || 'spa');
      if (mode.value === 'spa') {
        return false;
      } else {
        return true;
      }
    }
  });

  // 查询模版数据
  const templateData = ref<any>(null); // 模板数据
  const templateCategoryList = ref<any>(null); // 模板筛选列表
  const getTemplateData = async () => {
    const data = await getTemplateByIdAsync(route.params.id);
    if (data.status === 200) {
      templateData.value = data.data;
      templateCategoryList.value = {
        templateStyle: templateData.value.template_style, // 风格
        templateUse: templateData.value.template_use, // 用途
        templateIndustry: templateData.value.template_industry // 行业
      };
      HJNewJsonStore.value = data.data.template_json;
      HJNewJsonStore.value.props.title = data.data.template_title;
    }
  };
  getTemplateData();

  // 当前模板在静态数据中的信息（用于 canonical / 相关模板）
  const staticTemplate = computed(
    () => (templatesStatic as any[]).find((item) => String(item.id) === String(route.params.id)) || null
  );

  // 匹配岗位范文 / 模板专题
  const matchedRole = computed(() => {
    const post = templateData.value?.template_post;
    if (!post) return null;
    const roles = (seoIndex as any).roles || [];
    return (
      roles.find((role: any) => role.title.includes(post) || post.includes(role.title)) || null
    );
  });

  // 模板常见问题（页面可见内容与 FAQPage 结构化数据共用）
  const templateFaqs = computed(() => {
    const data = templateData.value;
    if (!data) return [];
    const style = data.template_style || '';
    const industry = data.template_industry || '';
    const post = data.template_post || '';
    return [
      {
        q: `${data.template_title}可以免费使用吗？`,
        a: '可以。在猫步简历选择该模板后可直接在线编辑内容并导出 PDF；部分高级模板或 AI 功能可能需要会员权限，具体以页面提示为准。'
      },
      {
        q: '这个简历模板适合哪些岗位？',
        a: `该模板${style ? `风格为${style}，` : ''}${industry ? `适合${industry}行业` : '适合多种行业'}${post ? `，尤其适用于${post}岗位` : ''}，也可以根据个人求职方向调整模块内容。`
      },
      {
        q: '使用模板后可以修改内容和样式吗？',
        a: '可以。模板中的所有文字、模块顺序、颜色、字体、间距等均可在在线编辑器中自由调整，也支持插入图片证书、AI 润色和 AI 简历诊断。'
      }
    ];
  });

  // 相关模板推荐（优先同岗位、同行业、同风格、同用途）
  const relatedTemplates = computed(() => {
    const currentId = String(route.params.id || '');
    const current = templateData.value || staticTemplate.value || {};
    const all = templatesStatic as any[];
    const scored = all
      .filter((item) => String(item.id) !== currentId)
      .map((item) => {
        let score = 0;
        if (current.post && item.post && (item.post === current.post || item.post.includes(current.post) || current.post.includes(item.post))) score += 50;
        if (current.style && item.style === current.style) score += 20;
        if (current.industry && item.industry === current.industry) score += 25;
        if (current.use && item.use === current.use) score += 15;
        return { item, score };
      })
      .sort((a, b) => b.score - a.score || (b.item.views || 0) - (a.item.views || 0));
    return scored.slice(0, 6).map((entry) => entry.item);
  });

  const getTemplateHref = (item: any) => {
    if (isPrerender.value) {
      return item.page ? `/template/${item.page}` : `/template/${item.id}.html`;
    }
    return `/resumedetail/${item.id}`;
  };

  // SEO 信息（SPA / 开发环境；静态模板页由构建脚本注入）
  useSeoHead(() => {
    const data = templateData.value;
    const staticInfo = staticTemplate.value;
    const pageTitle = data
      ? `${data.template_title} - 免费简历模板在线制作与下载 | 猫步简历`
      : '简历模板详情 | 猫步简历';
    const style = data?.template_style || '';
    const industry = data?.template_industry || '';
    const post = data?.template_post || '';
    const description = data
      ? `${data.template_title} - 猫步简历提供的${style || '专业'}简历模板${industry ? `，适合${industry}行业` : ''}${post ? `，适用于${post}岗位` : ''}，支持在线编辑、AI润色与高清 PDF 导出。`
      : '猫步简历在线简历模板详情页。';
    const canonical = staticInfo
      ? absoluteUrl(`/template/${staticInfo.page}`)
      : absoluteUrl(`/template/${route.params.id}.html`);
    const faq = templateFaqs.value;
    return {
      title: pageTitle,
      description,
      keywords: data
        ? `${data.template_title},${style}简历模板,${industry}简历模板,${post}简历模板,简历模板,在线简历制作,猫步简历`
        : '简历模板,猫步简历',
      path: `/resumedetail/${route.params.id}`,
      canonical,
      image: data?.template_cover || undefined,
      jsonLd: buildGraphJsonLd([
        {
          '@type': 'ItemPage',
          name: pageTitle,
          description,
          url: canonical,
          primaryImageOfPage: data?.template_cover
            ? { '@type': 'ImageObject', url: data.template_cover }
            : undefined,
          isPartOf: { '@type': 'WebSite', name: '猫步简历', url: absoluteUrl('/') }
        },
        buildBreadcrumbJsonLd([
          { name: '首页', href: '/' },
          { name: '简历模板', href: '/resume' },
          { name: data?.template_title || '简历模板详情', href: canonical }
        ]),
        ...(faq.length ? [buildFaqJsonLd(faq)] : [])
      ])
    };
  });

  // 点击标签
  const router = useRouter();
  const handleClickTag = (key: string, value: any) => {
    let query: any = {};
    query[value] = key;
    router.push({
      path: '/resume',
      query
    });
  };

  // 点击使用该模版
  const handleToUse = () => {
    openGlobalLoading(); // 等待动画层
    resetResumeJson(); // 重置json数据
    selectedModuleId.value = ''; // 重置选中模块
    router.push({
      path: `/designResume/${templateData.value._id}`
    });
  };

  // 跳转至模版商城
  const toWordTemplate = () => {
    router.push({
      path: '/word'
    });
  };

  // AI智能生成简历
  const toAiGenerateResume = () => {
    router.push({
      path: '/generateAiResume',
      query: {
        templateId: templateData.value._id
      }
    });
  };
</script>

<style lang="scss" scoped>
  .resume-content-box {
    width: 1240px;
    margin: 0 auto;
    padding: 50px 0;
    display: flex;
    justify-content: space-between;
    .left-resume-preview {
      width: 820px;
      background-color: #fff;
      height: 1160px;
      flex-shrink: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .right-box {
      width: 360px;
      min-height: 400px;
      background-color: #fff;
      padding: 15px 20px;
      box-sizing: border-box;
      position: relative;
      flex-shrink: 0;
      .right-box-tox {
        border-bottom: 1px solid #e4e4e4;
        padding-bottom: 30px;
        .right-title {
          height: 50px;
          display: flex;
          align-items: flex-end;
          padding-bottom: 15px;
          border-bottom: 1px solid #e4e4e4;
          h1 {
            font-size: 18px;
          }
          .right-tag-img {
            width: 75px;
            height: auto;
            position: absolute;
            right: -5px;
            top: -5px;
          }
          .tag-tips {
            position: absolute;
            right: -6px;
            top: 14px;
            color: #fff;
            -webkit-transform: rotate(45deg);
            -ms-transform: rotate(45deg);
            transform: rotate(40deg);
            font-size: 11px;
            font-weight: 600;
          }
          &::after {
            content: ' ';
            position: absolute;
            width: 7px;
            height: 7px;
            background-color: #fff;
            top: 0;
            right: 65px;
          }
          &::before {
            content: ' ';
            position: absolute;
            width: 7px;
            height: 7px;
            background-color: #fff;
            top: 54px;
            right: 0;
            z-index: 1;
          }
        }
        .template-tags {
          display: flex;
          margin: 20px 0;
          flex-wrap: wrap;
          .el-tag {
            cursor: pointer;
            transition: all 0.3s;
            margin-right: 15px;
            &:hover {
              opacity: 0.7;
            }
          }
        }
        .use-views {
          font-size: 14px;
          color: #6d6d6d;
          margin: 15px 0;
          display: flex;
          align-items: center;
          span {
            color: #00c091;
            font-weight: bold;
          }
        }
        .use-template-box {
          display: flex;
          justify-content: space-between;
          .use-template-btn {
            height: 50px;
            width: 100%;
            font-size: 16px;
            letter-spacing: 2px;
            margin-top: 20px;
            display: flex;
            align-items: center;
            padding: 0;
          }
          .ai-generate-btn {
            background: linear-gradient(
              138deg,
              #3b2af9,
              #562cf7 22%,
              #dd34ee 89%,
              #f5e17d
            ) !important;
            color: #fff !important;
            width: 100% !important;
            letter-spacing: 2px !important;
            border: none !important;
            padding: 0 !important;
            transition: all 0.3s ease !important;
            border: none;
            &:hover {
              opacity: 0.8;
            }
          }
        }
        .template-tips {
          display: flex;
          flex-direction: column;
          color: #919191;
          font-size: 12px;
          margin-top: 30px;
          line-height: 24px;
          .tips {
            font-size: 14px;
            color: #545454;
          }
          .tips-content {
            span {
              color: #ffffff;
              border: 1px solid #00c091;
              border-radius: 29px;
              padding: 2px 6px;
              background: #00c091;
              transition: all 0.3s;
              cursor: pointer;
              margin: 0 5px;
              &:hover {
                opacity: 0.8;
              }
            }
          }
        }
        .template-faq {
          margin-top: 18px;
          padding-top: 14px;
          border-top: 1px dashed #e4e4e4;

          .template-faq-title {
            margin: 0 0 6px;
            font-size: 13px;
            font-weight: 700;
            color: #374151;
          }

          details {
            border-bottom: 1px solid #f1f5f9;

            &:last-child {
              border-bottom: none;
            }

            summary {
              cursor: pointer;
              list-style: none;
              padding: 7px 0;
              font-size: 12px;
              font-weight: 600;
              color: #4b5563;
              line-height: 1.5;

              &::-webkit-details-marker {
                display: none;
              }

              &::before {
                content: 'Q ';
                color: #00c091;
                font-weight: 700;
              }
            }

            p {
              margin: 0 0 8px;
              padding-left: 16px;
              font-size: 12px;
              line-height: 1.7;
              color: #6b7280;
            }
          }
        }
        .template-seo-links {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 18px;
          padding-top: 16px;
          border-top: 1px dashed #e4e4e4;

          .seo-link-btn {
            display: block;
            padding: 9px 12px;
            border-radius: 8px;
            border: 1px solid #a7f3d0;
            background: #f0fdf4;
            color: #047857;
            font-size: 13px;
            font-weight: 600;
            line-height: 1.5;
            text-align: center;
            text-decoration: none;
            transition: all 0.2s ease;

            &:hover {
              background: #dcfce7;
              opacity: 1;
            }

            &.ai-diagnose-link {
              border-color: transparent;
              background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
              color: #fff;
            }
          }
        }
      }
      .right-box-bottom {
        padding: 20px 0;
        .right-bottom-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
          .title {
            color: #636363;
          }
          .more {
            cursor: pointer;
            color: #00c091;
            display: flex;
            align-items: center;
            letter-spacing: 1px;
            text-decoration: none;
            transition: all 0.3s;
            &:hover {
              opacity: 0.8;
            }
          }
        }
        .template-list-box {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          padding: 15px 0 0;
          .template-card {
            display: flex;
            flex-direction: column;
            width: 48%;
            cursor: pointer;
            margin-bottom: 15px;
            transition: all 0.3s;
            border-radius: 6px;
            overflow: hidden;
            border: 1px solid #eee;
            background: #fff;
            text-decoration: none;
            color: inherit;
            &:hover {
              opacity: 0.95;
              box-shadow: rgba(0, 0, 0, 0.16) 0px 10px 36px 0px, rgba(0, 0, 0, 0.06) 0px 0px 0px 1px;
            }
            .cover {
              width: 100%;
              aspect-ratio: 3 / 4;
              background: #f5f5f5;
              overflow: hidden;
              img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                display: block;
              }
            }
            .tpl-title {
              padding: 6px 8px;
              font-size: 12px;
              line-height: 1.4;
              color: #4b5563;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
              min-height: 34px;
              box-sizing: border-box;
            }
          }
        }
      }
    }

    @media screen and (max-width: 1024px) {
      width: 100%;
      max-width: 1240px;
      padding: 24px 16px 36px;
      box-sizing: border-box;
      flex-direction: column;
      align-items: center;
      gap: 20px;

      .left-resume-preview {
        zoom: 0.82;
        flex-shrink: 0;
      }

      .right-box {
        width: 100%;
        max-width: 820px;
        min-height: 0;
        padding: 16px;
        flex-shrink: 0;
        .right-box-tox {
          padding-bottom: 20px;
          .right-title {
            height: auto;
            min-height: 44px;
            padding-bottom: 12px;
            padding-right: 70px;
            h1 {
              font-size: 17px;
              line-height: 1.4;
            }
            .right-tag-img {
              width: 62px;
              right: -4px;
              top: -6px;
            }
            .tag-tips {
              right: -2px;
              top: 10px;
              font-size: 9px;
            }
            &::after {
              right: 54px;
            }
            &::before {
              top: 48px;
            }
          }
          .template-tags {
            margin: 14px 0;
            gap: 8px 0;
            .el-tag {
              margin-right: 8px;
            }
          }
          .use-template-box {
            gap: 10px;
            .use-template-btn {
              height: 46px;
              margin-top: 12px;
              font-size: 15px;
              letter-spacing: 1px;

              & + .use-template-btn {
                margin-left: 0;
              }
            }
          }
          .template-tips {
            margin-top: 18px;
            line-height: 1.8;
          }
        }
        .right-box-bottom {
          padding: 12px 0 4px;
          .template-list-box {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
            padding: 15px 0 0;

            .template-card {
              width: 100%;
              height: auto;
              margin-bottom: 0;

              .cover {
                img {
                  display: block;
                  object-fit: cover;
                }
              }
            }
          }
        }
      }
    }

    @media screen and (max-width: 768px) {
      padding: 14px 12px 28px;
      gap: 14px;
      .left-resume-preview {
        zoom: 0.8;
      }
      .right-box {
        padding: 12px;
        .right-box-tox {
          .right-title {
            padding-right: 58px;
            .right-tag-img {
              width: 54px;
              right: -4px;
              top: -6px;
            }
            .tag-tips {
              right: -2px;
              top: 8px;
              font-size: 8px;
            }
            &::after {
              right: 46px;
            }
            &::before {
              top: 44px;
            }
          }
          .use-views {
            margin: 10px 0;
            font-size: 13px;
          }
          .use-template-box {
            flex-direction: column;
            gap: 0;
            .use-template-btn {
              height: 44px;
              margin-top: 10px;
              font-size: 15px;
            }
          }
          .template-tips {
            margin-top: 14px;
            line-height: 1.7;
            .tips-content span {
              display: inline-block;
              margin: 2px 4px;
            }
          }
          .template-seo-links {
            margin-top: 14px;
            padding-top: 14px;
          }
        }
        .right-box-bottom {
          .template-list-box {
            .template-card {
              width: 100%;
              height: auto;
              margin-bottom: 0;
            }
          }
        }
      }
    }

    @media screen and (max-width: 680px) {
      .left-resume-preview {
        zoom: 0.68;
      }
    }

    @media screen and (max-width: 600px) {
      .right-box .right-box-bottom .template-list-box {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
    }
    @media screen and (max-width: 560px) {
      .left-resume-preview {
        zoom: 0.55;
      }
    }
    @media screen and (max-width: 460px) {
      .left-resume-preview {
        zoom: 0.46;
      }
    }
    @media screen and (max-width: 420px) {
      .left-resume-preview {
        zoom: 0.42;
      }
    }
    @media screen and (max-width: 360px) {
      .left-resume-preview {
        zoom: 0.39;
      }
    }
    @media screen and (max-width: 340px) {
      .left-resume-preview {
        zoom: 0.34;
      }
    }
  }
</style>
