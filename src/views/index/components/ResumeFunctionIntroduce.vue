<template>
  <section class="home-capabilities">
    <div class="home-capabilities__inner">
      <introduce-title-vue
        title="简历制作功能介绍"
        subtitle="专注简历制作，提升求职效率，从内容创作到导出每一步都更顺手"
        title-color="#0f172a"
        subtitle-color="#64748b"
      />

      <div class="capability-groups">
        <article
          v-for="(group, index) in groups"
          :key="group.title"
          class="capability-group"
          :class="`capability-group--${group.tone}`"
        >
          <div class="capability-group__head">
            <span class="capability-group__index">0{{ index + 1 }}</span>
            <div>
              <h3>{{ group.title }}</h3>
              <p>{{ group.desc }}</p>
            </div>
          </div>

          <ul class="capability-list">
            <li v-for="item in group.items" :key="item.title" class="capability-item">
              <span class="capability-item__icon">
                <img :src="item.icon" :alt="item.title" :title="item.desc" loading="lazy" />
              </span>
              <span class="capability-item__text">
                <strong>{{ item.title }}</strong>
                <span>{{ item.desc }}</span>
              </span>
            </li>
          </ul>
        </article>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
  import IntroduceTitleVue from './IntroduceTitle.vue';
  import cloudIcon from '@/assets/images/resumeFunctionIntro/cloud.svg';
  import moduleIcon from '@/assets/images/resumeFunctionIntro/module.svg';
  import themeIcon from '@/assets/images/resumeFunctionIntro/theme.svg';
  import ainewIcon from '@/assets/images/resumeFunctionIntro/ainew.svg';
  import aieditIcon from '@/assets/images/resumeFunctionIntro/aiedit.svg';
  import aifanyiIcon from '@/assets/images/resumeFunctionIntro/aifanyi.svg';
  import downloadIcon from '@/assets/images/resumeFunctionIntro/download.svg';
  import dataIcon from '@/assets/images/resumeFunctionIntro/data.svg';
  import jsonIcon from '@/assets/images/resumeFunctionIntro/json.svg';

  const groups = [
    {
      title: 'AI 智能能力',
      desc: '从生成到优化，让简历内容更专业',
      tone: 'green',
      items: [
        { title: 'AI 帮写', desc: 'AI 智能帮写简历，快速完成内容', icon: ainewIcon },
        { title: 'AI 润色', desc: 'AI 帮改简历、提高专业性', icon: aieditIcon },
        { title: 'AI 翻译', desc: 'AI 多语言翻译简历、快速生成', icon: aifanyiIcon }
      ]
    },
    {
      title: '灵活编辑体验',
      desc: '模块、皮肤与内容都能自由掌控',
      tone: 'blue',
      items: [
        { title: '模块定制', desc: '所有简历模块皆可自由调整、隐藏或显示', icon: moduleIcon },
        { title: '皮肤色彩定制', desc: '海量皮肤随心定制，做出独一无二的简历', icon: themeIcon },
        { title: '专注数据', desc: '专注于简历数据填写，排除其他干扰', icon: dataIcon }
      ]
    },
    {
      title: '云端存储与导出',
      desc: '随时随地保存、编辑与导出简历',
      tone: 'violet',
      items: [
        { title: '云端存储', desc: '数据存储至云端，实时同步，永不丢失', icon: cloudIcon },
        { title: '多端下载', desc: '多端一键下载简历，打印、投递更方便', icon: downloadIcon },
        { title: '导出 JSON', desc: '源码级别 JSON 数据导出，本地编辑', icon: jsonIcon }
      ]
    }
  ];
</script>

<style lang="scss" scoped>
  .home-capabilities {
    width: 100%;
    padding: 78px 0 82px;
    background: #fff;
  }

  .home-capabilities__inner {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .capability-groups {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
  }

  .capability-group {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 24px 20px 18px;
    border: 1px solid rgba(15, 23, 42, 0.07);
    border-radius: 20px;
    background: linear-gradient(180deg, #ffffff 0%, #fbfdfc 100%);
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.03);
    overflow: hidden;
    transition:
      transform 0.22s ease,
      border-color 0.22s ease,
      box-shadow 0.22s ease;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      opacity: 0.9;
    }

    &:hover {
      border-color: rgba(14, 164, 114, 0.22);
      box-shadow: 0 16px 34px rgba(15, 23, 42, 0.08);
      transform: translateY(-4px);
    }
  }

  .capability-group--green::before {
    background: linear-gradient(90deg, #0ea472, #6ee7b7);
  }

  .capability-group--blue::before {
    background: linear-gradient(90deg, #2563eb, #7dd3fc);
  }

  .capability-group--violet::before {
    background: linear-gradient(90deg, #7c3aed, #c4b5fd);
  }

  .capability-group__head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 16px;

    h3 {
      margin: 0 0 5px;
      color: #0f172a;
      font-size: 17px;
      font-weight: 750;
      letter-spacing: -0.01em;
    }

    p {
      margin: 0;
      color: #7a8797;
      font-size: 12px;
      line-height: 1.6;
    }
  }

  .capability-group__index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    border-radius: 11px;
    background: #f5f9f8;
    color: #0b8f65;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.04em;
  }

  .capability-group--blue .capability-group__index {
    background: #f1f6ff;
    color: #2563eb;
  }

  .capability-group--violet .capability-group__index {
    background: #f6f2ff;
    color: #7c3aed;
  }

  .capability-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .capability-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border: 1px solid rgba(15, 23, 42, 0.05);
    border-radius: 13px;
    background: #fff;
    transition:
      border-color 0.18s ease,
      background-color 0.18s ease;
  }

  .capability-group:hover .capability-item:hover {
    border-color: rgba(14, 164, 114, 0.2);
    background: #fafffd;
  }

  .capability-item__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    border-radius: 11px;
    background: linear-gradient(135deg, #effbf6, #eef5ff);

    img {
      display: block;
      width: 24px;
      height: 24px;
      object-fit: contain;
    }
  }

  .capability-item__text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;

    strong {
      color: #1e293b;
      font-size: 13px;
      font-weight: 650;
    }

    span {
      color: #8a96a6;
      font-size: 11px;
      line-height: 1.45;
    }
  }

  @media screen and (max-width: 900px) {
    .home-capabilities {
      padding: 58px 0 52px;
    }

    .home-capabilities__inner {
      padding: 0 16px;
    }

    .capability-groups {
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .capability-group {
      padding: 18px 16px 14px;
      border-radius: 16px;
    }

    .capability-list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }

    .capability-item {
      padding: 8px;
    }

    .capability-item__icon {
      width: 34px;
      height: 34px;

      img {
        width: 21px;
        height: 21px;
      }
    }
  }

  @media screen and (max-width: 560px) {
    .home-capabilities {
      padding: 44px 0 40px;
    }

    .home-capabilities__inner {
      padding: 0 14px;
    }

    .capability-group {
      padding: 16px 12px 12px;
    }

    .capability-group__head {
      margin-bottom: 12px;

      h3 {
        font-size: 15.5px;
      }
    }

    .capability-list {
      grid-template-columns: 1fr;
      gap: 6px;
    }

    .capability-item__text strong {
      font-size: 12.5px;
    }

    .capability-item__text span {
      font-size: 10.5px;
    }
  }
</style>
