// 管理端「模板工坊」浏览器端模板生成器
// 复用 tools/template-studio 的预设库与内容库；基准模板按需从静态 JSON 加载，
// 让管理员无需在本地执行命令即可在线生成、预览并发布新模板。
// @ts-ignore 来自本地 Node 工具目录的纯 ESM 模块
import {
  presets,
  presetAliases,
  resolvePresetId,
  buildColorMap,
  createVariantPalette,
  archetypeList,
  paletteList,
  typographyList,
  defaultContent
} from '../../tools/template-studio/presets.mjs';
// @ts-ignore 来自本地 Node 工具目录的纯 ESM 模块
import {
  buildContentFromLibrary,
  industries,
  contentRoles,
  experienceOptions,
  yearsLabel,
  normalizeYears,
  describeContentSource
} from '../../tools/template-studio/content-library.mjs';

export {
  presets,
  presetAliases,
  resolvePresetId,
  buildColorMap,
  createVariantPalette,
  archetypeList,
  paletteList,
  typographyList,
  defaultContent,
  industries,
  contentRoles,
  experienceOptions,
  yearsLabel,
  normalizeYears,
  describeContentSource
};

const HEADING_STYLE_PROP_RE = /(title|name|resumeTitle|moduleTitle|companyName|schoolName|posts|projectName)/i;

let baseTemplateMapPromise: Promise<Record<string, any>> | null = null;
const baseTemplateCache = new Map<string, any>();

export function loadWebBaseTemplates(): Promise<Record<string, any>> {
  if (!baseTemplateMapPromise) {
    const baseUrl = (import.meta as any).env?.BASE_URL || '/';
    const url = `${baseUrl.replace(/\/?$/, '/')}static/template-studio-bases.json`;
    baseTemplateMapPromise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`基准模板数据加载失败（HTTP ${res.status}）`);
        return res.json();
      })
      .catch((error) => {
        baseTemplateMapPromise = null;
        throw error;
      });
  }
  return baseTemplateMapPromise;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < bytes; i += 1) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function pairwiseRandomId(): string {
  return randomHex(16);
}

function moduleRandomId(): string {
  return randomHex(4);
}

function normalizeColorKey(value: any): string {
  return String(value).trim().replace(/\s+/g, '').toLowerCase();
}

function createColorMap(rawMap: Record<string, string> = {}) {
  const map = new Map<string, string>();
  for (const [from, to] of Object.entries(rawMap || {})) {
    if (!from || !to) continue;
    map.set(normalizeColorKey(from), to);
  }
  return map;
}

function recolor(value: any, colorMap: Map<string, string>): any {
  if (typeof value === 'string') {
    const key = normalizeColorKey(value);
    if (colorMap.has(key)) return colorMap.get(key);
    return value;
  }
  if (Array.isArray(value)) return value.map((item) => recolor(item, colorMap));
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      value[key] = recolor(value[key], colorMap);
    }
  }
  return value;
}

function setSimpleField(dataSource: any, key: string, value: any) {
  if (value === undefined || value === null) return;
  const field = dataSource?.[key];
  if (!field || typeof field !== 'object' || !('value' in field)) return;
  if (key === 'name' && field.label !== '姓名') return;
  field.value = value;
}

function setListField(field: any, values: any[], itemMapper: (target: any, source: any) => void) {
  if (!Array.isArray(values)) return;
  const target = field && typeof field === 'object' ? field : null;
  if (!target) return;
  const sample = Array.isArray(target.value) && target.value.length ? target.value[0] : null;
  target.value = values.map((item) => {
    const source = item && typeof item === 'object' && !Array.isArray(item) ? item : { value: item };
    const next = sample ? clone(sample) : {};
    itemMapper(next, source);
    return next;
  });
}

function applyItemKeys(target: any, source: any) {
  const fieldAliases: Record<string, string[]> = {
    companyName: ['companyName', 'campusBriefly', 'projectName', 'schoolName'],
    posts: ['posts', 'campusDuty', 'role'],
    jobContent: ['jobContent', 'campusContent']
  };
  for (const [key, value] of Object.entries(source || {})) {
    if (value === undefined || value === null) continue;
    const fieldKey = key === 'items' || key === 'responsibilities' ? 'jobContent' : key;
    if (fieldKey === 'jobContent') {
      const targetKey = (fieldAliases.jobContent || []).find((k) => target[k]);
      if (!targetKey) continue;
      const field = target[targetKey];
      const lines = Array.isArray(value) ? value : [value];
      const texts = lines.map((line: any) =>
        typeof line === 'string' ? line : line?.content ?? line?.value ?? ''
      );
      if (field.type === 'listLi') {
        const sampleItem =
          Array.isArray(field.value) && field.value[0]
            ? clone(field.value[0])
            : { content: { type: 'textarea', label: '内容', value: '', props: { width: '95%' } } };
        field.value = texts.map((text: string) => {
          const item = clone(sampleItem);
          if (item.content) item.content.value = text;
          else item.value = text;
          return item;
        });
      } else if (field.type === 'editor') {
        field.value = `<ul>${texts.map((text: string) => `<li>${text}</li>`).join('')}</ul>`;
      } else {
        field.value = texts.join('\n');
      }
      continue;
    }
    const targetKey = fieldAliases[fieldKey]
      ? fieldAliases[fieldKey].find((k) => target[k])
      : fieldKey;
    if (!targetKey) continue;
    const field = target[targetKey];
    if (!field || typeof field !== 'object' || !('value' in field)) continue;
    if (Array.isArray(value) && field.type === 'datePicker') {
      field.value = value;
    } else if (
      field.value &&
      typeof field.value === 'object' &&
      !Array.isArray(field.value) &&
      typeof value === 'object'
    ) {
      field.value = { ...field.value, ...value };
    } else {
      field.value = value;
    }
  }
}

function injectContent(template: any, content: any) {
  const simpleKeys = ['name', 'abstract', 'age', 'address', 'degree', 'workService', 'phoneNumber', 'email'];
  const intentionKeys = ['intendedPositions', 'intendedCity', 'expectSalary', 'jobStatus', 'jobSearchType'];
  for (const module of template.componentsTree || []) {
    const ds = module.dataSource || {};
    const name = String(module.componentName || '');

    for (const key of simpleKeys) setSimpleField(ds, key, content[key]);

    for (const key of intentionKeys) {
      if (content.jobIntention && content.jobIntention[key] !== undefined) {
        setSimpleField(ds, key, content.jobIntention[key]);
      }
    }

    if (/^ResumeTitle/.test(name) && ds.title) {
      setSimpleField(ds, 'title', content.resumeTitle || content.name || '猫步简历');
    }

    if (ds.list && /SkillSpecialties|Skill|技能/.test(name + (module.category || ''))) {
      const skills = content.skills;
      if (Array.isArray(skills)) {
        setListField(ds.list, skills, (target, source) => {
          const skillName = typeof source === 'string' ? source : source.skillName ?? source.name ?? '';
          const proficiency = typeof source === 'string' ? '熟练' : source.proficiency ?? source.level ?? '熟练';
          if (target.skillName) target.skillName.value = skillName;
          if (target.proficiency) target.proficiency.value = proficiency;
          if (target.introduce) {
            target.introduce.value =
              (typeof source === 'object' && source.introduce) ||
              `${skillName}：${proficiency}运用于实际项目，具备从需求分析到落地的完整实践经验。`;
          }
        });
      }
    }

    if (ds.list && /^EduBackground/.test(name) && Array.isArray(content.education)) {
      setListField(ds.list, content.education, applyItemKeys);
    }
    if (ds.list && /^WorkExperience/.test(name) && Array.isArray(content.work)) {
      setListField(ds.list, content.work, applyItemKeys);
    }
    if (ds.list && /^ProjectExperience/.test(name) && Array.isArray(content.projects)) {
      setListField(ds.list, content.projects, applyItemKeys);
    }
    if (ds.list && /^InternshipExperience/.test(name) && Array.isArray(content.internships)) {
      setListField(ds.list, content.internships, applyItemKeys);
    }
    if (ds.list && /^CampusExperience/.test(name) && Array.isArray(content.campus)) {
      setListField(ds.list, content.campus, applyItemKeys);
    }
    if (ds.list && /^Awards/.test(name) && Array.isArray(content.awards)) {
      setListField(ds.list, content.awards, applyItemKeys);
    }
    if (ds.list && /^WorksDisplay/.test(name) && Array.isArray(content.works)) {
      setListField(ds.list, content.works, applyItemKeys);
    }

    if (/^Hobbies/.test(name) && content.hobbies !== undefined) {
      setSimpleField(ds, 'content', content.hobbies);
      setSimpleField(ds, 'abstract', content.hobbies);
    }
    if (/^SelfEvaluation/.test(name) && content.selfEvaluation !== undefined) {
      setSimpleField(ds, 'content', content.selfEvaluation);
      setSimpleField(ds, 'abstract', content.selfEvaluation);
    }
  }
  return template;
}

function applyTypography(template: any, typography: any) {
  if (!typography || typography.id === 'default' || !typography.bodyFont) return template;
  const bodyFont = typography.bodyFont;
  const headingFont = typography.headingFont || bodyFont;
  const paintFont = (value: any, font: string) => {
    if (Array.isArray(value)) {
      value.forEach((item) => paintFont(item, font));
      return;
    }
    if (!value || typeof value !== 'object') return;
    if (typeof value.fontFamily === 'string' && value.fontFamily.trim()) value.fontFamily = font;
    for (const key of Object.keys(value)) {
      if (value[key] && typeof value[key] === 'object') paintFont(value[key], font);
    }
  };

  if (template.css) paintFont(template.css, bodyFont);
  for (const entry of template.customCss || []) {
    const isHeading = HEADING_STYLE_PROP_RE.test(`${entry.prop || ''} ${entry.title || ''}`);
    paintFont(entry, isHeading ? headingFont : bodyFont);
  }
  for (const module of template.componentsTree || []) {
    const isTitleModule = /^ResumeTitle/.test(module.componentName || '');
    if (module.css) paintFont(module.css, isTitleModule ? headingFont : bodyFont);
    for (const entry of module.customCss || []) {
      const isHeading = isTitleModule || HEADING_STYLE_PROP_RE.test(`${entry.prop || ''} ${entry.title || ''}`);
      paintFont(entry, isHeading ? headingFont : bodyFont);
    }
  }
  return template;
}

function applySingleColumnOrderVariation(template: any, preset: any) {
  const modules = template.componentsTree || [];
  const pageName = template.props?.pageName || 'BasePage';
  if (modules.length < 4) return { page: pageName, variant: 'standard' };
  const ai = Math.max(0, archetypeList.findIndex((item: any) => item.id === preset.archetypeId));
  const pi = Math.max(0, paletteList.findIndex((item: any) => item.id === preset.paletteId));
  const ti = Math.max(0, typographyList.findIndex((item: any) => item.id === preset.typographyId));
  const seed = Math.abs(ai * 3 + pi * 5 + ti * 2 + 1);
  const orderKey = (list: any[]) => list.map((item) => item.category).join('>');
  const originalKey = orderKey(modules);

  const moveModule = (category: string, anchorCategories: string[], placement: 'before' | 'after') => {
    const index = modules.findIndex((item: any) => item.category === category);
    if (index < 0) return null;
    const next = [...modules];
    const [item] = next.splice(index, 1);
    let insertAt = -1;
    for (const anchor of anchorCategories) {
      const anchorIndex = next.findIndex((entry: any) => entry.category === anchor);
      if (anchorIndex >= 0) {
        insertAt = placement === 'before' ? anchorIndex : anchorIndex + 1;
        break;
      }
    }
    if (insertAt < 0) insertAt = placement === 'before' ? 0 : next.length;
    next.splice(insertAt, 0, item);
    return next;
  };

  const swapModules = (catA: string, catB: string) => {
    const indexA = modules.findIndex((item: any) => item.category === catA);
    const indexB = modules.findIndex((item: any) => item.category === catB);
    if (indexA < 0 || indexB < 0) return null;
    const next = [...modules];
    [next[indexA], next[indexB]] = [next[indexB], next[indexA]];
    return next;
  };

  const variants: any[] = [];
  const hasSkills = modules.some((item: any) => item.category === 'skill_specialties');
  if (hasSkills) {
    const afterExperience = moveModule(
      'skill_specialties',
      ['project_experience', 'work_experience', 'internship_experience', 'edu_background'],
      'after'
    );
    if (afterExperience && orderKey(afterExperience) !== originalKey) {
      variants.push({ name: 'skills-after-experience', modules: afterExperience });
    }
    const beforeEducation = moveModule(
      'skill_specialties',
      ['edu_background', 'work_experience', 'project_experience'],
      'before'
    );
    if (beforeEducation && orderKey(beforeEducation) !== originalKey) {
      variants.push({ name: 'skills-before-education', modules: beforeEducation });
    }
  }
  const swappedCampus = swapModules('campus_experience', 'internship_experience');
  if (swappedCampus && orderKey(swappedCampus) !== originalKey) {
    variants.push({ name: 'campus-internship-swapped', modules: swappedCampus });
  }
  if (!variants.length) return { page: pageName, variant: 'standard' };
  const chosen = variants[seed % variants.length];
  template.componentsTree = chosen.modules;
  return { page: pageName, variant: chosen.name };
}

function applyLayoutVariation(template: any, preset: any) {
  const pageName = template.props?.pageName || 'BasePage';
  if (pageName !== 'LeftRightPage') {
    return applySingleColumnOrderVariation(template, preset);
  }
  if (!Array.isArray(template.customCss)) {
    return { page: pageName, variant: 'standard' };
  }
  const left = template.customCss.find((entry: any) => entry?.prop === 'left');
  const right = template.customCss.find((entry: any) => entry?.prop === 'right');
  if (!left?.css || !right?.css) {
    return { page: pageName, variant: 'standard' };
  }
  const ai = Math.max(0, archetypeList.findIndex((item: any) => item.id === preset.archetypeId));
  const pi = Math.max(0, paletteList.findIndex((item: any) => item.id === preset.paletteId));
  const ti = Math.max(0, typographyList.findIndex((item: any) => item.id === preset.typographyId));
  const pageWidth = Number(template.css?.width) || 820;
  const sidebarWidths = [256, 282, 300, 318];
  const sidebarWidth = sidebarWidths[(ai * 3 + pi * 5 + ti * 2 + 1) % sidebarWidths.length];
  const mirror = (ai + pi + ti) % 2 === 0;
  const contentWidth = pageWidth - sidebarWidth;

  left.css.width = sidebarWidth;
  left.css.position = left.css.position || 'absolute';
  left.css.top = left.css.top ?? 0;
  left.css.height = left.css.height || '100%';
  right.css.width = contentWidth;
  right.css.height = right.css.height || '100%';
  const rightMargin = { top: 0, right: 0, bottom: 0, left: 0, ...(right.css.margin || {}) };
  if (mirror) {
    left.css.right = 0;
    delete left.css.left;
    rightMargin.left = 0;
    rightMargin.right = sidebarWidth;
  } else {
    left.css.left = 0;
    delete left.css.right;
    rightMargin.left = sidebarWidth;
    rightMargin.right = 0;
  }
  right.css.margin = rightMargin;
  return {
    page: pageName,
    variant: mirror ? 'right-sidebar' : 'left-sidebar',
    sidebar_side: mirror ? 'right' : 'left',
    sidebar_width: sidebarWidth,
    content_width: contentWidth
  };
}

/* ----------------------------- AI 原创版式设计 ----------------------------- */

export type StudioLayoutDesign = {
  headerStyle: 'band' | 'split' | 'ribbon' | 'card' | 'minimal' | 'outline';
  titleStyle: 'bar' | 'pill' | 'underline' | 'boxed' | 'minimal' | 'editorial';
  surfaceStyle: 'paper' | 'cards' | 'outline' | 'tinted' | 'rail';
  backgroundStyle: 'plain' | 'tinted' | 'wash' | 'gradient' | 'bandtop';
  density: 'compact' | 'balanced' | 'relaxed';
  sectionOrder: string[];
  layoutName?: string;
};

const STUDIO_HEADER_STYLES = ['band', 'split', 'ribbon', 'card', 'minimal', 'outline'];
const STUDIO_TITLE_STYLES = ['bar', 'pill', 'underline', 'boxed', 'minimal', 'editorial'];
const STUDIO_SURFACE_STYLES = ['paper', 'cards', 'outline', 'tinted', 'rail'];
const STUDIO_BACKGROUND_STYLES = ['plain', 'tinted', 'wash', 'gradient', 'bandtop'];
const STUDIO_DENSITIES = ['compact', 'balanced', 'relaxed'];

const STUDIO_SECTION_ALIASES: Record<string, string> = {
  base_info: 'base_info',
  '基本信息': 'base_info',
  '个人信息': 'base_info',
  resume_title: 'resume_title',
  '简历标题': 'resume_title',
  job_intention: 'job_intention',
  '求职意向': 'job_intention',
  edu_background: 'edu_background',
  '教育背景': 'edu_background',
  '教育经历': 'edu_background',
  work_experience: 'work_experience',
  '工作经历': 'work_experience',
  '工作经验': 'work_experience',
  project_experience: 'project_experience',
  '项目经历': 'project_experience',
  '项目经验': 'project_experience',
  internship_experience: 'internship_experience',
  '实习经历': 'internship_experience',
  '实习经验': 'internship_experience',
  campus_experience: 'campus_experience',
  '校园经历': 'campus_experience',
  '校园经验': 'campus_experience',
  skill_specialties: 'skill_specialties',
  '技能特长': 'skill_specialties',
  '专业技能': 'skill_specialties',
  '技能': 'skill_specialties',
  awards: 'awards',
  '荣誉奖项': 'awards',
  '获奖经历': 'awards',
  '奖项': 'awards',
  hobbies: 'hobbies',
  '兴趣爱好': 'hobbies',
  self_evaluation: 'self_evaluation',
  '自我评价': 'self_evaluation',
  works_display: 'works_display',
  '作品展示': 'works_display',
  '作品集': 'works_display'
};

export function normalizeStudioLayoutDesign(raw: any): StudioLayoutDesign | null {
  if (!raw || typeof raw !== 'object') return null;
  const pick = (value: any, allowed: string[], fallback: string) => {
    const text = String(value ?? '').trim().toLowerCase();
    return allowed.includes(text) ? text : fallback;
  };
  const orderSource = Array.isArray(raw.sectionOrder)
    ? raw.sectionOrder
    : typeof raw.sectionOrder === 'string'
      ? raw.sectionOrder.split(/[,，、\s]+/)
      : [];
  const sectionOrder: string[] = [];
  for (const token of orderSource) {
    const text = String(token ?? '').trim();
    const normalized = STUDIO_SECTION_ALIASES[text.toLowerCase()] || STUDIO_SECTION_ALIASES[text];
    if (normalized && !sectionOrder.includes(normalized)) sectionOrder.push(normalized);
  }
  return {
    headerStyle: pick(raw.headerStyle, STUDIO_HEADER_STYLES, 'band') as StudioLayoutDesign['headerStyle'],
    titleStyle: pick(raw.titleStyle, STUDIO_TITLE_STYLES, 'bar') as StudioLayoutDesign['titleStyle'],
    surfaceStyle: pick(raw.surfaceStyle, STUDIO_SURFACE_STYLES, 'paper') as StudioLayoutDesign['surfaceStyle'],
    backgroundStyle: pick(raw.backgroundStyle, STUDIO_BACKGROUND_STYLES, 'plain') as StudioLayoutDesign['backgroundStyle'],
    density: pick(raw.density, STUDIO_DENSITIES, 'balanced') as StudioLayoutDesign['density'],
    sectionOrder: sectionOrder.slice(0, 12),
    layoutName: String(raw.layoutName || '').trim().slice(0, 40)
  };
}

export const STUDIO_LAYOUT_LABELS = {
  header: {
    band: '色带页眉',
    split: '撞色分割页眉',
    ribbon: '斜切飘带页眉',
    card: '卡片页眉',
    minimal: '极简页眉',
    outline: '描边页眉'
  },
  title: {
    bar: '色块标签标题',
    pill: '胶囊标题',
    underline: '下划线标题',
    boxed: '盒式标题',
    minimal: '极简标题',
    editorial: '杂志感标题'
  },
  surface: {
    paper: '纯纸面',
    cards: '独立卡片',
    outline: '线性分隔',
    tinted: '柔色面板',
    rail: '侧栏饰条'
  },
  background: {
    plain: '素色',
    tinted: '淡彩底',
    wash: '柔和晕染',
    gradient: '对角渐变',
    bandtop: '顶部色带'
  },
  density: {
    compact: '紧凑',
    balanced: '均衡',
    relaxed: '舒展'
  }
} as const;

function studioHexToRgb(hex: string) {
  const text = String(hex || '').replace('#', '').trim();
  const full = text.length === 3 ? text.split('').map((c) => c + c).join('') : text;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16)
  };
}

function studioMix(a: string, b: string, t: number): string {
  const ca = studioHexToRgb(a);
  const cb = studioHexToRgb(b);
  if (!ca || !cb) return a || b;
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(ca.r + (cb.r - ca.r) * t)}${toHex(ca.g + (cb.g - ca.g) * t)}${toHex(ca.b + (cb.b - ca.b) * t)}`;
}

function studioAlpha(hex: string, alpha: number): string {
  const rgb = studioHexToRgb(hex);
  if (!rgb) return `rgba(15, 23, 42, ${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

function cleanWorksForStudio(works: any): any[] {
  if (!Array.isArray(works)) return [];
  const sanitizeText = (value: any) =>
    String(value ?? '')
      .replace(/\[?function\s+\w+\s*\]?\(?\[?native code\]?\)?/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  const sanitizeLink = (value: any) => {
    const text = String(value ?? '').trim();
    if (!text || /function|native code|javascript:|data:/i.test(text)) return '';
    if (!/^https?:\/\/[^\s]+$/i.test(text)) return '';
    return text;
  };
  return works
    .map((item: any) => ({
      ...item,
      worksName: sanitizeText(item?.worksName ?? item?.name),
      worksIntroduce: sanitizeText(item?.worksIntroduce ?? item?.description),
      worksLink: sanitizeLink(item?.worksLink ?? item?.link)
    }))
    .filter((item: any) => {
      const placeholderName =
        !item.worksName || /^代表作品\s*\/\s*(方法沉淀|分享)$/.test(item.worksName);
      if (placeholderName && !item.worksIntroduce && !item.worksLink) return false;
      return Boolean(item.worksName || item.worksIntroduce || item.worksLink);
    })
    .slice(0, 4);
}

function hasMeaningfulWorks(content: any): boolean {
  const works = cleanWorksForStudio(content?.works);
  return works.some((item: any) => {
    const name = String(item.worksName || '').trim();
    const intro = String(item.worksIntroduce || '').trim();
    const link = String(item.worksLink || '').trim();
    if (link) return true;
    if (intro.length >= 6) return true;
    if (name && !/^代表作品(\s*\/\s*(方法沉淀|分享))?$/.test(name) && name.length >= 4) return true;
    return false;
  });
}

function getPageNameOf(template: any): string {
  return String(template?.props?.pageName || 'BasePage');
}

function getDominantModuleSuffix(modules: any[]): string {
  const counts = new Map<string, number>();
  for (const module of modules || []) {
    if (!module || module.category === 'base_info' || module.category === 'custom') continue;
    const matched = /_(\d+)$/.exec(String(module.componentName || ''));
    if (!matched) continue;
    counts.set(matched[1], (counts.get(matched[1]) || 0) + 1);
  }
  let best = '';
  let max = 0;
  counts.forEach((count, suffix) => {
    if (count > max) {
      max = count;
      best = suffix;
    }
  });
  return best;
}

function buildDonorModuleIndex(baseMap: Record<string, any>, pageName: string, preferredSuffix: string) {
  const donors = new Map<string, any[]>();
  const entries: Array<{ category: string; module: any; score: number }> = [];
  const isCompatiblePage = (targetPage: string) =>
    pageName === 'LeftRightPage' ? targetPage === 'LeftRightPage' : targetPage !== 'LeftRightPage';
  Object.values(baseMap || {}).forEach((template: any) => {
    const targetPage = getPageNameOf(template);
    if (!isCompatiblePage(targetPage)) return;
    for (const module of template?.componentsTree || []) {
      if (!module?.componentName || !module?.category) continue;
      if (module.category === 'custom' || module.category === 'base_info') continue;
      const matched = /_(\d+)$/.exec(String(module.componentName));
      const suffix = matched?.[1] || '';
      entries.push({
        category: module.category,
        module,
        score: preferredSuffix && suffix === preferredSuffix ? 0 : 1
      });
    }
  });
  entries.sort((a, b) => a.score - b.score);
  entries.forEach((entry) => {
    if (!donors.has(entry.category)) donors.set(entry.category, []);
    donors.get(entry.category)!.push(entry.module);
  });
  return donors;
}

function buildSectionAvailability(content: any, years: number) {
  const hasList = (value: any) => Array.isArray(value) && value.length > 0;
  const availability: Record<string, boolean> = {
    base_info: true,
    resume_title: false,
    job_intention: Boolean(
      content?.jobIntention &&
        Object.values(content.jobIntention).some((value: any) => String(value ?? '').trim())
    ),
    edu_background: hasList(content?.education),
    work_experience: hasList(content?.work),
    project_experience: hasList(content?.projects),
    internship_experience: hasList(content?.internships),
    campus_experience: hasList(content?.campus),
    skill_specialties: hasList(content?.skills),
    awards: hasList(content?.awards),
    hobbies: Boolean(String(content?.hobbies ?? '').trim()),
    self_evaluation: Boolean(String(content?.selfEvaluation ?? '').trim()),
    works_display: hasMeaningfulWorks(content)
  };
  const workYears = Number(content?.workService ?? years);
  if (Number.isFinite(workYears) && workYears >= 2 && availability.work_experience) {
    // 有多年工作经验时优先展示工作与项目，避免把校园/实习经历放在显眼位置
    availability.campus_experience = false;
    availability.internship_experience = false;
  }
  return availability;
}

const STUDIO_SENIOR_ORDER = [
  'work_experience',
  'project_experience',
  'edu_background',
  'skill_specialties',
  'awards',
  'self_evaluation',
  'works_display'
];
const STUDIO_CAMPUS_ORDER = [
  'edu_background',
  'internship_experience',
  'campus_experience',
  'project_experience',
  'skill_specialties',
  'awards',
  'self_evaluation',
  'works_display'
];

function resolveStudioSectionOrder(
  design: StudioLayoutDesign,
  content: any,
  years: number,
  pageName: string
): string[] {
  const availability = buildSectionAvailability(content, years);
  const workYears = Number(content?.workService ?? years) || years;
  const normalizeToken = (token: any) => {
    const text = String(token ?? '').trim();
    return STUDIO_SECTION_ALIASES[text.toLowerCase()] || STUDIO_SECTION_ALIASES[text] || '';
  };
  const order: string[] = ['base_info'];
  const push = (category: string) => {
    if (!category || category === 'resume_title' || category === 'base_info') return;
    if (!availability[category] || order.includes(category)) return;
    order.push(category);
  };
  design.sectionOrder.forEach((token) => push(normalizeToken(token)));

  const ensure = (category: string) => {
    if (availability[category] && !order.includes(category)) order.push(category);
  };
  ensure('job_intention');
  if (availability.edu_background) ensure('edu_background');
  if (workYears >= 2 && availability.work_experience) {
    ensure('work_experience');
    ensure('project_experience');
  }
  if (workYears <= 1) {
    ensure('internship_experience');
    ensure('campus_experience');
    ensure('project_experience');
  }
  ensure('skill_specialties');
  ensure('self_evaluation');

  const fallbackOrder = workYears >= 2 ? STUDIO_SENIOR_ORDER : STUDIO_CAMPUS_ORDER;
  for (const category of fallbackOrder) {
    if (order.length >= 7) break;
    ensure(category);
  }

  // 求职意向紧随基本信息，其余保持模型给出的阅读顺序
  if (order.includes('job_intention')) {
    const rest = order.filter((item) => item !== 'base_info' && item !== 'job_intention');
    order.splice(0, order.length, 'base_info', 'job_intention', ...rest);
  }

  const maxModules = pageName === 'LeftRightPage' ? 9 : 8;
  const optional = new Set(['hobbies', 'awards', 'works_display', 'self_evaluation']);

  // 根据年限重排核心模块顺序：资深优先工作/项目，应届优先教育/实习/项目/校园
  if (workYears >= 2) {
    const core = ['work_experience', 'project_experience'].filter((item) => availability[item]);
    const base = ['base_info'];
    if (order.includes('job_intention')) base.push('job_intention');
    const rest = order.filter(
      (item) => !base.includes(item) && !core.includes(item)
    );
    order.splice(0, order.length, ...base, ...core.filter((item) => !base.includes(item)), ...rest);
  } else if (workYears <= 1) {
    const core = ['edu_background', 'internship_experience', 'project_experience', 'campus_experience'].filter(
      (item) => availability[item]
    );
    const base = ['base_info'];
    if (order.includes('job_intention')) base.push('job_intention');
    const rest = order.filter(
      (item) => !base.includes(item) && !core.includes(item)
    );
    order.splice(0, order.length, ...base, ...core, ...rest);
  }

  while (order.length > maxModules) {
    let removed = false;
    for (let i = order.length - 1; i >= 0; i -= 1) {
      if (optional.has(order[i])) {
        order.splice(i, 1);
        removed = true;
        break;
      }
    }
    if (!removed) order.pop();
  }
  return order;
}

function defaultLayoutForCategory(category: string): 'left' | 'right' {
  return ['base_info', 'job_intention', 'skill_specialties', 'awards', 'hobbies', 'self_evaluation'].includes(
    category
  )
    ? 'left'
    : 'right';
}

function rebuildComposition(
  template: any,
  baseMap: Record<string, any>,
  content: any,
  design: StudioLayoutDesign,
  years: number
) {
  const pageName = getPageNameOf(template);
  const originalModules = Array.isArray(template.componentsTree) ? template.componentsTree : [];
  if (!originalModules.length) return;
  const order = resolveStudioSectionOrder(design, content, years, pageName);
  const existingByCategory = new Map<string, any>();
  originalModules.forEach((module: any) => {
    if (!module || !module.category || module.category === 'custom') return;
    if (!existingByCategory.has(module.category)) existingByCategory.set(module.category, module);
  });
  const donorIndex = buildDonorModuleIndex(baseMap, pageName, getDominantModuleSuffix(originalModules));
  const picked: any[] = [];
  const usedComponentNames = new Set<string>();
  for (const category of order) {
    const existing = existingByCategory.get(category);
    let chosen: any = existing ? clone(existing) : null;
    if (!chosen) {
      const donors = donorIndex.get(category) || [];
      const donor = donors.find((item: any) => !usedComponentNames.has(item.componentName)) || donors[0];
      if (donor) chosen = clone(donor);
    }
    if (!chosen) continue;
    if (usedComponentNames.has(chosen.componentName) && chosen.category !== 'skill_specialties') {
      // 同一组件在模板中最多出现一次，避免重复渲染
      continue;
    }
    usedComponentNames.add(chosen.componentName);
    if (pageName === 'LeftRightPage') {
      const layout =
        existing?.customProps?.layout || chosen.customProps?.layout || defaultLayoutForCategory(category);
      chosen.customProps = { ...(chosen.customProps || {}), layout };
    }
    picked.push(chosen);
  }
  if (!picked.length) return;

  const customModules = originalModules.filter((module: any) => module?.category === 'custom').map(clone);
  template.componentsTree = [...customModules, ...picked];
}

function findCustomCssEntry(module: any, prop: string) {
  return (module?.customCss || []).find((entry: any) => entry && entry.prop === prop);
}

function applyCustomCss(module: any, prop: string, css: Record<string, any>) {
  const entry = findCustomCssEntry(module, prop);
  if (!entry) return null;
  entry.css = { ...(entry.css || {}), ...css };
  return entry;
}

function px4(top: number, right: number, bottom: number, left: number) {
  return { top, right, bottom, left };
}

function fullBorder(width: number) {
  return { top: width, right: width, bottom: width, left: width };
}

function applySectionTitleDesign(
  module: any,
  style: StudioLayoutDesign['titleStyle'],
  palette: Record<string, string>,
  density: number,
  horizontalRoot = false,
  onDark = false
) {
  const titleEntry = findCustomCssEntry(module, 'moduleTitle');
  const fontEntry = findCustomCssEntry(module, 'moduleTitleFont');
  if (!titleEntry && !fontEntry) return;
  const primary = palette.primary;
  const primaryDark = palette.primaryDark;
  const accent = palette.accent;
  const titleText = onDark ? '#f8f7ef' : primaryDark;
  const subtleLine = onDark ? studioAlpha('#ffffff', 0.28) : studioAlpha(primary, 0.18);
  const strongLine = onDark ? studioAlpha('#ffffff', 0.5) : studioAlpha(primary, 0.24);
  const gap = horizontalRoot ? 0 : Math.round(10 * density);
  const fontSize = style === 'editorial' ? 18 : style === 'minimal' ? 16.5 : 16;

  applyCustomCss(module, 'moduleTitle', {
    background: 'none',
    backgroundColor: 'transparent',
    color: titleText,
    borderStyle: 'solid',
    borderColor: strongLine,
    padding: px4(0, 0, 0, 0),
    margin: px4(0, 0, gap, 0)
  });

  applyCustomCss(module, 'moduleTitleFont', {
    background: 'none',
    backgroundColor: 'transparent',
    color: titleText,
    display: 'flex',
    alignItems: 'center',
    fontSize,
    fontWeight: 700,
    lineHeight: 1.35,
    letterSpacing: 0.4,
    padding: px4(0, 0, 0, 0),
    margin: px4(0, 0, 0, 0),
    borderWidth: fullBorder(0),
    borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 }
  });

  if (style === 'bar') {
    applyCustomCss(module, 'moduleTitle', {
      display: 'flex',
      alignItems: 'center',
      height: '32px',
      width: horizontalRoot ? 'auto' : '100%',
      borderWidth: fullBorder(0),
      padding: px4(0, 0, 0, 0),
      margin: horizontalRoot ? px4(0, 14, 0, 0) : px4(0, 0, gap, 0)
    });
    applyCustomCss(module, 'moduleTitleFont', {
      background: onDark ? '#f8f7ef' : primary,
      backgroundColor: onDark ? '#f8f7ef' : primary,
      color: onDark ? primaryDark : '#ffffff',
      width: 'auto',
      height: '28px',
      fontSize: Math.round(fontSize * 0.95),
      fontWeight: 700,
      letterSpacing: 0.8,
      borderRadius: { topLeft: 6, topRight: 10, bottomLeft: 0, bottomRight: 0 },
      padding: px4(0, 13, 0, 13),
      margin: px4(0, 9, 0, 0)
    });
    if (findCustomCssEntry(module, 'moduleTitleRightLine')) {
      applyCustomCss(module, 'moduleTitleRightLine', {
        display: horizontalRoot ? 'none' : 'block',
        flex: 1,
        height: '2px',
        background: subtleLine,
        borderWidth: fullBorder(0),
        margin: px4(0, 0, 0, 8),
        padding: px4(0, 0, 0, 0)
      });
    }
  } else if (style === 'pill') {
    applyCustomCss(module, 'moduleTitle', {
      display: 'flex',
      alignItems: 'center',
      height: 'auto',
      width: horizontalRoot ? 'auto' : '100%',
      borderWidth: fullBorder(0),
      padding: px4(0, 0, 0, 0),
      margin: horizontalRoot ? px4(0, 14, 0, 0) : px4(0, 0, gap, 0)
    });
    applyCustomCss(module, 'moduleTitleFont', {
      background: studioMix(palette.paper, primary, 0.12),
      backgroundColor: studioMix(palette.paper, primary, 0.12),
      color: primaryDark,
      width: 'auto',
      height: '28px',
      fontSize: Math.round(fontSize * 0.94),
      fontWeight: 700,
      letterSpacing: 0.4,
      borderRadius: { topLeft: 999, topRight: 999, bottomLeft: 999, bottomRight: 999 },
      padding: px4(0, 13, 0, 13),
      margin: px4(0, 0, 0, 0)
    });
    if (findCustomCssEntry(module, 'moduleTitleRightLine')) {
      applyCustomCss(module, 'moduleTitleRightLine', {
        display: horizontalRoot ? 'none' : 'block',
        flex: 1,
        height: '1px',
        background: subtleLine,
        borderWidth: fullBorder(0),
        margin: px4(0, 0, 0, 10),
        padding: px4(0, 0, 0, 0)
      });
    }
  } else if (style === 'underline') {
    applyCustomCss(module, 'moduleTitle', {
      display: 'flex',
      alignItems: 'flex-end',
      height: 'auto',
      width: horizontalRoot ? 'auto' : '100%',
      borderStyle: 'solid',
      borderColor: onDark ? '#ffffff' : primary,
      borderWidth: { top: 0, right: 0, bottom: 2, left: 0 },
      padding: px4(0, 0, 0, 0),
      margin: horizontalRoot ? px4(0, 16, 0, 0) : px4(0, 0, gap, 0)
    });
    applyCustomCss(module, 'moduleTitleFont', {
      background: 'none',
      color: titleText,
      width: 'auto',
      height: 'auto',
      fontSize,
      fontWeight: 800,
      letterSpacing: 0.8,
      padding: px4(0, 0, 5, 0),
      borderWidth: fullBorder(0)
    });
    if (findCustomCssEntry(module, 'moduleTitleRightLine')) {
      applyCustomCss(module, 'moduleTitleRightLine', { display: 'none' });
    }
  } else if (style === 'boxed') {
    applyCustomCss(module, 'moduleTitle', {
      display: 'flex',
      alignItems: 'center',
      height: 'auto',
      width: horizontalRoot ? 'auto' : '100%',
      background: studioMix(palette.paper, primary, onDark ? 0.1 : 0.06),
      backgroundColor: studioMix(palette.paper, primary, onDark ? 0.1 : 0.06),
      borderStyle: 'solid',
      borderColor: onDark ? palette.gold : primary,
      borderWidth: { top: 0, right: 0, bottom: 0, left: 4 },
      borderRadius: { topLeft: 4, topRight: 10, bottomLeft: 4, bottomRight: 10 },
      padding: px4(6, 12, 6, 11),
      margin: horizontalRoot ? px4(0, 14, 0, 0) : px4(0, 0, gap, 0)
    });
    applyCustomCss(module, 'moduleTitleFont', {
      background: 'none',
      color: primaryDark,
      width: 'auto',
      height: 'auto',
      fontSize: Math.round(fontSize * 0.95),
      fontWeight: 700,
      letterSpacing: 0.5,
      padding: px4(0, 0, 0, 0)
    });
    if (findCustomCssEntry(module, 'moduleTitleRightLine')) {
      applyCustomCss(module, 'moduleTitleRightLine', {
        display: 'none',
        flex: 1,
        height: '1px',
        background: 'transparent',
        borderWidth: fullBorder(0),
        margin: px4(0, 0, 0, 0)
      });
    }
  } else if (style === 'minimal') {
    applyCustomCss(module, 'moduleTitle', {
      display: 'flex',
      alignItems: 'flex-end',
      height: 'auto',
      width: horizontalRoot ? 'auto' : '100%',
      borderStyle: 'solid',
      borderColor: subtleLine,
      borderWidth: { top: 0, right: 0, bottom: 1, left: 0 },
      padding: px4(0, 0, 0, 0),
      margin: horizontalRoot ? px4(0, 16, 0, 0) : px4(0, 0, gap, 0)
    });
    applyCustomCss(module, 'moduleTitleFont', {
      background: 'none',
      color: titleText,
      width: 'auto',
      height: 'auto',
      fontSize: 16,
      fontWeight: 700,
      letterSpacing: 1.4,
      padding: px4(0, 0, 6, 0),
      borderWidth: fullBorder(0)
    });
    if (findCustomCssEntry(module, 'moduleTitleRightLine')) {
      applyCustomCss(module, 'moduleTitleRightLine', {
        display: horizontalRoot ? 'none' : 'block',
        flex: 1,
        height: '1px',
        background: onDark ? studioAlpha(accent, 0.72) : studioAlpha(accent, 0.34),
        borderWidth: fullBorder(0),
        margin: px4(0, 0, 6, 10),
        padding: px4(0, 0, 0, 0)
      });
    }
  } else if (style === 'editorial') {
    applyCustomCss(module, 'moduleTitle', {
      display: 'flex',
      alignItems: 'center',
      height: 'auto',
      width: horizontalRoot ? 'auto' : '100%',
      background: 'none',
      borderStyle: 'solid',
      borderColor: subtleLine,
      borderWidth: { top: 1, right: 0, bottom: 0, left: 0 },
      padding: px4(horizontalRoot ? 0 : 8, 0, 0, 0),
      margin: horizontalRoot ? px4(0, 16, 0, 0) : px4(0, 0, gap, 0)
    });
    applyCustomCss(module, 'moduleTitleFont', {
      background: 'none',
      color: onDark ? '#ffffff' : palette.ink,
      width: 'auto',
      height: 'auto',
      fontSize: 18,
      fontWeight: 800,
      letterSpacing: 1.1,
      padding: px4(0, 0, 0, 0),
      borderWidth: fullBorder(0)
    });
    if (findCustomCssEntry(module, 'moduleTitleRightLine')) {
      applyCustomCss(module, 'moduleTitleRightLine', {
        display: horizontalRoot ? 'none' : 'block',
        flex: 1,
        height: '1px',
        background: onDark ? studioAlpha(accent, 0.72) : studioAlpha(accent, 0.44),
        borderWidth: fullBorder(0),
        margin: px4(0, 0, 0, 12),
        padding: px4(0, 0, 0, 0)
      });
    }
  }
  if (horizontalRoot) {
    const titleCss = findCustomCssEntry(module, 'moduleTitle')?.css || {};
    const existingRight = Number(titleCss.margin?.right) || 16;
    applyCustomCss(module, 'moduleTitle', {
      width: 'auto',
      height: 'auto',
      margin: px4(0, Math.max(existingRight, 12), 0, 0)
    });
    if (findCustomCssEntry(module, 'moduleTitleRightLine')) {
      applyCustomCss(module, 'moduleTitleRightLine', { display: 'none' });
    }
  }
  if (findCustomCssEntry(module, 'moduleTitleIcon')) {
    applyCustomCss(module, 'moduleTitleIcon', {
      background: style === 'pill' || style === 'boxed' ? studioMix(palette.paper, primary, 0.16) : primary,
      backgroundColor: style === 'pill' || style === 'boxed' ? studioMix(palette.paper, primary, 0.16) : primary,
      color: style === 'pill' || style === 'boxed' ? primaryDark : '#ffffff'
    });
  }
}

function moduleHasBackgroundArtwork(module: any): boolean {
  const css = module?.css || {};
  const bg = String(css.backgroundPath || '') + ' ' + String(css.background || '');
  return Boolean(css.backgroundPath) || /url\(/i.test(bg) || /gradient\(/i.test(bg);
}

function applyModuleSurfaceDesign(
  module: any,
  design: StudioLayoutDesign,
  palette: Record<string, string>,
  density: number
) {
  if (!module?.css) return;
  if (module.category === 'custom') return;
  const surface = design.surfaceStyle;
  const gap = Math.round((surface === 'cards' ? 12 : surface === 'outline' ? 13 : 11) * density);
  const hasArtwork = moduleHasBackgroundArtwork(module);
  const width = module.css.width || '100%';

  if (surface === 'paper') {
    if (!hasArtwork) {
      module.css.background = 'transparent';
      module.css.backgroundColor = 'transparent';
    }
    module.css.margin = { ...(module.css.margin || px4(0, 0, 0, 0)), bottom: gap };
    return;
  }

  if (surface === 'cards') {
    module.css.background = palette.surfaceCard || '#ffffff';
    module.css.backgroundColor = palette.surfaceCard || '#ffffff';
    module.css.backgroundPath = '';
    module.css.borderStyle = 'solid';
    module.css.borderColor = studioAlpha(palette.primary, 0.14);
    module.css.borderWidth = fullBorder(1);
    module.css.borderRadius = { topLeft: 14, topRight: 14, bottomLeft: 14, bottomRight: 14 };
    module.css.boxShadow = `0 6px 18px ${studioAlpha(palette.ink, 0.08)}`;
    module.css.width = width;
    module.css.padding = px4(
      Math.round(13 * density),
      Math.round(16 * density),
      Math.round(13 * density),
      Math.round(16 * density)
    );
    module.css.margin = px4(0, 0, gap, 0);
    module.css.overflow = 'hidden';
    return;
  }

  if (surface === 'tinted') {
    const tint = studioMix(palette.paper, palette.primary, 0.07);
    module.css.background = hasArtwork ? module.css.background : tint;
    module.css.backgroundColor = hasArtwork ? module.css.backgroundColor : tint;
    module.css.borderStyle = 'solid';
    module.css.borderColor = studioAlpha(palette.primary, 0.22);
    module.css.borderWidth = { top: 0, right: 0, bottom: 0, left: 3 };
    module.css.borderRadius = { topLeft: 0, topRight: 10, bottomLeft: 0, bottomRight: 10 };
    module.css.boxShadow = 'none';
    module.css.width = width;
    if (!hasArtwork) {
      module.css.padding = px4(
        Math.round(12 * density),
        Math.round(15 * density),
        Math.round(12 * density),
        Math.round(15 * density)
      );
    }
    module.css.margin = px4(0, 0, gap, 0);
    return;
  }

  if (surface === 'outline') {
    module.css.background = hasArtwork ? module.css.background : 'transparent';
    module.css.backgroundColor = hasArtwork ? module.css.backgroundColor : 'transparent';
    module.css.borderStyle = 'solid';
    module.css.borderColor = studioAlpha(palette.primary, 0.18);
    module.css.borderWidth = { top: 0, right: 0, bottom: 1, left: 0 };
    module.css.borderRadius = { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 };
    module.css.boxShadow = 'none';
    if (!hasArtwork) {
      module.css.padding = px4(
        0,
        Math.round(4 * density),
        Math.round(12 * density),
        Math.round(4 * density)
      );
    }
    module.css.margin = px4(0, 0, gap, 0);
    return;
  }

  if (surface === 'rail') {
    // 侧栏饰条由页面背景承担，模块保持通透，仅强化留白与间距
    if (!hasArtwork) {
      module.css.background = 'transparent';
      module.css.backgroundColor = 'transparent';
    }
    module.css.boxShadow = 'none';
    module.css.margin = px4(0, 0, gap, 0);
  }
}

function applyHeaderDesign(
  module: any,
  design: StudioLayoutDesign,
  palette: Record<string, string>,
  density: number
) {
  if (!module?.css) return;
  const headerStyle = design.headerStyle;
  const primary = palette.primary;
  const primaryDark = palette.primaryDark;
  const accent = palette.accent;
  const paper = palette.paper;
  const ink = palette.ink;
  const body = palette.body;
  const isDarkStyle = headerStyle === 'band' || headerStyle === 'split' || headerStyle === 'ribbon';
  const baseInfo13 = module.componentName === 'BaseInfo_13' || findCustomCssEntry(module, 'topBgcStyle');
  const baseInfo14 = module.componentName === 'BaseInfo_14';
  const baseInfo2 = module.componentName === 'BaseInfo_2';
  const baseInfo5 = module.componentName === 'BaseInfo_5';
  const baseInfo4 = module.componentName === 'BaseInfo_4';
  const baseInfo10 = module.componentName === 'BaseInfo_10';

  if (baseInfo13) {
    const topBgCss = findCustomCssEntry(module, 'topBgcStyle')?.css || {};
    if (isDarkStyle) {
      let background = `linear-gradient(120deg, ${primary} 0%, ${primaryDark} 100%)`;
      let height = 112;
      if (headerStyle === 'split') {
        background = `linear-gradient(100deg, ${primaryDark} 0%, ${primaryDark} 46%, ${primary} 56%, ${studioMix(primary, accent, 0.28)} 100%)`;
        height = 116;
      } else if (headerStyle === 'ribbon') {
        background = `linear-gradient(118deg, ${primaryDark} 0%, ${primaryDark} 32%, ${primary} 32%, ${primary} 70%, ${studioMix(primary, accent, 0.34)} 70%, ${studioMix(primary, accent, 0.34)} 100%)`;
        height = 120;
      }
      applyCustomCss(module, 'topBgcStyle', {
        ...topBgCss,
        width: '100%',
        height,
        background,
        backgroundColor: primary,
        backgroundPath: '',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 0,
        borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 }
      });
      applyCustomCss(module, 'name', { color: '#ffffff', fontWeight: 700, letterSpacing: 1 });
      applyCustomCss(module, 'abstract', { color: studioAlpha('#ffffff', 0.86), fontWeight: 500 });
      applyCustomCss(module, 'userBaseInfo', { color: studioMix(body, ink, 0.35) });
      module.css.background = '#ffffff';
      module.css.backgroundColor = '#ffffff';
    } else if (headerStyle === 'card') {
      applyCustomCss(module, 'topBgcStyle', {
        ...topBgCss,
        width: '100%',
        height: '100%',
        background: studioMix(paper, primary, 0.06),
        backgroundColor: studioMix(paper, primary, 0.06),
        backgroundPath: '',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 0,
        borderRadius: { topLeft: 12, topRight: 12, bottomLeft: 12, bottomRight: 12 }
      });
      applyCustomCss(module, 'name', { color: primaryDark, fontWeight: 700 });
      applyCustomCss(module, 'abstract', { color: body });
      applyCustomCss(module, 'userBaseInfo', { color: body });
      module.css.background = studioMix(paper, primary, 0.06);
      module.css.backgroundColor = studioMix(paper, primary, 0.06);
    } else if (headerStyle === 'minimal') {
      applyCustomCss(module, 'topBgcStyle', {
        ...topBgCss,
        background: 'none',
        backgroundColor: 'transparent',
        backgroundPath: '',
        height: 0,
        width: '100%',
        top: 0,
        left: 0
      });
      applyCustomCss(module, 'name', { color: primaryDark, fontWeight: 700, letterSpacing: 1.2 });
      applyCustomCss(module, 'abstract', { color: body });
      applyCustomCss(module, 'userBaseInfo', { color: body });
      module.css.background = 'transparent';
      module.css.backgroundColor = 'transparent';
      module.css.borderStyle = 'solid';
      module.css.borderColor = studioAlpha(primary, 0.24);
      module.css.borderWidth = { top: 0, right: 0, bottom: 2, left: 0 };
    } else {
      // outline
      applyCustomCss(module, 'topBgcStyle', {
        ...topBgCss,
        background: studioMix(paper, primary, 0.08),
        backgroundColor: studioMix(paper, primary, 0.08),
        backgroundPath: '',
        width: '100%',
        height: '100%',
        top: 0,
        left: 0,
        zIndex: 0,
        borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 }
      });
      applyCustomCss(module, 'name', { color: primaryDark, fontWeight: 700 });
      applyCustomCss(module, 'abstract', { color: body });
      applyCustomCss(module, 'userBaseInfo', { color: body });
      module.css.background = studioMix(paper, primary, 0.08);
      module.css.backgroundColor = studioMix(paper, primary, 0.08);
      module.css.borderStyle = 'solid';
      module.css.borderColor = primary;
      module.css.borderWidth = { top: 0, right: 0, bottom: 0, left: 5 };
    }
    if (findCustomCssEntry(module, 'avatar')) {
      applyCustomCss(module, 'avatar', {
        borderColor: isDarkStyle ? studioAlpha('#ffffff', 0.5) : studioAlpha(primary, 0.28),
        borderWidth: fullBorder(2),
        borderRadius: { topLeft: 10, topRight: 10, bottomLeft: 10, bottomRight: 10 }
      });
    }
  } else if (baseInfo14) {
    if (isDarkStyle) {
      const background =
        headerStyle === 'split'
          ? `linear-gradient(105deg, ${primaryDark} 0%, ${primaryDark} 48%, ${primary} 56%, ${studioMix(primary, accent, 0.26)} 100%)`
          : `linear-gradient(125deg, ${primary} 0%, ${primaryDark} 100%)`;
      module.css.background = background;
      module.css.backgroundColor = primary;
      applyCustomCss(module, 'name', { color: '#ffffff' });
      applyCustomCss(module, 'abstract', { color: studioAlpha('#ffffff', 0.78) });
      applyCustomCss(module, 'userBaseInfo', { color: studioAlpha('#ffffff', 0.88) });
    } else if (headerStyle === 'minimal') {
      module.css.background = 'transparent';
      module.css.backgroundColor = 'transparent';
      applyCustomCss(module, 'name', { color: primaryDark });
      applyCustomCss(module, 'abstract', { color: body });
      applyCustomCss(module, 'userBaseInfo', { color: body });
      module.css.borderStyle = 'solid';
      module.css.borderColor = studioAlpha(primary, 0.24);
      module.css.borderWidth = { top: 0, right: 0, bottom: 2, left: 0 };
    } else {
      module.css.background = studioMix(paper, primary, 0.08);
      module.css.backgroundColor = studioMix(paper, primary, 0.08);
      applyCustomCss(module, 'name', { color: primaryDark });
      applyCustomCss(module, 'abstract', { color: body });
      applyCustomCss(module, 'userBaseInfo', { color: body });
      module.css.borderStyle = 'solid';
      module.css.borderColor = primary;
      module.css.borderWidth = { top: 0, right: 0, bottom: 0, left: 5 };
    }
  } else if (baseInfo2) {
    if (isDarkStyle) {
      module.css.backgroundPath = '';
      module.css.background =
        headerStyle === 'split'
          ? `linear-gradient(102deg, ${primaryDark} 0%, ${primaryDark} 45%, ${primary} 55%, ${studioMix(primary, accent, 0.28)} 100%)`
          : `linear-gradient(120deg, ${primary} 0%, ${primaryDark} 100%)`;
      applyCustomCss(module, 'name', { color: '#ffffff' });
      applyCustomCss(module, 'abstract', { color: studioAlpha('#ffffff', 0.86) });
      applyCustomCss(module, 'userBaseInfo', { color: '#ffffff' });
    } else {
      module.css.backgroundPath = '';
      module.css.background =
        headerStyle === 'outline' ? studioMix(paper, primary, 0.08) : 'transparent';
      applyCustomCss(module, 'name', { color: primaryDark });
      applyCustomCss(module, 'abstract', { color: body });
      applyCustomCss(module, 'userBaseInfo', { color: body });
      module.css.borderStyle = 'solid';
      module.css.borderColor = studioAlpha(primary, 0.28);
      module.css.borderWidth = headerStyle === 'outline'
        ? { top: 0, right: 0, bottom: 0, left: 5 }
        : { top: 0, right: 0, bottom: 2, left: 0 };
    }
  } else if (baseInfo5 || baseInfo4) {
    const blockBgCss = findCustomCssEntry(module, baseInfo5 ? 'userInfoBlock' : 'userInfoBlock')?.css || {};
    if (isDarkStyle) {
      const bg =
        headerStyle === 'split'
          ? `linear-gradient(102deg, ${primaryDark} 0%, ${primaryDark} 46%, ${primary} 54%, ${studioMix(primary, accent, 0.26)} 100%)`
          : `linear-gradient(125deg, ${primary} 0%, ${primaryDark} 100%)`;
      applyCustomCss(module, 'userInfoBlock', {
        ...blockBgCss,
        background: bg,
        backgroundColor: primary,
        backgroundPath: ''
      });
      applyCustomCss(module, 'name', { color: '#ffffff' });
      applyCustomCss(module, 'abstract', { color: studioAlpha('#ffffff', 0.86) });
      applyCustomCss(module, 'userBaseInfo', { color: baseInfo4 ? studioAlpha('#ffffff', 0.9) : body });
    } else {
      applyCustomCss(module, 'userInfoBlock', {
        ...blockBgCss,
        background: headerStyle === 'outline' ? studioMix(paper, primary, 0.08) : 'transparent',
        backgroundColor: headerStyle === 'outline' ? studioMix(paper, primary, 0.08) : 'transparent',
        backgroundPath: ''
      });
      applyCustomCss(module, 'name', { color: primaryDark });
      applyCustomCss(module, 'abstract', { color: body });
      applyCustomCss(module, 'userBaseInfo', { color: body });
      module.css.borderStyle = 'solid';
      module.css.borderColor = studioAlpha(primary, 0.28);
      module.css.borderWidth = headerStyle === 'outline'
        ? { top: 0, right: 0, bottom: 0, left: 5 }
        : { top: 0, right: 0, bottom: 2, left: 0 };
    }
  } else if (baseInfo10) {
    const boxCss = findCustomCssEntry(module, 'nameAbstractBox')?.css || {};
    if (isDarkStyle) {
      applyCustomCss(module, 'nameAbstractBox', {
        ...boxCss,
        background:
          headerStyle === 'split'
            ? `linear-gradient(102deg, ${primaryDark} 0%, ${primaryDark} 46%, ${primary} 54%, ${studioMix(primary, accent, 0.26)} 100%)`
            : `linear-gradient(125deg, ${primary} 0%, ${primaryDark} 100%)`,
        backgroundColor: primary,
        borderRadius: { topLeft: 8, topRight: 8, bottomLeft: 8, bottomRight: 8 },
        padding: px4(12, 14, 12, 14)
      });
      applyCustomCss(module, 'name', { color: '#ffffff' });
      applyCustomCss(module, 'abstract', { color: studioAlpha('#ffffff', 0.86) });
      applyCustomCss(module, 'userBaseInfo', { color: body });
    } else {
      applyCustomCss(module, 'nameAbstractBox', {
        ...boxCss,
        background:
          headerStyle === 'outline' ? studioMix(paper, primary, 0.08) : 'transparent',
        backgroundColor:
          headerStyle === 'outline' ? studioMix(paper, primary, 0.08) : 'transparent',
        borderStyle: 'solid',
        borderColor: studioAlpha(primary, 0.28),
        borderWidth: headerStyle === 'outline'
          ? { top: 0, right: 0, bottom: 0, left: 5 }
          : { top: 0, right: 0, bottom: 2, left: 0 },
        padding: px4(8, 10, 8, 10)
      });
      applyCustomCss(module, 'name', { color: primaryDark });
      applyCustomCss(module, 'abstract', { color: body });
      applyCustomCss(module, 'userBaseInfo', { color: body });
    }
  } else {
    // 其他浅色/未知底色的页眉：不覆盖背景色，避免与组件自带文字颜色冲突，仅通过描边与线条区分样式
    const subtle = studioAlpha(primary, 0.28);
    if (!moduleHasBackgroundArtwork(module)) {
      module.css.background = 'transparent';
      module.css.backgroundColor = 'transparent';
    }
    module.css.borderStyle = 'solid';
    module.css.borderColor = subtle;
    if (headerStyle === 'minimal') {
      module.css.borderWidth = { top: 0, right: 0, bottom: 2, left: 0 };
    } else if (headerStyle === 'outline') {
      module.css.borderColor = primary;
      module.css.borderWidth = { top: 0, right: 0, bottom: 0, left: 5 };
    } else if (headerStyle === 'card') {
      module.css.borderWidth = fullBorder(1);
      module.css.borderColor = studioAlpha(primary, 0.22);
      module.css.borderRadius = { topLeft: 14, topRight: 14, bottomLeft: 14, bottomRight: 14 };
    } else if (headerStyle === 'split') {
      module.css.borderColor = accent;
      module.css.borderWidth = { top: 0, right: 0, bottom: 3, left: 0 };
    } else if (headerStyle === 'ribbon') {
      module.css.borderColor = primary;
      module.css.borderWidth = { top: 3, right: 0, bottom: 3, left: 0 };
    } else {
      module.css.borderWidth = { top: 0, right: 0, bottom: 3, left: 0 };
    }
  }

  // 页眉与下方模块之间保持清晰间距
  const basePad = module.css.padding && typeof module.css.padding === 'object'
    ? module.css.padding
    : px4(0, 0, 0, 0);
  module.css.margin = {
    ...(module.css.margin || px4(0, 0, 0, 0)),
    bottom: Math.round(12 * density)
  };
  if (design.surfaceStyle === 'cards') {
    module.css.overflow = 'hidden';
    module.css.borderStyle = 'solid';
    module.css.borderColor = studioAlpha(primary, 0.14);
    module.css.borderWidth = fullBorder(1);
    module.css.borderRadius = { topLeft: 14, topRight: 14, bottomLeft: 14, bottomRight: 14 };
    module.css.boxShadow = `0 6px 18px ${studioAlpha(ink, 0.08)}`;
    if (baseInfo13 && !isDarkStyle) {
      module.css.background = studioMix('#ffffff', paper, 0.25);
      module.css.backgroundColor = studioMix('#ffffff', paper, 0.25);
    }
    if (baseInfo13 && isDarkStyle) {
      module.css.padding = {
        ...basePad,
        top: Math.max(Number(basePad.top) || 0, 10),
        right: Math.max(Number(basePad.right) || 0, 16),
        left: Math.max(Number(basePad.left) || 0, 16)
      };
    }
  }
}

function resolveColorLuminance(value: any): number | null {
  const text = String(value || '').trim();
  if (!text || /^none$/i.test(text)) return null;
  const hexMatch = text.match(/#[0-9a-fA-F]{3,8}/);
  if (hexMatch) {
    let hex = hexMatch[0].slice(1);
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
    if (hex.length >= 6) {
      const rgb = studioHexToRgb('#' + hex.slice(0, 6));
      if (rgb) return (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    }
  }
  const rgbMatch = text.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return (
      (0.2126 * Number(rgbMatch[1]) + 0.7152 * Number(rgbMatch[2]) + 0.0722 * Number(rgbMatch[3])) /
      255
    );
  }
  return null;
}

function getColumnBackground(template: any, layout: string): string {
  if (layout !== 'left' && layout !== 'right') return '';
  const entry = (template.customCss || []).find((item: any) => item?.prop === layout);
  return String(entry?.css?.background || entry?.css?.backgroundColor || '');
}

function applyOriginalLayoutDesign(
  template: any,
  design: StudioLayoutDesign,
  palette: Record<string, string>,
  years: number
) {
  const primary = palette.primary || '#1f3a34';
  const primaryDark = palette.primaryDark || primary;
  const accent = palette.accent || '#c26b4a';
  const paper = palette.paper || '#fbf7ef';
  const ink = palette.ink || '#1f2a26';
  const body = palette.body || '#56645e';
  const colors = { primary, primaryDark, accent, paper, ink, body } as any;
  const pageName = getPageNameOf(template);
  const densityFactor = design.density === 'compact' ? 0.82 : design.density === 'relaxed' ? 1.16 : 1;
  const pagePadFactor = design.density === 'compact' ? 0.82 : design.density === 'relaxed' ? 1.16 : 1;

  // 页面级背景（仅使用 html2canvas 与浏览器都稳定的简单渐变）
  let pageBackground = paper;
  if (design.backgroundStyle === 'tinted') {
    pageBackground = `linear-gradient(180deg, ${studioMix(paper, primary, 0.08)} 0%, ${paper} 52%, ${studioMix(paper, accent, 0.06)} 100%)`;
  } else if (design.backgroundStyle === 'wash') {
    pageBackground = `linear-gradient(135deg, ${studioMix(paper, primary, 0.12)} 0%, ${paper} 48%, ${studioMix(paper, accent, 0.12)} 100%)`;
  } else if (design.backgroundStyle === 'gradient') {
    pageBackground = `linear-gradient(145deg, ${studioMix(paper, primary, 0.16)} 0%, ${paper} 46%, ${studioMix(paper, accent, 0.14)} 100%)`;
  } else if (design.backgroundStyle === 'bandtop') {
    pageBackground = `linear-gradient(180deg, ${studioMix(paper, primary, 0.16)} 0%, ${paper} 34%, ${paper} 100%)`;
  }
  if (design.surfaceStyle === 'rail') {
    const start = design.backgroundStyle === 'plain' ? paper : studioMix(paper, primary, 0.1);
    const end = design.backgroundStyle === 'plain' ? paper : studioMix(paper, accent, 0.08);
    pageBackground = `linear-gradient(90deg, ${primary} 0px, ${primary} 10px, ${start} 10px, ${end} 100%)`;
  }
  template.css = { ...(template.css || {}) };
  template.css.background = pageBackground;
  template.css.backgroundColor = paper;
  template.css.backgroundPath = '';
  template.css.backgroundRepeat = '';
  template.css.themeColor = primary;

  const basePad =
    template.css.padding && typeof template.css.padding === 'object'
      ? template.css.padding
      : px4(0, 0, 0, 0);
  const isTwoColumnPage = pageName === 'LeftRightPage';
  if (!isTwoColumnPage && design.surfaceStyle === 'cards') {
    const padX = Math.round(18 * pagePadFactor);
    const padY = Math.round(20 * pagePadFactor);
    template.css.padding = px4(padY, padX, padY + 4, padX);
  } else if (!isTwoColumnPage && design.surfaceStyle === 'rail') {
    template.css.padding = px4(
      Math.max(Number(basePad.top) || 0, Math.round(14 * pagePadFactor)),
      Math.max(Number(basePad.right) || 0, 16),
      Math.max(Number(basePad.bottom) || 0, Math.round(16 * pagePadFactor)),
      Math.max(Number(basePad.left) || 0, 26)
    );
  } else if (!isTwoColumnPage && (design.surfaceStyle === 'tinted' || design.surfaceStyle === 'outline')) {
    template.css.padding = px4(
      Math.max(Number(basePad.top) || 0, Math.round(10 * pagePadFactor)),
      Math.max(Number(basePad.right) || 0, 14),
      Math.max(Number(basePad.bottom) || 0, Math.round(12 * pagePadFactor)),
      Math.max(Number(basePad.left) || 0, 14)
    );
  }

  const surfacePalette = {
    ...colors,
    surfaceCard: studioMix('#ffffff', paper, 0.25)
  };

  const modules = template.componentsTree || [];
  for (const module of modules) {
    if (!module || !module.css) continue;
    if (module.category === 'custom') continue;
    if (module.category === 'base_info') {
      applyHeaderDesign(module, design, surfacePalette, densityFactor);
      continue;
    }
    const horizontalRoot =
      String(module.css.flexDirection || '').toLowerCase() === 'row' &&
      /flex/i.test(String(module.css.display || ''));
    let onDark = false;
    if (pageName === 'LeftRightPage') {
      const columnLayout = String(module.customProps?.layout || '');
      const luminance = resolveColorLuminance(getColumnBackground(template, columnLayout));
      onDark = luminance !== null && luminance < 0.5;
    }
    applySectionTitleDesign(
      module,
      design.titleStyle,
      surfacePalette,
      densityFactor,
      horizontalRoot,
      onDark
    );
    applyModuleSurfaceDesign(
      module,
      onDark ? { ...design, surfaceStyle: 'rail' } : design,
      surfacePalette,
      densityFactor
    );
  }
  template.props = { ...(template.props || {}) };
  template.props.layoutDesign = design;
  template.props.layoutLabel = [
    STUDIO_LAYOUT_LABELS.header[design.headerStyle],
    STUDIO_LAYOUT_LABELS.title[design.titleStyle],
    STUDIO_LAYOUT_LABELS.surface[design.surfaceStyle],
    STUDIO_LAYOUT_LABELS.background[design.backgroundStyle]
  ].join(' · ');
  return template;
}


function resolveBaseTemplate(baseMap: Record<string, any>, preset: any) {
  const key = preset.baseFile ? `local:${preset.baseFile}` : preset.baseId;
  const cacheKey = key;
  if (baseTemplateCache.has(cacheKey)) return clone(baseTemplateCache.get(cacheKey));
  const found = baseMap?.[key];
  if (!found) {
    throw new Error(`未找到基准模板数据：${key}（${preset.id}）`);
  }
  baseTemplateCache.set(cacheKey, found);
  return clone(found);
}

export interface TemplateStudioGenerateOptions {
  presetId: string;
  contentRole?: string;
  contentYears?: number | string;
  title?: string;
  variantAttempt?: number;
  baseMap?: Record<string, any>;
  paletteOverride?: any;
  contentOverride?: any;
  layoutDesign?: any;
}

export function buildStudioContent(options: {
  contentRole?: string;
  contentYears?: number | string;
  contentOverride?: any;
}) {
  if (options.contentOverride) {
    const content = clone(options.contentOverride);
    if (content && typeof content === 'object' && Array.isArray(content.works)) {
      content.works = cleanWorksForStudio(content.works);
    }
    return content;
  }
  if (options.contentRole) {
    return buildContentFromLibrary({
      roleId: options.contentRole,
      years: options.contentYears
    });
  }
  return clone(defaultContent);
}

export function generateTemplateFromPreset(options: TemplateStudioGenerateOptions) {
  const resolvedId = resolvePresetId(options.presetId);
  const preset = (presets as any)[resolvedId];
  if (!preset) throw new Error(`未找到预设：${options.presetId}`);
  const baseMap = options.baseMap || {};
  const template = resolveBaseTemplate(baseMap, preset);
  const attempt = Math.max(0, Number(options.variantAttempt) || 0);
  const layoutDesign = normalizeStudioLayoutDesign(options.layoutDesign);
  const customPalette = options.paletteOverride && typeof options.paletteOverride === 'object'
    ? options.paletteOverride
    : null;
  const palette = customPalette
    ? { ...preset.palette, ...customPalette }
    : attempt > 0
      ? createVariantPalette(preset.palette, attempt)
      : preset.palette;
  const colorMap = customPalette
    ? buildColorMap(preset.archetypeId, palette)
    : attempt > 0
      ? buildColorMap(preset.archetypeId, palette)
      : preset.colorMap;
  const content = buildStudioContent(options);
  const contentYears = Number(content?.workService ?? options.contentYears) || 0;
  if (layoutDesign) {
    rebuildComposition(template, baseMap, content, layoutDesign, contentYears);
  }
  if (colorMap) recolor(template, createColorMap(colorMap));
  injectContent(template, content);
  applyTypography(template, preset.typography);
  let layoutVariant: any;
  if (layoutDesign) {
    applyOriginalLayoutDesign(template, layoutDesign, palette as any, contentYears);
    const pageName = getPageNameOf(template);
    const label = String(template.props?.layoutLabel || '');
    layoutVariant = {
      page: pageName,
      variant: `ai-${layoutDesign.headerStyle}-${layoutDesign.titleStyle}-${layoutDesign.surfaceStyle}-${layoutDesign.backgroundStyle}`,
      label,
      layoutName: layoutDesign.layoutName || label,
      recipe: layoutDesign
    };
  } else {
    layoutVariant = applyLayoutVariation(template, preset);
  }
  template.id = pairwiseRandomId();
  for (const module of template.componentsTree || []) {
    module.id = moduleRandomId();
  }
  const role = content.targetRole || preset.templatePost || '个人简历';
  const title = String(options.title || preset.templateTitle || `${preset.name}简历模板`).trim();
  template.version = template.version || '1.0.0';
  template.config = { ...(template.config || {}), title: `${content.name || '猫步简历'} - ${role}` };
  template.props = { ...(template.props || {}), title };

  return {
    preset,
    palette,
    typography: preset.typography,
    content,
    layoutVariant,
    template
  };
}

export function formatTemplateJsonSize(template: any): string {
  try {
    const bytes = new Blob([JSON.stringify(template || {})]).size;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  } catch (_) {
    return '-';
  }
}
