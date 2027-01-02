<template>
  <footer class="global-footer">
    <div class="footer-glow" aria-hidden="true"></div>

    <div class="footer-main">
      <div class="footer-brand">
        <div class="footer-brand__mark">
          <span class="footer-brand__dot"></span>
          猫步简历
        </div>
        <p>开源、免费、专业的 AI 简历制作平台，让每一份简历都更有竞争力。</p>
        <div class="footer-brand__badges">
          <span>开源免费</span>
          <span>AI 驱动</span>
          <span>私有化部署</span>
        </div>
      </div>

      <div class="footer-columns">
        <section class="footer-column contact-section">
          <h3 class="footer-column__title">联系我们</h3>
          <div v-viewer class="qr-codes">
            <div v-for="(item, index) in vxQunList" :key="index" class="qr-item">
              <img
                :src="item.qr_code"
                :alt="`${item.name} 二维码`"
                :title="`扫描二维码添加 ${item.name}`"
                loading="lazy"
                width="96"
                height="96"
                class="qr-image"
              />
              <p class="qr-title">{{ item.name }}</p>
            </div>
            <p v-if="!vxQunList.length" class="contact-empty">微信交流群</p>
          </div>
        </section>

        <section class="footer-column">
          <h3 class="footer-column__title">社交平台</h3>
          <ul class="footer-links">
            <li>
              <a href="https://space.bilibili.com/493520625" target="_blank" rel="noopener noreferrer">
                哔哩哔哩
              </a>
            </li>
            <li>
              <a href="https://juejin.cn/user/3034307822112798" target="_blank" rel="noopener noreferrer">
                稀土掘金
              </a>
            </li>
            <li>
              <a href="https://www.zhihu.com/people/luhongquan" target="_blank" rel="noopener noreferrer">
                个人知乎
              </a>
            </li>
          </ul>
        </section>

        <section class="footer-column">
          <h3 class="footer-column__title">关联产品</h3>
          <ul class="footer-links">
            <li>
              <a href="https://nav.maobucv.com" target="_blank" rel="noopener noreferrer">
                猫步导航
              </a>
            </li>
            <li>
              <a href="https://tools.maobucv.com" target="_blank" rel="noopener noreferrer">
                猫步工具箱
              </a>
            </li>
            <li>
              <a href="https://joblife.cn" target="_blank" rel="noopener noreferrer">
                薪导航
              </a>
            </li>
          </ul>
        </section>

        <section class="footer-column footer-column--sitemap">
          <h3 class="footer-column__title">网站地图</h3>
          <ul class="footer-links footer-links--two-col">
            <li><a href="/articles/">求职攻略</a></li>
            <li><a href="/deployDoc">项目文档</a></li>
            <li><a href="/resume-examples/">岗位简历范文</a></li>
            <li><a href="/resume-templates/">简历模板专题</a></li>
            <li><a href="/aiDiagnosticCV">AI 简历诊断</a></li>
            <li><a href="https://maobucv.com/sitemap.xml">站点地图</a></li>
            <li><a href="https://maobucv.com/sitemap.html">全站导航</a></li>
          </ul>
        </section>
      </div>
    </div>

    <div class="friend-links-section">
      <div class="friend-links-container">
        <div class="friend-links-header">
          <span class="friend-links-title">友情链接</span>
          <button id="apply-links-btn" type="button" class="apply-btn" @click="applyLinks">
            <span aria-hidden="true">＋</span>
            申请友链
          </button>
        </div>
        <div class="friend-links-list">
          <template v-for="(item, index) in linksList" :key="index">
            <a :href="item.link" target="_blank" rel="noopener noreferrer" class="friend-link">
              {{ item.name }}
            </a>
            <span v-if="index < linksList.length - 1" class="link-separator" aria-hidden="true">
              ·
            </span>
          </template>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="certificate-entry">
        <a
          class="certificate-badge"
          :href="certificateImageUrl"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="查看计算机软件著作权登记证书（敏感信息已隐藏）"
          @click.prevent="openCertificate"
        >
          <img
            class="certificate-thumb"
            :src="certificateImageUrl"
            alt="计算机软件著作权登记证书（敏感信息已隐藏）"
            loading="lazy"
            width="44"
            height="60"
          />
          <span class="certificate-text">
            <span class="certificate-title">计算机软件著作权登记证书</span>
            <span class="certificate-subtitle">猫步简历在线制作系统 · 敏感信息已隐藏</span>
          </span>
          <span class="certificate-action">查看证书</span>
        </a>
      </div>

      <div class="footer-bottom__meta">
        <p>Copyright © {{ new Date().getFullYear() }} 猫步简历 All Rights Reserved.</p>
        <a href="https://beian.miit.gov.cn" target="_blank" rel="noopener noreferrer">
          蜀ICP备2020034752号
        </a>
      </div>
    </div>

    <el-dialog
      v-model="certificateVisible"
      title="计算机软件著作权登记证书"
      class="certificate-dialog"
      width="680px"
      align-center
      append-to-body
      destroy-on-close
    >
      <div class="certificate-dialog-body">
        <img :src="certificateImageUrl" alt="计算机软件著作权登记证书（敏感信息已隐藏）" loading="lazy" />
        <p class="certificate-note">
          为保护隐私，证书中的著作权人姓名、证书号、登记号及二维码均已隐藏处理。
        </p>
        <a
          class="certificate-original-link"
          :href="certificateImageUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          在新窗口查看大图
        </a>
      </div>
    </el-dialog>

    <apply-links-dialog
      :dialog-apply-links-visible="dialogApplyLinksVisible"
      @cancle="cancleApplyLinks"
      @update-success="updateApplyLinksSuccess"
    />
  </footer>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { getLinksListAsync, getVXQunListUnauthAsync } from '@/http/api/website';

  // 查询微信群列表
  const vxQunList = ref<any>([]);
  const getVXQunListUnauth = async () => {
    try {
      const data = await getVXQunListUnauthAsync();
      if (data.status === 200) {
        vxQunList.value = data.data || [];
      }
    } catch (_) {
      // 联系方式加载失败不阻断页脚展示
    }
  };
  getVXQunListUnauth();

  // 查询友链列表
  const linksList = ref<any>([]);
  const getLinksList = async () => {
    try {
      const data = await getLinksListAsync({ page: 1, limit: 20 });
      if (data.status === 200) {
        linksList.value = (data.data?.list || []).filter((item: any) => item.audit === 1);
      }
    } catch (_) {
      // 友链加载失败不阻断页脚展示
    }
  };
  getLinksList();

  const router = useRouter();
  const dialogApplyLinksVisible = ref(false);
  const applyLinks = () => {
    router.push({ path: '/linksApply' });
  };
  const cancleApplyLinks = () => {
    dialogApplyLinksVisible.value = false;
  };
  const updateApplyLinksSuccess = () => {
    dialogApplyLinksVisible.value = false;
  };

  // 计算机软件著作权登记证书（已对敏感信息做脱敏处理）
  const certificateImageUrl = '/static/img/certificate/software-copyright-certificate.webp';
  const certificateVisible = ref(false);
  const openCertificate = () => {
    certificateVisible.value = true;
  };

  defineExpose({ vxQunList, linksList });
</script>

<style lang="scss" scoped>
  .global-footer {
    position: relative;
    width: 100%;
    padding: 58px 0 22px;
    background: #0b1220;
    color: #cbd5e1;
    overflow: hidden;
  }

  .footer-glow {
    position: absolute;
    top: -180px;
    left: 30%;
    width: 560px;
    height: 360px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(16, 185, 129, 0.16), transparent 68%);
    pointer-events: none;
  }

  .footer-main {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: 1.15fr 3fr;
    gap: 44px;
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px 34px;
    box-sizing: border-box;
  }

  .footer-brand {
    min-width: 0;

    &__mark {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: #f8fafc;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.01em;
    }

    &__dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: linear-gradient(135deg, #34d399, #38bdf8);
      box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.14);
    }

    p {
      max-width: 260px;
      margin: 12px 0 16px;
      color: #94a3b8;
      font-size: 12.5px;
      line-height: 1.75;
    }

    &__badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;

      span {
        padding: 3px 8px;
        border: 1px solid rgba(148, 163, 184, 0.16);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.04);
        color: #9fb0c3;
        font-size: 10.5px;
      }
    }
  }

  .footer-columns {
    display: grid;
    grid-template-columns: 1.15fr 0.9fr 0.9fr 1.2fr;
    gap: 26px;
    min-width: 0;
  }

  .footer-column {
    min-width: 0;
  }

  .footer-column__title {
    margin: 0 0 14px;
    color: #e2e8f0;
    font-size: 13px;
    font-weight: 650;
    letter-spacing: 0.02em;
  }

  .contact-section {
    .qr-codes {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      min-height: 74px;
    }

    .qr-item {
      width: 76px;
      text-align: center;
    }

    .qr-image {
      display: block;
      width: 72px;
      height: 72px;
      margin: 0 auto;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 10px;
      background: #fff;
      object-fit: cover;
    }

    .qr-title {
      margin: 6px 0 0;
      color: #94a3b8;
      font-size: 11px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .contact-empty {
      margin: 2px 0 0;
      color: #64748b;
      font-size: 12px;
    }
  }

  .footer-links {
    display: flex;
    flex-direction: column;
    gap: 9px;
    padding: 0;
    margin: 0;
    list-style: none;

    &--two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px 12px;
    }

    a {
      color: #94a3b8;
      font-size: 12.5px;
      line-height: 1.5;
      text-decoration: none;
      transition: color 0.18s ease;

      &:hover {
        color: #6ee7b7;
      }
    }
  }

  .friend-links-section {
    position: relative;
    z-index: 1;
    border-top: 1px solid rgba(148, 163, 184, 0.1);
    border-bottom: 1px solid rgba(148, 163, 184, 0.1);
    background: rgba(255, 255, 255, 0.02);
    padding: 14px 0;
  }

  .friend-links-container {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .friend-links-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }

  .friend-links-title {
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 600;
  }

  .apply-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border: 1px solid rgba(52, 211, 153, 0.25);
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.08);
    color: #6ee7b7;
    font-family: inherit;
    font-size: 11px;
    cursor: pointer;
    transition:
      background-color 0.18s ease,
      border-color 0.18s ease;

    &:hover {
      border-color: rgba(52, 211, 153, 0.5);
      background: rgba(16, 185, 129, 0.14);
    }
  }

  .friend-links-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
  }

  .friend-link {
    color: #7f8ea3;
    font-size: 11.5px;
    text-decoration: none;
    transition: color 0.18s ease;

    &:hover {
      color: #6ee7b7;
    }
  }

  .link-separator {
    color: #3f4d61;
    font-size: 11px;
    user-select: none;
  }

  .footer-bottom {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 22px 24px 0;
    box-sizing: border-box;
  }

  .certificate-entry {
    display: flex;
    justify-content: center;
    max-width: 100%;
  }

  .certificate-badge {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    max-width: 100%;
    padding: 7px 12px 7px 8px;
    border: 1px solid rgba(148, 163, 184, 0.14);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    color: #cbd5e1;
    text-decoration: none;
    cursor: pointer;
    transition:
      border-color 0.22s ease,
      background-color 0.22s ease,
      transform 0.22s ease;

    &:hover {
      border-color: rgba(52, 211, 153, 0.42);
      background: rgba(16, 185, 129, 0.08);
      transform: translateY(-1px);
    }
  }

  .certificate-thumb {
    flex: 0 0 auto;
    width: 36px;
    height: 48px;
    object-fit: cover;
    object-position: top center;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 4px;
    background: #fff;
  }

  .certificate-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    text-align: left;
  }

  .certificate-title {
    color: #e2e8f0;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.35;
  }

  .certificate-subtitle {
    color: #7f8ea3;
    font-size: 10.5px;
    line-height: 1.3;
  }

  .certificate-action {
    flex: 0 0 auto;
    padding: 3px 8px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.12);
    color: #6ee7b7;
    font-size: 10.5px;
    line-height: 1.5;
    white-space: nowrap;
  }

  .footer-bottom__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px 16px;
    color: #64748b;
    font-size: 11.5px;

    p {
      margin: 0;
    }

    a {
      color: #64748b;
      text-decoration: none;
      transition: color 0.18s ease;

      &:hover {
        color: #94a3b8;
      }
    }
  }

  :global(.certificate-dialog) {
    max-width: calc(100vw - 32px);
    border-radius: 14px;
    overflow: hidden;
  }

  :global(.certificate-dialog .el-dialog__header) {
    padding: 18px 22px 10px;
    margin-right: 0;
  }

  :global(.certificate-dialog .el-dialog__title) {
    color: #1f2937;
    font-size: 17px;
    font-weight: 600;
  }

  :global(.certificate-dialog .el-dialog__body) {
    padding: 8px 22px 22px;
  }

  .certificate-dialog-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;

    img {
      display: block;
      width: 100%;
      max-width: 520px;
      max-height: 68vh;
      object-fit: contain;
      border-radius: 6px;
      box-shadow: 0 6px 24px rgba(15, 23, 42, 0.16);
      background: #eef8fd;
    }
  }

  .certificate-note {
    margin: 0;
    color: #6b7280;
    font-size: 12px;
    line-height: 1.6;
    text-align: center;
  }

  .certificate-original-link {
    color: #0b8f65;
    font-size: 13px;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  @media screen and (max-width: 1024px) {
    .footer-main {
      grid-template-columns: 1fr;
      gap: 28px;
    }

    .footer-brand p {
      max-width: 420px;
    }

    .footer-columns {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px 20px;
    }
  }

  @media screen and (max-width: 640px) {
    .global-footer {
      padding: 40px 0 20px;
    }

    .footer-main {
      padding: 0 16px 24px;
    }

    .footer-columns {
      gap: 20px 14px;
    }

    .contact-section {
      grid-column: 1 / -1;
    }

    .footer-links a {
      font-size: 12px;
    }

    .friend-links-container {
      padding: 0 16px;
    }

    .footer-bottom {
      padding: 18px 16px 0;
    }

    .certificate-badge {
      gap: 8px;
      padding: 6px 9px 6px 7px;
    }

    .certificate-subtitle {
      font-size: 10px;
    }

    .certificate-action {
      display: none;
    }
  }
</style>
