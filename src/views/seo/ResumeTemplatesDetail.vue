<template>
  <div class="seo-page" data-seo-page="ready" :data-seo-path="route.path" data-seo-ready="true">
    <div class="seo-container">
      <template v-if="valid && industry">
        <seo-breadcrumb :items="breadcrumb" />

        <section class="seo-hero">
          <span class="eyebrow">{{ role ? `${industry.name} · ${role.title}` : `${industry.name}行业专题` }}</span>
          <h1 v-if="role">{{ role.title }}简历模板推荐（{{ industry.name }}）</h1>
          <h1 v-else>{{ industry.name }}行业简历模板</h1>
          <p class="seo-lead">
            <template v-if="role">
              {{ role.abstract }} 本页汇总适合{{ role.title }}岗位的简历模板，覆盖
              {{ industry.name }}行业常见招聘场景，支持在线编辑、调整样式并导出高清 PDF。
            </template>
            <template v-else>
              汇总{{ industry.name }}行业热门岗位的简历模板与范文，涵盖
              {{ industryRoles.length }} 个岗位方向。你可以按目标岗位选择模板，参考范文完善经历描述，并在线导出 PDF。
            </template>
          </p>
          <div v-if="role" class="seo-stats">
            <span v-for="skill in role.skills.slice(0, 5)" :key="skill" class="seo-chip">
              {{ skill }}
            </span>
          </div>
          <div class="seo-actions">
            <a class="seo-btn seo-btn-primary" href="/resume/">选择模板制作简历</a>
            <a
              v-if="role"
              class="seo-btn"
              :href="getRoleExamplePath(role.id)"
            >
              查看{{ role.title }}简历范文
            </a>
            <a class="seo-btn seo-btn-ai" href="/aiDiagnosticCV">免费 AI 诊断简历</a>
          </div>
        </section>

        <div class="seo-layout">
          <main class="seo-main">
            <section class="seo-card">
              <h2 class="seo-section-title">
                {{ role ? `${role.title}简历模板推荐` : `${industry.name}行业简历模板推荐` }}
              </h2>
              <seo-template-grid :templates="templates" :columns="3" />
              <p class="template-note">
                点击模板可查看预览并直接在线使用；模板支持修改文字、颜色、模块顺序与排版。
              </p>
            </section>

            <!-- 岗位页：不同经验范文 -->
            <section v-if="role" class="seo-card">
              <h2 class="seo-section-title">{{ role.title }}简历范文（按经验选择）</h2>
              <div class="level-cards">
                <a
                  v-for="level in levels"
                  :key="level.slug"
                  class="level-card"
                  :href="getRoleExamplePath(role.id, level.slug)"
                >
                  <strong>{{ level.label }}经验</strong>
                  <span>{{ role.title }}简历范文 →</span>
                </a>
              </div>
            </section>

            <!-- 职位页：写作建议 -->
            <section v-if="role" class="seo-card">
              <h2 class="seo-section-title">{{ role.title }}简历写作建议</h2>
              <div class="tips-list">
                <div class="tip-row">
                  <span class="tip-num">1</span>
                  <p>
                    简历开头明确目标岗位「{{ role.title }}」，并在个人优势中突出
                    {{ role.skills.slice(0, 3).join('、') }} 等核心能力。
                  </p>
                </div>
                <div class="tip-row">
                  <span class="tip-num">2</span>
                  <p>
                    工作与项目经历使用「动作 + 方法 + 结果」结构，尽量用量化数据说明成果，例如效率提升、成本降低、用户增长等。
                  </p>
                </div>
                <div class="tip-row">
                  <span class="tip-num">3</span>
                  <p>
                    根据目标公司的岗位 JD 调整经历与技能排序，把最相关的项目放在前面；应届生简历建议控制在 1 页。
                  </p>
                </div>
              </div>
              <div class="tips-actions">
                <a class="seo-btn" :href="getRoleExamplePath(role.id)">
                  参考{{ role.title }}简历范文
                </a>
              </div>
            </section>

            <!-- 行业页：岗位列表 -->
            <section v-if="!role" class="seo-card">
              <h2 class="seo-section-title">{{ industry.name }}热门岗位简历模板与范文</h2>
              <div class="role-cards">
                <article v-for="item in industryRoles" :key="item.id" class="role-card">
                  <h3>
                    <a :href="getRoleTemplatePath(item)">{{ item.title }}简历模板</a>
                  </h3>
                  <p>{{ item.abstract }}</p>
                  <div class="role-links">
                    <a :href="getRoleTemplatePath(item)">岗位模板 →</a>
                    <a :href="getRoleExamplePath(item.id)">简历范文 →</a>
                  </div>
                </article>
              </div>
            </section>

            <seo-faq :items="faqItems" />

            <!-- 相关岗位 / 其他行业 -->
            <section v-if="role" class="seo-card">
              <h2 class="seo-section-title">{{ industry.name }}其他岗位</h2>
              <div class="link-tags">
                <a
                  v-for="item in relatedRoles"
                  :key="item.id"
                  :href="getRoleTemplatePath(item)"
                >
                  {{ item.title }}简历模板
                </a>
              </div>
            </section>

            <section v-else class="seo-card">
              <h2 class="seo-section-title">其他行业简历模板</h2>
              <div class="link-tags">
                <a
                  v-for="item in otherIndustries"
                  :key="item.id"
                  :href="getIndustryTemplatePath(item.id)"
                >
                  {{ item.name }}简历模板
                </a>
              </div>
            </section>
          </main>

          <aside class="seo-aside">
            <section class="seo-card aside-cta">
              <h3 class="seo-side-title">不确定怎么写简历？</h3>
              <p>
                上传或粘贴简历，使用猫步简历 AI 智能诊断，获取综合评分、岗位匹配度与逐条优化建议。
              </p>
              <a class="seo-btn seo-btn-ai" href="/aiDiagnosticCV">免费 AI 诊断简历</a>
              <a class="seo-btn" href="/resume/">在线制作简历</a>
            </section>

            <section v-if="role" class="seo-card">
              <h3 class="seo-side-title">{{ industry.name }}行业其他岗位</h3>
              <ul class="seo-link-list">
                <li v-for="item in relatedRoles" :key="item.id">
                  <a :href="getRoleTemplatePath(item)">
                    <span>{{ item.title }}</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
                <li>
                  <a :href="getIndustryTemplatePath(industry.id)">
                    <span>{{ industry.name }}模板专题</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
              </ul>
            </section>

            <section v-else class="seo-card">
              <h3 class="seo-side-title">热门岗位模板</h3>
              <ul class="seo-link-list">
                <li v-for="item in industryRoles.slice(0, 8)" :key="item.id">
                  <a :href="getRoleTemplatePath(item)">
                    <span>{{ item.title }}简历模板</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
              </ul>
            </section>

            <section class="seo-card">
              <h3 class="seo-side-title">简历范文入口</h3>
              <ul class="seo-link-list">
                <li>
                  <a href="/resume-examples/">
                    <span>全部岗位简历范文</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
                <li>
                  <a href="/resume-templates/">
                    <span>全部行业模板专题</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
                <li>
                  <a href="/generateAiResume">
                    <span>AI 智能生成简历</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </template>

      <template v-else>
        <section class="seo-card not-found-card">
          <h1>未找到对应的简历模板专题</h1>
          <p>你可以返回模板专题首页，按行业或岗位重新选择简历模板。</p>
          <div class="seo-actions">
            <a class="seo-btn seo-btn-primary" href="/resume-templates/">浏览全部模板专题</a>
            <a class="seo-btn" href="/resume/">查看全部简历模板</a>
          </div>
        </section>
      </template>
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
    getIndustry,
    getIndustryRoles,
    getIndustryTemplatePath,
    getIndustryTemplates,
    getRole,
    getRoleExamplePath,
    getRoleTemplatePath,
    getRoleTemplates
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
  const levels = SEO_INDEX.levels;

  const industryId = computed(() => String(route.params.industry || ''));
  const roleId = computed(() => String(route.params.role || ''));
  const industry = computed(() => getIndustry(industryId.value) || null);
  const role = computed(() => (roleId.value ? getRole(roleId.value) || null : null));

  const valid = computed(() => {
    if (!industry.value) return false;
    if (!roleId.value) return true;
    return !!role.value && role.value.industryId === industry.value.id;
  });

  const industryRoles = computed(() =>
    industry.value ? getIndustryRoles(industry.value.id) : []
  );
  const relatedRoles = computed(() =>
    role.value ? industryRoles.value.filter((item) => item.id !== role.value?.id) : []
  );
  const templates = computed(() => {
    if (!valid.value) return [];
    if (role.value) return getRoleTemplates(role.value.id);
    return getIndustryTemplates(industryId.value);
  });
  const otherIndustries = computed(() =>
    SEO_INDEX.industries.filter((item) => item.id !== industryId.value)
  );

  const canonicalPath = computed(() => {
    if (!valid.value) return route.path;
    if (role.value) return getRoleTemplatePath(role.value);
    return getIndustryTemplatePath(industryId.value);
  });

  const breadcrumb = computed(() => {
    const items: { name: string; href?: string }[] = [
      { name: '首页', href: '/' },
      { name: '简历模板', href: '/resume-templates/' }
    ];
    if (industry.value) {
      items.push({
        name: `${industry.value.name}简历模板`,
        href: getIndustryTemplatePath(industry.value.id)
      });
    }
    if (role.value) {
      items.push({ name: `${role.value.title}简历模板`, href: canonicalPath.value });
    }
    return items;
  });

  const faqItems = computed<SeoFaqItem[]>(() => {
    if (!valid.value || !industry.value) return [];
    if (role.value) {
      const r = role.value;
      return [
        {
          q: `${r.title}简历模板怎么选？`,
          a: `建议选择结构清晰、重点突出的模板，并在简历顶部明确写出目标岗位「${r.title}」。同时预留足够空间展示${r.skills
            .slice(0, 3)
            .join('、')}等核心能力与项目成果，避免装饰过度影响阅读。`
        },
        {
          q: `${r.title}简历需要写几页？`,
          a: '应届生或 1-3 年经验建议控制在 1 页，3-10 年经验可以写 1-2 页；优先保留与目标岗位最相关的项目经历和量化成果，删除重复或过时的内容。'
        },
        {
          q: `${r.title}简历模板支持导出 PDF 吗？`,
          a: '支持。在猫步简历选择模板后可以在线编辑内容、调整颜色与模块顺序，完成后直接导出高清 PDF，也可以导出 JSON 或 Markdown 数据备份。'
        },
        {
          q: `在哪里查看${r.title}简历范文？`,
          a: `可以查看猫步简历的${r.title}简历范文页面，里面提供应届生到 10 年经验多个版本的完整范文，包含工作经历、项目经验、专业技能与写作建议。`
        }
      ];
    }
    const name = industry.value.name;
    return [
      {
        q: `${name}行业简历模板有哪些选择？`,
        a: `本专题汇总了${name}行业 ${industryRoles.value.length} 个热门岗位的简历模板推荐，涵盖不同风格与用途，可根据目标岗位直接选择使用。`
      },
      {
        q: `${name}行业简历怎么写更专业？`,
        a: `建议围绕目标岗位 JD 突出核心技能与量化成果，工作经历按时间倒序排列，项目描述使用「动作 + 方法 + 结果」结构，并控制篇幅在 1-2 页内。`
      },
      {
        q: `${name}行业简历模板可以免费在线制作吗？`,
        a: '可以。在猫步简历选择模板后即可在线编辑内容，支持 AI 润色、AI 诊断和导出 PDF；部分高级模板或 AI 功能可能需要会员权限，具体以页面提示为准。'
      },
      {
        q: `${name}行业有哪些岗位简历范文可以参考？`,
        a: `猫步简历提供${name}行业各岗位的简历范文，包含个人优势、工作经历、项目经验和技能列表示例，可以先参考范文组织内容，再套用模板制作简历。`
      }
    ];
  });

  const pageTitle = computed(() => {
    if (!valid.value || !industry.value) return '简历模板专题未找到 | 猫步简历';
    if (role.value) {
      return `${role.value.title}简历模板 - ${industry.value.name}岗位模板推荐 | 猫步简历`;
    }
    return `${industry.value.name}行业简历模板 - 岗位模板与范文专题 | 猫步简历`;
  });

  const pageDescription = computed(() => {
    if (!valid.value || !industry.value) return '未找到对应的简历模板专题。';
    if (role.value) {
      return `${role.value.title}简历模板推荐：精选适合${industry.value.name}行业${role.value.title}岗位的在线简历模板，支持查看模板预览、在线编辑并导出 PDF。${role.value.abstract}`;
    }
    return `${industry.value.name}行业简历模板专题：汇总 ${industryRoles.value.length} 个热门岗位的简历模板与简历范文，支持在线编辑与高清 PDF 导出。`;
  });

  useSeoHead(() => {
    const currentValid = valid.value;
    const currentIndustry = industry.value;
    const currentRole = role.value;
    const canonical = absoluteUrl(canonicalPath.value);
    const faq = faqItems.value;
    return {
      title: pageTitle.value,
      description: pageDescription.value,
      keywords: currentRole
        ? `${currentRole.title}简历模板,${currentRole.title}简历,${currentIndustry?.name}简历模板,${currentRole.skills
            .slice(0, 4)
            .join(',')},简历模板,猫步简历`
        : currentIndustry
          ? `${currentIndustry.name}简历模板,${currentIndustry.name}行业简历,简历模板,在线简历制作,猫步简历`
          : '简历模板,猫步简历',
      path: canonicalPath.value,
      canonical,
      noindex: !currentValid,
      jsonLd: currentValid
        ? buildGraphJsonLd([
            {
              '@type': 'CollectionPage',
              name: pageTitle.value,
              description: pageDescription.value,
              url: canonical,
              isPartOf: { '@type': 'WebSite', name: '猫步简历', url: absoluteUrl('/') }
            },
            buildBreadcrumbJsonLd(breadcrumb.value),
            ...(faq.length ? [buildFaqJsonLd(faq)] : []),
            {
              '@type': 'ItemList',
              name:
                currentRole?.title
                  ? `${currentRole.title}简历模板推荐`
                  : `${currentIndustry?.name}行业简历模板推荐`,
              itemListElement: templates.value.map((tpl, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: tpl.title,
                url: absoluteUrl(tpl.href)
              }))
            }
          ])
        : null
    };
  });
</script>

<style lang="scss" scoped>
  @use './shared.scss';

  .template-note {
    margin: 14px 0 0;
    color: #9ca3af;
    font-size: 12px;
    line-height: 1.7;
  }

  .level-cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .level-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid #e5e7eb;
    background: #fafafa;
    text-decoration: none;
    color: #374151;
    font-size: 13px;
    transition: all 0.15s ease;

    strong {
      color: #111827;
      font-size: 14px;
    }

    span {
      color: #059669;
      white-space: nowrap;
    }

    &:hover {
      border-color: #a7f3d0;
      background: #f0fdf4;
    }
  }

  .tips-list {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .tip-row {
      display: flex;
      gap: 10px;
      align-items: flex-start;

      .tip-num {
        flex-shrink: 0;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #ecfdf5;
        color: #047857;
        font-size: 12px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      p {
        margin: 1px 0 0;
        color: #4b5563;
        font-size: 14px;
        line-height: 1.75;
      }
    }
  }

  .tips-actions {
    margin-top: 16px;
  }

  .role-cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .role-card {
    padding: 14px;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
    background: #fafafa;

    h3 {
      margin: 0 0 6px;
      font-size: 15px;

      a {
        color: #111827;
        text-decoration: none;

        &:hover {
          color: #059669;
        }
      }
    }

    p {
      margin: 0 0 10px;
      color: #6b7280;
      font-size: 13px;
      line-height: 1.65;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .role-links {
      display: flex;
      gap: 12px;

      a {
        color: #059669;
        font-size: 12px;
        font-weight: 600;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .link-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    a {
      padding: 6px 12px;
      border-radius: 8px;
      background: #f3f4f6;
      color: #374151;
      font-size: 13px;
      text-decoration: none;

      &:hover {
        background: #ecfdf5;
        color: #047857;
      }
    }
  }

  .aside-cta {
    p {
      margin: 0 0 14px;
      color: #6b7280;
      font-size: 13px;
      line-height: 1.75;
    }

    .seo-btn {
      width: 100%;
      margin-bottom: 8px;
    }
  }

  .not-found-card {
    text-align: center;
    padding: 48px 24px;

    h1 {
      margin: 0 0 10px;
      font-size: 1.4rem;
    }

    p {
      margin: 0;
      color: #6b7280;
    }

    .seo-actions {
      justify-content: center;
    }
  }

  @media screen and (max-width: 768px) {
    .level-cards,
    .role-cards {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
