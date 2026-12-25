// 物料显隐开关契约：
// 对表格风物料及其后续克隆出的新物料，强制要求每个可配置字段在 Vue 组件（含其引用的子组件）中
// 被真实读取（module.props.<字段> / propShow('<字段>') 等），从代码层面杜绝“开关关闭但内容仍显示”的回归。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT = path.resolve(__dirname, '../..');
const DESIGNER_DIR = path.join(ROOT, 'src/views/createTemplate/designer');
const MODULES_DIR = path.join(DESIGNER_DIR, 'modules');

export const TABLE_FIELD_CONTRACTS = {
  resume_title: ['title'],
  base_info: ['name', 'age', 'address', 'avatar', 'workService', 'phoneNumber', 'email', 'abstract', 'degree'],
  job_intention: ['intendedPositions', 'intendedCity', 'expectSalary', 'jobStatus', 'jobSearchType'],
  edu_background: ['date', 'schoolName', 'specialized', 'degree', 'majorCourse'],
  skill_specialties: ['skillName', 'proficiency', 'introduce'],
  campus_experience: ['date', 'campusBriefly', 'campusDuty', 'campusContent'],
  internship_experience: ['date', 'contentTtile', 'companyName', 'posts', 'jobContent'],
  work_experience: ['date', 'contentTtile', 'companyName', 'posts', 'jobContent'],
  project_experience: ['date', 'contentTtile', 'companyName', 'posts', 'jobContent'],
  awards: ['date', 'awardsName', 'awardsGrade', 'awardsAbstract'],
  hobbies: ['content'],
  self_evaluation: ['content'],
  works_display: ['worksName', 'worksLink', 'worksIntroduce']
};

export function getVueFolder(componentName) {
  return String(componentName || '').replace(/_\d+$/, '');
}

export function readVueWithHelpers(componentName, baseDir = MODULES_DIR) {
  const vueFile = path.join(baseDir, getVueFolder(componentName), `${componentName}.vue`);
  if (!fs.existsSync(vueFile)) return '';
  const visited = new Set();
  const collect = (file) => {
    if (visited.has(file) || !fs.existsSync(file)) return '';
    visited.add(file);
    let source = fs.readFileSync(file, 'utf8');
    const imports = [...source.matchAll(/from\s+['"]([^'"]+\.vue)['"]/g)].map((match) => match[1]);
    for (const importPath of imports) {
      const dep = path.resolve(path.dirname(file), importPath);
      if (fs.existsSync(dep)) source += `\n${collect(dep)}`;
    }
    return source;
  };
  return collect(vueFile);
}

function hasWord(source, word) {
  const pattern = new RegExp(`(^|[^A-Za-z0-9_])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z0-9_]|$)`);
  return pattern.test(source);
}

/**
 * 返回某个物料 Vue 组件（含其引用的子组件）缺失显隐处理的字段列表
 */
export function findMissingShowFields(componentName, category, baseDir = MODULES_DIR) {
  const keys = TABLE_FIELD_CONTRACTS[category];
  if (!keys) return [];
  const source = readVueWithHelpers(componentName, baseDir);
  if (!source) return [...keys];
  return keys.filter((key) => !hasWord(source, key));
}

/**
 * 校验一个表格风模板中所有模块的显隐契约，返回问题列表；空数组表示通过
 */
export function validateTableTemplateVisibility(template, baseDir = MODULES_DIR) {
  const problems = [];
  if (!template || !Array.isArray(template.componentsTree)) return ['模板缺少 componentsTree'];
  for (const module of template.componentsTree) {
    const category = module.category;
    if (!TABLE_FIELD_CONTRACTS[category]) continue;
    const componentName = module.componentName;
    const missing = findMissingShowFields(componentName, category, baseDir);
    if (missing.length) {
      problems.push(`${componentName}（${category}）缺少显隐处理字段：${missing.join('、')}`);
    }
  }
  return problems;
}

/**
 * 生成新物料前的强校验：表格风模板及其克隆物料必须满足显隐契约，否则直接中止生成
 */
export function assertTableTemplateVisibility(template, baseDir = MODULES_DIR) {
  const problems = validateTableTemplateVisibility(template, baseDir);
  if (problems.length) {
    throw new Error(
      `物料显隐契约校验失败，已中止生成以避免出现“开关无效”的模板：\n- ${problems.join('\n- ')}\n` +
        '请先在对应物料 Vue 组件中读取 module.props.<字段>.show（或 propShow(<字段>)）后再生成。'
    );
  }
}

export function isTablePreset(preset) {
  return Boolean(
    preset &&
      (preset.archetypeId === 'table-grid' ||
        preset.baseFile === 'table-grid.json' ||
        preset.baseFile === 'table-grid')
  );
}
