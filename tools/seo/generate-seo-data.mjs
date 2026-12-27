// 生成程序化 SEO 数据：岗位简历范文、行业/岗位模板专题
// 数据源：tools/template-studio/content-library.mjs + ssr-data/resume.templates.json
// 输出：src/static/seo/index.json 与 src/static/seo/roles/{roleId}.json
// 用法：node tools/seo/generate-seo-data.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  contentRoles,
  industryDefs,
  experienceOptions,
  buildContentFromLibrary
} from '../template-studio/content-library.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
const ssrTemplatePath = path.join(root, 'ssr-data', 'resume.templates.json');
const outputDir = path.join(root, 'src', 'static', 'seo');
const rolesDir = path.join(outputDir, 'roles');

const LEVEL_SLUGS = ['entry', 'junior', 'mid', 'senior', 'expert'];
const LEVEL_YEARS = {
  entry: 1,
  junior: 2,
  mid: 4,
  senior: 7,
  expert: 12
};
const LEVEL_TITLE_LABELS = {
  entry: '应届/1年以内',
  junior: '1-3年',
  senior: '5-10年',
  expert: '10年以上',
  mid: '3-5年'
};

// 岗位 -> 模板岗位标签 关键词（用于匹配模板）
const ROLE_TEMPLATE_KEYWORDS = {
  frontend: ['前端开发'],
  backend: ['后端开发'],
  algorithm: ['后端开发', '算法'],
  'data-analyst': ['数据分析', '后端开发'],
  'qa-engineer': ['测试'],
  devops: ['运维', '后端开发'],
  product: ['产品经理'],
  operations: ['产品经理', '内容运营'],
  marketing: ['新媒体运营', '广告设计', '文案策划'],
  newmedia: ['新媒体运营', '内容运营'],
  'content-ops': ['内容运营', '文案策划'],
  copywriter: ['文案策划'],
  ecommerce: ['电商运营'],
  'ecommerce-ops': ['电商运营'],
  'cross-border-ecommerce': ['电商运营', '外贸'],
  'live-stream-operator': ['电商运营', '新媒体运营'],
  graphic: ['平面设计', '广告设计'],
  'ui-designer': ['UI设计', '交互设计', '平面设计'],
  ux: ['交互设计', '产品经理'],
  'interior': ['室内设计'],
  accountant: ['会计'],
  auditor: ['会计'],
  'tax-consultant': ['会计'],
  admin: ['行政', '文员'],
  hr: ['行政', '人力资源'],
  recruiter: ['行政', '人力资源'],
  'foreign-trade': ['外贸专员'],
  logistics: ['物流管理', '供应链'],
  'supply-chain-planner': ['供应链计划专员', '物流管理'],
  buyer: ['采购'],
  'mechanical': ['机械设计', '材料'],
  'hardware-engineer': ['硬件开发'],
  'embedded-engineer': ['硬件开发'],
  'automotive-engineer': ['汽车设计', '机械设计'],
  'quality-engineer': ['质检', '质量'],
  nurse: ['护士'],
  pharmacist: ['药师'],
  doctor: ['医生'],
  teacher: ['语文老师', '教育'],
  'kindergarten-teacher': ['老师', '教育'],
  'primary-teacher': ['老师', '教育'],
  'training-instructor': ['老师', '教育'],
  'bank-relationship-manager': ['银行柜员', '金融'],
  'financial-analyst': ['金融', '精算师'],
  'insurance-advisor': ['金融', '保险'],
  'risk-manager': ['金融'],
  'management-consultant': ['项目管理', '咨询'],
  'implementation-consultant': ['项目管理', '实施'],
  'sales-representative': ['客户经理', '销售'],
  'key-account-manager': ['客户经理', '销售'],
  'real-estate-planner': ['房地产', '室内设计'],
  'property-manager': ['房地产', '行政'],
  'cost-engineer': ['测绘', '工程'],
  architect: ['室内设计', '建筑'],
  'civil-engineer': ['测绘', '工程'],
  editor: ['文案策划', '新媒体运营'],
  'video-editor': ['新媒体运营', '摄影'],
  photographer: ['摄影', '平面设计']
};

// 内容库行业 -> 模板行业标签
const INDUSTRY_TEMPLATE_MAP = {
  internet: ['互联网通信', '职能支持'],
  ai: ['互联网通信'],
  finance: ['金融投资'],
  accounting: ['金融投资', '职能支持'],
  hr: ['职能支持'],
  marketing: ['广告传媒', '消费运输'],
  media: ['广告传媒'],
  education: ['教育培训'],
  healthcare: ['医疗制药'],
  manufacturing: ['制造能源'],
  design: ['广告传媒'],
  architecture: ['房地产建筑'],
  logistics: ['消费运输', '采购供应链'],
  ecommerce: ['消费运输'],
  admin: ['职能支持'],
  culture: ['广告传媒'],
  consulting: ['职能支持'],
  law: ['职能支持'],
  public: ['公共事业'],
  sales: ['消费运输', '职能支持'],
  service: ['休闲服务'],
  procurement: ['采购供应链'],
  hospitality: ['休闲服务'],
  realestate: ['房地产建筑'],
  energy: ['制造能源'],
  electronics: ['制造能源'],
  automotive: ['制造能源'],
  pharma: ['医疗制药'],
  agriculture: ['公共事业', '制造能源'],
  sports: ['休闲服务'],
  translation: ['职能支持']
};

const normalize = (value) => String(value || '').trim().toLowerCase();

function readTemplates() {
  if (!fs.existsSync(ssrTemplatePath)) return [];
  const raw = JSON.parse(fs.readFileSync(ssrTemplatePath, 'utf-8'));
  return raw.map((item, index) => {
    const id = typeof item._id === 'string' ? item._id : item._id?.$oid || String(index + 1);
    const page = `template-${index + 1}.html`;
    return {
      id,
      page,
      href: `/template/${page}`,
      title: item.template_title || `简历模板 ${index + 1}`,
      cover: item.template_cover || '',
      style: item.template_style || '',
      use: item.template_use || '',
      industry: item.template_industry || '',
      post: item.template_post || '',
      views: Number(item.template_views) || 0
    };
  });
}

function matchTemplatesForRole(role, templates, roleAliasMap) {
  const roleTitle = role.title;
  const keywords = [roleTitle, ...(roleAliasMap[role.id] || [])].map((k) => k.trim()).filter(Boolean);
  const mappedIndustries = INDUSTRY_TEMPLATE_MAP[role.industryId] || [];

  const scored = templates.map((tpl) => {
    let score = 0;
    const post = tpl.post || '';
    const title = tpl.title || '';
    if (post) {
      for (const kw of keywords) {
        if (post.includes(kw) || kw.includes(post)) score += 100;
      }
      for (const kw of keywords) {
        if (kw.length >= 2 && title.includes(kw)) score += 20;
      }
    }
    if (tpl.industry && mappedIndustries.includes(tpl.industry)) score += 30;
    for (const kw of keywords) {
      if (kw.length >= 2 && title.includes(kw)) score += 10;
    }
    return { tpl, score };
  });

  const ranked = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.tpl.views - a.tpl.views)
    .map((item) => item.tpl);

  const result = [];
  const used = new Set();
  for (const tpl of ranked) {
    if (result.length >= 6) break;
    if (used.has(tpl.id)) continue;
    used.add(tpl.id);
    result.push(tpl);
  }
  // 补充热门模板，保证页面有足够的模板推荐
  const popular = [...templates].sort((a, b) => b.views - a.views);
  for (const tpl of popular) {
    if (result.length >= 6) break;
    if (used.has(tpl.id)) continue;
    used.add(tpl.id);
    result.push(tpl);
  }
  return result;
}

function matchTemplatesForIndustry(industryId, templates) {
  const mapped = INDUSTRY_TEMPLATE_MAP[industryId] || [];
  const result = [];
  const used = new Set();
  const matched = templates
    .filter((tpl) => tpl.industry && mapped.includes(tpl.industry))
    .sort((a, b) => b.views - a.views);
  for (const tpl of matched) {
    if (result.length >= 6) break;
    if (used.has(tpl.id)) continue;
    used.add(tpl.id);
    result.push(tpl);
  }
  const popular = [...templates].sort((a, b) => b.views - a.views);
  for (const tpl of popular) {
    if (result.length >= 6) break;
    if (used.has(tpl.id)) continue;
    used.add(tpl.id);
    result.push(tpl);
  }
  return result;
}

function trimContent(content) {
  return {
    abstract: content.abstract || '',
    selfEvaluation: content.selfEvaluation || '',
    targetRole: content.targetRole || '',
    address: content.address || '',
    degree: content.degree || '',
    workService: content.workService || '',
    jobIntention: content.jobIntention || {},
    education: content.education || [],
    work: content.work || [],
    projects: content.projects || [],
    skills: content.skills || [],
    certificates: content.certificates || [],
    awards: content.awards || [],
    languages: content.languages || []
  };
}

function formatYearsLabel(slug, fallbackLabel) {
  if (LEVEL_TITLE_LABELS[slug]) return LEVEL_TITLE_LABELS[slug];
  return String(fallbackLabel || '').replace(/\s+/g, '');
}

function buildFaq(role, industryName, levelSlug, levelLabel, content) {
  const skills = (role.skills || []).slice(0, 4);
  const workBullets = (content.work || []).flatMap((w) => w.items || []);
  const highlight = workBullets[0] || content.abstract || '';
  const keywords = (content.keywords || []).slice(0, 8).join('、');
  return [
    {
      q: `${role.title}简历的核心重点是什么？`,
      a: `${role.title}简历应围绕目标岗位突出核心能力，重点呈现${skills.join('、')}等专业技能，并用具体项目和量化结果证明工作成果。${role.abstract || ''}`
    },
    {
      q: `${levelLabel}经验的${role.title}简历怎么写？`,
      a: `${levelLabel}经验的${role.title}简历建议重点突出近期工作职责与可量化成果，例如：${highlight} 同时根据目标岗位 JD 调整关键词，让招聘方和筛选系统都能快速识别你的匹配度。`
    },
    {
      q: `${role.title}简历应该包含哪些关键词？`,
      a: `可以优先布局这些关键词：${keywords || skills.join('、')}。把关键词自然融入工作经历、项目描述和技能列表，避免只堆砌关键词而没有实际案例支撑。`
    },
    {
      q: `没有${industryName}行业背景，可以投递${role.title}岗位吗？`,
      a: `可以。跨行业或转行投递${role.title}时，建议提炼与岗位相关的可迁移能力，例如${skills.slice(0, 3).join('、')}，并用项目经历或学习实践证明你能快速上手，简历中无需隐瞒原行业经历，而要强调与目标岗位的相关成果。`
    },
    {
      q: `在哪里可以免费制作${role.title}简历？`,
      a: `在猫步简历可以直接选择${role.title}相关模板在线编辑，使用 AI 智能生成和 AI 简历诊断优化内容，并支持导出高清 PDF 与 JSON 数据。`
    }
  ];
}

function buildTips(role, industryName) {
  const skills = (role.skills || []).slice(0, 4);
  return [
    {
      title: '用目标岗位关键词开篇',
      desc: `在个人优势与技能模块前置「${skills.slice(0, 3).join('、')}」等关键词，让 HR 在 10 秒内看到你与${role.title}岗位的匹配点。`
    },
    {
      title: '工作经历用「动作 + 方法 + 结果」表达',
      desc: '每条经历尽量包含具体动作、使用的方法或工具，以及可量化的结果（如提升 20%、效率提升 30%、服务 100+ 客户），避免只写岗位职责。'
    },
    {
      title: '针对 JD 调整项目与技能排序',
      desc: `结合${industryName}行业目标岗位的 JD，把最相关的项目和技能放在前面；投递不同公司时微调关键词和项目侧重点，而不是一份简历投所有岗位。`
    },
    {
      title: '控制篇幅并检查时间线',
      desc: '应届生简历建议 1 页，有多年经验的候选人控制在 1-2 页；按时间倒序排列教育和工作经历，避免时间断档或格式混乱。'
    }
  ];
}

function main() {
  const templates = readTemplates();
  const roleAliasMap = {};
  for (const [roleId, keywords] of Object.entries(ROLE_TEMPLATE_KEYWORDS)) {
    roleAliasMap[roleId] = keywords;
  }

  // 兼容：模板岗位标签如果直接包含岗位标题，也自动匹配
  for (const role of contentRoles) {
    const title = role.title;
    for (const tpl of templates) {
      if (tpl.post && (title.includes(tpl.post) || tpl.post.includes(title))) {
        roleAliasMap[role.id] = Array.from(new Set([...(roleAliasMap[role.id] || []), tpl.post]));
      }
    }
  }

  const industryMap = Object.fromEntries(industryDefs.map((item) => [item.id, item]));
  const templateById = Object.fromEntries(templates.map((item) => [item.id, item]));
  const roleTemplateIds = {};
  const industryTemplateIds = {};
  const rolesIndex = [];

  for (const role of contentRoles) {
    const industry = industryMap[role.industryId] || { id: role.industryId, name: role.industryId };
    const roleTemplates = matchTemplatesForRole(role, templates, roleAliasMap);
    roleTemplateIds[role.id] = roleTemplates.map((item) => item.id);
    rolesIndex.push({
      id: role.id,
      title: role.title,
      industryId: role.industryId,
      industryName: industry.name,
      city: role.city || '',
      abstract: role.abstract || '',
      skills: (role.skills || []).slice(0, 6)
    });
  }

  for (const industry of industryDefs) {
    const industryTemplates = matchTemplatesForIndustry(industry.id, templates);
    industryTemplateIds[industry.id] = industryTemplates.map((item) => item.id);
  }

  if (!fs.existsSync(rolesDir)) fs.mkdirSync(rolesDir, { recursive: true });

  for (const role of contentRoles) {
    const industry = industryMap[role.industryId] || { id: role.industryId, name: role.industryId };
    const levels = {};
    for (const slug of LEVEL_SLUGS) {
      const years = LEVEL_YEARS[slug];
      const content = buildContentFromLibrary({ roleId: role.id, years });
      const option = experienceOptions.find((item) => item.id === slug);
      const label = formatYearsLabel(slug, option?.label);
      levels[slug] = {
        slug,
        years,
        label,
        description: option?.description || '',
        content: trimContent(content),
        faq: buildFaq(role, industry.name, slug, label, content)
      };
    }

    const roleData = {
      id: role.id,
      title: role.title,
      industryId: role.industryId,
      industryName: industry.name,
      abstract: role.abstract || '',
      city: role.city || '',
      major: role.major || '',
      skills: role.skills || [],
      tips: buildTips(role, industry.name),
      templateIds: roleTemplateIds[role.id] || [],
      levels
    };
    fs.writeFileSync(
      path.join(rolesDir, `${role.id}.json`),
      JSON.stringify(roleData),
      'utf-8'
    );
  }

  const indexData = {
    generatedAt: new Date().toISOString().slice(0, 10),
    levels: LEVEL_SLUGS.map((slug) => ({
      slug,
      years: LEVEL_YEARS[slug],
      label: LEVEL_TITLE_LABELS[slug]
    })),
    industries: industryDefs.map((industry) => ({
      id: industry.id,
      name: industry.name,
      roleIds: contentRoles.filter((role) => role.industryId === industry.id).map((role) => role.id)
    })),
    roles: rolesIndex,
    templates: templates.map((tpl) => ({
      id: tpl.id,
      page: tpl.page,
      href: tpl.href,
      title: tpl.title,
      cover: tpl.cover,
      style: tpl.style,
      use: tpl.use,
      industry: tpl.industry,
      post: tpl.post,
      views: tpl.views
    })),
    roleTemplateIds,
    industryTemplateIds
  };

  fs.writeFileSync(path.join(outputDir, 'index.json'), JSON.stringify(indexData), 'utf-8');
  console.log(
    `SEO data generated: ${contentRoles.length} roles, ${industryDefs.length} industries, ${templates.length} templates`
  );
  console.log(`  ${path.join(outputDir, 'index.json')}`);
  console.log(`  ${rolesDir}/*.json (${contentRoles.length} files)`);
}

main();
