<template>
  <section class="home-service">
    <div class="home-service__inner">
      <introduce-title-vue
        title="简历优化服务"
        subtitle="猫步简历创始人专业分析您的简历，从格式到内容逐一打磨"
        title-color="#0f172a"
        subtitle-color="#64748b"
      />

      <div class="service-grid">
        <article
          v-for="(service, index) in services"
          :key="service.title"
          class="service-card"
        >
          <span class="service-card__index">0{{ index + 1 }}</span>
          <div class="service-card__icon">
            <img :src="service.icon" :alt="service.alt" loading="lazy" />
          </div>
          <h3>{{ service.title }}</h3>
          <p>{{ service.content }}</p>
          <span class="service-card__line" aria-hidden="true"></span>
        </article>
      </div>

      <div class="home-service__footer">
        <button type="button" class="service-cta" @click="toContact">
          <span>立即咨询</span>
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
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
  import resumeStyleImage from '@/assets/images/resumeService/resume-style.svg';
  import resumeContentImage from '@/assets/images/resumeService/resume-content.svg';
  import resumeCreateImage from '@/assets/images/resumeService/resume-create.svg';
  import IntroduceTitleVue from './IntroduceTitle.vue';

  const services = [
    {
      icon: resumeStyleImage,
      alt: '简历格式修改',
      title: '简历格式优化',
      content:
        '猫步简历创始人将从专业角度帮您调整简历格式，包括简历行间距、字体大小等等，让您专注于简历内容的编写。你只需要提供一份已经编写好的简历，简历需在猫步简历网站制作，或已迁移至猫步简历。'
    },
    {
      icon: resumeContentImage,
      alt: '简历内容优化',
      title: '简历内容优化',
      content:
        '我们将从专业角度分析您的简历内容，针对您的求职岗位提出优化建议，最大程度凸显用户特点和岗位匹配度，帮助提升简历通过率与面试机会。'
    },
    {
      icon: resumeCreateImage,
      alt: '简历定制服务',
      title: '简历定制服务',
      content:
        '从 0 开始为您制作一份符合岗位需求的专业简历，深度挖掘过往经历并结合市场需求，最终给出一份定制化简历，并且可以在猫步简历网站持续在线修改。'
    }
  ];

  const router = useRouter();
  const toContact = () => {
    router.push('/resumeService');
  };
</script>

<style lang="scss" scoped>
  .home-service {
    width: 100%;
    padding: 78px 0 82px;
    background:
      radial-gradient(circle at 88% 12%, rgba(167, 243, 208, 0.28), transparent 34%),
      radial-gradient(circle at 8% 80%, rgba(191, 219, 254, 0.3), transparent 34%),
      linear-gradient(180deg, #ffffff 0%, #f4faf8 100%);
  }

  .home-service__inner {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .service-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
  }

  .service-card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 28px 24px 26px;
    border: 1px solid rgba(15, 23, 42, 0.07);
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.9);
    overflow: hidden;
    box-shadow: 0 4px 18px rgba(15, 23, 42, 0.04);
    transition:
      transform 0.24s ease,
      box-shadow 0.24s ease,
      border-color 0.24s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.24);
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.09);
      transform: translateY(-5px);

      .service-card__icon {
        transform: scale(1.05);
      }

      .service-card__line {
        width: 56px;
      }
    }
  }

  .service-card__index {
    position: absolute;
    top: 14px;
    right: 18px;
    color: rgba(15, 23, 42, 0.06);
    font-size: 44px;
    font-weight: 850;
    line-height: 1;
    letter-spacing: -0.04em;
    pointer-events: none;
  }

  .service-card__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    margin-bottom: 18px;
    border-radius: 20px;
    background: linear-gradient(135deg, #ecfbf5, #eef5ff);
    transition: transform 0.24s ease;

    img {
      display: block;
      width: 46px;
      height: 46px;
      object-fit: contain;
    }
  }

  h3 {
    margin: 0 0 10px;
    color: #0f172a;
    font-size: 19px;
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  p {
    margin: 0 0 18px;
    color: #64748b;
    font-size: 13.5px;
    line-height: 1.8;
    text-align: justify;
  }

  .service-card__line {
    display: block;
    width: 32px;
    height: 3px;
    margin-top: auto;
    border-radius: 999px;
    background: linear-gradient(90deg, #0ea472, #38bdf8);
    transition: width 0.24s ease;
  }

  .home-service__footer {
    display: flex;
    justify-content: center;
    margin-top: 38px;
  }

  .service-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 46px;
    padding: 0 26px;
    border: 0;
    border-radius: 999px;
    background: linear-gradient(135deg, #0ea472, #0b8f65);
    color: #fff;
    font-family: inherit;
    font-size: 14px;
    font-weight: 650;
    cursor: pointer;
    box-shadow: 0 10px 24px rgba(14, 164, 114, 0.24);
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;

    svg {
      width: 16px;
      height: 16px;
    }

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 14px 28px rgba(14, 164, 114, 0.3);
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.4);
      outline-offset: 2px;
    }
  }

  @media screen and (max-width: 900px) {
    .home-service {
      padding: 58px 0 54px;
    }

    .home-service__inner {
      padding: 0 16px;
    }

    .service-grid {
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .service-card {
      padding: 20px 18px;
    }

    .service-card__icon {
      width: 58px;
      height: 58px;
      margin-bottom: 14px;
      border-radius: 16px;

      img {
        width: 36px;
        height: 36px;
      }
    }

    h3 {
      font-size: 17px;
    }

    p {
      margin-bottom: 14px;
      font-size: 13px;
      line-height: 1.75;
    }

    .home-service__footer {
      margin-top: 24px;
    }
  }

  @media screen and (max-width: 560px) {
    .home-service {
      padding: 44px 0 42px;
    }

    .home-service__inner {
      padding: 0 14px;
    }

    .service-cta {
      width: 100%;
      height: 44px;
    }
  }
</style>
