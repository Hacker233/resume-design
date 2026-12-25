#!/usr/bin/env node
// 用表格风物料（Table Grid 系列）组装 Template Studio 的表格风基准模板
// 用法：node tools/template-studio/build-table-base.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

require('ts-node').register({
  transpileOnly: true,
  compilerOptions: {
    module: 'commonjs',
    moduleResolution: 'node',
    esModuleInterop: true
  }
});

const modulesList = require(path.join(ROOT, 'src/views/createTemplate/designer/schema/index.ts')).default;
const allCustomCss = require(path.join(ROOT, 'src/views/createTemplate/designer/schema/customCss/index.ts')).default;

const MODULE_ORDER = [
  ['resume_title', 'ResumeTitle_5'],
  ['base_info', 'BaseInfo_15'],
  ['job_intention', 'JobIntention_12'],
  ['edu_background', 'EduBackground_14'],
  ['skill_specialties', 'SkillSpecialties_18'],
  ['campus_experience', 'CampusExperience_13'],
  ['internship_experience', 'InternshipExperience_13'],
  ['work_experience', 'WorkExperience_13'],
  ['project_experience', 'ProjectExperience_13'],
  ['awards', 'Awards_14'],
  ['hobbies', 'Hobbies_14'],
  ['self_evaluation', 'SelfEvaluation_12'],
  ['works_display', 'WorksDisplay_12']
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function randomHex(length) {
  return crypto.randomBytes(length).toString('hex').slice(0, length);
}

function createModule(category, componentName) {
  const categorySchema = modulesList[category];
  if (!categorySchema) throw new Error(`未知模块分类: ${category}`);
  const definition = categorySchema.list.find((item) => item.componentName === componentName);
  if (!definition) throw new Error(`未找到模块物料: ${componentName}（分类 ${category}）`);

  const element = clone(definition);
  element.id = randomHex(8);
  element.dataSource = {
    ...clone(categorySchema.dataSource),
    ...clone(definition.dataSource || {})
  };
  element.css = {
    ...clone(categorySchema.css),
    ...clone(definition.css || {})
  };

  const mergedProps = clone(categorySchema.props || {});
  for (const key of Object.keys(definition.props || {})) {
    mergedProps[key] = {
      ...(mergedProps[key] || {}),
      ...definition.props[key]
    };
  }
  element.props = mergedProps;
  element.customProps = {
    ...clone(definition.customProps || {}),
    showModule: true,
    unfoldModule: true
  };

  const customCssList = clone(definition.customCss || []);
  if (element.customProps.ModuleTitleCpt) {
    const titleStyles = clone(allCustomCss[element.customProps.ModuleTitleCpt] || []);
    const extra = [];
    for (const item of titleStyles) {
      const index = customCssList.findIndex((entry) => entry.prop === item.prop);
      if (index === -1) extra.push(item);
      else customCssList[index] = item;
    }
    customCssList.unshift(...extra);
  }
  element.customCss = customCssList;
  return element;
}

const componentsTree = MODULE_ORDER.map(([category, name]) => createModule(category, name));

const baseTemplate = {
  id: randomHex(32),
  version: '1.0.0',
  componentsTree,
  props: {
    pageName: 'BasePage',
    screenShot: 'page_1.png',
    title: '表格风单栏简历模板'
  },
  css: {
    width: 820,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    background: '#fbf7ef',
    opacity: 1,
    fontFamily: '',
    themeColor: '#254665',
    backgroundPath: '',
    padding: { top: 18, right: 22, bottom: 22, left: 22 },
    modulePadding: { top: 0, right: 0, bottom: 0, left: 0 },
    moduleMargin: { top: 0, right: 0, bottom: 0, left: 0 }
  },
  customCss: [],
  config: {
    title: '猫步简历 - 项目管理',
    layout: {}
  },
  meta: {},
  dataSource: {}
};

const outDir = path.join(__dirname, 'bases');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'table-grid.json');
fs.writeFileSync(outFile, JSON.stringify(baseTemplate, null, 2) + '\n', 'utf8');

const colors = [...new Set((JSON.stringify(baseTemplate).match(/#[0-9a-fA-F]{3,8}\b/g) || []))].sort();
console.log(`已生成表格风基准模板: ${path.relative(ROOT, outFile)}`);
console.log(`模块数量: ${componentsTree.length} -> ${componentsTree.map((item) => item.componentName).join(', ')}`);
console.log(`主题色值: ${colors.join(' ')}`);
