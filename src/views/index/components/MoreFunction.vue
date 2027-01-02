<template>
  <section class="home-toolkit">
    <div class="home-toolkit__inner">
      <div class="home-toolkit__head">
        <span class="home-toolkit__eyebrow">ALL IN ONE</span>
        <h2>一站式求职效率工具</h2>
        <p>从简历生成、AI 诊断到私有化部署，覆盖求职与团队协作全流程</p>
      </div>

      <div class="toolkit-grid">
        <button
          v-for="item in features"
          :key="item.title"
          type="button"
          class="toolkit-card"
          :class="`toolkit-card--${item.tone}`"
          @click="navigateTo(item.path)"
        >
          <span class="toolkit-card__icon">
            <component :is="item.icon" />
          </span>
          <span class="toolkit-card__body">
            <strong>{{ item.title }}</strong>
            <span>{{ item.desc }}</span>
          </span>
          <span class="toolkit-card__arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router';
  import { DocumentAdd, DataAnalysis, OfficeBuilding, Box } from '@element-plus/icons-vue';

  const router = useRouter();

  const features = [
    {
      title: 'AI 智能简历生成',
      desc: '根据岗位与经历，一键生成专业简历内容',
      path: '/generateAiResume',
      icon: DocumentAdd,
      tone: 'green'
    },
    {
      title: 'AI 简历诊断',
      desc: '逐项分析简历问题，并给出可执行的优化建议',
      path: '/aiDiagnosticCV',
      icon: DataAnalysis,
      tone: 'blue'
    },
    {
      title: '私有化部署网站',
      desc: '企业级独立部署方案，数据完全自主可控',
      path: '/webcode',
      icon: Box,
      tone: 'violet'
    },
    {
      title: '组织 / 学校 / 企业入驻',
      desc: '为团队提供专属定制与长期合作方案',
      path: '/orgSettled',
      icon: OfficeBuilding,
      tone: 'amber'
    }
  ];

  const navigateTo = (path: string) => {
    router.push(path);
  };
</script>

<style lang="scss" scoped>
  .home-toolkit {
    width: 100%;
    padding: 78px 0 72px;
    background: #fff;
  }

  .home-toolkit__inner {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .home-toolkit__head {
    margin-bottom: 34px;
    text-align: center;

    h2 {
      margin: 8px 0 10px;
      color: #0f172a;
      font-size: clamp(24px, 2.6vw, 34px);
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    p {
      margin: 0;
      color: #64748b;
      font-size: 14.5px;
      line-height: 1.7;
    }
  }

  .home-toolkit__eyebrow {
    color: #0b8f65;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.16em;
  }

  .toolkit-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }

  .toolkit-card {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 14px;
    width: 100%;
    min-width: 0;
    padding: 20px 18px;
    border: 1px solid rgba(15, 23, 42, 0.07);
    border-radius: 18px;
    background: #fff;
    color: inherit;
    text-align: left;
    font-family: inherit;
    cursor: pointer;
    box-shadow: 0 3px 12px rgba(15, 23, 42, 0.03);
    transition:
      transform 0.22s ease,
      border-color 0.22s ease,
      box-shadow 0.22s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.24);
      box-shadow: 0 16px 34px rgba(15, 23, 42, 0.08);
      transform: translateY(-4px);

      .toolkit-card__arrow {
        opacity: 1;
        transform: translateX(0);
      }
    }

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.4);
      outline-offset: 2px;
    }
  }

  .toolkit-card__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 13px;
    flex-shrink: 0;

    svg {
      width: 22px;
      height: 22px;
    }
  }

  .toolkit-card__body {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;

    strong {
      color: #172033;
      font-size: 14.5px;
      font-weight: 700;
      line-height: 1.35;
    }

    span {
      color: #7a8797;
      font-size: 12px;
      line-height: 1.55;
    }
  }

  .toolkit-card__arrow {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    margin-left: auto;
    color: #0b8f65;
    opacity: 0;
    transform: translateX(-4px);
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
    flex-shrink: 0;

    svg {
      width: 16px;
      height: 16px;
    }
  }

  .toolkit-card--green .toolkit-card__icon {
    background: #e9fbf4;
    color: #0b8f65;
  }

  .toolkit-card--blue .toolkit-card__icon {
    background: #ebf4ff;
    color: #2563eb;
  }

  .toolkit-card--violet .toolkit-card__icon {
    background: #f3eeff;
    color: #7c3aed;
  }

  .toolkit-card--amber .toolkit-card__icon {
    background: #fff6e5;
    color: #d97706;
  }

  @media screen and (max-width: 1024px) {
    .home-toolkit {
      padding: 58px 0 52px;
    }

    .toolkit-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
  }

  @media screen and (max-width: 560px) {
    .home-toolkit {
      padding: 44px 0 40px;
    }

    .home-toolkit__inner {
      padding: 0 14px;
    }

    .home-toolkit__head {
      margin-bottom: 22px;

      h2 {
        font-size: 22px;
      }

      p {
        font-size: 13px;
      }
    }

    .toolkit-grid {
      grid-template-columns: 1fr;
      gap: 10px;
    }

    .toolkit-card {
      padding: 15px 14px;
      border-radius: 15px;
    }

    .toolkit-card__icon {
      width: 38px;
      height: 38px;
      border-radius: 11px;

      svg {
        width: 19px;
        height: 19px;
      }
    }

    .toolkit-card__body strong {
      font-size: 14px;
    }

    .toolkit-card__body span {
      font-size: 12px;
    }
  }
</style>
