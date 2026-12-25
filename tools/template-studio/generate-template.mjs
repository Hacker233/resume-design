#!/usr/bin/env node
// 模板预设生成器：基于预设主题 + 内容 JSON 快速生成模板包
// 用法：npm run template:studio -- --list
//       npm run template:studio -- --preset songlan --out doc/templates/my-template
//       npm run template:studio -- --preset classic-ink --content ./my-content.json --render
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { presets, defaultContent } from './presets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

function usage() {
  console.log(`模板预设生成器 Template Studio

用法:
  npm run template:studio -- --list
  npm run template:studio -- --preset <id> --out <目录> [选项]

选项:
  --preset <id>        预设 ID（默认 songlan，可用 --list 查看全部）
  --out <dir>          输出目录，默认 doc/templates/generated/<preset>-<时间>
  --content <file>     自定义内容 JSON 文件（字段可只写需要覆盖的部分）
  --title <text>       模板市场显示名称（默认读取预设 templateTitle）
  --role <text>        简历标题中的目标岗位（默认 content.targetRole）
  --style <text>       模板风格（默认读取预设）
  --use <text>         模板用途（默认读取预设）
  --industry <text>    所属行业（默认读取预设）
  --post <text>        职位（默认读取预设）
  --no-render          只生成 JSON，不渲染 preview.png / cover.png
  --base-url <url>     渲染时访问的前端地址，默认 http://localhost:8888
  --list               列出所有预设
  -h, --help           显示帮助

说明:
  - 生成结果是标准模板包：template.json / meta.json / README.md，渲染成功后附带 preview.png / cover.png
  - 自定义内容支持字段：name、abstract、age、address、degree、workService、phoneNumber、email、
    targetRole、jobIntention、education、work、projects、internships、campus、skills、awards、
    hobbies、selfEvaluation、works
  - template.json 可直接导入设计器或模板库；正式上线需上传 cover.png 到 MinIO 并走模板审核流程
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
  for (const [key, value] of Object.entries(source || {})) {
    if (value === undefined || value === null) continue;
    const fieldKey = key === 'items' || key === 'responsibilities' ? 'jobContent' : key;
    if (fieldKey === 'jobContent' && target.jobContent) {
      const sampleItem = Array.isArray(target.jobContent.value) && target.jobContent.value[0]
        ? clone(target.jobContent.value[0])
        : { content: { type: 'textarea', label: '内容', value: '', props: { width: '95%' } } };
      const lines = Array.isArray(value) ? value : [value];
      target.jobContent.value = lines.map((line) => {
        const item = clone(sampleItem);
        const text = typeof line === 'string' ? line : line?.content ?? line?.value ?? '';
        if (item.content) item.content.value = text;
        else item.value = text;
        return item;
      });
      continue;
    }
    const field = target[fieldKey];
    if (!field || typeof field !== 'object' || !('value' in field)) continue;
    if (field.type === 'listLi' && Array.isArray(value)) {
      const sampleItem = Array.isArray(field.value) && field.value[0] ? clone(field.value[0]) : null;
      field.value = value.map((line) => {
        const item = sampleItem ? clone(sampleItem) : { content: { type: 'textarea', label: '内容', value: '', props: { width: '95%' } } };
        const text = typeof line === 'string' ? line : line?.content ?? line?.value ?? '';
        if (item.content) item.content.value = text;
        else item.value = text;
        return item;
      });
    } else if (Array.isArray(value) && field.type === 'datePicker') {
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

function findBaseTemplate(baseId) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'ssr-data/resume.templates.json'), 'utf8'));
  const found = data.find((item) => (item._id?.$oid || item._id) === baseId);
  if (!found) throw new Error(`未在 ssr-data/resume.templates.json 中找到基准模板: ${baseId}`);
  return clone(found.template_json);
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
    await page.setViewport({ width: 1280, height: 1300, deviceScaleFactor: 1 });
    page.on('pageerror', (error) => console.warn('预览页脚本错误:', error.message.slice(0, 160)));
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
    const element = await page.$('.page-wrapper');
    if (!element) throw new Error('未找到 .page-wrapper');
    const previewFile = path.join(outDir, 'preview.png');
    const coverFile = path.join(outDir, 'cover.png');
    await element.screenshot({ path: previewFile });
    const meta = await sharp(previewFile).metadata();
    const coverWidth = 600;
    const coverHeight = 800;
    await sharp(previewFile)
      .resize(coverWidth, coverHeight, { fit: 'contain', background: pageCountBg || '#ffffff' })
      .png({ compressionLevel: 9 })
      .toFile(coverFile);
    console.log(`已生成预览图: preview.png (${meta.width} × ${meta.height}) / cover.png (600 × 800)`);
    return true;
  } catch (error) {
    console.warn(`预览图渲染失败（不影响模板 JSON 生成）：${error.message}`);
    console.warn(`如需预览图，请确认前端开发服务已启动（${baseUrl}），或随后执行 --render`);
    return false;
  } finally {
    if (browser) await browser.close();
  }
}

function writePackage({ template, preset, content, opts, outDir }) {
  fs.mkdirSync(outDir, { recursive: true });
  const templateTitle = opts.title || preset.templateTitle || `${preset.name}简历模板`;
  const role = opts.role || content.targetRole || preset.templatePost || '个人简历';
  template.id = template.id || crypto.randomUUID().replace(/-/g, '');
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
    generated_at: new Date().toISOString()
  };

  fs.writeFileSync(path.join(outDir, 'template.json'), JSON.stringify(template, null, 2), 'utf8');
  fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');

  const readme = `# ${templateTitle}

由 Template Studio 预设「${preset.name}」生成。

- **预设分类**：${preset.category}
- **设计说明**：${preset.description}
- **基准模板 ID**：${preset.baseId}
- **生成时间**：${meta.generated_at}
- **简历标题**：${template.config.title}
- **模板风格 / 用途 / 行业 / 职位**：${meta.template_style} / ${meta.template_use} / ${meta.template_industry} / ${meta.template_post}

## 文件

| 文件 | 说明 |
| --- | --- |
| \`template.json\` | 完整 HJNewSchema 模板 JSON，可直接导入设计器 / 模板库 |
| \`meta.json\` | 模板元信息 |
| \`preview.png\` | 预览图（开启渲染时生成） |
| \`cover.png\` | 600 × 800 封面图（开启渲染时生成） |

## 发布提示

1. 将 \`cover.png\` 上传到 MinIO（例如 \`resume/createTemplate/\`），把返回地址写入模板的 \`template_cover\`。
2. 通过后台创建模板 / 直接写入 MongoDB \`templates\` 集合并完成审核。
3. 如需静态预渲染与 sitemap，请把模板同步到前端 \`ssr-data/resume.templates.json\` 后执行 \`npm run build:ssr\`。
`;
  fs.writeFileSync(path.join(outDir, 'README.md'), readme, 'utf8');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) return usage();

  if (opts.list) {
    console.log('可用模板预设：\n');
    for (const preset of Object.values(presets)) {
      console.log(`  ${preset.id.padEnd(18)} ${preset.name}  [${preset.category}]`);
      console.log(`  ${''.padEnd(18)} ${preset.description}\n`);
    }
    return;
  }

  const presetId = opts.preset || 'songlan';
  const preset = presets[presetId];
  if (!preset) throw new Error(`未知预设: ${presetId}，请执行 --list 查看可用预设`);

  let contentFile = null;
  if (opts.content) {
    contentFile = path.resolve(process.cwd(), opts.content);
    if (!fs.existsSync(contentFile)) throw new Error(`内容文件不存在: ${contentFile}`);
  }
  const fileContent = contentFile
    ? JSON.parse(fs.readFileSync(contentFile, 'utf8').replace(/^\uFEFF/, ''))
    : {};
  const content = deepMerge(defaultContent, fileContent);

  const template = findBaseTemplate(preset.baseId);
  if (preset.colorMap) recolor(template, createColorMap(preset.colorMap));
  injectContent(template, content);

  const outDir = opts.out
    ? path.resolve(process.cwd(), opts.out)
    : path.join(ROOT, 'doc', 'templates', 'generated', `${presetId}-${timestamp()}`);

  writePackage({ template, preset, content, opts, outDir });
  console.log(`已生成模板包: ${path.relative(process.cwd(), outDir) || outDir}`);
  console.log(`模板名称: ${opts.title || preset.templateTitle}`);
  console.log(`简历标题: ${template.config.title}`);

  const shouldRender = !opts.noRender;
  if (shouldRender) {
    const baseUrl = (opts['base-url'] || process.env.TEMPLATE_STUDIO_URL || 'http://localhost:8888').replace(/\/+$/, '');
    await renderPreview({ template, pageCountBg: preset.coverBg, outDir, baseUrl });
  }
}

main().catch((error) => {
  console.error(`生成失败: ${error.message}`);
  process.exit(1);
});
