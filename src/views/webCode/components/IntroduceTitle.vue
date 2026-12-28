<template>
  <div class="section-title">
    <span v-if="eyebrow" class="section-eyebrow">{{ eyebrow }}</span>
    <h2>{{ title }}</h2>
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
      eyebrow?: string;
    }>(),
    {
      titleColor: '#0f172a',
      subtitleColor: '#64748b',
      eyebrow: ''
    }
  );
</script>

<style lang="scss" scoped>
  .section-title {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 0 16px;

    .section-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
      padding: 5px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.8px;
      color: #0f9d6f;
      background: #e9faf3;
      border: 1px solid #c9f1e1;

      &::before {
        content: '';
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10b981;
      }
    }

    h2 {
      margin: 0 0 12px;
      font-size: 34px;
      line-height: 1.3;
      font-weight: 800;
      letter-spacing: 0.5px;
      color: v-bind('titleColor');
    }

    p {
      margin: 0;
      max-width: 720px;
      font-size: 14px;
      line-height: 1.8;
      color: v-bind('subtitleColor');
    }
  }

  @media screen and (max-width: 768px) {
    .section-title {
      .section-eyebrow {
        margin-bottom: 10px;
      }

      h2 {
        font-size: 24px;
        margin-bottom: 8px;
      }

      p {
        font-size: 13px;
        line-height: 1.7;
      }
    }
  }
</style>
