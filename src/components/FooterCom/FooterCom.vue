<template>
  <footer class="global-footer">
    <!-- 主要内容区域 -->
    <div class="footer-content">
      <!-- 联系我们 -->
      <div class="footer-section contact-section">
        <h3 class="section-title">联系我们</h3>
        <div v-viewer class="qr-codes" style="display: flex">
          <div v-for="(item, index) in vxQunList" :key="index" class="qr-item">
            <img
              :src="item.qr_code"
              :alt="`${item.name} 二维码`"
              :title="`扫描二维码添加 ${item.name}`"
              loading="lazy"
              width="100"
              height="100"
              class="qr-image"
            />
            <p class="qr-title">{{ item.name }}</p>
          </div>
        </div>
      </div>



      <!-- 社交平台 -->
      <div class="footer-section social-section">
        <h3 class="section-title">社交平台</h3>
        <ul class="social-links">
          <li>
            <a
              href="https://space.bilibili.com/493520625"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i class="icon-bilibili"></i> 哔哩哔哩
            </a>
          </li>
          <li>
            <a
              href="https://juejin.cn/user/3034307822112798"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i class="icon-juejin"></i> 稀土掘金
            </a>
          </li>
          <li>
            <a
              href="https://www.zhihu.com/people/luhongquan"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i class="icon-zhihu"></i> 个人知乎
            </a>
          </li>
        </ul>
      </div>

      <!-- 关联产品 -->
      <div class="footer-section product-section">
        <h3 class="section-title">关联产品</h3>
        <ul class="product-links">
          <li>
            <a href="https://nav.maobucv.com" target="_blank" rel="noopener noreferrer">
              <i class="icon-product"></i> 猫步导航
            </a>
          </li>
          <li>
            <a href="https://tools.maobucv.com" target="_blank" rel="noopener noreferrer">
              <i class="icon-product"></i> 猫步工具箱
            </a>
          </li>
          <li>
            <a href="https://joblife.cn" target="_blank" rel="noopener noreferrer">
              <i class="icon-product"></i> 薪导航
            </a>
          </li>
        </ul>
      </div>

      <!-- 站点地图 -->
      <div class="footer-section sitemap-section">
        <h3 class="section-title">网站地图</h3>
        <ul class="sitemap-links">
          <li>
            <a href="/articles/" class="sitemap-link">
              <i class="icon-sitemap"></i> 求职攻略
            </a>
          </li>
          <li>
            <a href="/deployDoc" class="sitemap-link">
              <i class="icon-sitemap"></i> 项目文档
            </a>
          </li>
          <li>
            <a href="/resume-examples/" class="sitemap-link">
              <i class="icon-sitemap"></i> 岗位简历范文
            </a>
          </li>
          <li>
            <a href="/resume-templates/" class="sitemap-link">
              <i class="icon-sitemap"></i> 简历模板专题
            </a>
          </li>
          <li>
            <a href="/aiDiagnosticCV" class="sitemap-link">
              <i class="icon-sitemap"></i> AI 简历诊断
            </a>
          </li>
          <li>
            <a href="https://maobucv.com/sitemap.xml" class="sitemap-link">
              <i class="icon-sitemap"></i> 站点地图
            </a>
          </li>
          <li>
            <a href="https://maobucv.com/sitemap.html" class="sitemap-link">
              <i class="icon-sitemap"></i> 全站导航
            </a>
          </li>
        </ul>
      </div>
    </div>

    <!-- 友情链接区域 -->
    <div class="friend-links-section">
      <div class="friend-links-container">
        <div class="friend-links-header">
          <span class="friend-links-title">友情链接</span>
          <button id="apply-links-btn" class="apply-btn" @click="applyLinks">
            <i class="icon-apply"></i> 申请友链
          </button>
        </div>
        <div class="friend-links-list">
          <template v-for="(item, index) in linksList" :key="index">
            <a :href="item.link" target="_blank" rel="noopener noreferrer" class="friend-link">
              {{ item.name }}
            </a>
            <span v-if="index < linksList.length - 1" class="link-separator">|</span>
          </template>
        </div>
      </div>
    </div>

    <!-- 底部信息 -->
    <div class="footer-bottom">
      <div class="divider"></div>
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
            width="52"
            height="70"
          />
          <span class="certificate-text">
            <span class="certificate-title">计算机软件著作权登记证书</span>
            <span class="certificate-subtitle">猫步简历在线制作系统 · 敏感信息已隐藏</span>
          </span>
          <span class="certificate-action">查看证书</span>
        </a>
      </div>
      <div class="copyright">
        <p>Copyright © {{ new Date().getFullYear() }} 猫步简历 All Rights Reserved.</p>
      </div>
      <div class="icp">
        <a href="https://beian.miit.gov.cn" target="_blank" rel="noopener noreferrer">
          蜀ICP备2020034752号
        </a>
      </div>
    </div>

    <!-- 软件著作权登记证书弹窗 -->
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
        <img
          :src="certificateImageUrl"
          alt="计算机软件著作权登记证书（敏感信息已隐藏）"
          loading="lazy"
        />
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

    <!-- 申请友链弹窗 -->
    <apply-links-dialog
      :dialog-apply-links-visible="dialogApplyLinksVisible"
      @cancle="cancleApplyLinks"
      @update-success="updateApplyLinksSuccess"
    ></apply-links-dialog>
  </footer>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { getLinksListAsync, getVXQunListUnauthAsync } from '@/http/api/website';

  // 查询微信微信群列表
  const vxQunList = ref<any>([]);
  const getVXQunListUnauth = async () => {
    const data = await getVXQunListUnauthAsync();
    if (data.status === 200) {
      vxQunList.value = data.data;
    } else {
      ElMessage.error(data.data.message);
    }
  };
  getVXQunListUnauth();

  // 查询友链列表
  const linksList = ref<any>([]);
  const getLinksList = async () => {
    const data = await getLinksListAsync({
      page: 1,
      limit: 20
    });
    if (data.status === 200) {
      linksList.value = data.data.list.filter((item: any) => item.audit === 1);
    } else {
      ElMessage.error(data.data.message);
    }
  };
  getLinksList();

  // 申请友链弹窗
  const router = useRouter();
  const dialogApplyLinksVisible = ref(false);
  const applyLinks = () => {
    // dialogApplyLinksVisible.value = true;
    router.push({
      path: '/linksApply'
    });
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

  defineExpose({
    vxQunList,
    linksList
  });
</script>

<style lang="scss" scoped>
  .global-footer {
    background-color: #2a2a2a;
    color: #e0e0e0;
    padding: 40px 0 10px 0;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  /* 主要内容区域 - 紧凑布局 */
  .footer-content {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 15px;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 15px 15px;
  }

  /* 栏目样式 - 变窄 */
  .footer-section {
    min-width: 150px;
    margin-bottom: 0;
    padding: 0 5px;

    .section-title {
      color: #ffffff;
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 10px;
      position: relative;
      padding-bottom: 5px;

      &::after {
        content: '';
        position: absolute;
        left: 0;
        bottom: 0;
        width: 30px;
        height: 2px;
        background: linear-gradient(90deg, #4caf50, #8bc34a);
      }
    }
  }

  /* 联系我部分 - 解决闪烁问题 */
  .contact-section {
    .qr-codes {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      /* 添加最小高度防止布局跳动 */
      min-height: 120px;
    }

    .qr-item {
      text-align: center;
      /* 固定宽度防止布局变化 */
      width: 100px;
    }

    .qr-image {
      width: 100px;
      height: 100px;
      border-radius: 5px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      /* 添加加载占位背景 */
      background: linear-gradient(90deg, #3a3a3a 0%, #2e2e2e 50%, #3a3a3a 100%);
      /* 确保图片比例固定 */
      aspect-ratio: 1/1;
      object-fit: cover;
    }

    .qr-title {
      margin-top: 5px;
      font-size: 14px;
      color: #b0b0b0;
    }
  }

  /* 社交平台部分 - 紧凑布局 */
  .social-section {
    .social-links {
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        margin-bottom: 8px;
      }

      a {
        display: flex;
        align-items: center;
        color: #b0b0b0;
        text-decoration: none;
        font-size: 14px;

        i {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          margin-right: 6px;
          font-style: normal;
        }

        .icon-bilibili::before {
          content: '📺';
        }

        .icon-juejin::before {
          content: '🔍';
        }

        .icon-zhihu::before {
          content: '❓';
        }
      }
    }
  }

  /* 关联产品部分 - 紧凑布局 */
  .product-section {
    .product-links {
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        margin-bottom: 8px;
      }

      a {
        display: flex;
        align-items: center;
        color: #b0b0b0;
        text-decoration: none;
        font-size: 14px;

        .icon-product {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          margin-right: 6px;
          font-style: normal;

          &::before {
            content: '🔗';
          }
        }
      }
    }
  }

  /* 站点地图部分 - 紧凑布局 */
  .sitemap-section {
    .sitemap-links {
      list-style: none;
      padding: 0;
      margin: 0;
      li {
        margin-bottom: 8px;
      }
    }

    .sitemap-link {
      display: inline-flex;
      align-items: center;
      color: #b0b0b0;
      text-decoration: none;
      font-size: 14px;

      .icon-sitemap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        margin-right: 6px;
        font-style: normal;

        &::before {
          content: '🗺️';
        }
      }
    }
  }



  /* 友情链接区域 - 紧凑布局 */
  .friend-links-section {
    background-color: rgba(0, 0, 0, 0.1);
    padding: 10px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
  }

  .friend-links-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 15px;
  }

  .friend-links-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .friend-links-title {
    color: #b0b0b0;
    font-size: 14px;
    font-weight: 500;
  }

  .apply-btn {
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

    .icon-apply::before {
      content: '+';
      font-style: normal;
    }
  }

  .friend-links-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .friend-link {
    color: #8d8d8d;
    font-size: 13px;
    text-decoration: none;
  }

  .link-separator {
    color: #555;
    font-size: 11px;
    user-select: none;
  }

  /* 底部信息 - 紧凑布局 */
  .footer-bottom {
    max-width: 1200px;
    margin: 0 auto;
    padding: 10px 15px;
    text-align: center;

    .divider {
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
      margin-bottom: 10px;
    }

    .copyright {
      color: #757575;
      font-size: 12px;
      margin-bottom: 5px;
    }

    .icp {
      a {
        color: #757575;
        font-size: 14px;
        text-decoration: none;
      }
    }
  }

  /* 软件著作权登记证书入口 */
  .certificate-entry {
    display: flex;
    justify-content: center;
    margin: 0 0 14px;
  }

  .certificate-badge {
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
    cursor: pointer;
    transition: border-color 0.25s ease, background-color 0.25s ease, transform 0.25s ease;

    &:hover {
      border-color: rgba(76, 175, 80, 0.65);
      background: rgba(76, 175, 80, 0.1);
      transform: translateY(-1px);
    }
  }

  .certificate-thumb {
    flex: 0 0 auto;
    width: 40px;
    height: 54px;
    object-fit: cover;
    object-position: top center;
    border: 1px solid rgba(255, 255, 255, 0.18);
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
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.35;
    white-space: nowrap;
  }

  .certificate-subtitle {
    color: #9aa4ae;
    font-size: 11px;
    line-height: 1.3;
    white-space: nowrap;
  }

  .certificate-action {
    flex: 0 0 auto;
    padding: 3px 8px;
    border-radius: 12px;
    background: rgba(76, 175, 80, 0.14);
    color: #8fd19e;
    font-size: 12px;
    line-height: 1.4;
    white-space: nowrap;
  }

  :global(.certificate-dialog) {
    max-width: calc(100vw - 32px);
    border-radius: 12px;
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

  :global(.certificate-dialog .el-dialog__headerbtn) {
    top: 14px;
    right: 14px;
    width: 36px;
    height: 36px;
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
    color: #16a34a;
    font-size: 13px;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  /* 响应式设计 */
  @media screen and (max-width: 900px) {
    .global-footer {
      padding: 32px 0 10px 0;
    }

    .footer-content {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 22px 16px;
      max-width: 760px;
      padding: 0 16px 20px;
    }

    .footer-section {
      min-width: 0;
      padding: 0;
    }

    .contact-section {
      grid-column: 1 / -1;

      .qr-codes {
        justify-content: center;
        gap: 12px;
        min-height: 0;
      }

      .qr-item {
        flex-shrink: 0;
      }
    }

    .friend-links-section {
      padding: 12px 0;
    }

    .friend-links-container {
      padding: 0 16px;
    }
  }

  @media screen and (max-width: 600px) {
    .global-footer {
      padding: 24px 0 10px 0;
    }

    .footer-content {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px 14px;
      max-width: none;
      padding: 0 16px 18px;
    }

    .footer-section .section-title {
      font-size: 15px;
      margin-bottom: 10px;
      padding-bottom: 6px;
    }

    .contact-section {
      .qr-codes {
        gap: 10px;
      }

      .qr-item {
        width: calc((100% - 30px) / 4);
        max-width: 80px;
        min-width: 0;
      }

      .qr-image {
        width: 100%;
        height: auto;
        aspect-ratio: 1 / 1;
      }

      .qr-title {
        margin-top: 6px;
        font-size: 12px;
        line-height: 1.3;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .social-section .social-links,
    .product-section .product-links {
      li {
        margin-bottom: 7px;
      }

      a {
        font-size: 13px;
      }
    }

    .sitemap-section {
      grid-column: 1 / -1;

      .sitemap-links {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 20px;

        li {
          margin-bottom: 0;
        }
      }

      .sitemap-link {
        font-size: 13px;
      }
    }

    .friend-links-header {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }

    .friend-links-list {
      gap: 6px 10px;
      line-height: 1.7;
    }

    .friend-link {
      font-size: 12px;
    }

    .link-separator {
      display: none;
    }

    .footer-bottom {
      padding: 10px 16px 0;

      .copyright {
        font-size: 11px;
        line-height: 1.6;
        margin-bottom: 4px;
      }

      .icp a {
        font-size: 12px;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .certificate-entry {
      margin-bottom: 12px;
      padding: 0 4px;
    }

    .certificate-badge {
      width: 100%;
      max-width: 340px;
      gap: 8px;
      padding: 6px 10px;
    }

    .certificate-thumb {
      width: 34px;
      height: 46px;
    }

    .certificate-title {
      font-size: 12px;
    }

    .certificate-subtitle {
      font-size: 10px;
    }

    .certificate-action {
      padding: 3px 6px;
      font-size: 11px;
    }

    :global(.certificate-dialog .el-dialog__header) {
      padding: 16px 16px 8px;
    }

    :global(.certificate-dialog .el-dialog__title) {
      font-size: 15px;
    }

    :global(.certificate-dialog .el-dialog__body) {
      padding: 6px 16px 18px;
    }

    .certificate-dialog-body img {
      max-height: 62vh;
    }
  }
</style>
