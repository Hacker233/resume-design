import projectIntro from './content/project-intro.md?raw';
import localDevelopment from './content/local-development.md?raw';
import environmentVariables from './content/environment-variables.md?raw';
import aiConfiguration from './content/ai-configuration.md?raw';
import sourceLicense from './content/source-license.md?raw';
import frontendBuild from './content/frontend-build.md?raw';
import resumeEditor from './content/resume-editor.md?raw';
import articleModule from './content/article-module.md?raw';
import templateAdmin from './content/template-admin.md?raw';
import deploymentGuide from './content/deployment-guide.md?raw';
import nginxHttps from './content/nginx-https.md?raw';
import backupUpgrade from './content/backup-upgrade.md?raw';
import wordpressMigration from './content/wordpress-migration.md?raw';
import faq from './content/faq.md?raw';
import security from './content/security.md?raw';
import changelog from './content/changelog.md?raw';

export interface DocCategory {
  id: string;
  name: string;
  description: string;
}

export interface DocEntry {
  slug: string;
  title: string;
  description: string;
  category: string;
  order: number;
  tags: string[];
  updatedAt: string;
  content: string;
  plainText: string;
  readingTime: number;
  wordCount: number;
}

export const DOC_CATEGORIES: DocCategory[] = [
  {
    id: 'start',
    name: '快速开始',
    description: '了解项目组成，并在本地快速启动前后端服务。',
  },
  {
    id: 'config',
    name: '配置指南',
    description: '环境变量、AI 模型、源码授权与构建配置说明。',
  },
  {
    id: 'features',
    name: '功能模块',
    description: '简历设计器、文章 SEO 系统与模板体系的使用说明。',
  },
  {
    id: 'deploy',
    name: '部署运维',
    description: 'Docker 部署、Nginx 配置、备份升级与旧站迁移。',
  },
  {
    id: 'maintenance',
    name: '问题与维护',
    description: '常见问题排查、安全规范与版本更新记录。',
  },
];

function stripMarkdown(markdown: string) {
  return String(markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[#>\-*+\d.\s|:]+/gm, ' ')
    .replace(/[|*_~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function calcReadingTime(text: string) {
  const chinese = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const english = (text.match(/[a-zA-Z0-9]+/g) || []).length;
  return {
    wordCount: chinese + english,
    readingTime: Math.max(1, Math.ceil(chinese / 400 + english / 220)),
  };
}

function createDoc(input: {
  slug: string;
  title: string;
  description: string;
  category: string;
  order: number;
  tags: string[];
  content: string;
  updatedAt?: string;
}): DocEntry {
  const plainText = stripMarkdown(input.content);
  const stats = calcReadingTime(plainText);
  return {
    ...input,
    updatedAt: input.updatedAt || '2026-12-29',
    plainText,
    readingTime: stats.readingTime,
    wordCount: stats.wordCount,
  };
}

export const DOCS: DocEntry[] = [
  createDoc({
    slug: 'project-intro',
    title: '项目介绍与功能总览',
    description: '了解猫步简历前后端组成、核心能力与近期版本变化，快速建立整体认知。',
    category: 'start',
    order: 1,
    tags: ['项目介绍', '技术栈', '功能总览'],
    content: projectIntro,
  }),
  createDoc({
    slug: 'local-development',
    title: '本地开发环境搭建',
    description: '从依赖安装、后端环境变量到前后端启动，完整走通本地开发流程。',
    category: 'start',
    order: 2,
    tags: ['本地开发', 'MongoDB', 'MinIO', '启动'],
    content: localDevelopment,
  }),
  createDoc({
    slug: 'environment-variables',
    title: '环境变量配置说明',
    description: '前端 .env.* 与后端 deploy/server.env 的配置项、加载顺序和修改生效方式。',
    category: 'config',
    order: 1,
    tags: ['环境变量', 'server.env', '配置'],
    content: environmentVariables,
  }),
  createDoc({
    slug: 'ai-configuration',
    title: 'AI 功能与模型配置',
    description: '配置 AI 模型列表、每日定时 AI 文章与手动 AI 写稿，了解稳定性和排查方法。',
    category: 'config',
    order: 2,
    tags: ['AI', 'AI文章', '模型', 'Cron'],
    content: aiConfiguration,
  }),
  createDoc({
    slug: 'source-license',
    title: '源码授权与部署令牌',
    description: '了解源码授权交付、运行时授权校验、部署令牌配置与常见授权问题。',
    category: 'config',
    order: 3,
    tags: ['源码授权', '部署令牌', 'License'],
    content: sourceLicense,
  }),
  createDoc({
    slug: 'frontend-build',
    title: '前端构建与预渲染说明',
    description: 'SPA 与 SSR 构建模式、预渲染流程、构建产物与 SEO 静态文件说明。',
    category: 'config',
    order: 4,
    tags: ['构建', '预渲染', 'SEO', 'Vite'],
    content: frontendBuild,
  }),
  createDoc({
    slug: 'resume-editor',
    title: '在线简历设计器与导出',
    description: '了解新版设计器的能力、图片/证书模块、移动端适配与 PDF/PNG 导出注意事项。',
    category: 'features',
    order: 1,
    tags: ['简历设计器', 'PDF导出', '移动端'],
    content: resumeEditor,
  }),
  createDoc({
    slug: 'article-module',
    title: '原生文章与 SEO 系统',
    description: '文章前后台功能、SEO 字段、公开接口、sitemap 与 WordPress 文章迁移说明。',
    category: 'features',
    order: 2,
    tags: ['文章', 'SEO', 'sitemap', 'AI写稿'],
    content: articleModule,
  }),
  createDoc({
    slug: 'template-admin',
    title: '模板体系与后台管理',
    description: '在线模板、Word/PPT 模板、后台模板管理入口与模板工作台使用说明。',
    category: 'features',
    order: 3,
    tags: ['模板', '后台管理', '模板工作台'],
    content: templateAdmin,
  }),
  createDoc({
    slug: 'deployment-guide',
    title: 'Docker 与服务器部署',
    description: '后端 Docker Compose 部署、一键部署命令、前端部署与部署后验证清单。',
    category: 'deploy',
    order: 1,
    tags: ['Docker', '部署', 'ACR', '服务器'],
    content: deploymentGuide,
  }),
  createDoc({
    slug: 'nginx-https',
    title: 'Nginx 反向代理与 HTTPS',
    description: '后端 /huajian/ 反向代理、前端静态站点、SPA 路由回退与 HTTPS 配置示例。',
    category: 'deploy',
    order: 2,
    tags: ['Nginx', 'HTTPS', '反向代理'],
    content: nginxHttps,
  }),
  createDoc({
    slug: 'backup-upgrade',
    title: '备份、更新与回滚',
    description: 'MongoDB 备份、前后端升级流程、镜像回滚与部署检查清单。',
    category: 'deploy',
    order: 3,
    tags: ['备份', '升级', '回滚'],
    content: backupUpgrade,
  }),
  createDoc({
    slug: 'wordpress-migration',
    title: 'WordPress / joblife 与旧文章迁移',
    description: '将旧 WordPress 文章迁移到原生模块，并了解 joblife 独立站点的可选部署方式。',
    category: 'deploy',
    order: 4,
    tags: ['WordPress', '数据迁移', 'joblife'],
    content: wordpressMigration,
  }),
  createDoc({
    slug: 'faq',
    title: '常见问题排查',
    description: '汇总本地启动、文章模块、AI、导出、源码授权与部署中的高频问题。',
    category: 'maintenance',
    order: 1,
    tags: ['FAQ', '排查', '故障'],
    content: faq,
  }),
  createDoc({
    slug: 'security',
    title: '安全与敏感文件规范',
    description: '部署与开发中禁止提交的文件、凭据管理、授权私钥与服务暴露面安全建议。',
    category: 'maintenance',
    order: 2,
    tags: ['安全', '密钥', '权限'],
    content: security,
  }),
  createDoc({
    slug: 'changelog',
    title: '近期更新与版本说明',
    description: '2026 年 12 月重要版本变化汇总：原生文章、AI 写稿、SEO、授权保护与后台整理。',
    category: 'maintenance',
    order: 3,
    tags: ['更新日志', '版本', '发布'],
    content: changelog,
  }),
];

const categoryOrder = new Map(DOC_CATEGORIES.map((item, index) => [item.id, index]));

export const SORTED_DOCS = [...DOCS].sort((a, b) => {
  const categoryDiff = (categoryOrder.get(a.category) ?? 99) - (categoryOrder.get(b.category) ?? 99);
  return categoryDiff !== 0 ? categoryDiff : a.order - b.order;
});

export const DOC_INDEX_MAP = new Map(SORTED_DOCS.map((doc) => [doc.slug, doc]));

export function getCategoryById(id: string) {
  return DOC_CATEGORIES.find((item) => item.id === id);
}

export function getDocsByCategory(categoryId: string) {
  return SORTED_DOCS.filter((doc) => doc.category === categoryId);
}

export function getDocBySlug(slug: string) {
  return DOC_INDEX_MAP.get(slug);
}

export function getCategoryCount(categoryId: string) {
  return DOCS.filter((doc) => doc.category === categoryId).length;
}

export function searchDocs(keyword: string) {
  const query = String(keyword || '').trim().toLowerCase();
  if (!query) return SORTED_DOCS;
  const terms = query.split(/\s+/).filter(Boolean);
  return SORTED_DOCS.filter((doc) => {
    const haystack = [doc.title, doc.description, doc.plainText, ...doc.tags]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export function getAdjacentDocs(slug: string) {
  const index = SORTED_DOCS.findIndex((doc) => doc.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? SORTED_DOCS[index - 1] : null,
    next: index < SORTED_DOCS.length - 1 ? SORTED_DOCS[index + 1] : null,
  };
}

export const DOC_QUICK_LINKS = [
  'project-intro',
  'local-development',
  'environment-variables',
  'ai-configuration',
  'deployment-guide',
  'faq',
]
  .map((slug) => DOC_INDEX_MAP.get(slug))
  .filter(Boolean) as DocEntry[];
