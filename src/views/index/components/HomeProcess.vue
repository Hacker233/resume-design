<template>
  <section class="home-process" aria-label="三步完成简历">
    <div class="home-process__inner">
      <div class="process-head">
        <span class="process-head__eyebrow">HOW IT WORKS</span>
        <h2>三步完成一份专业简历</h2>
      </div>

      <div class="process-grid">
        <div v-for="(step, index) in steps" :key="step.title" class="process-step">
          <span class="process-step__index">0{{ index + 1 }}</span>
          <span class="process-step__icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                :d="step.icon"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <div class="process-step__body">
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
          </div>
          <span v-if="index < steps.length - 1" class="process-step__arrow" aria-hidden="true">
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
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  const steps = [
    {
      title: '选择模板',
      desc: '从精选岗位模板开始，在线编辑，实时预览效果',
      icon: 'M4 5h16v14H4V5ZM4 9h16M8 5v14'
    },
    {
      title: 'AI 诊断与优化',
      desc: 'AI 分析简历问题，一键润色表达、提升岗位匹配度',
      icon: 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'
    },
    {
      title: '一键导出',
      desc: '支持导出 PDF、Markdown、图片等多种格式',
      icon: 'M12 3v12m0 0-4-4m4 4 4-4M5 19h14'
    }
  ];
</script>

<style lang="scss" scoped>
  .home-process {
    width: 100%;
    padding: 34px 0 18px;
    background: #fff;
  }

  .home-process__inner {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .process-head {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-bottom: 22px;

    h2 {
      margin: 0;
      color: #0f172a;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 0.01em;
    }
  }

  .process-head__eyebrow {
    color: #0b8f65;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.14em;
  }

  .process-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .process-step {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 18px;
    border: 1px solid rgba(15, 23, 42, 0.06);
    border-radius: 16px;
    background: linear-gradient(135deg, #ffffff 0%, #fbfefd 100%);
    box-shadow: 0 3px 12px rgba(15, 23, 42, 0.03);
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease,
      transform 0.2s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.22);
      box-shadow: 0 12px 26px rgba(15, 23, 42, 0.07);
      transform: translateY(-2px);
    }
  }

  .process-step__index {
    position: absolute;
    top: 8px;
    right: 12px;
    color: rgba(15, 23, 42, 0.05);
    font-size: 28px;
    font-weight: 850;
    line-height: 1;
    pointer-events: none;
  }

  .process-step__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    border-radius: 13px;
    background: linear-gradient(135deg, #e9fbf4, #edf5ff);
    color: #0b8f65;

    svg {
      width: 22px;
      height: 22px;
    }
  }

  .process-step__body {
    min-width: 0;

    h3 {
      margin: 0 0 3px;
      color: #172033;
      font-size: 14px;
      font-weight: 700;
    }

    p {
      margin: 0;
      color: #7a8797;
      font-size: 11.5px;
      line-height: 1.5;
    }
  }

  .process-step__arrow {
    position: absolute;
    top: 50%;
    right: -18px;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border: 1px solid rgba(15, 23, 42, 0.06);
    border-radius: 50%;
    background: #fff;
    color: #94a3b8;
    transform: translateY(-50%);
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);

    svg {
      width: 12px;
      height: 12px;
    }
  }

  @media screen and (max-width: 900px) {
    .home-process {
      padding: 26px 0 12px;
    }

    .home-process__inner {
      padding: 0 16px;
    }

    .process-grid {
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .process-step {
      padding: 13px 14px;
    }

    .process-step__arrow {
      display: none;
    }
  }

  @media screen and (max-width: 560px) {
    .home-process__inner {
      padding: 0 14px;
    }

    .process-head {
      flex-direction: column;
      gap: 4px;
      margin-bottom: 14px;

      h2 {
        font-size: 14px;
      }
    }
  }
</style>
