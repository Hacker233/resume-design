import seoIndexJson from '@/static/seo/index.json';

export type SeoLevelSlug = 'entry' | 'junior' | 'mid' | 'senior' | 'expert';

export interface SeoRoleSummary {
  id: string;
  title: string;
  industryId: string;
  industryName: string;
  city: string;
  abstract: string;
  skills: string[];
}

export interface SeoIndustry {
  id: string;
  name: string;
  roleIds: string[];
}

export interface SeoLevel {
  slug: SeoLevelSlug;
  years: number;
  label: string;
}

export interface SeoTemplate {
  id: string;
  page: string;
  href: string;
  title: string;
  cover: string;
  style: string;
  use: string;
  industry: string;
  post: string;
  views: number;
}

export interface SeoIndexData {
  generatedAt: string;
  levels: SeoLevel[];
  industries: SeoIndustry[];
  roles: SeoRoleSummary[];
  templates: SeoTemplate[];
  roleTemplateIds: Record<string, string[]>;
  industryTemplateIds: Record<string, string[]>;
}

export const SEO_INDEX = seoIndexJson as unknown as SeoIndexData;

export const LEVEL_ORDER: SeoLevelSlug[] = ['entry', 'junior', 'mid', 'senior', 'expert'];

export const LEVEL_DEFAULT: SeoLevelSlug = 'mid';

export const roleLoaders = import.meta.glob('../../static/seo/roles/*.json');

export function getRole(roleId: string): SeoRoleSummary | undefined {
  return SEO_INDEX.roles.find((item) => item.id === roleId);
}

export function getIndustry(industryId: string): SeoIndustry | undefined {
  return SEO_INDEX.industries.find((item) => item.id === industryId);
}

export function getTemplate(templateId: string): SeoTemplate | undefined {
  return SEO_INDEX.templates.find((item) => item.id === templateId);
}

export function getTemplatesByIds(ids: string[] = []): SeoTemplate[] {
  return ids.map((id) => getTemplate(id)).filter(Boolean) as SeoTemplate[];
}

export function getIndustryTemplates(industryId: string): SeoTemplate[] {
  return getTemplatesByIds(SEO_INDEX.industryTemplateIds[industryId] || []);
}

export function getRoleTemplates(roleId: string): SeoTemplate[] {
  return getTemplatesByIds(SEO_INDEX.roleTemplateIds[roleId] || []);
}

export function getPopularTemplates(limit = 6): SeoTemplate[] {
  return [...SEO_INDEX.templates].sort((a, b) => b.views - a.views).slice(0, limit);
}

export function getIndustryRoles(industryId: string): SeoRoleSummary[] {
  return SEO_INDEX.roles.filter((role) => role.industryId === industryId);
}

export function getLevelMeta(slug: string): SeoLevel | undefined {
  return SEO_INDEX.levels.find((item) => item.slug === slug);
}

export function isValidLevel(slug: string): slug is SeoLevelSlug {
  return LEVEL_ORDER.includes(slug as SeoLevelSlug);
}

export function getRoleExamplePath(roleId: string, level?: string | null): string {
  if (!level || level === LEVEL_DEFAULT) return `/resume-examples/${roleId}/`;
  return `/resume-examples/${roleId}/${level}/`;
}

export function getRoleTemplatePath(role: SeoRoleSummary): string {
  return `/resume-templates/${role.industryId}/${role.id}/`;
}

export function getIndustryTemplatePath(industryId: string): string {
  return `/resume-templates/${industryId}/`;
}

export function isStaticTemplateHref(): boolean {
  return import.meta.env.MODE !== 'development' && (import.meta.env.VITE_BUILD_MODE || 'spa') !== 'spa';
}

export function getTemplateHref(template: SeoTemplate): string {
  return isStaticTemplateHref() ? template.href : `/resumedetail/${template.id}`;
}

export function formatViews(views: number): string {
  if (!views) return '';
  if (views >= 10000) return `${(views / 10000).toFixed(1)} 万`;
  return String(views);
}

export async function loadRoleDetail(roleId: string): Promise<any | null> {
  const loader = roleLoaders[`../../static/seo/roles/${roleId}.json`];
  if (!loader) return null;
  const mod: any = await loader();
  return mod?.default || mod;
}
