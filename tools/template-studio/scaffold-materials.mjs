// 为单次生成的模板脚手架一套全新的专属物料组件：
// Vue 组件 + schema 模块 + 默认 customCss + 分类注册 + 全局注册 + 主题色映射 + 缩略图
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertTableTemplateVisibility, isTablePreset } from './material-contracts.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const DESIGNER = path.join(ROOT, 'src/views/createTemplate/designer');
const SCHEMA_DIR = path.join(DESIGNER, 'schema');
const MODULE_SCHEMA_DIR = path.join(SCHEMA_DIR, 'modules');
const CUSTOM_CSS_DIR = path.join(SCHEMA_DIR, 'customCss');
const MODULES_DIR = path.join(DESIGNER, 'modules');
const MODULE_TITLE_DIR = path.join(MODULES_DIR, 'ModuleTitle');
const SCREENSHOT_DIR = path.join(DESIGNER, 'screenShot');
const MODULE_TITLE_SHOT_DIR = path.join(ROOT, 'src/assets/images/moduleTitle');
const REGISTER_MODULES_FILE = path.join(DESIGNER, 'utils/registerModules.ts');
const THEME_COLOR_PROPS_FILE = path.join(DESIGNER, 'dicts/themeColorProps.ts');
const CUSTOM_CSS_INDEX_FILE = path.join(CUSTOM_CSS_DIR, 'index.ts');

const CATEGORY_MAP = {
  resume_title: { prefix: 'ResumeTitle', schemaFolder: 'resume_title', cssFolder: 'resume_title', vueFolder: 'ResumeTitle' },
  base_info: { prefix: 'BaseInfo', schemaFolder: 'base_info', cssFolder: 'base_info', vueFolder: 'BaseInfo' },
  job_intention: { prefix: 'JobIntention', schemaFolder: 'job_intention', cssFolder: 'job_intention', vueFolder: 'JobIntention' },
  edu_background: { prefix: 'EduBackground', schemaFolder: 'edu_background', cssFolder: 'edu_background', vueFolder: 'EduBackground' },
  skill_specialties: { prefix: 'SkillSpecialties', schemaFolder: 'skill_specialties', cssFolder: 'skill_specialties', vueFolder: 'SkillSpecialties' },
  campus_experience: { prefix: 'CampusExperience', schemaFolder: 'campus_experience', cssFolder: 'campus_experience', vueFolder: 'CampusExperience' },
  internship_experience: { prefix: 'InternshipExperience', schemaFolder: 'intership_experience', cssFolder: 'internship_experience', vueFolder: 'InternshipExperience' },
  work_experience: { prefix: 'WorkExperience', schemaFolder: 'work_experience', cssFolder: 'work_experience', vueFolder: 'WorkExperience' },
  project_experience: { prefix: 'ProjectExperience', schemaFolder: 'project_experience', cssFolder: 'project_experience', vueFolder: 'ProjectExperience' },
  awards: { prefix: 'Awards', schemaFolder: 'awards', cssFolder: 'awards', vueFolder: 'Awards' },
  hobbies: { prefix: 'Hobbies', schemaFolder: 'hobbies', cssFolder: 'hobbies', vueFolder: 'Hobbies' },
  self_evaluation: { prefix: 'SelfEvaluation', schemaFolder: 'self_evaluation', cssFolder: 'self_evaluation', vueFolder: 'SelfEvaluation' },
  works_display: { prefix: 'WorksDisplay', schemaFolder: 'works_display', cssFolder: 'works_display', vueFolder: 'WorksDisplay' },
  custom: { prefix: 'Custom', schemaFolder: 'custom', cssFolder: 'custom', vueFolder: 'Custom' },
  image: { prefix: 'Image', schemaFolder: 'image', cssFolder: 'image', vueFolder: 'Image' }
};

function detectEol(text) {
  return text.includes('\r\n') ? '\r\n' : '\n';
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function rel(file) {
  return path.relative(ROOT, file).replace(/\\/g, '/');
}

function kebabCase(name) {
  return String(name)
    .replace(/_/g, '-')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function writeFile(filePath, content) {
  ensureDir(filePath);
  fs.writeFileSync(filePath, content, 'utf8');
}

function addImport(content, importLine) {
  const eol = detectEol(content);
  const declMatch = content.match(/^(?:const|let|var|export\s+const)\s/m);
  const boundary = declMatch ? declMatch.index : content.length;
  const before = content.slice(0, boundary);
  const imports = [...before.matchAll(/^import[^\r\n]*;?[ \t]*$/gm)];
  if (!imports.length) {
    return `${importLine}${eol}${content}`;
  }
  const last = imports[imports.length - 1];
  const insertAt = last.index + last[0].length;
  return `${content.slice(0, insertAt)}${eol}${importLine}${content.slice(insertAt)}`;
}

function appendToContainer(content, startMarker, closeMarker, insertion, options = {}) {
  const eol = detectEol(content);
  const start = content.indexOf(startMarker);
  if (start === -1) throw new Error(`未找到代码锚点: ${startMarker}`);
  const bodyStart = start + startMarker.length;
  const close = content.indexOf(closeMarker, bodyStart);
  if (close === -1) throw new Error(`未找到代码结束锚点: ${closeMarker}`);
  const rawBody = content.slice(bodyStart, close);
  const body = rawBody.replace(/[ \t\r\n]*$/, '');
  const trailing = rawBody.slice(body.length);
  const trimmedChar = body.slice(-1);
  const needsComma = options.array
    ? trimmedChar !== '[' && trimmedChar !== ',' && body.length > 0
    : trimmedChar !== '{' && trimmedChar !== ',' && body.length > 0;
  const lines = insertion.replace(/\r\n/g, '\n').split('\n').join(eol);
  const suffix = closeMarker.startsWith('\n')
    ? ''
    : trailing.includes('\n')
      ? trailing
      : `${eol}${trailing}`;
  const nextBody = `${body}${needsComma ? ',' : ''}${eol}${lines}${suffix}`;
  return `${content.slice(0, bodyStart)}${nextBody}${content.slice(close)}`;
}

function appendObjectEntry(content, startMarker, closeMarker, entryLines) {
  const eol = detectEol(content);
  const lines = entryLines.split('\n').map((line) => (line ? `  ${line}` : '')).join(eol);
  return appendToContainer(content, startMarker, closeMarker, lines);
}

function extractThemeColorEntry(content, sourceName) {
  const eol = detectEol(content);
  const re = new RegExp(`(?:^|\\r?\\n)(  ${escapeRegExp(sourceName)}:\\s*\\{[\\s\\S]*?\\r?\\n  \\})`);
  const match = content.match(re);
  if (!match) {
    return ['  ' + sourceName + ': {', '    css: [],', '    customCss: {}', '  }'].join(eol);
  }
  return match[1];
}

function addThemeColorProp(sourceName, newName, sourceNameForClone = sourceName) {
  const content = fs.readFileSync(THEME_COLOR_PROPS_FILE, 'utf8');
  const eol = detectEol(content);
  const source = sourceNameForClone || sourceName;
  const entry = extractThemeColorEntry(content, source).replace(
    new RegExp(`^(\\s*)${escapeRegExp(source)}:`),
    `$1${newName}:`
  );
  const updated = appendToContainer(
    content,
    'const themeColorProps: any = {',
    '\n};',
    entry
  );
  writeFile(THEME_COLOR_PROPS_FILE, updated);
}

function addCustomCssRegistration(newName, importPath) {
  let content = fs.readFileSync(CUSTOM_CSS_INDEX_FILE, 'utf8');
  content = addImport(content, `import ${newName} from '${importPath}';`);
  content = appendObjectEntry(content, 'const customCss: any = {', '\n};', `${newName},`);
  writeFile(CUSTOM_CSS_INDEX_FILE, content);
}

function addModuleCategoryRegistration(category, newName) {
  const meta = CATEGORY_MAP[category];
  if (!meta) throw new Error(`不支持的模块分类: ${category}`);
  const file = path.join(MODULE_SCHEMA_DIR, meta.schemaFolder, 'index.ts');
  let content = fs.readFileSync(file, 'utf8');
  content = addImport(content, `import ${newName} from './${newName}';`);
  content = appendToContainer(content, 'list: [', ']', `    ${newName}`, { array: true });
  writeFile(file, content);
}

function addVueRegistration(newName, vueFolder) {
  let content = fs.readFileSync(REGISTER_MODULES_FILE, 'utf8');
  content = addImport(content, `import ${newName} from '../modules/${vueFolder}/${newName}.vue';`);
  content = appendObjectEntry(content, 'const moduleComponents: any = {', '\n};', `${newName},`);
  writeFile(REGISTER_MODULES_FILE, content);
}

function allocateName(prefix, searchDirs, existingNames) {
  let max = 0;
  const re = new RegExp(`^${escapeRegExp(prefix)}_(\\d+)\\.(?:ts|vue)$`);
  for (const dir of searchDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      const m = name.match(re);
      if (m) max = Math.max(max, Number(m[1]));
    }
  }
  for (const name of existingNames) {
    const m = String(name).match(new RegExp(`^${escapeRegExp(prefix)}_(\\d+)$`));
    if (m) max = Math.max(max, Number(m[1]));
  }
  let next = max + 1;
  for (;;) {
    const candidate = `${prefix}_${next}`;
    if (!existingNames.has(candidate)) {
      existingNames.add(candidate);
      return candidate;
    }
    next += 1;
  }
}

function serializeTs(value) {
  return JSON.stringify(value, null, 2);
}

function cleanCustomProps(customProps, newTitleName, titleMap) {
  const result = { ...(customProps || {}) };
  delete result.showModule;
  delete result.unfoldModule;
  delete result.layout;
  if (result.ModuleTitleCpt && titleMap[result.ModuleTitleCpt]) {
    result.ModuleTitleCpt = titleMap[result.ModuleTitleCpt];
  } else if (newTitleName) {
    result.ModuleTitleCpt = newTitleName;
  }
  return result;
}

function prepareTitleMaterials(template, eol) {
  const titleMap = {};
  const titleManifest = [];
  const titleSources = new Set();
  for (const module of template.componentsTree || []) {
    const sourceTitle = module.customProps?.ModuleTitleCpt;
    if (sourceTitle) titleSources.add(sourceTitle);
  }
  if (!titleSources.size) return { titleMap, titleManifest };

  const usedNames = new Set();
  for (const sourceTitle of titleSources) {
    const newTitle = allocateName('ModuleTitle', [MODULE_TITLE_DIR], usedNames);
    titleMap[sourceTitle] = newTitle;

    const sourceNum = sourceTitle.split('_').pop();
    const newNum = newTitle.split('_').pop();
    const sourceVue = path.join(MODULE_TITLE_DIR, `${sourceTitle}.vue`);
    const newVue = path.join(MODULE_TITLE_DIR, `${newTitle}.vue`);
    if (!fs.existsSync(sourceVue)) throw new Error(`未找到标题物料 Vue 文件: ${rel(sourceVue)}`);
    let vueContent = fs.readFileSync(sourceVue, 'utf8');
    vueContent = vueContent.split(sourceTitle).join(newTitle);
    vueContent = `<!-- 由 Template Studio 自动生成的专属物料，克隆自 ${sourceTitle} -->${eol}${vueContent}`;
    writeFile(newVue, vueContent);

    const sourceCssFile = path.join(CUSTOM_CSS_DIR, 'module_title', `Module_Title_${sourceNum}.ts`);
    const newCssFile = path.join(CUSTOM_CSS_DIR, 'module_title', `Module_Title_${newNum}.ts`);
    let cssContent;
    const sampleModule = (template.componentsTree || []).find(
      (item) => item.customProps?.ModuleTitleCpt === sourceTitle
    );
    if (fs.existsSync(sourceCssFile) && sampleModule) {
      const sourceCssText = fs.readFileSync(sourceCssFile, 'utf8');
      const props = [...sourceCssText.matchAll(/\bprop:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
      const matched = (sampleModule.customCss || []).filter((entry) => props.includes(entry.prop));
      if (matched.length) {
        cssContent = `export default ${serializeTs(matched)};\n`;
      }
    }
    if (!cssContent) {
      if (!fs.existsSync(sourceCssFile)) throw new Error(`未找到标题物料 customCss: ${rel(sourceCssFile)}`);
      cssContent = fs.readFileSync(sourceCssFile, 'utf8');
    }
    writeFile(newCssFile, cssContent);

    addCustomCssRegistration(newTitle, `./module_title/Module_Title_${newNum}`);

    // ModuleTitle 组件注册、截图列表与主题色映射
    let titleIndex = fs.readFileSync(path.join(MODULE_TITLE_DIR, 'index.ts'), 'utf8');
    titleIndex = addImport(titleIndex, `import ${newTitle} from './${newTitle}.vue';`);
    titleIndex = appendObjectEntry(titleIndex, 'const ModuleTitleCpt: any = {', '\n};', `${newTitle},`);
    const sourceEntryMatch = titleIndex.match(
      new RegExp(`\\{[\\s\\S]*?cptName:\\s*['"]${escapeRegExp(sourceTitle)}['"][\\s\\S]*?\\}`)
    );
    const iconfont = /iconfont:\s*true/.test(sourceEntryMatch ? sourceEntryMatch[0] : '') ? 'true' : 'false';
    titleIndex = appendToContainer(
      titleIndex,
      'export const ModuleTitleScreenShotList = [',
      '\n];',
      `  {\n    cptName: '${newTitle}',\n    img: '${newTitle}.png',\n    iconfont: ${iconfont}\n  }`,
      { array: true }
    );
    writeFile(path.join(MODULE_TITLE_DIR, 'index.ts'), titleIndex);

    addThemeColorProp(sourceTitle, newTitle);

    const sourceShot = path.join(MODULE_TITLE_SHOT_DIR, `${sourceTitle}.png`);
    const newShot = path.join(MODULE_TITLE_SHOT_DIR, `${newTitle}.png`);
    if (fs.existsSync(sourceShot)) {
      fs.copyFileSync(sourceShot, newShot);
    } else {
      console.warn(`警告: 未找到标题物料缩略图 ${rel(sourceShot)}，跳过缩略图复制`);
    }

    titleManifest.push({
      source: sourceTitle,
      name: newTitle,
      vue: rel(newVue),
      customCss: rel(newCssFile),
      registrations: [
        rel(path.join(MODULE_TITLE_DIR, 'index.ts')),
        rel(THEME_COLOR_PROPS_FILE),
        rel(CUSTOM_CSS_INDEX_FILE)
      ],
      thumbnail: fs.existsSync(newShot) ? rel(newShot) : null
    });
  }
  return { titleMap, titleManifest };
}

function createModuleSchemaFile(module, newName, titleMap) {
  const meta = CATEGORY_MAP[module.category];
  if (!meta) throw new Error(`不支持的模块分类: ${module.category}`);
  const customProps = cleanCustomProps(module.customProps, null, titleMap);
  const schema = {
    id: newName,
    componentName: newName,
    commentType: module.commentType || '',
    icon: module.icon || '',
    title: module.title || '',
    description: `${module.description || ''}${module.description ? ' · ' : ''}模板专属物料（Template Studio 生成）`,
    screenShot: {
      width: '100%',
      url: '',
      name: `${newName}.png`
    },
    keywords: module.keywords || '',
    category: module.category,
    props: module.props || {},
    css: module.css || {},
    customCss: '__CUSTOM_CSS_REF__',
    dataSource: {},
    customProps
  };
  const body = serializeTs(schema).replace(
    '"customCss": "__CUSTOM_CSS_REF__"',
    `"customCss": customCss['${newName}']`
  );
  const content = `import customCss from '../../customCss';\n\nexport default ${body};\n`;
  const file = path.join(MODULE_SCHEMA_DIR, meta.schemaFolder, `${newName}.ts`);
  writeFile(file, content);
  return file;
}

export function scaffoldNewMaterials(template, options = {}) {
  // 表格风物料及后续克隆物料必须满足显隐契约：先从源码层拦截“开关无效”的物料，再开始生成文件
  if (isTablePreset(options.preset)) {
    assertTableTemplateVisibility(template);
  }
  const eol = '\n';
  const manifest = {
    enabled: true,
    module_map: {},
    title_map: {},
    material_names: [],
    title_names: [],
    files: [],
    modified_files: []
  };

  // 先准备标题物料，使模块 schema / customProps 能指向新的标题物料
  const { titleMap, titleManifest } = prepareTitleMaterials(template, eol);
  manifest.title_map = titleMap;
  manifest.title_names = titleManifest.map((item) => item.name);
  for (const item of titleManifest) {
    manifest.files.push(item.vue, item.customCss);
    if (item.thumbnail) manifest.files.push(item.thumbnail);
    manifest.modified_files.push(...item.registrations);
  }

  const moduleMap = {};
  const moduleManifest = [];
  const usedNames = new Set();
  const distinctModules = new Map();
  for (const module of template.componentsTree || []) {
    if (!distinctModules.has(module.componentName)) distinctModules.set(module.componentName, module);
  }

  for (const [sourceName, module] of distinctModules) {
    const category = module.category;
    if (category === 'module_title') continue;
    const meta = CATEGORY_MAP[category];
    if (!meta) throw new Error(`不支持的模块分类: ${category}（${sourceName}）`);
    const schemaFolder = path.join(MODULE_SCHEMA_DIR, meta.schemaFolder);
    const cssFolder = path.join(CUSTOM_CSS_DIR, meta.cssFolder);
    const vueFolder = path.join(MODULES_DIR, meta.vueFolder);
    const newName = allocateName(meta.prefix, [schemaFolder, cssFolder, vueFolder], usedNames);
    moduleMap[sourceName] = newName;

    // 1. 新 Vue 组件（克隆源码并替换组件名 / kebab 类名前缀）
    const sourceVue = path.join(vueFolder, `${sourceName}.vue`);
    const newVue = path.join(vueFolder, `${newName}.vue`);
    if (!fs.existsSync(sourceVue)) throw new Error(`未找到物料 Vue 组件: ${rel(sourceVue)}`);
    let vueContent = fs.readFileSync(sourceVue, 'utf8');
    vueContent = vueContent.split(sourceName).join(newName);
    vueContent = `<!-- 由 Template Studio 自动生成的专属物料，克隆自 ${sourceName} -->\n${vueContent}`;
    writeFile(newVue, vueContent);

    // 2. 新 schema 模块文件（样式/属性使用当前模板的专属配置）
    const newSchema = createModuleSchemaFile(module, newName, titleMap);
    // 3. 新默认 customCss 文件（复用当前模板中该模块的专属样式）
    const newCssFile = path.join(cssFolder, `${newName}.ts`);
    writeFile(
      newCssFile,
      `export default ${serializeTs(module.customCss || [])};\n`
    );
    // 4. 复制缩略图
    const sourceShot = path.join(SCREENSHOT_DIR, `${sourceName}.png`);
    const newShot = path.join(SCREENSHOT_DIR, `${newName}.png`);
    if (fs.existsSync(sourceShot)) {
      fs.copyFileSync(sourceShot, newShot);
    } else {
      console.warn(`警告: 未找到物料缩略图 ${rel(sourceShot)}，跳过缩略图复制`);
    }
    // 5. 注册：分类 index、customCss index、Vue 注册、主题色映射
    addModuleCategoryRegistration(category, newName);
    addCustomCssRegistration(newName, `./${meta.cssFolder}/${newName}`);
    addVueRegistration(newName, meta.vueFolder);
    addThemeColorProp(sourceName, newName);

    moduleManifest.push({
      source: sourceName,
      name: newName,
      category,
      vue: rel(newVue),
      schema: rel(newSchema),
      customCss: rel(newCssFile),
      thumbnail: fs.existsSync(newShot) ? rel(newShot) : null
    });
    manifest.files.push(
      rel(newVue),
      rel(newSchema),
      rel(newCssFile),
      ...(fs.existsSync(newShot) ? [rel(newShot)] : [])
    );
    manifest.modified_files.push(
      rel(path.join(schemaFolder, 'index.ts')),
      rel(CUSTOM_CSS_INDEX_FILE),
      rel(REGISTER_MODULES_FILE),
      rel(THEME_COLOR_PROPS_FILE)
    );
  }

  // 更新模板 JSON 中的 componentName / ModuleTitleCpt
  for (const module of template.componentsTree || []) {
    if (moduleMap[module.componentName]) {
      module.componentName = moduleMap[module.componentName];
    }
    if (module.customProps?.ModuleTitleCpt && titleMap[module.customProps.ModuleTitleCpt]) {
      module.customProps.ModuleTitleCpt = titleMap[module.customProps.ModuleTitleCpt];
    }
  }

  manifest.module_map = moduleMap;
  manifest.material_names = moduleManifest.map((item) => item.name);
  manifest.modules = moduleManifest;
  manifest.titles = titleManifest;
  manifest.modified_files = [...new Set(manifest.modified_files)];
  manifest.files = [...new Set(manifest.files)];

  // 新物料生成并替换后再次校验，确保克隆出的新物料同样保留显隐处理
  if (isTablePreset(options.preset)) {
    assertTableTemplateVisibility(template);
  }
  return manifest;
}
