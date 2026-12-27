<template>
  <div class="seo-page" data-seo-page="ready" :data-seo-path="route.path" data-seo-ready="true">
    <div class="seo-container">
      <seo-breadcrumb :items="breadcrumb" />

      <section class="seo-hero">
        <span class="eyebrow">岗位简历范文库</span>
        <h1>简历范文大全：76 个热门岗位范文与写作指南</h1>
        <p class="seo-lead">
          覆盖互联网、金融、财会、设计、教育、医疗等 31 个行业的热门岗位，提供应届生到 10
          年以上经验的多档简历范文。每篇范文均包含工作经历、项目经验、技能列表与优化建议，可直接参考修改并在线套用模板制作简历。
        </p>
        <div class="seo-stats">
          <span><strong>76</strong>个岗位范文</span>
          <span><strong>31</strong>个行业</span>
          <span><strong>5</strong>档工作经验</span>
          <span><strong>112</strong>套在线简历模板</span>
        </div>
        <div class="seo-actions">
          <a class="seo-btn seo-btn-primary" href="/resume/">选择模板制作简历</a>
          <a class="seo-btn seo-btn-ai" href="/aiDiagnosticCV">免费 AI 诊断简历</a>
          <a class="seo-btn" href="/resume-templates/">按行业查看简历模板</a>
        </div>
      </section>

      <section class="seo-card industry-nav">
        <h2 class="seo-section-title">按行业快速查找</h2>
        <div class="industry-chips">
          <a
            v-for="industry in industries"
            :key="industry.id"
            class="industry-chip"
            :href="`#industry-${industry.id}`"
          >
            {{ industry.name }}
          </a>
        </div>
      </section>

      <div class="industry-groups">
        <section
          v-for="industry in industryGroups"
          :id="`industry-${industry.id}`"
          :key="industry.id"
          class="seo-card industry-group"
        >
          <div class="group-head">
            <h2 class="seo-section-title">{{ industry.name }}简历范文</h2>
            <a class="group-more" :href="getIndustryTemplatePath(industry.id)">
              查看{{ industry.name }}简历模板 →
            </a>
          </div>
          <div class="role-grid">
            <article v-for="role in industry.roles" :key="role.id" class="role-card">
              <h3 class="role-title">
                <a :href="getRoleExamplePath(role.id)">{{ role.title }}简历范文</a>
              </h3>
              <p class="role-abstract">{{ role.abstract }}</p>
              <div class="role-levels">
                <a
                  v-for="level in levels"
                  :key="level.slug"
                  :href="getRoleExamplePath(role.id, level.slug)"
                  class="level-link"
                >
                  {{ level.label }}
                </a>
              </div>
              <a class="role-tpl-link" :href="getRoleTemplatePath(role)">
                查看{{ role.title }}简历模板 →
              </a>
            </article>
          </div>
        </section>
      </div>
    </div>
  </div>
  <footer-com />
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import SeoBreadcrumb from './components/SeoBreadcrumb.vue';
  import {
    SEO_INDEX,
    getIndustryTemplatePath,
    getRoleExamplePath,
    getRoleTemplatePath
  } from './seoData';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildGraphJsonLd,
    useSeoHead
  } from '@/utils/seo';

  const route = useRoute();
  const levels = SEO_INDEX.levels;
  const industries = SEO_INDEX.industries;

  const industryGroups = computed(() =>
    industries.map((industry) => ({
      ...industry,
      roles: SEO_INDEX.roles.filter((role) => role.industryId === industry.id)
    }))
  );

  const breadcrumb = [
    { name: '首页', href: '/' },
    { name: '简历范文', href: '/resume-examples/' }
  ];

  const pageTitle = '简历范文大全 - 76个热门岗位简历范文与写作指南 | 猫步简历';
  const pageDescription =
    '精选 76 个热门岗位简历范文，覆盖互联网、金融、会计、设计、教育、医疗等 31 个行业及应届生到 10 年经验各阶段，提供可直接参考的简历内容、技能关键词与写作建议，并支持在线套用模板制作简历。';

  useSeoHead(() => ({
    title: pageTitle,
    description: pageDescription,
    keywords:
      '简历范文,个人简历范文,岗位简历范文,应届生简历范文,前端工程师简历范文,会计简历范文,产品经理简历范文,简历模板,猫步简历',
    path: '/resume-examples/',
    jsonLd: buildGraphJsonLd([
      {
        '@type': 'CollectionPage',
        name: pageTitle,
        description: pageDescription,
        url: absoluteUrl('/resume-examples/'),
        isPartOf: { '@type': 'WebSite', name: '猫步简历', url: absoluteUrl('/') }
      },
      buildBreadcrumbJsonLd(breadcrumb),
      {
        '@type': 'ItemList',
        name: '岗位简历范文列表',
        numberOfItems: SEO_INDEX.roles.length,
        itemListElement: SEO_INDEX.roles.map((role, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: `${role.title}简历范文`,
          url: absoluteUrl(getRoleExamplePath(role.id))
        }))
      }
    ])
  }));
</script>

<style lang="scss" scoped>
  @use './shared.scss';

  .industry-nav {
    margin-bottom: 22px;
  }

  .industry-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .industry-chip {
      padding: 6px 12px;
      border-radius: 999px;
      background: #f3f4f6;
      color: #374151;
      font-size: 13px;
      text-decoration: none;
      transition: all 0.15s ease;

      &:hover {
        background: #ecfdf5;
        color: #047857;
      }
    }
  }

  .industry-groups {
    display: flex;
    flex-direction: column;
    gap: 22px;
  }

  .group-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 14px;

    .seo-section-title {
      margin: 0;
    }

    .group-more {
      color: #059669;
      font-size: 13px;
      text-decoration: none;
      white-space: nowrap;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  .role-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .role-card {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 16px;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
    background: #fafafa;
    transition:
      border-color 0.15s ease,
      background 0.15s ease;

    &:hover {
      border-color: #a7f3d0;
      background: #f0fdf4;
    }

    .role-title {
      margin: 0 0 8px;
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

    .role-abstract {
      margin: 0 0 12px;
      color: #6b7280;
      font-size: 13px;
      line-height: 1.65;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .role-levels {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 10px;

      .level-link {
        padding: 2px 8px;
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
      }
    }

    .role-tpl-link {
      margin-top: auto;
      color: #059669;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  @media screen and (max-width: 1024px) {
    .role-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 768px) {
    .role-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    .industry-chips .industry-chip {
      padding: 5px 10px;
      font-size: 12px;
    }

    .role-card {
      padding: 14px 12px;
    }
  }
</style>
