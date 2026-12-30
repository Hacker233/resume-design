<template>
  <div class="membership-faq">
    <div
      v-for="(item, index) in faqs"
      :key="index"
      class="faq-item"
      :class="{ open: openIndex === index }"
    >
      <button type="button" class="faq-question" @click="toggle(index)">
        <span class="faq-index">{{ String(index + 1).padStart(2, '0') }}</span>
        <span class="faq-title">{{ item.q }}</span>
        <el-icon class="faq-arrow" :size="16"><ArrowDown /></el-icon>
      </button>
      <div v-show="openIndex === index" class="faq-answer">
        <p>{{ item.a }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { ArrowDown } from '@element-plus/icons-vue';

  defineProps<{
    faqs: Array<{ q: string; a: string }>;
  }>();

  const openIndex = ref(0);
  const toggle = (index: number) => {
    openIndex.value = openIndex.value === index ? -1 : index;
  };
</script>

<style lang="scss" scoped>
  .membership-faq {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .faq-item {
    border: 1px solid #e8edf4;
    border-radius: 14px;
    background: #fff;
    overflow: hidden;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &.open {
      border-color: #99f6e4;
      box-shadow: 0 8px 22px rgba(15, 159, 127, 0.08);

      .faq-question {
        background: linear-gradient(90deg, #f0fdfa 0%, #fff 100%);
        .faq-index {
          background: #0f9f7f;
          color: #fff;
        }
        .faq-title {
          color: #0f766e;
        }
        .faq-arrow {
          transform: rotate(180deg);
          color: #0f9f7f;
        }
      }
    }
  }

  .faq-question {
    width: 100%;
    border: none;
    background: transparent;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 15px 16px;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    transition: background 0.2s ease;

    &:hover {
      background: #f8fafc;
    }
  }

  .faq-index {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    border-radius: 8px;
    background: #eef2f7;
    color: #64748b;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .faq-title {
    flex: 1;
    font-size: 14px;
    font-weight: 600;
    color: #1e293b;
    line-height: 1.5;
  }

  .faq-arrow {
    flex-shrink: 0;
    color: #94a3b8;
    transition: transform 0.2s ease, color 0.2s ease;
  }

  .faq-answer {
    padding: 0 16px 16px 50px;
    p {
      margin: 0;
      font-size: 13px;
      line-height: 1.8;
      color: #64748b;
    }
  }

  @media (max-width: 640px) {
    .faq-question {
      padding: 13px 12px;
      gap: 8px;
    }
    .faq-title {
      font-size: 13px;
    }
    .faq-answer {
      padding: 0 12px 14px 44px;
      p {
        font-size: 12.5px;
      }
    }
  }
</style>
