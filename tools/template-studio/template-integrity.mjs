// 模板结构完整性校验：确保模板引用的物料组件、schema、customCss、注册与标题组件真实存在
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT = path.resolve(__dirname, '../..');
const DESIGNER_DIR = path.join(ROOT, 'src/views/createTemplate/designer');
const MODULES_DIR = path.join(DESIGNER_DIR, 'modules');
const SCHEMA_DIR = path.join(DESIGNER_DIR, 'schema');
const MODULE_SCHEMA_DIR = path.join(SCHEMA_DIR, 'modules');
const CUSTOM_CSS_DIR = path.join(SCHEMA_DIR, 'customCss');

const SCHEMA_FOLDER_MAP = {
  resume_title: 'resume_title',
  base_info: 'base_info',
  job_intention: 'job_intention',
  edu_background: 'edu_background',
  skill_specialties: 'skill_specialties',
  campus_experience: 'campus_experience',
  internship_experience: 'intership_experience',
  work_experience: 'work_experience',
  project_experience: 'project_experience',
  awards: 'awards',
  hobbies: 'hobbies',
  self_evaluation: 'self_evaluation',
  works_display: 'works_display',
  custom: 'custom',
  image: 'image'
};

function read(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
}

function componentFolder(componentName) {
  return String(componentName || '').replace(/_\d+$/, '');
}

export function validateTemplateIntegrity(template) {
  const problems = [];
  if (!template || !Array.isArray(template.componentsTree) || !template.componentsTree.length) {
    return ['模板缺少 componentsTree'];
  }
  if (!template.id || typeof template.id !== 'string') problems.push('模板缺少有效 id');

  const registerModules = read(path.join(DESIGNER_DIR, 'utils/registerModules.ts'));
  const customCssIndex = read(path.join(CUSTOM_CSS_DIR, 'index.ts'));
  const moduleTitleIndex = read(path.join(MODULES_DIR, 'ModuleTitle/index.ts'));
  const seenIds = new Set();

  for (const [index, module] of template.componentsTree.entries()) {
    const label = `${index + 1}.${module.componentName || '未命名模块'}`;
    if (!module.id) {
      problems.push(`${label} 缺少模块 id`);
    } else if (seenIds.has(module.id)) {
      problems.push(`${label} 模块 id 重复：${module.id}`);
    } else {
      seenIds.add(module.id);
    }

    const name = module.componentName;
    const category = module.category;
    if (!name) {
      problems.push(`${label} 缺少 componentName`);
      continue;
    }
    const folder = componentFolder(name);
    const schemaFolder = SCHEMA_FOLDER_MAP[category] || category;

    if (!fs.existsSync(path.join(MODULES_DIR, folder, `${name}.vue`))) {
      problems.push(`${label} 缺少 Vue 组件 modules/${folder}/${name}.vue`);
    }
    if (!fs.existsSync(path.join(MODULE_SCHEMA_DIR, schemaFolder, `${name}.ts`))) {
      problems.push(`${label} 缺少 schema modules/${schemaFolder}/${name}.ts`);
    }
    if (!registerModules.includes(name)) problems.push(`${label} 未注册到 registerModules.ts`);
    if (!customCssIndex.includes(name)) problems.push(`${label} 未注册到 customCss/index.ts`);
    const categoryIndex = read(path.join(MODULE_SCHEMA_DIR, schemaFolder, 'index.ts'));
    if (categoryIndex && !categoryIndex.includes(name)) {
      problems.push(`${label} 未注册到分类 modules/${schemaFolder}/index.ts`);
    }

    const titleName = module.customProps?.ModuleTitleCpt;
    if (titleName) {
      const num = titleName.split('_').pop();
      if (!fs.existsSync(path.join(MODULES_DIR, 'ModuleTitle', `${titleName}.vue`))) {
        problems.push(`${label} 缺少标题组件 modules/ModuleTitle/${titleName}.vue`);
      }
      if (!moduleTitleIndex.includes(titleName)) {
        problems.push(`${label} 标题组件 ${titleName} 未注册到 ModuleTitle/index.ts`);
      }
      if (!customCssIndex.includes(titleName)) {
        problems.push(`${label} 标题组件 ${titleName} 未注册到 customCss/index.ts`);
      }
      if (!fs.existsSync(path.join(CUSTOM_CSS_DIR, 'module_title', `Module_Title_${num}.ts`))) {
        problems.push(`${label} 缺少标题 customCss module_title/Module_Title_${num}.ts`);
      }
    }
  }
  return problems;
}

export function assertTemplateIntegrity(template) {
  const problems = validateTemplateIntegrity(template);
  if (problems.length) {
    throw new Error(`模板结构完整性校验失败：\n- ${problems.join('\n- ')}`);
  }
}
