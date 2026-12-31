#!/usr/bin/env node
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const readline = require('readline');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DEPLOY_DIR = __dirname;
const ENV_FILE = path.join(DEPLOY_DIR, 'web.env');
const ENV_EXAMPLE = path.join(DEPLOY_DIR, 'web.env.example');
const DEFAULT_REMOTE_DIR = '/www/wwwroot/resume-design/deploy';
const BOOLEAN_FLAGS = new Set(['skip-build', 'skip-upload', 'logs', 'help', 'deep', 'no-color']);

// ---------- 终端样式 ----------
const useColor = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR && !process.argv.includes('--no-color') && process.env.TERM !== 'dumb';
const paint = (code) => (text) => (useColor ? `\x1b[${code}m${text}\x1b[0m` : String(text));
const s = {
  bold: paint('1'), dim: paint('2'), red: paint('31'), green: paint('32'), yellow: paint('33'),
  blue: paint('34'), magenta: paint('35'), cyan: paint('36'),
};
const stripAnsi = (text) => String(text).replace(/\x1b\[[0-9;]*m/g, '');
function isWideChar(cp) {
  return cp >= 0x1100 && (cp <= 0x115f || (cp >= 0x2e80 && cp <= 0xa4cf && cp !== 0x303f) || (cp >= 0xac00 && cp <= 0xd7a3) || (cp >= 0xf900 && cp <= 0xfaff) || (cp >= 0xfe30 && cp <= 0xfe6f) || (cp >= 0xff00 && cp <= 0xff60) || (cp >= 0xffe0 && cp <= 0xffe6));
}
function visibleLength(text) {
  let width = 0;
  for (const ch of stripAnsi(text)) width += isWideChar(ch.codePointAt(0)) ? 2 : 1;
  return width;
}
function box(title, rows, options = {}) {
  const color = options.color || s.cyan;
  const contentWidth = Math.max(options.minWidth || 60, ...rows.map((row) => visibleLength(row)));
  const titleText = title ? ` ${title} ` : '';
  const topInner = Math.max(0, contentWidth - visibleLength(titleText));
  const left = title ? Math.floor(topInner / 2) : topInner + 1;
  const right = title ? topInner - left : 0;
  const top = title ? color(`╭${'─'.repeat(left)}${titleText}${'─'.repeat(right)}╮`) : color(`╭${'─'.repeat(contentWidth + 2)}╮`);
  const body = rows.map((row) => `${color('│')} ${row}${' '.repeat(Math.max(0, contentWidth - visibleLength(row)))} ${color('│')}`);
  return [top, ...body, color(`╰${'─'.repeat(contentWidth + 2)}╯`)].join('\n');
}
function getVersion() {
  try {
    const m = fs.readFileSync(path.join(ROOT, 'changelog.md'), 'utf8').match(/^## \[([^\]]+)\]/m);
    return m ? m[1] : '';
  } catch (err) {
    return '';
  }
}
function timestamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function readEnv() {
  if (!fs.existsSync(ENV_FILE)) {
    throw new Error(`未找到 ${ENV_FILE}，请先执行 npm run deploy:init（或复制 web.env.example 为 web.env 并填写）`);
  }
  const map = {};
  for (const raw of fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx < 0) continue;
    let value = line.slice(idx + 1).trim();
    if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) value = value.slice(1, -1);
    map[line.slice(0, idx).trim()] = value;
  }
  return map;
}
function isPlaceholder(value) { return !value || /改成|你的/.test(value); }
function copyDirRecursive(src, dest) {
  const stat = fs.lstatSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      copyDirRecursive(path.join(src, entry.name), path.join(dest, entry.name));
    }
    return;
  }
  if (stat.isSymbolicLink()) {
    fs.symlinkSync(fs.readlinkSync(src), dest);
    return;
  }
  if (stat.isFile()) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}
function isYesAnswer(value) { return ['y', 'yes', '1', 'true', 'on'].includes(String(value || '').trim().toLowerCase()); }
function isNoAnswer(value) { return ['n', 'no', '0', 'false', 'off'].includes(String(value || '').trim().toLowerCase()); }
function normalizeServer(value) {
  const server = String(value || '').trim();
  if (!server) return '';
  return server.includes('@') ? server : `root@${server}`;
}
function shellQuote(value) { return `'${String(value).replace(/'/g, "'\\''")}'`; }

function resolveAcr(env) {
  const registry = (env.ACR_REGISTRY || '').trim();
  const namespace = (env.ACR_NAMESPACE || '').trim();
  const repository = (env.ACR_REPOSITORY || '').trim();
  if (isPlaceholder(registry) || isPlaceholder(namespace) || isPlaceholder(repository)) {
    throw new Error('请先在 deploy/web.env 配置 ACR_REGISTRY / ACR_NAMESPACE / ACR_REPOSITORY（可运行 npm run deploy:init 查看）');
  }
  return { registry, namespace, repository, repo: `${registry}/${namespace}/${repository}` };
}
function getWebPaths(env) {
  const remoteDir = (env.DEPLOY_REMOTE_DIR || DEFAULT_REMOTE_DIR).replace(/\/+$/, '');
  const appRoot = (env.WEB_APP_ROOT || path.posix.dirname(remoteDir)).replace(/\/+$/, '');
  return {
    remoteDir,
    appRoot,
    nginxConf: env.WEB_NGINX_CONF || `${appRoot}/nginx-nav.conf`,
    sslDir: env.WEB_SSL_DIR || `${appRoot}/certs`,
    navSslDir: env.WEB_NAV_SSL_DIR || `${appRoot}/nav/certs`,
    toolsCertDir: env.WEB_TOOLS_CERT_DIR || `${appRoot}/tools/certs`,
    toolsDistDir: env.WEB_TOOLS_DIST_DIR || `${appRoot}/tools/dist`,
    onenavSslDir: env.WEB_ONENAV_SSL_DIR || `${appRoot}/onenav/certs`,
  };
}

function describeFailure(cmd, args, options = {}) {
  if (options.errorHint) return options.errorHint;
  if (cmd === 'docker') {
    if (args[0] === 'login') return 'ACR 登录失败：ACR_USERNAME 为阿里云账号全名，ACR_PASSWORD 为 ACR 控制台「访问凭证」里的固定密码';
    if (args[0] === 'build') return '前端镜像构建失败：请查看上方 Docker 输出。常见原因：node:22-alpine/nginx:alpine 拉取失败（网络/镜像加速器）、apk 安装 Chromium 失败、pnpm install 网络失败、build:ssr 访问 https://maobucv.com 失败、Dockerfile 错误';
    if (args[0] === 'push') return '推送 ACR 失败：检查 ACR 登录、命名空间/仓库名（maobu-front）、tag 权限；若报 unknown manifest class 确认已禁用 provenance/SBOM';
    if (args[0] === 'compose') {
      if (args.includes('pull')) return '拉取前端镜像失败：检查服务器 ACR 登录、IMAGE_TAG 是否已推送、网络和 ACR_REGISTRY';
      if (args.includes('up')) return '启动前端容器失败：常见原因：容器名 resume-web 冲突、80/443 端口被占用、nginx 配置或证书文件缺失/路径不对';
      return 'Docker Compose 失败：检查 Docker 是否启动、web.env 是否配置正确';
    }
    if (args[0] === 'info') return '无法连接本机 Docker：请启动 Docker Desktop';
    return 'Docker 命令执行失败，请查看上方错误输出';
  }
  if (cmd === 'ssh') return 'SSH 连接或远程命令失败：检查服务器地址、网络、SSH 密码/密钥、docker 权限；具体错误见上方输出';
  if (cmd === 'scp') return '上传文件失败：检查 SSH 登录权限、远程目录是否可写、磁盘空间';
  if (cmd === 'tar') return '打包源码失败：检查系统是否自带 tar 命令、临时目录磁盘空间';
  return '';
}
function run(cmd, args, options = {}) {
  let runArgs = args;
  if ((cmd === 'ssh' || cmd === 'scp') && !args.some((arg) => String(arg).includes('ConnectTimeout'))) {
    runArgs = ['-o', 'ConnectTimeout=15', ...args];
  }
  if (!options.quiet) console.log(`${s.dim('$')} ${s.cyan([cmd, ...runArgs].join(' '))}`);
  const result = spawnSync(cmd, runArgs, {
    cwd: options.cwd || ROOT,
    env: options.env || process.env,
    stdio: options.input !== undefined ? ['pipe', 'inherit', 'inherit'] : 'inherit',
    shell: Boolean(options.shell),
    input: options.input,
  });
  const hint = describeFailure(cmd, args, options);
  if (result.error) throw new Error(`无法执行 ${cmd}: ${result.error.message}${hint ? `\n原因/建议：${hint}` : ''}`);
  if (result.status !== 0) throw new Error(`${cmd} 执行失败（退出码 ${result.status}）${hint ? `\n原因/建议：${hint}` : ''}`);
  return result;
}
function loginAcr(env, registry) {
  if (!isPlaceholder(env.ACR_USERNAME) && !isPlaceholder(env.ACR_PASSWORD)) {
    console.log(`==> 登录 ACR: ${registry} (${env.ACR_USERNAME})`);
    run('docker', ['login', '--username', env.ACR_USERNAME, '--password-stdin', registry], { input: `${env.ACR_PASSWORD}\n` });
  } else {
    console.log('提示: web.env 未配置 ACR_USERNAME/ACR_PASSWORD，跳过自动登录（请确保已提前 docker login）');
  }
}

function buildPush(opts = {}) {
  const env = readEnv();
  const acr = resolveAcr(env);
  const tag = opts.tag || timestamp();
  const dockerCheck = spawnSync('docker', ['info'], { stdio: 'ignore', timeout: 5000 });
  if (dockerCheck.error || dockerCheck.status !== 0) {
    throw new Error('本机 Docker 未运行（Docker Desktop 未启动或启动失败）。请先启动 Docker Desktop；或使用菜单 4“服务器源码构建并部署”');
  }
  if (!opts.skipLogin) loginAcr(env, acr.registry);
  const image = `${acr.repo}:${tag}`;
  const latest = `${acr.repo}:latest`;
  const dockerfile = path.join(DEPLOY_DIR, 'Dockerfile');
  if (!fs.existsSync(dockerfile)) throw new Error(`未找到 Dockerfile: ${dockerfile}`);
  const dockerfileArg = path.relative(ROOT, dockerfile).split(path.sep).join('/');
  const platform = (opts.platform && opts.platform !== true ? opts.platform : (env.BUILD_PLATFORM || 'linux/amd64')).trim() || 'linux/amd64';
  const buildMode = env.WEB_BUILD_MODE || 'ssr';
  console.log(`==> 构建前端镜像 ${image} ${s.dim(`(平台: ${platform}, 构建模式: ${buildMode})`)}`);
  run('docker', ['build', '--platform', platform, '--provenance=false', '--sbom=false', '--build-arg', `BUILD_MODE=${buildMode}`, '-f', dockerfileArg, '-t', image, '.'], {
    cwd: ROOT,
    env: { ...process.env, BUILDX_NO_DEFAULT_ATTESTATIONS: '1' },
  });
  run('docker', ['tag', image, latest], { cwd: ROOT });
  run('docker', ['push', image], { cwd: ROOT });
  run('docker', ['push', latest], { cwd: ROOT });
  console.log(`\n完成：前端镜像已推送: ${image}`);
  return { tag, image };
}

function inspectLocalDist() {
  const distDir = path.join(ROOT, 'dist');
  const indexPath = path.join(distDir, 'index.html');
  const templateDir = path.join(distDir, 'template');
  if (!fs.existsSync(indexPath)) throw new Error('本地构建产物缺少 dist/index.html，已中止部署');
  if (!fs.existsSync(templateDir)) throw new Error('本地构建产物缺少 dist/template 目录，已中止部署');
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  const templateCount = fs.readdirSync(templateDir).filter((name) => /^template-\d+\.html$/.test(name)).length;
  const errorToastCount = (indexHtml.match(/el-message--error/g) || []).length;
  const networkErrorCount = (indexHtml.match(/Network Error/g) || []).length;
  const placeholderLeft = indexHtml.includes('<div id="footer"></div>');
  const stats = {
    indexBytes: Buffer.byteLength(indexHtml, 'utf8'),
    templateCount,
    errorToastCount,
    networkErrorCount,
    placeholderLeft,
  };
  console.log(`    本地 dist: index.html ${(stats.indexBytes / 1024).toFixed(1)} KB，模板页 ${stats.templateCount} 个`);
  if (errorToastCount > 0 || networkErrorCount > 0) {
    throw new Error(`本地构建产物 index.html 含有预渲染残留的错误提示（el-message--error ${errorToastCount} 处 / Network Error ${networkErrorCount} 处），已中止部署，避免把异常页面发到线上`);
  }
  if (templateCount === 0) throw new Error('本地构建产物 dist/template 中没有模板 HTML，已中止部署');
  return stats;
}

function buildLocalDistPush(opts = {}) {
  const env = readEnv();
  const acr = resolveAcr(env);
  const tag = opts.tag || timestamp();
  const dockerCheck = spawnSync('docker', ['info'], { stdio: 'ignore', timeout: 5000 });
  if (dockerCheck.error || dockerCheck.status !== 0) {
    throw new Error('本机 Docker 未运行：本地构建模式需要 Docker 仅用于打包 dist 镜像并推送 ACR，请启动 Docker Desktop 后重试');
  }
  console.log('==> 本机执行 pnpm run build:ssr（使用本地网络与环境生成 dist，不在 Docker 内构建）');
  console.log(s.dim('   提示：首次/依赖更新后本地构建可能需要几分钟'));
  run('pnpm', ['run', 'build:ssr'], {
    cwd: ROOT,
    shell: process.platform === 'win32',
    errorHint: '本地构建失败：请检查本机 pnpm 依赖、Puppeteer/Chrome 是否可用，以及 https://maobucv.com 接口是否可访问',
  });
  inspectLocalDist();
  if (!opts.skipLogin) loginAcr(env, acr.registry);
  const dockerfile = path.join(DEPLOY_DIR, 'Dockerfile.dist');
  if (!fs.existsSync(dockerfile)) throw new Error(`未找到 ${dockerfile}`);
  const platform = (opts.platform && opts.platform !== true ? opts.platform : (env.BUILD_PLATFORM || 'linux/amd64')).trim() || 'linux/amd64';
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-web-dist-'));
  try {
    copyDirRecursive(path.join(ROOT, 'dist'), path.join(staging, 'dist'));
    fs.copyFileSync(dockerfile, path.join(staging, 'Dockerfile'));
    const image = `${acr.repo}:${tag}`;
    const latest = `${acr.repo}:latest`;
    console.log(`==> 使用本地 dist 打包运行镜像 ${image} ${s.dim(`(平台: ${platform})`)}`);
    run('docker', ['build', '--platform', platform, '--provenance=false', '--sbom=false', '-f', 'Dockerfile', '-t', image, '.'], {
      cwd: staging,
      env: { ...process.env, BUILDX_NO_DEFAULT_ATTESTATIONS: '1' },
      errorHint: '使用本地 dist 打包镜像失败：请检查本机 Docker 和 nginx:1.31.11 基础镜像是否可拉取',
    });
    run('docker', ['tag', image, latest], { cwd: ROOT });
    run('docker', ['push', image], { cwd: ROOT });
    run('docker', ['push', latest], { cwd: ROOT });
    console.log(`\n完成：本地构建产物镜像已推送: ${image}`);
    return { tag, image };
  } finally {
    try { fs.rmSync(staging, { recursive: true, force: true }); } catch (err) { /* ignore */ }
  }
}

function findSshKey() {
  const dir = path.join(os.homedir(), '.ssh');
  for (const name of ['id_ed25519', 'id_rsa']) {
    const priv = path.join(dir, name);
    if (fs.existsSync(`${priv}.pub`)) return { priv, pub: `${priv}.pub` };
  }
  return null;
}
function sshCapture(server, cmd, timeout = 30000) {
  const res = spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, cmd], { stdio: ['inherit', 'pipe', 'inherit'], encoding: 'utf8', timeout });
  if (res.error) throw new Error(`SSH 执行失败: ${res.error.message}`);
  if (res.status !== 0) throw new Error(`SSH 命令失败（退出码 ${res.status}）：请检查服务器地址、SSH 密钥/密码、网络和 docker 权限`);
  return String(res.stdout || '');
}
function sshCaptureQuiet(server, cmd) {
  try {
    return sshCapture(server, cmd, 15000);
  } catch (err) {
    return '';
  }
}

async function setupSshKeyInteractive(ask, presetServer) {
  let key = findSshKey();
  if (!key) {
    const sshDir = path.join(os.homedir(), '.ssh');
    fs.mkdirSync(sshDir, { recursive: true });
    const priv = path.join(sshDir, 'id_ed25519');
    console.log('==> 未检测到 SSH 密钥，正在生成 ~/.ssh/id_ed25519 ...');
    const gen = spawnSync('ssh-keygen', ['-t', 'ed25519', '-N', '', '-f', priv, '-C', 'resume-web-deploy'], { stdio: 'inherit' });
    if (gen.error || gen.status !== 0) throw new Error('生成 SSH 密钥失败：请确认已安装 OpenSSH 客户端');
    key = { priv, pub: `${priv}.pub` };
  } else {
    console.log(`使用已有 SSH 公钥: ${key.pub}`);
  }
  let server = normalizeServer(presetServer);
  if (!server) server = normalizeServer(await ask('服务器 SSH 地址（例如 root@1.2.3.4，只填 IP 默认 root@）: '));
  if (!server) throw new Error('未填写服务器地址');
  console.log(s.dim('  接下来会提示输入 1~2 次服务器密码用于安装公钥，之后部署不再需要服务器密码。'));
  run('scp', [key.pub, `${server}:/tmp/resume_web_key.pub`], { errorHint: '上传 SSH 公钥失败：请检查服务器地址、SSH 密码和网络' });
  run('ssh', [server, 'mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat /tmp/resume_web_key.pub >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys && rm -f /tmp/resume_web_key.pub && sort -u ~/.ssh/authorized_keys -o ~/.ssh/authorized_keys'], { errorHint: '安装 SSH 公钥失败：请检查服务器密码和 ~/.ssh 权限' });
  const test = spawnSync('ssh', ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', server, 'echo SSH_OK'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 20000 });
  if (test.status === 0 && /SSH_OK/.test(test.stdout || '')) {
    console.log(s.green('[OK]') + ' SSH 免密登录配置成功，之后部署不会提示输入服务器密码');
    return true;
  }
  console.log(s.yellow('[注意]') + ' 免密测试未通过，请检查服务器 ~/.ssh 权限和 sshd 配置');
  return false;
}
async function maybeSetupSshKey(ask, server) {
  if (findSshKey()) return;
  const ans = await ask('检测到尚未配置 SSH 密钥，接下来可能多次提示输入服务器密码。是否现在配置 SSH 免密登录？[Y/n]: ', 'y');
  if (isNoAnswer(ans)) return;
  await setupSshKeyInteractive(ask, server);
}
async function ensureAcrLoginInteractive(ask, askSecret, env) {
  const acr = resolveAcr(env);
  if (!isPlaceholder(env.ACR_USERNAME) && !isPlaceholder(env.ACR_PASSWORD)) {
    console.log(`==> 使用 web.env 中的 ACR 账号登录: ${acr.registry} (${env.ACR_USERNAME})`);
    run('docker', ['login', '--username', env.ACR_USERNAME, '--password-stdin', acr.registry], { input: `${env.ACR_PASSWORD}\n` });
    return;
  }
  const existingUser = isPlaceholder(env.ACR_USERNAME) ? '' : env.ACR_USERNAME;
  let username = (await ask(`ACR 用户名（阿里云账号全名）${existingUser ? ` [当前: ${existingUser}]` : ''}（留空表示已手动 docker login，跳过）: `)).trim();
  if (!username) username = existingUser;
  if (!username) { console.log('跳过自动登录，将使用本机已有的 Docker 登录凭证。'); return; }
  let password = !isPlaceholder(env.ACR_PASSWORD) && username === existingUser ? env.ACR_PASSWORD : '';
  if (!password) password = await askSecret('ACR 固定密码（输入不显示）: ');
  if (!password) throw new Error('未填写 ACR 密码');
  run('docker', ['login', '--username', username, '--password-stdin', acr.registry], { input: `${password}\n` });
  const save = !isNoAnswer(await ask('是否保存 ACR 账号密码到 deploy/web.env？（已加入 git 忽略）[Y/n]: ', 'y'));
  if (save) {
    updateEnvFile({ ACR_USERNAME: username, ACR_PASSWORD: password });
    console.log('已保存 ACR 账号密码到 deploy/web.env');
  }
}

function updateEnvFile(updates) {
  let text = fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, 'utf8') : fs.readFileSync(ENV_EXAMPLE, 'utf8');
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const esc = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const [key, rawValue] of Object.entries(updates)) {
    const value = String(rawValue).replace(/[\r\n]/g, '');
    const activeRe = new RegExp(`^\\s*${esc(key)}\\s*=`);
    const commentedRe = new RegExp(`^\\s*#\\s*${esc(key)}\\s*=`);
    let idx = lines.findIndex((line) => activeRe.test(line));
    if (idx < 0) idx = lines.findIndex((line) => commentedRe.test(line));
    if (idx >= 0) lines[idx] = `${key}=${value}`;
    else lines.push(`${key}=${value}`);
  }
  let output = lines.join('\n');
  if (!output.endsWith('\n')) output += '\n';
  fs.writeFileSync(ENV_FILE, output, 'utf8');
  try { fs.chmodSync(ENV_FILE, 0o600); } catch (err) { /* ignore */ }
}

function ensureEnv() {
  if (!fs.existsSync(ENV_FILE)) {
    if (!fs.existsSync(ENV_EXAMPLE)) throw new Error(`未找到模板: ${ENV_EXAMPLE}`);
    fs.copyFileSync(ENV_EXAMPLE, ENV_FILE);
    console.log(`已从模板创建 ${ENV_FILE}，请打开填写真实值后再执行部署。`);
    return false;
  }
  return true;
}
function checkConfig() {
  if (!ensureEnv()) return;
  const env = readEnv();
  const required = ['ACR_REGISTRY', 'ACR_NAMESPACE', 'ACR_REPOSITORY', 'DEPLOY_REMOTE_DIR', 'WEB_NGINX_CONF', 'WEB_SSL_DIR'];
  const missing = required.filter((key) => !env[key]);
  const placeholders = Object.entries(env).filter(([, value]) => /改成|你的/.test(value)).map(([key]) => key);
  console.log(`配置文件: ${ENV_FILE}`);
  if (missing.length) console.log(`缺少必填项: ${missing.join(', ')}`);
  if (placeholders.length) console.log(`仍为占位符的配置项: ${placeholders.join(', ')}`);
  if (isPlaceholder(env.ACR_USERNAME) || isPlaceholder(env.ACR_PASSWORD)) console.log('提示: ACR_USERNAME / ACR_PASSWORD 未填完整，交互式构建部署时会提示输入。');
  if (!missing.length && !placeholders.length) console.log('配置检查通过，未发现占位符。');
}
function configReady() {
  if (!fs.existsSync(ENV_FILE)) {
    if (fs.existsSync(ENV_EXAMPLE)) fs.copyFileSync(ENV_EXAMPLE, ENV_FILE);
    console.log('\n' + box('还没有配置文件', [
      `已根据模板创建 ${ENV_FILE}`,
      '请先填写 ACR 地址/命名空间/仓库名、ACR 账号密码、服务器地址等配置：',
      `  - 交互方式：运行 npm run deploy 选择菜单 ${s.green('7')} 逐项填写`,
      `  - 或手动编辑：${ENV_FILE}`,
      '填写完成后再重新执行部署。',
    ], { minWidth: 66, color: s.yellow }));
    return false;
  }
  try {
    const env = readEnv();
    const required = ['ACR_REGISTRY', 'ACR_NAMESPACE', 'ACR_REPOSITORY', 'DEPLOY_SERVER', 'DEPLOY_REMOTE_DIR', 'WEB_NGINX_CONF', 'WEB_SSL_DIR'];
    const missing = required.filter((key) => !env[key]);
    const bad = required.filter((key) => /改成|你的/.test(env[key] || ''));
    if (missing.length || bad.length) {
      console.log('\n' + box('配置还不完整，暂时不能部署', [
        ...(missing.length ? [`${s.dim('缺少必填项:')} ${missing.join(', ')}`] : []),
        ...(bad.length ? [`${s.dim('仍是占位符:')} ${bad.join(', ')}`] : []),
        '',
        `请先运行 npm run deploy 选择菜单 ${s.green('7')} 交互式填写，`,
        `或手动编辑 ${ENV_FILE} 后重试。`,
      ], { minWidth: 66, color: s.yellow }));
      return false;
    }
    return true;
  } catch (err) {
    console.log(s.yellow(err.message));
    return false;
  }
}
async function configureInteractive(ask, askSecret) {
  ensureEnv();
  const env = readEnv();
  const updates = {};
  const current = (key, def = '') => (Object.prototype.hasOwnProperty.call(updates, key) ? updates[key] : (!isPlaceholder(env[key]) ? env[key] : def));
  const askField = async (key, label, options = {}) => {
    const secret = Boolean(options.secret);
    const required = Boolean(options.required);
    const cur = current(key, options.defaultValue);
    const has = !isPlaceholder(cur);
    while (true) {
      const hint = has ? (secret ? '已设置，留空保持不变' : `当前: ${cur}`) : '未设置';
      const prompt = `  ${label} (${key}) [${hint}]: `;
      let value = secret ? await askSecret(prompt) : (await ask(prompt)).trim();
      if (!value) value = has ? cur : '';
      if (!required || !isPlaceholder(value)) { updates[key] = value; return; }
      console.log('    ! 该项必填且不能是占位符，请重新输入');
    }
  };
  console.log('\n--- 1/3 镜像仓库 ACR ---');
  await askField('ACR_REGISTRY', 'ACR 访问地址', { required: true });
  await askField('ACR_NAMESPACE', 'ACR 命名空间', { required: true });
  await askField('ACR_REPOSITORY', '前端镜像仓库名（例如 maobu-front）', { required: true });
  await askField('IMAGE_TAG', '默认镜像 tag', { defaultValue: 'latest' });
  await askField('BUILD_PLATFORM', '构建平台', { defaultValue: 'linux/amd64' });
  await askField('WEB_BUILD_MODE', '构建模式（ssr 或 spa）', { defaultValue: 'ssr' });
  if (isYesAnswer(await ask('是否配置 ACR 登录账号密码（用于自动 docker login）？[y/N]: ', 'n'))) {
    await askField('ACR_USERNAME', 'ACR 用户名（阿里云账号全名）', { required: true });
    await askField('ACR_PASSWORD', 'ACR 固定密码', { secret: true, required: true });
  }
  console.log('\n--- 2/3 服务器和部署目录 ---');
  await askField('DEPLOY_SERVER', '服务器 SSH 地址（只填 IP 默认 root@）', { required: true });
  await askField('DEPLOY_REMOTE_DIR', '远程部署目录', { defaultValue: DEFAULT_REMOTE_DIR });
  console.log('\n--- 3/3 前端容器挂载的服务器文件 ---');
  await askField('WEB_APP_ROOT', '服务器前端项目根目录', { defaultValue: '/www/wwwroot/resume-design' });
  await askField('WEB_NGINX_CONF', 'Nginx 配置文件绝对路径', { required: true });
  await askField('WEB_SSL_DIR', '主站证书目录', { required: true });
  await askField('WEB_NAV_SSL_DIR', 'nav 子站证书目录');
  await askField('WEB_TOOLS_CERT_DIR', 'tools 子站证书目录');
  await askField('WEB_TOOLS_DIST_DIR', 'tools 静态文件目录');
  await askField('WEB_HTTP_PORT', '宿主机 HTTP 端口', { defaultValue: '80' });
  await askField('WEB_HTTPS_PORT', '宿主机 HTTPS 端口', { defaultValue: '443' });
  await askField('WEB_HEALTH_HOST', '健康检查 Host 头', { defaultValue: 'maobucv.com' });
  await askField('WEB_HEALTH_URL', '健康检查地址', { defaultValue: 'http://127.0.0.1/' });
  updateEnvFile(updates);
  console.log(`\n已保存配置到 ${ENV_FILE}`);
}

function checkRemoteState(server, paths) {
  const files = [paths.nginxConf, `${paths.remoteDir}/docker-compose.yml`, `${paths.remoteDir}/deploy.sh`, `${paths.remoteDir}/web.env`];
  const dirs = [paths.sslDir, paths.navSslDir, paths.toolsCertDir, paths.toolsDistDir, paths.onenavSslDir];
  const checks = [...files.map((f) => `file:${f}`), ...dirs.map((d) => `dir:${d}`)];
  const lines = [
    `if [ -d ${shellQuote(paths.remoteDir)} ]; then echo DIR=exists; else echo DIR=missing; fi`,
    ...checks.map((item) => {
      const [type, p] = item.split(/:(.+)/);
      return `if [ ${type === 'dir' ? '-d' : '-f'} ${shellQuote(p)} ]; then echo "PATH:${item}=exists"; else echo "PATH:${item}=missing"; fi`;
    }),
    'if command -v docker >/dev/null 2>&1; then echo DOCKER_BIN=ok; else echo DOCKER_BIN=missing; fi',
    'if docker info >/dev/null 2>&1; then echo DOCKER_DAEMON=ok; else echo DOCKER_DAEMON=no; fi',
    'if docker compose version >/dev/null 2>&1; then echo COMPOSE=ok; elif command -v docker-compose >/dev/null 2>&1; then echo COMPOSE=v1; else echo COMPOSE=missing; fi',
    'C=$(docker ps -a --format \'{{.Names}}|{{.Label "com.docker.compose.project"}}\' 2>/dev/null | tr \'\\n\' \',\' || true); echo "CONTAINERS=$C"',
    // 同时检查旧 resume-web 挂载的宿主机源路径是否真实存在（避免容器存在但宿主机文件已被删/目录类型错误时误判为可用）
    'docker inspect resume-web --format \'{{range .Mounts}}{{.Source}}#{{.Destination}}{{println}}{{end}}\' 2>/dev/null | while IFS=\'#\' read -r src dst; do [ -z "$src" ] && continue; if [ -e "$src" ]; then echo "MOUNT:${dst}=ok:${src}"; else echo "MOUNT:${dst}=missing:${src}"; fi; done',
  ];
  console.log(s.dim(`  正在通过 SSH 连接 ${server} 检查服务器状态...（如提示输入密码，请输入服务器 SSH 密码，输入不显示）`));
  const res = spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, lines.join('; ')], { stdio: ['inherit', 'pipe', 'inherit'], encoding: 'utf8' });
  if (res.error) throw new Error(`无法执行 ssh 检查服务器: ${res.error.message}`);
  if (res.status !== 0) throw new Error(`检查服务器失败（ssh 退出码 ${res.status}）：无法 SSH 登录 ${server}`);
  const state = { dir: false, paths: {}, dockerBin: 'missing', dockerDaemon: 'no', compose: 'missing', containers: [], containerProjects: {}, mounts: {}, missingMounts: {} };
  for (const raw of String(res.stdout || '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line === 'DIR=exists') state.dir = true;
    else if (line.startsWith('PATH:')) {
      const m = line.match(/^PATH:(.+?)=(exists|missing)$/);
      if (m) state.paths[m[1]] = m[2] === 'exists';
    } else if (line.startsWith('DOCKER_BIN=')) state.dockerBin = line.slice('DOCKER_BIN='.length);
    else if (line.startsWith('DOCKER_DAEMON=')) state.dockerDaemon = line.slice('DOCKER_DAEMON='.length);
    else if (line.startsWith('COMPOSE=')) state.compose = line.slice('COMPOSE='.length);
    else if (line.startsWith('CONTAINERS=')) {
      for (const entry of line.slice('CONTAINERS='.length).split(',').map((x) => x.trim()).filter(Boolean)) {
        const parts = entry.split('|');
        const name = (parts[0] || '').trim();
        if (name) { state.containers.push(name); state.containerProjects[name] = (parts[1] || '').trim(); }
      }
    } else if (line.startsWith('MOUNT:')) {
      const m = line.match(/^MOUNT:(.+?)=(ok|missing):(.*)$/);
      if (m && m[2] === 'ok') state.mounts[m[1]] = m[3];
      else if (m && m[2] === 'missing') state.missingMounts[m[1]] = m[3];
    }
  }
  // 如果服务器上已有 resume-web 容器，复用它的挂载路径（nginx 配置/证书/tools 等），用户无需在 web.env 提前配置
  const effective = { ...paths };
  const mapping = {
    '/etc/nginx/nginx.conf': 'nginxConf',
    '/etc/nginx/ssl': 'sslDir',
    '/etc/nginx/nav/ssl': 'navSslDir',
    '/etc/nginx/tools/ssl': 'toolsCertDir',
    '/usr/share/nginx/html/tools': 'toolsDistDir',
    '/etc/nginx/onenav/ssl': 'onenavSslDir',
  };
  for (const [dest, key] of Object.entries(mapping)) {
    if (state.mounts[dest]) effective[key] = state.mounts[dest];
  }
  state.effectivePaths = effective;
  return state;
}

function printRemotePreflight(server, paths, state) {
  const eff = state.effectivePaths || paths;
  const reused = Object.values(state.mounts || {}).length > 0;
  const tag = (ok, text, mounted) => `    ${ok ? s.green('[OK]  ') : s.red('[缺失]')} ${text}${mounted ? s.green('（复用现有 resume-web 容器挂载）') : ''}`;
  const rows = [
    `${s.dim('服务器')}    ${s.bold(server)}`,
    `${s.dim('部署目录')}  ${paths.remoteDir} ${state.dir ? s.green('(已存在)') : s.yellow('(不存在，将创建)')}`,
    '',
    `${s.bold('部署文件（本地会同步上传）')}`,
    ...['docker-compose.yml', 'deploy.sh', 'web.env'].map((f) => {
      const ok = Boolean(state.paths[`file:${paths.remoteDir}/${f}`]);
      return `    ${ok ? s.green('[OK]  ') : s.yellow('[缺失]')} ${paths.remoteDir}/${f}`;
    }),
    '',
    `${s.bold('Nginx 配置 / 证书（只挂载读取，不会被覆盖）')}`,
    ...(reused ? [s.green('    已检测到现有 resume-web 容器，自动复用它的 Nginx 配置和证书挂载路径：')] : []),
    tag(Boolean(state.mounts['/etc/nginx/nginx.conf']) || state.paths[`file:${eff.nginxConf}`], `Nginx 配置: ${eff.nginxConf}`, Boolean(state.mounts['/etc/nginx/nginx.conf'])),
    tag(Boolean(state.mounts['/etc/nginx/ssl']) || state.paths[`dir:${eff.sslDir}`], `主证书目录: ${eff.sslDir}`, Boolean(state.mounts['/etc/nginx/ssl'])),
    `    ${state.mounts['/etc/nginx/nav/ssl'] || state.paths[`dir:${eff.navSslDir}`] ? s.green('[OK]  ') : s.yellow('[缺失]')} nav 证书目录: ${eff.navSslDir}${state.mounts['/etc/nginx/nav/ssl'] ? s.green('（复用挂载）') : ''}`,
    `    ${state.mounts['/etc/nginx/tools/ssl'] || state.paths[`dir:${eff.toolsCertDir}`] ? s.green('[OK]  ') : s.yellow('[缺失]')} tools 证书目录: ${eff.toolsCertDir}${state.mounts['/etc/nginx/tools/ssl'] ? s.green('（复用挂载）') : ''}`,
    `    ${state.mounts['/usr/share/nginx/html/tools'] || state.paths[`dir:${eff.toolsDistDir}`] ? s.green('[OK]  ') : s.yellow('[缺失]')} tools 静态目录: ${eff.toolsDistDir}${state.mounts['/usr/share/nginx/html/tools'] ? s.green('（复用挂载）') : ''}`,
    `    ${state.mounts['/etc/nginx/onenav/ssl'] || state.paths[`dir:${eff.onenavSslDir}`] ? s.green('[OK]  ') : s.yellow('[缺失]')} onenav (joblife) 证书目录: ${eff.onenavSslDir}${state.mounts['/etc/nginx/onenav/ssl'] ? s.green('（复用挂载）') : ''}`,
    '',
    `${s.dim('Docker')}    ${state.dockerBin === 'ok' ? (state.dockerDaemon === 'ok' ? s.green('[OK] 可用') : s.yellow('[注意] daemon 不可用')) : s.yellow('[注意] 未找到 docker')}`,
    `${s.dim('Compose')}   ${state.compose === 'ok' ? s.green('[OK] 可用') : state.compose === 'v1' ? s.yellow('[注意] 旧版 docker-compose') : s.red('[缺失]')}`,
  ];
  const conflicts = [];
  if (state.containers.includes('resume-web') && state.containerProjects['resume-web'] !== path.posix.basename(paths.remoteDir)) conflicts.push('resume-web');
  if (conflicts.length) rows.push(s.yellow(`检测到旧容器 ${conflicts.join(', ')}（不是当前部署目录 compose 创建的）；部署前会询问是否自动停止并重命名（不会删除 nginx 配置/证书）`));
  if (Object.keys(state.missingMounts || {}).length) {
    rows.push(s.yellow(`注意: 旧 resume-web 容器挂载的宿主机路径已不存在或类型不对：${Object.values(state.missingMounts).join(', ')}；不会复用这些路径，需要先恢复服务器文件（可从 deploy/server-assets 重新上传）`));
  }
  if (state.containers.includes('twonav')) rows.push(s.dim('提示: 检测到 twonav 容器，本部署不会启动/删除/修改它'));
  console.log('\n' + box(`前端服务器检查 · ${server}`, rows, { minWidth: 76, color: s.blue }));
  const missingExternal = [];
  if (!state.mounts['/etc/nginx/nginx.conf'] && !state.paths[`file:${eff.nginxConf}`]) missingExternal.push(eff.nginxConf);
  if (!state.mounts['/etc/nginx/ssl'] && !state.paths[`dir:${eff.sslDir}`]) missingExternal.push(eff.sslDir);
  if (/nav/i.test(path.posix.basename(eff.nginxConf))) {
    for (const [key, dest, type] of [['navSslDir', '/etc/nginx/nav/ssl', 'dir'], ['toolsCertDir', '/etc/nginx/tools/ssl', 'dir'], ['toolsDistDir', '/usr/share/nginx/html/tools', 'dir'], ['onenavSslDir', '/etc/nginx/onenav/ssl', 'dir']]) {
      if (!state.mounts[dest] && !state.paths[`${type}:${eff[key]}`]) missingExternal.push(eff[key]);
    }
  }
  return { conflicts, missingExternal };
}

function syncDetectedPaths(effectivePaths) {
  const env = readEnv();
  const current = getWebPaths(env);
  const updates = {};
  for (const [key, envKey] of [['nginxConf', 'WEB_NGINX_CONF'], ['sslDir', 'WEB_SSL_DIR'], ['navSslDir', 'WEB_NAV_SSL_DIR'], ['toolsCertDir', 'WEB_TOOLS_CERT_DIR'], ['toolsDistDir', 'WEB_TOOLS_DIST_DIR'], ['onenavSslDir', 'WEB_ONENAV_SSL_DIR']]) {
    if (effectivePaths[key] && effectivePaths[key] !== current[key]) updates[envKey] = effectivePaths[key];
  }
  if (Object.keys(updates).length) {
    updateEnvFile(updates);
    console.log(s.green('[OK]') + ' 已根据现有 resume-web 容器的挂载自动更新 deploy/web.env 中的路径配置（用户无需手动配置）');
  }
}

function pathEnvPrefix(env) {
  const p = getWebPaths(env);
  return [
    ['WEB_NGINX_CONF', p.nginxConf], ['WEB_SSL_DIR', p.sslDir], ['WEB_NAV_SSL_DIR', p.navSslDir],
    ['WEB_TOOLS_CERT_DIR', p.toolsCertDir], ['WEB_TOOLS_DIST_DIR', p.toolsDistDir], ['WEB_ONENAV_SSL_DIR', p.onenavSslDir],
    ['WEB_HTTP_PORT', env.WEB_HTTP_PORT || '80'], ['WEB_HTTPS_PORT', env.WEB_HTTPS_PORT || '443'],
  ].map(([k, v]) => `${k}=${shellQuote(v)}`).join(' ');
}

function renameRemoteContainers(server, names) {
  if (!names || !names.length) return;
  const suffix = `${timestamp()}-${process.pid}`;
  const commands = names.map((name) => {
    const oldName = `${name}-old-${suffix}`;
    return `if docker ps -a --format '{{.Names}}' | grep -qx ${shellQuote(name)}; then docker stop ${shellQuote(name)} >/dev/null 2>&1 || true; docker rename ${shellQuote(name)} ${shellQuote(oldName)} && echo "RENAMED:${name} -> ${oldName}"; fi`;
  }).join('; ');
  console.log(`==> 正在停止并重命名旧容器：${names.join(', ')} -> 后缀 -old-${suffix}`);
  run('ssh', [server, commands], { quiet: true, errorHint: '自动停止/重命名旧容器失败：请检查 SSH 和 docker 权限，或手动执行 docker stop/rename' });
  console.log(s.green('[OK]') + ' 旧容器已重命名保留（可用于回滚）');
}

function uploadDeployFiles(server, remoteDir, extraFiles = []) {
  console.log(`==> 上传前端部署文件到 ${server}:${remoteDir}`);
  console.log(s.dim('   提示：如提示输入密码，请输入服务器 SSH 密码（输入不显示）。配置 SSH 密钥可免密码'));
  run('ssh', [server, `mkdir -p ${shellQuote(remoteDir)}`], { errorHint: '创建远程部署目录失败：请检查 SSH 连接和目录写权限' });
  const names = ['docker-compose.yml', 'deploy.sh', 'deploy-remote-build.sh', 'web.env'];
  const paths = names.map((f) => path.join(DEPLOY_DIR, f)).filter((p) => fs.existsSync(p));
  for (const extra of extraFiles) if (fs.existsSync(extra)) paths.push(extra);
  if (paths.length) run('scp', [...paths, `${server}:${remoteDir}/`], { errorHint: '上传前端部署文件失败：请检查 SSH 登录权限和远程目录权限' });
  console.log(s.green('[OK]') + ' 部署文件已上传');
}

function uploadServerAssets(server, targetRoot, assetsDir) {
  const tarPath = path.join(os.tmpdir(), `resume-web-assets-${Date.now()}-${process.pid}.tar.gz`);
  console.log('==> 打包本地服务器初始化文件（nginx 配置、证书、tools、nav、onenav）');
  const tarRes = spawnSync('tar', ['-czf', tarPath, '-C', assetsDir, '.'], { stdio: 'inherit' });
  if (tarRes.error) throw new Error(`打包服务器初始化文件失败: ${tarRes.error.message}`);
  if (tarRes.status !== 0) throw new Error(`打包服务器初始化文件失败（退出码 ${tarRes.status}）`);
  const remoteTar = `/tmp/resume-web-assets-${Date.now()}-${process.pid}.tar.gz`;
  try {
    console.log(`==> 上传初始化文件到 ${server}:${targetRoot}`);
    console.log(s.dim('   提示：如提示输入密码，请输入服务器 SSH 密码（输入不显示）'));
    run('ssh', [server, `mkdir -p ${shellQuote(targetRoot)}`], { errorHint: '创建服务器前端根目录失败：请检查 SSH 登录和目录写权限' });
    run('scp', [tarPath, `${server}:${remoteTar}`], { errorHint: '上传初始化文件包失败：请检查 SSH 登录权限和磁盘空间' });
    // 如果服务器上同名路径被上次失败误创建成了目录（Docker 挂载缺失文件时会创建目录），先删除它再解压
    const topFiles = fs.readdirSync(assetsDir, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name);
    const cleanupDirs = topFiles.map((name) => `if [ -d ${shellQuote(`${targetRoot}/${name}`)} ]; then rm -rf ${shellQuote(`${targetRoot}/${name}`)}; fi`).join('; ');
    const extractCmd = `mkdir -p ${shellQuote(targetRoot)}; ${cleanupDirs}; tar -xzf ${shellQuote(remoteTar)} -C ${shellQuote(targetRoot)} && rm -f ${shellQuote(remoteTar)}`;
    run('ssh', [server, extractCmd], { errorHint: '解压服务器初始化文件失败：请检查服务器上的 tar 命令和目录写权限' });
  } finally {
    try { fs.rmSync(tarPath, { force: true }); } catch (err) { /* ignore */ }
  }
  console.log(s.green('[OK]') + ` 服务器初始化文件已上传到 ${targetRoot}`);
}

function ensureRemoteWordSsrRoute(server, nginxConf) {
  if (!nginxConf) return false;
  const sshOpts = { encoding: 'utf8', timeout: 30000, maxBuffer: 20 * 1024 * 1024 };
  const read = spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, `cat ${shellQuote(nginxConf)}`], sshOpts);
  if (read.error || read.status !== 0) {
    console.log(s.yellow(`[Nginx] 无法读取远程配置 ${nginxConf}，跳过 Word 直出路由检查`));
    return false;
  }
  const content = String(read.stdout || '');
  if (content.includes('^/wordPreview/')) {
    console.log(s.dim(`[Nginx] Word 直出路由已存在：${nginxConf}`));
    return false;
  }
  const anchor = /([ \t]*)if\s*\(\$uri\s*~\*\s*\^\/articles\(\/\|\$\)\)\s*\{\s*set \$prerender 1;\s*\}/.exec(content);
  if (!anchor) {
    console.log(s.yellow(`[Nginx] 未在 ${nginxConf} 中找到可插入 Word 直出路由的位置，请手动更新 Nginx 配置`));
    return false;
  }
  const indent = anchor[1] || '            ';
  const addition = `\n${indent}if ($uri ~* ^/word(/|$)) {\n${indent}    set $prerender 1;\n${indent}}\n${indent}if ($uri ~* ^/wordPreview/) {\n${indent}    set $prerender 1;\n${indent}}`;
  const patched = content.slice(0, anchor.index + anchor[0].length) + addition + content.slice(anchor.index + anchor[0].length);
  const backup = `${nginxConf}.bak.${timestamp()}`;
  const backupRes = spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, `cp ${shellQuote(nginxConf)} ${shellQuote(backup)}`], sshOpts);
  if (backupRes.error || backupRes.status !== 0) {
    throw new Error('备份远程 Nginx 配置失败，取消自动修改');
  }
  try {
    const writeRes = spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, `cat > ${shellQuote(nginxConf)}`], { input: patched, encoding: 'utf8', timeout: 30000 });
    if (writeRes.error || writeRes.status !== 0) throw new Error('写入远程 Nginx 配置失败');
    const test = spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, "if docker ps --format '{{.Names}}' | grep -qx resume-web; then docker exec resume-web nginx -t; fi"], sshOpts);
    if (test.error || test.status !== 0) throw new Error(String(test.stderr || test.stdout || 'nginx -t 校验失败').trim());
    const reload = spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, "if docker ps --format '{{.Names}}' | grep -qx resume-web; then docker exec resume-web nginx -s reload; fi"], sshOpts);
    if (reload.error || reload.status !== 0) throw new Error(String(reload.stderr || reload.stdout || 'nginx reload 失败').trim());
    console.log(s.green(`[Nginx] 已自动补充 Word 直出路由并重载：${nginxConf}`));
    return true;
  } catch (error) {
    spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, `cp ${shellQuote(backup)} ${shellQuote(nginxConf)}`], sshOpts);
    throw error;
  }
}

function ensureRemoteDynamicTemplateRoute(server, nginxConf) {
  if (!nginxConf) return false;
  const sshOpts = { encoding: 'utf8', timeout: 30000, maxBuffer: 20 * 1024 * 1024 };
  const read = spawnSync('ssh', ['-o', 'ConnectTimeout=15', server, `cat ${shellQuote(nginxConf)}`], sshOpts);
  if (read.error || read.status !== 0) {
    console.log(s.yellow(`[Nginx] 无法读取远程配置 ${nginxConf}，跳过动态模板路由检查`));
    return false;
  }
  const content = String(read.stdout || '');
  if (content.includes('/huajian/render/template/')) {
    console.log(s.dim(`[Nginx] 动态模板路由已存在：${nginxConf}`));
    return false;
  }
  const anchor =
    content.match(/\n([ \t]*)location\s*=\s*\/template\/\s*\{/) ||
    content.match(/\n([ \t]*)location\s*\/\s*\{/);
  if (!anchor) {
    console.log(s.yellow(`[Nginx] 未在 ${nginxConf} 中找到可插入动态模板路由的位置，请手动更新 Nginx 配置`));
    return false;
  }
  const indent = anchor[1] || '        ';
  const proxyMatches = Array.from(content.matchAll(/proxy_pass\s+(http:\/\/[^;\s]+);/g)).map((m) => m[1]);
  const backend =
    proxyMatches.find((url) => /:3399(?:\/|$)/.test(url)) ||
    proxyMatches[0] ||
    'http://119.91.202.144:3399';
  const block = [
    `${indent}# 网页端新发布模板的动态 SEO 直出页：/template/<24位模板ID>.html`,
    `${indent}location ~ "^/template/([a-f0-9]{24})\\.html$" {`,
    `${indent}    rewrite "^/template/([a-f0-9]{24})\\.html$" /huajian/render/template/$1 break;`,
    `${indent}    proxy_set_header Host $host;`,
    `${indent}    proxy_set_header X-Real-IP $remote_addr;`,
    `${indent}    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`,
    `${indent}    proxy_set_header X-Forwarded-Proto $scheme;`,
    `${indent}    proxy_connect_timeout 60s;`,
    `${indent}    proxy_read_timeout 60s;`,
    `${indent}    proxy_send_timeout 60s;`,
    `${indent}    proxy_pass ${backend};`,
    `${indent}    add_header Cache-Control "public, max-age=300";`,
    `${indent}    add_header X-Robots-Tag "index, follow";`,
    `${indent}}`,
  ].join('\n');
  const patched = content.slice(0, anchor.index) + '\n' + block + content.slice(anchor.index);
  const backup = `${nginxConf}.bak.${timestamp()}`;
  const writeRemote = (text) => {
    const res = spawnSync(
      'ssh',
      ['-o', 'ConnectTimeout=15', server, `cat > ${shellQuote(nginxConf)}`],
      { input: text, encoding: 'utf8', timeout: 30000 }
    );
    if (res.error) throw new Error(res.error.message);
    if (res.status !== 0) throw new Error(`写入远程 Nginx 配置失败（退出码 ${res.status}）`);
  };
  const backupRes = spawnSync(
    'ssh',
    ['-o', 'ConnectTimeout=15', server, `cp ${shellQuote(nginxConf)} ${shellQuote(backup)}`],
    sshOpts
  );
  if (backupRes.error || backupRes.status !== 0) {
    throw new Error('备份远程 Nginx 配置失败，已取消自动修改');
  }
  try {
    writeRemote(patched);
    const test = spawnSync(
      'ssh',
      [
        '-o',
        'ConnectTimeout=15',
        server,
        "if docker ps --format '{{.Names}}' | grep -qx resume-web; then docker exec resume-web nginx -t; fi",
      ],
      sshOpts
    );
    if (test.error || test.status !== 0) {
      throw new Error(String(test.stderr || test.stdout || 'nginx -t 校验失败').trim());
    }
    const reload = spawnSync(
      'ssh',
      [
        '-o',
        'ConnectTimeout=15',
        server,
        "if docker ps --format '{{.Names}}' | grep -qx resume-web; then docker exec resume-web nginx -s reload; fi",
      ],
      sshOpts
    );
    if (reload.error || reload.status !== 0) {
      console.log(s.yellow('[Nginx] 配置已更新，但即时重载失败；重启前端容器后配置会生效'));
    }
  } catch (err) {
    try {
      writeRemote(content);
    } catch (_) {
      // ignore restore error
    }
    throw new Error(`自动更新 Nginx 动态模板路由失败，已恢复原配置：${err.message}`);
  }
  console.log(s.green('[OK]') + ` 已自动更新远程 Nginx 动态模板路由（备份: ${backup}）`);
  return true;
}

function buildRemotePlan(paths) {
  return ['docker-compose.yml', 'deploy.sh', 'web.env'];
}

async function confirmRemote(ask, server, paths) {
  let state = checkRemoteState(server, paths);
  let report = printRemotePreflight(server, paths, state);
  syncDetectedPaths(state.effectivePaths);
  let { conflicts, missingExternal } = report;
  const assetsDir = path.join(DEPLOY_DIR, 'server-assets');
  if (missingExternal.length && fs.existsSync(assetsDir)) {
    console.log(s.yellow(`\n服务器缺少 Nginx 配置/证书等初始化文件：${missingExternal.join(', ')}`));
    const ans = await ask(`检测到本地 deploy/server-assets/，是否上传其中的 Nginx 配置/证书/tools/nav/onenav 文件到服务器 ${paths.appRoot}？（已存在同名文件会被覆盖）[Y/n]: `, 'y');
    if (isYesAnswer(ans)) {
      uploadServerAssets(server, paths.appRoot, assetsDir);
      state = checkRemoteState(server, paths);
      report = printRemotePreflight(server, paths, state);
      syncDetectedPaths(state.effectivePaths);
      conflicts = report.conflicts;
      missingExternal = report.missingExternal;
    }
  }
  if (missingExternal.length) {
    const ans = await ask(`服务器缺少必要的外部文件/目录：${missingExternal.join(', ')}。这些不会被部署文件上传覆盖，请检查路径或准备 deploy/server-assets/；仍要继续吗？[y/N]: `, 'n');
    if (!isYesAnswer(ans)) { console.log('已取消部署，请准备服务器 Nginx 配置/证书或本地 deploy/server-assets/ 后重试。'); return { proceed: false }; }
  }
  const missingDeploy = buildRemotePlan(paths).filter((f) => !state.paths[`file:${paths.remoteDir}/${f}`]);
  let skipUpload = false;
  if (missingDeploy.length) {
    console.log(`服务器部署目录缺少：${missingDeploy.join(', ')}`);
    const ans = await ask('是否上传本地部署文件（docker-compose.yml、deploy.sh、web.env）并覆盖同名文件？[Y/n]: ', 'y');
    if (isNoAnswer(ans)) { console.log('已取消部署。'); return { proceed: false }; }
  } else {
    const ans = await ask('服务器上已有部署文件，是否用本地文件覆盖上传？（会覆盖 docker-compose.yml、deploy.sh、web.env）[y/N]: ', 'n');
    if (isYesAnswer(ans)) skipUpload = false;
    else {
      const useExisting = await ask('不上传，直接使用服务器上现有文件继续部署？[Y/n]: ', 'y');
      if (isNoAnswer(useExisting)) { console.log('已取消部署。'); return { proceed: false }; }
      skipUpload = true;
    }
  }
  let renameConflicts = [];
  if (conflicts.length) {
    console.log(s.yellow(`\n检测到服务器上存在旧前端容器：${conflicts.join(', ')}`));
    const ans = await ask('是否自动停止旧容器并重命名为 "<名称>-old-<时间>" 后创建新容器？（不会删除 nginx 配置/证书，旧容器可回滚）[Y/n]: ', 'y');
    if (isNoAnswer(ans)) { console.log('已取消部署。'); return { proceed: false }; }
    renameConflicts = conflicts;
  }
  return { proceed: true, skipUpload, renameConflicts };
}

async function remoteDeploy(opts = {}) {
  let env = readEnv();
  resolveAcr(env);
  const server = normalizeServer(opts.server);
  if (!server) throw new Error('缺少 --server，例如 --server root@1.2.3.4');
  let paths = getWebPaths(env);
  const remoteDir = opts.dir || paths.remoteDir;
  let pendingRenames = Array.isArray(opts._renameConflicts) ? opts._renameConflicts.slice() : [];
  if (!opts['skip-upload'] && !opts._prechecked) {
    console.log('\n--- 非交互模式：先检查前端服务器状态 ---');
    try {
      let state = checkRemoteState(server, { ...paths, remoteDir });
      let report = printRemotePreflight(server, { ...paths, remoteDir }, state);
      const assetsDir = path.join(DEPLOY_DIR, 'server-assets');
      if (report.missingExternal.length && fs.existsSync(assetsDir)) {
        console.log(`提示: 服务器缺少初始化文件，非交互模式自动上传 deploy/server-assets/ 到 ${paths.appRoot}`);
        uploadServerAssets(server, paths.appRoot, assetsDir);
        state = checkRemoteState(server, { ...paths, remoteDir });
        report = printRemotePreflight(server, { ...paths, remoteDir }, state);
      }
      syncDetectedPaths(state.effectivePaths);
      env = readEnv();
      paths = getWebPaths(env);
      if (report.conflicts.length) { console.log(`提示: 非交互模式将自动重命名冲突旧容器: ${report.conflicts.join(', ')}`); pendingRenames = report.conflicts; }
    } catch (err) {
      console.log(`[注意] 服务器检查失败: ${err.message}（继续尝试上传并部署）`);
    }
  }
  try {
    ensureRemoteDynamicTemplateRoute(server, paths.nginxConf);
  } catch (error) {
    console.log(s.yellow(`[Nginx] ${error.message}`));
  }
  try {
    ensureRemoteWordSsrRoute(server, paths.nginxConf);
  } catch (error) {
    console.log(s.yellow(`[Nginx] ${error.message}`));
  }
  let tag = opts.tag && opts.tag !== true ? opts.tag : undefined;
  if (!opts['skip-build']) {
    const result = buildPush({ tag, skipLogin: Boolean(opts._skipLogin) });
    tag = result.tag;
  } else if (!tag) {
    tag = env.IMAGE_TAG || 'latest';
  }
  if (pendingRenames.length) { renameRemoteContainers(server, pendingRenames); pendingRenames = []; }
  if (!opts['skip-upload']) uploadDeployFiles(server, remoteDir);
  const noPullArg = opts.noPull ? '--no-pull ' : '';
  const prefix = pathEnvPrefix(env);
  const remoteCmd = `cd ${shellQuote(remoteDir)} && chmod +x deploy.sh deploy-remote-build.sh && ${prefix} ./deploy.sh ${noPullArg}${shellQuote(tag)}`;
  console.log(`==> 远程部署前端镜像: ${tag}`);
  run('ssh', [server, remoteCmd], { errorHint: '前端远程部署失败：请查看上方服务器输出。常见原因：ACR 拉取失败、resume-web 容器名冲突、80/443 端口占用、nginx 配置/证书缺失' });
  console.log(`\n前端部署完成: ${tag}`);
}

function createSourceArchive() {
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-web-src-'));
  const files = ['package.json', 'pnpm-lock.yaml', '.npmrc', 'tsconfig.json', 'tsconfig.node.json', 'vite.config.ts', 'index.html', 'handleTemplateJson.js', 'generate-prerender-data.ts', '.env.development', '.env.production', '.env.spa', '.env.ssr'];
  for (const file of files) {
    const src = path.join(ROOT, file);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(staging, file));
  }
  for (const dir of ['src', 'public', 'build', 'tools', 'types', 'ssr-data']) {
    const src = path.join(ROOT, dir);
    if (!fs.existsSync(src)) throw new Error(`缺少构建所需目录: ${src}`);
    copyDirRecursive(src, path.join(staging, dir));
  }
  fs.mkdirSync(path.join(staging, 'deploy'), { recursive: true });
  fs.copyFileSync(path.join(DEPLOY_DIR, 'Dockerfile'), path.join(staging, 'deploy', 'Dockerfile'));
  const tarPath = path.join(os.tmpdir(), `resume-web-build-${Date.now()}-${process.pid}.tar.gz`);
  console.log('==> 打包前端源码（用于服务器上构建镜像）');
  const tarResult = spawnSync('tar', ['-czf', tarPath, '-C', staging, '.'], { stdio: 'inherit' });
  fs.rmSync(staging, { recursive: true, force: true });
  if (tarResult.error) throw new Error(`无法执行 tar 打包源码: ${tarResult.error.message}`);
  if (tarResult.status !== 0) throw new Error(`tar 打包源码失败（退出码 ${tarResult.status}）`);
  console.log(`    源码包大小: ${(fs.statSync(tarPath).size / 1024 / 1024).toFixed(1)} MB`);
  return { tarPath, cleanup: () => { try { fs.rmSync(tarPath, { force: true }); } catch (err) { /* ignore */ } } };
}

async function remoteBuildAndDeploy(opts = {}) {
  const env = readEnv();
  resolveAcr(env);
  const server = normalizeServer(opts.server);
  if (!server) throw new Error('缺少服务器地址');
  const paths = getWebPaths(env);
  const remoteDir = opts.remoteDir || paths.remoteDir;
  try {
    ensureRemoteDynamicTemplateRoute(server, paths.nginxConf);
  } catch (error) {
    console.log(s.yellow(`[Nginx] ${error.message}`));
  }
  try {
    ensureRemoteWordSsrRoute(server, paths.nginxConf);
  } catch (error) {
    console.log(s.yellow(`[Nginx] ${error.message}`));
  }
  const tag = opts.tag || timestamp();
  const archive = createSourceArchive();
  const remoteTar = `${remoteDir}/${path.basename(archive.tarPath)}`;
  try {
    if (Array.isArray(opts.renameConflicts) && opts.renameConflicts.length) renameRemoteContainers(server, opts.renameConflicts);
    if (!opts.skipUpload) uploadDeployFiles(server, remoteDir, [archive.tarPath]);
    else {
      console.log(`==> 上传源码包到 ${server}:${remoteTar}`);
      run('scp', [archive.tarPath, `${server}:${remoteTar}`], { errorHint: '上传前端源码包失败：请检查 SSH 和磁盘空间' });
    }
    const prefix = pathEnvPrefix(env);
    const remoteCmd = `cd ${shellQuote(remoteDir)} && chmod +x deploy-remote-build.sh deploy.sh && ./deploy-remote-build.sh ${shellQuote(remoteTar)} ${shellQuote(tag)} && ${prefix} ./deploy.sh --no-pull ${shellQuote(tag)}; rc=$?; rm -f ${shellQuote(remoteTar)}; exit $rc`;
    console.log(`==> 服务器源码构建并部署前端: ${tag}`);
    run('ssh', [server, remoteCmd], { errorHint: '前端服务器源码构建/部署失败：查看上方输出。常见原因：无法拉取 node:22-alpine/nginx:alpine、Alpine 源安装 Chromium 失败、pnpm 依赖下载失败、build:ssr 访问 https://maobucv.com 失败、nginx 配置/证书路径错误' });
  } finally {
    archive.cleanup();
  }
}

function getServiceName() { return 'web'; }
function status(opts = {}) {
  readEnv();
  const composeFile = 'docker-compose.yml';
  const envFile = ENV_FILE;
  const composeArgs = ['compose', '-f', composeFile, '--env-file', envFile];
  run('docker', [...composeArgs, 'ps'], { cwd: DEPLOY_DIR });
  if (opts.logs) {
    try { run('docker', [...composeArgs, 'logs', '--tail=100', getServiceName()], { cwd: DEPLOY_DIR }); }
    catch (err) { console.log(s.yellow(`[提示] 无法获取日志：${String(err.message).split('\n')[0]}。本机可能没有运行中的容器；请在菜单 5 选择远程服务器。`)); }
  }
}
async function statusInteractive(ask) {
  let env = {};
  try { env = readEnv(); } catch (err) { console.log(s.yellow(err.message)); }
  const configuredServer = env.DEPLOY_SERVER && !isPlaceholder(env.DEPLOY_SERVER) ? normalizeServer(env.DEPLOY_SERVER) : '';
  let target = 'local';
  if (configuredServer) {
    const ans = await ask(`查看哪里前端容器的状态？ 1=远程服务器 ${configuredServer}（推荐） 2=本机 Docker [默认 1]: `, '1');
    if (ans !== '2') target = 'remote';
  }
  const logs = isYesAnswer(await ask('是否同时查看最近 100 行日志？[y/N，输入 y 或 1 表示是]: ', 'n'));
  if (target === 'remote') {
    await maybeSetupSshKey(ask, configuredServer);
    const remoteDir = (env.DEPLOY_REMOTE_DIR || DEFAULT_REMOTE_DIR);
    const base = `cd ${shellQuote(remoteDir)} && (docker compose -f docker-compose.yml --env-file web.env`;
    const fallback = 'docker-compose -f docker-compose.yml --env-file web.env';
    let cmd = `${base} ps || ${fallback} ps)`;
    if (logs) cmd += `; (${base} logs --tail=100 web || ${fallback} logs --tail=100 web)`;
    console.log(`==> 查看远程服务器 ${configuredServer} 的前端容器状态`);
    run('ssh', [configuredServer, cmd], { errorHint: '查看远程容器状态失败：请检查 SSH 连接、服务器上的 deploy 目录和 docker 权限' });
    return;
  }
  status({ logs });
}

async function rollbackInteractive(ask) {
  if (!configReady()) return;
  const env = readEnv();
  const acr = resolveAcr(env);
  let server = isPlaceholder(env.DEPLOY_SERVER) ? '' : normalizeServer(env.DEPLOY_SERVER);
  if (!server) server = normalizeServer(await ask('服务器 SSH 地址（例如 root@1.2.3.4，只填 IP 默认 root@）: '));
  if (!server) throw new Error('未填写服务器地址');
  await maybeSetupSshKey(ask, server);
  const paths = getWebPaths(env);
  console.log('\n==> 正在获取服务器上的前端镜像版本...');
  const out = sshCapture(server, `docker images --format '{{.Repository}}:{{.Tag}}|{{.CreatedAt}}' | grep -F '${acr.repo}:' || true; echo '-----CURRENT-----'; docker inspect resume-web --format '{{.Config.Image}}' 2>/dev/null || true`);
  const [imagePart, currentPart] = out.split('-----CURRENT-----');
  const currentImage = String(currentPart || '').trim();
  const currentTag = currentImage.startsWith(`${acr.repo}:`) ? currentImage.slice(acr.repo.length + 1) : '';
  const candidates = String(imagePart || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
    const [full, ...rest] = line.split('|');
    const tag = full.startsWith(`${acr.repo}:`) ? full.slice(acr.repo.length + 1) : '';
    return { tag, created: rest.join('|').trim() };
  }).filter((item) => item.tag && item.tag !== 'latest' && item.tag !== '<none>' && item.tag !== currentTag);
  if (!candidates.length) throw new Error(`服务器上没有可回滚的其他前端镜像版本（当前: ${currentTag || '未知'}）`);
  console.log('\n' + box('可回滚的前端版本', [
    `${s.dim('当前版本')}  ${currentTag || '未知'}`,
    '',
    ...candidates.slice(0, 15).map((item, idx) => `  ${s.bold(s.green(`[${idx + 1}]`))} ${item.tag} ${s.dim(item.created)}`),
  ], { minWidth: 68, color: s.cyan }));
  const pick = await ask(`请输入要回滚到的版本编号（1-${Math.min(candidates.length, 15)}，留空取消）: `);
  if (!pick) { console.log('已取消回滚。'); return; }
  const index = Number(pick);
  if (!Number.isInteger(index) || index < 1 || index > Math.min(candidates.length, 15)) throw new Error('无效的版本编号');
  const targetTag = candidates[index - 1].tag;
  console.log('\n' + box('前端回滚计划', [
    `${s.dim('服务器')}    ${server}`,
    `${s.dim('当前版本')}  ${currentTag || '未知'}`,
    `${s.dim('回滚到')}    ${s.bold(s.yellow(targetTag))}`,
  ], { minWidth: 60, color: s.yellow }));
  if (!isYesAnswer(await ask(`确认回滚到 ${targetTag} 吗？[y/N]: `, 'n'))) { console.log('已取消回滚。'); return; }
  await remoteDeploy({ server, tag: targetTag, 'skip-build': true, 'skip-upload': true, dir: paths.remoteDir, _prechecked: true, noPull: true });
  console.log(`\n前端回滚完成: ${targetTag}`);
}
async function rollback(opts = {}) {
  const env = readEnv();
  resolveAcr(env);
  const server = normalizeServer(opts.server || env.DEPLOY_SERVER);
  if (!server) throw new Error('缺少 DEPLOY_SERVER 或 --server');
  if (!opts.tag || opts.tag === true) throw new Error('缺少回滚目标版本：请传 --tag <旧版本tag>（交互菜单 9 可查看可回滚版本）');
  await remoteDeploy({ server, tag: opts.tag, 'skip-build': true, 'skip-upload': true, dir: opts.dir || getWebPaths(env).remoteDir, _prechecked: true, noPull: true });
  console.log(`\n前端回滚完成: ${opts.tag}`);
}

async function cleanServerInteractive(ask) {
  if (!ensureEnv()) return;
  const env = readEnv();
  let server = isPlaceholder(env.DEPLOY_SERVER) ? '' : normalizeServer(env.DEPLOY_SERVER);
  if (!server) server = normalizeServer(await ask('服务器 SSH 地址（例如 root@1.2.3.4，只填 IP 默认 root@）: '));
  if (!server) throw new Error('未填写服务器地址');
  await maybeSetupSshKey(ask, server);
  console.log('\n==> 当前服务器 Docker 磁盘占用：');
  run('ssh', [server, 'docker system df'], { errorHint: '无法查看服务器 Docker 占用：请检查 SSH 和 docker 权限' });
  const parts = [];
  if (!isNoAnswer(await ask('是否清理悬空镜像和构建缓存？（安全：保留带 tag 的镜像、容器和数据卷）[Y/n]: ', 'y'))) parts.push('docker image prune -f', 'docker builder prune -f');
  if (isYesAnswer(await ask('是否同时清理已停止的旧容器（如 resume-web-old-*）？清理后无法用旧容器回滚，但不会删除数据卷 [y/N]: ', 'n'))) parts.push('docker container prune -f');
  if (isYesAnswer(await ask('是否清理未使用的 Docker 网络？[y/N]: ', 'n'))) parts.push('docker network prune -f');
  if (!parts.length) { console.log('未选择任何清理项。'); return; }
  console.log(s.dim('  提示：不会执行 docker volume prune，数据卷和宿主机数据目录不会被删除。'));
  run('ssh', [server, parts.join(' && ')], { errorHint: '清理 Docker 垃圾失败：请检查 SSH 和 docker 权限' });
  console.log('\n==> 清理后 Docker 磁盘占用：');
  run('ssh', [server, 'docker system df'], { quiet: true });
  console.log(s.green('[OK]') + ' 清理完成');
}
async function cleanServer(opts = {}) {
  const env = readEnv();
  const server = normalizeServer(opts.server || env.DEPLOY_SERVER);
  if (!server) throw new Error('缺少 DEPLOY_SERVER 或 --server');
  const parts = ['docker image prune -f', 'docker builder prune -f'];
  if (opts.deep) parts.push('docker container prune -f', 'docker network prune -f');
  console.log(`==> 正在清理服务器 Docker 垃圾（${opts.deep ? '深度：悬空镜像 + 构建缓存 + 已停止容器 + 未使用网络' : '安全：悬空镜像 + 构建缓存'}）...`);
  console.log(s.dim('  提示：不会执行 docker volume prune，数据卷/宿主机数据目录不会被删除。'));
  run('ssh', [server, parts.join(' && ')], { errorHint: '清理 Docker 垃圾失败：请检查 SSH 和 docker 权限' });
  console.log('\n==> 清理后 Docker 磁盘占用：');
  run('ssh', [server, 'docker system df'], { quiet: true });
  console.log(s.green('[OK]') + ' 清理完成');
}

function printPreflight() {
  const version = getVersion();
  const dockerInfo = spawnSync('docker', ['info'], { stdio: 'ignore', timeout: 5000 });
  const dockerReady = !dockerInfo.error && dockerInfo.status === 0;
  const sshKey = findSshKey();
  let envStatus = s.red('[缺失]');
  let envText = 'deploy/web.env 尚未创建（菜单 6 初始化 / 菜单 7 配置向导）';
  if (fs.existsSync(ENV_FILE)) {
    try {
      const env = readEnv();
      const required = ['ACR_REGISTRY', 'ACR_NAMESPACE', 'ACR_REPOSITORY', 'DEPLOY_SERVER', 'WEB_NGINX_CONF', 'WEB_SSL_DIR'];
      const missing = required.filter((k) => !env[k]);
      const placeholders = Object.entries(env).filter(([, v]) => /改成|你的/.test(v)).map(([k]) => k);
      if (missing.length || placeholders.length) { envStatus = s.yellow('[待完善]'); envText = `deploy/web.env 未完成：${[...new Set([...missing, ...placeholders])].join(', ')}`; }
      else { envStatus = s.green('[OK]'); envText = 'deploy/web.env 已配置（已被 git 忽略）'; }
    } catch (err) { envStatus = s.yellow('[注意]'); envText = err.message; }
  }
  console.log('\n' + box(`猫步简历前端 · 部署控制台${version ? `  v${version}` : ''}`, [
    `${s.dim('项目目录')}  ${ROOT}`,
    `${s.dim('配置文件')}  deploy/web.env`,
    `${s.dim('操作方式')}  输入编号后回车，Ctrl+C 可随时退出`,
  ], { minWidth: 70, color: s.cyan }));
  console.log('\n' + box('部署前检查', [
    `${dockerReady ? s.green('[OK]  ') : s.yellow('[注意]')} 本机 Docker：${dockerReady ? '运行中' : '未安装或未启动（本地构建镜像前需启动 Docker Desktop）'}`,
    `${envStatus} 配置检查：${envText}`,
    `${sshKey ? s.green('[OK]  ') : s.yellow('[注意]')} SSH 免密：${sshKey ? `已配置 (${path.basename(sshKey.pub)})` : '未配置（可选菜单 11 配置）'}`,
  ], { minWidth: 70, color: s.cyan }));
}
async function oneClickInteractive(ask, askSecret, mode = 'docker') {
  if (!configReady()) return;
  let env = readEnv();
  const acr = resolveAcr(env);
  const paths = getWebPaths(env);
  const localDistMode = mode === 'local';
  let server = isPlaceholder(env.DEPLOY_SERVER) ? '' : normalizeServer(env.DEPLOY_SERVER);
  if (!server) server = normalizeServer(await ask('服务器 SSH 地址（例如 root@1.2.3.4，只填 IP 默认 root@）: '));
  if (!server) throw new Error('未填写服务器地址');
  await maybeSetupSshKey(ask, server);
  const decision = await confirmRemote(ask, server, paths);
  if (!decision.proceed) return;
  if (decision.skipUpload) console.log('提示: 不上传部署文件，远程将使用服务器上现有 compose/web.env。');
  const dockerInfo = spawnSync('docker', ['info'], { stdio: 'ignore', timeout: 5000 });
  const dockerReady = !dockerInfo.error && dockerInfo.status === 0;
  if (localDistMode && !dockerReady) {
    throw new Error('本机 Docker 未运行：本地构建模式需要 Docker 仅用于把 dist 打包为运行镜像并推送到 ACR，请启动 Docker Desktop 后重试；也可使用菜单 1（Docker 内构建）或菜单 4（服务器构建）');
  }
  let serverBuild = false;
  if (!dockerReady) {
    const ans = await ask('本机 Docker 不可用，是否改为在服务器上构建前端镜像并部署（无需本机 Docker/WSL）？[Y/n]: ', 'y');
    if (isNoAnswer(ans)) { console.log('已取消部署。'); return; }
    serverBuild = true;
  }
  const tag = timestamp();
  if (serverBuild) {
    console.log('\n' + box('前端部署计划（服务器源码构建）', [
      `${s.dim('服务器')}    ${s.bold(server)}`,
      `${s.dim('部署目录')}  ${paths.remoteDir}`,
      `${s.dim('文件上传')}  ${decision.skipUpload ? '不上传（仅上传源码包）' : '上传部署文件和源码包'}`,
      `${s.dim('镜像构建')}  在服务器 docker build（build:ssr，不推送 ACR）`,
      `${s.dim('镜像 tag')}  ${tag}`,
    ], { minWidth: 66, color: s.green }));
    await remoteBuildAndDeploy({ server, tag, remoteDir: paths.remoteDir, skipUpload: decision.skipUpload, renameConflicts: decision.renameConflicts });
  } else {
    await ensureAcrLoginInteractive(ask, askSecret, env);
    env = readEnv();
    if (localDistMode) {
      console.log('\n' + box('前端部署计划（本地构建 dist）', [
        `${s.dim('服务器')}    ${s.bold(server)}`,
        `${s.dim('镜像仓库')}  ${acr.repo}`,
        `${s.dim('部署目录')}  ${paths.remoteDir}`,
        `${s.dim('文件上传')}  ${decision.skipUpload ? '不上传（使用服务器现有文件）' : '上传并覆盖同名文件'}`,
        `${s.dim('构建方式')}  本机 pnpm run build:ssr → 校验 dist → 打包镜像（不在 Docker 内构建）`,
        `${s.dim('镜像 tag')}  ${tag}`,
      ], { minWidth: 66, color: s.green }));
      console.log(`\n${s.bold(s.cyan('▶ 开始本地构建并部署前端'))}，镜像 tag: ${tag}`);
      buildLocalDistPush({ tag, skipLogin: true });
    } else {
      console.log('\n' + box('前端部署计划', [
        `${s.dim('服务器')}    ${s.bold(server)}`,
        `${s.dim('镜像仓库')}  ${acr.repo}`,
        `${s.dim('部署目录')}  ${paths.remoteDir}`,
        `${s.dim('文件上传')}  ${decision.skipUpload ? '不上传（使用服务器现有文件）' : '上传并覆盖同名文件'}`,
        `${s.dim('构建模式')}  ${env.WEB_BUILD_MODE || 'ssr'}`,
        `${s.dim('镜像 tag')}  ${tag}`,
      ], { minWidth: 66, color: s.green }));
      console.log(`\n${s.bold(s.cyan('▶ 开始构建并部署前端'))}，镜像 tag: ${tag}`);
      buildPush({ tag, skipLogin: true });
    }
    await remoteDeploy({ server, tag, 'skip-build': true, 'skip-upload': decision.skipUpload, dir: paths.remoteDir, _prechecked: true, _renameConflicts: decision.renameConflicts });
  }
  console.log('\n前端一键部署完成！');
}

async function interactive() {
  printPreflight();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (question, def = '') => new Promise((resolve) => {
    rl.question(`${s.cyan('?')} ${question}`, (answer) => resolve(String(answer || '').trim() || def));
  });
  const askSecret = (question) => new Promise((resolve) => {
    const styled = `${s.cyan('?')} ${question}`;
    const orig = rl._writeToOutput;
    if (typeof orig === 'function') {
      rl._writeToOutput = function (str) {
        if (str.startsWith(styled)) rl.output.write(styled);
        else if (/\r|\n/.test(str)) rl.output.write('\n');
      };
    }
    rl.question(styled, (answer) => { rl._writeToOutput = orig; resolve(String(answer || '').trim()); });
  });
  try {
    while (true) {
      console.log('\n' + box('猫步简历前端部署菜单', [
        `${s.bold(s.green('1'))}  一键部署全部 ${s.dim('（Docker 内构建 build:ssr + 推送 + 上传 + 远程启动）')}`,
        `${s.bold(s.green('2'))}  仅构建并推送镜像到 ACR ${s.dim('（Docker 内 build:ssr）')}`,
        `${s.bold(s.green('3'))}  仅上传并远程部署 ${s.dim('（跳过构建）')}`,
        `${s.bold(s.green('4'))}  服务器源码构建并部署 ${s.dim('（无需本机 Docker/WSL）')}`,
        `${s.bold(s.green('12'))} 本地构建一键部署 ${s.dim('（本机 pnpm build:ssr → 校验并打包本地 dist → 推送 → 远程部署）')}`,
        '',
        `${s.bold(s.cyan('5'))}  查看容器状态 / 日志`,
        `${s.bold(s.cyan('6'))}  初始化 / 检查 web.env`,
        `${s.bold(s.cyan('7'))}  交互式填写 / 修改 web.env`,
        `${s.bold(s.cyan('8'))}  登录 ACR`,
        '',
        `${s.bold(s.magenta('9'))}  回滚到之前的镜像版本`,
        `${s.bold(s.magenta('10'))} 清理服务器 Docker 垃圾`,
        `${s.bold(s.magenta('11'))} 配置服务器 SSH 免密登录`,
        '',
        `${s.bold(s.red('0'))}  退出`,
      ], { minWidth: 72, color: s.cyan }));
      const choice = await ask('请选择操作编号: ');
      if (choice === '0') break;
      try {
        if (choice === '1') await oneClickInteractive(ask, askSecret);
        else if (choice === '12') await oneClickInteractive(ask, askSecret, 'local');
        else if (choice === '2') {
          if (!configReady()) continue;
          const tag = await ask('镜像 tag（留空用时间戳）: ');
          const dockerCheck = spawnSync('docker', ['info'], { stdio: 'ignore', timeout: 5000 });
          if (dockerCheck.error || dockerCheck.status !== 0) throw new Error('本机 Docker 未运行，请先启动 Docker Desktop；或使用菜单 4 服务器源码构建');
          await ensureAcrLoginInteractive(ask, askSecret, readEnv());
          buildPush({ tag: tag || undefined, skipLogin: true });
        } else if (choice === '3' || choice === '4') {
          if (!configReady()) continue;
          const env = readEnv();
          const paths = getWebPaths(env);
          let server = isPlaceholder(env.DEPLOY_SERVER) ? '' : normalizeServer(env.DEPLOY_SERVER);
          if (!server) server = normalizeServer(await ask('服务器 SSH 地址（例如 root@1.2.3.4，只填 IP 默认 root@）: '));
          if (!server) throw new Error('未填写服务器地址');
          await maybeSetupSshKey(ask, server);
          const tag = await ask('镜像 tag（留空自动生成）: ');
          const decision = await confirmRemote(ask, server, paths);
          if (!decision.proceed) continue;
          if (choice === '3') {
            await remoteDeploy({ server, tag: tag || env.IMAGE_TAG || 'latest', 'skip-build': true, 'skip-upload': decision.skipUpload, dir: paths.remoteDir, _prechecked: true, _renameConflicts: decision.renameConflicts });
          } else {
            await remoteBuildAndDeploy({ server, tag: tag || timestamp(), remoteDir: paths.remoteDir, skipUpload: decision.skipUpload, renameConflicts: decision.renameConflicts });
          }
        } else if (choice === '5') await statusInteractive(ask);
        else if (choice === '6') checkConfig();
        else if (choice === '7') await configureInteractive(ask, askSecret);
        else if (choice === '8') { if (!ensureEnv()) continue; const env = readEnv(); await ensureAcrLoginInteractive(ask, askSecret, env); console.log('ACR 登录成功'); }
        else if (choice === '9') await rollbackInteractive(ask);
        else if (choice === '10') await cleanServerInteractive(ask);
        else if (choice === '11') await setupSshKeyInteractive(ask);
        else console.log('无效选项，请输入 0-12');
      } catch (err) {
        console.error(`\n${s.bold(s.red('[失败]'))} ${err && err.message ? err.message : err}`);
      }
    }
  } finally {
    rl.close();
  }
}

function parseArgs(argv) {
  const opts = { _: [], skipBuild: false, skipUpload: false, logs: false, deep: false };
  const shortMap = { '-t': 'tag', '-s': 'server', '-h': 'help' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') continue;
    if (shortMap[arg]) { opts[shortMap[arg]] = argv[i + 1]; i += 1; continue; }
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=');
      const key = eq > 0 ? arg.slice(2, eq) : arg.slice(2);
      if (BOOLEAN_FLAGS.has(key)) opts[key] = eq > 0 ? !/^(0|false|no)$/i.test(arg.slice(eq + 1)) : true;
      else if (eq > 0) opts[key] = arg.slice(eq + 1);
      else { const next = argv[i + 1]; if (next !== undefined && !next.startsWith('--')) { opts[key] = next; i += 1; } else opts[key] = true; }
      continue;
    }
    opts._.push(arg);
  }
  return opts;
}

function printHelp() {
  console.log(`猫步简历前端部署工具（在 resume-design 目录下执行）

用法：
  npm run deploy                                     打开交互菜单（含一键部署/回滚/清理/SSH 免密等）
  npm run deploy:init                                初始化/检查 deploy/web.env
  npm run deploy:build -- --tag v1.0.0               在 Docker 内构建前端镜像（build:ssr）并推送到 ACR
  npm run deploy:local -- --server root@1.2.3.4 [--tag v1.0.0] [--skip-upload]
                                                     本地构建一键部署：本机 pnpm build:ssr → 校验 dist → 打包镜像推送 → 远程部署
  npm run deploy:remote -- --server root@1.2.3.4 --tag v1.0.0 [--skip-build] [--skip-upload]
                                                     构建/上传并远程部署前端
  npm run deploy:remote-build -- --server root@1.2.3.4 [--tag v1.0.0]
                                                     服务器源码构建并部署（无需本机 Docker）
  npm run deploy:status -- [--logs]                  查看前端容器状态/日志（本机）
  npm run deploy:rollback -- --server root@1.2.3.4 --tag <旧tag>
                                                     回滚到指定前端镜像版本
  npm run deploy:clean -- --server root@1.2.3.4 [--deep]
                                                     清理服务器 Docker 垃圾（不会清理数据卷）
参数：
  --server, -s     服务器 SSH 地址，只填 IP 默认 root@
  --tag, -t        镜像 tag
  --skip-build     远程部署时跳过本地构建推送
  --skip-upload    远程部署时跳过上传部署文件
  --deep           deploy:clean 深度清理（额外清理已停止容器和未使用网络）
  --logs           查看状态时显示最近 100 行日志
  --help, -h       显示帮助`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const cmd = opts._[0] || 'menu';
  if (opts.help || cmd === 'help') { printHelp(); return; }
  switch (cmd) {
    case 'menu': await interactive(); break;
    case 'build': buildPush({ tag: opts.tag || undefined }); break;
    case 'local':
    case 'local-deploy': {
      if (!configReady()) return;
      const env = readEnv();
      const server = normalizeServer(opts.server || env.DEPLOY_SERVER);
      if (!server) throw new Error('缺少 DEPLOY_SERVER 或 --server');
      const tag = opts.tag && opts.tag !== true ? opts.tag : timestamp();
      buildLocalDistPush({ tag });
      await remoteDeploy({ server, tag, 'skip-build': true, 'skip-upload': Boolean(opts['skip-upload']), dir: opts.dir || getWebPaths(env).remoteDir });
      break;
    }
    case 'remote': await remoteDeploy(opts); break;
    case 'remote-build': {
      if (!configReady()) return;
      const env = readEnv();
      const server = normalizeServer(opts.server || env.DEPLOY_SERVER);
      if (!server) throw new Error('缺少 DEPLOY_SERVER 或 --server');
      await remoteBuildAndDeploy({ server, tag: opts.tag && opts.tag !== true ? opts.tag : timestamp(), remoteDir: opts.dir || getWebPaths(env).remoteDir, skipUpload: Boolean(opts['skip-upload']) });
      break;
    }
    case 'status': status(opts); break;
    case 'config':
    case 'init': checkConfig(); break;
    case 'rollback': await rollback(opts); break;
    case 'clean': await cleanServer(opts); break;
    default:
      console.error(`未知命令: ${cmd}`);
      printHelp();
      process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`\n${s.bold(s.red('[失败]'))} ${err && err.message ? err.message : err}`);
  process.exit(1);
});
