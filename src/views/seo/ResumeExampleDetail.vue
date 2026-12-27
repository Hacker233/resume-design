<template>
  <div
    class="seo-page resume-example-page"
    data-seo-page="ready"
    :data-seo-path="route.path"
    :data-seo-ready="role && roleData && !loading ? 'true' : 'false'"
  >
    <div class="seo-container">
      <template v-if="role && roleData && levelData">
        <seo-breadcrumb :items="breadcrumb" />

        <section class="seo-hero">
          <span class="eyebrow">{{ role.industryName }} · {{ levelData.label }}经验</span>
          <h1>{{ role.title }}简历范文（{{ levelData.label }}）</h1>
          <p class="seo-lead">
            {{ role.title }}简历怎么写？以下范文包含目标岗位、个人优势、工作经历、项目经验、专业技能与教育背景等完整内容，适用于{{
              role.industryName
            }}行业{{ levelData.label }}经验的求职者参考。你可以直接在线套用模板修改内容并导出 PDF。
          </p>
          <div class="seo-stats">
            <span v-for="skill in role.skills.slice(0, 4)" :key="skill" class="seo-chip">
              {{ skill }}
            </span>
          </div>
          <div class="seo-actions">
            <a class="seo-btn seo-btn-primary" href="/resume/">选择模板制作简历</a>
            <a class="seo-btn seo-btn-ai" href="/aiDiagnosticCV">免费 AI 诊断这份简历</a>
            <a class="seo-btn" :href="getRoleTemplatePath(role)">
              查看{{ role.title }}简历模板
            </a>
          </div>
        </section>

        <div class="seo-layout">
          <main class="seo-main">
            <!-- 范文示例 -->
            <article class="seo-card resume-sample">
              <div class="sample-head">
                <h2 class="seo-section-title">范文示例</h2>
                <span class="sample-note">示例内容，请替换为真实经历</span>
              </div>

              <div class="sample-person">
                <div class="person-main">
                  <h3>示例候选人</h3>
                  <p class="person-target">{{ role.title }} · {{ levelData.label }}经验</p>
                </div>
                <ul class="person-contact">
                  <li>电话：138-0000-0000</li>
                  <li>邮箱：example@maobucv.com</li>
                  <li v-if="content.address">城市：{{ content.address }}</li>
                  <li v-if="content.degree">学历：{{ content.degree }}</li>
                </ul>
              </div>

              <section class="sample-section">
                <h4>个人优势</h4>
                <p class="sample-text">{{ content.selfEvaluation || content.abstract }}</p>
              </section>

              <section class="sample-section">
                <h4>求职意向</h4>
                <div class="intention-grid">
                  <span><b>目标岗位：</b>{{ content.jobIntention.intendedPositions || role.title }}</span>
                  <span v-if="content.jobIntention.intendedCity"
                    ><b>意向城市：</b>{{ content.jobIntention.intendedCity }}</span
                  >
                  <span v-if="content.jobIntention.expectSalary"
                    ><b>期望薪资：</b>{{ content.jobIntention.expectSalary }}</span
                  >
                  <span v-if="content.jobIntention.jobStatus"
                    ><b>求职状态：</b>{{ content.jobIntention.jobStatus }}</span
                  >
                </div>
              </section>

              <section v-if="content.work.length" class="sample-section">
                <h4>工作经历</h4>
                <div v-for="(work, wIndex) in content.work" :key="wIndex" class="sample-item">
                  <div class="item-head">
                    <strong>{{ work.companyName }}</strong>
                    <span class="item-date">{{ (work.date || []).join(' - ') }}</span>
                  </div>
                  <p class="item-role">{{ work.posts }}</p>
                  <ul class="item-bullets">
                    <li v-for="(bullet, bIndex) in work.items || []" :key="bIndex">{{ bullet }}</li>
                  </ul>
                </div>
              </section>

              <section v-if="content.projects.length" class="sample-section">
                <h4>项目经历</h4>
                <div
                  v-for="(project, pIndex) in content.projects"
                  :key="pIndex"
                  class="sample-item"
                >
                  <div class="item-head">
                    <strong>{{ project.companyName }}</strong>
                    <span class="item-date">{{ (project.date || []).join(' - ') }}</span>
                  </div>
                  <p class="item-role">{{ project.posts || project.projectRole }}</p>
                  <p v-if="project.projectBackground" class="item-desc">
                    {{ project.projectBackground }}
                  </p>
                  <ul class="item-bullets">
                    <li v-for="(bullet, bIndex) in project.items || []" :key="bIndex">
                      {{ bullet }}
                    </li>
                  </ul>
                </div>
              </section>

              <section v-if="content.skills.length" class="sample-section">
                <h4>专业技能</h4>
                <div class="skill-list">
                  <div v-for="(skill, sIndex) in content.skills" :key="sIndex" class="skill-row">
                    <div class="skill-name">
                      {{ skill.skillName }}
                      <span v-if="skill.proficiency" class="skill-level">{{ skill.proficiency }}</span>
                    </div>
                    <p v-if="skill.introduce" class="skill-desc">{{ skill.introduce }}</p>
                  </div>
                </div>
              </section>

              <section v-if="content.education.length" class="sample-section">
                <h4>教育背景</h4>
                <div v-for="(edu, eIndex) in content.education" :key="eIndex" class="sample-item">
                  <div class="item-head">
                    <strong>{{ edu.schoolName }}</strong>
                    <span class="item-date">{{ (edu.date || []).join(' - ') }}</span>
                  </div>
                  <p class="item-role">{{ edu.specialized }} · {{ edu.degree }}</p>
                  <p v-if="edu.majorCourse" class="item-desc">{{ edu.majorCourse }}</p>
                </div>
              </section>

              <section
                v-if="content.awards.length || content.certificates.length"
                class="sample-section"
              >
                <h4>荣誉与证书</h4>
                <ul class="item-bullets">
                  <li v-for="(award, aIndex) in content.awards" :key="`a-${aIndex}`">
                    {{ award.awardsName }}（{{ award.awardsGrade || '荣誉' }}，{{ award.date }}）
                    {{ award.awardsAbstract ? `：${award.awardsAbstract}` : '' }}
                  </li>
                  <li
                    v-for="(cert, cIndex) in content.certificates"
                    :key="`c-${cIndex}`"
                    class="plain-item"
                  >
                    {{ cert.name || cert.certificateName || cert }}
                  </li>
                </ul>
              </section>
            </article>

            <!-- 写作要点 -->
            <section class="seo-card">
              <h2 class="seo-section-title">{{ role.title }}简历写作要点</h2>
              <div class="tips-grid">
                <div v-for="(tip, tipIndex) in roleData.tips" :key="tipIndex" class="tip-item">
                  <span class="tip-index">{{ tipIndex + 1 }}</span>
                  <div>
                    <h3>{{ tip.title }}</h3>
                    <p>{{ tip.desc }}</p>
                  </div>
                </div>
              </div>
            </section>

            <seo-faq :items="levelData.faq" />

            <!-- 相关范文 -->
            <section class="seo-card">
              <h2 class="seo-section-title">相关岗位简历范文</h2>
              <div class="related-links">
                <a
                  v-for="related in relatedRoles"
                  :key="related.id"
                  class="related-link"
                  :href="getRoleExamplePath(related.id)"
                >
                  {{ related.title }}简历范文
                </a>
                <a class="related-link more" :href="`/resume-examples/#industry-${role.industryId}`">
                  更多{{ role.industryName }}简历范文 →
                </a>
              </div>
            </section>
          </main>

          <aside class="seo-aside">
            <section class="seo-card">
              <h3 class="seo-side-title">{{ role.title }}简历模板推荐</h3>
              <seo-template-grid :templates="templates" :columns="2" />
              <a class="aside-more" :href="getRoleTemplatePath(role)">
                查看更多{{ role.title }}模板 →
              </a>
            </section>

            <section class="seo-card">
              <h3 class="seo-side-title">不同经验段的{{ role.title }}范文</h3>
              <ul class="seo-link-list">
                <li v-for="level in levels" :key="level.slug">
                  <a
                    :href="getRoleExamplePath(role.id, level.slug)"
                    :class="{ active: level.slug === levelSlug }"
                  >
                    <span>{{ level.label }}经验范文</span>
                    <span class="arrow">{{ level.slug === levelSlug ? '当前' : '→' }}</span>
                  </a>
                </li>
              </ul>
            </section>

            <section class="seo-card">
              <h3 class="seo-side-title">{{ role.industryName }}相关入口</h3>
              <ul class="seo-link-list">
                <li>
                  <a :href="getIndustryTemplatePath(role.industryId)">
                    <span>{{ role.industryName }}简历模板专题</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
                <li>
                  <a href="/aiDiagnosticCV">
                    <span>免费 AI 简历诊断</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
                <li>
                  <a href="/resume-examples/">
                    <span>全部岗位简历范文</span>
                    <span class="arrow">→</span>
                  </a>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </template>

      <template v-else-if="!loading">
        <section class="seo-card not-found-card">
          <h1>未找到该岗位的简历范文</h1>
          <p>你可以浏览全部岗位范文，或直接选择模板在线制作简历。</p>
          <div class="seo-actions">
            <a class="seo-btn seo-btn-primary" href="/resume-examples/">浏览全部简历范文</a>
            <a class="seo-btn" href="/resume/">选择简历模板</a>
          </div>
        </section>
      </template>

      <template v-else>
        <div class="seo-card loading-card">正在加载简历范文...</div>
      </template>
    </div>
  </div>
  <footer-com />
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import SeoBreadcrumb from './components/SeoBreadcrumb.vue';
  import SeoFaq from './components/SeoFaq.vue';
  import SeoTemplateGrid from './components/SeoTemplateGrid.vue';
  import {
    LEVEL_DEFAULT,
    SEO_INDEX,
    getIndustryTemplatePath,
    getLevelMeta,
    getRole,
    getRoleExamplePath,
    getRoleTemplatePath,
    getRoleTemplates,
    isValidLevel,
    loadRoleDetail,
    type SeoLevelSlug
  } from './seoData';
  import {
    absoluteUrl,
    buildBreadcrumbJsonLd,
    buildFaqJsonLd,
    buildGraphJsonLd,
    useSeoHead
  } from '@/utils/seo';

  const route = useRoute();
  const roleData = ref<any>(null);
  const loading = ref(true);
  let requestId = 0;

  const roleId = computed(() => String(route.params.role || ''));
  const levelParam = computed(() => String(route.params.level || ''));
  const role = computed(() => getRole(roleId.value));
  const levelSlug = computed<SeoLevelSlug>(() =>
    isValidLevel(levelParam.value) ? levelParam.value : LEVEL_DEFAULT
  );
  const levelMeta = computed(() => getLevelMeta(levelSlug.value) || SEO_INDEX.levels[2]);
  const levelData = computed(() => roleData.value?.levels?.[levelSlug.value] || null);
  const content = computed(() => levelData.value?.content || {});
  const levels = SEO_INDEX.levels;
  const templates = computed(() => getRoleTemplates(roleId.value));
  const relatedRoles = computed(() =>
    SEO_INDEX.roles
      .filter((item) => item.industryId === role.value?.industryId && item.id !== roleId.value)
      .slice(0, 5)
  );

  const loadData = async () => {
    const currentId = ++requestId;
    roleData.value = null;
    loading.value = true;
    if (!role.value) {
      loading.value = false;
      return;
    }
    try {
      const data = await loadRoleDetail(roleId.value);
      if (currentId !== requestId) return;
      roleData.value = data;
    } catch (error) {
      console.error('加载简历范文失败:', error);
      if (currentId !== requestId) return;
      roleData.value = null;
    } finally {
      if (currentId === requestId) loading.value = false;
    }
  };

  watch(() => route.params.role, loadData, { immediate: true });

  const canonicalPath = computed(() => {
    if (!role.value) return route.path;
    return getRoleExamplePath(roleId.value, levelSlug.value === LEVEL_DEFAULT ? undefined : levelSlug.value);
  });

  const breadcrumb = computed(() => [
    { name: '首页', href: '/' },
    { name: '简历范文', href: '/resume-examples/' },
    {
      name: role.value ? `${role.value.title}简历范文` : '简历范文',
      href: role.value ? getRoleExamplePath(roleId.value) : '/resume-examples/'
    },
    ...(levelSlug.value !== LEVEL_DEFAULT && levelMeta.value
      ? [{ name: `${levelMeta.value.label}经验`, href: canonicalPath.value }]
      : [])
  ]);

  const pageTitle = computed(() => {
    if (!role.value) return '简历范文未找到 | 猫步简历';
    const label = levelMeta.value?.label || '3-5年';
    return `${role.value.title}简历范文（${label}经验）- 可复制范文与模板 | 猫步简历`;
  });

  const pageDescription = computed(() => {
    if (!role.value) return '未找到该岗位的简历范文，浏览猫步简历更多岗位简历范文与模板。';
    const label = levelMeta.value?.label || '3-5年';
    const skills = (role.value.skills || []).slice(0, 4).join('、');
    return `${role.value.title}${label}经验简历范文：包含个人优势、工作经历、项目经验、专业技能与教育背景示例，重点突出${skills}等能力，支持在线套用模板制作并导出 PDF。`;
  });

  useSeoHead(() => {
    const currentRole = role.value;
    const currentLevel = levelData.value;
    const currentContent = content.value;
    const canonical = absoluteUrl(canonicalPath.value);
    const faqItems = currentLevel?.faq || [];
    return {
      title: pageTitle.value,
      description: pageDescription.value,
      keywords: currentRole
        ? `${currentRole.title}简历范文,${currentRole.title}简历模板,${currentRole.title}简历,${currentRole.industryName}简历,${currentRole.skills
            .slice(0, 4)
            .join(',')},简历范文,猫步简历`
        : '简历范文,猫步简历',
      path: canonicalPath.value,
      canonical,
      noindex: !currentRole,
      jsonLd: currentRole && currentLevel
        ? buildGraphJsonLd([
            {
              '@type': 'Article',
              headline: pageTitle.value,
              description: pageDescription.value,
              url: canonical,
              dateModified: SEO_INDEX.generatedAt,
              articleSection: '简历范文',
              keywords: (currentRole.skills || []).join(','),
              author: { '@type': 'Organization', name: '猫步简历', url: absoluteUrl('/') },
              publisher: {
                '@type': 'Organization',
                name: '猫步简历',
                logo: { '@type': 'ImageObject', url: absoluteUrl('/favicon-192x192.png') }
              },
              mainEntityOfPage: { '@type': 'WebPage', '@id': canonical }
            },
            buildBreadcrumbJsonLd(breadcrumb.value),
            ...(faqItems.length ? [buildFaqJsonLd(faqItems)] : []),
            {
              '@type': 'ItemList',
              name: `${currentRole.title}简历模板推荐`,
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

  .resume-sample {
    .sample-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;

      .seo-section-title {
        margin: 0;
      }

      .sample-note {
        font-size: 12px;
        color: #9ca3af;
      }
    }

    .sample-person {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      margin: 18px 0 6px;
      padding: 18px;
      border-radius: 12px;
      background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
      border: 1px solid #d1fae5;

      .person-main {
        h3 {
          margin: 0 0 4px;
          font-size: 1.35rem;
          font-weight: 800;
          color: #064e3b;
        }

        .person-target {
          margin: 0;
          color: #047857;
          font-size: 14px;
          font-weight: 600;
        }
      }

      .person-contact {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, max-content));
        gap: 4px 18px;
        font-size: 13px;
        color: #4b5563;
        align-content: center;
      }
    }

    .sample-section {
      margin-top: 20px;

      h4 {
        margin: 0 0 10px;
        font-size: 15px;
        font-weight: 700;
        color: #111827;
        padding-left: 10px;
        border-left: 3px solid #10b981;
        line-height: 1.4;
      }

      .sample-text {
        margin: 0;
        color: #374151;
        font-size: 14px;
        line-height: 1.8;
      }

      .intention-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px 16px;
        font-size: 14px;
        color: #374151;

        b {
          color: #111827;
          font-weight: 600;
        }
      }

      .sample-item {
        padding: 12px 0;
        border-bottom: 1px dashed #e5e7eb;

        &:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .item-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;

          strong {
            font-size: 14px;
            color: #111827;
          }

          .item-date {
            font-size: 12px;
            color: #6b7280;
            white-space: nowrap;
          }
        }

        .item-role {
          margin: 4px 0 0;
          font-size: 13px;
          color: #047857;
          font-weight: 600;
        }

        .item-desc {
          margin: 6px 0 0;
          font-size: 13px;
          color: #6b7280;
          line-height: 1.7;
        }
      }

      .item-bullets {
        margin: 8px 0 0;
        padding-left: 18px;

        li {
          color: #374151;
          font-size: 13px;
          line-height: 1.75;
          margin-bottom: 4px;
        }

        .plain-item {
          list-style: none;
        }
      }

      .skill-list {
        display: grid;
        gap: 10px;
      }

      .skill-row {
        .skill-name {
          font-size: 14px;
          font-weight: 600;
          color: #1f2937;

          .skill-level {
            margin-left: 6px;
            padding: 1px 7px;
            border-radius: 999px;
            background: #ecfdf5;
            color: #047857;
            font-size: 11px;
            font-weight: 500;
          }
        }

        .skill-desc {
          margin: 3px 0 0;
          font-size: 13px;
          color: #6b7280;
          line-height: 1.7;
        }
      }
    }
  }

  .tips-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;

    .tip-item {
      display: flex;
      gap: 12px;
      padding: 14px;
      border-radius: 12px;
      background: #f9fafb;
      border: 1px solid #f3f4f6;

      .tip-index {
        flex-shrink: 0;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: linear-gradient(135deg, #10b981, #059669);
        color: #fff;
        font-size: 13px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      h3 {
        margin: 2px 0 4px;
        font-size: 14px;
        font-weight: 700;
        color: #111827;
      }

      p {
        margin: 0;
        font-size: 13px;
        line-height: 1.7;
        color: #6b7280;
      }
    }
  }

  .related-links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .related-link {
      padding: 6px 12px;
      border-radius: 8px;
      background: #f3f4f6;
      color: #374151;
      font-size: 13px;
      text-decoration: none;
      transition: all 0.15s ease;

      &:hover {
        background: #ecfdf5;
        color: #047857;
      }

      &.more {
        background: #fff;
        border: 1px dashed #a7f3d0;
        color: #059669;
      }
    }
  }

  .seo-aside {
    .seo-side-title {
      margin: 0 0 12px;
      font-size: 15px;
      font-weight: 700;
      color: #111827;
    }

    .aside-more {
      display: inline-block;
      margin-top: 12px;
      color: #059669;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    .seo-link-list a.active {
      background: #ecfdf5;
      color: #047857;
      font-weight: 600;
    }
  }

  .not-found-card,
  .loading-card {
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

  @media screen and (max-width: 1024px) {
    .tips-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 768px) {
    .tips-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    .resume-sample {
      .sample-person {
        padding: 14px;
        gap: 10px;

        .person-main h3 {
          font-size: 1.2rem;
        }

        .person-contact {
          grid-template-columns: minmax(0, 1fr);
          font-size: 12px;
        }
      }

      .sample-section {
        margin-top: 16px;

        .intention-grid {
          grid-template-columns: minmax(0, 1fr);
          font-size: 13px;
        }
      }
    }
  }
</style>
