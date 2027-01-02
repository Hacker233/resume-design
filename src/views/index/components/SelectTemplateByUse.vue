<template>
  <section class="home-use-cases">
    <div class="home-use-cases__inner">
      <introduce-title-vue
        title="选择简历用途"
        subtitle="根据简历实际用途挑选模板，实习、校招、社招、留学等场景一应俱全"
        title-color="#0f172a"
        subtitle-color="#64748b"
      />
      <resume-use-card />
    </div>
  </section>
</template>

<script setup lang="ts">
  import IntroduceTitleVue from './IntroduceTitle.vue';
  import ResumeUseCard from '@/components/ResumeUseCard/ResumeUseCard.vue';
</script>

<style lang="scss" scoped>
  .home-use-cases {
    width: 100%;
    padding: 74px 0 78px;
    background: #fff;
  }

  .home-use-cases__inner {
    width: 100%;
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }

  @media screen and (max-width: 768px) {
    .home-use-cases {
      padding: 48px 0 48px;
    }

    .home-use-cases__inner {
      padding: 0 14px;
    }
  }
</style>
