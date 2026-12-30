#!/usr/bin/env node
// 管理端「模板工坊」发布任务执行器
// 功能：为网页端创建的模板生成全新 Vue 物料组件与注册代码；
//       PR 模式（默认）自动创建新分支、提交推送并创建 GitHub PR；
//       也支持直接推送模式（prMode=false）自动提交推送并构建部署。
// 用法：node tools/template-studio/web-publish-job.mjs --job <job.json> --result <result.json>
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scaffoldNewMaterials } from './scaffold-materials.mjs';
import { assertTemplateIntegrity } from './template-integrity.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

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
    maxBuffer: 20 * 1024 * 1024,
  });
  const stdout = String(res.stdout || '').trim();
  const stderr = String(res.stderr || '').trim();
  if (res.error) {
    throw new Error(sanitizeGitMessage(res.error.message || 'git 执行失败'));
  }
  if (res.status !== 0) {
    throw new Error(sanitizeGitMessage(stderr || stdout || `git 执行失败（退出码 ${res.status}）`));
  }
  return stdout;
}

function readDeployServerFromEnv() {
  const candidates = [
    path.join(ROOT, 'deploy', 'web.env'),
    path.join(ROOT, 'deploy', 'web.env.local'),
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
    timeout: timeoutMs,
  });
  if (result.error) {
    throw new Error(result.error.message || `执行 npm run ${scriptName} 失败`);
  }
  if (result.status !== 0) {
    throw new Error(
      `npm run ${scriptName} 执行失败（退出码 ${result.status ?? 'unknown'}）`
    );
  }
}

function ensureGitReady(remote) {
  runGit(['rev-parse', '--is-inside-work-tree']);
  const status = runGit(['status', '--porcelain']);
  if (status) {
    throw new Error(
      '前端仓库存在未提交的修改，无法安全自动提交并推送新物料。请先提交或清理工作区，并同步远程分支后再发布'
    );
  }
  const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
  if (!branch || branch === 'HEAD') {
    throw new Error('前端仓库当前处于游离 HEAD 状态，请切换到目标分支后再发布全新物料');
  }
  try {
    runGit(['fetch', remote], 180000);
  } catch (error) {
    throw new Error(
      `拉取远程仓库 ${remote} 失败，请检查 Git 凭据/网络：${error.message}`
    );
  }
  const countText = runGit([
    'rev-list',
    '--left-right',
    '--count',
    `HEAD...${remote}/${branch}`,
  ]);
  const [aheadText, behindText] = countText.split(/\s+/);
  const ahead = Number(aheadText || 0);
  const behind = Number(behindText || 0);
  if (ahead > 0 || behind > 0) {
    throw new Error(
      `本地分支 ${branch} 与 ${remote}/${branch} 不一致（领先 ${ahead} 个提交，落后 ${behind} 个提交）。请先同步仓库后再发布全新物料`
    );
  }
  return {
    remote,
    branch,
    preHead: runGit(['rev-parse', 'HEAD']),
    prBranch: '',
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

function stageAndCommitMaterials(manifest, job) {
  const files = Array.from(
    new Set([
      ...(manifest.files || []),
      ...(manifest.modified_files || []),
    ])
  ).filter((file) => {
    const normalized = String(file || '').replace(/\\/g, '/');
    return normalized && !path.isAbsolute(normalized) && !normalized.includes('..');
  });
  if (!files.length) {
    throw new Error('全新物料生成结果为空，没有可提交的文件');
  }
  runGit(['add', '--', ...files]);
  const staged = runGit(['diff', '--cached', '--name-only']);
  if (!staged) {
    throw new Error('全新物料生成后没有检测到可提交的变更');
  }
  const message = `feat(template): generate materials ${String(job.jobId || '').slice(0, 40)}`.trim();
  runGit([
    '-c',
    'user.name=Maobu Template Studio',
    '-c',
    'user.email=template-studio@maobucv.com',
    'commit',
    '--no-verify',
    '-m',
    message,
  ]);
  return {
    commit: runGit(['rev-parse', 'HEAD']),
    message,
    filesCount: files.length,
  };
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
  if (envToken) {
    return { token: envToken, source: 'env' };
  }
  if (process.env.TEMPLATE_STUDIO_USE_GIT_CREDENTIAL === 'false') {
    return { token: '', source: 'none' };
  }
  // 尝试复用本机 Git 凭据管理器（如 Git Credential Manager / macOS Keychain）
  try {
    const res = spawnSync('git', ['credential', 'fill'], {
      cwd: ROOT,
      input: 'protocol=https\nhost=github.com\n\n',
      encoding: 'utf8',
      timeout: 15000,
      windowsHide: true,
    });
    const text = String(res.stdout || '');
    const matched = text.match(/^password=(.+)$/m);
    const password = String(matched?.[1] || '').trim();
    if (res.status === 0 && /^(gh[pousr]_|github_pat_)/.test(password)) {
      return { token: password, source: 'git-credential' };
    }
  } catch (_) {
    // 读取本机凭据失败时继续走 Token 缺失提示
  }
  return { token: '', source: 'none' };
}

async function createGitHubPullRequest({
  remote,
  baseBranch,
  headBranch,
  title,
  body,
}) {
  const { token, source: tokenSource } = resolveGitHubToken();
  if (!token) {
    throw new Error(
      '未配置 GitHub Token（TEMPLATE_STUDIO_GITHUB_TOKEN / GITHUB_TOKEN），且未从本机 Git 凭据中读取到可用 Token，无法自动创建 PR'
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
    throw new Error(
      '当前远程仓库不是 GitHub 地址，自动创建 PR 目前仅支持 GitHub（github.com）仓库'
    );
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
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({
        title,
        head: headBranch,
        base: baseBranch,
        body,
      }),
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
    throw new Error(
      `创建 GitHub PR 失败（HTTP ${response.status}）：${sanitizeGitMessage(message)}`
    );
  }
  return {
    url: String(data.html_url),
    number: Number(data.number) || 0,
    apiBase,
    owner: repo.owner,
    repo: repo.repo,
    authSource: tokenSource,
  };
}

function cleanupBuildArtifacts() {
  try {
    const status = runGit(['status', '--porcelain']);
    if (!status) return;
    runGit(['checkout', '--', '.']);
    runGit(['clean', '-fd']);
  } catch (_) {
    // 清理构建产物失败不影响任务结果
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
      // 远程分支可能尚未创建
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

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.job || !args.result) {
    throw new Error('缺少参数 --job 或 --result');
  }
  const job = JSON.parse(fs.readFileSync(args.job, 'utf8').replace(/^\uFEFF/, ''));
  const template = JSON.parse(JSON.stringify(job.template || {}));
  if (!template || !Array.isArray(template.componentsTree)) {
    throw new Error('任务中缺少有效的模板 JSON');
  }
  const prMode = job.prMode !== false;

  const result = {
    success: false,
    stage: 'init',
    templateId: job.templateId || '',
    jobId: job.jobId || '',
    prMode,
    needNewMaterials: Boolean(job.needNewMaterials),
    deployed: false,
    needsDeploy: false,
    prPendingMerge: false,
    verifyBuildPassed: false,
    manifest: null,
    updatedTemplate: null,
    git: null,
    build: null,
    deploy: null,
    seo: {
      mode: 'dynamic',
      path: `/template/${job.templateId || ''}.html`,
      synced: true,
    },
    generatedFiles: [],
  };

  let stage = 'init';
  let gitState = null;
  let pushed = false;
  let remoteBranchPushed = false;

  try {
    if (job.needNewMaterials) {
      if (job.gitPush === false) {
        throw new Error(
          '全新物料需要自动提交并推送到代码仓库，当前任务未开启 gitPush，已拒绝生成以避免代码仅存在于本地工作区'
        );
      }
      stage = 'git-precheck';
      log('[git] 检查前端仓库状态（要求工作区干净且与远程分支同步）...');
      gitState = ensureGitReady(
        String(job.gitRemote || 'origin').trim() || 'origin'
      );
      log(`[git] 仓库状态正常：${gitState.remote}/${gitState.branch}`);
      if (prMode) {
        stage = 'git-branch';
        const featureBranch = createFeatureBranch(gitState, job);
        log(`[git] 已创建功能分支：${featureBranch}`);
      }
    }

    if (job.needNewMaterials) {
      stage = 'materials';
      log('[1/4] 开始生成全新物料组件（Vue 组件 / schema / customCss / 缩略图 / 自动注册）...');
      const manifest = scaffoldNewMaterials(template, {
        preset: job.preset || undefined,
      });
      assertTemplateIntegrity(template);
      result.manifest = manifest;
      result.updatedTemplate = template;
      result.generatedFiles = manifest.files || [];
      log(
        `[1/4] 物料生成完成：${manifest.modules?.length || 0} 个模块物料 + ${
          manifest.titles?.length || 0
        } 个标题物料，共写入 ${manifest.files?.length || 0} 个文件，更新 ${
          manifest.modified_files?.length || 0
        } 个注册/映射文件`
      );
      if (manifest.material_names?.length) {
        log(`模块物料：${manifest.material_names.join('、')}`);
      }
      if (manifest.title_names?.length) {
        log(`标题物料：${manifest.title_names.join('、')}`);
      }

      stage = 'git-commit';
      log(
        prMode
          ? '[2/4] 提交新物料到功能分支（不会直接修改主分支）...'
          : '[2/4] 提交并推送新物料代码到远程仓库...'
      );
      const commitInfo = stageAndCommitMaterials(manifest, job);
      log(`[2/4] 已提交本地 commit：${commitInfo.commit.slice(0, 10)}（${commitInfo.filesCount} 个文件）`);

      if (prMode) {
        const verifyNeeded = Boolean(job.verifyBuild);
        if (verifyNeeded) {
          stage = 'build';
          log('[3/4] 校验新物料可正常构建（npm run build:spa）...');
          runNpmScript('build:spa');
          result.verifyBuildPassed = true;
          result.build = {
            attempted: true,
            success: true,
            mode: 'spa',
          };
          cleanupBuildArtifacts();
          log('[3/4] 构建校验通过');
        } else {
          log('[3/4] 已跳过构建校验');
        }

        stage = 'git-push';
        const prBranch = gitState.prBranch;
        log(`[4/4] 推送功能分支 ${gitState.remote}/${prBranch} 并创建 GitHub PR...`);
        pushCurrentHead(gitState, prBranch);
        remoteBranchPushed = true;
        const meta = job.meta || {};
        const templateTitle =
          String(meta.templateTitle || template.props?.title || '').trim() ||
          `模板 ${job.templateId}`;
        const prTitle = `feat(template): 新增模板「${templateTitle}」全新物料`;
        const materialNames = [
          ...(manifest.material_names || []),
          ...(manifest.title_names || []),
        ];
        const prBody = [
          '## 模板工坊自动生成 PR',
          '',
          `- 模板名称：${templateTitle}`,
          `- 模板 ID：${job.templateId || ''}`,
          `- 任务 ID：${job.jobId || ''}`,
          `- 生成物料：${materialNames.length} 个（${materialNames.slice(0, 12).join('、')}${materialNames.length > 12 ? ' 等' : ''}）`,
          `- 写入文件：${commitInfo.filesCount} 个`,
          `- Commit：${commitInfo.commit}`,
          '',
          '## 合并后自动流程',
          '',
          '1. 合并本 PR 到目标分支；',
          '2. GitHub Actions 工作流 `template-studio-auto-deploy.yml` 自动构建前端镜像并部署前端服务器；',
          '3. 部署成功后回调后端，模板自动上架并在管理端更新为完成状态，无需手动部署或手动上架。',
          '',
          '> 本 PR 由 Template Studio 自动生成；合并前不会部署线上。',
        ].join('\n');
        let prInfo;
        try {
          prInfo = await createGitHubPullRequest({
            remote: gitState.remote,
            baseBranch: gitState.branch,
            headBranch: prBranch,
            title: prTitle,
            body: prBody,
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
          authSource: prInfo.authSource,
        };
        result.prPendingMerge = true;
        result.needsDeploy = true;
        result.deployed = false;
        pushed = true;

        // PR 创建成功后切回原分支并删除本地功能分支，保持工作区干净，便于下一个任务执行
        try {
          runGit(['checkout', gitState.branch]);
          runGit(['branch', '-D', prBranch]);
        } catch (_) {
          // ignore
        }
        log(`[4/4] GitHub PR 已创建：${prInfo.url}`);
        log('PR 模式不会直接部署线上；合并 PR 并执行前端构建部署后再上架模板');

        result.success = true;
        result.stage = 'completed';
        log('任务执行完成（等待 PR 合并与部署）');
        fs.mkdirSync(path.dirname(args.result), { recursive: true });
        fs.writeFileSync(args.result, JSON.stringify(result, null, 2), 'utf8');
        return;
      }

      // 直接推送模式（prMode=false）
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
        filesCount: commitInfo.filesCount,
      };
      log(
        `[2/4] 已提交并推送 ${gitState.remote}/${gitState.branch}：${result.git.commitShort}（${result.git.filesCount} 个文件）`
      );
    } else {
      log('[1/4] 使用现有物料，无需生成新物料组件');
      log('[2/4] 无需推送代码仓库');
      log('[3/4] 无需构建校验');
      log('[4/4] 无需部署');
    }

    if (!job.needNewMaterials) {
      result.success = true;
      result.stage = 'completed';
      log('任务执行完成');
      fs.mkdirSync(path.dirname(args.result), { recursive: true });
      fs.writeFileSync(args.result, JSON.stringify(result, null, 2), 'utf8');
      return;
    }

    log('[3/4] 同步动态 SEO 信息（模板详情由后端 SSR 直出 + 动态 sitemap 收录）...');
    log(`动态 SEO 地址：${result.seo.path}`);

    const needDeploy = Boolean(job.autoDeploy);
    const needVerifyBuild = Boolean(job.verifyBuild && !needDeploy);

    // 非 PR 模式才会执行此段（PR 模式已在上方 return）
    if (needDeploy) {
      stage = 'deploy';
      const server = String(job.deployServer || readDeployServerFromEnv() || '').trim();
      if (!server) {
        throw new Error(
          '未配置部署服务器：请在后端配置 TEMPLATE_STUDIO_DEPLOY_SERVER，或在 deploy/web.env 设置 DEPLOY_SERVER'
        );
      }
      log('[4/4] 开始构建并自动部署前端（含新物料组件，约需 3-10 分钟）...');
      runNpmScript('deploy:local', ['--server', server]);
      result.deployed = true;
      result.needsDeploy = false;
      result.deploy = {
        attempted: true,
        success: true,
        server,
      };
      result.build = {
        attempted: true,
        success: true,
        mode: 'deploy-local',
      };
      log('[4/4] 前端构建并自动部署完成');
    } else if (needVerifyBuild) {
      stage = 'build';
      log('[4/4] 校验新物料可正常构建（npm run build:spa）...');
      runNpmScript('build:spa');
      result.verifyBuildPassed = true;
      result.needsDeploy = true;
      result.build = {
        attempted: true,
        success: true,
        mode: 'spa',
      };
      log('[4/4] 构建校验通过；当前未开启自动部署，模板保持待审核状态，部署前端后即可上架');
    } else {
      result.needsDeploy = true;
      log('[4/4] 已跳过构建/部署（当前任务未要求自动部署或构建校验）');
    }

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
        baseBranch: gitState.branch,
      };
    }
    try {
      fs.mkdirSync(path.dirname(args.result), { recursive: true });
      fs.writeFileSync(args.result, JSON.stringify(result, null, 2), 'utf8');
    } catch (_) {
      // ignore result write error
    }
    console.error(`[${stage}] 任务失败：${result.error}`);
    process.exitCode = 1;
  } finally {
    if (job.needNewMaterials) {
      if (pushed && gitState) {
        cleanupBuildArtifacts();
      } else if (gitState) {
        rollbackGitState(
          gitState,
          remoteBranchPushed ? gitState.prBranch : ''
        );
      }
    }
  }
}

main().catch((error) => {
  console.error(error?.stack || error?.message || String(error));
  process.exitCode = 1;
});
