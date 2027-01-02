#!/usr/bin/env node
// GitHub Actions 在合并 template-studio/* PR 后、构建前端之前调用：
// 从后端读取该任务对应的真实模板 JSON 与专属物料清单，启动临时 Vite 服务，
// 用当前模板的真实样式和内容重新渲染专属物料缩略图，避免沿用源物料缩略图导致“预览图与实际不一致”。
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderNewMaterialThumbnails } from './generate-template.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const BACKEND_URL = String(process.env.BACKEND_URL || 'https://maobucv.com').replace(/\/+$/, '');
const AGENT_TOKEN = String(process.env.AGENT_TOKEN || '').trim();
const PR_BRANCH = String(process.env.PR_BRANCH || '').trim();
const PORT = Number(process.env.TEMPLATE_STUDIO_RENDER_PORT || 8899);
const BASE_URL = `http://127.0.0.1:${PORT}`;

function log(message) {
  process.stdout.write(`${String(message)}\n`);
}

function unwrapResponse(json) {
  if (!json) return null;
  if (json.data?.data && typeof json.data.data === 'object') return json.data.data;
  if (json.data && typeof json.data === 'object') return json.data;
  return json;
}

async function fetchRenderPayload() {
  if (!PR_BRANCH.startsWith('template-studio/')) return null;
  if (!AGENT_TOKEN) throw new Error('缺少 AGENT_TOKEN 环境变量');
  const res = await fetch(`${BACKEND_URL}/huajian/createTemplate/studioAgent/render-payload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-build-agent-token': AGENT_TOKEN
    },
    body: JSON.stringify({ branch: PR_BRANCH })
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 404) {
      log(`[thumbnails] 未找到分支 ${PR_BRANCH} 对应的模板任务，跳过重渲染`);
      return null;
    }
    throw new Error(unwrapResponse(json)?.message || `获取缩略图渲染数据失败 HTTP ${res.status}`);
  }
  const data = unwrapResponse(json);
  if (!data || !data.template) {
    log('[thumbnails] 当前任务没有需要重渲染的模板物料，跳过');
    return null;
  }
  return data;
}

function waitForServer(url, timeoutMs = 120000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const res = await fetch(url);
        if (res.status < 500) return resolve();
      } catch (_) {
        // ignore until server is ready
      }
      if (Date.now() - started > timeoutMs) {
        return reject(new Error('Vite dev server 启动超时'));
      }
      setTimeout(tick, 1000);
    };
    tick();
  });
}

async function main() {
  const payload = await fetchRenderPayload();
  if (!payload) return;
  const materialSet = payload.materials || {};
  const moduleCount = materialSet.modules?.length || 0;
  const titleCount = materialSet.titles?.length || 0;
  if (!moduleCount && !titleCount) {
    log('[thumbnails] 没有需要重渲染的新物料，跳过');
    return;
  }
  const outDir = path.join(ROOT, '.temp', 'template-studio-render', String(payload.jobId || 'job'));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'template.json'), JSON.stringify(payload.template, null, 2), 'utf8');
  fs.writeFileSync(path.join(outDir, 'materials.json'), JSON.stringify(materialSet, null, 2), 'utf8');

  const isWindows = process.platform === 'win32';
  const viteBin = path.join(ROOT, 'node_modules', '.bin', isWindows ? 'vite.cmd' : 'vite');
  const child = spawn(
    viteBin,
    ['--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    {
      cwd: ROOT,
      env: {
        ...process.env,
        BROWSER: 'none',
        CI: '1',
        TEMPLATE_STUDIO_HEADLESS: '1'
      },
      shell: isWindows,
      stdio: ['ignore', 'pipe', 'pipe']
    }
  );
  let viteLog = '';
  child.stdout?.on('data', (chunk) => {
    viteLog = `${viteLog}${String(chunk)}`.slice(-4000);
  });
  child.stderr?.on('data', (chunk) => {
    viteLog = `${viteLog}${String(chunk)}`.slice(-4000);
  });
  try {
    await waitForServer(BASE_URL);
    const ok = await renderNewMaterialThumbnails({
      template: payload.template,
      materialSet,
      baseUrl: BASE_URL
    });
    if (!ok) throw new Error('新物料缩略图渲染失败');
    log(`[thumbnails] 已按真实模板样式重渲染 ${moduleCount + titleCount} 张物料缩略图`);
  } catch (error) {
    if (viteLog) console.error(`[thumbnails] Vite 日志：\n${viteLog}`);
    throw error;
  } finally {
    try {
      child.kill('SIGTERM');
    } catch (_) {
      // ignore
    }
    setTimeout(() => {
      try {
        child.kill('SIGKILL');
      } catch (_) {
        // ignore
      }
    }, 1500).unref?.();
  }
}

main().catch((error) => {
  console.error(`[thumbnails] ${error.message}`);
  process.exit(1);
});
