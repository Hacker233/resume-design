<template>
  <div class="section-heading">
    <span class="section-heading__line" aria-hidden="true"></span>
    <h2 ref="h2Ref" @click="scrollToTop">{{ title }}</h2>
    <p>{{ subtitle }}</p>
  </div>
</template>

<script lang="ts" setup>
  withDefaults(
    defineProps<{
      title: string;
      subtitle: string;
      titleColor?: string;
      subtitleColor?: string;
    }>(),
    {
      titleColor: '#0f172a',
      subtitleColor: '#64748b'
    }
  );

  const h2Ref = ref<HTMLElement>();

  const scrollToTop = () => {
    h2Ref.value?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
      inline: 'nearest'
    });
  };
</script>

<style lang="scss" scoped>
  .section-heading {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0 20px;
    margin-bottom: 46px;
    text-align: center;
  }

  .section-heading__line {
    display: block;
    width: 40px;
    height: 4px;
    margin-bottom: 16px;
    border-radius: 999px;
    background: linear-gradient(90deg, #0ea472, #38bdf8);
  }

  h2 {
    position: relative;
    margin: 0 0 12px;
    color: #0f172a;
    font-size: clamp(28px, 3vw, 38px);
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.2;
    cursor: default;
    user-select: none;
  }

  p {
    max-width: 720px;
    margin: 0;
    color: #64748b;
    font-size: 15px;
    line-height: 1.7;
  }

  @media screen and (max-width: 768px) {
    .section-heading {
      margin-bottom: 28px;
      padding: 0 16px;
    }

    .section-heading__line {
      width: 30px;
      height: 3px;
      margin-bottom: 12px;
    }

    h2 {
      margin-bottom: 8px;
      font-size: 24px;
    }

    p {
      font-size: 13.5px;
      line-height: 1.6;
    }
  }
</style>
