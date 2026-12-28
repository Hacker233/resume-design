<template>
  <div class="introduce-card-box">
    <div class="icon-box">
      <svg-icon
        :icon-name="cardData.iconfont"
        class-name="icon-card"
        color="#0f9d6f"
        size="44px"
      ></svg-icon>
    </div>
    <div class="card-body">
      <h3>{{ cardData.title }}</h3>
      <p>{{ cardData.introduce }}</p>
    </div>
    <span class="card-glow"></span>
  </div>
</template>
<script lang="ts" setup>
  interface TCard {
    cardData: {
      iconfont: string;
      title: string;
      introduce: string;
    };
  }
  withDefaults(defineProps<TCard>(), {
    cardData: () => {
      return {
        iconfont: '',
        title: '',
        introduce: ''
      };
    }
  });
</script>
<style lang="scss" scoped>
  .introduce-card-box {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 176px;
    padding: 22px 20px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 14px;
    background: #ffffff;
    border: 1px solid #e8eef6;
    border-radius: 16px;
    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
    overflow: hidden;
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;

    &:hover {
      transform: translateY(-4px);
      border-color: #bfe8d8;
      box-shadow: 0 14px 32px rgba(16, 185, 129, 0.13);

      .icon-box {
        background: linear-gradient(135deg, #10b981, #0d9488);
        :deep(svg) {
          color: #ffffff !important;
        }
      }

      .card-glow {
        opacity: 1;
      }
    }

    .icon-box {
      width: 48px;
      height: 48px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 14px;
      background: #ecfbf4;
      transition: all 0.25s ease;
    }

    .card-body {
      display: flex;
      flex-direction: column;
      gap: 8px;

      h3 {
        margin: 0;
        font-size: 17px;
        line-height: 1.4;
        font-weight: 700;
        color: #162033;
      }

      p {
        margin: 0;
        font-size: 13px;
        line-height: 1.7;
        color: #6b7a8f;
        text-align: left;
      }
    }

    .card-glow {
      position: absolute;
      right: -32px;
      top: -32px;
      width: 96px;
      height: 96px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(16, 185, 129, 0.16), transparent 70%);
      opacity: 0;
      transition: opacity 0.25s ease;
      pointer-events: none;
    }
  }
</style>
