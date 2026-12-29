// generate-prerender-data.ts

import fs from 'fs';
import path from 'path';
import axios from 'axios'; // 需要安装 axios，或者改成你用的请求库

// 兼容 ESModule 的 __dirname 获取
const __dirname = path.resolve(); // ✅ 直接使用 Node.js 的 __dirname

const API_BASE = process.env.PRERENDER_API_BASE || 'https://maobucv.com';
const REQUEST_TIMEOUT = Number(process.env.PRERENDER_API_TIMEOUT) || 15000;

async function getWithRetry(url: string, params: Record<string, any>, retries = 3) {
  let lastError: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await axios.get(url, { params, timeout: REQUEST_TIMEOUT });
      return res.data;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    }
  }
  throw lastError;
}

// 请求获取无需权限微信群列表
async function getVXQunListUnauthAsync(params = { page: 1, limit: 100 }) {
  try {
    return await getWithRetry(`${API_BASE}/huajian/common/getVXQunListUnauth`, params);
  } catch (error) {
    console.error('请求微信群列表失败:', error);
    return { data: [] };
  }
}

// 请求获取友链列表
async function getLinksListAsync(params = { page: 1, limit: 100 }) {
  try {
    return await getWithRetry(`${API_BASE}/huajian/common/getLinksList`, params);
  } catch (error) {
    console.error('请求友链列表失败:', error);
    return { data: { list: [] } };
  }
}

const writeDataToFile = (data: any) => {
  const tempDir = path.resolve(__dirname, '.temp');
  const filePath = path.resolve(tempDir, 'prerender-data.json');

  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  console.log('✅ prerender-data.json 写入成功:', filePath);
};

// generate-prerender-data.ts
const generateFooterHtml = (vxquns = [], links = []) => {
  // 关键 CSS：与 src/components/FooterCom/FooterCom.vue 保持同一套结构和移动端规则
  const criticalCSS = `
    <style>
      .global-footer {
        background-color: #2a2a2a;
        color: #e0e0e0;
        padding: 40px 0 10px 0;
        font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
      }

      .global-footer .footer-content {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 15px;
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 15px 15px;
      }

      .global-footer .footer-section {
        min-width: 150px;
        margin-bottom: 0;
        padding: 0 5px;
      }

      .global-footer .footer-section .section-title {
        color: #ffffff;
        font-size: 16px;
        font-weight: 600;
        margin: 0 0 10px;
        position: relative;
        padding-bottom: 5px;
      }

      .global-footer .footer-section .section-title::after {
        content: '';
        position: absolute;
        left: 0;
        bottom: 0;
        width: 30px;
        height: 2px;
        background: linear-gradient(90deg, #4caf50, #8bc34a);
      }

      .global-footer .contact-section .qr-codes {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        min-height: 120px;
      }

      .global-footer .contact-section .qr-item {
        text-align: center;
        width: 100px;
      }

      .global-footer .contact-section .qr-image {
        width: 100px;
        height: 100px;
        border-radius: 5px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: linear-gradient(90deg, #3a3a3a 0%, #2e2e2e 50%, #3a3a3a 100%);
        aspect-ratio: 1 / 1;
        object-fit: cover;
      }

      .global-footer .contact-section .qr-title {
        margin: 5px 0 0;
        font-size: 14px;
        color: #b0b0b0;
      }

      .global-footer .social-links,
      .global-footer .product-links,
      .global-footer .sitemap-links {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .global-footer .social-links li,
      .global-footer .product-links li,
      .global-footer .sitemap-links li {
        margin-bottom: 8px;
      }

      .global-footer .social-links a,
      .global-footer .product-links a,
      .global-footer .sitemap-link {
        display: flex;
        align-items: center;
        color: #b0b0b0;
        text-decoration: none;
        font-size: 14px;
      }

      .global-footer .social-links i,
      .global-footer .product-links i,
      .global-footer .sitemap-link i {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        margin-right: 6px;
        font-style: normal;
      }

      .global-footer .icon-bilibili::before { content: '📺'; }
      .global-footer .icon-juejin::before { content: '🔍'; }
      .global-footer .icon-zhihu::before { content: '❓'; }
      .global-footer .icon-product::before { content: '🔗'; }
      .global-footer .icon-sitemap::before { content: '🗺️'; }

      .global-footer .friend-links-section {
        background-color: rgba(0, 0, 0, 0.1);
        padding: 10px 0;
        border-top: 1px solid rgba(255, 255, 255, 0.05);
      }

      .global-footer .friend-links-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 15px;
      }

      .global-footer .friend-links-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .global-footer .friend-links-title {
        color: #b0b0b0;
        font-size: 14px;
        font-weight: 500;
      }

      .global-footer .apply-btn {
        background: rgba(76, 175, 80, 0.1);
        border: 1px solid rgba(76, 175, 80, 0.3);
        color: #4caf50;
        padding: 4px 10px;
        border-radius: 14px;
        font-size: 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .global-footer .apply-btn .icon-apply::before {
        content: '+';
        font-style: normal;
      }

      .global-footer .friend-links-list {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }

      .global-footer .friend-link {
        color: #8d8d8d;
        font-size: 13px;
        text-decoration: none;
      }

      .global-footer .link-separator {
        color: #555;
        font-size: 11px;
        user-select: none;
      }

      .global-footer .footer-bottom {
        max-width: 1200px;
        margin: 0 auto;
        padding: 10px 15px;
        text-align: center;
      }

      .global-footer .footer-bottom .divider {
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
        margin-bottom: 10px;
      }

      .global-footer .footer-bottom .copyright {
        color: #757575;
        font-size: 12px;
        margin-bottom: 5px;
      }

      .global-footer .footer-bottom .icp a {
        color: #757575;
        font-size: 14px;
        text-decoration: none;
      }

      .global-footer .certificate-entry {
        display: flex;
        justify-content: center;
        margin: 0 0 14px;
      }

      .global-footer .certificate-badge {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        max-width: 100%;
        padding: 6px 12px 6px 8px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.05);
        color: #d7dde3;
        text-decoration: none;
        transition: border-color 0.25s ease, background-color 0.25s ease, transform 0.25s ease;
      }

      .global-footer .certificate-badge:hover {
        border-color: rgba(76, 175, 80, 0.65);
        background: rgba(76, 175, 80, 0.1);
        transform: translateY(-1px);
      }

      .global-footer .certificate-thumb {
        flex: 0 0 auto;
        width: 40px;
        height: 54px;
        object-fit: cover;
        object-position: top center;
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 4px;
        background: #fff;
      }

      .global-footer .certificate-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        text-align: left;
      }

      .global-footer .certificate-title {
        color: #fff;
        font-size: 13px;
        font-weight: 600;
        line-height: 1.35;
        white-space: nowrap;
      }

      .global-footer .certificate-subtitle {
        color: #9aa4ae;
        font-size: 11px;
        line-height: 1.3;
        white-space: nowrap;
      }

      .global-footer .certificate-action {
        flex: 0 0 auto;
        padding: 3px 8px;
        border-radius: 12px;
        background: rgba(76, 175, 80, 0.14);
        color: #8fd19e;
        font-size: 12px;
        line-height: 1.4;
        white-space: nowrap;
      }

      @media screen and (max-width: 768px) {
        .global-footer .certificate-entry {
          margin-bottom: 12px;
          padding: 0 4px;
        }

        .global-footer .certificate-badge {
          width: 100%;
          max-width: 340px;
          gap: 8px;
          padding: 6px 10px;
        }

        .global-footer .certificate-thumb {
          width: 34px;
          height: 46px;
        }

        .global-footer .certificate-title {
          font-size: 12px;
        }

        .global-footer .certificate-subtitle {
          font-size: 10px;
        }

        .global-footer .certificate-action {
          padding: 3px 6px;
          font-size: 11px;
        }
      }

      @media screen and (max-width: 900px) {
        .global-footer {
          padding: 32px 0 10px 0;
        }

        .global-footer .footer-content {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px 16px;
          max-width: 760px;
          padding: 0 16px 20px;
        }

        .global-footer .footer-section {
          min-width: 0;
          padding: 0;
        }

        .global-footer .contact-section {
          grid-column: 1 / -1;
        }

        .global-footer .contact-section .qr-codes {
          justify-content: center;
          gap: 12px;
          min-height: 0;
        }

        .global-footer .contact-section .qr-item {
          flex-shrink: 0;
        }

        .global-footer .friend-links-section {
          padding: 12px 0;
        }

        .global-footer .friend-links-container {
          padding: 0 16px;
        }
      }

      @media screen and (max-width: 600px) {
        .global-footer {
          padding: 24px 0 10px 0;
        }

        .global-footer .footer-content {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px 14px;
          max-width: none;
          padding: 0 16px 18px;
        }

        .global-footer .footer-section .section-title {
          font-size: 15px;
          margin-bottom: 10px;
          padding-bottom: 6px;
        }

        .global-footer .contact-section .qr-codes {
          gap: 10px;
        }

        .global-footer .contact-section .qr-item {
          width: calc((100% - 30px) / 4);
          max-width: 80px;
          min-width: 0;
        }

        .global-footer .contact-section .qr-image {
          width: 100%;
          height: auto;
          aspect-ratio: 1 / 1;
        }

        .global-footer .contact-section .qr-title {
          margin-top: 6px;
          font-size: 12px;
          line-height: 1.3;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .global-footer .social-links li,
        .global-footer .product-links li {
          margin-bottom: 7px;
        }

        .global-footer .social-links a,
        .global-footer .product-links a {
          font-size: 13px;
        }

        .global-footer .sitemap-section {
          grid-column: 1 / -1;
        }

        .global-footer .sitemap-links {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 20px;
        }

        .global-footer .sitemap-links li {
          margin-bottom: 0;
        }

        .global-footer .sitemap-link {
          font-size: 13px;
        }

        .global-footer .friend-links-header {
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 10px;
        }

        .global-footer .friend-links-list {
          gap: 6px 10px;
          line-height: 1.7;
        }

        .global-footer .friend-link {
          font-size: 12px;
        }

        .global-footer .link-separator {
          display: none;
        }

        .global-footer .footer-bottom {
          padding: 10px 16px 0;
        }

        .global-footer .footer-bottom .copyright {
          font-size: 11px;
          line-height: 1.6;
          margin-bottom: 4px;
        }

        .global-footer .footer-bottom .icp a {
          font-size: 12px;
        }
      }
    </style>
  `;

  const vxQunHtml = vxquns
    .map(
      (item: any) => `
      <div class="qr-item">
        <img class="qr-image" src="${item.qr_code || item.qrcode || ''}" alt="${
        item.name || ''
      } 二维码" title="扫描二维码添加 ${item.name || ''}" loading="lazy" />
        <p class="qr-title">${item.name || ''}</p>
      </div>
    `
    )
    .join('\n');

  const filteredLinks = links.filter((item: any) => item.audit === 1);
  const linksHtml = filteredLinks
    .map(
      (item: any, index: number) => `
      <a class="friend-link" href="${item.link || item.url || '#'}" target="_blank" rel="noopener noreferrer">${
        item.name || ''
      }</a>${index < filteredLinks.length - 1 ? '<span class="link-separator">|</span>' : ''}
    `
    )
    .join('\n');

  return `
    ${criticalCSS}
    <footer class="global-footer" id="global-footer-box">
      <div class="footer-content">
        <div class="footer-section contact-section">
          <h3 class="section-title">联系我们</h3>
          <div class="qr-codes">${vxQunHtml}</div>
        </div>
        <div class="footer-section social-section">
          <h3 class="section-title">社交平台</h3>
          <ul class="social-links">
            <li><a href="https://space.bilibili.com/493520625" target="_blank" rel="noopener noreferrer"><i class="icon-bilibili"></i> 哔哩哔哩</a></li>
            <li><a href="https://juejin.cn/user/3034307822112798" target="_blank" rel="noopener noreferrer"><i class="icon-juejin"></i> 稀土掘金</a></li>
            <li><a href="https://www.zhihu.com/people/luhongquan" target="_blank" rel="noopener noreferrer"><i class="icon-zhihu"></i> 个人知乎</a></li>
          </ul>
        </div>
        <div class="footer-section product-section">
          <h3 class="section-title">关联产品</h3>
          <ul class="product-links">
            <li><a href="https://nav.maobucv.com" target="_blank" rel="noopener noreferrer"><i class="icon-product"></i> 猫步导航</a></li>
            <li><a href="https://tools.maobucv.com" target="_blank" rel="noopener noreferrer"><i class="icon-product"></i> 猫步工具箱</a></li>
            <li><a href="https://joblife.cn" target="_blank" rel="noopener noreferrer"><i class="icon-product"></i> 薪导航</a></li>
          </ul>
        </div>
        <div class="footer-section sitemap-section">
          <h3 class="section-title">网站地图</h3>
          <ul class="sitemap-links">
            <li><a href="https://maobucv.com/articles/" class="sitemap-link"><i class="icon-sitemap"></i> 求职攻略</a></li>
            <li><a href="https://maobucv.com/deployDoc" class="sitemap-link"><i class="icon-sitemap"></i> 项目文档</a></li>
            <li><a href="https://maobucv.com/resume-examples/" class="sitemap-link"><i class="icon-sitemap"></i> 岗位简历范文</a></li>
            <li><a href="https://maobucv.com/resume-templates/" class="sitemap-link"><i class="icon-sitemap"></i> 简历模板专题</a></li>
            <li><a href="https://maobucv.com/aiDiagnosticCV" class="sitemap-link"><i class="icon-sitemap"></i> AI 简历诊断</a></li>
            <li><a href="https://maobucv.com/sitemap.xml" class="sitemap-link"><i class="icon-sitemap"></i> 站点地图</a></li>
            <li><a href="https://maobucv.com/sitemap.html" class="sitemap-link"><i class="icon-sitemap"></i> 全站导航</a></li>
          </ul>
        </div>
      </div>
      <div class="friend-links-section">
        <div class="friend-links-container">
          <div class="friend-links-header">
            <span class="friend-links-title">友情链接</span>
            <button class="apply-btn" onclick="window.location.href='/linksApply'">
              <i class="icon-apply"></i> 申请友链
            </button>
          </div>
          <div class="friend-links-list">
            ${linksHtml}
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="divider"></div>
        <div class="certificate-entry">
          <a class="certificate-badge" href="/static/img/certificate/software-copyright-certificate.webp" target="_blank" rel="noopener noreferrer" aria-label="查看计算机软件著作权登记证书（敏感信息已隐藏），在新窗口打开">
            <img class="certificate-thumb" src="/static/img/certificate/software-copyright-certificate.webp" alt="计算机软件著作权登记证书（敏感信息已隐藏）" loading="lazy" width="52" height="70" />
            <span class="certificate-text">
              <span class="certificate-title">计算机软件著作权登记证书</span>
              <span class="certificate-subtitle">猫步简历在线制作系统 · 敏感信息已隐藏</span>
            </span>
            <span class="certificate-action">查看证书</span>
          </a>
        </div>
        <div class="copyright">
          <p>Copyright © ${new Date().getFullYear()} 猫步简历 All Rights Reserved.</p>
        </div>
        <div class="icp">
          <a href="https://beian.miit.gov.cn" target="_blank" rel="noopener noreferrer">蜀ICP备2020034752号</a>
        </div>
      </div>
    </footer>
  `;
};

(async () => {
  try {
    // 获取微信群和友链数据
    const [vxqunRes, linksRes] = await Promise.all([
      getVXQunListUnauthAsync(),
      getLinksListAsync({ page: 1, limit: 100 })
    ]);

    // 取出数据主体，根据接口结构调整
    const vxquns = vxqunRes?.data || [];
    const links = linksRes?.data?.list || [];

    // 生成完整footer html字符串
    const footerHtml = generateFooterHtml(vxquns, links);

    // 写入到文件
    writeDataToFile({
      FOOTER_HTML: footerHtml
    });
  } catch (err) {
    console.error('❌ 生成 prerender-data.json 失败:', err);
    process.exit(1);
  }
})();
