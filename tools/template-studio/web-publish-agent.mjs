#!/usr/bin/env node
// 管理端「模板工坊」前端构建代理
// 在拥有前端源码仓库的机器上运行，轮询后端任务队列，执行全新物料生成 / 构建 / 自动部署
// 用法：AGENT_TOKEN=xxx BACKEND_URL=http://localhost:3399 node tools/template-studio/web-publish-agent.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const BACKEND_URL = String(process.env.BACKEND_URL || 'http://localhost:3399').replace(/\/+$/, '');
const AGENT_TOKEN = String(process.env.AGENT_TOKEN || process.env.TEMPLATE_STUDIO_AGENT_TOKEN || '').trim();
const POLL_INTERVAL_MS = Math.max(1500, Number(process.env.POLL_INTERVAL_MS) || 5000);
const API_BASE = `${BACKEND_URL}/huajian/createTemplate/studioAgent`;

if (!AGENT_TOKEN) {
  console.error('缺少 AGENT_TOKEN 环境变量，需要与后端 TEMPLATE_STUDIO_AGENT_TOKEN 保持一致');
  process.exit(1);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function unwrapResponse(json) {
  if (!json) return null;
  if (json.status !== undefined) return json;
  if (json.data?.status !== undefined) return json.data;
  if (json.data?.data?.status !== undefined) return json.data.data;
  return json.data ?? json;
}

async function requestJson(apiPath, body, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${apiPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-build-agent-token': AGENT_TOKEN,
      },
      body: JSON.stringify(body || {}),
      signal: controller.signal,
    });
    const json = await res.json().catch(() => null);
    const unwrapped = unwrapResponse(json);
    if (!res.ok || (unwrapped && unwrapped.status && Number(unwrapped.status) !== 200)) {
      throw new Error(unwrapped?.message || `请求失败 HTTP ${res.status}`);
    }
    return unwrapped?.data ?? unwrapped;
  } finally {
    clearTimeout(timer);
  }
}

async function reportProgress(jobId, stage, message, progress) {
  try {
    await requestJson(`/jobs/${encodeURIComponent(jobId)}/progress`, {
      stage,
      message,
      progress,
    });
  } catch (_) {
    // 进度上报失败不阻断任务
  }
}

async function executeJob(job) {
  const jobId = job.jobId;
  const jobDir = path.join(ROOT, '.temp', 'template-studio-jobs');
  fs.mkdirSync(jobDir, { recursive: true });
  const jobFile = path.join(jobDir, `${jobId}.job.json`);
  const resultFile = path.join(jobDir, `${jobId}.result.json`);
  if (fs.existsSync(resultFile)) fs.rmSync(resultFile, { force: true });
  fs.writeFileSync(
    jobFile,
    JSON.stringify(
      {
        jobId,
        templateId: job.templateId,
        template: job.template,
        meta: job.meta || {},
        preset: job.preset || {},
        needNewMaterials: Boolean(job.options?.needNewMaterials),
        autoDeploy: Boolean(job.options?.autoDeploy),
        verifyBuild: Boolean(job.options?.verifyBuild),
        syncSeo: Boolean(job.options?.syncSeo),
        gitPush: job.options?.gitPush !== false,
        gitRemote: job.options?.gitRemote || 'origin',
        prMode: job.options?.prMode !== false,
        requestedStatus: Number(job.options?.requestedStatus) || 3,
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(`[代理] 开始执行任务 ${jobId}（模板 ${job.templateId}）`);
  await reportProgress(jobId, 'running', '构建代理已领取任务，开始执行', 5);

  let logs = '';
  let lastFlush = Date.now();
  let progressValue = 8;
  let stage = 'materials';
  let flushTimer = null;
  const flushLogs = async (force = false) => {
    const now = Date.now();
    if (!force && now - lastFlush < 1000) return;
    lastFlush = now;
    const lines = logs
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const tail = lines.slice(-6).join(' | ');
    if (tail) {
      await reportProgress(jobId, stage, tail, progressValue);
    }
  };

  await new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      [path.join(__dirname, 'web-publish-job.mjs'), '--job', jobFile, '--result', resultFile],
      {
        cwd: ROOT,
        env: {
          ...process.env,
          TEMPLATE_STUDIO_JOB_ID: jobId,
          TEMPLATE_STUDIO_TEMPLATE_ID: String(job.templateId || ''),
        },
        windowsHide: true,
      }
    );
    const appendChunk = (chunk) => {
      const text = String(chunk || '');
      logs = `${logs}${text}`.slice(-24000);
      if (/\[git\]|检查前端仓库状态|物料生成完成/.test(text)) {
        stage = 'git';
        progressValue = Math.max(progressValue, 22);
      }
      if (/\[2\/4\]|已提交本地 commit|推送代码仓库/.test(text)) {
        stage = 'git';
        progressValue = Math.max(progressValue, 35);
      }
      if (/\[3\/4\]|动态 SEO|校验新物料/.test(text)) {
        stage = /构建/.test(text) ? 'build' : 'seo';
        progressValue = Math.max(progressValue, 50);
      }
      if (/\[4\/4\]|创建 GitHub PR|开始构建|构建并自动部署/.test(text)) {
        stage = /部署|deploy:local/.test(text) ? 'deploy' : 'git';
        progressValue = Math.max(progressValue, 65);
      }
      if (flushTimer) clearTimeout(flushTimer);
      flushTimer = setTimeout(() => {
        flushTimer = null;
        flushLogs(false);
      }, 600);
    };
    child.stdout?.on('data', appendChunk);
    child.stderr?.on('data', appendChunk);
    child.on('error', (error) => {
      logs += `\n代理执行错误：${error.message}`;
    });
    child.on('close', async (code) => {
      if (flushTimer) clearTimeout(flushTimer);
      await flushLogs(true);
      let result = null;
      try {
        if (fs.existsSync(resultFile)) {
          result = JSON.parse(fs.readFileSync(resultFile, 'utf8'));
        }
      } catch (error) {
        result = {
          success: false,
          stage: 'result',
          error: `读取任务结果失败：${error.message}`,
        };
      }
      if (!result) {
        result = {
          success: false,
          stage: 'process',
          error: `任务进程异常退出（退出码 ${code ?? 'unknown'}）`,
        };
      }
      result.logsTail = logs.slice(-24000);
      try {
        await requestJson(`/jobs/${encodeURIComponent(jobId)}/complete`, { result }, 60000);
      } catch (error) {
        console.error(`[代理] 提交任务结果失败 ${jobId}: ${error.message}`);
      }
      resolve();
    });
  });
  console.log(`[代理] 任务 ${jobId} 处理结束`);
}

let stopping = false;
process.on('SIGINT', () => {
  stopping = true;
  console.log('\n[代理] 收到退出信号，当前任务结束后停止...');
});
process.on('SIGTERM', () => {
  stopping = true;
});

async function main() {
  console.log('[代理] 模板工坊构建代理已启动');
  console.log(`[代理] 后端地址: ${BACKEND_URL}`);
  console.log(`[代理] 前端仓库: ${ROOT}`);
  console.log(`[代理] 轮询间隔: ${POLL_INTERVAL_MS}ms`);
  while (!stopping) {
    let job = null;
    try {
      const data = await requestJson('/claim', {});
      job = data?.job || null;
    } catch (error) {
      console.error(`[代理] 领取任务失败：${error.message}`);
      await sleep(POLL_INTERVAL_MS);
      continue;
    }
    if (!job) {
      await sleep(POLL_INTERVAL_MS);
      continue;
    }
    try {
      await executeJob(job);
    } catch (error) {
      console.error(`[代理] 执行任务异常：${error.message}`);
    }
  }
  console.log('[代理] 已停止');
}

main().catch((error) => {
  console.error(error?.stack || error?.message || String(error));
  process.exit(1);
});
