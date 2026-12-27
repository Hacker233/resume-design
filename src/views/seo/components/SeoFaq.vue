<template>
  <section class="seo-faq" aria-label="常见问题">
    <h2 class="seo-section-title">常见问题</h2>
    <div class="faq-list">
      <details v-for="(item, index) in items" :key="index" class="faq-item" :open="index === 0">
        <summary>
          <span class="q">{{ item.q }}</span>
          <span class="arrow" aria-hidden="true">+</span>
        </summary>
        <p class="a">{{ item.a }}</p>
      </details>
    </div>
  </section>
</template>

<script setup lang="ts">
  import type { SeoFaqItem } from '@/utils/seo';

  defineProps<{
    items: SeoFaqItem[];
  }>();
</script>

<style lang="scss" scoped>
  .seo-faq {
    background: #fff;
    border-radius: 16px;
    padding: 24px;
    border: 1px solid #e5e7eb;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);

    .seo-section-title {
      margin: 0 0 16px;
      font-size: 1.25rem;
      font-weight: 700;
      color: #111827;
    }

    .faq-item {
      border-bottom: 1px solid #f0f2f5;

      &:last-child {
        border-bottom: none;
      }

      summary {
        cursor: pointer;
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 0;
        font-size: 15px;
        font-weight: 600;
        color: #1f2937;
        line-height: 1.6;

        &::-webkit-details-marker {
          display: none;
        }

        .arrow {
          flex-shrink: 0;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #ecfdf5;
          color: #059669;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 500;
          transition: transform 0.2s ease;
        }
      }

      &[open] summary .arrow {
        transform: rotate(45deg);
      }

      .a {
        margin: 0 0 14px;
        padding: 0 34px 2px 0;
        color: #4b5563;
        font-size: 14px;
        line-height: 1.8;
      }
    }
  }

  @media screen and (max-width: 768px) {
    .seo-faq {
      padding: 18px 16px;
      border-radius: 14px;

      .seo-section-title {
        font-size: 1.1rem;
      }

      .faq-item {
        summary {
          font-size: 14px;
          padding: 12px 0;
        }

        .a {
          font-size: 13px;
          padding-right: 0;
        }
      }
    }
  }
</style>
