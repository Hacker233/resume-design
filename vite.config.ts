import { ConfigEnv, defineConfig, loadEnv } from 'vite';
import type { UserConfig } from 'vite';
import { createVitePlugins } from './build/vite/plugin';
import { wrapperEnv } from './build/utils';
import autoprefixer from 'autoprefixer';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';
import path from 'path';
import chrome from 'puppeteer';
import express from 'express';
// import serveStatic from 'serve-static';
import templates from './public/static/templates.json';

const fs = require('fs');

export default defineConfig(async ({ command, mode }: ConfigEnv): Promise<UserConfig> => {
  const root = process.cwd();
  const isBuild = command === 'build';
  const env = loadEnv(mode, root);
  const viteEnv = wrapperEnv(env);
  const { VITE_OUTPUT_DIR } = viteEnv;
  // 必须在读取 .env 之后再判断环境，否则顶层 process.env 里还没有 VITE_ENV，
  // 会导致生产构建误开 sourcemap 并退回 esbuild 压缩。
  const isProduction = viteEnv.VITE_ENV === 'production';
  const isDev = !isProduction;

  console.log('Building in:', isBuild ? 'production' : 'development');
  console.log('Environment variables:', viteEnv);

  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      }
    },
    build: {
      sourcemap: isDev,
      outDir: VITE_OUTPUT_DIR,
      cssCodeSplit: false,
      reportCompressedSize: false,
      target: 'esnext',
      minify: isProduction ? 'terser' : 'esbuild',
      assetsInlineLimit: 4096,
      chunkSizeWarningLimit: 5000,
      assetsDir: 'static',
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia'],
            elementPlus: ['element-plus'],
            echarts: ['echarts'],
            wangeditor: ['@wangeditor/editor', '@wangeditor/editor-for-vue'],
            codemirror: ['codemirror', '@codemirror/lang-javascript', '@codemirror/lang-json'],
            lodash: ['lodash'],
            vendor: ['axios']
          },
          chunkFileNames: 'static/js/[name]-[hash].js',
          entryFileNames: 'static/js/[name]-[hash].js',
          assetFileNames: (chunkInfo) => {
            const extType = chunkInfo.name?.match(/\.(png|jpe?g|gif|svg)$/i)
              ? 'images'
              : chunkInfo.name?.match(/\.(woff2?|eot|ttf|otf)$/i)
                ? 'fonts'
                : chunkInfo.name?.match(/\.(mp4|webm|ogg|mp3|wav|flac|aac)$/i)
                  ? 'media'
                  : 'static';
            return `static/${extType}/[name]-[hash][extname]`;
          }
        },
        treeshake: true
      },
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
          passes: 3,
          dead_code: true,
          unused: true
        },
        mangle: {
          toplevel: true
        }
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "@/style/global.scss" as *;'
        }
      },
      postcss: {
        plugins: [
          // 统一使用项目根目录 .browserslistrc，不再单独声明 IE8 / Android 4 等过旧目标，
          // 避免 autoprefixer 的 IE grid 警告与冗余前缀
          autoprefixer()
        ]
      }
    },
    plugins: [
      ...(await createVitePlugins(viteEnv, isBuild)),
      ViteImageOptimizer({
        png: {
          quality: 65,
          compressionLevel: 9
        },
        jpeg: {
          quality: 65,
          progressive: true
        },
        webp: {
          quality: 65,
          lossless: false
        },
        avif: {
          quality: 65,
          lossless: false
        }
      }),
      {
        name: 'puppeteer-prerender',
        closeBundle: async () => {
          if (!isBuild) return;
          console.log('process.env.VITE_BUILD_MODE', process.env.VITE_BUILD_MODE);
          const buildMode = process.env.VITE_BUILD_MODE;
          if (buildMode !== 'ssr') return;
          // Vercel 构建环境没有安装无头浏览器依赖，且不需要 SSR 预渲染：
          // 直接输出 SPA 构建产物，避免 build:ssr 在 Vercel 上因 Puppeteer / 远程接口失败。
          if (process.env.VERCEL) {
            console.log('Vercel build detected: skip SSR prerender, output SPA build only.');
            return;
          }

          const app = express();
          const staticDir = path.resolve(__dirname, VITE_OUTPUT_DIR);

          // 先设置静态文件服务
          app.use(express.static(staticDir));

          // 然后设置SPA回退路由（修正后的写法）
          app.get(/^\/(?!api).*/, (req, res) => {
            res.sendFile(path.join(staticDir, 'index.html'));
          });

          // 注意：后端 CORS 白名单只允许 http://localhost:5137，因此这里必须保持该 origin，
          // 否则预渲染页面的接口请求会被浏览器拦截，导致模板内容为空、首页友链缺失。
          const port = Number(process.env.PRERENDER_PORT) || 5137;
          const server = await new Promise<import('http').Server>((resolve, reject) => {
            const s = app.listen(port, '0.0.0.0', () => resolve(s));
            s.on('error', reject);
          });
          const baseUrl = `http://localhost:${port}`;
          console.log(`Prerender server running at ${baseUrl}`);

          let browser: Awaited<ReturnType<typeof chrome.launch>> | undefined;
          try {
            console.log('Starting Puppeteer prerender for templates...');
            browser = await chrome.launch({
              headless: true,
              args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const outputPath = path.resolve(__dirname, VITE_OUTPUT_DIR);
            const templateDir = path.join(outputPath, 'template');
            const seoRoutes: string[] = [];

            if (!fs.existsSync(templateDir)) {
              fs.mkdirSync(templateDir, { recursive: true });
            }

            // 预渲染期间所有页面共享这些接口的响应结果，避免 111 个模板页重复请求触发后端
            // 每 IP 每分钟 500 次的限流；访问量统计接口在预渲染时直接返回成功，避免虚增浏览量。
            const PRERENDER_SKIPPED_API_PATHS = new Set(['/huajian/common/addWebsiteViews']);
            const PRERENDER_CACHEABLE_API_PATHS = new Set([
              '/huajian/common/getWebsiteConfig',
              '/huajian/common/templateList',
              '/huajian/common/getVXQunListUnauth',
              '/huajian/common/getLinksList',
              '/huajian/common/getIndexMenuList',
              '/huajian/common/getTodayAttendancePersonTotal',
              '/huajian/common/getMembershipConfigsByUser'
            ]);
            const prerenderApiCache = new Map<string, { body: string; contentType: string }>();
            const getUrlPathname = (url: string) => {
              try {
                return new URL(url).pathname;
              } catch {
                return '';
              }
            };
            const isPrerenderSkippedApi = (url: string) =>
              PRERENDER_SKIPPED_API_PATHS.has(getUrlPathname(url));
            const isPrerenderCacheableApi = (url: string) =>
              PRERENDER_CACHEABLE_API_PATHS.has(getUrlPathname(url));

            const buildCorsHeaders = (request: import('puppeteer').HTTPRequest, contentType: string) => {
              const origin = request.headers()['origin'] || baseUrl;
              return {
                'Access-Control-Allow-Origin': origin,
                'Access-Control-Allow-Credentials': 'true',
                'Content-Type': contentType,
                'Cache-Control': 'no-store'
              };
            };

            const attachPrerenderRequestInterception = async (page: import('puppeteer').Page) => {
              await page.setRequestInterception(true);
              page.on('request', (request) => {
                const url = request.url();
                if (url.includes('iconfont.js')) {
                  request.abort().catch(() => {});
                  return;
                }
                if (isPrerenderSkippedApi(url)) {
                  request
                    .respond({
                      status: 200,
                      headers: buildCorsHeaders(request, 'application/json; charset=utf-8'),
                      body: JSON.stringify({ status: 200, message: '查询成功', data: null })
                    })
                    .catch(() => {});
                  return;
                }
                if (request.method() === 'GET' && isPrerenderCacheableApi(url)) {
                  const cached = prerenderApiCache.get(url);
                  if (cached) {
                    request
                      .respond({
                        status: 200,
                        headers: buildCorsHeaders(request, cached.contentType),
                        body: cached.body
                      })
                      .catch(() => {});
                    return;
                  }
                }
                request.continue().catch(() => {});
              });
              page.on('response', (response) => {
                const url = response.url();
                if (
                  response.status() !== 200 ||
                  !isPrerenderCacheableApi(url) ||
                  prerenderApiCache.has(url)
                ) {
                  return;
                }
                response
                  .text()
                  .then((body) => {
                    if (!prerenderApiCache.has(url)) {
                      const contentType =
                        response.headers()['content-type'] || 'application/json; charset=utf-8';
                      prerenderApiCache.set(url, { body, contentType });
                    }
                  })
                  .catch(() => {});
              });
            };

            // ============= 新增的sitemap预渲染部分 =============
            console.log('Prerendering sitemap page...');
            const sitemapPage = await browser!.newPage();

            // 设置请求拦截、缓存与预渲染跳过规则
            await attachPrerenderRequestInterception(sitemapPage);

            // 设置视口（与现有逻辑一致）
            await sitemapPage.setViewport({
              width: 1920,
              height: 1080,
              deviceScaleFactor: 1,
              isMobile: false,
              hasTouch: false,
              isLandscape: false
            });

            try {
              // 访问sitemap路由（等待关键内容渲染完成即可，不再等待所有图片/字体请求）
              await sitemapPage.goto(`${baseUrl}/sitemap`, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
              });
              await sitemapPage
                .waitForFunction(() => document.querySelectorAll('.friend-link').length > 0, {
                  timeout: 30000,
                  // 默认的 raf 轮询在后台标签页会被浏览器节流/暂停，并发预渲染时必须用定时轮询
                  polling: 500
                })
                .catch(() => console.warn('Sitemap friend links not detected before timeout'));
              await sitemapPage
                .waitForNetworkIdle({ idleTime: 300, timeout: 10000 })
                .catch(() => {});

              // 获取处理后的HTML（移除预渲染期间产生的临时消息提示）
              const sitemapHtml = await sitemapPage.evaluate(() => {
                document.querySelectorAll('.el-message').forEach((el) => el.remove());
                return document.documentElement.outerHTML;
              });

              // 插入 native-events.js 脚本
              const sitemapInjectedScriptTag = '<script src="/static/native-events.js"></script>';
              const sitemapModifiedHtml = sitemapHtml
                .replace('</body>', `${sitemapInjectedScriptTag}</body>`);

              // 保存到dist根目录
              fs.writeFileSync(path.join(outputPath, 'sitemap.html'), sitemapModifiedHtml, {
                encoding: 'utf-8'
              });

              console.log('Sitemap prerendered successfully');
            } catch (err) {
              console.error('Error prerendering sitemap:', err);
            } finally {
              await sitemapPage.close();
            }
            // ============= 新增部分结束 =============

            // 在线制作模版预渲染（并发渲染，缩短构建时间）
            const idList = templates;
            const concurrency = Math.max(
              1,
              Math.min(4, Number(process.env.PRERENDER_CONCURRENCY) || 4, idList.length || 1)
            );
            console.log(`Prerendering ${idList.length} templates with concurrency ${concurrency}...`);

            const prerenderTemplate = async (i: number) => {
              const id = idList[i].id;
              const pageName = idList[i].page;
              const templateTitle = idList[i].title;

              // 获取当前模板的SEO信息
              const templateData = idList[i];
              const seoInfo: any = templateData.seo || {};

              console.log(`Prerendering template for id: ${id}`);

              // 预渲染依赖外部接口，偶发网络波动/限流时自动重试，重试仍失败则让构建失败
              const maxAttempts = 4;
              let lastError: unknown;
              for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                const page = await browser!.newPage();
                try {
                  // 设置请求拦截、缓存与预渲染跳过规则
                  await attachPrerenderRequestInterception(page);

                  // 设置视口为常见的桌面端尺寸（推荐）
                  await page.setViewport({
                    width: 1920,
                    height: 1080,
                    deviceScaleFactor: 1,
                    isMobile: false,
                    hasTouch: false,
                    isLandscape: false
                  });

                  // 方法1：直接访问动态路由
                  await page.goto(`${baseUrl}/resumedetail/${id}`, {
                    waitUntil: 'domcontentloaded',
                    timeout: 60000
                  });
                  // 等待简历数据与友链真正渲染完成，比 networkidle0 更快也更准确
                  const readyHandle = await page.waitForFunction(
                    () => {
                      if (document.querySelector('.el-message--error')) return 'error';
                      const content = document.querySelector('[data-template-id]');
                      const hasContent =
                        !!content && !!content.getAttribute('data-template-id');
                      const hasLinks = document.querySelectorAll('.friend-link').length > 0;
                      const hasLoadingMask = !!document.querySelector('.el-loading-mask');
                      return hasContent && hasLinks && !hasLoadingMask ? 'ready' : false;
                    },
                    {
                      timeout: 20000,
                      // 并发时多个页面共享同一个浏览器，后台页面 rAF 会被节流，必须用定时轮询
                      polling: 500
                    }
                  );
                  const readyState = await readyHandle.jsonValue();
                  await readyHandle.dispose();
                  if (readyState !== 'ready') {
                    throw new Error(`页面出现错误提示或渲染失败 (${String(readyState)})`);
                  }
                  await page
                    .waitForNetworkIdle({ idleTime: 300, timeout: 10000 })
                    .catch(() => {});

                  // 获取处理后的HTML（移除预渲染期间产生的临时消息提示）
                  const html = await page.evaluate(() => {
                    document.querySelectorAll('.el-message').forEach((el) => el.remove());
                    return document.documentElement.outerHTML;
                  });

                  // 插入 native-events.js 脚本
                  const injectedScriptTag = '<script src="/static/native-events.js"></script>';

                  // SEO优化 - 使用预生成的SEO信息
                  const title = `${templateTitle} - 免费简历模板在线制作与下载 | 猫步简历`;
                  const description = seoInfo.description || `${templateTitle} - 猫步简历提供的专业简历模板，助力您的求职之路`;
                  const keywords = seoInfo.keywords || `${templateTitle},简历模板,专业简历,求职简历,猫步简历`;
                  const canonicalUrl = seoInfo.canonicalUrl || `https://maobucv.com/template/${id}`;
                  const imageUrl = seoInfo.imageUrl || 'https://maobucv.com/static/images/logo-maobu-Cs7LMwDk.png';

                  // 结构化数据
                  const schemaData = {
                    "@context": "https://schema.org",
                    "@type": ["WebPage", "ItemPage"],
                    "name": title,
                    "description": description,
                    "url": canonicalUrl,
                    "primaryImageOfPage": {
                      "@type": "ImageObject",
                      "url": imageUrl
                    },
                    "isPartOf": {
                      "@type": "WebSite",
                      "name": "猫步简历",
                      "url": "https://maobucv.com/"
                    },
                    "mainEntityOfPage": {
                      "@type": "WebPage",
                      "@id": canonicalUrl
                    },
                    "breadcrumb": {
                      "@type": "BreadcrumbList",
                      "itemListElement": [
                        {
                          "@type": "ListItem",
                          "position": 1,
                          "name": "首页",
                          "item": "https://maobucv.com/"
                        },
                        {
                          "@type": "ListItem",
                          "position": 2,
                          "name": "简历模板",
                          "item": "https://maobucv.com/resume"
                        },
                        {
                          "@type": "ListItem",
                          "position": 3,
                          "name": templateTitle
                        }
                      ]
                    }
                  };

                  // 社交分享标签
                  const socialTags = `
                    <meta property="og:title" content="${title}">
                    <meta property="og:description" content="${description}">
                    <meta property="og:url" content="${canonicalUrl}">
                    <meta property="og:type" content="website">
                    <meta property="og:image" content="${imageUrl}">
                    <meta name="twitter:card" content="summary_large_image">
                    <meta name="twitter:title" content="${title}">
                    <meta name="twitter:description" content="${description}">
                    <meta name="twitter:image" content="${imageUrl}">
                  `;

                  // 修改HTML
                  let modifiedHtml = html
                    // 修改标题
                    .replace(/<title>.*<\/title>/, `<title>${title}</title>`)
                    // 修改描述
                    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${description}">`)
                    // 修改关键词
                    .replace(/<meta name="keywords" content="[^"]*">/, `<meta name="keywords" content="${keywords}">`)
                    // 修改规范链接
                    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canonicalUrl}">`)
                    // 替换结构化数据
                    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(schemaData)}</script>`)
                    // 移除页面组件生成的 OG/Twitter 标签，避免与下方统一注入重复
                    .replace(/<meta (?:property|name)="(?:og:[^"]+|twitter:[^"]+)"[^>]*>\s*/g, '')
                    // 添加社交分享标签
                    .replace('</head>', `${socialTags}</head>`)
                    // 插入脚本
                    .replace('</body>', `${injectedScriptTag}</body>`);

                  // 保存文件
                  fs.writeFileSync(path.join(templateDir, pageName), modifiedHtml, {
                    encoding: 'utf-8'
                  });

                  console.log(`Template ${i + 1} prerendered successfully`);
                  return;
                } catch (err) {
                  lastError = err;
                  const message = err instanceof Error ? err.message : String(err);
                  console.warn(
                    `Template ${id} attempt ${attempt}/${maxAttempts} failed: ${message.slice(0, 200)}`
                  );
                } finally {
                  await page.close();
                }
                if (attempt < maxAttempts) {
                  await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
                }
              }
              throw new Error(
                `Template ${id} (${pageName}) failed after ${maxAttempts} attempts: ${
                  lastError instanceof Error ? lastError.message : String(lastError)
                }`
              );
            };

            let nextIndex = 0;
            const workers = Array.from({ length: concurrency }, async () => {
              while (true) {
                const i = nextIndex++;
                if (i >= idList.length) return;
                await prerenderTemplate(i);
              }
            });
            await Promise.all(workers);

            // ============= 程序化 SEO 页面预渲染（岗位简历范文 / 行业与岗位模板专题） =============
            const seoIndexPath = path.resolve(__dirname, 'src/static/seo/index.json');
            if (fs.existsSync(seoIndexPath)) {
              const seoIndex = JSON.parse(fs.readFileSync(seoIndexPath, 'utf-8'));
              seoRoutes.push('/resume-examples/', '/resume-templates/');
              for (const role of seoIndex.roles || []) {
                seoRoutes.push(`/resume-examples/${role.id}/`);
                for (const level of seoIndex.levels || []) {
                  if (level.slug === 'mid') continue;
                  seoRoutes.push(`/resume-examples/${role.id}/${level.slug}/`);
                }
                seoRoutes.push(`/resume-templates/${role.industryId}/${role.id}/`);
              }
              for (const industry of seoIndex.industries || []) {
                seoRoutes.push(`/resume-templates/${industry.id}/`);
              }
              console.log(
                `Prerendering ${seoRoutes.length} programmatic SEO pages with concurrency 4...`
              );
              let seoNextIndex = 0;
              const seoConcurrency = Math.max(
                1,
                Math.min(4, Number(process.env.PRERENDER_CONCURRENCY) || 4, seoRoutes.length)
              );
              const prerenderSeoWorker = async () => {
                const page = await browser!.newPage();
                await attachPrerenderRequestInterception(page);
                await page.setViewport({
                  width: 1440,
                  height: 900,
                  deviceScaleFactor: 1,
                  isMobile: false,
                  hasTouch: false,
                  isLandscape: false
                });
                try {
                  while (true) {
                    const index = seoNextIndex++;
                    if (index >= seoRoutes.length) break;
                    const routePath = seoRoutes[index];
                    await page.goto(`${baseUrl}${routePath}`, {
                      waitUntil: 'domcontentloaded',
                      timeout: 60000
                    });
                    await page.waitForFunction(
                      (expectedPath) => {
                        const el = document.querySelector('[data-seo-page="ready"]');
                        if (!el) return false;
                        if (el.getAttribute('data-seo-path') !== expectedPath) return false;
                        if (el.getAttribute('data-seo-ready') === 'false') return false;
                        if (!document.querySelector('h1')) return false;
                        if (!document.querySelector('script#seo-jsonld')) return false;
                        return document.title.includes('| 猫步简历');
                      },
                      { timeout: 30000, polling: 200 },
                      routePath
                    );
                    const html = await page.evaluate(() => {
                      document.querySelectorAll('.el-message').forEach((el) => el.remove());
                      return '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
                    });
                    const injectedSeoScript = '<script src="/static/native-events.js"></script>';
                    const finalHtml = html.includes('native-events.js')
                      ? html
                      : html.replace('</body>', `${injectedSeoScript}</body>`);
                    const relativeDir = routePath.replace(/^\/|\/$/g, '');
                    const targetDir = path.join(outputPath, relativeDir);
                    fs.mkdirSync(targetDir, { recursive: true });
                    fs.writeFileSync(path.join(targetDir, 'index.html'), finalHtml, 'utf-8');
                  }
                } finally {
                  await page.close();
                }
              };
              await Promise.all(
                Array.from({ length: seoConcurrency }, () => prerenderSeoWorker())
              );
              console.log(`SEO pages prerendered successfully (${seoRoutes.length})`);
            } else {
              console.warn('SEO index data not found, skip SEO pages prerender');
            }

            // 首页预渲染：统一使用项目依赖的现代 Puppeteer（与模板页同一浏览器），
            // 不再使用 vite-plugin-prerender 自带的老 puppeteer@1.20，避免 Docker 中
            // 旧协议驱动 Alpine 新版 Chromium 导致接口请求失败、页面残留 Network Error。
            // 必须在模板页渲染并保存完成后再写回 index.html，避免模板页 SPA fallback
            // 读取到首页预渲染产生的临时 DOM 节点。
            console.log('Prerendering homepage...');
            const indexPath = path.join(outputPath, 'index.html');
            const baseIndexHtml = fs.readFileSync(indexPath, 'utf-8');
            const dataPath = path.resolve(__dirname, '.temp/prerender-data.json');
            let footerHtml = '';
            if (fs.existsSync(dataPath)) {
              try {
                const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
                footerHtml = data.FOOTER_HTML || '';
              } catch (err) {
                console.warn('Failed to parse prerender-data.json:', err);
              }
            }

            let homeHtml = '';
            const homePage = await browser!.newPage();
            try {
              await attachPrerenderRequestInterception(homePage);
              await homePage.setViewport({
                width: 1920,
                height: 1080,
                deviceScaleFactor: 1,
                isMobile: false,
                hasTouch: false,
                isLandscape: false
              });
              await homePage.goto(`${baseUrl}/`, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
              });
              await homePage
                .waitForFunction(
                  () =>
                    document.querySelectorAll('.friend-links-list .friend-link').length > 0,
                  { timeout: 30000, polling: 500 }
                )
                .catch(() => console.warn('Homepage friend links not detected before timeout'));
              await homePage
                .waitForNetworkIdle({ idleTime: 300, timeout: 10000 })
                .catch(() => {});
              homeHtml = await homePage.evaluate(() => {
                document.querySelectorAll('.el-message').forEach((el) => el.remove());
                return '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
              });
            } catch (err) {
              console.error('Error prerendering homepage:', err);
            } finally {
              await homePage.close();
            }

            const friendLinkPattern = /class="[^"]*\bfriend-link\b[^"]*"/;
            const hasHomeFriendLinks = friendLinkPattern.test(homeHtml);
            if (!homeHtml || !hasHomeFriendLinks || homeHtml.includes('Network Error')) {
              if (footerHtml && baseIndexHtml.includes('<div id="footer"></div>')) {
                homeHtml = baseIndexHtml.replace('<div id="footer"></div>', footerHtml);
                console.warn(
                  'Homepage prerender fallback: injected static FOOTER_HTML into index.html'
                );
              } else if (baseIndexHtml && !hasHomeFriendLinks) {
                homeHtml = baseIndexHtml;
                console.warn('Homepage prerender fallback: using base index.html');
              }
            }
            fs.writeFileSync(indexPath, homeHtml, 'utf-8');
            console.log('Homepage prerendered successfully');

            // 构建产物校验：任何一项不通过都直接让构建失败，避免发布残缺或带错误提示的页面
            const problems: string[] = [];
            if (!friendLinkPattern.test(homeHtml)) {
              problems.push('index.html 缺少友链');
            }
            if (homeHtml.includes('Network Error') || homeHtml.includes('el-message--error')) {
              problems.push('index.html 含预渲染错误提示');
            }
            if (homeHtml.includes('<div id="footer"></div>')) {
              problems.push('index.html 的 footer 占位符未替换');
            }
            const sitemapPath = path.join(outputPath, 'sitemap.html');
            if (!fs.existsSync(sitemapPath)) {
              problems.push('sitemap.html 未生成');
            } else {
              const sitemapHtml = fs.readFileSync(sitemapPath, 'utf-8');
              if (!friendLinkPattern.test(sitemapHtml)) problems.push('sitemap.html 缺少友链');
              if (sitemapHtml.includes('Network Error') || sitemapHtml.includes('el-message--error')) {
                problems.push('sitemap.html 含预渲染错误提示');
              }
            }
            const generatedTemplates = fs
              .readdirSync(templateDir)
              .filter((name) => /^template-\d+\.html$/.test(name));
            if (generatedTemplates.length !== idList.length) {
              problems.push(
                `模板页数量不匹配（期望 ${idList.length}，实际 ${generatedTemplates.length}）`
              );
            }
            const missingTemplates = idList
              .map((item) => item.page)
              .filter((name) => !generatedTemplates.includes(name));
            if (missingTemplates.length) {
              problems.push(
                `缺少模板页: ${missingTemplates.slice(0, 5).join(', ')}${
                  missingTemplates.length > 5 ? ` 等 ${missingTemplates.length} 个` : ''
                }`
              );
            }
            for (const name of generatedTemplates) {
              const templateHtml = fs.readFileSync(path.join(templateDir, name), 'utf-8');
              if (!friendLinkPattern.test(templateHtml)) problems.push(`${name} 友链未渲染`);
              if (!/data-template-id="[^"]+"/.test(templateHtml)) {
                problems.push(`${name} 简历内容为空`);
              }
              if (templateHtml.includes('el-loading-mask')) {
                problems.push(`${name} 仍有加载中遮罩（数据未加载完成）`);
              }
              if (
                templateHtml.includes('Network Error') ||
                templateHtml.includes('el-message--error')
              ) {
                problems.push(`${name} 含预渲染错误提示`);
              }
              if (problems.length >= 10) break;
            }
            if (seoRoutes.length) {
              const missingSeoPages = seoRoutes.filter((routePath) => {
                const filePath = path.join(
                  outputPath,
                  routePath.replace(/^\/|\/$/g, ''),
                  'index.html'
                );
                return !fs.existsSync(filePath);
              });
              if (missingSeoPages.length) {
                problems.push(`缺少程序化 SEO 页面：${missingSeoPages.slice(0, 5).join(', ')}`);
              }
              for (const sampleRoute of [
                '/resume-examples/',
                '/resume-examples/frontend/',
                '/resume-examples/frontend/entry/',
                '/resume-templates/internet/frontend/',
                '/resume-templates/internet/'
              ]) {
                const filePath = path.join(
                  outputPath,
                  sampleRoute.replace(/^\/|\/$/g, ''),
                  'index.html'
                );
                if (!fs.existsSync(filePath)) continue;
                const seoHtml = fs.readFileSync(filePath, 'utf-8');
                if (!/<h1[\s>]/.test(seoHtml)) {
                  problems.push(`${sampleRoute} 缺少 H1 内容`);
                }
                if (
                  !seoHtml.includes('application/ld+json') ||
                  !seoHtml.includes('data-seo-ready="true"')
                ) {
                  problems.push(`${sampleRoute} 缺少结构化数据或未渲染完成`);
                }
                if (
                  seoHtml.includes('正在加载简历范文') ||
                  seoHtml.includes('Network Error') ||
                  seoHtml.includes('el-message--error')
                ) {
                  problems.push(`${sampleRoute} 含加载中或错误状态`);
                }
              }
            }
            if (problems.length) {
              throw new Error(`Prerender validation failed: ${problems.join('; ')}`);
            }
            console.log(
              `Prerender validation passed (${generatedTemplates.length} templates, homepage with friend links)`
            );
          } catch (err) {
            console.error('Prerender failed:', err);
            throw err;
          } finally {
            if (browser) await browser.close();
            server.closeAllConnections?.();
            await new Promise<void>((resolve) => {
              server.close(() => {
                console.log('Prerender server closed');
                resolve();
              });
            });
          }
        }
      }
    ],
    esbuild: {
      logOverride: { 'this-is-undefined-in-esm': 'silent' }
    },
    server: {
      port: 8888,
      host: '0.0.0.0',
      open: !process.env.CI && !process.env.TEMPLATE_STUDIO_HEADLESS,
      hmr: true,
      proxy: {
        '/api': {
          target: 'your https address',
          changeOrigin: true,
          rewrite: (path: string) => path.replace(/^\/api/, '')
        }
      }
    }
  };
});
