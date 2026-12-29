<template>
  <div class="content-title-box">
    <div class="title-copy">
      <h1>
        {{ title }}
        <span v-if="tips" class="tips">{{ tips }}</span>
      </h1>
      <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
    </div>
    <div class="title-decor">
      <span></span><span></span><span></span>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import appStore from '@/store';

  interface TTitle {
    title: string;
    subtitle?: string;
  }

  withDefaults(defineProps<TTitle>(), {
    title: '',
    subtitle: ''
  });

  const tips = computed(() => {
    const userInfo: any = appStore.useUserInfoStore.userInfo || {};
    if (
      userInfo.auth &&
      userInfo.auth.accountStatus &&
      userInfo.auth.accountStatus === 2
    ) {
      return '账号已被永久封禁';
    }
    return '';
  });
</script>

<style lang="scss" scoped>
  .content-title-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;

    .title-copy {
      min-width: 0;
    }

    h1 {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin: 0;
      font-size: 21px;
      line-height: 1.35;
      font-weight: 800;
      color: #162033;
    }

    .subtitle {
      margin: 5px 0 0;
      font-size: 12.5px;
      line-height: 1.5;
      color: #8a97a8;
      word-break: normal;
      overflow-wrap: break-word;
    }

    .tips {
      display: inline-flex;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      color: #b91c1c;
      background: #fee2e2;
    }

    .title-decor {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;

      span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #dbe4f3;

        &:nth-child(1) {
          background: #4457d6;
        }

        &:nth-child(2) {
          background: #7c8ee8;
        }

        &:nth-child(3) {
          background: #b7c4f5;
        }
      }
    }
  }

  @media screen and (max-width: 768px) {
    .content-title-box {
      h1 {
        font-size: 18px;
      }

      .subtitle {
        font-size: 12px;
      }

      .title-decor {
        display: none;
      }
    }
  }
</style>
