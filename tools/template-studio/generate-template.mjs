#!/usr/bin/env node
// 模板预设生成器：基于预设主题 + 内容 JSON 快速生成模板包
// 用法：npm run template:studio -- --list
//       npm run template:studio -- --preset songlan --out doc/templates/my-template
//       npm run template:studio -- --preset classic-ink --content ./my-content.json --render
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import {
  presets,
  presetAliases,
  resolvePresetId,
  createVariantPalette,
  buildColorMap,
  archetypeList,
  paletteList,
  typographyList,
  defaultContent
} from './presets.mjs';
import { scaffoldNewMaterials } from './scaffold-materials.mjs';
import { validateTableTemplateVisibility } from './material-contracts.mjs';
import { assertTemplateIntegrity, validateTemplateIntegrity } from './template-integrity.mjs';
import {
  industries,
  contentRoles,
  experienceOptions,
  buildContentFromLibrary,
  findContentRole,
  findIndustry,
  normalizeYears,
  yearsLabel,
  resolveExperienceOption
} from './content-library.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

function usage() {
  const total = Object.keys(presets).length;
  console.log(`模板预设生成器 Template Studio（${total} 套预设主题 · 自动去重 · 可发布上线）

最简用法（交互式向导，推荐）:
  npm run template:studio
  npm run template:studio -- --interactive

  不带任何参数时会依次引导选择版式、配色、字体风格、内容来源（行业/职业/工作年限内容库、默认内容或 JSON）、
  模板名称、输出目录、是否渲染预览图、是否上传 MinIO / MongoDB，所有步骤按回车即可使用默认值，输入 q 可随时取消。

命令行用法（适合脚本 / 自动化）:
  npm run template:studio -- --list
  npm run template:studio -- --list-contents
  npm run template:studio -- --list --archetype songlan-material --palette pine
  npm run template:studio -- --validate-presets
  npm run template:studio -- --preset <id> --out <目录> [选项]

选项:
  --interactive, -i    强制进入交互式向导（可结合下方参数作为默认值）
  --preset <id>        预设 ID，格式 <版式>-<配色>-<字体>；兼容旧版 <版式>-<配色> 与旧别名
  --out <dir>          输出目录，默认 doc/templates/generated/<preset>-<时间>
  --content <file>     自定义内容 JSON 文件（字段可只写需要覆盖的部分；可与内容库/默认内容合并覆盖）
  --content-role <id>  从行业职业内容库选择职业（如 product / frontend / accountant，可用 --list-contents 查看）
  --content-years <n>  工作年限（如 1 / 2 / 4 / 7 / 12，默认 4；1 对应应届 / 1 年以内）
  --content-industry <id> 内容库行业 ID/名称（未指定职业时取该行业第一个职业）
  --list-contents      列出全部行业 / 职业 / 工作年限档位内容库
  --title <text>       模板市场显示名称（默认读取预设 templateTitle）
  --role <text>        简历标题中的目标岗位（默认 content.targetRole）
  --style <text>       模板风格（默认读取预设）
  --use <text>         模板用途（默认读取预设）
  --industry <text>    所属行业（默认读取预设）
  --post <text>        职位（默认读取预设）
  --no-render          只生成 JSON，不渲染 preview.png / cover.png
  --base-url <url>     渲染时访问的前端地址，默认 http://localhost:8888
  --publish            生成后上传 cover.png 到 MinIO、写入 MongoDB 并同步 ssr-data
  --build-ssr          仅本地执行 npm run build:ssr（一般无需使用；--deploy-frontend 已包含 build:ssr）
  --status <1|3>       --publish 入库状态：1 已通过（默认）/ 3 待审核
  --new-materials      为本次模板生成全新专属物料组件（默认开启）：Vue + schema + customCss + 缩略图 + 注册
  --reuse-materials    不生成新物料，复用现有物料组件（/ --no-new-materials）
  --allow-unpublished-materials  新物料尚未部署前端时仍强制 --publish（不推荐）
  --verify             执行 Template Studio 静态自检（预设 / 基准模板 / 物料 / 缩略图 / 字体 / 脚本），也可用 npm run template:studio:verify
  --verify-runtime     静态自检 + 浏览器运行时自检（全部版式渲染 / 表格显隐 / 字体加载 / PDF 冒烟），需本地 dev server
  --refresh-thumbnails <outDir> 使用本地 dev server 重新渲染指定模板包的新物料缩略图（不改模板 JSON）
  --refresh-preview <outDir> 使用本地 dev server 重新渲染指定模板包的 preview.png / cover.png / preview.html（不改模板 JSON）
  --upload-cover       与 --refresh-preview 联用：重新渲染后将 cover.png 覆盖上传到该模板已发布时的 MinIO 路径（不改 MongoDB / ssr-data）
  --publish-existing <outDir|latest> 发布本地已生成并验证过的模板包（上传 MinIO + 写入 MongoDB + 同步 ssr-data）
  --deploy-frontend    与 --publish-existing 联用：先发布模板，再执行 npm run deploy:local 构建并部署前端（含 build:ssr）
  --runtime            与 --verify 联用：追加浏览器运行时自检
  --list               查看预设总览；可加 --archetype / --palette / --typography / --search 过滤
  --validate-presets   校验全部预设是否互不重复且不与现有模板重复
  -h, --help           显示帮助

说明:
  - 每次生成都会重新生成模板 ID 与模块 ID
  - 默认会为本次模板生成一套全新的专属物料组件（写入 src/views/createTemplate/designer/ 并自动注册）；
    物料名称按分类自动递增（如 BaseInfo_15、WorkExperience_13、ModuleTitle_21），模板 JSON 会引用这些新物料
  - 生成新物料后需要重新构建 / 部署前端，线上模板详情页才能加载新物料；因此 --publish 与新物料同用时默认拒绝，
    可先用 --reuse-materials 发布，或部署前端后加 --allow-unpublished-materials
  - 生成前会计算模板设计指纹，与现有模板 / 已生成模板 / 历史记录比对
  - 如果检测到重复，会自动进行主题色偏移生成「变体」并再次校验，确保不重复
  - 生成结果是标准模板包：template.json / meta.json / README.md / materials.json，渲染成功后附带 preview.png / cover.png
`);
}

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--list') { opts.list = true; continue; }
    if (arg === '--help' || arg === '-h') { opts.help = true; continue; }
    if (arg === '--no-render') { opts.noRender = true; continue; }
    if (arg === '--render') { opts.render = true; continue; }
    if (arg === '--interactive' || arg === '-i') { opts.interactive = true; continue; }
    if (arg === '--publish') { opts.publish = true; continue; }
    if (arg === '--build-ssr') { opts.buildSsr = true; continue; }
    if (arg === '--no-build-ssr') { opts.buildSsr = false; continue; }
    if (arg === '--new-materials') { opts.newMaterials = true; opts.reuseMaterials = false; continue; }
    if (arg === '--reuse-materials' || arg === '--no-new-materials') { opts.reuseMaterials = true; opts.newMaterials = false; continue; }
    if (arg === '--allow-unpublished-materials') { opts.allowUnpublishedMaterials = true; continue; }
    if (arg === '--verify') { opts.verify = true; continue; }
    if (arg === '--verify-runtime') { opts.verify = true; opts.runtime = true; continue; }
    if (arg === '--refresh-thumbnails') {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new Error('参数 --refresh-thumbnails 缺少值');
      opts.refreshThumbnails = value;
      i += 1;
      continue;
    }
    if (arg === '--refresh-preview') {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new Error('参数 --refresh-preview 缺少值');
      opts.refreshPreview = value;
      i += 1;
      continue;
    }
    if (arg === '--upload-cover') {
      opts.uploadCover = true;
      continue;
    }
    if (arg === '--publish-existing') {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new Error('参数 --publish-existing 缺少值');
      opts.publishExisting = value;
      i += 1;
      continue;
    }
    if (arg === '--deploy-frontend') {
      opts.deployFrontend = true;
      continue;
    }
    if (arg === '--runtime') { opts.runtime = true; continue; }
    if (arg === '--list-contents') { opts.listContents = true; continue; }
    if (arg === '--validate-presets') { opts.validatePresets = true; continue; }
    if (arg === '--content-role') {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new Error('参数 --content-role 缺少值');
      opts.contentRole = value;
      i += 1;
      continue;
    }
    if (arg === '--content-years') {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new Error('参数 --content-years 缺少值');
      opts.contentYears = value;
      i += 1;
      continue;
    }
    if (arg === '--content-industry') {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new Error('参数 --content-industry 缺少值');
      opts.contentIndustry = value;
      i += 1;
      continue;
    }
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) {
        throw new Error(`参数 ${arg} 缺少值`);
      }
      opts[key] = value;
      i += 1;
      continue;
    }
    throw new Error(`未知参数: ${arg}`);
  }
  return opts;
}

function deepMerge(base, extra) {
  if (Array.isArray(extra)) return extra;
  if (extra && typeof extra === 'object' && base && typeof base === 'object' && !Array.isArray(base)) {
    const out = { ...base };
    for (const key of Object.keys(extra)) {
      out[key] = deepMerge(base[key], extra[key]);
    }
    return out;
  }
  return extra === undefined ? base : extra;
}

function normalizeColorKey(value) {
  return String(value).trim().replace(/\s+/g, '').toLowerCase();
}

function createColorMap(rawMap = {}) {
  const map = new Map();
  for (const [from, to] of Object.entries(rawMap)) {
    if (!from || !to) continue;
    map.set(normalizeColorKey(from), to);
  }
  return map;
}

function recolor(value, colorMap) {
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

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function setSimpleField(dataSource, key, value) {
  if (value === undefined || value === null) return;
  const field = dataSource[key];
  if (!field || typeof field !== 'object' || !('value' in field)) return;
  if (key === 'name' && field.label !== '姓名') return;
  field.value = value;
}

function setListField(field, values, itemMapper) {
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

function applyItemKeys(target, source) {
  const fieldAliases = {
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
      const texts = lines.map((line) => (typeof line === 'string' ? line : line?.content ?? line?.value ?? ''));
      if (field.type === 'listLi') {
        const sampleItem = Array.isArray(field.value) && field.value[0]
          ? clone(field.value[0])
          : { content: { type: 'textarea', label: '内容', value: '', props: { width: '95%' } } };
        field.value = texts.map((text) => {
          const item = clone(sampleItem);
          if (item.content) item.content.value = text;
          else item.value = text;
          return item;
        });
      } else if (field.type === 'editor') {
        field.value = `<ul>${texts.map((text) => `<li>${text}</li>`).join('')}</ul>`;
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
    } else if (field.value && typeof field.value === 'object' && !Array.isArray(field.value) && typeof value === 'object') {
      field.value = { ...field.value, ...value };
    } else {
      field.value = value;
    }
  }
}

function injectContent(template, content) {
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

    // 简历标题
    if (/^ResumeTitle/.test(name) && ds.title) {
      setSimpleField(ds, 'title', content.resumeTitle || content.name || '猫步简历');
    }

    // 技能：兼容技能进度条和自定义技能列表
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

    // 教育背景
    if (ds.list && /^EduBackground/.test(name) && Array.isArray(content.education)) {
      setListField(ds.list, content.education, applyItemKeys);
    }
    // 工作经验
    if (ds.list && /^WorkExperience/.test(name) && Array.isArray(content.work)) {
      setListField(ds.list, content.work, applyItemKeys);
    }
    // 项目经验
    if (ds.list && /^ProjectExperience/.test(name) && Array.isArray(content.projects)) {
      setListField(ds.list, content.projects, applyItemKeys);
    }
    // 实习经验
    if (ds.list && /^InternshipExperience/.test(name) && Array.isArray(content.internships)) {
      setListField(ds.list, content.internships, applyItemKeys);
    }
    // 校园经历
    if (ds.list && /^CampusExperience/.test(name) && Array.isArray(content.campus)) {
      setListField(ds.list, content.campus, applyItemKeys);
    }
    // 荣誉奖项
    if (ds.list && /^Awards/.test(name) && Array.isArray(content.awards)) {
      setListField(ds.list, content.awards, applyItemKeys);
    }
    // 作品展示
    if (ds.list && /^WorksDisplay/.test(name) && Array.isArray(content.works)) {
      setListField(ds.list, content.works, applyItemKeys);
    }

    // 兴趣爱好 / 自我评价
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

const baseTemplateCache = new Map();

function loadBaseTemplate(preset) {
  const cacheKey = preset.baseFile ? `file:${preset.baseFile}` : `id:${preset.baseId}`;
  if (baseTemplateCache.has(cacheKey)) return clone(baseTemplateCache.get(cacheKey));
  let base;
  if (preset.baseFile) {
    const file = path.join(__dirname, 'bases', preset.baseFile);
    if (!fs.existsSync(file)) {
      throw new Error(`未找到本地基准模板: ${path.relative(ROOT, file)}，请先执行 node tools/template-studio/build-material-base.mjs`);
    }
    base = JSON.parse(fs.readFileSync(file, 'utf8'));
  } else {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'ssr-data/resume.templates.json'), 'utf8'));
    const found = data.find((item) => (item._id?.$oid || item._id) === preset.baseId);
    if (!found) throw new Error(`未在 ssr-data/resume.templates.json 中找到基准模板: ${preset.baseId}`);
    base = found.template_json;
  }
  baseTemplateCache.set(cacheKey, base);
  return clone(base);
}

/* ----------------------------- 唯一性校验 ----------------------------- */
const REGISTRY_FILE = path.join(__dirname, '.generated-registry.json');
const HEADING_STYLE_PROP_RE = /(title|name|resumeTitle|moduleTitle|companyName|schoolName|posts|projectName)/i;

function pairwiseRandomId() {
  return crypto.randomUUID().replace(/-/g, '');
}

function moduleRandomId() {
  return crypto.randomBytes(4).toString('hex');
}

function applyTypography(template, typography) {
  if (!typography || typography.id === 'default' || !typography.bodyFont) return template;
  const bodyFont = typography.bodyFont;
  const headingFont = typography.headingFont || bodyFont;
  const paintFont = (value, font) => {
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

function applySingleColumnOrderVariation(template, preset) {
  const modules = template.componentsTree || [];
  const pageName = template.props?.pageName || 'BasePage';
  if (modules.length < 4) return { page: pageName, variant: 'standard' };
  const ai = Math.max(0, archetypeList.findIndex((item) => item.id === preset.archetypeId));
  const pi = Math.max(0, paletteList.findIndex((item) => item.id === preset.paletteId));
  const ti = Math.max(0, typographyList.findIndex((item) => item.id === preset.typographyId));
  const seed = Math.abs(ai * 3 + pi * 5 + ti * 2 + 1);
  const orderKey = (list) => list.map((item) => item.category).join('>');
  const originalKey = orderKey(modules);

  const moveModule = (category, anchorCategories, placement) => {
    const index = modules.findIndex((item) => item.category === category);
    if (index < 0) return null;
    const next = [...modules];
    const [item] = next.splice(index, 1);
    let insertAt = -1;
    for (const anchor of anchorCategories) {
      const anchorIndex = next.findIndex((entry) => entry.category === anchor);
      if (anchorIndex >= 0) {
        insertAt = placement === 'before' ? anchorIndex : anchorIndex + 1;
        break;
      }
    }
    if (insertAt < 0) insertAt = placement === 'before' ? 0 : next.length;
    next.splice(insertAt, 0, item);
    return next;
  };

  const swapModules = (catA, catB) => {
    const indexA = modules.findIndex((item) => item.category === catA);
    const indexB = modules.findIndex((item) => item.category === catB);
    if (indexA < 0 || indexB < 0) return null;
    const next = [...modules];
    [next[indexA], next[indexB]] = [next[indexB], next[indexA]];
    return next;
  };

  const variants = [];
  const hasSkills = modules.some((item) => item.category === 'skill_specialties');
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

// 基于预设维度对模板做可复现的版式结构变化：
// - 双栏模板：侧栏左右镜像 + 侧栏宽度调整
// - 单栏模板：技能模块位置 / 校园与实习顺序调整
// 避免生成模板只是对现有模板换色换字体
function applyLayoutVariation(template, preset) {
  const pageName = template.props?.pageName || 'BasePage';
  if (pageName !== 'LeftRightPage') {
    return applySingleColumnOrderVariation(template, preset);
  }
  if (!Array.isArray(template.customCss)) {
    return { page: pageName, variant: 'standard' };
  }
  const left = template.customCss.find((entry) => entry?.prop === 'left');
  const right = template.customCss.find((entry) => entry?.prop === 'right');
  if (!left?.css || !right?.css) {
    return { page: pageName, variant: 'standard' };
  }
  const ai = Math.max(0, archetypeList.findIndex((item) => item.id === preset.archetypeId));
  const pi = Math.max(0, paletteList.findIndex((item) => item.id === preset.paletteId));
  const ti = Math.max(0, typographyList.findIndex((item) => item.id === preset.typographyId));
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
    // 侧栏在右，内容在左
    left.css.right = 0;
    delete left.css.left;
    rightMargin.left = 0;
    rightMargin.right = sidebarWidth;
  } else {
    // 侧栏在左，内容在右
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

function buildTemplateFromPreset(preset, content, paletteOverride = null) {
  const template = loadBaseTemplate(preset);
  const palette = paletteOverride || preset.palette;
  const colorMap = paletteOverride ? buildColorMap(preset.archetypeId, palette) : preset.colorMap;
  if (colorMap) recolor(template, createColorMap(colorMap));
  injectContent(template, content);
  applyTypography(template, preset.typography);
  const layoutVariant = applyLayoutVariation(template, preset);
  template.id = pairwiseRandomId();
  for (const module of template.componentsTree || []) {
    module.id = moduleRandomId();
  }
  return { template, palette, typography: preset.typography, layoutVariant };
}

function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

function normalizeForFingerprint(template) {
  const copy = clone(template);
  delete copy.id;
  if (copy.props) {
    delete copy.props.title;
    delete copy.props.screenShot;
  }
  if (copy.config) delete copy.config.title;
  for (const module of copy.componentsTree || []) delete module.id;
  return copy;
}

function fingerprintTemplate(template) {
  return crypto
    .createHash('sha256')
    .update(stableStringify(normalizeForFingerprint(template)))
    .digest('hex');
}

// 视觉样式指纹：忽略内容数据、模块 ID、模板标题等，仅保留结构 + 样式 + 配色 + 字体
// 用于避免「内容不同但排版视觉完全一样」的重复模板
function styleFingerprintTemplate(template) {
  const copy = clone(template);
  delete copy.id;
  delete copy.config;
  if (copy.props) {
    delete copy.props.title;
    delete copy.props.screenShot;
  }
  for (const module of copy.componentsTree || []) {
    delete module.id;
    delete module.dataSource;
    if (module.componentName) {
      module.componentName = String(module.componentName).replace(/_\d+$/, '');
    }
    if (module.screenShot) delete module.screenShot;
    if (module.customProps) {
      delete module.customProps.ModuleTitleCpt;
      delete module.customProps.dataSourceNotShow;
    }
  }
  return crypto.createHash('sha256').update(stableStringify(copy)).digest('hex');
}

function layoutSignature(template) {
  const pageCss = template.css || {};
  const customCss = Array.isArray(template.customCss) ? template.customCss : [];
  const left = customCss.find((entry) => entry?.prop === 'left')?.css || {};
  const right = customCss.find((entry) => entry?.prop === 'right')?.css || {};
  const sidebarSide = left.right === 0 && !Object.prototype.hasOwnProperty.call(left, 'left') ? 'right' : 'left';
  return stableStringify({
    pageName: template.props?.pageName || 'BasePage',
    width: pageCss.width,
    pagePadding: pageCss.padding || {},
    modulePadding: pageCss.modulePadding || {},
    sidebar: {
      side: sidebarSide,
      width: left.width ?? null,
      contentWidth: right.width ?? null,
      marginLeft: right.margin?.left ?? null,
      marginRight: right.margin?.right ?? null
    },
    modules: (template.componentsTree || []).map((module) => ({
      name: String(module.componentName || '').replace(/_\d+$/, ''),
      category: module.category || '',
      layout: module.customProps?.layout || ''
    }))
  });
}

function findSimilarStructureTemplates(template) {
  const signature = layoutSignature(template);
  const titles = [];
  const snapshotPath = path.join(ROOT, 'ssr-data/resume.templates.json');
  if (fs.existsSync(snapshotPath)) {
    const templates = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
    for (const item of templates) {
      if (item.template_json && layoutSignature(item.template_json) === signature) {
        titles.push(item.template_title || String(item._id || '现有模板'));
      }
    }
  }
  for (const file of listTemplateJsonFiles(path.join(ROOT, 'doc/templates'))) {
    try {
      const template = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (layoutSignature(template) === signature) {
        titles.push(`本地模板「${path.basename(path.dirname(file))}」`);
      }
    } catch (error) {
      // 忽略非法 JSON 文件
    }
  }
  return [...new Set(titles)];
}

function collectExistingStyleFingerprints() {
  const map = new Map();
  const snapshotPath = path.join(ROOT, 'ssr-data/resume.templates.json');
  if (fs.existsSync(snapshotPath)) {
    const templates = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
    for (const item of templates) {
      if (!item.template_json) continue;
      map.set(styleFingerprintTemplate(item.template_json), `现有模板「${item.template_title || item._id}」`);
    }
  }
  for (const file of listTemplateJsonFiles(path.join(ROOT, 'doc/templates'))) {
    try {
      const template = JSON.parse(fs.readFileSync(file, 'utf8'));
      map.set(styleFingerprintTemplate(template), `本地模板「${path.relative(ROOT, file)}」`);
    } catch (error) {
      // 忽略非法 JSON 文件
    }
  }
  for (const record of readRegistry()) {
    if (record.style_fingerprint) {
      map.set(record.style_fingerprint, `历史生成「${record.template_title || record.preset}」`);
    }
  }
  return map;
}

function listTemplateJsonFiles(dir, result = []) {
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.temp' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listTemplateJsonFiles(full, result);
    else if (entry.isFile() && entry.name === 'template.json') result.push(full);
  }
  return result;
}

function readRegistry() {
  try {
    if (fs.existsSync(REGISTRY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(REGISTRY_FILE, 'utf8'));
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (error) {
    console.warn(`读取生成历史失败（忽略）：${error.message}`);
  }
  return [];
}

function writeRegistry(records) {
  try {
    fs.writeFileSync(REGISTRY_FILE, JSON.stringify(records.slice(-2000), null, 2), 'utf8');
  } catch (error) {
    console.warn(`写入生成历史失败（忽略）：${error.message}`);
  }
}

function collectExistingFingerprints({ includeRegistry = true } = {}) {
  const map = new Map();
  const snapshotPath = path.join(ROOT, 'ssr-data/resume.templates.json');
  if (fs.existsSync(snapshotPath)) {
    const templates = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
    for (const item of templates) {
      if (!item.template_json) continue;
      map.set(fingerprintTemplate(item.template_json), `现有模板：${item.template_title || item._id}`);
    }
  }
  for (const file of listTemplateJsonFiles(path.join(ROOT, 'doc/templates'))) {
    try {
      const template = JSON.parse(fs.readFileSync(file, 'utf8'));
      map.set(fingerprintTemplate(template), `本地模板：${path.relative(ROOT, file)}`);
    } catch (error) {
      // 忽略非法 JSON 文件
    }
  }
  if (includeRegistry) {
    for (const record of readRegistry()) {
      if (record.fingerprint) map.set(record.fingerprint, `历史生成：${record.template_title || record.preset}`);
    }
  }
  return map;
}

function validateAllPresets() {
  const existing = collectExistingFingerprints({ includeRegistry: false });
  const seen = new Map();
  const duplicates = [];
  let count = 0;
  for (const preset of Object.values(presets)) {
    const { template } = buildTemplateFromPreset(preset, defaultContent);
    const fingerprint = fingerprintTemplate(template);
    count += 1;
    if (existing.has(fingerprint)) {
      duplicates.push(`${preset.id} 与${existing.get(fingerprint)}重复`);
    } else if (seen.has(fingerprint)) {
      duplicates.push(`${preset.id} 与预设 ${seen.get(fingerprint)} 重复`);
    } else {
      seen.set(fingerprint, preset.id);
    }
  }
  if (Object.keys(presets).length < 1000) {
    duplicates.push(`预设数量不足 1000：当前 ${Object.keys(presets).length}`);
  }
  if (duplicates.length) {
    console.error(`预设校验失败（${duplicates.length} 项）：`);
    for (const line of duplicates) console.error(`  - ${line}`);
    return false;
  }
  console.log(`预设校验通过：${count} 套主题全部唯一，且均不与现有 ${existing.size} 份模板重复。`);
  return true;
}

function printPresetList(opts = {}) {
  const total = Object.keys(presets).length;
  const filters = {
    archetype: String(opts.archetype || opts.type || '').trim().toLowerCase(),
    palette: String(opts.palette || '').trim().toLowerCase(),
    typography: String(opts.typography || opts.font || '').trim().toLowerCase(),
    search: String(opts.search || '').trim().toLowerCase()
  };
  const hasFilter = Object.values(filters).some(Boolean);

  if (!hasFilter) {
    console.log(`可用模板预设：共 ${total} 种 = ${archetypeList.length} 种版式 × ${paletteList.length} 套配色 × ${typographyList.length} 种字体风格\n`);
    console.log('【版式原型】');
    archetypeList.forEach((item, index) => {
      console.log(`  ${String(index + 1).padStart(2, '0')}. ${item.id.padEnd(18)} ${item.label.padEnd(8)} [${item.category}] ${item.description}`);
    });
    console.log('\n【主题配色】');
    for (let i = 0; i < paletteList.length; i += 4) {
      console.log(
        '  ' +
          paletteList
            .slice(i, i + 4)
            .map((item) => `${item.id.padEnd(10)} ${item.name}`)
            .join('  ')
      );
    }
    console.log('\n【字体风格】');
    typographyList.forEach((item) => {
      console.log(`  ${item.id.padEnd(10)} ${item.name.padEnd(6)} ${item.description}`);
    });
    console.log('\n【预设 ID 格式】<版式>-<配色>-<字体>，例如：');
    console.log('  songlan-pine-default');
    console.log('  songlan-material-pine-songti');
    console.log('  classic-ink-slate-heiti');
    console.log('  header-card-burgundy-kaiti');
    console.log('\n旧版两段式 ID（如 songlan-pine）与旧别名会自动映射到 -default（原版字体）。');
    console.log('查看筛选结果示例：npm run template:studio -- --list --archetype songlan-material --palette pine');
    console.log('按版式 / 配色 / 字体过滤，或用 --search <关键词> 搜索名称与说明。');
    return;
  }

  const matched = Object.values(presets).filter((preset) => {
    if (filters.archetype && preset.archetypeId !== filters.archetype) return false;
    if (filters.palette && preset.paletteId !== filters.palette) return false;
    if (filters.typography && preset.typographyId !== filters.typography) return false;
    if (filters.search) {
      const haystack = `${preset.id} ${preset.name} ${preset.description}`.toLowerCase();
      if (!haystack.includes(filters.search)) return false;
    }
    return true;
  });
  console.log(`匹配到 ${matched.length} 套预设：\n`);
  const maxPrint = 240;
  for (const preset of matched.slice(0, maxPrint)) {
    console.log(`  ${preset.id.padEnd(42)} ${preset.name}`);
    console.log(`  ${''.padEnd(42)} ${preset.description}`);
  }
  if (matched.length > maxPrint) {
    console.log(`\n... 其余 ${matched.length - maxPrint} 套请缩小过滤条件（--archetype / --palette / --typography / --search）。`);
  }
  if (matched.length === 0) {
    console.log('未找到匹配预设，可先执行 npm run template:studio -- --list 查看可用的版式 / 配色 / 字体 ID。');
  }
}

function printContentList() {
  const total = contentRoles.length * experienceOptions.length;
  console.log(`行业职业内容库：${industries.length} 个行业 / ${contentRoles.length} 个职业 / ${experienceOptions.length} 档工作年限（共 ${total} 种内容组合）\n`);
  for (const industry of industries) {
    console.log(`【${industry.name}】${industry.id}`);
    for (const role of industry.roles) {
      console.log(`  ${role.id.padEnd(16)} ${role.title} · ${role.city} · ${role.major}`);
    }
    console.log('');
  }
  console.log('工作年限：');
  for (const item of experienceOptions) {
    console.log(`  ${item.id.padEnd(8)} ${item.label.padEnd(15)} ${item.description}（years=${item.years}）`);
  }
  console.log('\n用法示例：');
  console.log('  npm run template:studio -- --preset table-grid-pine-default --content-role frontend --content-years 4 --reuse-materials');
  console.log('  npm run template:studio -- --preset classic-ink-slate-default --content-role accountant --content-years 7 --reuse-materials');
  console.log('  npm run template:studio -- --preset songlan --content-industry law --content-years 2 --reuse-materials --no-render');
  console.log('交互式向导第 4 步可直接按「行业 → 职业 → 工作年限」选择内容（也可按编号 / ID / 职业名称输入）。');
}

function slugifyName(name) {
  return String(name || 'template')
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'template';
}

function timestamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

function writeLocalPreviewHtml({ template, outDir }) {
  const title = escapeHtml(template.props?.title || template.config?.title || '简历模板');
  const resumeTitle = escapeHtml(template.config?.title || '');
  const modules = (template.componentsTree || []).map((item) => item.componentName).filter(Boolean);
  const moduleTags = modules.map((name) => `<span class="tag">${escapeHtml(name)}</span>`).join('');
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title} - 本地预览</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #f3f5f8; color: #1f2d3d; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif; }
  .hero { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; padding: 20px 24px; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #fff; }
  .eyebrow { margin: 0 0 4px; font-size: 12px; opacity: .82; letter-spacing: .08em; }
  .hero h1 { margin: 0; font-size: 20px; line-height: 1.35; }
  .hero .sub { margin: 4px 0 0; font-size: 13px; opacity: .88; }
  .badge { padding: 7px 12px; border-radius: 999px; background: rgba(255,255,255,.18); border: 1px solid rgba(255,255,255,.3); font-size: 12px; white-space: nowrap; }
  .layout { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 16px; max-width: 1400px; margin: 0 auto; padding: 18px; }
  .side { display: flex; flex-direction: column; gap: 14px; }
  .panel { background: #fff; border: 1px solid #e5eaf1; border-radius: 12px; padding: 14px; box-shadow: 0 4px 16px rgba(15, 23, 42, .05); }
  .panel-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
  .panel h2 { margin: 0 0 10px; font-size: 14px; color: #334155; }
  .panel-head h2 { margin: 0; }
  .panel a { color: #4f46e5; font-size: 12px; text-decoration: none; }
  .preview-frame { max-height: calc(100vh - 150px); overflow: auto; border-radius: 8px; background: #eef1f5; padding: 8px; }
  .preview-frame img { display: block; width: 100%; height: auto; border-radius: 4px; box-shadow: 0 4px 18px rgba(15, 23, 42, .12); }
  .cover { display: block; width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 18px rgba(15, 23, 42, .14); }
  dl { margin: 0; display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 6px 10px; font-size: 12px; }
  dt { color: #7b8794; }
  dd { margin: 0; color: #1f2d3d; word-break: break-word; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .tag { padding: 3px 7px; border-radius: 999px; background: #eef2ff; color: #4f46e5; font-size: 11px; }
  .tip p { margin: 0 0 8px; font-size: 12px; line-height: 1.65; color: #526071; }
  .tip p:last-child { margin-bottom: 0; }
  @media screen and (max-width: 900px) {
    .layout { grid-template-columns: 1fr; padding: 12px; }
    .preview-frame { max-height: none; }
    .side { order: -1; }
    .cover { max-width: 260px; margin: 0 auto; }
  }
  @media print { .hero, .tip { display: none !important; } .layout { display: block; } }
</style>
</head>
<body>
<header class="hero">
  <div>
    <p class="eyebrow">Template Studio · 本地预览</p>
    <h1>${title}</h1>
    ${resumeTitle ? `<p class="sub">简历标题：${resumeTitle}</p>` : ''}
  </div>
  <span class="badge">仅本地查看 · 尚未上传 MinIO</span>
</header>
<main class="layout">
  <section class="panel">
    <div class="panel-head">
      <h2>完整预览 preview.png</h2>
      <a href="preview.png" target="_blank" rel="noreferrer">打开原图</a>
    </div>
    <div class="preview-frame"><img src="preview.png" alt="完整预览" /></div>
  </section>
  <aside class="side">
    <section class="panel">
      <div class="panel-head">
        <h2>封面 cover.png（600 × 800）</h2>
        <a href="cover.png" target="_blank" rel="noreferrer">打开原图</a>
      </div>
      <img class="cover" src="cover.png" alt="封面图" />
    </section>
    <section class="panel">
      <h2>模板信息</h2>
      <dl>
        <dt>模板名称</dt><dd>${title}</dd>
        <dt>模块数量</dt><dd>${modules.length} 个</dd>
      </dl>
      <div class="tags">${moduleTags}</div>
    </section>
    <section class="panel tip">
      <h2>验证与发布</h2>
      <p>此页面仅用于本地查看，不会自动上传 MinIO 或写入 MongoDB。</p>
      <p>确认排版和封面无误后，可重新运行向导并在生成完成后的询问中选择上传线上；或使用 <code>--publish</code> 直接发布。</p>
    </section>
  </aside>
</main>
</body>
</html>`;
  fs.writeFileSync(path.join(outDir, 'preview.html'), html, 'utf8');
}

export async function renderNewMaterialThumbnails({ template, materialSet, baseUrl }) {
  if (!materialSet || (!materialSet.modules?.length && !materialSet.titles?.length)) return true;
  let puppeteer;
  try {
    puppeteer = (await import('puppeteer')).default;
  } catch (error) {
    console.warn('未安装 puppeteer，跳过新物料缩略图渲染:', error.message);
    return false;
  }
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };
  const pageCss = {
    ...(template.css || {}),
    width: 820,
    height: 'auto',
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    background: template.css?.background || '#ffffff'
  };
  const buildMiniTemplate = (module) => {
    const miniModule = clone(module);
    miniModule.customProps = { ...(miniModule.customProps || {}), showModule: true };
    return {
      id: 'material-thumb-preview',
      version: template.version || '1.0.0',
      componentsTree: [miniModule],
      i18n: {},
      constants: {},
      props: { ...(template.props || {}), pageName: template.props?.pageName || 'BasePage', title: 'material-thumb-preview' },
      css: clone(pageCss),
      customCss: clone(template.customCss || []),
      config: { title: 'material-thumb-preview', layout: { children: [] } },
      meta: {},
      dataSource: {}
    };
  };
  let browser;
  let rendered = 0;
  const failures = [];
  try {
    browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 1300, deviceScaleFactor: 1.5 });
    await page.setRequestInterception(true);
    let currentMini = null;
    page.on('request', (req) => {
      const url = req.url();
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: cors, body: '' });
      if (url.includes('/getUsertemplate/')) {
        return req.respond({
          status: 200,
          contentType: 'application/json',
          headers: cors,
          body: JSON.stringify({
            data: { status: 200, data: { template_title: 'preview', template_json: currentMini } }
          })
        });
      }
      if (url.includes('/huajian/')) {
        return req.respond({
          status: 200,
          contentType: 'application/json',
          headers: cors,
          body: JSON.stringify({ data: { status: 200, data: [] } })
        });
      }
      req.continue();
    });

    const shootModule = async (module, selector, targetRel) => {
      currentMini = buildMiniTemplate(module);
      const token = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      await page.goto(`${baseUrl}/resumePreview?type=page&id=material-thumb-${token}`, {
        waitUntil: 'networkidle2',
        timeout: 120000
      });
      await page.waitForSelector(selector, { timeout: 60000 });
      await page.evaluate(() => {
        if (!document.getElementById('material-thumb-clean-style')) {
          const style = document.createElement('style');
          style.id = 'material-thumb-clean-style';
          style.textContent =
            '.el-message,.el-notification,.el-message-box,.el-loading-mask,.vite-error-overlay,vite-error-overlay{display:none!important}';
          document.head.appendChild(style);
        }
      });
      await page.evaluate(() => document.fonts?.ready);
      await new Promise((resolve) => setTimeout(resolve, 250));
      const element = await page.$(selector);
      if (!element) throw new Error(`未找到缩略图元素 ${selector}`);
      const outFile = path.join(ROOT, targetRel);
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      await element.screenshot({ path: outFile });
    };

    const shootWithRetry = async (module, selector, item) => {
      let lastError = null;
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
          await shootModule(module, selector, item.thumbnail);
          return true;
        } catch (error) {
          lastError = error;
          if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
      failures.push(`${item.name}: ${lastError?.message || lastError}`);
      return false;
    };

    for (const item of materialSet.modules || []) {
      if (!item || !item.name || !item.thumbnail) continue;
      const module = (template.componentsTree || []).find((m) => m.componentName === item.name);
      if (!module) {
        failures.push(`${item.name}: 模板中未找到该物料`);
        continue;
      }
      if (await shootWithRetry(module, '.module-box', item)) rendered += 1;
    }

    for (const item of materialSet.titles || []) {
      if (!item || !item.name || !item.thumbnail) continue;
      const candidates = (template.componentsTree || []).filter(
        (m) => m.customProps?.ModuleTitleCpt === item.name && m.props?.title?.show !== false
      );
      const preferred =
        candidates.find((m) => m.category === 'job_intention') ||
        candidates.find((m) => m.category === 'awards') ||
        candidates.find((m) => m.category === 'hobbies') ||
        candidates[0];
      if (!preferred) {
        failures.push(`${item.name}: 未找到引用该标题的模块`);
        continue;
      }
      if (await shootWithRetry(preferred, '.module-box', item)) rendered += 1;
    }

    if (rendered) console.log(`已渲染 ${rendered} 张新物料缩略图（使用当前模板样式与内容）`);
    if (failures.length) {
      console.warn(`新物料缩略图渲染失败 ${failures.length} 张，已保留原复制缩略图：${failures.slice(0, 4).join('；')}`);
    }
    return failures.length === 0;
  } catch (error) {
    console.warn(`新物料缩略图渲染失败（保留原复制缩略图）：${error.message}`);
    return false;
  } finally {
    if (browser) await browser.close();
  }
}

async function renderPreview({ template, pageCountBg, outDir, baseUrl }) {
  let puppeteer;
  let sharp;
  try {
    puppeteer = (await import('puppeteer')).default;
    sharp = (await import('sharp')).default;
  } catch (error) {
    console.warn('未安装 puppeteer / sharp，跳过预览图渲染:', error.message);
    return false;
  }
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };
  let browser;
  try {
    browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    const pageErrors = [];
    const consoleErrors = [];
    // 使用 2x 设备像素比截图，保证长预览图与裁切后的 600×800 封面文字更清晰
    await page.setViewport({ width: 1280, height: 1300, deviceScaleFactor: 2 });
    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
      console.warn('预览页脚本错误:', error.message.slice(0, 160));
    });
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: cors, body: '' });
      if (url.includes('/getUsertemplate/')) {
        return req.respond({
          status: 200,
          contentType: 'application/json',
          headers: cors,
          body: JSON.stringify({ data: { status: 200, data: { template_title: 'preview', template_json: template } } })
        });
      }
      if (url.includes('/huajian/')) {
        return req.respond({
          status: 200,
          contentType: 'application/json',
          headers: cors,
          body: JSON.stringify({ data: { status: 200, data: [] } })
        });
      }
      req.continue();
    });
    await page.goto(`${baseUrl}/resumePreview?type=page&id=template-studio-preview`, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    await page.waitForSelector('.page-wrapper', { timeout: 45000 });
    await new Promise((resolve) => setTimeout(resolve, 2200));
    const overlayError = await page.evaluate(() => {
      const overlay = document.querySelector('vite-error-overlay');
      if (!overlay) return '';
      return (overlay.shadowRoot?.textContent || overlay.textContent || 'vite-error-overlay')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 500);
    });
    if (overlayError) throw new Error(`预览页出现 Vite 编译/运行错误覆盖层：${overlayError}`);
    if (pageErrors.length) throw new Error(`预览页脚本错误：${pageErrors[0].slice(0, 300)}`);
    if (consoleErrors.length) console.warn('预览页控制台错误（不影响截图）：', consoleErrors[0].slice(0, 160));
    const element = await page.$('.page-wrapper');
    if (!element) throw new Error('未找到 .page-wrapper');
    const previewFile = path.join(outDir, 'preview.png');
    const coverFile = path.join(outDir, 'cover.png');
    await element.screenshot({ path: previewFile });
    const meta = await sharp(previewFile).metadata();
    const coverWidth = 600;
    const coverHeight = 800;
    const srcWidth = meta.width || coverWidth;
    const srcHeight = meta.height || coverHeight;
    const coverRatio = coverWidth / coverHeight;
    const sourceRatio = srcWidth / srcHeight;
    let coverPipeline = sharp(previewFile);

    // 封面取 resume 顶部 3:4 区域裁切后缩放，避免整份长简历被 contain 压缩成细条和两侧大片空白
    if (sourceRatio <= coverRatio) {
      const cropHeight = Math.min(srcHeight, Math.max(1, Math.round(srcWidth / coverRatio)));
      coverPipeline = coverPipeline.extract({ left: 0, top: 0, width: srcWidth, height: cropHeight });
    } else {
      const cropWidth = Math.min(srcWidth, Math.max(1, Math.round(srcHeight * coverRatio)));
      const left = Math.max(0, Math.round((srcWidth - cropWidth) / 2));
      coverPipeline = coverPipeline.extract({ left, top: 0, width: cropWidth, height: srcHeight });
    }

    await coverPipeline
      .resize(coverWidth, coverHeight, { fit: 'cover', position: 'top' })
      .png({ compressionLevel: 9 })
      .toFile(coverFile);
    writeLocalPreviewHtml({ template, outDir });
    console.log(`已生成预览图: preview.png (${meta.width} × ${meta.height}) / cover.png (${coverWidth} × ${coverHeight})`);
    console.log(`已生成本地预览页: ${path.join(path.relative(process.cwd(), outDir) || outDir, 'preview.html')}`);
    return true;
  } catch (error) {
    console.warn(`预览图渲染失败（不影响模板 JSON 生成）：${error.message}`);
    console.warn(`如需预览图，请确认前端开发服务已启动（${baseUrl}），或随后执行 --render`);
    return false;
  } finally {
    if (browser) await browser.close();
  }
}

/* ----------------------------- 交互式向导 ----------------------------- */
class InteractiveCancel extends Error {}

async function chooseInteractiveOption(ask, { title, items, defaultIndex = 0, render, allowRandom = false }) {
  console.log(`\n${title}`);
  items.forEach((item, index) => {
    console.log(`  ${String(index + 1).padStart(2, '0')}. ${render(item, index)}`);
  });
  for (;;) {
    const answer = await ask(
      `请选择 [1-${items.length}]${allowRandom ? ' 或 r 随机' : ''}，回车默认 ${defaultIndex + 1}，q 取消: `
    );
    if (!answer) return items[defaultIndex];
    if (/^r$/i.test(answer) && allowRandom) {
      return items[Math.floor(Math.random() * items.length)];
    }
    if (/^\d+$/.test(answer)) {
      const index = Number(answer) - 1;
      if (index >= 0 && index < items.length) return items[index];
    }
    const lower = answer.toLowerCase();
    const exact = items.find(
      (item) =>
        String(item.id || '').toLowerCase() === lower ||
        String(item.name || '').toLowerCase() === lower ||
        String(item.title || '').toLowerCase() === lower
    );
    if (exact) return exact;
    const partial = items.find(
      (item) =>
        String(item.id || '').toLowerCase().includes(lower) ||
        String(item.name || '').toLowerCase().includes(lower) ||
        String(item.title || '').toLowerCase().includes(lower)
    );
    if (partial) return partial;
    console.log('输入无效，请输入编号、ID 或名称。');
  }
}

async function runInteractiveWizard(opts) {
  const rl = readline.createInterface({ input, output });
  const lineQueue = [];
  const waiters = [];
  let inputClosed = false;
  rl.on('line', (line) => {
    if (waiters.length) waiters.shift()(line);
    else lineQueue.push(line);
  });
  rl.on('close', () => {
    inputClosed = true;
    while (waiters.length) waiters.shift()('');
  });
  rl.on('SIGINT', () => {
    if (waiters.length) waiters.shift()('q');
    else lineQueue.push('q');
  });
  const ask = async (question) => {
    output.write(question);
    const raw = await new Promise((resolve) => {
      if (lineQueue.length) resolve(lineQueue.shift());
      else if (inputClosed) resolve('');
      else waiters.push(resolve);
    });
    const answer = String(raw || '').trim();
    if (/^q$/i.test(answer)) throw new InteractiveCancel();
    return answer;
  };
  const askDefault = async (label, defaultValue) => {
    const answer = await ask(`${label} [${defaultValue}]: `);
    return answer || defaultValue;
  };
  const askYesNo = async (label, defaultYes = true) => {
    for (;;) {
      const answer = await ask(`${label}（回车=${defaultYes ? '是' : '否'}，${defaultYes ? 'n' : 'y'}=${defaultYes ? '否' : '是'}）: `);
      if (!answer) return defaultYes;
      if (/^(y|yes|是)$/i.test(answer)) return true;
      if (/^(n|no|否)$/i.test(answer)) return false;
      console.log('请输入 y 或 n。');
    }
  };

  try {
    console.log('\n==============================================');
    console.log('  Template Studio · 模板预设生成向导');
    console.log('==============================================');
    console.log('提示：直接回车使用默认值，任意步骤输入 q 可取消。');

    console.log('\n请选择操作：');
    console.log('  1. 生成新模板（默认，仅生成本地，不上传线上）');
    console.log('  2. 静态自检（预设 / 基准模板 / 物料 / 缩略图 / 字体 / 脚本）');
    console.log('  3. 完整自检（静态 + 浏览器渲染：全部版式 / 显隐开关 / 字体加载 / PDF 冒烟）');
    console.log('  4. 查看预设列表 / 搜索');
    console.log('  5. 发布本地已生成模板包（验证后上线）');
    let action = 'generate';
    for (;;) {
      const answer = await ask('请选择 [1/5]，回车默认 1，q 取消: ');
      if (!answer || answer === '1') {
        action = 'generate';
        break;
      }
      if (answer === '2') {
        action = 'verify';
        break;
      }
      if (answer === '3') {
        action = 'verify-runtime';
        break;
      }
      if (answer === '4') {
        action = 'list';
        break;
      }
      if (answer === '5') {
        action = 'publish-existing';
        break;
      }
      console.log('请输入 1、2、3、4 或 5。');
    }
    if (action === 'verify') return { action: 'verify' };
    if (action === 'verify-runtime') return { action: 'verify', runtime: true };
    if (action === 'list') return { action: 'list' };
    if (action === 'publish-existing') return { action: 'publish-existing' };

    const startPreset = opts.preset ? presets[resolvePresetId(opts.preset)] : null;
    const archetypeDefaultIndex = startPreset
      ? Math.max(0, archetypeList.findIndex((item) => item.id === startPreset.archetypeId))
      : 0;
    const paletteDefaultIndex = startPreset
      ? Math.max(0, paletteList.findIndex((item) => item.id === startPreset.paletteId))
      : 0;
    const typographyDefaultIndex = startPreset
      ? Math.max(0, typographyList.findIndex((item) => item.id === startPreset.typographyId))
      : 0;

    const archetype = await chooseInteractiveOption(ask, {
      title: '第 1 步 / 选择版式与风格',
      items: archetypeList,
      defaultIndex: archetypeDefaultIndex,
      render: (item) => `${item.label.padEnd(8)} [${item.category}]  ${item.description}`
    });

    const palette = await chooseInteractiveOption(ask, {
      title: '第 2 步 / 选择主题配色（可输入编号 / 配色 ID / r 随机）',
      items: paletteList,
      defaultIndex: paletteDefaultIndex,
      allowRandom: true,
      render: (item) => `${item.name.padEnd(6)} ${item.id.padEnd(10)} 主色 ${item.primary}  点缀 ${item.accent}  底色 ${item.paper}`
    });

    const typography = await chooseInteractiveOption(ask, {
      title: '第 3 步 / 选择字体风格（可输入编号 / 字体 ID / r 随机）',
      items: typographyList,
      defaultIndex: typographyDefaultIndex,
      allowRandom: true,
      render: (item) => `${item.name.padEnd(6)} ${item.id.padEnd(10)} ${item.description}`
    });

    const presetId = `${archetype.id}-${palette.id}-${typography.id}`;
    const preset = presets[presetId];

    console.log('\n第 4 步 / 选择简历内容来源');
    console.log('  1. 从行业 / 职业内容库选择（按行业、职位、工作年限生成对应内容，推荐）');
    console.log('  2. 使用默认示例内容（猫步简历 · 产品经理）');
    console.log('  3. 读取本地 JSON 文件（字段可只写需要覆盖的部分）');
    let content = deepMerge(defaultContent, {});
    let contentFile = opts.content || '';
    let contentSource = { type: 'default', label: '默认示例内容' };
    let useFile = false;
    const hasLibraryPrefill = Boolean(opts.contentRole || opts.contentIndustry || opts.contentYears);
    const defaultSource = hasLibraryPrefill ? '1' : opts.content ? '3' : '1';
    let sourceChoice = defaultSource;
    for (;;) {
      const answer = await ask(`请选择 [1/3]，回车默认 ${defaultSource}: `);
      if (!answer) {
        sourceChoice = defaultSource;
        break;
      }
      if (answer === '1' || answer === '2' || answer === '3') {
        sourceChoice = answer;
        break;
      }
      console.log('请输入 1、2 或 3。');
    }
    if (sourceChoice === '1') {
      const startRole = opts.contentRole ? findContentRole(opts.contentRole) : null;
      const prefIndustry = opts.contentIndustry ? findIndustry(opts.contentIndustry) : null;
      const startIndustry = prefIndustry || (startRole ? findIndustry(startRole.industryId) : null);
      const industryDefaultIndex = startIndustry
        ? Math.max(0, industries.findIndex((item) => item.id === startIndustry.id))
        : 0;
      const industry = await chooseInteractiveOption(ask, {
        title: '第 4.1 步 / 选择行业（可输入编号 / 行业 ID / 行业名称）',
        items: industries,
        defaultIndex: industryDefaultIndex,
        render: (item) =>
          `${item.name.padEnd(6)} ${item.id.padEnd(12)} ${item.roles.length} 个职业：${item.roles
            .map((role) => role.title)
            .join(' / ')}`
      });
      const roleDefaultIndex =
        startRole && startRole.industryId === industry.id
          ? Math.max(0, industry.roles.findIndex((item) => item.id === startRole.id))
          : 0;
      const role = await chooseInteractiveOption(ask, {
        title: `第 4.2 步 / 选择职业（${industry.name}）`,
        items: industry.roles,
        defaultIndex: roleDefaultIndex,
        render: (item) => `${item.title.padEnd(10)} ${item.id.padEnd(16)} ${item.city} · ${item.major}`
      });
      console.log('\n第 4.3 步 / 选择工作年限（可直接输入年数，如 6）');
      experienceOptions.forEach((item, index) => {
        console.log(`  ${index + 1}. ${item.label.padEnd(15)} ${item.description}`);
      });
      const prefYears = opts.contentYears ? resolveExperienceOption(opts.contentYears) : null;
      const yearDefaultIndex = prefYears
        ? Math.max(0, experienceOptions.findIndex((item) => item.years === prefYears.years))
        : 2;
      let selectedYears = experienceOptions[yearDefaultIndex];
      for (;;) {
        const answer = await ask(
          `请选择 [1-${experienceOptions.length}] 或直接输入年数 [回车默认 ${experienceOptions[yearDefaultIndex].label}]: `
        );
        if (!answer) {
          selectedYears = experienceOptions[yearDefaultIndex];
          break;
        }
        if (/^\d+$/.test(answer)) {
          const num = Number(answer);
          if (num >= 1 && num <= experienceOptions.length) {
            selectedYears = experienceOptions[num - 1];
            break;
          }
          if (num > 0 && num <= 45) {
            selectedYears = resolveExperienceOption(num);
            break;
          }
        }
        const found = experienceOptions.find((item) => item.id === answer.toLowerCase());
        if (found) {
          selectedYears = found;
          break;
        }
        console.log('输入无效，请输入 1-5 编号、工作年数（1-45）或 q 取消。');
      }
      content = buildContentFromLibrary({ roleId: role.id, years: selectedYears.years });
      contentSource = {
        type: 'library',
        industry: industry.name,
        industry_id: industry.id,
        role_id: role.id,
        role_title: role.title,
        years: selectedYears.years,
        years_label: selectedYears.label || yearsLabel(selectedYears.years)
      };
    } else if (sourceChoice === '2') {
      content = deepMerge(defaultContent, {});
      contentSource = { type: 'default', label: '默认示例内容' };
    } else {
      useFile = true;
      let loaded = false;
      while (!loaded) {
        const inputPath = (await askDefault('内容 JSON 文件路径', contentFile || '')).replace(/^["']|["']$/g, '');
        const absPath = path.resolve(process.cwd(), inputPath);
        if (!fs.existsSync(absPath)) {
          console.log(`文件不存在: ${absPath}`);
          continue;
        }
        try {
          const raw = fs.readFileSync(absPath, 'utf8').replace(/^\uFEFF/, '');
          content = deepMerge(defaultContent, JSON.parse(raw));
          contentFile = inputPath;
          contentSource = { type: 'file', file: inputPath };
          loaded = true;
        } catch (error) {
          console.log(`JSON 解析失败: ${error.message}`);
        }
      }
    }

    console.log('\n第 5 步 / 模板信息（直接回车使用默认值）');
    const titleDefault = opts.title || preset.templateTitle;
    const roleDefault = opts.role || content.targetRole || preset.templatePost;
    const templateTitle = await askDefault('模板市场显示名称', titleDefault);
    const role = await askDefault('简历标题中的目标岗位', roleDefault);

    const libraryMetaIndustry =
      contentSource.type === 'library' ? contentSource.industry : '';
    const libraryMetaPost =
      contentSource.type === 'library' ? contentSource.role_title : '';
    const libraryMetaUse =
      contentSource.type === 'library' ? (contentSource.years <= 1 ? '校招简历' : '社招简历') : '';
    let style = opts.style || preset.templateStyle;
    let use = opts.use || libraryMetaUse || preset.templateUse;
    let industry = opts.industry || libraryMetaIndustry || preset.templateIndustry;
    let post = opts.post || libraryMetaPost || preset.templatePost;
    if (await askYesNo('是否自定义模板风格 / 用途 / 行业 / 职位？', false)) {
      style = await askDefault('模板风格（经典 / 简洁 / 时尚 / 创意）', style);
      use = await askDefault('模板用途（社招简历 / 校招简历 / 实习简历等）', use);
      industry = await askDefault('所属行业', industry);
      post = await askDefault('职位', post);
    }

    console.log('\n第 6 步 / 输出设置（直接回车使用推荐默认值）');
    console.log('  先生成全部本地内容（物料 / 模板 JSON / 预览图），验证满意后再通过菜单 5 或 --publish-existing 上线。');
    console.log('');
    console.log('  【1. 专属物料】');
    console.log('  是：为本次模板生成全新 Vue / schema / customCss / 缩略图并自动注册（每次模板独立，需重新构建部署前端）。');
    console.log('  否：复用现有物料，仅生成模板 JSON，适合快速预览或立即发布。');
    const defaultNewMaterials = opts.reuseMaterials ? false : opts.newMaterials !== false;
    const newMaterials = await askYesNo('是否生成全新专属物料组件？', defaultNewMaterials);
    console.log('');
    console.log('  【2. 预览图】');
    console.log('  渲染 preview.png（完整预览）与 cover.png（600×800 封面）；后续上传线上时需要使用封面图。');
    const render = await askYesNo('生成后是否自动渲染 preview.png / cover.png？', !opts.noRender);
    console.log('');
    console.log('  【3. 输出目录】');
    const outDefault = opts.out || path.join('doc', 'templates', 'generated', `${presetId}-${timestamp()}`);
    const outDirInput = await askDefault('输出目录（回车使用默认路径，也可输入自定义路径）', outDefault);
    const outDir = path.resolve(process.cwd(), outDirInput.replace(/^["']|["']$/g, ''));
    console.log('');
    console.log('  说明：本步只生成本地模板包，不会提前上传线上；生成完成后可打开 preview.html 验证，再通过菜单 5 发布上线。');

    console.log('\n==============================================');
    console.log('  即将生成模板');
    console.log('==============================================');
    console.log(`  版式：      ${archetype.label}（${archetype.category}）`);
    console.log(`  配色：      ${palette.name}（${palette.id}）`);
    console.log(`  字体风格：  ${typography.name}（${typography.id}）${typography.description ? ` · ${typography.description}` : ''}`);
    console.log(`  预设 ID：   ${presetId}`);
    console.log(`  模板名称：  ${templateTitle}`);
    console.log(`  简历标题：  ${content.name || '猫步简历'} - ${role}`);
    console.log(`  元信息：    ${style} / ${use} / ${industry} / ${post}`);
    const contentSourceText =
      contentSource.type === 'library'
        ? `内容库：${contentSource.industry} / ${contentSource.role_title} · ${contentSource.years_label || yearsLabel(contentSource.years)}`
        : contentSource.type === 'file'
          ? `JSON 文件：${contentSource.file}`
          : '默认示例内容';
    console.log(`  内容来源：  ${contentSourceText}`);
    console.log(`  专属物料：  ${newMaterials ? '是（生成全新物料组件并写入源码，需重新构建部署前端）' : '否（复用现有物料，仅生成模板 JSON）'}`);
    console.log(`  输出目录：  ${path.relative(process.cwd(), outDir) || outDir}`);
    console.log(`  渲染图片：  ${render ? '是（preview.png / cover.png）' : '否'}`);
    console.log(`  上传线上：  否（先生成本地；验证后使用菜单 5 或 --publish-existing 发布）`);
    console.log('==============================================');

    const confirmed = await askYesNo('确认按以上设置生成？', true);
    if (!confirmed) {
      console.log('已取消生成。');
      return null;
    }

    return {
      presetId,
      content,
      contentFile: useFile ? contentFile : '',
      contentSource,
      title: templateTitle,
      role,
      style,
      use,
      industry,
      post,
      outDir,
      noRender: !render,
      newMaterials,
      allowUnpublishedMaterials: false
    };
  } catch (error) {
    if (error instanceof InteractiveCancel) {
      console.log('\n已取消生成。');
      return null;
    }
    throw error;
  } finally {
    rl.close();
  }
}

function printLocalVerificationGuide({ outDir, renderOk, meta }) {
  const relativeOut = path.relative(process.cwd(), outDir) || outDir;
  console.log('\n==============================================');
  console.log('  模板已生成完成（本地）');
  console.log('==============================================');
  console.log(`  模板名称：  ${meta.template_title || ''}`);
  console.log(`  输出目录：  ${relativeOut}`);
  if (renderOk) {
    console.log(`  本地预览：  ${path.join(relativeOut, 'preview.html')}`);
    console.log('              （也可直接打开 preview.png / cover.png 验证）');
  } else {
    console.log('  本地预览：  未渲染预览图（仅 template.json / meta.json）');
  }
  console.log('  验证完成后上线：');
  console.log('    方式一：重新运行 npm run template:studio，选择「5. 发布本地已生成模板包（验证后上线）」');
  console.log(`    方式二：npm run template:studio -- --publish-existing ${relativeOut}`);
  console.log('==============================================\n');
}

function listGeneratedTemplateDirs() {
  const base = path.join(ROOT, 'doc', 'templates', 'generated');
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const dir = path.join(base, entry.name);
      let meta = null;
      try {
        const metaPath = path.join(dir, 'meta.json');
        if (fs.existsSync(metaPath)) meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      } catch (error) {
        meta = null;
      }
      return {
        dir,
        rel: path.relative(ROOT, dir).replace(/\\/g, '/'),
        title: meta?.template_title || entry.name,
        generated_at: meta?.generated_at || '',
        published: Boolean(meta?.template_id),
        mtime: fs.statSync(dir).mtimeMs
      };
    })
    .filter((item) => fs.existsSync(path.join(item.dir, 'meta.json')) || fs.existsSync(path.join(item.dir, 'template.json')))
    .sort((a, b) => String(b.generated_at).localeCompare(String(a.generated_at)) || b.mtime - a.mtime);
}

function resolveGeneratedOutputDir(input) {
  const text = String(input || '').trim();
  if (!text || /^(latest|last|最新)$/i.test(text)) {
    const dirs = listGeneratedTemplateDirs();
    if (!dirs.length) {
      throw new Error('未找到已生成的模板包（doc/templates/generated/ 为空），请先运行 npm run template:studio 生成模板');
    }
    return dirs[0].dir;
  }
  let candidate = path.resolve(process.cwd(), text);
  if (!fs.existsSync(candidate)) {
    const underGenerated = path.join(ROOT, 'doc', 'templates', 'generated', text);
    if (fs.existsSync(underGenerated)) candidate = underGenerated;
  }
  return candidate;
}

function loadGeneratedPackage(input) {
  const outDir = resolveGeneratedOutputDir(input);
  const templatePath = path.join(outDir, 'template.json');
  const metaPath = path.join(outDir, 'meta.json');
  const materialsPath = path.join(outDir, 'materials.json');
  if (!fs.existsSync(templatePath)) throw new Error(`未找到模板 JSON：${templatePath}`);
  if (!fs.existsSync(metaPath)) throw new Error(`未找到模板元信息：${metaPath}`);
  const template = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  let materials = null;
  if (fs.existsSync(materialsPath)) {
    try {
      materials = JSON.parse(fs.readFileSync(materialsPath, 'utf8'));
    } catch (error) {
      materials = null;
    }
  }
  const relOutRoot = path.relative(ROOT, outDir).replace(/\\/g, '/');
  return {
    outDir,
    relOutRoot,
    relOut: path.relative(process.cwd(), outDir) || outDir,
    template,
    meta,
    materials,
    coverPath: path.join(outDir, 'cover.png'),
    previewPath: path.join(outDir, 'preview.png'),
    previewHtmlPath: path.join(outDir, 'preview.html')
  };
}

function printGeneratedPackageSummary(pkg) {
  const materialNames = [];
  if (pkg.meta.new_materials?.generated) {
    for (const item of pkg.materials?.modules || []) materialNames.push(item.name);
    for (const item of pkg.materials?.titles || []) materialNames.push(item.name);
    if (!materialNames.length && Array.isArray(pkg.meta.new_materials?.modules)) {
      for (const item of pkg.meta.new_materials.modules) materialNames.push(item.name || item);
    }
    if (!materialNames.length && Array.isArray(pkg.meta.new_materials?.titles)) {
      for (const item of pkg.meta.new_materials.titles) materialNames.push(item.name || item);
    }
  }
  console.log(`  模板名称：  ${pkg.meta.template_title || pkg.template?.props?.title || ''}`);
  console.log(`  预设：      ${pkg.meta.preset || ''}${pkg.meta.preset_name ? `（${pkg.meta.preset_name}）` : ''}`);
  console.log(`  输出目录：  ${pkg.relOut}`);
  const previewLabel = fs.existsSync(pkg.previewHtmlPath)
    ? path.relative(process.cwd(), pkg.previewHtmlPath)
    : fs.existsSync(pkg.previewPath)
      ? path.relative(process.cwd(), pkg.previewPath)
      : '未找到预览图';
  console.log(`  本地预览：  ${previewLabel}`);
  console.log(`  封面图：    ${fs.existsSync(pkg.coverPath) ? path.relative(process.cwd(), pkg.coverPath) : '未找到 cover.png'}`);
  if (pkg.meta.new_materials?.generated) {
    const suffix = materialNames.length > 8 ? ` 等 ${materialNames.length} 个` : '';
    console.log(`  专属物料：  ${materialNames.length || '若干'} 个（${materialNames.slice(0, 8).join('、')}${suffix}）`);
    console.log('              需随前端重新构建部署后线上才能正常渲染');
  } else {
    console.log('  专属物料：  复用现有物料，线上可直接渲染');
  }
  console.log(
    pkg.meta.template_id
      ? `  发布状态：  已发布（MongoDB _id=${pkg.meta.template_id}）`
      : '  发布状态：  尚未发布（仅本地生成，未上传 MinIO / 未写入 MongoDB）'
  );
}

function updateRegistryPublishInfo(pkg, publishResult) {
  const registry = readRegistry();
  const relOut = pkg.relOutRoot;
  const target =
    registry.find((record) => String(record.out || '').replace(/\\/g, '/') === relOut) ||
    registry.find((record) => record.fingerprint && record.fingerprint === pkg.meta.fingerprint);
  const publishFields = {
    template_id: publishResult.objectId,
    template_cover: publishResult.coverUrl,
    template_status: publishResult.status,
    published_at: publishResult.publishedAt
  };
  if (target) {
    Object.assign(target, publishFields);
  } else {
    const materialNames = [
      ...(pkg.materials?.modules || []).map((item) => item.name),
      ...(pkg.materials?.titles || []).map((item) => item.name)
    ].filter(Boolean);
    registry.push({
      fingerprint: pkg.meta.fingerprint || '',
      ...(pkg.meta.style_fingerprint ? { style_fingerprint: pkg.meta.style_fingerprint } : {}),
      preset: pkg.meta.preset || '',
      template_title: pkg.meta.template_title || '',
      generated_at: pkg.meta.generated_at || new Date().toISOString(),
      out: relOut,
      new_materials: pkg.meta.new_materials?.generated ? materialNames : [],
      ...publishFields
    });
  }
  writeRegistry(registry);
}

async function publishExistingPackage(pkg, opts, { allowUnpublished = false, buildSsr = false, deployFrontend = false } = {}) {
  if (pkg.meta.template_id) {
    throw new Error(
      `该模板包已经发布过（MongoDB _id=${pkg.meta.template_id}），不能重复发布；请从向导第 1 步重新生成新的模板包`
    );
  }
  if (!fs.existsSync(pkg.coverPath)) {
    throw new Error('未找到 cover.png，无法发布；请先生成带预览图的模板包后再试');
  }
  const hasNewMaterials = Boolean(pkg.meta.new_materials?.generated);
  if (hasNewMaterials && !opts.allowUnpublishedMaterials && !allowUnpublished && !deployFrontend) {
    throw new Error(
      '本次模板包含全新专属物料组件，需先执行 npm run build:ssr（或项目构建）并部署前端，线上才能正常渲染。\n' +
        '确认已部署后可使用 --allow-unpublished-materials 发布；或使用 --deploy-frontend 发布后自动部署前端。'
    );
  }
  const publishResult = publishTemplate({ template: pkg.template, meta: pkg.meta, outDir: pkg.outDir, opts });
  console.log(`已上传 MinIO 封面: ${publishResult.coverUrl}`);
  console.log(`已写入 MongoDB: _id=${publishResult.objectId}（状态 ${publishResult.status}）`);
  console.log(`已同步 ssr-data/resume.templates.json（共 ${publishResult.snapshotCount} 条）`);
  updateRegistryPublishInfo(pkg, publishResult);
  if (deployFrontend) {
    try {
      runFrontendDeploy();
    } catch (error) {
      console.error(`\n模板已发布上线，但前端构建部署失败：${error.message}`);
      console.error('模板与 ssr-data 已更新；请修复后执行 npm run deploy:local 重新构建部署前端，使新物料和静态页在线上生效。');
      if (!process.exitCode) process.exitCode = 1;
      return { ...publishResult, deployFailed: true };
    }
    return publishResult;
  }
  if (buildSsr) {
    try {
      runBuildSsr();
    } catch (error) {
      console.error(`\n模板已发布上线，但静态预渲染失败：${error.message}`);
      console.error('线上模板与 ssr-data 已更新；请执行 npm run deploy:local 重新构建并部署前端，更新 /template 静态页与 sitemap。');
      if (!process.exitCode) process.exitCode = 1;
    }
  } else {
    console.log('提示：未在本流程中构建部署前端；如需更新 /template 静态页、sitemap 或让新物料生效，请执行 npm run deploy:local（部署时会自动执行 build:ssr，无需单独本地构建）。');
  }
  return publishResult;
}

async function runPublishExistingCli(input, opts) {
  const pkg = loadGeneratedPackage(input);
  console.log('\n准备发布本地已生成模板包（验证后上线）');
  printGeneratedPackageSummary(pkg);
  if (opts.deployFrontend) {
    console.log('  部署前端：  发布后自动执行 npm run deploy:local 构建并部署前端（含 build:ssr）');
  }
  console.log('  提示：请确认已打开 preview.html / preview.png / cover.png 完成本地验证。');
  const deployFrontend = Boolean(opts.deployFrontend);
  const buildSsr = deployFrontend ? false : opts.buildSsr === undefined ? false : Boolean(opts.buildSsr);
  const result = await publishExistingPackage(pkg, opts, {
    allowUnpublished: Boolean(opts.allowUnpublishedMaterials) || deployFrontend,
    buildSsr,
    deployFrontend
  });
  if (result?.deployFailed) {
    console.error('\n模板已发布上线，但前端部署失败，请修复后重新执行 npm run deploy:local。');
    process.exitCode = 1;
  } else {
    console.log('\n✔ 模板已发布上线');
    if (deployFrontend) console.log('✔ 前端已构建并部署（含 build:ssr），线上静态页与新物料已生效');
  }
}

async function runInteractivePublishWizard(opts) {
  const rl = readline.createInterface({ input, output });
  const lineQueue = [];
  const waiters = [];
  let inputClosed = false;
  class PublishCancel extends Error {}
  rl.on('line', (line) => {
    if (waiters.length) waiters.shift()(line);
    else lineQueue.push(line);
  });
  rl.on('close', () => {
    inputClosed = true;
    // 输入流结束（EOF / Ctrl+D / 管道意外断开）时用 null 区分「直接回车」，避免误触默认部署/发布
    while (waiters.length) waiters.shift()(null);
  });
  rl.on('SIGINT', () => {
    if (waiters.length) waiters.shift()('q');
    else lineQueue.push('q');
  });
  const ask = async (question) => {
    output.write(question);
    const raw = await new Promise((resolve) => {
      if (lineQueue.length) resolve(lineQueue.shift());
      else if (inputClosed) resolve(null);
      else waiters.push(resolve);
    });
    return raw === null ? null : String(raw || '').trim();
  };
  const askYesNo = async (label, defaultYes = false) => {
    for (;;) {
      const answer = await ask(
        `${label}（回车=${defaultYes ? '是' : '否'}，${defaultYes ? 'n' : 'y'}=${defaultYes ? '否' : '是'}）: `
      );
      if (answer === null) throw new PublishCancel();
      if (/^q$/i.test(answer)) throw new PublishCancel();
      if (!answer) return defaultYes;
      if (/^(y|yes|是)$/i.test(answer)) return true;
      if (/^(n|no|否)$/i.test(answer)) return false;
      console.log('请输入 y 或 n。');
    }
  };
  try {
    console.log('\n==============================================');
    console.log('  发布本地已生成模板包（验证后上线）');
    console.log('==============================================');
    const dirs = listGeneratedTemplateDirs();
    if (!dirs.length) {
      console.log('未找到本地已生成的模板包，请先在菜单中选择 1 生成模板。');
      return;
    }
    console.log('最近的本地模板包：');
    const maxShow = Math.min(dirs.length, 8);
    for (let index = 0; index < maxShow; index += 1) {
      const item = dirs[index];
      console.log(`  ${index + 1}. ${item.title}${item.published ? '（已发布）' : ''}`);
      console.log(`     ${item.rel}${item.generated_at ? ` · ${item.generated_at}` : ''}`);
    }
    let selectedDir = dirs[0].dir;
    for (;;) {
      const answer = await ask(`请选择要发布的模板包 [1-${maxShow}]（回车默认 1，也可输入目录路径，q 取消）: `);
      if (answer === null || /^q$/i.test(answer)) throw new PublishCancel();
      if (!answer) {
        selectedDir = dirs[0].dir;
        break;
      }
      if (/^\d+$/.test(answer)) {
        const index = Number(answer) - 1;
        if (index >= 0 && index < dirs.length) {
          selectedDir = dirs[index].dir;
          break;
        }
      } else {
        try {
          const candidate = resolveGeneratedOutputDir(answer);
          if (fs.existsSync(path.join(candidate, 'meta.json')) || fs.existsSync(path.join(candidate, 'template.json'))) {
            selectedDir = candidate;
            break;
          }
        } catch (error) {
          console.log(error.message);
        }
      }
      console.log('输入无效，请输入模板包编号或目录路径。');
    }

    const pkg = loadGeneratedPackage(selectedDir);
    console.log('');
    printGeneratedPackageSummary(pkg);
    if (pkg.meta.template_id) {
      console.log('\n该模板包已经发布过，不能重复发布。请从向导第 1 步重新生成新模板包后再发布。');
      return;
    }
    if (!fs.existsSync(pkg.coverPath)) {
      console.log('\n未找到 cover.png，无法发布。请返回重新生成模板，并在第 6 步开启预览图渲染。');
      return;
    }
    let allowUnpublished = Boolean(opts.allowUnpublishedMaterials);
    let deployFrontend = false;
    if (pkg.meta.new_materials?.generated && !allowUnpublished) {
      console.log('\n提示：本模板包含全新专属物料组件，需要重新构建并部署前端后线上才能正常渲染。');
      console.log('请选择处理方式（直接回车默认 1）：');
      console.log('  1. 先发布模板，再自动构建并部署前端（npm run deploy:local 已包含 build:ssr，一次完成，推荐）');
      console.log('  2. 已经手动构建部署前端，跳过部署继续发布模板');
      console.log('  3. 不部署，直接发布模板到线上（不推荐，部署前线上新物料无法正常渲染）');
      console.log('  4. 取消发布，稍后手动处理（本地模板保持不变）');
      let materialChoice = '1';
      for (;;) {
        const answer = await ask('请选择 [1-4]（回车默认 1）: ');
        if (answer === null || /^q$/i.test(answer)) throw new PublishCancel();
        if (!answer || answer === '1') {
          materialChoice = '1';
          break;
        }
        if (answer === '2') {
          materialChoice = '2';
          break;
        }
        if (answer === '3') {
          materialChoice = '3';
          break;
        }
        if (answer === '4' || /^(n|no|否)$/i.test(answer)) {
          materialChoice = '4';
          break;
        }
        console.log('请输入 1、2、3 或 4。');
      }
      if (materialChoice === '4') {
        console.log('已取消发布，本地模板保持不变。');
        return;
      }
      if (materialChoice === '1') {
        console.log('\n将执行：先发布模板（MinIO 封面 + MongoDB 入库 + 同步 ssr-data），再自动执行 npm run deploy:local');
        console.log('npm run deploy:local 已包含 pnpm build:ssr：生成新模板静态页与 sitemap → 校验 dist → 打包镜像并推送到 ACR → 远程部署前端');
        console.log('无需再单独执行本地 build:ssr；预计耗时数分钟，部署过程中请勿关闭终端。');
        const startDeploy = await askYesNo('确认发布模板并自动构建部署前端？', false);
        if (!startDeploy) {
          console.log('已取消发布，本地模板保持不变。');
          return;
        }
        deployFrontend = true;
        allowUnpublished = true;
      } else if (materialChoice === '2') {
        allowUnpublished = true;
      } else if (materialChoice === '3') {
        console.log('提醒：选择不部署直接发布后，新物料在线上前端部署前可能无法正常渲染。');
        allowUnpublished = true;
      }
    }
    let confirmed = true;
    if (!deployFrontend) {
      console.log('\n提示：请确认已在浏览器打开 preview.html / preview.png / cover.png 完成本地验证。');
      confirmed = await askYesNo('确认上传到线上？（MinIO 封面 + MongoDB 入库 + 同步 ssr-data）', false);
      if (!confirmed) {
        console.log('已取消发布，本地模板保持不变。');
        return;
      }
    }
    // 自动部署路径由 npm run deploy:local 统一执行 build:ssr；非自动部署路径默认不再单独本地构建
    const buildSsr = deployFrontend ? false : Boolean(opts.buildSsr);
    const result = await publishExistingPackage(pkg, opts, { allowUnpublished, buildSsr, deployFrontend });
    if (deployFrontend && result?.deployFailed) {
      console.log('\n模板已发布上线，但前端部署失败，请查看上方日志；修复后重新执行 npm run deploy:local 完成前端部署。');
    } else {
      console.log('\n✔ 模板已发布上线');
      if (deployFrontend) console.log('✔ 前端已构建并部署（含 build:ssr），线上静态页与新物料已生效');
    }
  } catch (error) {
    if (error instanceof PublishCancel) {
      console.log('\n已取消发布。');
      return;
    }
    console.error(`发布失败：${error.message}`);
    if (!process.exitCode) process.exitCode = 1;
  } finally {
    rl.close();
  }
}

function writePackage({ template, preset, content, opts, outDir, variant = 1, fingerprint, materialSet = null, styleFingerprint = '', similarStructures = [], layoutVariant = null }) {
  fs.mkdirSync(outDir, { recursive: true });
  const baseTitle = opts.title || preset.templateTitle || `${preset.name}简历模板`;
  const templateTitle = variant > 1 ? `${baseTitle} · 变体${variant}` : baseTitle;
  const role = opts.role || content.targetRole || preset.templatePost || '个人简历';
  template.version = template.version || '1.0.0';
  template.config = { ...(template.config || {}), title: `${content.name || '猫步简历'} - ${role}` };
  template.props = { ...(template.props || {}), title: templateTitle };

  const meta = {
    template_title: templateTitle,
    template_style: opts.style || preset.templateStyle,
    template_use: opts.use || preset.templateUse,
    template_industry: opts.industry || preset.templateIndustry,
    template_post: opts.post || preset.templatePost,
    preset: preset.id,
    preset_name: preset.name,
    archetype: preset.archetypeId,
    palette: preset.paletteId,
    typography: preset.typographyId,
    base_template: preset.baseId,
    module_count: (template.componentsTree || []).length,
    modules: (template.componentsTree || []).map((item) => item.componentName),
    new_materials: materialSet
      ? {
          generated: true,
          module_count: (materialSet.modules || []).length,
          title_count: (materialSet.titles || []).length,
          module_map: materialSet.module_map,
          title_map: materialSet.title_map,
          modules: materialSet.modules,
          titles: materialSet.titles,
          files: materialSet.files,
          modified_files: materialSet.modified_files
        }
      : { generated: false },
    variant,
    fingerprint,
    ...(layoutVariant ? { layout_variant: layoutVariant } : {}),
    ...(styleFingerprint ? { style_fingerprint: styleFingerprint } : {}),
    ...(similarStructures.length
      ? {
          similar_structure_templates: {
            count: similarStructures.length,
            examples: similarStructures.slice(0, 5)
          }
        }
      : {}),
    ...(opts._contentSource || opts.content ? { content_source: opts._contentSource || { type: 'file', file: opts.content } } : {}),
    ...(content?.jobProfile ? { content_profile: content.jobProfile } : {}),
    generated_at: new Date().toISOString()
  };

  fs.writeFileSync(path.join(outDir, 'template.json'), JSON.stringify(template, null, 2), 'utf8');
  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');
  if (materialSet) {
    fs.writeFileSync(path.join(outDir, 'materials.json'), JSON.stringify(materialSet, null, 2), 'utf8');
  }

  const readme = `# ${templateTitle}

由 Template Studio 预设「${preset.id}」生成。

- **预设分类**：${preset.category}
- **设计说明**：${preset.description}
- **基准模板**：${preset.baseId}
- **字体风格**：${preset.typography?.name || '原版字体'}（${preset.typographyId || 'default'}）${preset.typography?.description ? ` · ${preset.typography.description}` : ''}
- **变体序号**：${variant}
- **模板指纹**：\`${fingerprint}\`
- **生成时间**：${meta.generated_at}
- **简历标题**：${template.config.title}
- **模板风格 / 用途 / 行业 / 职位**：${meta.template_style} / ${meta.template_use} / ${meta.template_industry} / ${meta.template_post}
- **模块数量 / 物料**：${meta.module_count} 个 · ${meta.modules.join('、')}
- **专属物料**：${materialSet ? `已生成 ${(materialSet.modules || []).length} 个模块物料 + ${(materialSet.titles || []).length} 个标题物料（详见 materials.json）` : '复用现有物料组件'}

## 文件

| 文件 | 说明 |
| --- | --- |
| \`template.json\` | 完整 HJNewSchema 模板 JSON，可直接导入设计器 / 模板库 |
| \`meta.json\` | 模板元信息 |
| \`materials.json\` | 新生成的专属物料清单与源码改动文件（开启新物料时生成） |
| \`preview.png\` | 完整长图预览（开启渲染时生成，可直接打开查看） |
| \`cover.png\` | 600 × 800 封面图（开启渲染时生成，取简历顶部 3:4 区域裁切，不会压缩整页） |
| \`preview.html\` | 本地预览报告（开启渲染时生成，双击即可在浏览器同时查看完整预览、封面与模块信息，不上传线上） |

## 发布

- 交互式向导菜单 5 或命令行加 \`--publish\` 可自动上传封面到 MinIO、写入 MongoDB \`templates\` 集合并同步 \`ssr-data/resume.templates.json\`。
- 含新物料上线推荐使用 \`--publish-existing <outDir|latest> --deploy-frontend\`（或菜单 5 选择自动部署）：先发布模板，再执行 \`npm run deploy:local\` 统一完成 \`build:ssr\`（生成 \`/template\` 静态页与 sitemap）和前端部署，无需单独本地构建。
- 未使用 \`--publish\` 时，可按上面的说明手动发布。
`;
  fs.writeFileSync(path.join(outDir, 'README.md'), readme, 'utf8');
  return { meta, templateTitle };
}

/* ----------------------------- 线上发布 ----------------------------- */
function readDeployEnv() {
  const file = path.join(ROOT, 'deploy/web.env');
  if (!fs.existsSync(file)) {
    throw new Error('未找到 deploy/web.env，无法读取线上服务器配置（DEPLOY_SERVER）');
  }
  const env = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
  return env;
}

function runSsh(server, remoteCommand, input) {
  const isBinary = Buffer.isBuffer(input);
  const result = spawnSync(
    'ssh',
    ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', server, remoteCommand],
    {
      input,
      encoding: isBinary ? undefined : 'utf8',
      timeout: 180000,
      maxBuffer: 32 * 1024 * 1024
    }
  );
  if (result.error) throw result.error;
  const stdout = result.stdout ? result.stdout.toString() : '';
  const stderr = result.stderr ? result.stderr.toString() : '';
  if (result.status !== 0) {
    throw new Error(`SSH 远程命令执行失败（${result.status}）：${(stderr || stdout).trim().slice(0, 600)}`);
  }
  return stdout;
}

function syncSnapshot(record) {
  const snapshotPath = path.join(ROOT, 'ssr-data/resume.templates.json');
  if (!fs.existsSync(snapshotPath)) throw new Error('未找到 ssr-data/resume.templates.json');
  const raw = fs.readFileSync(snapshotPath, 'utf8').replace(/^\uFEFF/, '');
  const trimmed = raw.trimEnd();
  if (!trimmed.endsWith(']')) throw new Error('ssr-data/resume.templates.json 格式异常');
  const lastIndex = trimmed.lastIndexOf(']');
  const before = trimmed.slice(0, lastIndex).trimEnd();
  const after = trimmed.slice(lastIndex);
  const block = JSON.stringify(record, null, 2)
    .split('\n')
    .map((line) => `  ${line}`)
    .join('\n');
  const next = `${before},\n${block}\n${after}\n`;
  // 校验写入后可正常解析
  const parsed = JSON.parse(next);
  fs.writeFileSync(snapshotPath, next, 'utf8');
  return { snapshotPath, count: parsed.length };
}

function publishTemplate({ template, meta, outDir, opts }) {
  const coverPath = path.join(outDir, 'cover.png');
  if (!fs.existsSync(coverPath)) {
    throw new Error('未找到 cover.png，无法发布；请确保预览图渲染成功（需要本地 dev server）');
  }
  const deployEnv = readDeployEnv();
  const server = deployEnv.DEPLOY_SERVER;
  if (!server) throw new Error('deploy/web.env 缺少 DEPLOY_SERVER');

  const status = Number(opts.status || 1);
  if (![1, 3].includes(status)) throw new Error('--status 仅支持 1（已通过）或 3（待审核）');
  const objectId = crypto.randomBytes(12).toString('hex');
  const coverName = opts.coverName
    ? path.basename(String(opts.coverName))
    : `studio-${meta.preset}-${objectId.slice(0, 8)}-cover.png`;
  const coverBaseUrl = String(
    opts['cover-base-url'] || process.env.TEMPLATE_STUDIO_COVER_BASE || 'https://maobucv.com:9000/resume/createTemplate/'
  ).replace(/\/?$/, '/');
  const coverUrl = `${coverBaseUrl}${coverName}`;
  const publishedAt = new Date().toISOString();

  const doc = {
    _id: { $oid: objectId },
    template_title: meta.template_title,
    template_style: meta.template_style || '',
    template_use: meta.template_use || '',
    template_industry: meta.template_industry || '',
    template_post: meta.template_post || '',
    template_cover: coverUrl,
    template_views: 0,
    template_status: status,
    template_json: template,
    createDate: { $date: publishedAt },
    updateDate: { $date: publishedAt },
    __v: 0
  };

  const remoteDir = `/tmp/template-studio-${objectId}`;
  console.log('\n▶ 正在上传封面到 MinIO 并写入 MongoDB ...');
  runSsh(server, `mkdir -p ${remoteDir} && chmod 700 ${remoteDir}`);
  runSsh(server, `cat > ${remoteDir}/doc.json`, JSON.stringify(doc));
  runSsh(server, `cat > ${remoteDir}/cover.png`, fs.readFileSync(coverPath));

  const remoteScript = `set -euo pipefail
set -a
. /www/wwwroot/resume-server/deploy/server.env
set +a
REMOTE_DIR="${remoteDir}"
DOC_TMP="/tmp/studio-doc-${objectId}.json"
cleanup() {
  rm -rf "$REMOTE_DIR" || true
  docker exec resume-mongodb rm -f "$DOC_TMP" >/dev/null 2>&1 || true
}
trap cleanup EXIT
MINIO_DIR="\${MINIO_DATA_DIR:-/www/wwwroot/resume-server/minio/data}/resume/createTemplate"
mkdir -p "$MINIO_DIR"
cp "$REMOTE_DIR/cover.png" "$MINIO_DIR/${coverName}"
chmod 644 "$MINIO_DIR/${coverName}"
docker cp "$REMOTE_DIR/doc.json" "resume-mongodb:\${DOC_TMP}"
docker exec resume-mongodb mongoimport --host 127.0.0.1 -u "$DB_USER" -p "$DB_PASS" --authenticationDatabase "\${DB_AUTH_SOURCE:-admin}" -d "$DB_NAME" -c templates --file "\${DOC_TMP}"
docker exec resume-mongodb mongo --quiet --host 127.0.0.1 -u "$DB_USER" -p "$DB_PASS" --authenticationDatabase "\${DB_AUTH_SOURCE:-admin}" "$DB_NAME" --eval "var d=db.templates.findOne({_id:ObjectId('${objectId}')}); print(d ? 'VERIFIED:'+d.template_title : 'MISSING');"
`;
  const publishOutput = runSsh(server, 'bash -s', remoteScript);
  if (!publishOutput.includes('VERIFIED:')) {
    throw new Error(`MongoDB 入库校验失败: ${publishOutput.trim().slice(0, 300)}`);
  }

  const snapshot = syncSnapshot(doc);

  meta.template_id = objectId;
  meta.template_cover = coverUrl;
  meta.template_status = status;
  meta.published_at = publishedAt;
  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');

  const readmePath = path.join(outDir, 'README.md');
  if (fs.existsSync(readmePath)) {
    const readme = fs.readFileSync(readmePath, 'utf8').replace(/\s*$/, '\n');
    const extra = `\n## 发布信息\n\n- **MongoDB _id**：\`${objectId}\`\n- **模板状态**：\`${status}\`（1 已通过 / 3 待审核）\n- **MinIO 封面**：${coverUrl}\n- **发布时间**：${publishedAt}\n- **已同步快照**：\`ssr-data/resume.templates.json\`（共 ${snapshot.count} 条）\n`;
    if (!readme.includes('## 发布信息')) fs.writeFileSync(readmePath, readme + extra, 'utf8');
  }

  return { objectId, coverName, coverUrl, status, publishedAt, snapshotCount: snapshot.count };
}

function uploadRefreshedCover(pkg) {
  const coverUrl = String(pkg.meta.template_cover || '').trim();
  if (!coverUrl) throw new Error('该模板包尚未发布或 meta.json 缺少 template_cover，无法覆盖上传线上封面');
  let coverName = '';
  try {
    coverName = decodeURIComponent(new URL(coverUrl).pathname.split('/').filter(Boolean).pop() || '');
  } catch (error) {
    throw new Error(`无法解析 template_cover 文件名：${coverUrl}`);
  }
  if (!/^[A-Za-z0-9._-]+$/.test(coverName)) throw new Error(`template_cover 文件名不合法：${coverName || coverUrl}`);
  const coverPath = path.join(pkg.outDir, 'cover.png');
  if (!fs.existsSync(coverPath)) throw new Error('未找到 cover.png，无法覆盖上传线上封面');
  const deployEnv = readDeployEnv();
  const server = deployEnv.DEPLOY_SERVER;
  if (!server) throw new Error('deploy/web.env 缺少 DEPLOY_SERVER');
  const remoteTmp = `/tmp/studio-cover-refresh-${Date.now()}-${process.pid}.png`;
  console.log(`\n▶ 正在覆盖上传刷新后的封面到 MinIO: ${coverName}`);
  runSsh(server, `cat > ${remoteTmp}`, fs.readFileSync(coverPath));
  const script = `set -euo pipefail
TMP="${remoteTmp}"
cleanup() { rm -f "$TMP" || true; }
trap cleanup EXIT
set -a
. /www/wwwroot/resume-server/deploy/server.env
set +a
MINIO_DIR="\${MINIO_DATA_DIR:-/www/wwwroot/resume-server/minio/data}/resume/createTemplate"
mkdir -p "$MINIO_DIR"
cp "$TMP" "$MINIO_DIR/${coverName}"
chmod 644 "$MINIO_DIR/${coverName}"
test -s "$MINIO_DIR/${coverName}"
echo "COVER_UPDATED:${coverName}:$(stat -c%s "$MINIO_DIR/${coverName}")"
`;
  const out = runSsh(server, 'bash -s', script);
  if (!out.includes(`COVER_UPDATED:${coverName}:`)) {
    throw new Error(`MinIO 封面覆盖上传校验失败: ${out.trim().slice(0, 300)}`);
  }
  console.log(`✔ 已覆盖上传 MinIO 封面: ${coverUrl}`);
  console.log('提示：MongoDB 与 ssr-data 中的封面 URL 未变化；如页面缓存了旧图，可刷新浏览器缓存。');
}

function runBuildSsr() {
  console.log('\n▶ 正在执行 npm run build:ssr 更新静态预渲染页与 sitemap ...');
  const npmExecPath = process.env.npm_execpath;
  let result;
  if (npmExecPath && /\.(?:cjs|mjs|js)$/i.test(npmExecPath) && fs.existsSync(npmExecPath)) {
    // 通过当前 Node 执行 npm/pnpm CLI，避免 Windows 直接 spawn npm.cmd 触发 EINVAL
    result = spawnSync(process.execPath, [npmExecPath, 'run', 'build:ssr'], {
      cwd: ROOT,
      stdio: 'inherit',
      timeout: 600000
    });
  } else {
    result = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build:ssr'], {
      cwd: ROOT,
      stdio: 'inherit',
      timeout: 600000,
      shell: process.platform === 'win32'
    });
  }
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`npm run build:ssr 失败（退出码 ${result.status}）`);
  console.log('✔ npm run build:ssr 完成');
}

function runFrontendDeploy() {
  console.log('\n▶ 正在执行 npm run deploy:local 构建并部署前端（包含 build:ssr，耗时较长，请稍候）...');
  const cliPath = path.join(ROOT, 'deploy', 'cli.js');
  if (!fs.existsSync(cliPath)) throw new Error(`未找到部署脚本：${cliPath}`);
  const result = spawnSync(process.execPath, [cliPath, 'local-deploy'], {
    cwd: ROOT,
    stdio: 'inherit',
    timeout: 30 * 60 * 1000
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`npm run deploy:local 失败（退出码 ${result.status}）`);
  console.log('✔ 前端构建并部署完成');
}

/* ----------------------------- 自检 ----------------------------- */
async function createRuntimePreviewPage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 1300, deviceScaleFactor: 1 });
  const errors = [];
  const consoleErrors = [];
  let currentTemplate = null;
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  };
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: cors, body: '' });
    if (url.includes('/getUsertemplate/')) {
      return req.respond({
        status: 200,
        contentType: 'application/json',
        headers: cors,
        body: JSON.stringify({
          data: { status: 200, data: { template_title: 'verify', template_json: currentTemplate } }
        })
      });
    }
    if (url.includes('/huajian/')) {
      return req.respond({
        status: 200,
        contentType: 'application/json',
        headers: cors,
        body: JSON.stringify({ data: { status: 200, data: [] } })
      });
    }
    req.continue();
  });
  return {
    page,
    errors,
    consoleErrors,
    setTemplate(template) {
      currentTemplate = template;
    },
    reset() {
      errors.length = 0;
      consoleErrors.length = 0;
    }
  };
}

async function renderRuntimeTemplate(ctx, template, baseUrl, key, options = {}) {
  ctx.reset();
  ctx.setTemplate(template);
  const url = `${baseUrl.replace(/\/+$/, '')}/resumePreview?type=page&id=studio-verify-${key}-${Date.now()}`;
  await ctx.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await ctx.page.waitForSelector('.page-wrapper', { timeout: 30000 });
  await new Promise((resolve) => setTimeout(resolve, options.waitMs ?? 350));
  const info = await ctx.page.evaluate(async (needFonts) => {
    if (needFonts && document.fonts?.ready) {
      await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 8000))]);
    }
    const overlay = document.querySelector('vite-error-overlay');
    const fonts = [];
    if (document.fonts) {
      document.fonts.forEach((font) => {
        if (font.status === 'loaded') fonts.push(font.family.replace(/^["']|["']$/g, ''));
      });
    }
    const overlayText = overlay
      ? (overlay.shadowRoot?.textContent || overlay.textContent || 'vite-error-overlay')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 200)
      : '';
    return {
      text: document.querySelector('.page-wrapper')?.innerText || '',
      overlay: overlayText,
      fonts: [...new Set(fonts)]
    };
  }, Boolean(options.needFonts));
  return { ...info, errors: [...ctx.errors] };
}

async function runRuntimeChecks(baseUrl, check) {
  let puppeteer;
  try {
    puppeteer = (await import('puppeteer')).default;
  } catch (error) {
    await check('运行时自检依赖', () => ({ fail: `未安装 puppeteer：${error.message}` }));
    return;
  }
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  try {
    let ctx = await createRuntimePreviewPage(browser);
    const tableSelectors = [
      '.table-resume-title',
      '.table-base-info',
      '.table-job-intention',
      '.table-edu-box',
      '.table-skill-box',
      '.table-exp-box',
      '.table-awards-box',
      '.table-text-box',
      '.table-works-box'
    ];

    await check('运行时·表格风渲染与显隐开关', async () => {
      const preset = presets[resolvePresetId('table-grid-pine-default')];
      const { template } = buildTemplateFromPreset(preset, defaultContent);
      const normal = await renderRuntimeTemplate(ctx, template, baseUrl, 'table-normal', { waitMs: 700 });
      const problems = [];
      if (normal.errors.length) problems.push(`脚本错误：${normal.errors[0].slice(0, 120)}`);
      if (normal.overlay) problems.push(`出现错误覆盖层：${normal.overlay}`);
      if (!normal.text.includes('猫步简历')) problems.push('页面未渲染出示例姓名');
      const counts = await ctx.page.evaluate((selectors) => {
        const result = {};
        selectors.forEach((selector) => {
          result[selector] = document.querySelectorAll(selector).length;
        });
        return result;
      }, tableSelectors);
      for (const selector of tableSelectors) {
        if (!counts[selector]) problems.push(`缺少渲染元素 ${selector}`);
      }
      if ((counts['.table-exp-box'] || 0) < 4) problems.push('经验类表格模块渲染数量不足');
      if ((counts['.table-text-box'] || 0) < 2) problems.push('文本类表格模块渲染数量不足');

      const hidden = JSON.parse(JSON.stringify(template));
      for (const module of hidden.componentsTree || []) {
        for (const value of Object.values(module.props || {})) {
          if (value && typeof value === 'object' && 'show' in value) value.show = false;
        }
      }
      const hiddenResult = await renderRuntimeTemplate(ctx, hidden, baseUrl, 'table-hidden', { waitMs: 500 });
      if (hiddenResult.errors.length) problems.push(`关闭显隐后脚本错误：${hiddenResult.errors[0].slice(0, 120)}`);
      if (hiddenResult.overlay) problems.push(`关闭显隐后出现错误覆盖层：${hiddenResult.overlay}`);
      const leftTexts = await ctx.page.evaluate((selectors) => {
        const result = {};
        selectors.forEach((selector) => {
          result[selector] = Array.from(document.querySelectorAll(selector))
            .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
            .filter(Boolean);
        });
        return result;
      }, tableSelectors);
      for (const [selector, texts] of Object.entries(leftTexts)) {
        if (texts.length) problems.push(`关闭全部显隐后 ${selector} 仍有内容：${texts[0].slice(0, 30)}`);
      }
      return problems.length
        ? { fail: problems.slice(0, 6).join('；') }
        : `正常渲染 ${Object.values(counts).reduce((a, b) => a + b, 0)} 个表格模块；全部字段关闭后无残留内容`;
    });

    await check('运行时·全部 30 种版式渲染', async () => {
      const problems = [];
      let rendered = 0;
      for (const archetype of archetypeList) {
        const presetId = `${archetype.id}-${paletteList[0].id}-default`;
        const preset = presets[presetId];
        if (!preset) {
          problems.push(`${archetype.id} 缺少默认预设`);
          continue;
        }
        const { template } = buildTemplateFromPreset(preset, defaultContent);
        let result;
        try {
          result = await renderRuntimeTemplate(ctx, template, baseUrl, `arch-${archetype.id}`, { waitMs: 260 });
        } catch (error) {
          // 偶发路由 / 热更新抖动时，换新页面重试一次并保留明确报错信息
          await ctx.page.close().catch(() => {});
          ctx = await createRuntimePreviewPage(browser);
          try {
            result = await renderRuntimeTemplate(ctx, template, baseUrl, `arch-${archetype.id}-retry`, { waitMs: 400 });
          } catch (retryError) {
            problems.push(`${archetype.id} 渲染失败：${retryError.message.slice(0, 100)}`);
            continue;
          }
        }
        if (result.errors.length) problems.push(`${archetype.id} 脚本错误：${result.errors[0].slice(0, 100)}`);
        if (result.overlay) problems.push(`${archetype.id} 出现错误覆盖层：${result.overlay}`);
        if (!result.text || result.text.replace(/\s+/g, '').length < 10) problems.push(`${archetype.id} 渲染内容为空`);
        rendered += 1;
      }
      return problems.length
        ? { fail: problems.slice(0, 8).join('；') + (problems.length > 8 ? ` 等 ${problems.length} 项` : '') }
        : `${rendered} 种版式均正常渲染（无脚本错误 / 无错误覆盖层）`;
    });

    await check('运行时·10 种字体风格加载', async () => {
      const problems = [];
      for (const typography of typographyList) {
        const preset = presets[`songlan-material-pine-${typography.id}`];
        if (!preset) {
          problems.push(`缺少预设 songlan-material-pine-${typography.id}`);
          continue;
        }
        const { template } = buildTemplateFromPreset(preset, defaultContent);
        const result = await renderRuntimeTemplate(ctx, template, baseUrl, `font-${typography.id}`, {
          waitMs: 400,
          needFonts: true
        });
        const expected = typography.bodyFont
          ? [...new Set([typography.bodyFont, typography.headingFont])]
          : ['微软雅黑', '方正书宋简体'];
        const missing = expected.filter((font) => !result.fonts.includes(font));
        if (missing.length) problems.push(`${typography.id} 缺少字体加载：${missing.join('、')}`);
        if (result.errors.length) problems.push(`${typography.id} 脚本错误`);
        if (result.overlay) problems.push(`${typography.id} 出现错误覆盖层`);
      }
      return problems.length
        ? { fail: problems.slice(0, 6).join('；') }
        : `${typographyList.length} 种字体风格的正文 / 标题字体均成功加载`;
    });

    await check('运行时·PDF 导出冒烟', async () => {
      const preset = presets[resolvePresetId('table-grid-pine-default')];
      const { template } = buildTemplateFromPreset(preset, defaultContent);
      const result = await renderRuntimeTemplate(ctx, template, baseUrl, 'pdf-smoke', { waitMs: 500 });
      if (result.errors.length || result.overlay) {
        return { fail: 'PDF 导出前页面存在脚本错误或错误覆盖层' };
      }
      const pdf = await ctx.page.pdf({
        printBackground: true,
        width: '820px',
        height: '1160px',
        pageRanges: '1'
      });
      const buffer = Buffer.from(pdf);
      if (buffer.length < 10000 || !buffer.subarray(0, 5).toString().startsWith('%PDF')) {
        return { fail: `PDF 文件异常（${buffer.length} 字节）` };
      }
      return `PDF 冒烟导出成功（${Math.round(buffer.length / 1024)}KB）`;
    });

    await ctx.page.close();
  } finally {
    await browser.close();
  }
}

async function runVerify(options = {}) {
  const results = [];
  const pass = (name, detail = '') => {
    results.push({ name, ok: true, detail });
    console.log(`✔ ${name}${detail ? ` — ${detail}` : ''}`);
  };
  const fail = (name, detail = '') => {
    results.push({ name, ok: false, detail });
    console.error(`✘ ${name}${detail ? ` — ${detail}` : ''}`);
  };
  const check = async (name, fn) => {
    try {
      const detail = await fn();
      if (detail && typeof detail === 'object' && detail.fail) {
        fail(name, detail.fail);
      } else {
        pass(name, typeof detail === 'string' ? detail : '');
      }
    } catch (error) {
      fail(name, error.message);
    }
  };

  console.log('模板生成器自检（Template Studio Verify）\n');

  const designerDir = path.join(ROOT, 'src/views/createTemplate/designer');
  const tableModules = [
    { name: 'ResumeTitle_5', vueFolder: 'ResumeTitle', schemaFolder: 'resume_title', cssFolder: 'resume_title' },
    { name: 'BaseInfo_15', vueFolder: 'BaseInfo', schemaFolder: 'base_info', cssFolder: 'base_info' },
    { name: 'JobIntention_12', vueFolder: 'JobIntention', schemaFolder: 'job_intention', cssFolder: 'job_intention' },
    { name: 'EduBackground_14', vueFolder: 'EduBackground', schemaFolder: 'edu_background', cssFolder: 'edu_background' },
    { name: 'SkillSpecialties_18', vueFolder: 'SkillSpecialties', schemaFolder: 'skill_specialties', cssFolder: 'skill_specialties' },
    { name: 'CampusExperience_13', vueFolder: 'CampusExperience', schemaFolder: 'campus_experience', cssFolder: 'campus_experience' },
    { name: 'InternshipExperience_13', vueFolder: 'InternshipExperience', schemaFolder: 'intership_experience', cssFolder: 'internship_experience' },
    { name: 'WorkExperience_13', vueFolder: 'WorkExperience', schemaFolder: 'work_experience', cssFolder: 'work_experience' },
    { name: 'ProjectExperience_13', vueFolder: 'ProjectExperience', schemaFolder: 'project_experience', cssFolder: 'project_experience' },
    { name: 'Awards_14', vueFolder: 'Awards', schemaFolder: 'awards', cssFolder: 'awards' },
    { name: 'Hobbies_14', vueFolder: 'Hobbies', schemaFolder: 'hobbies', cssFolder: 'hobbies' },
    { name: 'SelfEvaluation_12', vueFolder: 'SelfEvaluation', schemaFolder: 'self_evaluation', cssFolder: 'self_evaluation' },
    { name: 'WorksDisplay_12', vueFolder: 'WorksDisplay', schemaFolder: 'works_display', cssFolder: 'works_display' }
  ];

  await check('预设数量与结构', () => {
    const total = Object.keys(presets).length;
    const expected = archetypeList.length * paletteList.length * typographyList.length;
    if (total < 1000) return { fail: `预设数量不足 1000：当前 ${total}` };
    if (total !== expected) return { fail: `预设数量 ${total} 与组合数 ${expected} 不一致` };
    return `${total} 套 = ${archetypeList.length} 版式 × ${paletteList.length} 配色 × ${typographyList.length} 字体风格`;
  });

  await check('预设唯一性与现有模板比对', () => {
    const ok = validateAllPresets();
    return ok ? `全部 ${Object.keys(presets).length} 套唯一，且不与本地 / 线上快照模板重复` : { fail: '存在重复预设或与现有模板冲突' };
  });

  await check('基准模板完整性', () => {
    const problems = [];
    const tableBasePath = path.join(__dirname, 'bases/table-grid.json');
    const materialBasePath = path.join(__dirname, 'bases/songlan-material.json');
    if (!fs.existsSync(tableBasePath)) problems.push('缺少 bases/table-grid.json');
    if (!fs.existsSync(materialBasePath)) problems.push('缺少 bases/songlan-material.json');
    if (!problems.length) {
      const tableBase = JSON.parse(fs.readFileSync(tableBasePath, 'utf8'));
      const materialBase = JSON.parse(fs.readFileSync(materialBasePath, 'utf8'));
      if ((tableBase.componentsTree || []).length !== 13) problems.push('表格风基准模板模块数不是 13');
      if ((materialBase.componentsTree || []).length !== 13) problems.push('松岚物料基准模板模块数不是 13');
      const resumeTitle = (tableBase.componentsTree || []).find((item) => item.componentName === 'ResumeTitle_5');
      if (!resumeTitle) problems.push('表格风基准模板缺少 ResumeTitle_5');
      else if (resumeTitle.css?.height !== 'auto') problems.push('ResumeTitle_5 基准高度应为 auto');
      const expectedTable = tableModules.map((item) => item.name).concat('ModuleTitle_21');
      const actualTable = (tableBase.componentsTree || []).map((item) => item.componentName).concat(
        (tableBase.componentsTree || []).map((item) => item.customProps?.ModuleTitleCpt).filter(Boolean)
      );
      for (const name of expectedTable) {
        if (!actualTable.includes(name)) problems.push(`表格风基准模板缺少物料 ${name}`);
      }
    }
    return problems.length ? { fail: problems.join('；') } : 'songlan-material / table-grid 均为 13 模块，表格风标题高度正常';
  });

  await check('模板结构完整性（30 种版式）', () => {
    const problems = [];
    for (const archetype of archetypeList) {
      const presetId = `${archetype.id}-${paletteList[0].id}-default`;
      const preset = presets[presetId];
      if (!preset) {
        problems.push(`缺少默认预设 ${presetId}`);
        continue;
      }
      const { template } = buildTemplateFromPreset(preset, defaultContent);
      const templateProblems = validateTemplateIntegrity(template);
      if (templateProblems.length) {
        problems.push(`${archetype.id}: ${templateProblems.slice(0, 3).join('、')}`);
      }
    }
    return problems.length
      ? { fail: problems.slice(0, 8).join('；') + (problems.length > 8 ? ` 等 ${problems.length} 项` : '') }
      : '30 种版式模板引用的 Vue / schema / customCss / 注册 / 标题物料均完整';
  });

  await check('表格风物料文件与注册', () => {
    const problems = [];
    const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
    const customCssIndex = read(path.join(designerDir, 'schema/customCss/index.ts'));
    const registerModules = read(path.join(designerDir, 'utils/registerModules.ts'));
    const themeColorProps = read(path.join(designerDir, 'dicts/themeColorProps.ts'));
    const titleIndex = read(path.join(designerDir, 'modules/ModuleTitle/index.ts'));
    for (const item of tableModules) {
      const files = [
        ['Vue', path.join(designerDir, 'modules', item.vueFolder, `${item.name}.vue`)],
        ['schema', path.join(designerDir, 'schema/modules', item.schemaFolder, `${item.name}.ts`)],
        ['customCss', path.join(designerDir, 'schema/customCss', item.cssFolder, `${item.name}.ts`)],
        ['缩略图', path.join(designerDir, 'screenShot', `${item.name}.png`)]
      ];
      for (const [label, file] of files) {
        if (!fs.existsSync(file)) problems.push(`${item.name} 缺少${label}`);
      }
      if (!read(path.join(designerDir, 'schema/modules', item.schemaFolder, 'index.ts')).includes(item.name)) {
        problems.push(`${item.name} 未注册到分类 index.ts`);
      }
      if (!customCssIndex.includes(item.name)) problems.push(`${item.name} 未注册到 customCss/index.ts`);
      if (!registerModules.includes(item.name)) problems.push(`${item.name} 未注册到 registerModules.ts`);
      if (!themeColorProps.includes(`${item.name}:`)) problems.push(`${item.name} 缺少 themeColorProps 映射`);
    }
    const titleFiles = [
      ['Vue', path.join(designerDir, 'modules/ModuleTitle/ModuleTitle_21.vue')],
      ['customCss', path.join(designerDir, 'schema/customCss/module_title/Module_Title_21.ts')],
      ['缩略图', path.join(ROOT, 'src/assets/images/moduleTitle/ModuleTitle_21.png')]
    ];
    for (const [label, file] of titleFiles) {
      if (!fs.existsSync(file)) problems.push(`ModuleTitle_21 缺少${label}`);
    }
    if (!titleIndex.includes('ModuleTitle_21')) problems.push('ModuleTitle_21 未注册到 ModuleTitle/index.ts');
    if (!customCssIndex.includes('ModuleTitle_21')) problems.push('ModuleTitle_21 未注册到 customCss/index.ts');
    if (!themeColorProps.includes('ModuleTitle_21:')) problems.push('ModuleTitle_21 缺少 themeColorProps 映射');
    return problems.length ? { fail: problems.join('；') } : `${tableModules.length} 个表格模块 + ModuleTitle_21 文件与注册完整`;
  });

  await check('表格风缩略图尺寸', async () => {
    let sharp = null;
    try {
      sharp = (await import('sharp')).default;
    } catch (error) {
      // 未安装 sharp 时退化为文件存在检查
    }
    const files = tableModules.map((item) => path.join(designerDir, 'screenShot', `${item.name}.png`));
    files.push(path.join(ROOT, 'src/assets/images/moduleTitle/ModuleTitle_21.png'));
    const problems = [];
    for (const file of files) {
      if (!fs.existsSync(file)) {
        problems.push(`缺少 ${path.basename(file)}`);
        continue;
      }
      if (sharp) {
        const meta = await sharp(file).metadata();
        if ((meta.width || 0) < 800 || (meta.height || 0) < 40) {
          problems.push(`${path.basename(file)} 尺寸过小（${meta.width}x${meta.height}），可能仍是占位图`);
        }
      } else if (fs.statSync(file).size < 3000) {
        problems.push(`${path.basename(file)} 文件过小`);
      }
    }
    return problems.length ? { fail: problems.join('；') } : `${files.length} 张真实渲染缩略图尺寸正常`;
  });

  await check('表格风物料显隐开关（字段级契约）', () => {
    const tableBase = JSON.parse(fs.readFileSync(path.join(__dirname, 'bases/table-grid.json'), 'utf8'));
    const problems = validateTableTemplateVisibility(tableBase);
    return problems.length
      ? { fail: problems.join('；') }
      : '13 个表格物料对应字段均在 Vue 组件 / 子组件中读取 props.show（含 BaseInfo helpers、显隐字段逐项校验）';
  });

  await check('字体风格支持（@font-face）', () => {
    const required = new Set(['微软雅黑']);
    for (const typo of typographyList) {
      if (typo.bodyFont) required.add(typo.bodyFont);
      if (typo.headingFont) required.add(typo.headingFont);
    }
    const faces = new Set();
    for (const file of ['src/assets/font/font.css', 'src/assets/font/designerFont.css']) {
      const full = path.join(ROOT, file);
      if (!fs.existsSync(full)) continue;
      const css = fs.readFileSync(full, 'utf8');
      for (const block of css.match(/@font-face\s*\{[^}]*\}/g) || []) {
        const match = block.match(/font-family\s*:\s*(?:['"]([^'"]+)['"]|([^;\s}]+))/);
        if (match) faces.add((match[1] || match[2]).trim());
      }
    }
    const missing = [...required].filter((name) => !faces.has(name));
    return missing.length ? { fail: `缺少 @font-face：${missing.join('、')}` } : `${required.size} 个字体均已在 @font-face 中注册`;
  });

  await check('npm 脚本配置', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    const scripts = pkg.scripts || {};
    const missing = ['template:studio', 'template:studio:verify', 'template:studio:verify:runtime'].filter(
      (name) => !scripts[name]
    );
    return missing.length
      ? { fail: `package.json 缺少脚本：${missing.join('、')}` }
      : 'template:studio / template:studio:verify / template:studio:verify:runtime 已配置';
  });

  await check('行业职业内容库', () => {
    const problems = [];
    if (industries.length < 30) problems.push(`行业覆盖不足: ${industries.length}`);
    if (contentRoles.length < 70) problems.push(`职业覆盖不足: ${contentRoles.length}`);
    for (const industry of industries) {
      if (!industry.roles.length) problems.push(`行业无职业: ${industry.id}`);
    }
    const ids = new Set();
    const schoolSet = new Set();
    const salarySet = new Set();
    let certRoleCount = 0;
    let credentialCount = 0;
    for (const role of contentRoles) {
      if (ids.has(role.id)) problems.push(`职业 ID 重复: ${role.id}`);
      ids.add(role.id);
      if (!industries.some((item) => item.id === role.industryId)) {
        problems.push(`职业行业不存在: ${role.id} -> ${role.industryId}`);
      }
      for (const key of ['title', 'city', 'major', 'abstract', 'skills', 'work', 'projects', 'courses']) {
        if (!role[key] || (Array.isArray(role[key]) && !role[key].length)) {
          problems.push(`职业缺少字段: ${role.id}.${key}`);
        }
      }
      const tiers = [1, 2, 4, 7, 12].map((years) => {
        try {
          return buildContentFromLibrary({ roleId: role.id, years });
        } catch (error) {
          problems.push(`生成失败: ${role.id}(${years}年) ${error.message}`);
          return null;
        }
      });
      const valid = tiers.filter(Boolean);
      if (valid.some((content) => content.certificates?.length)) certRoleCount += 1;
      for (const content of valid) {
        if (content.name !== '猫步简历') problems.push(`${role.id} 姓名字段非猫步简历`);
        if (content.targetRole !== role.title) problems.push(`${role.id} 目标岗位不一致`);
        if (!content.jobIntention?.intendedPositions || !content.jobIntention?.expectedIndustry) {
          problems.push(`${role.id} 缺少求职意向或期望行业`);
        }
        if (!/薪$/.test(content.jobIntention?.expectSalary || '')) {
          problems.push(`${role.id} 缺少城市/行业薪资区间`);
        }
        if (!content.jobIntention?.jobStatus || !content.jobIntention?.availableDate) {
          problems.push(`${role.id} 缺少求职状态或到岗时间`);
        }
        salarySet.add(content.jobIntention?.expectSalary);
        if (!content.work?.length || !content.work[0].items?.length) problems.push(`${role.id} 缺少工作内容`);
        if (
          !content.work?.every(
            (item) => item.department && item.companyIndustry && item.companySize && item.companyType
          )
        ) {
          problems.push(`${role.id} 缺少部门/公司行业/规模信息`);
        }
        if (!content.work?.[0].posts?.includes('（')) problems.push(`${role.id} 工作职位未带部门`);
        if (!content.projects?.length || !content.projects[0].items?.length) problems.push(`${role.id} 缺少项目内容`);
        if (!content.projects.every((item) => item.projectRole && item.projectBackground && item.link)) {
          problems.push(`${role.id} 缺少项目角色/背景/链接`);
        }
        if (!content.education?.length) problems.push(`${role.id} 缺少教育经历`);
        for (const edu of content.education || []) {
          if (!edu.schoolName || !edu.degree || !edu.majorCourse?.includes('主修课程')) {
            problems.push(`${role.id} 教育经历字段不完整`);
          }
          schoolSet.add(edu.schoolName);
        }
        if (!content.skills?.length || content.skills.length < 6 || content.skills.length > 7) {
          problems.push(`${role.id} 技能数量异常: ${content.skills?.length}`);
        }
        if (!content.skills?.every((item) => item.skillName && item.proficiency && item.introduce)) {
          problems.push(`${role.id} 技能缺少描述`);
        }
        if (content.skills?.at(-1)?.skillName) credentialCount += 1;
        if (!Array.isArray(content.certificates) || !Array.isArray(content.languages) || !content.languages.length) {
          problems.push(`${role.id} 缺少证书或语言能力`);
        }
        if (!content.keywords?.length) problems.push(`${role.id} 缺少关键词`);
        if (!content.works?.length || !content.works.every((item) => item.worksLink)) {
          problems.push(`${role.id} 缺少作品链接`);
        }
        if (!content.jobProfile?.roleId || !content.jobProfile?.portfolio) {
          problems.push(`${role.id} 缺少完整职业画像`);
        }
        if (!content.selfEvaluation?.trim()) problems.push(`${role.id} 缺少自我评价`);
      }
      const fingerprints = new Set(
        valid.map((content) =>
          JSON.stringify({
            salary: content.jobIntention?.expectSalary,
            workPosts: content.work.map((item) => item.posts),
            workItems: content.work.map((item) => item.items),
            awards: content.awards.map((item) => item.awardsName),
            selfEvaluation: content.selfEvaluation
          })
        )
      );
      if (fingerprints.size !== valid.length) problems.push(`${role.id} 不同工作年限内容未区分`);
    }
    if (schoolSet.size < 10) problems.push(`学校多样性不足: ${schoolSet.size}`);
    if (salarySet.size < 20) problems.push(`薪资区间多样性不足: ${salarySet.size}`);
    if (certRoleCount < 30) problems.push(`持证职业覆盖不足: ${certRoleCount}`);
    if (credentialCount < contentRoles.length * 5) {
      problems.push(`证书/语言技能条目不完整: ${credentialCount}`);
    }
    return problems.length
      ? { fail: problems.slice(0, 6).join('; ') }
      : `${industries.length} 个行业 / ${contentRoles.length} 个职业 / ${experienceOptions.length} 档工作年限（${contentRoles.length * experienceOptions.length} 种组合），${schoolSet.size} 所院校、${salarySet.size} 档城市薪资、${certRoleCount} 个持证职业，字段与年限分层校验通过`;
  });

  if (options.runtime) {
    console.log('\n--- 浏览器运行时自检（需要本地 dev server）---');
    await runRuntimeChecks(options.baseUrl || 'http://localhost:8888', check);
  }

  const failed = results.filter((item) => !item.ok);
  console.log(`\n自检结果：${results.length - failed.length}/${results.length} 项通过`);
  if (failed.length) {
    console.error('未通过项：');
    for (const item of failed) console.error(`  - ${item.name}${item.detail ? `：${item.detail}` : ''}`);
    return false;
  }
  console.log('Template Studio 自检全部通过 ✔');
  return true;
}

async function main() {
  const rawArgs = process.argv.slice(2);
  const opts = parseArgs(rawArgs);
  if (opts.help) return usage();

  if (opts.refreshPreview) {
    const pkg = loadGeneratedPackage(opts.refreshPreview);
    const baseUrl = (opts['base-url'] || process.env.TEMPLATE_STUDIO_URL || 'http://localhost:8888').replace(/\/+$/, '');
    const ok = await renderPreview({ template: pkg.template, outDir: pkg.outDir, baseUrl });
    if (!ok) {
      process.exitCode = 1;
      return;
    }
    if (opts.uploadCover) uploadRefreshedCover(pkg);
    return;
  }

  if (opts.refreshThumbnails) {
    const outDir = path.resolve(process.cwd(), opts.refreshThumbnails);
    const templatePath = path.join(outDir, 'template.json');
    const materialsPath = path.join(outDir, 'materials.json');
    if (!fs.existsSync(templatePath)) throw new Error(`未找到模板 JSON: ${templatePath}`);
    if (!fs.existsSync(materialsPath)) throw new Error(`未找到 materials.json: ${materialsPath}`);
    const template = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
    const materialSet = JSON.parse(fs.readFileSync(materialsPath, 'utf8'));
    const baseUrl = (opts['base-url'] || process.env.TEMPLATE_STUDIO_URL || 'http://localhost:8888').replace(/\/+$/, '');
    const ok = await renderNewMaterialThumbnails({ template, materialSet, baseUrl });
    if (!ok) process.exitCode = 1;
    return;
  }

  if (opts.publishExisting) {
    try {
      await runPublishExistingCli(opts.publishExisting, opts);
    } catch (error) {
      console.error(`发布失败：${error.message}`);
      process.exit(1);
    }
    return;
  }

  if (opts.listContents) {
    printContentList();
    return;
  }

  if (opts.list) {
    printPresetList(opts);
    return;
  }

  if (opts.validatePresets) {
    const ok = validateAllPresets();
    if (!ok) process.exitCode = 1;
    return;
  }

  if (opts.verify) {
    const ok = await runVerify({ runtime: Boolean(opts.runtime), baseUrl: opts['base-url'] || process.env.TEMPLATE_STUDIO_URL || 'http://localhost:8888' });
    if (!ok) process.exitCode = 1;
    return;
  }

  const shouldInteractive = opts.interactive || rawArgs.length === 0;
  if (shouldInteractive) {
    if (rawArgs.length === 0 && !input.isTTY) {
      // 非交互环境（管道 / CI）直接给出帮助，避免等待输入挂起
      usage();
      return;
    }
    const wizard = await runInteractiveWizard(opts);
    if (!wizard) return;
    if (wizard.action === 'verify') {
      const ok = await runVerify({
        runtime: Boolean(wizard.runtime),
        baseUrl: opts['base-url'] || process.env.TEMPLATE_STUDIO_URL || 'http://localhost:8888'
      });
      if (!ok) process.exitCode = 1;
      return;
    }
    if (wizard.action === 'list') {
      printPresetList({});
      return;
    }
    if (wizard.action === 'publish-existing') {
      await runInteractivePublishWizard(opts);
      return;
    }
    opts.preset = wizard.presetId;
    opts.title = wizard.title;
    opts.role = wizard.role;
    opts.style = wizard.style;
    opts.use = wizard.use;
    opts.industry = wizard.industry;
    opts.post = wizard.post;
    opts.out = wizard.outDir;
    opts.noRender = wizard.noRender;
    opts.newMaterials = wizard.newMaterials;
    opts.reuseMaterials = !wizard.newMaterials;
    opts._content = wizard.content;
    opts._contentSource = wizard.contentSource;
  }

  if (opts.publish && opts.noRender) {
    throw new Error('--publish 需要 cover.png，不能同时使用 --no-render');
  }

  const shouldScaffold = !opts.reuseMaterials && opts.newMaterials !== false;
  if (opts.publish && shouldScaffold && !opts.allowUnpublishedMaterials) {
    throw new Error(
      '本次会生成全新的专属物料组件（默认开启），线上前端尚未包含这些物料，直接发布后模板在线上无法正常渲染。\n' +
        '请改用 --reuse-materials 复用现有物料发布；或先生成并构建部署前端，部署后再发布；' +
        '确需强制发布请加 --allow-unpublished-materials。'
    );
  }

  const rawPresetId = opts.preset || 'songlan';
  const presetId = resolvePresetId(rawPresetId);
  const preset = presets[presetId];
  if (!preset) {
    throw new Error(`未知预设: ${rawPresetId}，请执行 --list 查看可用预设（共 ${Object.keys(presets).length} 种）`);
  }

  let contentFile = null;
  if (!opts._content && opts.content) {
    contentFile = path.resolve(process.cwd(), opts.content);
    if (!fs.existsSync(contentFile)) throw new Error(`内容文件不存在: ${contentFile}`);
  }
  const fileContent = contentFile
    ? JSON.parse(fs.readFileSync(contentFile, 'utf8').replace(/^\uFEFF/, ''))
    : {};
  let libraryContent = null;
  let contentSource = opts._contentSource || null;
  if (!opts._content && (opts.contentRole || opts.contentIndustry || opts.contentYears)) {
    let role = opts.contentRole ? findContentRole(opts.contentRole) : null;
    if (!role && opts.contentIndustry) {
      const industry = findIndustry(opts.contentIndustry);
      if (!industry) {
        throw new Error(
          `未知行业: ${opts.contentIndustry}。可用行业: ${industries.map((item) => `${item.id}(${item.name})`).join(', ')}`
        );
      }
      role = industry.roles[0];
    }
    if (!role) {
      if (!opts.contentRole && !opts.contentIndustry) {
        throw new Error(
          `使用 --content-years 时需同时指定 --content-role 或 --content-industry（可用 --list-contents 查看全部行业与职业）`
        );
      }
      throw new Error(
        `未知职业: ${opts.contentRole}。可用职业: ${contentRoles.map((item) => `${item.id}(${item.title})`).join(', ')}`
      );
    }
    const years = normalizeYears(opts.contentYears);
    libraryContent = buildContentFromLibrary({ roleId: role.id, years });
    const industry = findIndustry(role.industryId);
    contentSource = {
      type: 'library',
      industry: industry?.name || role.industryId,
      industry_id: role.industryId,
      role_id: role.id,
      role_title: role.title,
      years,
      years_label: yearsLabel(years),
      ...(contentFile ? { file: path.relative(ROOT, contentFile).replace(/\\/g, '/') } : {})
    };
  }
  const content =
    opts._content || deepMerge(deepMerge(defaultContent, libraryContent || {}), fileContent);
  if (!contentSource) {
    contentSource = contentFile
      ? { type: 'file', file: path.relative(ROOT, contentFile).replace(/\\/g, '/') }
      : { type: 'default', label: '默认示例内容' };
  }
  opts._contentSource = contentSource;
  if (contentSource.type === 'library') {
    if (!opts.industry) opts.industry = contentSource.industry;
    if (!opts.post) opts.post = contentSource.role_title;
    if (!opts.use) opts.use = contentSource.years <= 1 ? '校招简历' : '社招简历';
  }
  if (contentSource.type === 'library') {
    console.log(
      `内容来源: 内容库 ${contentSource.industry} / ${contentSource.role_title} · ${contentSource.years_label}` +
        (contentSource.file ? `（并叠加自定义 JSON: ${contentSource.file}）` : '')
    );
  } else if (contentSource.type === 'file') {
    console.log(`内容来源: JSON 文件 ${contentSource.file}`);
  }

  const existing = collectExistingFingerprints();
  const existingStyles = collectExistingStyleFingerprints();
  let built = buildTemplateFromPreset(preset, content);
  let fingerprint = fingerprintTemplate(built.template);
  let styleFingerprint = styleFingerprintTemplate(built.template);
  let variant = 1;
  const collision = existing.get(fingerprint);
  const styleCollision = existingStyles.get(styleFingerprint);

  if (collision || styleCollision) {
    const reason = collision || styleCollision;
    console.warn(`检测到与${reason}${collision ? '重复' : '视觉样式重复'}，正在自动生成不重复的变体配色...`);
    let found = false;
    for (let attempt = 1; attempt <= 80; attempt += 1) {
      const variantPalette = createVariantPalette(preset.palette, attempt);
      const candidate = buildTemplateFromPreset(preset, content, variantPalette);
      const candidateFingerprint = fingerprintTemplate(candidate.template);
      const candidateStyleFingerprint = styleFingerprintTemplate(candidate.template);
      if (!existing.has(candidateFingerprint) && !existingStyles.has(candidateStyleFingerprint)) {
        built = candidate;
        fingerprint = candidateFingerprint;
        styleFingerprint = candidateStyleFingerprint;
        variant = attempt + 1;
        found = true;
        break;
      }
    }
    if (!found) throw new Error('无法生成不重复的模板，请调整内容或切换其他预设');
    console.log(`已自动采用变体 #${variant}（主题色已轻微偏移，确保与现有模板视觉样式不同）`);
  }

  const similarStructures = findSimilarStructureTemplates(built.template);
  if (similarStructures.length) {
    console.warn(
      `版式相似提示：当前版式布局与 ${similarStructures.length} 个现有模板完全相同（如：${similarStructures
        .slice(0, 3)
        .join('、')}）。请更换 --archetype 或使用不同版式生成。`
    );
  }

  const outDir = opts.out
    ? path.resolve(process.cwd(), opts.out)
    : path.join(ROOT, 'doc', 'templates', 'generated', `${presetId}-${timestamp()}`);

  assertTemplateIntegrity(built.template);
  let materialSet = null;
  if (shouldScaffold) {
    materialSet = scaffoldNewMaterials(built.template, { preset });
    assertTemplateIntegrity(built.template);
    console.log(
      `已生成专属物料组件: ${materialSet.modules.length} 个模块物料 + ${materialSet.titles.length} 个标题物料` +
        `（新增 ${materialSet.files.length} 个文件，更新 ${materialSet.modified_files.length} 个注册/映射文件）`
    );
  }

  const { meta, templateTitle } = writePackage({
    template: built.template,
    preset,
    content,
    opts,
    outDir,
    variant,
    fingerprint,
    styleFingerprint,
    similarStructures,
    layoutVariant: built.layoutVariant,
    materialSet
  });

  console.log(`已生成模板包: ${path.relative(process.cwd(), outDir) || outDir}`);
  console.log(`模板名称: ${templateTitle}`);
  console.log(`主题预设: ${preset.id}（${preset.name}）`);
  console.log(`字体风格: ${preset.typography?.name || '原版字体'}（${preset.typographyId}）`);
  console.log(`模块物料: ${meta.module_count} 个 -> ${meta.modules.join(', ')}`);
  console.log(`变体序号: ${variant}`);
  if (built.layoutVariant?.sidebar_side) {
    console.log(
      `版式变化: 侧栏在${built.layoutVariant.sidebar_side === 'right' ? '右' : '左'} ` +
        `（侧栏 ${built.layoutVariant.sidebar_width}px / 内容 ${built.layoutVariant.content_width}px）`
    );
  } else if (built.layoutVariant?.variant && built.layoutVariant.variant !== 'standard') {
    const variantLabels = {
      'skills-after-experience': '技能模块移至项目 / 工作经历之后',
      'skills-before-education': '技能模块移至教育背景之前',
      'campus-internship-swapped': '校园经历与实习经验顺序互换'
    };
    console.log(`版式变化: ${variantLabels[built.layoutVariant.variant] || built.layoutVariant.variant}`);
  }
  console.log(`模板指纹: ${fingerprint.slice(0, 16)}...（已通过唯一性校验）`);
  console.log(`简历标题: ${built.template.config.title}`);

  let renderOk = false;
  const baseUrl = (opts['base-url'] || process.env.TEMPLATE_STUDIO_URL || 'http://localhost:8888').replace(/\/+$/, '');
  const shouldRender = !opts.noRender;
  if (shouldRender) {
    if (materialSet) await new Promise((resolve) => setTimeout(resolve, 900));
    renderOk = await renderPreview({ template: built.template, pageCountBg: built.palette.paper, outDir, baseUrl });
    if (renderOk && materialSet && shouldScaffold) {
      await renderNewMaterialThumbnails({ template: built.template, materialSet, baseUrl });
    }
  }

  // 先生成本地结果并写入生成历史：即使后续线上确认/上传失败，本地模板与记录仍然保留
  const registry = readRegistry();
  const registryEntry = {
    fingerprint,
    style_fingerprint: styleFingerprint,
    preset: preset.id,
    template_title: templateTitle,
    generated_at: meta.generated_at,
    out: path.relative(ROOT, outDir),
    new_materials: materialSet
      ? [...(materialSet.material_names || []), ...(materialSet.title_names || [])]
      : []
  };
  registry.push(registryEntry);
  writeRegistry(registry);

  const publish = Boolean(opts.publish);
  const allowUnpublishedMaterials = Boolean(opts.allowUnpublishedMaterials);
  const buildSsr = opts.buildSsr;

  let publishResult = null;
  let publishError = null;
  if (publish) {
    try {
      if (!renderOk) {
        throw new Error('预览图未渲染成功，请先启动前端 dev server 后重试');
      }
      if (shouldScaffold && !allowUnpublishedMaterials) {
        throw new Error('新生成的专属物料尚未部署到线上前端，禁止直接发布；请部署前端后再发布');
      }
      publishResult = publishTemplate({ template: built.template, meta, outDir, opts });
      console.log(`已上传 MinIO 封面: ${publishResult.coverUrl}`);
      console.log(`已写入 MongoDB: _id=${publishResult.objectId}（状态 ${publishResult.status}）`);
      console.log(`已同步 ssr-data/resume.templates.json（共 ${publishResult.snapshotCount} 条）`);
    } catch (error) {
      publishError = error;
      console.error(`\n模板已生成本地，但上传线上失败：${error.message}`);
      console.error(`本地模板包已保留：${path.relative(process.cwd(), outDir) || outDir}`);
      if (!process.exitCode) process.exitCode = 1;
    }
  }

  if (publishResult) {
    registryEntry.template_id = publishResult.objectId;
    registryEntry.template_cover = publishResult.coverUrl;
    registryEntry.template_status = publishResult.status;
    registryEntry.published_at = publishResult.publishedAt;
    writeRegistry(registry);
  }

  if (publishResult) {
    if (buildSsr) {
      try {
        runBuildSsr();
      } catch (error) {
        console.error(`\n模板已生成并发布上线，但静态预渲染失败：${error.message}`);
        console.error('线上模板与 ssr-data 已更新；请执行 npm run deploy:local 重新构建并部署前端，更新 /template 静态页与 sitemap。');
        if (!process.exitCode) process.exitCode = 1;
      }
    } else {
      console.log('提示：尚未构建部署前端静态页；如需更新 /template 页面与 sitemap 或让新物料生效，请执行 npm run deploy:local（部署时会自动执行 build:ssr，无需单独本地构建）。');
    }
  } else if (!publishError) {
    printLocalVerificationGuide({ outDir, renderOk, meta });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((error) => {
    console.error(`生成失败: ${error.message}`);
    process.exit(1);
  });
}
