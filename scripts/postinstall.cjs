// 安装后钩子：本地环境保留 husky 与 Puppeteer Chrome 安装；Vercel 构建环境跳过，
// 避免 Vercel 构建时因 git 元数据 / 无头浏览器下载导致 build:ssr 或依赖安装失败。
const fs = require('fs');
const { spawnSync } = require('child_process');

if (process.env.VERCEL) {
  console.log('[postinstall] Vercel 环境：跳过 husky install 与 Puppeteer Chrome 下载');
  process.exit(0);
}

if (fs.existsSync('.git')) {
  const husky = spawnSync('husky', ['install'], { stdio: 'inherit', shell: true });
  if (husky.status !== 0) {
    console.warn('[postinstall] husky install 失败，已跳过（不影响依赖安装）');
  }
} else {
  console.log('[postinstall] 非 git 仓库环境：跳过 husky install');
}

const chrome = spawnSync('npx', ['puppeteer', 'browsers', 'install', 'chrome'], {
  stdio: 'inherit',
  shell: true
});
if (chrome.status !== 0) {
  console.log('[postinstall] Puppeteer Chrome installation skipped due to network issues');
}
