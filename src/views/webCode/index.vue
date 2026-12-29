<template>
  <div class="web-code-box">
    <!-- Hero 区域 -->
    <section class="hero-section">
      <div class="hero-grid-bg"></div>
      <div class="hero-glow hero-glow-a"></div>
      <div class="hero-glow hero-glow-b"></div>

      <div class="hero-inner">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <span class="eyebrow-dot"></span>
            猫步简历 · 整站源码授权
          </div>
          <h1>
            一次获取整站源码
            <span>私有化部署属于你的简历平台</span>
          </h1>
          <p class="hero-lead">
            目前仅售免费版与永久更新版。永久更新版包含完整前后端源码、一键部署、完整 SEO 与全套 AI 能力；历史版本用户仍可补差价升级。正式上线一步到位更省心。
          </p>

          <div class="hero-actions">
            <button class="btn-primary" @click="scrollToPricing">
              查看授权版本
              <span class="btn-arrow">→</span>
            </button>
            <button v-if="sourceEntitlement?.hasLicense" class="btn-ghost" @click="goSourceLicense">
              进入源码授权中心
            </button>
            <button v-else class="btn-ghost" @click="scrollToDelivery">了解交付方式</button>
          </div>

          <div class="hero-trust">
            <div class="trust-item">
              <strong>Vue3 + NestJS</strong>
              <span>主流全栈技术栈</span>
            </div>
            <div class="trust-item">
              <strong>一键部署</strong>
              <span>永久更新版专属，自动构建 / 上传 / 健康检查</span>
            </div>
            <div class="trust-item">
              <strong>完整 SEO</strong>
              <span>角色 / 模板落地页、站点地图与预渲染</span>
            </div>
            <div class="trust-item">
              <strong>强烈推荐 899</strong>
              <span>永久更新 · 一步到位更省心</span>
            </div>
          </div>
        </div>

        <div class="hero-visual">
          <div class="mockup-frame">
            <div class="mockup-bar">
              <div class="mockup-dots">
                <span></span><span></span><span></span>
              </div>
              <em>猫步简历 · 简历设计器</em>
            </div>
            <img src="@/assets/images/index-mac.png" alt="猫步简历设计器界面预览" />
          </div>

          <div class="float-card float-card-a">
            <span class="float-icon is-green">✓</span>
            <div>
              <strong>授权即时生效</strong>
              <small>支付成功自动发放源码授权</small>
            </div>
          </div>
          <div class="float-card float-card-b">
            <span class="float-icon is-blue">↓</span>
            <div>
              <strong>个人中心下载</strong>
              <small>版本记录与 SHA256 校验</small>
            </div>
          </div>
        </div>
      </div>

      <!-- 已购用户授权状态条 -->
      <div v-if="sourceEntitlement?.hasLicense" class="hero-license-bar">
        <div class="license-bar-left">
          <span class="license-badge">已购买源码</span>
          <strong>{{ sourceEntitlement.tierLabel }}</strong>
          <span class="license-desc">
            {{ sourceEntitlement.serviceTypeLabel }} ·
            {{
              sourceEntitlement.lifetime
                ? '永久更新'
                : sourceEntitlement.updateEligible
                  ? `更新有效期至 ${sourceEntitlement.updateUntil || '长期'}`
                  : `更新有效期已于 ${sourceEntitlement.updateUntil || '-'} 到期`
            }}
          </span>
        </div>
        <button class="license-bar-btn" @click="goSourceLicense">
          查看授权与下载
          <span>→</span>
        </button>
      </div>
    </section>

    <!-- 定价方案 -->
    <section id="pricing" ref="priceRef" class="section-block pricing-section">
      <div class="section-inner">
        <introduce-title-vue
          eyebrow="授权方案"
          title="选择适合你的源码版本"
          subtitle="目前仅售免费版与永久更新版；基础版（399）与升级版（699）已停止新购，历史用户仍可登录补差价升级。正式上线 / 长期运营建议直接选择永久更新版。"
          title-color="#0f172a"
          subtitle-color="#64748b"
        ></introduce-title-vue>
        <product-price :entitlement="sourceEntitlement" @paid="handleSourcePaid"></product-price>
      </div>
    </section>

    <!-- 多种交付方式 -->
    <section id="delivery" class="section-block delivery-section">
      <div class="section-inner">
        <introduce-title-vue
          eyebrow="多种交付方式"
          title="从购买到上线，全流程更省心"
          subtitle="无论你是习惯在线支付、喜欢自己下载源码，还是希望版本更新时收到邮件提醒，这里都准备好了。"
          title-color="#0f172a"
          subtitle-color="#64748b"
        ></introduce-title-vue>

        <div class="delivery-grid">
          <div v-for="(item, index) in deliveryList" :key="item.title" class="delivery-card">
            <div class="delivery-top">
              <div class="delivery-icon">{{ item.icon }}</div>
              <span class="delivery-no">{{ String(index + 1).padStart(2, '0') }}</span>
            </div>
            <h4>{{ item.title }}</h4>
            <p>{{ item.desc }}</p>
            <ul class="delivery-points">
              <li v-for="point in item.points" :key="point">
                <span>✓</span>{{ point }}
              </li>
            </ul>
          </div>
        </div>

        <div class="delivery-flow">
          <div v-for="(step, index) in deliveryFlow" :key="step.title" class="flow-step">
            <div class="flow-num">{{ index + 1 }}</div>
            <div class="flow-content">
              <h5>{{ step.title }}</h5>
              <p>{{ step.desc }}</p>
            </div>
            <span v-if="index < deliveryFlow.length - 1" class="flow-arrow">→</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 界面与截图 -->
    <section id="showcase" class="section-block showcase-section">
      <div class="section-inner">
        <introduce-title-vue
          eyebrow="界面与截图"
          title="看得见的产品能力"
          subtitle="从简历设计器到后台管理，再到源码授权与交付中心，前端与后端能力一并交付。"
          title-color="#0f172a"
          subtitle-color="#64748b"
        ></introduce-title-vue>

        <div class="showcase-tabs">
          <button
            v-for="item in showcaseItems"
            :key="item.key"
            class="showcase-tab"
            :class="{ active: activeShowcase === item.key }"
            @click="activeShowcase = item.key"
          >
            {{ item.tab }}
          </button>
        </div>

        <div class="showcase-stage">
          <div class="showcase-shot">
            <div class="shot-bar">
              <div class="mockup-dots">
                <span></span><span></span><span></span>
              </div>
              <em>{{ activeShowcaseItem.title }}</em>
              <span class="shot-tip">点击图片可放大</span>
            </div>
            <div class="shot-body">
              <el-image
                :src="activeShowcaseItem.image"
                :preview-src-list="showcasePreviewList"
                :initial-index="activeShowcaseIndex"
                fit="contain"
                class="shot-image"
                hide-on-click-modal
              >
                <template #placeholder>
                  <div class="shot-placeholder">图片加载中...</div>
                </template>
              </el-image>
            </div>
          </div>

          <div class="showcase-info">
            <span class="showcase-kicker">{{ activeShowcaseItem.kicker }}</span>
            <h3>{{ activeShowcaseItem.title }}</h3>
            <p>{{ activeShowcaseItem.desc }}</p>
            <ul class="showcase-points">
              <li v-for="point in activeShowcaseItem.points" :key="point">
                <span class="point-check">✓</span>
                {{ point }}
              </li>
            </ul>
            <div class="showcase-pager">
              <button
                v-for="item in showcaseItems"
                :key="item.key"
                class="pager-dot"
                :class="{ active: activeShowcase === item.key }"
                :title="item.tab"
                @click="activeShowcase = item.key"
              ></button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 交付内容 -->
    <section class="section-block included-section">
      <div class="section-inner">
        <introduce-title-vue
          eyebrow="交付清单"
          title="你将获得这些资料与能力"
          subtitle="源码、文档、模板、后台与持续交付服务，一次获取，长期使用。"
          title-color="#0f172a"
          subtitle-color="#64748b"
        ></introduce-title-vue>

        <div class="card-list-box">
          <introduce-card-vue
            v-for="(item, index) in cardList"
            :key="index"
            :card-data="item"
          ></introduce-card-vue>
        </div>
      </div>
    </section>

    <!-- 技术栈 -->
    <section class="section-block tech-section">
      <div class="section-inner">
        <div class="tech-panel">
          <div class="tech-copy">
            <span class="tech-eyebrow">技术架构</span>
            <h2>主流技术栈，二次开发更顺手</h2>
            <p>
              前后端分离、TypeScript 全栈、模块化 NestJS 服务与完整后台管理，配套部署文档和开发指南。永久更新版额外提供一键部署脚本、完整 SEO 体系（角色 / 模板落地页、站点地图、预渲染）、统一支付订单中心与源码授权自助交付，便于正式上线与持续运营。
            </p>
            <div class="tech-tags">
              <span>Vue 3</span>
              <span>TypeScript</span>
              <span>Vite</span>
              <span>Pinia</span>
              <span>Element Plus</span>
              <span>NestJS</span>
              <span>MongoDB</span>
              <span>MinIO</span>
              <span>一键部署</span>
              <span>完整 SEO 落地页</span>
              <span>源码授权交付</span>
              <span>AI + 统一支付</span>
            </div>
          </div>
          <div class="tech-grid">
            <div class="tech-card">
              <span class="tech-label">前端</span>
              <strong>Vue 3 + Vite</strong>
              <small>组件化、响应式、可二次开发</small>
            </div>
            <div class="tech-card">
              <span class="tech-label">后端</span>
              <strong>NestJS + MongoDB</strong>
              <small>模块化接口与数据模型</small>
            </div>
            <div class="tech-card">
              <span class="tech-label">部署</span>
              <strong>一键部署 + 备份回滚</strong>
              <small>自动构建 / 上传 / 启动 / 健康检查</small>
            </div>
            <div class="tech-card">
              <span class="tech-label">增长与交付</span>
              <strong>完整 SEO + AI + 支付</strong>
              <small>落地页、统一支付订单与源码授权中心</small>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 常见问题 -->
    <section class="section-block faq-section">
      <div class="section-inner">
        <introduce-title-vue
          eyebrow="常见问题"
          title="购买前你可能想了解"
          subtitle="关于授权、交付、更新、部署和升级的常见问题汇总与解答。"
          title-color="#0f172a"
          subtitle-color="#64748b"
        ></introduce-title-vue>
        <q-a-list></q-a-list>
      </div>
    </section>

    <!-- 底部 CTA -->
    <section class="final-cta-section">
      <div class="section-inner">
        <div class="final-cta-card">
          <div class="final-cta-copy">
            <span class="final-eyebrow">开始构建你的简历平台</span>
            <h2>获取猫步简历整站源码</h2>
            <p>目前仅售免费版与永久更新版；正式上线 / 长期运营强烈建议直接选择永久更新版：一键部署、完整 SEO、全套 AI 能力与永久更新，一步到位更省心。</p>
          </div>
          <div class="final-cta-actions">
            <button class="btn-primary is-light" @click="scrollToPricing">选择授权版本</button>
            <button class="btn-ghost is-light" @click="contactWechat">联系作者微信</button>
          </div>
        </div>
      </div>
    </section>

    <el-backtop :right="50" :bottom="80" />
  </div>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { ElMessage } from 'element-plus';
  import IntroduceCardVue from './components/IntroduceCard.vue';
  import IntroduceTitleVue from './components/IntroduceTitle.vue';
  import ProductPrice from './components/ProductPrice.vue';
  import QAList from './components/QAList.vue';
  import { getMySourceLicenseAsync } from '@/http/api/sourceLicense';
  import { normalizeApiResponse } from '@/utils/apiResponse';
  import indexMacImg from '@/assets/images/index-mac.png';
  import backSystem1Img from '@/assets/images/back-system-1.png';
  import backSystem2Img from '@/assets/images/back-system-2.png';
  import backSystem3Img from '@/assets/images/back-system-3.png';
  import sourceLicenseAdminImg from '@/assets/images/webcode/source-license-admin.jpg';
  import sourceLicenseUserImg from '@/assets/images/webcode/source-license-user.jpg';

  const router = useRouter();
  const priceRef = ref<HTMLElement | null>(null);
  const sourceEntitlement = ref<any>(null);

  const loadMySourceLicense = async () => {
    if (!localStorage.getItem('token')) {
      sourceEntitlement.value = null;
      return;
    }
    try {
      const res = normalizeApiResponse(await getMySourceLicenseAsync());
      if (res.status === 200 && res.data?.entitlement) {
        sourceEntitlement.value = res.data.entitlement;
      }
    } catch (error) {
      sourceEntitlement.value = null;
    }
  };

  onMounted(loadMySourceLicense);

  const handleSourcePaid = () => {
    loadMySourceLicense();
  };

  const scrollToPricing = () => {
    priceRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const scrollToDelivery = () => {
    document.getElementById('delivery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const goSourceLicense = () => {
    router.push('/person/sourceLicense');
  };
  const contactWechat = async () => {
    const wechat = 'LHQfighting';
    try {
      await navigator.clipboard.writeText(wechat);
      ElMessage.success(`作者微信号 ${wechat} 已复制，添加请备注猫步简历`);
    } catch (error) {
      ElMessage.success(`作者微信：${wechat}（添加请备注猫步简历）`);
    }
  };

  // 多种交付方式
  const deliveryList = [
    {
      icon: '⚡',
      title: '在线支付即时授权',
      desc: '支持支付宝 / 微信扫码支付，支付成功后自动生成源码授权记录与赠送会员，无需等待人工开通。',
      points: ['自动识别旧授权并按价值抵扣', '支付成功即时生效', '订单与授权记录可追溯']
    },
    {
      icon: '↓',
      title: '个人中心自助下载',
      desc: '登录后进入「个人中心 → 源码授权」，查看授权版本、更新权益、授权码与所有可下载的已发布版本。',
      points: ['展示版本更新说明与文件信息', '支持下载源码包并校验 SHA256', '历史授权记录清晰可查']
    },
    {
      icon: '✉',
      title: '版本更新邮件推送',
      desc: '后台发布新版本后，按授权版本与更新有效期筛选收件人，批量推送更新说明与下载入口。',
      points: ['按授权档位精准筛选', '支持测试邮件与失败重试', '发送记录与送达状态可追踪']
    },
    {
      icon: '⇅',
      title: '后台灵活交付管理',
      desc: '管理员可上传源码包到对象存储或填写外部下载链接，也可手工补录授权、发送最新版本和撤销恢复。',
      points: ['支持 MinIO 上传与外链', '支持手工录入与历史用户迁移', '支持升级、退款与授权状态管理']
    }
  ];

  const deliveryFlow = [
    { title: '选择版本', desc: '按需求和预算选择，正式上线 / 长期运营建议直接选永久更新版' },
    { title: '在线支付', desc: '支付宝或微信扫码完成支付，升级订单自动计算抵扣金额' },
    { title: '获取授权', desc: '系统自动生成授权记录，可在个人中心查看授权码与下载版本' },
    { title: '持续更新', desc: '永久更新版持续同步官网功能，个人中心可下载并支持邮件推送' }
  ];

  // 界面截图
  const showcaseItems = [
    {
      key: 'designer',
      tab: '简历设计器',
      kicker: '可视化简历设计',
      title: '所见即所得的简历设计器',
      image: indexMacImg,
      desc: '新版简历设计器支持模块化编辑、实时预览和多套模板风格切换，帮助用户快速完成专业简历。',
      points: ['左侧模块导航，右侧属性配置', '实时预览，支持字体、颜色与布局调整', '一键导出 PDF 与在线预览']
    },
    {
      key: 'sourceAdmin',
      tab: '源码授权中心',
      kicker: '后台交付管理',
      title: '源码授权与交付中心',
      image: sourceLicenseAdminImg,
      desc: '统一管理在线订单、手工授权与历史付费用户，发布版本后可按授权范围推送邮件并追踪发送记录。',
      points: ['授权统计、筛选、新增、编辑与撤销恢复', '版本发布支持上传源码包或填写外部下载链接', '收件人预览、测试邮件、批量发送与失败重试']
    },
    {
      key: 'sourceUser',
      tab: '我的源码授权',
      kicker: '用户自助服务',
      title: '个人中心 · 源码授权',
      image: sourceLicenseUserImg,
      desc: '购买用户可以在个人中心查看当前授权权益、历史授权记录，并自助下载当前可用版本。',
      points: ['展示授权版本、服务类型与更新权益', '下载源码包，查看更新说明与 SHA256', '授权码、订单号与历史记录清晰可查']
    },
    {
      key: 'admin',
      tab: '管理后台',
      kicker: '完整后台系统',
      title: '完善的后台管理系统',
      image: backSystem1Img,
      desc: '覆盖模板、评论、文章、简币、会员、支付订单与源码授权等模块的后台管理系统。',
      points: ['注册用户、收入与每日支付统计', '统一支付订单与源码授权中心', '模板、内容与资源分享管理']
    },
    {
      key: 'templates',
      tab: '模板与内容',
      kicker: '内容运营管理',
      title: '模板、文章与资源管理',
      image: backSystem2Img,
      desc: '内置模板列表、审核状态、封面预览和分类管理，便于持续运营简历模板与内容资源。',
      points: ['模板列表、审核与分类管理', 'Word / PPT 模板与文章管理', '支持用户模板与多角色管理']
    },
    {
      key: 'editor',
      tab: '可视化编辑',
      kicker: '模板与在线编辑',
      title: '在线编辑器与模板设计',
      image: backSystem3Img,
      desc: '提供可视化编辑器，支持拖拽模块、样式调整与实时预览，方便维护自有模板库。',
      points: ['可视化拖拽编辑与实时预览', '支持字体、颜色与模块风格调整', '一键保存模板与在线简历']
    }
  ];

  const activeShowcase = ref('designer');
  const showcasePreviewList = computed(() => showcaseItems.map((item) => item.image));
  const activeShowcaseIndex = computed(() =>
    Math.max(
      0,
      showcaseItems.findIndex((item) => item.key === activeShowcase.value)
    )
  );
  const activeShowcaseItem = computed(
    () => showcaseItems.find((item) => item.key === activeShowcase.value) || showcaseItems[0]
  );

  // 交付清单
  const cardList = ref<Array<any>>([
    {
      iconfont: 'icon-codepen',
      title: '整套前端源码',
      introduce: 'Vue3 + Vite + TypeScript 完整前端源码，包含简历设计器、模板中心、个人中心与源码授权页，可直接运行构建。'
    },
    {
      iconfont: 'icon-_houduankaifa',
      title: '完整后端源码',
      introduce:
        'NestJS + MongoDB 后端源码，包含用户、简历、模板、会员、简币、AI、统一支付与源码授权交付体系；永久更新版同步官网完整模块（含组织入驻、导出记录等）。'
    },
    {
      iconfont: 'icon-database',
      title: 'MongoDB 数据库',
      introduce: '提供数据库模型定义、配置说明与测试数据，快速理解数据结构并完成本地初始化。'
    },
    {
      iconfont: 'icon-fuwuqi',
      title: 'MinIO 对象存储',
      introduce: '网站文件与源码包存储依赖的 MinIO 服务说明，手把手教你完成安装、配置与对接。'
    },
    {
      iconfont: 'icon-duqumoban',
      title: '上千套简历模板',
      introduce: '配套 Word 简历模板与 PPT 模板资源，可根据需要选择上传到自己的站点运营。'
    },
    {
      iconfont: 'icon-wendang',
      title: '一键部署与部署文档',
      introduce:
        '永久更新版提供一键部署脚本与完整文档，覆盖自动构建 / 上传 / 启动 / 健康检查以及备份、回滚、清理工具；历史老版本需按文档手动部署。'
    },
    {
      iconfont: 'icon-zhinan',
      title: '项目开发指南',
      introduce: '讲解项目结构、模板开发、后台接口扩展与常见功能改造思路，二次开发更高效。'
    },
    {
      iconfont: 'icon-fuzhi',
      title: '源码授权与更新',
      introduce:
        '个人中心自助下载、版本更新说明与邮件推送、旧授权升级抵扣；永久更新版持续同步官网新功能与存量 Bug 修复。'
    },
    {
      iconfont: 'icon-zuozhe',
      title: '作者贴心服务',
      introduce: '添加作者微信加入交流群，遇到部署与开发问题可获得及时解答与指导；永久更新版包含一对一技术指导与二次开发指导。'
    }
  ]);
</script>
<style lang="scss" scoped>
  .web-code-box {
    position: relative;
    width: 100%;
    background: #ffffff;
    color: #0f172a;
    overflow: hidden;
  }

  .section-block {
    position: relative;
    padding: 82px 0;
    scroll-margin-top: 76px;
  }

  .section-inner {
    width: 1250px;
    max-width: calc(100% - 32px);
    margin: 0 auto;
  }

  /* ============ Hero ============ */
  .hero-section {
    position: relative;
    padding: 78px 0 70px;
    background: linear-gradient(135deg, #061c18 0%, #0a2d28 46%, #0b3a3a 100%);
    color: #ffffff;
    overflow: hidden;
  }

  .hero-grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.9), transparent 88%);
    pointer-events: none;
  }

  .hero-glow {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    pointer-events: none;
  }

  .hero-glow-a {
    width: 520px;
    height: 520px;
    right: 4%;
    top: -120px;
    background: rgba(16, 185, 129, 0.28);
  }

  .hero-glow-b {
    width: 420px;
    height: 420px;
    left: -100px;
    bottom: -160px;
    background: rgba(56, 189, 248, 0.16);
  }

  .hero-inner {
    position: relative;
    z-index: 2;
    width: 1250px;
    max-width: calc(100% - 32px);
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    align-items: center;
    gap: 54px;
  }

  .hero-copy {
    min-width: 0;
  }

  .hero-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.06);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.8px;
    color: #c7f7e5;
    backdrop-filter: blur(8px);

    .eyebrow-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.16);
    }
  }

  .hero-copy h1 {
    margin: 22px 0 18px;
    font-size: 48px;
    line-height: 1.18;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #ffffff;

    span {
      display: block;
      margin-top: 6px;
      font-size: 38px;
      line-height: 1.28;
      font-weight: 700;
      background: linear-gradient(90deg, #6ee7b7 0%, #7dd3fc 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
  }

  .hero-lead {
    margin: 0 0 26px;
    max-width: 560px;
    font-size: 15px;
    line-height: 1.85;
    color: rgba(226, 246, 240, 0.78);
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .btn-primary,
  .btn-ghost {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 46px;
    padding: 0 22px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.22s ease;
    border: 1px solid transparent;
    white-space: nowrap;
  }

  .btn-primary {
    color: #052e22;
    background: linear-gradient(135deg, #6ee7b7 0%, #34d399 100%);
    box-shadow: 0 12px 28px rgba(52, 211, 153, 0.3);

    .btn-arrow {
      font-size: 16px;
      transition: transform 0.2s ease;
    }

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 16px 34px rgba(52, 211, 153, 0.4);

      .btn-arrow {
        transform: translateX(3px);
      }
    }

    &.is-light {
      color: #064e3b;
      background: #ffffff;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.18);
    }
  }

  .btn-ghost {
    color: #e6fff6;
    border-color: rgba(255, 255, 255, 0.22);
    background: rgba(255, 255, 255, 0.07);
    backdrop-filter: blur(8px);

    &:hover {
      background: rgba(255, 255, 255, 0.14);
      border-color: rgba(255, 255, 255, 0.36);
      transform: translateY(-2px);
    }

    &.is-light {
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.34);
      background: rgba(255, 255, 255, 0.1);
    }
  }

  .hero-trust {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
    margin-top: 32px;
    padding-top: 24px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);

    .trust-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;

      strong {
        font-size: 14px;
        color: #ffffff;
      }

      span {
        font-size: 11px;
        line-height: 1.5;
        color: rgba(203, 234, 226, 0.66);
      }
    }
  }

  .hero-visual {
    position: relative;
    min-width: 0;
    padding: 12px 0 22px;
  }

  .mockup-frame {
    position: relative;
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.08);
    box-shadow: 0 30px 70px rgba(0, 0, 0, 0.35);
    backdrop-filter: blur(10px);
    overflow: hidden;
    transform: perspective(1200px) rotateY(-4deg) rotateX(2deg);

    img {
      display: block;
      width: 100%;
      height: auto;
      background: #0b2320;
    }
  }

  .mockup-bar,
  .shot-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 38px;
    padding: 0 14px;
    background: rgba(4, 22, 19, 0.72);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    color: rgba(226, 246, 240, 0.72);
    font-size: 11px;

    em {
      font-style: normal;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .mockup-dots {
    display: flex;
    gap: 6px;
    flex-shrink: 0;

    span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.28);

      &:nth-child(1) {
        background: #fb7185;
      }
      &:nth-child(2) {
        background: #fbbf24;
      }
      &:nth-child(3) {
        background: #34d399;
      }
    }
  }

  .float-card {
    position: absolute;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 14px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.95);
    color: #0f172a;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.25);
    border: 1px solid rgba(255, 255, 255, 0.65);

    .float-icon {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 800;

      &.is-green {
        color: #0f9d6f;
        background: #e7fbf3;
      }

      &.is-blue {
        color: #2563eb;
        background: #e8f1ff;
      }
    }

    div {
      display: flex;
      flex-direction: column;
      gap: 2px;
      line-height: 1.35;
    }

    strong {
      font-size: 12px;
      color: #0f172a;
    }

    small {
      font-size: 10px;
      color: #7c8aa0;
    }
  }

  .float-card-a {
    left: -22px;
    bottom: 8px;
  }

  .float-card-b {
    right: -18px;
    top: 44px;
  }

  .hero-license-bar {
    position: relative;
    z-index: 3;
    width: 1250px;
    max-width: calc(100% - 32px);
    margin: 38px auto 0;
    padding: 14px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.09);
    backdrop-filter: blur(12px);

    .license-bar-left {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 12px;
      min-width: 0;
    }

    .license-badge {
      display: inline-flex;
      padding: 4px 10px;
      border-radius: 999px;
      background: linear-gradient(135deg, #34d399, #22d3ee);
      color: #042f2e;
      font-size: 11px;
      font-weight: 800;
      flex-shrink: 0;
    }

    strong {
      font-size: 16px;
      color: #ffffff;
    }

    .license-desc {
      font-size: 12px;
      color: rgba(214, 245, 236, 0.74);
      line-height: 1.5;
    }

    .license-bar-btn {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 38px;
      padding: 0 16px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.22);
      }
    }
  }

  /* ============ Pricing ============ */
  .pricing-section {
    padding-top: 84px;
    background: #ffffff;
  }

  /* ============ Delivery ============ */
  .delivery-section {
    background: linear-gradient(180deg, #f4fbf8 0%, #ffffff 100%);
  }

  .delivery-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 18px;
    margin-top: 42px;
  }

  .delivery-card {
    position: relative;
    padding: 24px 20px 22px;
    border-radius: 18px;
    background: #ffffff;
    border: 1px solid #e4edf4;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.045);
    transition: transform 0.24s ease, box-shadow 0.24s ease, border-color 0.24s ease;

    &:hover {
      transform: translateY(-5px);
      border-color: #bfe8d8;
      box-shadow: 0 16px 36px rgba(16, 185, 129, 0.12);
    }

    .delivery-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .delivery-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 46px;
      height: 46px;
      border-radius: 14px;
      font-size: 19px;
      font-weight: 800;
      color: #0f9d6f;
      background: linear-gradient(135deg, #e9fbf4, #eff6ff);
      border: 1px solid #d6f1e6;
    }

    .delivery-no {
      font-size: 26px;
      font-weight: 800;
      color: #e2eaf2;
      letter-spacing: 1px;
    }

    h4 {
      margin: 0 0 10px;
      font-size: 17px;
      font-weight: 700;
      color: #0f172a;
    }

    p {
      margin: 0 0 14px;
      font-size: 13px;
      line-height: 1.75;
      color: #64748b;
    }

    .delivery-points {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;

      li {
        display: flex;
        align-items: flex-start;
        gap: 7px;
        font-size: 12px;
        line-height: 1.55;
        color: #3f4c5f;

        span {
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 16px;
          height: 16px;
          margin-top: 2px;
          border-radius: 50%;
          background: #e6faf2;
          color: #0f9d6f;
          font-size: 9px;
          font-weight: 800;
        }
      }
    }
  }

  .delivery-flow {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin-top: 22px;
    padding: 18px 20px;
    border-radius: 16px;
    background: #ffffff;
    border: 1px dashed #cfe7dd;

    .flow-step {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding-right: 16px;

      .flow-num {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 26px;
        height: 26px;
        border-radius: 8px;
        background: #ecfbf4;
        color: #0f9d6f;
        font-size: 12px;
        font-weight: 800;
      }

      .flow-content {
        min-width: 0;

        h5 {
          margin: 0 0 4px;
          font-size: 13px;
          font-weight: 700;
          color: #162033;
        }

        p {
          margin: 0;
          font-size: 11px;
          line-height: 1.6;
          color: #7b8a9e;
        }
      }

      .flow-arrow {
        position: absolute;
        right: 0;
        top: 2px;
        color: #b8d8cb;
        font-size: 15px;
        font-weight: 700;
      }
    }
  }

  /* ============ Showcase ============ */
  .showcase-section {
    background: #ffffff;
  }

  .showcase-tabs {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin: 36px 0 24px;
  }

  .showcase-tab {
    padding: 9px 16px;
    border-radius: 999px;
    border: 1px solid #e2eaf3;
    background: #ffffff;
    color: #5b6b80;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: #a7dfca;
      color: #0f9d6f;
    }

    &.active {
      color: #ffffff;
      border-color: transparent;
      background: linear-gradient(135deg, #10b981, #0d9488);
      box-shadow: 0 8px 18px rgba(16, 185, 129, 0.24);
    }
  }

  .showcase-stage {
    display: grid;
    grid-template-columns: minmax(0, 1.55fr) minmax(0, 0.85fr);
    gap: 24px;
    align-items: stretch;
  }

  .showcase-shot {
    border-radius: 20px;
    border: 1px solid #e3ebf4;
    background: #ffffff;
    box-shadow: 0 18px 50px rgba(15, 23, 42, 0.1);
    overflow: hidden;

    .shot-bar {
      background: #f4f7fb;
      border-bottom: 1px solid #e5edf5;
      color: #64748b;

      .shot-tip {
        margin-left: auto;
        font-size: 11px;
        color: #94a3b8;
        white-space: nowrap;
      }

      .mockup-dots span {
        background: #cbd5e1;

        &:nth-child(1) {
          background: #fb7185;
        }
        &:nth-child(2) {
          background: #fbbf24;
        }
        &:nth-child(3) {
          background: #34d399;
        }
      }
    }

    .shot-body {
      height: 470px;
      padding: 12px;
      box-sizing: border-box;
      background: #f7fafc;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .shot-image {
      width: 100%;
      height: 100%;
      cursor: zoom-in;
      border-radius: 12px;
      overflow: hidden;
      background: #ffffff;
      border: 1px solid #e6edf5;

      :deep(img) {
        display: block;
      }
    }

    .shot-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #94a3b8;
      font-size: 13px;
    }
  }

  .showcase-info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 28px 26px;
    border-radius: 20px;
    background: linear-gradient(180deg, #f8fcfb 0%, #ffffff 100%);
    border: 1px solid #e4eef6;

    .showcase-kicker {
      display: inline-flex;
      align-self: flex-start;
      padding: 4px 11px;
      border-radius: 999px;
      background: #e9faf3;
      color: #0f9d6f;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.4px;
    }

    h3 {
      margin: 14px 0 12px;
      font-size: 24px;
      line-height: 1.35;
      font-weight: 800;
      color: #0f172a;
    }

    p {
      margin: 0 0 18px;
      font-size: 13px;
      line-height: 1.8;
      color: #64748b;
    }

    .showcase-points {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;

      li {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        font-size: 13px;
        line-height: 1.6;
        color: #334155;
      }

      .point-check {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        margin-top: 1px;
        border-radius: 50%;
        background: #e7faf2;
        color: #0f9d6f;
        font-size: 10px;
        font-weight: 800;
      }
    }

    .showcase-pager {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 24px;

      .pager-dot {
        width: 26px;
        height: 5px;
        border-radius: 999px;
        border: none;
        padding: 0;
        background: #dbe5ef;
        cursor: pointer;
        transition: all 0.2s ease;

        &.active {
          width: 40px;
          background: linear-gradient(90deg, #10b981, #0d9488);
        }
      }
    }
  }

  /* ============ Included ============ */
  .included-section {
    background: linear-gradient(180deg, #f6f9fc 0%, #ffffff 100%);
  }

  .card-list-box {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
    margin-top: 42px;
  }

  /* ============ Tech ============ */
  .tech-section {
    padding-top: 20px;
    background: #ffffff;
  }

  .tech-panel {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    gap: 34px;
    align-items: center;
    padding: 40px 44px;
    border-radius: 24px;
    background: linear-gradient(135deg, #071f1c 0%, #0b3230 100%);
    color: #ffffff;
    box-shadow: 0 24px 60px rgba(7, 31, 28, 0.22);
    overflow: hidden;
  }

  .tech-copy {
    min-width: 0;

    .tech-eyebrow {
      display: inline-flex;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(52, 211, 153, 0.14);
      color: #6ee7b7;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.6px;
    }

    h2 {
      margin: 14px 0 12px;
      font-size: 28px;
      line-height: 1.35;
      font-weight: 800;
      color: #ffffff;
    }

    p {
      margin: 0 0 18px;
      font-size: 13px;
      line-height: 1.85;
      color: rgba(216, 241, 234, 0.74);
    }

    .tech-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;

      span {
        padding: 5px 11px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.06);
        font-size: 11px;
        color: #d7f4eb;
      }
    }
  }

  .tech-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .tech-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.1);

    .tech-label {
      font-size: 11px;
      color: #6ee7b7;
      font-weight: 700;
      letter-spacing: 0.4px;
    }

    strong {
      font-size: 14px;
      color: #ffffff;
    }

    small {
      font-size: 11px;
      line-height: 1.5;
      color: rgba(214, 241, 233, 0.66);
    }
  }

  /* ============ FAQ ============ */
  .faq-section {
    background: linear-gradient(180deg, #ffffff 0%, #f5faf8 100%);
  }

  /* ============ Final CTA ============ */
  .final-cta-section {
    padding: 0 0 80px;
    background: linear-gradient(180deg, #f5faf8 0%, #ffffff 100%);
  }

  .final-cta-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
    padding: 34px 40px;
    border-radius: 24px;
    background: linear-gradient(135deg, #06201b 0%, #0a332e 55%, #0b3d3d 100%);
    color: #ffffff;
    box-shadow: 0 24px 60px rgba(6, 32, 27, 0.24);
    position: relative;
    overflow: hidden;

    &::after {
      content: '';
      position: absolute;
      right: -80px;
      top: -100px;
      width: 280px;
      height: 280px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(52, 211, 153, 0.25), transparent 68%);
      pointer-events: none;
    }

    .final-cta-copy {
      position: relative;
      z-index: 1;
      min-width: 0;

      .final-eyebrow {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.8px;
        color: #6ee7b7;
      }

      h2 {
        margin: 8px 0 10px;
        font-size: 27px;
        line-height: 1.35;
        font-weight: 800;
        color: #ffffff;
      }

      p {
        margin: 0;
        font-size: 13px;
        line-height: 1.7;
        color: rgba(214, 241, 233, 0.74);
      }
    }

    .final-cta-actions {
      position: relative;
      z-index: 1;
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      flex-shrink: 0;
    }
  }

  /* ============ Responsive ============ */
  @media screen and (max-width: 1180px) {
    .hero-inner {
      grid-template-columns: minmax(0, 1fr);
      gap: 40px;
    }

    .hero-copy h1 {
      font-size: 42px;

      span {
        font-size: 32px;
      }
    }

    .hero-visual {
      max-width: 760px;
      width: 100%;
      margin: 0 auto;
    }

    .delivery-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .delivery-flow {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px 22px;

      .flow-step:nth-child(2n) .flow-arrow {
        display: none;
      }
    }

    .showcase-stage {
      grid-template-columns: minmax(0, 1fr);
    }

    .showcase-info {
      padding: 24px 22px;
    }

    .card-list-box {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .tech-panel {
      grid-template-columns: minmax(0, 1fr);
      gap: 26px;
      padding: 32px 28px;
    }

    .final-cta-card {
      flex-direction: column;
      align-items: flex-start;
      padding: 28px 26px;
    }
  }

  @media screen and (max-width: 768px) {
    .section-block {
      padding: 54px 0;
      scroll-margin-top: 64px;
    }

    .hero-section {
      padding: 46px 0 44px;
    }

    .hero-copy h1 {
      margin: 18px 0 14px;
      font-size: 30px;
      line-height: 1.3;

      span {
        margin-top: 4px;
        font-size: 23px;
        line-height: 1.4;
      }
    }

    .hero-lead {
      font-size: 13px;
      line-height: 1.75;
      margin-bottom: 20px;
    }

    .hero-actions {
      .btn-primary,
      .btn-ghost {
        flex: 1;
        min-width: 140px;
        height: 44px;
        padding: 0 14px;
        font-size: 13px;
      }
    }

    .hero-trust {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 12px;
      margin-top: 24px;
      padding-top: 18px;

      .trust-item strong {
        font-size: 13px;
      }
    }

    .mockup-frame {
      transform: none;
      border-radius: 14px;
    }

    .float-card {
      padding: 8px 10px;
      border-radius: 11px;

      .float-icon {
        width: 24px;
        height: 24px;
        font-size: 12px;
        border-radius: 8px;
      }

      strong {
        font-size: 11px;
      }

      small {
        display: none;
      }
    }

    .float-card-a {
      left: 6px;
      bottom: 6px;
    }

    .float-card-b {
      right: 6px;
      top: 44px;
    }

    .hero-license-bar {
      flex-direction: column;
      align-items: flex-start;
      margin-top: 24px;
      padding: 14px;

      .license-bar-btn {
        width: 100%;
        justify-content: center;
      }
    }

    .delivery-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 14px;
      margin-top: 28px;
    }

    .delivery-flow {
      grid-template-columns: minmax(0, 1fr);
      gap: 14px;
      padding: 16px;
      margin-top: 16px;

      .flow-step {
        padding-right: 0;

        .flow-arrow {
          display: none;
        }
      }
    }

    .showcase-tabs {
      margin: 26px 0 18px;
      gap: 8px;

      .showcase-tab {
        padding: 8px 13px;
        font-size: 12px;
      }
    }

    .showcase-shot {
      border-radius: 16px;

      .shot-bar {
        height: 34px;
        padding: 0 10px;

        .shot-tip {
          display: none;
        }
      }

      .shot-body {
        height: 260px;
        padding: 8px;
      }
    }

    .showcase-info {
      padding: 20px 18px;
      border-radius: 16px;

      h3 {
        font-size: 20px;
      }

      p {
        font-size: 12.5px;
      }

      .showcase-points li {
        font-size: 12.5px;
      }
    }

    .card-list-box {
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
      margin-top: 28px;
    }

    .tech-section {
      padding-top: 0;
    }

    .tech-panel {
      padding: 24px 18px;
      border-radius: 18px;
    }

    .tech-copy {
      h2 {
        font-size: 22px;
      }

      p {
        font-size: 12.5px;
      }
    }

    .tech-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .final-cta-section {
      padding-bottom: 54px;
    }

    .final-cta-card {
      padding: 24px 18px;
      border-radius: 18px;

      .final-cta-copy h2 {
        font-size: 22px;
      }

      .final-cta-actions {
        width: 100%;

        .btn-primary,
        .btn-ghost {
          flex: 1;
          min-width: 130px;
          height: 42px;
          padding: 0 14px;
          font-size: 13px;
        }
      }
    }
  }
</style>

<style lang="scss">
  .web-code-box {
    p {
      word-break: normal;
      overflow-wrap: break-word;
    }
  }

  .source-pay-dialog,
  .source-success-dialog {
    p {
      word-break: normal;
      overflow-wrap: break-word;
    }
  }
</style>
