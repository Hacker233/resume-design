#!/usr/bin/env node
// AI 物料发布任务执行器
// 功能：把 AI 生成的独立物料写入 Vue 物料系统（Vue / schema / customCss / 缩略图 / 自动注册），
//       提交并推送功能分支，自动创建 GitHub PR；合并后由 GitHub Actions 自动部署上线。
// 用法：node tools/template-studio/web-publish-materials.mjs --job <job.json> --result <result.json>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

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
const REGISTER_MODULES_FILE = path.join(DESIGNER, 'utils/registerModules.ts');
const THEME_COLOR_PROPS_FILE = path.join(DESIGNER, 'dicts/themeColorProps.ts');
const CUSTOM_CSS_INDEX_FILE = path.join(CUSTOM_CSS_DIR, 'index.ts');

const CATEGORY_MAP = {
  resume_title: {
    label: '简历标题',
    prefix: 'ResumeTitle',
    schemaFolder: 'resume_title',
    cssFolder: 'resume_title',
    vueFolder: 'ResumeTitle'
  },
  base_info: {
    label: '基本信息',
    prefix: 'BaseInfo',
    schemaFolder: 'base_info',
    cssFolder: 'base_info',
    vueFolder: 'BaseInfo'
  },
  job_intention: {
    label: '求职意向',
    prefix: 'JobIntention',
    schemaFolder: 'job_intention',
    cssFolder: 'job_intention',
    vueFolder: 'JobIntention'
  },
  edu_background: {
    label: '教育背景',
    prefix: 'EduBackground',
    schemaFolder: 'edu_background',
    cssFolder: 'edu_background',
    vueFolder: 'EduBackground'
  },
  skill_specialties: {
    label: '技能特长',
    prefix: 'SkillSpecialties',
    schemaFolder: 'skill_specialties',
    cssFolder: 'skill_specialties',
    vueFolder: 'SkillSpecialties'
  },
  campus_experience: {
    label: '校园经历',
    prefix: 'CampusExperience',
    schemaFolder: 'campus_experience',
    cssFolder: 'campus_experience',
    vueFolder: 'CampusExperience'
  },
  internship_experience: {
    label: '实习经历',
    prefix: 'InternshipExperience',
    schemaFolder: 'intership_experience',
    cssFolder: 'internship_experience',
    vueFolder: 'InternshipExperience'
  },
  work_experience: {
    label: '工作经历',
    prefix: 'WorkExperience',
    schemaFolder: 'work_experience',
    cssFolder: 'work_experience',
    vueFolder: 'WorkExperience'
  },
  project_experience: {
    label: '项目经历',
    prefix: 'ProjectExperience',
    schemaFolder: 'project_experience',
    cssFolder: 'project_experience',
    vueFolder: 'ProjectExperience'
  },
  awards: {
    label: '荣誉奖项',
    prefix: 'Awards',
    schemaFolder: 'awards',
    cssFolder: 'awards',
    vueFolder: 'Awards'
  },
  hobbies: {
    label: '兴趣爱好',
    prefix: 'Hobbies',
    schemaFolder: 'hobbies',
    cssFolder: 'hobbies',
    vueFolder: 'Hobbies'
  },
  self_evaluation: {
    label: '自我评价',
    prefix: 'SelfEvaluation',
    schemaFolder: 'self_evaluation',
    cssFolder: 'self_evaluation',
    vueFolder: 'SelfEvaluation'
  },
  works_display: {
    label: '作品展示',
    prefix: 'WorksDisplay',
    schemaFolder: 'works_display',
    cssFolder: 'works_display',
    vueFolder: 'WorksDisplay'
  },
  image: {
    label: '图片模块',
    prefix: 'Image',
    schemaFolder: 'image',
    cssFolder: 'image',
    vueFolder: 'Image'
  }
};

const ALLOWED_IMPORTS = new Set([
  '@/views/createTemplate/types/IHJNewSchema',
  '../../hooks/useGetStyle',
  '../../hooks/useGetCustomStyle',
  'vue'
]);

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--job') {
      out.job = argv[i + 1];
      i += 1;
    } else if (arg === '--result') {
      out.result = argv[i + 1];
      i += 1;
    }
  }
  return out;
}

function log(message) {
  process.stdout.write(`${String(message ?? '')}\n`);
}

function sanitizeGitMessage(text) {
  return String(text || '')
    .replace(/https:\/\/[^@\s]+@/g, 'https://***@')
    .replace(/(token|password|passwd|pwd)=([^&\s]+)/gi, '$1=***')
    .replace(/gh[pousr]_[A-Za-z0-9_]+/g, '***')
    .trim()
    .slice(-1200);
}

function runGit(args, timeoutMs = 120000) {
  const res = spawnSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 20 * 1024 * 1024
  });
  const stdout = String(res.stdout || '').trim();
  const stderr = String(res.stderr || '').trim();
  if (res.error) {
    throw new Error(sanitizeGitMessage(res.error.message || 'git 执行失败'));
  }
  if (res.status !== 0) {
    throw new Error(
      sanitizeGitMessage(stderr || stdout || `git 执行失败（退出码 ${res.status}）`)
    );
  }
  return stdout;
}

function detectEol(text) {
  return text.includes('\r\n') ? '\r\n' : '\n';
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function rel(file) {
  return path.relative(ROOT, file).replace(/\\/g, '/');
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
  const suffix = trailing.includes('\n') ? trailing : `${eol}${trailing}`;
  const nextBody = `${body}${needsComma ? ',' : ''}${eol}${lines}${suffix}`;
  return `${content.slice(0, bodyStart)}${nextBody}${content.slice(close)}`;
}

function appendObjectEntry(content, startMarker, closeMarker, entryLines) {
  const eol = detectEol(content);
  const lines = entryLines
    .split('\n')
    .map((line) => (line ? `  ${line}` : ''))
    .join(eol);
  return appendToContainer(content, startMarker, closeMarker, lines);
}

function allocateName(prefix, usedNames) {
  let max = 0;
  const re = new RegExp(`^${escapeRegExp(prefix)}_(\\d+)(?:\\.(?:ts|vue))?$`);
  const dirs = [];
  for (const meta of Object.values(CATEGORY_MAP)) {
    if (meta.prefix === prefix) {
      dirs.push(path.join(MODULES_DIR, meta.vueFolder));
      dirs.push(path.join(MODULE_SCHEMA_DIR, meta.schemaFolder));
    }
  }
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      const m = name.match(re);
      if (m) max = Math.max(max, Number(m[1]));
    }
  }
  if (fs.existsSync(REGISTER_MODULES_FILE)) {
    const text = fs.readFileSync(REGISTER_MODULES_FILE, 'utf8');
    for (const match of text.matchAll(new RegExp(`\\b${escapeRegExp(prefix)}_(\\d+)\\b`, 'g'))) {
      max = Math.max(max, Number(match[1]));
    }
  }
  for (const name of usedNames) {
    const m = String(name).match(re);
    if (m) max = Math.max(max, Number(m[1]));
  }
  let next = max + 1;
  for (;;) {
    const candidate = `${prefix}_${next}`;
    if (!usedNames.has(candidate) && !fs.existsSync(path.join(MODULE_TITLE_DIR, `${candidate}.vue`))) {
      const schemaExists = Object.values(CATEGORY_MAP).some((meta) =>
        fs.existsSync(path.join(MODULE_SCHEMA_DIR, meta.schemaFolder, `${candidate}.ts`))
      );
      if (!schemaExists) {
        usedNames.add(candidate);
        return candidate;
      }
    }
    next += 1;
  }
}

function findDefaultTitleMaterial() {
  if (!fs.existsSync(MODULE_TITLE_DIR)) return '';
  const names = fs
    .readdirSync(MODULE_TITLE_DIR)
    .filter((name) => /^ModuleTitle_\d+\.vue$/.test(name))
    .map((name) => name.replace(/\.vue$/, ''))
    .sort((a, b) => Number(a.split('_').pop()) - Number(b.split('_').pop()));
  return names[names.length - 1] || '';
}

function addThemeColorEntry(newName) {
  const content = fs.readFileSync(THEME_COLOR_PROPS_FILE, 'utf8');
  const entry = [`  ${newName}: {`, '    css: [],', '    customCss: {}', '  },'].join('\n');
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
  if (!fs.existsSync(file)) throw new Error(`缺少分类注册文件: ${rel(file)}`);
  let content = fs.readFileSync(file, 'utf8');
  content = addImport(content, `import ${newName} from './${newName}';`);
  content = appendToContainer(content, 'list: [', ']', `    ${newName}`, { array: true });
  writeFile(file, content);
}

function addVueRegistration(newName, vueFolder) {
  let content = fs.readFileSync(REGISTER_MODULES_FILE, 'utf8');
  content = addImport(
    content,
    `import ${newName} from '../modules/${vueFolder}/${newName}.vue';`
  );
  content = appendObjectEntry(content, 'const moduleComponents: any = {', '\n};', `${newName},`);
  writeFile(REGISTER_MODULES_FILE, content);
}

function normalizeHex(value) {
  const raw = String(value || '').trim();
  const m = raw.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (!m) return '#2563eb';
  let hex = m[1];
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  return `#${hex.toLowerCase()}`;
}

function hexToRgb(hex) {
  const clean = normalizeHex(hex).slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

function mixColor(rgb, target, ratio) {
  return rgb.map((v, i) => Math.round(v * (1 - ratio) + target[i] * ratio));
}

let crcTable = null;
function crc32(buffer) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let c = i;
      for (let k = 0; k < 8; k += 1) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      crcTable[i] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = crcTable[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function resolveScreenshotChromium() {
  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    process.env.CHROME_BIN,
    process.env.CHROMIUM_PATH,
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      if (candidate.includes('/') || candidate.includes('\\')) {
        if (fs.existsSync(candidate)) return candidate;
      } else {
        const probe = spawnSync(candidate, ['--version'], { encoding: 'utf8', timeout: 8000 });
        if (probe.status === 0) return candidate;
      }
    } catch (_) {
      // try next candidate
    }
  }
  return '';
}

function makeRealMaterialScreenshot(previewHtml, cssWidth = 698, width = 1222) {
  const html = String(previewHtml || '').trim();
  if (!html) return null;
  const chromium = resolveScreenshotChromium();
  if (!chromium) return null;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'material-shot-'));
  const htmlFile = path.join(tmpDir, 'preview.html');
  const pngFile = path.join(tmpDir, 'preview.png');
  try {
    const zoom = width / cssWidth;
    const style = `<style>html,body{margin:0!important;padding:0!important;background:#fff!important;width:${cssWidth}px!important;min-width:${cssWidth}px!important;max-width:${cssWidth}px!important;overflow:hidden!important;}.ai-preview-page{width:${cssWidth}px!important;max-width:${cssWidth}px!important;zoom:${zoom};transform-origin:top left;}</style>`;
    const measureScript = `<script>(function(){try{var el=document.querySelector('.ai-preview-page');var h=el?Math.ceil(el.getBoundingClientRect().height):360;document.documentElement.setAttribute('data-shot-height',String(Math.max(80,Math.min(1200,h))));}catch(e){document.documentElement.setAttribute('data-shot-height','360');}})();</script>`;
    const htmlWithMeasure = html
      .replace(/<\/head>/i, `${style}</head>`)
      .replace(/<\/body>/i, `${measureScript}</body>`);
    fs.writeFileSync(htmlFile, htmlWithMeasure, 'utf8');
    const fileUrl = pathToFileURL(htmlFile).href;
    const domRes = spawnSync(
      chromium,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--hide-scrollbars',
        '--disable-dev-shm-usage',
        '--virtual-time-budget=1500',
        '--dump-dom',
        fileUrl
      ],
      { encoding: 'utf8', timeout: 30000, maxBuffer: 10 * 1024 * 1024 }
    );
    let height = 360;
    const matched = /data-shot-height="(\d+)"/.exec(String(domRes.stdout || ''));
    if (matched?.[1]) {
      height = Math.max(80, Math.min(1200, Number(matched[1]) || 360));
    }
    const result = spawnSync(
      chromium,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--hide-scrollbars',
        '--disable-dev-shm-usage',
        '--force-device-scale-factor=1',
        `--window-size=${width},${height}`,
        `--screenshot=${pngFile}`,
        fileUrl
      ],
      { encoding: 'utf8', timeout: 30000 }
    );
    if (result.error || result.status !== 0) return null;
    if (!fs.existsSync(pngFile) || fs.statSync(pngFile).size < 1000) return null;
    return fs.readFileSync(pngFile);
  } catch (_) {
    return null;
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch (_) {
      // ignore
    }
  }
}

function makeMaterialThumbnailPng(themeColor, variant = 0) {
  const width = 480;
  const height = 320;
  const raw = Buffer.alloc((width * 3 + 1) * height);
  const theme = hexToRgb(themeColor);
  const paper = mixColor(theme, [255, 255, 255], 0.92);
  const soft = mixColor(theme, [255, 255, 255], 0.72);
  const ink = mixColor(theme, [17, 24, 39], 0.72);
  const setPixel = (x, y, rgb) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const row = y * (width * 3 + 1);
    const idx = row + 1 + x * 3;
    raw[idx] = rgb[0];
    raw[idx + 1] = rgb[1];
    raw[idx + 2] = rgb[2];
  };
  const fillRect = (x, y, w, h, rgb) => {
    for (let yy = Math.max(0, y); yy < Math.min(height, y + h); yy += 1) {
      for (let xx = Math.max(0, x); xx < Math.min(width, x + w); xx += 1) {
        setPixel(xx, yy, rgb);
      }
    }
  };
  fillRect(0, 0, width, height, paper);
  if (variant % 3 === 0) {
    fillRect(0, 0, 150, height, theme);
    fillRect(24, 34, 92, 14, [255, 255, 255]);
    fillRect(24, 58, 66, 8, soft);
    for (let i = 0; i < 5; i += 1) {
      fillRect(176, 42 + i * 50, 256, 12, ink);
      fillRect(176, 62 + i * 50, 210 - i * 18, 8, soft);
      fillRect(176, 78 + i * 50, 180, 6, soft);
    }
  } else if (variant % 3 === 1) {
    fillRect(0, 0, width, 88, theme);
    fillRect(28, 28, 180, 16, [255, 255, 255]);
    fillRect(28, 54, 110, 9, soft);
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        const x = 28 + col * 220;
        const y = 112 + row * 94;
        fillRect(x, y, 204, 76, [255, 255, 255]);
        fillRect(x + 14, y + 16, 92, 10, theme);
        fillRect(x + 14, y + 36, 162, 7, soft);
        fillRect(x + 14, y + 50, 130, 7, soft);
      }
    }
  } else {
    fillRect(24, 24, 432, 272, [255, 255, 255]);
    fillRect(24, 24, 432, 12, theme);
    fillRect(50, 64, 132, 14, theme);
    for (let i = 0; i < 4; i += 1) {
      fillRect(50, 108 + i * 44, 380, 1, soft);
      fillRect(50, 120 + i * 44, 110, 9, ink);
      fillRect(180, 120 + i * 44, 230 - i * 25, 7, soft);
      fillRect(50, 136 + i * 44, 200, 6, soft);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

function readDeployServerFromEnv() {
  const candidates = [
    path.join(ROOT, 'deploy', 'web.env'),
    path.join(ROOT, 'deploy', 'web.env.local')
  ];
  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    const match = text.match(/^\s*DEPLOY_SERVER\s*=\s*(.+?)\s*$/m);
    if (match?.[1]) {
      return match[1].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  return '';
}

function runNpmScript(scriptName, extraArgs = [], timeoutMs = 30 * 60 * 1000) {
  const args = ['run', scriptName];
  if (extraArgs.length) args.push('--', ...extraArgs);
  log(`执行命令: npm ${args.join(' ')}`);
  const result = spawnSync('npm', args, {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    timeout: timeoutMs
  });
  if (result.error) {
    throw new Error(result.error.message || `执行 npm run ${scriptName} 失败`);
  }
  if (result.status !== 0) {
    throw new Error(`npm run ${scriptName} 执行失败（退出码 ${result.status ?? 'unknown'}）`);
  }
}

function ensureGitReady(remote) {
  runGit(['rev-parse', '--is-inside-work-tree']);
  const status = runGit(['status', '--porcelain']);
  if (status) {
    throw new Error(
      '前端仓库存在未提交的修改，无法安全自动提交并推送 AI 物料。请先提交或清理工作区，并同步远程分支后再发布'
    );
  }
  const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
  if (!branch || branch === 'HEAD') {
    throw new Error('前端仓库当前处于游离 HEAD 状态，请切换到目标分支后再发布');
  }
  try {
    runGit(['fetch', remote], 180000);
  } catch (error) {
    throw new Error(`拉取远程仓库 ${remote} 失败，请检查 Git 凭据/网络：${error.message}`);
  }
  const countText = runGit([
    'rev-list',
    '--left-right',
    '--count',
    `HEAD...${remote}/${branch}`
  ]);
  const [aheadText, behindText] = countText.split(/\s+/);
  const ahead = Number(aheadText || 0);
  const behind = Number(behindText || 0);
  if (ahead > 0 || behind > 0) {
    throw new Error(
      `本地分支 ${branch} 与 ${remote}/${branch} 不一致（领先 ${ahead} 个提交，落后 ${behind} 个提交）。请先同步仓库后再发布`
    );
  }
  return {
    remote,
    branch,
    preHead: runGit(['rev-parse', 'HEAD']),
    prBranch: ''
  };
}

function createFeatureBranch(gitState, job) {
  const safeJobId = String(job.jobId || Date.now())
    .replace(/[^A-Za-z0-9._-]/g, '-')
    .slice(0, 60);
  const branchName = `template-studio/${safeJobId}`;
  runGit(['checkout', '-b', branchName]);
  gitState.prBranch = branchName;
  return branchName;
}

function pushCurrentHead(gitState, targetBranch) {
  try {
    runGit(['push', gitState.remote, `HEAD:refs/heads/${targetBranch}`], 180000);
  } catch (error) {
    throw new Error(
      `推送代码仓库失败（${gitState.remote}/${targetBranch}）：${error.message}`
    );
  }
}

function parseGitHubRepo(remoteUrl) {
  const cleaned = String(remoteUrl || '').replace(/\.git$/i, '');
  const matched = cleaned.match(/github\.com[/:]([^/]+)\/([^/]+)$/i);
  if (!matched) return null;
  return { owner: matched[1], repo: matched[2] };
}

function resolveGitHubToken() {
  const envToken = String(
    process.env.TEMPLATE_STUDIO_GITHUB_TOKEN ||
      process.env.GITHUB_TOKEN ||
      process.env.GH_TOKEN ||
      ''
  ).trim();
  if (envToken) return { token: envToken, source: 'env' };
  if (process.env.TEMPLATE_STUDIO_USE_GIT_CREDENTIAL === 'false') {
    return { token: '', source: 'none' };
  }
  try {
    const res = spawnSync('git', ['credential', 'fill'], {
      cwd: ROOT,
      input: 'protocol=https\nhost=github.com\n\n',
      encoding: 'utf8',
      timeout: 15000,
      windowsHide: true
    });
    const text = String(res.stdout || '');
    const matched = text.match(/^password=(.+)$/m);
    const password = String(matched?.[1] || '').trim();
    if (res.status === 0 && /^(gh[pousr]_|github_pat_)/.test(password)) {
      return { token: password, source: 'git-credential' };
    }
  } catch (_) {
    // ignore
  }
  return { token: '', source: 'none' };
}

async function createGitHubPullRequest({ remote, baseBranch, headBranch, title, body }) {
  const { token, source: tokenSource } = resolveGitHubToken();
  if (!token) {
    throw new Error(
      '未配置 GitHub Token（TEMPLATE_STUDIO_GITHUB_TOKEN / GITHUB_TOKEN），无法自动创建 PR'
    );
  }
  let remoteUrl = '';
  try {
    remoteUrl = runGit(['remote', 'get-url', remote]);
  } catch (error) {
    throw new Error(`读取远程仓库地址失败：${error.message}`);
  }
  const overrideRepo = String(process.env.TEMPLATE_STUDIO_GITHUB_REPO || '').trim();
  let repo = null;
  if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(overrideRepo)) {
    const [owner, name] = overrideRepo.split('/');
    repo = { owner, repo: name };
  } else {
    repo = parseGitHubRepo(remoteUrl);
  }
  if (!repo) {
    throw new Error('当前远程仓库不是 GitHub 地址，无法自动创建 PR');
  }
  const apiBase = String(
    process.env.TEMPLATE_STUDIO_PR_API_BASE || 'https://api.github.com'
  ).replace(/\/+$/, '');
  let response;
  try {
    response = await fetch(`${apiBase}/repos/${repo.owner}/${repo.repo}/pulls`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'maobucv-template-studio',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      body: JSON.stringify({ title, head: headBranch, base: baseBranch, body })
    });
  } catch (error) {
    throw new Error(`请求 GitHub PR 接口失败：${sanitizeGitMessage(error.message)}`);
  }
  const text = await response.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch (_) {
    data = null;
  }
  if (!response.ok || !data?.html_url) {
    const message = data?.message
      ? `${data.message}${Array.isArray(data.errors) ? `：${JSON.stringify(data.errors)}` : ''}`
      : text;
    throw new Error(`创建 GitHub PR 失败（HTTP ${response.status}）：${sanitizeGitMessage(message)}`);
  }
  return {
    url: String(data.html_url),
    number: Number(data.number) || 0,
    authSource: tokenSource
  };
}

function cleanupBuildArtifacts() {
  try {
    const status = runGit(['status', '--porcelain']);
    if (!status) return;
    runGit(['checkout', '--', '.']);
    runGit(['clean', '-fd']);
  } catch (_) {
    // ignore
  }
}

function rollbackGitState(gitState, remoteBranchToDelete = '') {
  if (!gitState) return;
  try {
    const current = runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
    if (current !== gitState.branch) {
      try {
        runGit(['checkout', gitState.branch]);
      } catch (_) {
        // ignore
      }
    }
  } catch (_) {
    // ignore
  }
  if (remoteBranchToDelete) {
    try {
      runGit(['push', gitState.remote, '--delete', remoteBranchToDelete], 60000);
    } catch (_) {
      // ignore
    }
  }
  try {
    runGit(['reset', '--hard', gitState.preHead]);
    runGit(['clean', '-fd']);
  } catch (_) {
    // ignore
  }
  if (gitState.prBranch) {
    try {
      runGit(['branch', '-D', gitState.prBranch]);
    } catch (_) {
      // ignore
    }
  }
}

function validateMaterial(raw) {
  const category = CATEGORY_MAP[String(raw?.category || '').trim()];
  if (!category) throw new Error(`不支持的物料类型: ${raw?.category || ''}`);
  const title = String(raw?.title || '').trim().slice(0, 30);
  if (!title) throw new Error('物料缺少标题');
  let vue = String(raw?.vue || '').trim();
  if (/\\+[nrt"']|\\+u00(?:3c|3e|26|22|27)/i.test(vue)) {
    vue = vue
      .replace(/\\+u003c/gi, '<')
      .replace(/\\+u003e/gi, '>')
      .replace(/\\+u0026/gi, '&')
      .replace(/\\+u0022/gi, '"')
      .replace(/\\+u0027/gi, "'")
      .replace(/\\+r\\+n/g, '\n')
      .replace(/\\+n/g, '\n')
      .replace(/\\+r/g, '\n')
      .replace(/\\+t/g, '  ')
      .replace(/\\+"/g, '"')
      .replace(/\\+'/g, "'");
  }
  if (!/<template[\s>]/i.test(vue) || !/<\/template>/i.test(vue)) {
    throw new Error(`物料「${title}」缺少 template`);
  }
  if (!/<script[\s>]/i.test(vue) || !/<\/script>/i.test(vue)) {
    throw new Error(`物料「${title}」缺少 script`);
  }
  if (/<script[^>]+\bsrc\s*=/i.test(vue) || /\bv-html\b/i.test(vue)) {
    throw new Error(`物料「${title}」包含不允许的模板写法`);
  }
  if (/\b(eval|new\s+Function|fetch|XMLHttpRequest)\s*\(/i.test(vue)) {
    throw new Error(`物料「${title}」包含不允许的动态执行逻辑`);
  }
  if (/\b(window|document|localStorage|sessionStorage)\./.test(vue)) {
    throw new Error(`物料「${title}」不允许访问浏览器全局对象`);
  }
  for (const match of vue.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)) {
    const spec = String(match[1] || '');
    if (!ALLOWED_IMPORTS.has(spec)) {
      throw new Error(`物料「${title}」引入了不允许的模块: ${spec}`);
    }
  }
  const printUnsafeRules = [
    [/\d+(?:\.\d+)?(?:vh|vw)\b/i, '禁止使用 vh/vw 视口单位'],
    [/position\s*:\s*(?:fixed|sticky)/i, '禁止使用 fixed/sticky 定位'],
    [/@keyframes\b/i, '禁止使用 @keyframes 动画'],
    [/\banimation(?:-name)?\s*:/i, '禁止使用 animation 动画'],
    [/@media\b/i, '禁止使用 @media 媒体查询'],
    [/\btransition\s*:/i, '禁止使用 transition 过渡'],
    [/:hover\b/i, '禁止使用 :hover 交互样式'],
    [/overflow-x\s*:\s*(?:auto|scroll)/i, '禁止使用横向滚动'],
  ];
  for (const [pattern, reason] of printUnsafeRules) {
    if (pattern.test(vue)) {
      throw new Error(`物料「${title}」不适合打印：${reason}`);
    }
  }
  return {
    category: String(raw.category).trim(),
    title,
    description: String(raw?.description || '').trim().slice(0, 80) || category.label,
    keywords: Array.isArray(raw?.keywords)
      ? raw.keywords.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 8)
      : ['AI物料'],
    themeColor: normalizeHex(raw?.themeColor),
    previewHtml: String(raw?.previewHtml || ''),
    vue,
    customCss: Array.isArray(raw?.customCss) ? raw.customCss.slice(0, 12) : []
  };
}

function buildSchemaSource(name, material, meta, defaultTitleName) {
  const schema = {
    id: name,
    componentName: name,
    commentType: '',
    icon: '',
    title: material.title,
    description: material.description,
    screenShot: {
      width: '100%',
      url: '',
      name: `${name}.png`
    },
    keywords: material.keywords.join(','),
    category: material.category,
    props: {
      title: {
        chName: '模块标题',
        show: true,
        iconfont: 'icon-biaoti',
        config: true
      }
    },
    css: {
      position: 'relative',
      themeColor: material.themeColor,
      display: 'block',
      padding: { top: 18, right: 22, bottom: 18, left: 22 },
      background: 'transparent',
      color: '#1f2937',
      fontFamily: '微软雅黑'
    },
    customCss: `__CUSTOM_CSS_REF__`,
    dataSource: {},
    customProps: defaultTitleName ? { ModuleTitleCpt: defaultTitleName } : {}
  };
  let source = `import customCss from '../../customCss';\n\nexport default ${JSON.stringify(
    schema,
    null,
    2
  )};\n`;
  source = source.replace(
    '"__CUSTOM_CSS_REF__"',
    `customCss[${JSON.stringify(name)}]`
  );
  return source;
}

function applyMaterials(materials, job) {
  const usedNames = new Set();
  const defaultTitleName = findDefaultTitleMaterial();
  const created = [];
  const files = [];
  const modifiedFiles = new Set();

  for (const raw of materials) {
    const material = validateMaterial(raw);
    const meta = CATEGORY_MAP[material.category];
    const name = allocateName(meta.prefix, usedNames);
    const vueFolder = path.join(MODULES_DIR, meta.vueFolder);
    const schemaFolder = path.join(MODULE_SCHEMA_DIR, meta.schemaFolder);
    const cssFolder = path.join(CUSTOM_CSS_DIR, meta.cssFolder);
    const vueFile = path.join(vueFolder, `${name}.vue`);
    const schemaFile = path.join(schemaFolder, `${name}.ts`);
    const cssFile = path.join(cssFolder, `${name}.ts`);
    const shotFile = path.join(SCREENSHOT_DIR, `${name}.png`);

    const vueSource = `<!-- 由 AI 物料工坊自动生成的独立物料：${material.title} -->\n${material.vue.replace(
      /__COMPONENT__/g,
      name
    )}\n`;
    writeFile(vueFile, vueSource);
    writeFile(schemaFile, buildSchemaSource(name, material, meta, defaultTitleName));
    writeFile(
      cssFile,
      `export default ${JSON.stringify(material.customCss || [], null, 2)};\n`
    );
    ensureDir(shotFile);
    const realShot = makeRealMaterialScreenshot(material.previewHtml);
    fs.writeFileSync(
      shotFile,
      realShot || makeMaterialThumbnailPng(material.themeColor, created.length)
    );
    files.push(rel(vueFile), rel(schemaFile), rel(cssFile), rel(shotFile));

    addVueRegistration(name, meta.vueFolder);
    addModuleCategoryRegistration(material.category, name);
    addCustomCssRegistration(name, `./${meta.cssFolder}/${name}`);
    addThemeColorEntry(name);
    modifiedFiles.add(rel(REGISTER_MODULES_FILE));
    modifiedFiles.add(rel(path.join(MODULE_SCHEMA_DIR, meta.schemaFolder, 'index.ts')));
    modifiedFiles.add(rel(CUSTOM_CSS_INDEX_FILE));
    modifiedFiles.add(rel(THEME_COLOR_PROPS_FILE));

    created.push({
      name,
      category: material.category,
      categoryLabel: meta.label,
      title: material.title,
      description: material.description,
      themeColor: material.themeColor,
      keywords: material.keywords,
      vue: rel(vueFile),
      schema: rel(schemaFile),
      customCss: rel(cssFile),
      screenshot: rel(shotFile)
    });
  }

  return {
    files,
    modified_files: Array.from(modifiedFiles),
    materials: created,
    material_names: created.map((item) => item.name),
  };
}

function stageAndCommit(files, job) {
  const clean = Array.from(new Set(files)).filter((file) => {
    const normalized = String(file || '').replace(/\\/g, '/');
    return normalized && !path.isAbsolute(normalized) && !normalized.includes('..');
  });
  if (!clean.length) throw new Error('AI 物料生成结果为空，没有可提交的文件');
  runGit(['add', '--', ...clean]);
  const staged = runGit(['diff', '--cached', '--name-only']);
  if (!staged) throw new Error('AI 物料生成后没有检测到可提交的变更');
  const message = `feat(template): generate ai materials ${String(job.jobId || '').slice(0, 40)}`.trim();
  runGit([
    '-c',
    'user.name=Maobu Template Studio',
    '-c',
    'user.email=template-studio@maobucv.com',
    'commit',
    '--no-verify',
    '-m',
    message
  ]);
  return {
    commit: runGit(['rev-parse', 'HEAD']),
    message,
    filesCount: clean.length
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.job || !args.result) {
    throw new Error('缺少参数 --job 或 --result');
  }
  const job = JSON.parse(fs.readFileSync(args.job, 'utf8').replace(/^\uFEFF/, ''));
  const materials = Array.isArray(job.materials) ? job.materials : [];
  if (!materials.length) throw new Error('任务中缺少物料方案');
  const prMode = job.prMode !== false;

  const result = {
    success: false,
    stage: 'init',
    jobId: job.jobId || '',
    mode: 'ai_materials',
    prMode,
    needNewMaterials: true,
    deployed: false,
    needsDeploy: Boolean(prMode),
    prPendingMerge: false,
    verifyBuildPassed: false,
    manifest: null,
    updatedTemplate: null,
    git: null,
    build: null,
    deploy: null,
    generatedFiles: []
  };

  let stage = 'init';
  let gitState = null;
  let pushed = false;
  let remoteBranchPushed = false;

  try {
    if (job.gitPush === false) {
      throw new Error('AI 物料需要自动提交并推送到代码仓库，当前任务未开启 gitPush');
    }
    stage = 'git-precheck';
    log('[git] 检查前端仓库状态（要求工作区干净且与远程分支同步）...');
    gitState = ensureGitReady(String(job.gitRemote || 'origin').trim() || 'origin');
    log(`[git] 仓库状态正常：${gitState.remote}/${gitState.branch}`);
    if (prMode) {
      stage = 'git-branch';
      const featureBranch = createFeatureBranch(gitState, job);
      log(`[git] 已创建功能分支：${featureBranch}`);
    }

    stage = 'materials';
    log(`[1/4] 开始写入 AI 生成的 ${materials.length} 个独立物料（Vue / schema / customCss / 缩略图 / 自动注册）...`);
    const manifest = applyMaterials(materials, job);
    result.manifest = manifest;
    result.generatedFiles = manifest.files;
    log(
      `[1/4] 物料写入完成：${manifest.materials
        .map((item) => `${item.name}（${item.categoryLabel}·${item.title}）`)
        .join('、')}，共新增 ${manifest.files.length} 个文件，更新 ${
        manifest.modified_files.length
      } 个注册文件`
    );

    stage = 'git-commit';
    log(prMode ? '[2/4] 提交物料到功能分支（不会直接修改主分支）...' : '[2/4] 提交并推送物料代码到远程仓库...');
    const commitInfo = stageAndCommit(
      [...manifest.files, ...manifest.modified_files],
      job
    );
    log(`[2/4] 已提交本地 commit：${commitInfo.commit.slice(0, 10)}（${commitInfo.filesCount} 个文件）`);

    if (prMode) {
      stage = 'git-push';
      const prBranch = gitState.prBranch;
      log(`[3/4] 推送功能分支 ${gitState.remote}/${prBranch} 并创建 GitHub PR...`);
      pushCurrentHead(gitState, prBranch);
      remoteBranchPushed = true;
      const names = manifest.materials.map((item) => `${item.title}（${item.name}）`).join('、');
      const prTitle = `feat(template): 新增 AI 物料 ${manifest.materials
        .slice(0, 3)
        .map((item) => item.title)
        .join('、')}`;
      const prBody = [
        '## AI 物料工坊自动生成 PR',
        '',
        `- 任务 ID：${job.jobId || ''}`,
        `- 生成物料：${manifest.materials.length} 个`,
        `- 物料清单：${names}`,
        `- 写入文件：${commitInfo.filesCount} 个`,
        `- Commit：${commitInfo.commit}`,
        '',
        '## 物料内容',
        '',
        ...manifest.materials.map(
          (item) =>
            `- **${item.name}** ${item.title}（${item.categoryLabel}）：${item.description}，主色 ${item.themeColor}`
        ),
        '',
        '## 合并后自动流程',
        '',
        '1. 合并本 PR 到目标分支；',
        '2. GitHub Actions 会自动构建前端、部署服务器；',
        '3. 部署完成后这些物料会自动注册到模板编辑器物料库，管理端任务自动完成。',
        '',
        '> 本 PR 由 AI 物料工坊自动生成；合并前不会部署线上。'
      ].join('\n');
      let prInfo;
      try {
        prInfo = await createGitHubPullRequest({
          remote: gitState.remote,
          baseBranch: gitState.branch,
          headBranch: prBranch,
          title: prTitle,
          body: prBody
        });
      } catch (error) {
        throw new Error(
          `${error.message}；分支 ${prBranch} 已推送，将尝试清理该分支并回滚`
        );
      }
      result.git = {
        mode: 'pr',
        pushed: true,
        remote: gitState.remote,
        baseBranch: gitState.branch,
        branch: prBranch,
        commit: commitInfo.commit,
        commitShort: commitInfo.commit.slice(0, 10),
        message: commitInfo.message,
        filesCount: commitInfo.filesCount,
        prUrl: prInfo.url,
        prNumber: prInfo.number,
        prTitle,
        authSource: prInfo.authSource
      };
      result.prPendingMerge = true;
      result.needsDeploy = true;
      result.deployed = false;
      pushed = true;
      try {
        runGit(['checkout', gitState.branch]);
        runGit(['branch', '-D', prBranch]);
      } catch (_) {
        // ignore
      }
      log(`[4/4] GitHub PR 已创建：${prInfo.url}`);
      log('合并 PR 后 GitHub Actions 会自动部署前端并注册这些物料，无需手动上架');
      result.success = true;
      result.stage = 'completed';
      log('任务执行完成（等待 PR 合并与自动部署）');
      fs.mkdirSync(path.dirname(args.result), { recursive: true });
      fs.writeFileSync(args.result, JSON.stringify(result, null, 2), 'utf8');
      return;
    }

    stage = 'git-push';
    pushCurrentHead(gitState, gitState.branch);
    pushed = true;
    result.git = {
      mode: 'direct',
      pushed: true,
      remote: gitState.remote,
      branch: gitState.branch,
      commit: commitInfo.commit,
      commitShort: commitInfo.commit.slice(0, 10),
      message: commitInfo.message,
      filesCount: commitInfo.filesCount
    };
    log(`[2/4] 已提交并推送 ${gitState.remote}/${gitState.branch}：${result.git.commitShort}`);
    log('[3/4] 无需 PR');
    log('[4/4] 已跳过构建/部署（当前任务未要求自动部署）');
    result.needsDeploy = true;
    result.success = true;
    result.stage = 'completed';
    log('任务执行完成');
    fs.mkdirSync(path.dirname(args.result), { recursive: true });
    fs.writeFileSync(args.result, JSON.stringify(result, null, 2), 'utf8');
  } catch (error) {
    result.success = false;
    result.stage = stage;
    result.error = error?.message || String(error);
    if (gitState) {
      result.git = result.git || {
        mode: prMode ? 'pr' : 'direct',
        pushed: false,
        remote: gitState.remote,
        branch: gitState.prBranch || gitState.branch,
        baseBranch: gitState.branch
      };
    }
    try {
      fs.mkdirSync(path.dirname(args.result), { recursive: true });
      fs.writeFileSync(args.result, JSON.stringify(result, null, 2), 'utf8');
    } catch (_) {
      // ignore
    }
    console.error(`[${stage}] 任务失败：${result.error}`);
    process.exitCode = 1;
  } finally {
    if (pushed && gitState) {
      cleanupBuildArtifacts();
    } else if (gitState) {
      rollbackGitState(gitState, remoteBranchPushed ? gitState.prBranch : '');
    }
  }
}

main().catch((error) => {
  console.error(error?.stack || error?.message || String(error));
  process.exitCode = 1;
});
