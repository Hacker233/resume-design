<template>
  <section class="home-faq">
    <div class="home-faq__inner">
      <introduce-title-vue
        title="常见问题"
        subtitle="关于简历制作、AI 功能与部署方式，你可能想了解这些"
        title-color="#0f172a"
        subtitle-color="#64748b"
      />

      <div class="faq-list">
        <article
          v-for="(item, index) in homeFaqs"
          :key="item.question"
          class="faq-item"
          :class="{ 'is-open': openIndex === index }"
        >
          <button
            type="button"
            class="faq-question"
            :aria-expanded="openIndex === index"
            :aria-controls="`home-faq-answer-${index}`"
            @click="toggle(index)"
          >
            <span class="faq-question__index">0{{ index + 1 }}</span>
            <span class="faq-question__text">{{ item.question }}</span>
            <span class="faq-question__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
            </span>
          </button>
          <div
            :id="`home-faq-answer-${index}`"
            class="faq-answer"
            :aria-hidden="openIndex !== index"
          >
            <div class="faq-answer__inner">
              <p>{{ item.answer }}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import IntroduceTitleVue from './IntroduceTitle.vue';
  import { homeFaqs } from './homeFaqData';

  const openIndex = ref(0);

  const toggle = (index: number) => {
    openIndex.value = openIndex.value === index ? -1 : index;
  };
</script>

<style lang="scss" scoped>
  .home-faq {
    width: 100%;
    padding: 74px 0 82px;
    background: #fff;
  }

  .home-faq__inner {
    width: 100%;
    max-width: 920px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  .faq-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .faq-item {
    border: 1px solid rgba(15, 23, 42, 0.07);
    border-radius: 16px;
    background: #fff;
    overflow: hidden;
    transition:
      border-color 0.22s ease,
      box-shadow 0.22s ease;

    &:hover {
      border-color: rgba(14, 164, 114, 0.22);
    }

    &.is-open {
      border-color: rgba(14, 164, 114, 0.28);
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.06);

      .faq-question__icon {
        border-color: transparent;
        background: #0ea472;
        color: #fff;
        transform: rotate(45deg);
      }
    }
  }

  .faq-question {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 18px 20px;
    border: 0;
    background: transparent;
    color: inherit;
    font-family: inherit;
    text-align: left;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid rgba(14, 164, 114, 0.4);
      outline-offset: -3px;
      border-radius: 16px;
    }
  }

  .faq-question__index {
    flex-shrink: 0;
    color: #0b8f65;
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: 0.04em;
  }

  .faq-question__text {
    flex: 1;
    min-width: 0;
    color: #172033;
    font-size: 15px;
    font-weight: 650;
    line-height: 1.5;
  }

  .faq-question__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 9px;
    background: #f8fafc;
    color: #475569;
    transition:
      transform 0.22s ease,
      background-color 0.22s ease,
      border-color 0.22s ease,
      color 0.22s ease;

    svg {
      width: 14px;
      height: 14px;
    }
  }

  .faq-answer {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.26s ease;
  }

  .faq-item.is-open .faq-answer {
    grid-template-rows: 1fr;
  }

  .faq-answer__inner {
    overflow: hidden;
  }

  .faq-answer p {
    margin: 0;
    padding: 0 20px 20px 47px;
    color: #64748b;
    font-size: 13.5px;
    line-height: 1.8;
  }

  @media screen and (max-width: 640px) {
    .home-faq {
      padding: 44px 0 46px;
    }

    .home-faq__inner {
      padding: 0 14px;
    }

    .faq-list {
      gap: 8px;
    }

    .faq-item {
      border-radius: 14px;
    }

    .faq-question {
      gap: 10px;
      padding: 15px 14px;
    }

    .faq-question__text {
      font-size: 14px;
    }

    .faq-question__icon {
      width: 26px;
      height: 26px;
      border-radius: 8px;
    }

    .faq-answer p {
      padding: 0 14px 16px 38px;
      font-size: 12.5px;
      line-height: 1.75;
    }
  }
</style>
