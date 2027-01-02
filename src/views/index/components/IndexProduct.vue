<template>
  <section class="home-hero">
    <div class="home-hero__bg" aria-hidden="true">
      <span class="blob blob--mint"></span>
      <span class="blob blob--sky"></span>
      <span class="blob blob--violet"></span>
      <span class="grid-dots"></span>
    </div>

    <div class="home-hero__inner">
      <div class="home-hero__content">
        <div class="hero-badge">
          <span class="hero-badge__dot"></span>
          开源免费 · AI 驱动 · 专业简历平台
        </div>

        <h1 class="hero-title">
          一款开源、免费、专业的
          <span class="hero-title__gradient">AI 简历生成制作神器</span>
        </h1>

        <p class="hero-desc">
          提供智能简历生成、专业简历评估、智能润色修改等功能，交付源码级 JSON
          格式；支持导出超高清 PDF、Markdown 和图片等多种格式，满足不同场景需求。
        </p>

        <div class="hero-actions">
          <button type="button" class="hero-btn hero-btn--primary" @click="freeMakeResume">
            <span>免费制作专业简历</span>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
          <button type="button" class="hero-btn hero-btn--ghost" @click="goToAiDiagnostic">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              />
              <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8" />
            </svg>
            <span>免费 AI 诊断简历</span>
          </button>
        </div>

        <button
          type="button"
          class="hero-diagnosis"
          aria-label="查看 AI 简历诊断示例并开始诊断"
          @click="goToAiDiagnostic"
        >
          <span class="hero-diagnosis__head">
            <span class="hero-diagnosis__title">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="m12 3 1.7 4.6L18.3 9l-4.6 1.4L12 15l-1.7-4.6L5.7 9l4.6-1.4L12 3Z"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                />
              </svg>
              AI 简历诊断 · 示例报告
            </span>
            <span class="hero-diagnosis__cta">
              立即诊断
              <span aria-hidden="true">→</span>
            </span>
          </span>
          <span class="hero-diagnosis__scores">
            <span v-for="item in diagnosisScores" :key="item.label" class="hero-score">
              <span class="hero-score__top">
                <span>{{ item.label }}</span>
                <strong>{{ item.score }}</strong>
              </span>
              <span class="hero-score__bar">
                <i :style="{ width: `${item.score}%` }"></i>
              </span>
            </span>
          </span>
        </button>

        <div class="hero-seo-links">
          <a href="/resume-examples/">76 个岗位简历范文</a>
          <a href="/resume-templates/">按行业选择简历模板</a>
          <a href="/aiDiagnosticCV">AI 简历诊断</a>
        </div>

        <div class="hero-features">
          <div v-for="item in heroFeatures" :key="item.title" class="hero-feature">
            <div class="hero-feature__icon">
              <img :src="item.icon" :alt="item.title" :title="item.title" />
            </div>
            <div class="hero-feature__text">
              <strong>{{ item.title }}</strong>
              <span>{{ item.desc }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="home-hero__visual">
        <div class="hero-visual">
          <div class="hero-visual__bar">
            <span class="bar-dots"><i></i><i></i><i></i></span>
            <span class="bar-title">猫步简历 · 在线简历编辑器</span>
          </div>
          <div class="hero-visual__body">
            <img
              src="@/assets/images/home/cover.svg"
              alt="猫步简历在线编辑器"
              title="猫步简历在线编辑器"
              fetchpriority="high"
              decoding="async"
            />
          </div>
        </div>

        <div class="hero-float hero-float--top">
          <span class="hero-float__icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span>
            <strong>AI 智能润色</strong>
            <small>让表达更专业</small>
          </span>
        </div>

        <div class="hero-float hero-float--bottom">
          <span class="hero-float__icon hero-float__icon--blue">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linejoin="round"
              />
              <path
                d="M14 3v5h5M9 13h6M9 17h4"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <span>
            <strong>多格式导出</strong>
            <small>PDF · Markdown · 图片</small>
          </span>
        </div>
      </div>
    </div>

    <button type="button" class="hero-scroll" aria-label="向下浏览" @click.prevent="seeMore">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="m6 9 6 6 6-6"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </section>
</template>

<script lang="ts" setup>
  import { closeGlobalLoading } from '@/utils/common';
  import { useRouter } from 'vue-router';
  import { onUnmounted } from 'vue';
  import aiOptimizeIcon from '@/assets/images/home/ai-optimize.svg';
  import aiEditIcon from '@/assets/images/home/ai-edit.svg';
  import aiTranslateIcon from '@/assets/images/home/ai-translate.svg';
  import aiCreateIcon from '@/assets/images/home/ai-create.svg';

  const emit = defineEmits(['freeMake', 'seeMore']);

  const heroFeatures = [
    { title: 'AI 诊断', desc: '发现简历问题', icon: aiOptimizeIcon },
    { title: 'AI 润色', desc: '优化专业表达', icon: aiEditIcon },
    { title: 'AI 翻译', desc: '多语言简历', icon: aiTranslateIcon },
    { title: 'AI 生成', desc: '快速生成简历', icon: aiCreateIcon }
  ];

  const diagnosisScores = [
    { label: '结构完整度', score: 72 },
    { label: '表达专业度', score: 68 },
    { label: '岗位匹配度', score: 61 }
  ];

  const router = useRouter();

  const freeMakeResume = () => {
    emit('freeMake');
  };

  const goToAiDiagnostic = () => {
    router.push({ path: '/aiDiagnosticCV' });
  };

  const seeMore = () => {
    emit('seeMore');
  };

  onUnmounted(() => {
    closeGlobalLoading();
  });
</script>

<style lang="scss" scoped>
  .home-hero {
    position: relative;
    width: 100%;
    min-height: min(860px, calc(100vh - 68px));
    padding: 68px 0 60px;
    box-sizing: border-box;
    overflow: hidden;
    background:
      radial-gradient(circle at 12% 18%, rgba(167, 243, 208, 0.32), transparent 34%),
      radial-gradient(circle at 88% 24%, rgba(191, 219, 254, 0.38), transparent 32%),
      radial-gradient(circle at 72% 86%, rgba(221, 214, 254, 0.3), transparent 30%),
      linear-gradient(180deg, #fbfffd 0%, #f4f8ff 58%, #ffffff 100%);
  }

  .home-hero__bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }

  .blob {
    position: absolute;
    border-radius: 999px;
    filter: blur(10px);
    opacity: 0.65;
  }

  .blob--mint {
    top: 12%;
    left: -8%;
    width: 360px;
    height: 360px;
    background: radial-gradient(circle, rgba(110, 231, 183, 0.35), transparent 68%);
  }

  .blob--sky {
    top: 4%;
    right: -6%;
    width: 440px;
    height: 440px;
    background: radial-gradient(circle, rgba(125, 211, 252, 0.32), transparent 68%);
  }

  .blob--violet {
    bottom: -18%;
    left: 38%;
    width: 420px;
    height: 420px;
    background: radial-gradient(circle, rgba(196, 181, 253, 0.24), transparent 68%);
  }

  .grid-dots {
    position: absolute;
    top: 22%;
    right: 6%;
    width: 240px;
    height: 160px;
    background-image: radial-gradient(rgba(14, 164, 114, 0.18) 1px, transparent 1px);
    background-size: 16px 16px;
    mask-image: linear-gradient(135deg, #000, transparent 76%);
    -webkit-mask-image: linear-gradient(135deg, #000, transparent 76%);
    opacity: 0.7;
  }

  .home-hero__inner {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    align-items: center;
    gap: 48px;
    width: 100%;
    max-width: 1280px;
    min-height: calc(min(860px, 100vh) - 128px);
    margin: 0 auto;
    padding: 0 32px;
    box-sizing: border-box;
  }

  .home-hero__content {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    max-width: 640px;
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 12px;
    margin-bottom: 20px;
    border: 1px solid rgba(14, 164, 114, 0.16);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.76);
    color: #0b7f59;
    font-size: 12px;
    font-weight: 650;
    letter-spacing: 0.02em;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
    backdrop-filter: blur(8px);
  }

  .hero-badge__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #0ea472;
    box-shadow: 0 0 0 4px rgba(14, 164, 114, 0.12);
  }

  .hero-title {
    margin: 0;
    color: #0f172a;
    font-size: clamp(36px, 4.3vw, 56px);
    font-weight: 850;
    letter-spacing: -0.035em;
    line-height: 1.16;
  }

  .hero-title__gradient {
    display: block;
    margin-top: 4px;
    background: linear-gradient(100deg, #0b8f65 0%, #0ea472 42%, #2563eb 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .hero-desc {
    max-width: 590px;
    margin: 22px 0 0;
    color: #526071;
    font-size: 15.5px;
    line-height: 1.85;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 30px;
  }

  .hero-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 50px;
    padding: 0 22px;
    border-radius: 14px;
    font-family: inherit;
    font-size: 15px;
    font-weight: 650;
    cursor: pointer;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease,
      background-color 0.2s ease,
      border-color 0.2s ease;

    svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.4);
      outline-offset: 2px;
    }
  }

  .hero-btn--primary {
    border: 1px solid transparent;
    background: linear-gradient(135deg, #0ea472 0%, #0b8f65 55%, #0b7f59 100%);
    color: #fff;
    box-shadow: 0 12px 26px rgba(14, 164, 114, 0.26);

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 16px 32px rgba(14, 164, 114, 0.32);
    }
  }

  .hero-btn--ghost {
    border: 1px solid rgba(15, 23, 42, 0.1);
    background: rgba(255, 255, 255, 0.82);
    color: #1e293b;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
    backdrop-filter: blur(10px);

    svg {
      color: #0b8f65;
    }

    &:hover {
      border-color: rgba(14, 164, 114, 0.28);
      background: #fff;
      color: #0b7f59;
      transform: translateY(-2px);
    }
  }

  .hero-diagnosis {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
    max-width: 520px;
    margin-top: 18px;
    padding: 12px 14px;
    border: 1px solid rgba(14, 164, 114, 0.14);
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.72);
    color: inherit;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
    backdrop-filter: blur(10px);
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.32);
      box-shadow: 0 10px 24px rgba(14, 164, 114, 0.12);
      transform: translateY(-2px);

      .hero-diagnosis__cta {
        color: #0b7f59;
      }
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.4);
      outline-offset: 2px;
    }
  }

  .hero-diagnosis__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .hero-diagnosis__title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #172033;
    font-size: 12px;
    font-weight: 700;

    svg {
      width: 15px;
      height: 15px;
      color: #0b8f65;
      flex-shrink: 0;
    }
  }

  .hero-diagnosis__cta {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: #0b8f65;
    font-size: 11.5px;
    font-weight: 650;
    white-space: nowrap;
    transition: color 0.18s ease;
  }

  .hero-diagnosis__scores {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .hero-score {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .hero-score__top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px;
    color: #64748b;
    font-size: 10.5px;
    white-space: nowrap;

    strong {
      color: #0b8f65;
      font-size: 12px;
      font-weight: 750;
      font-variant-numeric: tabular-nums;
    }
  }

  .hero-score__bar {
    display: block;
    height: 4px;
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.07);
    overflow: hidden;

    i {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, #0ea472, #38bdf8);
      transform-origin: left;
      animation: scoreGrow 1.1s ease both;
    }
  }

  @keyframes scoreGrow {
    from {
      transform: scaleX(0.2);
      opacity: 0.4;
    }
    to {
      transform: scaleX(1);
      opacity: 1;
    }
  }

  .hero-seo-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 14px;

    a {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border: 1px solid rgba(14, 164, 114, 0.14);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.62);
      color: #0b7f59;
      font-size: 12px;
      font-weight: 550;
      line-height: 1.6;
      text-decoration: none;
      transition:
        background-color 0.18s ease,
        border-color 0.18s ease,
        transform 0.18s ease;

      &:hover {
        border-color: rgba(14, 164, 114, 0.34);
        background: #ecfdf5;
        transform: translateY(-1px);
      }
    }
  }

  .hero-features {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    width: 100%;
    margin-top: 32px;
  }

  .hero-feature {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
    padding: 10px 10px;
    border: 1px solid rgba(15, 23, 42, 0.06);
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.74);
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
    backdrop-filter: blur(10px);
    transition:
      transform 0.2s ease,
      border-color 0.2s ease,
      box-shadow 0.2s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.22);
      box-shadow: 0 10px 22px rgba(14, 164, 114, 0.1);
      transform: translateY(-2px);
    }
  }

  .hero-feature__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 11px;
    background: linear-gradient(135deg, #effbf6, #eef5ff);
    flex-shrink: 0;

    img {
      width: 26px;
      height: 26px;
      object-fit: contain;
    }
  }

  .hero-feature__text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    strong {
      color: #1e293b;
      font-size: 12.5px;
      font-weight: 700;
      white-space: nowrap;
    }

    span {
      color: #94a3b8;
      font-size: 10.5px;
      white-space: nowrap;
    }
  }

  .home-hero__visual {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    padding: 26px 12px 26px 0;
  }

  .hero-visual {
    position: relative;
    width: 100%;
    max-width: 560px;
    border: 1px solid rgba(255, 255, 255, 0.86);
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.74);
    box-shadow:
      0 30px 70px rgba(30, 64, 175, 0.14),
      0 8px 24px rgba(15, 23, 42, 0.06);
    backdrop-filter: blur(16px);
    overflow: hidden;
    transform: perspective(1200px) rotateY(-3deg) rotateX(1deg);
  }

  .hero-visual__bar {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 42px;
    padding: 0 16px;
    border-bottom: 1px solid rgba(15, 23, 42, 0.06);
    background: rgba(255, 255, 255, 0.82);
  }

  .bar-dots {
    display: inline-flex;
    gap: 5px;

    i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #fca5a5;

      &:nth-child(2) {
        background: #fcd34d;
      }

      &:nth-child(3) {
        background: #86efac;
      }
    }
  }

  .bar-title {
    color: #64748b;
    font-size: 11.5px;
    font-weight: 550;
  }

  .hero-visual__body {
    padding: 16px 16px 10px;
    background: linear-gradient(180deg, rgba(240, 253, 248, 0.55), rgba(239, 246, 255, 0.5));

    img {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 12px;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.12);
    }
  }

  .hero-float {
    position: absolute;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 13px;
    border: 1px solid rgba(255, 255, 255, 0.9);
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.88);
    box-shadow: 0 14px 30px rgba(15, 23, 42, 0.12);
    backdrop-filter: blur(12px);
    animation: floatCard 5.2s ease-in-out infinite;

    strong {
      display: block;
      color: #0f172a;
      font-size: 12px;
      font-weight: 700;
      line-height: 1.25;
    }

    small {
      display: block;
      margin-top: 2px;
      color: #64748b;
      font-size: 10.5px;
      line-height: 1.25;
    }
  }

  .hero-float--top {
    top: 4px;
    right: -4px;
  }

  .hero-float--bottom {
    bottom: 2px;
    left: -8px;
    animation-delay: -2.2s;
  }

  .hero-float__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: 10px;
    background: #e8fbf3;
    color: #0b8f65;
    flex-shrink: 0;

    svg {
      width: 16px;
      height: 16px;
    }
  }

  .hero-float__icon--blue {
    background: #eaf2ff;
    color: #2563eb;
  }

  .hero-scroll {
    position: absolute;
    bottom: 14px;
    left: 50%;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.74);
    color: #0b8f65;
    cursor: pointer;
    transform: translateX(-50%);
    animation: scrollBounce 2.2s ease-in-out infinite;
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease;
    backdrop-filter: blur(8px);

    svg {
      width: 16px;
      height: 16px;
    }

    &:hover {
      border-color: rgba(14, 164, 114, 0.3);
      background: #fff;
    }
  }

  @keyframes floatCard {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-7px);
    }
  }

  @keyframes scrollBounce {
    0%,
    100% {
      transform: translate(-50%, 0);
    }
    50% {
      transform: translate(-50%, 5px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-float,
    .hero-scroll,
    .hero-score__bar i {
      animation: none;
    }
  }

  @media screen and (max-width: 1180px) {
    .home-hero {
      padding-top: 84px;
    }

    .home-hero__inner {
      grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
      gap: 28px;
      padding: 0 22px;
    }

    .hero-features {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .hero-float--top {
      right: -2px;
    }

    .hero-float--bottom {
      left: -2px;
    }
  }

  @media screen and (max-width: 900px) {
    .home-hero {
      min-height: auto;
      padding: 84px 0 54px;
    }

    .home-hero__inner {
      grid-template-columns: 1fr;
      min-height: 0;
      gap: 34px;
      padding: 0 18px;
    }

    .home-hero__content {
      max-width: none;
      align-items: flex-start;
    }

    .hero-title {
      font-size: clamp(32px, 7vw, 44px);
    }

    .hero-desc {
      margin-top: 16px;
      font-size: 14px;
      line-height: 1.75;
    }

    .hero-actions {
      width: 100%;
      margin-top: 24px;
    }

    .hero-btn {
      height: 46px;
      padding: 0 18px;
      font-size: 14px;
    }

    .hero-features {
      margin-top: 24px;
    }

    .home-hero__visual {
      padding: 0;
    }

    .hero-visual {
      max-width: 100%;
      transform: none;
    }

    .hero-float {
      display: none;
    }

    .hero-scroll {
      display: none;
    }
  }

  @media screen and (max-width: 560px) {
    .home-hero {
      padding: 76px 0 40px;
    }

    .home-hero__inner {
      padding: 0 14px;
      gap: 26px;
    }

    .hero-badge {
      margin-bottom: 14px;
      padding: 6px 10px;
      font-size: 11px;
    }

    .hero-title {
      font-size: 29px;
      letter-spacing: -0.02em;
    }

    .hero-desc {
      font-size: 13px;
      line-height: 1.7;
    }

    .hero-actions {
      flex-direction: column;
      gap: 10px;
    }

    .hero-btn {
      width: 100%;
    }

    .hero-diagnosis {
      max-width: none;
      margin-top: 14px;
      padding: 10px 12px;
      gap: 8px;
    }

    .hero-diagnosis__title {
      font-size: 11px;
    }

    .hero-diagnosis__cta {
      font-size: 10.5px;
    }

    .hero-diagnosis__scores {
      gap: 8px;
    }

    .hero-score__top {
      font-size: 9.5px;

      strong {
        font-size: 11px;
      }
    }

    .hero-seo-links {
      gap: 6px;

      a {
        padding: 4px 8px;
        font-size: 11px;
      }
    }

    .hero-features {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }

    .hero-feature {
      padding: 8px;
      gap: 7px;
      border-radius: 12px;
    }

    .hero-feature__icon {
      width: 30px;
      height: 30px;
      border-radius: 9px;

      img {
        width: 22px;
        height: 22px;
      }
    }

    .hero-feature__text strong {
      font-size: 11.5px;
    }

    .hero-feature__text span {
      font-size: 9.5px;
    }

    .hero-visual {
      border-radius: 16px;
    }

    .hero-visual__bar {
      height: 36px;
      padding: 0 12px;
    }

    .bar-title {
      font-size: 10px;
    }

    .hero-visual__body {
      padding: 10px 10px 8px;
    }
  }
</style>
