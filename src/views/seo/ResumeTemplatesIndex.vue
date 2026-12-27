<template>
  <div class="seo-page" data-seo-page="ready" :data-seo-path="route.path" data-seo-ready="true">
    <div class="seo-container">
      <seo-breadcrumb :items="breadcrumb" />

      <section class="seo-hero">
        <span class="eyebrow">简历模板专题</span>
        <h1>按行业与岗位选择简历模板</h1>
        <p class="seo-lead">
          按行业和岗位快速筛选适合自己的简历模板，覆盖互联网、金融、财会、设计、教育、医疗等 31
          个行业。每个专题页都提供对应岗位的模板推荐、简历范文与写作建议，支持在线编辑并导出高清 PDF。
        </p>
        <div class="seo-stats">
          <span><strong>112</strong>套在线模板</span>
          <span><strong>31</strong>个行业专题</span>
          <span><strong>76</strong>个岗位范文</span>
        </div>
        <div class="seo-actions">
          <a class="seo-btn seo-btn-primary" href="/resume/">浏览全部模板</a>
          <a class="seo-btn" href="/resume-examples/">查看岗位简历范文</a>
          <a class="seo-btn seo-btn-ai" href="/aiDiagnosticCV">免费 AI 诊断简历</a>
        </div>
      </section>

      <section class="seo-card industry-section">
        <h2 class="seo-section-title">行业简历模板专题</h2>
        <div class="industry-grid">
          <article v-for="industry in industryCards" :key="industry.id" class="industry-card">
            <div class="industry-head">
              <h3>
                <a :href="getIndustryTemplatePath(industry.id)">{{ industry.name }}简历模板</a>
              </h3>
              <span class="count">{{ industry.roles.length }} 个岗位</span>
            </div>
            <div class="industry-roles">
              <a
                v-for="role in industry.roles.slice(0, 4)"
                :key="role.id"
                :href="getRoleTemplatePath(role)"
              >
                {{ role.title }}
              </a>
              <a
                v-if="industry.roles.length > 4"
                class="more"
                :href="getIndustryTemplatePath(industry.id)"
              >
                更多 →
              </a>
            </div>
          </article>
        </div>
      </section>

      <section class="seo-card popular-section">
        <div class="section-head">
          <h2 class="seo-section-title">热门简历模板推荐</h2>
          <a href="/resume/">查看全部模板 →</a>
        </div>
        <seo-template-grid :templates="popularTemplates" :columns="3" />
      </section>

      <seo-faq :items="faqItems" />
    </div>
  </div>
  <footer-com />
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import SeoBreadcrumb from './components/SeoBreadcrumb.vue';
  import SeoFaq from './components/SeoFaq.vue';
  import SeoTemplateGrid from './components/SeoTemplateGrid.vue';
  import {
    SEO_INDEX,
    getIndustryRoles,
    getIndustryTemplatePath,
    getPopularTemplates,
    getRoleTemplatePath
  } from './seoData';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildFaqJsonLd,
    buildGraphJsonLd,
    useSeoHead,
    type SeoFaqItem
  } from '@/utils/seo';

  const route = useRoute();
  const breadcrumb = [
    { name: '首页', href: '/' },
    { name: '简历模板专题', href: '/resume-templates/' }
  ];

  const industryCards = computed(() =>
    SEO_INDEX.industries.map((industry) => ({
      ...industry,
      roles: getIndustryRoles(industry.id)
    }))
  );
  const popularTemplates = getPopularTemplates(6);

  const faqItems: SeoFaqItem[] = [
    {
      q: '如何选择适合自己的简历模板？',
      a: '优先根据目标岗位所在行业和岗位性质选择模板：技术、金融、财会等传统行业建议选择简洁清晰的单栏或双栏模板，设计、传媒、互联网运营等岗位可以选择更有设计感的模板；同时确保模板层次清晰、字体易读，方便 HR 快速定位关键信息。'
    },
    {
      q: '猫步简历的模板可以免费使用吗？',
      a: '猫步简历提供大量免费在线简历模板，选择模板后可以直接在线编辑内容、调整样式并导出 PDF；部分高级模板和 AI 功能可能属于会员权益，具体以页面提示为准。'
    },
    {
      q: '不知道选什么模板，可以先看简历范文吗？',
      a: '可以。每个岗位都有对应的简历范文页面，包含个人优势、工作经历、项目经验、技能列表等完整示例，你可以先参考范文组织内容，再回到模板专题选择版式。'
    },
    {
      q: '简历模板可以修改颜色和模块吗？',
      a: '可以。猫步简历的在线编辑器支持调整主题色、字体、间距、模块顺序和显示隐藏，也可以替换头像、插入图片证书等，制作出符合个人风格的简历。'
    }
  ];

  const pageTitle = '按行业与岗位选择简历模板 - 简历模板专题大全 | 猫步简历';
  const pageDescription =
    '猫步简历模板专题：按 31 个行业、76 个岗位汇总精选在线简历模板与岗位范文，覆盖互联网、金融、会计、设计、教育、医疗等热门行业，支持在线编辑与高清 PDF 导出。';

  useSeoHead(() => ({
    title: pageTitle,
    description: pageDescription,
    keywords:
      '简历模板,行业简历模板,岗位简历模板,免费简历模板,在线简历制作,前端简历模板,会计简历模板,产品经理简历模板,猫步简历',
    path: '/resume-templates/',
    jsonLd: buildGraphJsonLd([
      {
        '@type': 'CollectionPage',
        name: pageTitle,
        description: pageDescription,
        url: absoluteUrl('/resume-templates/'),
        isPartOf: { '@type': 'WebSite', name: '猫步简历', url: absoluteUrl('/') }
      },
      buildBreadcrumbJsonLd(breadcrumb),
      {
        '@type': 'ItemList',
        name: '行业简历模板专题',
        numberOfItems: industryCards.value.length,
        itemListElement: industryCards.value.map((industry, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: `${industry.name}简历模板`,
          url: absoluteUrl(getIndustryTemplatePath(industry.id))
        }))
      },
      buildFaqJsonLd(faqItems)
    ])
  }));
</script>

<style lang="scss" scoped>
  @use './shared.scss';

  .industry-section {
    margin-bottom: 22px;
  }

  .industry-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .industry-card {
    padding: 16px;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
    background: #fafafa;
    transition: all 0.15s ease;

    &:hover {
      border-color: #a7f3d0;
      background: #f0fdf4;
    }

    .industry-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;

      h3 {
        margin: 0;
        font-size: 15px;
        font-weight: 700;
        line-height: 1.5;

        a {
          color: #111827;
          text-decoration: none;

          &:hover {
            color: #059669;
          }
        }
      }

      .count {
        flex-shrink: 0;
        font-size: 12px;
        color: #6b7280;
      }
    }

    .industry-roles {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;

      a {
        padding: 3px 8px;
        border-radius: 6px;
        background: #fff;
        border: 1px solid #e5e7eb;
        color: #4b5563;
        font-size: 12px;
        line-height: 1.6;
        text-decoration: none;

        &:hover {
          border-color: #10b981;
          color: #047857;
        }

        &.more {
          border-style: dashed;
          color: #059669;
        }
      }
    }
  }

  .popular-section {
    margin-bottom: 22px;

    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 14px;

      .seo-section-title {
        margin: 0;
      }

      a {
        color: #059669;
        font-size: 13px;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  @media screen and (max-width: 1024px) {
    .industry-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 768px) {
    .industry-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    .industry-card {
      padding: 14px 12px;
    }
  }
</style>
