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
}

export function buildStudioContent(options: {
  contentRole?: string;
  contentYears?: number | string;
  contentOverride?: any;
}) {
  if (options.contentOverride) {
    return clone(options.contentOverride);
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
  if (colorMap) recolor(template, createColorMap(colorMap));
  const content = buildStudioContent(options);
  injectContent(template, content);
  applyTypography(template, preset.typography);
  const layoutVariant = applyLayoutVariation(template, preset);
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
