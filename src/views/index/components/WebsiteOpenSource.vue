<template>
  <section class="home-open-source">
    <div class="home-open-source__bg" aria-hidden="true"></div>
    <div class="home-open-source__inner">
      <div class="open-source__head">
        <span class="open-source__eyebrow">OPEN SOURCE · PRIVATE DEPLOYMENT</span>
        <h2>网站开源信息</h2>
        <p>支持私有化部署与商业化使用，前后端源码开放，灵活二次开发</p>
      </div>

      <div class="source-grid">
        <button type="button" class="source-card" @click="toGithub">
          <span class="source-card__icon">
            <img :src="githubIcon" alt="GitHub 开源" loading="lazy" />
          </span>
          <span class="source-card__body">
            <strong>前端源码</strong>
            <small>GitHub 开源</small>
          </span>
          <span class="source-card__arrow" aria-hidden="true">↗</span>
        </button>

        <button type="button" class="source-card" @click="toGitee">
          <span class="source-card__icon">
            <img :src="giteeIcon" alt="Gitee 开源" loading="lazy" />
          </span>
          <span class="source-card__body">
            <strong>前端源码</strong>
            <small>Gitee 开源</small>
          </span>
          <span class="source-card__arrow" aria-hidden="true">↗</span>
        </button>

        <button
          v-config:open_get_source_code
          type="button"
          class="source-card"
          @click="toNestjs"
        >
          <span class="source-card__icon">
            <img :src="nestjsIcon" alt="NestJS 后端源码" loading="lazy" />
          </span>
          <span class="source-card__body">
            <strong>后端源码</strong>
            <small>NestJS 框架</small>
          </span>
          <span class="source-card__arrow" aria-hidden="true">→</span>
        </button>

        <el-popover
          placement="top"
          :width="224"
          trigger="click"
          :show-arrow="false"
          :offset="12"
          popper-class="source-wechat-popper"
        >
          <template #reference>
            <button type="button" class="source-card source-card--author">
              <span class="source-card__icon">
                <img :src="authorIcon" alt="开源作者" loading="lazy" />
              </span>
              <span class="source-card__body">
                <strong>开源作者</strong>
                <small>独立开发者 · 联系交流</small>
              </span>
              <span class="source-card__arrow" aria-hidden="true">＋</span>
            </button>
          </template>

          <div class="wechat-card">
            <div class="wechat-card__title">添加微信</div>
            <p>进入交流群，快速解答使用与部署疑问</p>
            <img
              :src="wechatQr"
              alt="微信二维码"
              title="扫码添加微信"
              loading="lazy"
            />
          </div>
        </el-popover>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
  import githubIcon from '@/assets/images/resumeFunctionIntro/github.svg';
  import giteeIcon from '@/assets/images/resumeFunctionIntro/gitee.svg';
  import nestjsIcon from '@/assets/images/resumeFunctionIntro/nestjs.svg';
  import authorIcon from '@/assets/images/resumeFunctionIntro/author.svg';
  import wechatQr from '@/assets/images/vx.jpg';

  const toGithub = () => {
    window.open('https://github.com/Hacker233/resume-design', '_blank', 'noopener,noreferrer');
  };

  const toGitee = () => {
    window.open('https://gitee.com/sharemore52/resume-design', '_blank', 'noopener,noreferrer');
  };

  const router = useRouter();
  const toNestjs = () => {
    router.push('/webcode');
  };
</script>

<style lang="scss" scoped>
  .home-open-source {
    position: relative;
    width: 100%;
    padding: 80px 0 84px;
    background: linear-gradient(135deg, #071a17 0%, #0b2421 48%, #0c1a2d 100%);
    overflow: hidden;
  }

  .home-open-source__bg {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(circle at 18% 12%, rgba(16, 185, 129, 0.2), transparent 32%),
      radial-gradient(circle at 82% 72%, rgba(56, 189, 248, 0.16), transparent 34%),
      radial-gradient(circle at 60% 0%, rgba(20, 184, 166, 0.09), transparent 30%);
  }

  .home-open-source__inner {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .open-source__head {
    margin-bottom: 40px;
    text-align: center;

    h2 {
      margin: 10px 0 10px;
      color: #f8fafc;
      font-size: clamp(26px, 3vw, 36px);
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    p {
      margin: 0 auto;
      max-width: 620px;
      color: rgba(203, 213, 225, 0.78);
      font-size: 14px;
      line-height: 1.75;
    }
  }

  .open-source__eyebrow {
    color: #34d399;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.16em;
  }

  .source-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
  }

  .source-card {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-width: 0;
    padding: 18px 16px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.06);
    color: inherit;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    backdrop-filter: blur(12px);
    transition:
      transform 0.22s ease,
      background-color 0.22s ease,
      border-color 0.22s ease;

    &:hover {
      border-color: rgba(52, 211, 153, 0.34);
      background: rgba(255, 255, 255, 0.1);
      transform: translateY(-4px);

      .source-card__arrow {
        opacity: 1;
        transform: translate(0, 0);
      }
    }

    &:focus-visible {
      outline: 2px solid rgba(52, 211, 153, 0.5);
      outline-offset: 2px;
    }
  }

  .source-card__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 14px;
    background: #fff;
    flex-shrink: 0;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.16);

    img {
      display: block;
      width: 30px;
      height: 30px;
      object-fit: contain;
    }
  }

  .source-card__body {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;

    strong {
      color: #f8fafc;
      font-size: 14px;
      font-weight: 700;
      white-space: nowrap;
    }

    small {
      color: rgba(148, 163, 184, 0.9);
      font-size: 11.5px;
      white-space: nowrap;
    }
  }

  .source-card__arrow {
    margin-left: auto;
    color: #34d399;
    font-size: 15px;
    font-weight: 700;
    opacity: 0.45;
    transform: translate(-2px, 2px);
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
    flex-shrink: 0;
  }

  .source-card--author .source-card__arrow {
    transform: none;
    opacity: 0.7;
  }

  .wechat-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 6px 2px 2px;
    text-align: center;

    .wechat-card__title {
      color: #0f172a;
      font-size: 14px;
      font-weight: 700;
    }

    p {
      margin: 5px 0 10px;
      color: #64748b;
      font-size: 11.5px;
      line-height: 1.5;
    }

    img {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 10px;
      border: 1px solid rgba(15, 23, 42, 0.08);
    }
  }

  @media screen and (max-width: 1000px) {
    .home-open-source {
      padding: 60px 0 56px;
    }

    .home-open-source__inner {
      padding: 0 16px;
    }

    .source-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
  }

  @media screen and (max-width: 560px) {
    .home-open-source {
      padding: 46px 0 44px;
    }

    .home-open-source__inner {
      padding: 0 14px;
    }

    .open-source__head {
      margin-bottom: 24px;

      h2 {
        font-size: 23px;
      }

      p {
        font-size: 13px;
      }
    }

    .source-card {
      padding: 13px 12px;
      gap: 10px;
      border-radius: 13px;
    }

    .source-card__icon {
      width: 40px;
      height: 40px;
      border-radius: 11px;

      img {
        width: 24px;
        height: 24px;
      }
    }

    .source-card__body strong {
      font-size: 13px;
    }

    .source-card__body small {
      font-size: 10.5px;
    }

    .source-card__arrow {
      display: none;
    }
  }
</style>
