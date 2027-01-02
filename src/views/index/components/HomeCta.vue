<template>
  <section class="home-cta">
    <div class="home-cta__bg" aria-hidden="true"></div>
    <div class="home-cta__inner">
      <span class="home-cta__eyebrow">START NOW</span>
      <h2>现在开始，做一份更有竞争力的简历</h2>
      <p>免费在线制作 · 云端实时保存 · 支持 PDF / Markdown / 图片导出</p>
      <div class="home-cta__actions">
        <router-link to="/resume" class="home-cta__btn home-cta__btn--primary">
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
        </router-link>
        <router-link to="/aiDiagnosticCV" class="home-cta__btn home-cta__btn--ghost">
          <span>免费 AI 诊断简历</span>
        </router-link>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
  .home-cta {
    position: relative;
    width: 100%;
    padding: 74px 0 78px;
    background: linear-gradient(135deg, #073b2f 0%, #0b7f59 46%, #0f5a8a 100%);
    overflow: hidden;
  }

  .home-cta__bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(circle at 16% 20%, rgba(110, 231, 183, 0.26), transparent 32%),
      radial-gradient(circle at 86% 80%, rgba(125, 211, 252, 0.22), transparent 34%);
  }

  .home-cta__inner {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 880px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
    text-align: center;
  }

  .home-cta__eyebrow {
    margin-bottom: 12px;
    color: rgba(167, 243, 208, 0.9);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.18em;
  }

  h2 {
    margin: 0 0 12px;
    color: #fff;
    font-size: clamp(26px, 3.2vw, 40px);
    font-weight: 800;
    line-height: 1.25;
    letter-spacing: -0.02em;
  }

  p {
    margin: 0;
    color: rgba(226, 245, 238, 0.82);
    font-size: 14.5px;
    line-height: 1.7;
  }

  .home-cta__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 28px;
  }

  .home-cta__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 48px;
    padding: 0 22px;
    border-radius: 14px;
    font-size: 14.5px;
    font-weight: 650;
    text-decoration: none;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease,
      background-color 0.2s ease,
      border-color 0.2s ease;

    svg {
      width: 17px;
      height: 17px;
    }

    &:focus-visible {
      outline: 2px solid rgba(255, 255, 255, 0.6);
      outline-offset: 2px;
    }
  }

  .home-cta__btn--primary {
    border: 1px solid transparent;
    background: #fff;
    color: #0b6b4c;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.16);

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 14px 30px rgba(0, 0, 0, 0.22);
    }
  }

  .home-cta__btn--ghost {
    border: 1px solid rgba(255, 255, 255, 0.34);
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    backdrop-filter: blur(8px);

    &:hover {
      border-color: rgba(255, 255, 255, 0.58);
      background: rgba(255, 255, 255, 0.18);
      transform: translateY(-2px);
    }
  }

  @media screen and (max-width: 640px) {
    .home-cta {
      padding: 48px 0 52px;
    }

    .home-cta__inner {
      padding: 0 16px;
    }

    h2 {
      font-size: 24px;
    }

    p {
      font-size: 13px;
    }

    .home-cta__actions {
      flex-direction: column;
      width: 100%;
      max-width: 320px;
      gap: 10px;
      margin-top: 22px;
    }

    .home-cta__btn {
      width: 100%;
      height: 44px;
      font-size: 14px;
    }
  }
</style>
