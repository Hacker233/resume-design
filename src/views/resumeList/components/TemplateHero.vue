<template>
  <section class="tpl-hero">
    <span class="hero-glow is-amber" aria-hidden="true"></span>
    <span class="hero-glow is-teal" aria-hidden="true"></span>
    <span class="hero-grid" aria-hidden="true"></span>

    <div class="hero-inner">
      <div class="hero-copy">
        <span class="hero-eyebrow">
          <el-icon><Medal /></el-icon>
          RESUME TEMPLATE GALLERY · 精选简历模板库
        </span>
        <h1 class="hero-title">
          好简历，从选对模板开始
          <span>让 HR 一眼记住你</span>
        </h1>
        <p class="hero-desc">
          精选 {{ total || '多' }} 套覆盖校招、社招、实习与留学场景的在线简历模板，
          支持在线编辑、AI 润色与高清 PDF 导出，三步完成一份专业简历。
        </p>

        <div class="hero-search">
          <el-input
            v-model="inputValue"
            class="hero-search-input"
            size="large"
            placeholder="搜索模板风格、岗位或行业，例如：简约 / 产品经理 / 互联网"
            clearable
            @keyup.enter="emit('search', inputValue)"
            @clear="emit('search', '')"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <button type="button" class="hero-search-btn" @click="emit('search', inputValue)">
            <el-icon><Search /></el-icon>
            <span>搜索模板</span>
          </button>
        </div>

        <div class="hero-hot">
          <span class="hot-label">热门搜索</span>
          <button
            v-for="word in HOT_KEYWORDS"
            :key="word"
            type="button"
            class="hot-word"
            @click="emit('quick-search', word)"
          >
            {{ word }}
          </button>
        </div>

        <div class="hero-stats">
          <div class="hero-stat">
            <strong>{{ total > 0 ? total : '—' }}</strong>
            <span>套在线模板</span>
          </div>
          <i class="stat-divider" aria-hidden="true"></i>
          <div class="hero-stat">
            <strong>{{ styleCount > 0 ? styleCount : '—' }}</strong>
            <span>种视觉风格</span>
          </div>
          <i class="stat-divider" aria-hidden="true"></i>
          <div class="hero-stat">
            <strong>3 步</strong>
            <span>选模板 · 编辑 · 导出</span>
          </div>
        </div>
      </div>

      <div class="hero-showcase" aria-hidden="true">
        <div
          v-for="(slot, index) in showcaseSlots"
          :key="index"
          class="showcase-card"
          :class="`is-card-${index + 1}`"
        >
          <img
            v-if="slot.cover && !brokenImages[index]"
            :src="slot.cover"
            alt=""
            draggable="false"
            @error="brokenImages[index] = true"
          />
          <div v-else class="showcase-fallback">
            <el-icon><Document /></el-icon>
            <span>{{ slot.style || '精选模板' }}</span>
          </div>
        </div>

        <span class="showcase-chip is-top">
          <i class="dot"></i>
          AI 智能润色
        </span>
        <span class="showcase-chip is-bottom">
          <el-icon><Check /></el-icon>
          高清 PDF 导出
        </span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, reactive, ref, watch } from 'vue';
  import { Check, Document, Medal, Search } from '@element-plus/icons-vue';
  import { HOT_KEYWORDS, type TemplateItem } from '../helpers';

  const props = withDefaults(
    defineProps<{
      total?: number;
      styleCount?: number;
      showcase?: TemplateItem[];
      keyword?: string;
    }>(),
    {
      total: 0,
      styleCount: 0,
      showcase: () => [],
      keyword: ''
    }
  );

  const emit = defineEmits<{
    (event: 'update:keyword', value: string): void;
    (event: 'search', value?: string): void;
    (event: 'quick-search', value: string): void;
  }>();

  const inputValue = computed({
    get: () => props.keyword,
    set: (value: string) => emit('update:keyword', value)
  });

  const brokenImages = reactive<Record<number, boolean>>({});
  watch(
    () => props.showcase,
    () => {
      Object.keys(brokenImages).forEach((key) => {
        delete brokenImages[Number(key)];
      });
    }
  );

  const showcaseSlots = computed(() => {
    const list = Array.isArray(props.showcase) ? props.showcase : [];
    return Array.from({ length: 3 }).map((_, index) => {
      const item = list[index];
      return {
        cover: String(item?.template_cover || ''),
        style: String(item?.template_style || '精选模板')
      };
    });
  });
</script>

<style scoped lang="scss">
  .tpl-hero {
    position: relative;
    overflow: hidden;
    color: #fff;
    background:
      radial-gradient(circle at 88% 12%, rgba(253, 230, 138, 0.16), transparent 34%),
      linear-gradient(128deg, #061c29 0%, #0a3547 46%, #0e6a5f 100%);
    box-sizing: border-box;
  }

  .hero-glow {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    filter: blur(2px);

    &.is-amber {
      width: 360px;
      height: 360px;
      right: 6%;
      top: -190px;
      background: radial-gradient(circle, rgba(253, 224, 71, 0.3) 0%, transparent 68%);
    }

    &.is-teal {
      width: 420px;
      height: 420px;
      left: -180px;
      bottom: -260px;
      background: radial-gradient(circle, rgba(45, 212, 191, 0.22) 0%, transparent 70%);
    }
  }

  .hero-grid {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
    background-size: 44px 44px;
    mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.8) 0%, transparent 82%);
  }

  .hero-inner {
    position: relative;
    z-index: 1;
    width: calc(100% - 40px);
    max-width: 1224px;
    margin: 0 auto;
    padding: 40px 0 66px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 36px;
    box-sizing: border-box;
  }

  .hero-copy {
    flex: 1;
    min-width: 0;
    max-width: 760px;
  }

  .hero-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.1);
    color: #d9f5ef;
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.8px;
    line-height: 1.4;

    .el-icon {
      font-size: 14px;
      color: #fcd34d;
    }
  }

  .hero-title {
    margin: 14px 0 0;
    font-size: 38px;
    line-height: 1.26;
    font-weight: 800;
    letter-spacing: 0.3px;
    color: #fff;

    > span {
      display: inline-block;
      margin-top: 4px;
      background: linear-gradient(92deg, #fef3c7 0%, #fbbf24 62%, #f59e0b 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
  }

  .hero-desc {
    margin: 12px 0 0;
    max-width: 640px;
    font-size: 13.5px;
    line-height: 1.8;
    color: rgba(224, 242, 254, 0.82);
  }

  .hero-search {
    display: flex;
    gap: 10px;
    margin-top: 22px;
    max-width: 620px;

    :deep(.hero-search-input) {
      flex: 1;
      min-width: 0;
    }

    :deep(.el-input__wrapper) {
      height: 48px;
      border-radius: 14px;
      padding: 1px 14px;
      background: rgba(255, 255, 255, 0.96);
      box-shadow: 0 12px 28px rgba(2, 6, 23, 0.2);
      transition: box-shadow 0.2s ease;
    }

    :deep(.el-input__wrapper.is-focus) {
      box-shadow:
        0 0 0 2px rgba(251, 191, 36, 0.55),
        0 12px 28px rgba(2, 6, 23, 0.22);
    }

    :deep(.el-input__inner) {
      font-size: 14px;
      color: #0f172a;
    }

    :deep(.el-input__prefix-inner .el-icon) {
      font-size: 17px;
      color: #0f9f7f;
    }
  }

  .hero-search-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex-shrink: 0;
    height: 48px;
    padding: 0 24px;
    border: none;
    border-radius: 14px;
    background: linear-gradient(120deg, #fde68a 0%, #fbbf24 100%);
    color: #3f2a06;
    font-size: 14px;
    font-weight: 800;
    font-family: inherit;
    letter-spacing: 0.3px;
    cursor: pointer;
    box-shadow: 0 12px 26px rgba(2, 6, 23, 0.22);
    transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;

    .el-icon {
      font-size: 16px;
    }

    &:hover {
      transform: translateY(-1px);
      filter: brightness(1.03);
      box-shadow: 0 16px 30px rgba(2, 6, 23, 0.28);
    }

    &:active {
      transform: translateY(0);
    }
  }

  .hero-hot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 14px;
    font-size: 12px;

    .hot-label {
      color: rgba(224, 242, 254, 0.6);
      margin-right: 2px;
    }

    .hot-word {
      padding: 4px 11px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.08);
      color: #e0f2fe;
      font-size: 12px;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.18s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.2);
        border-color: rgba(255, 255, 255, 0.34);
        color: #fff;
      }
    }
  }

  .hero-stats {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 22px;
    padding-top: 18px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
  }

  .hero-stat {
    display: flex;
    flex-direction: column;
    gap: 2px;

    strong {
      font-size: 22px;
      line-height: 1.15;
      font-weight: 800;
      color: #fef3c7;
      letter-spacing: 0.2px;
    }

    span {
      font-size: 11.5px;
      color: rgba(224, 242, 254, 0.66);
    }
  }

  .stat-divider {
    width: 1px;
    height: 28px;
    background: rgba(255, 255, 255, 0.14);
  }

  .hero-showcase {
    position: relative;
    flex-shrink: 0;
    width: 380px;
    height: 304px;
    margin-right: 4px;
  }

  .showcase-card {
    position: absolute;
    width: 170px;
    aspect-ratio: 3 / 4;
    border-radius: 15px;
    overflow: hidden;
    background: #f8fafc;
    border: 4px solid rgba(255, 255, 255, 0.94);
    box-shadow: 0 26px 50px rgba(2, 6, 23, 0.38);
    transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
      user-select: none;
      pointer-events: none;
    }

    &.is-card-1 {
      left: 0;
      top: 46px;
      transform: rotate(-8deg);
      z-index: 1;
    }

    &.is-card-2 {
      left: 102px;
      top: 6px;
      width: 180px;
      transform: rotate(2deg);
      z-index: 2;
    }

    &.is-card-3 {
      left: 210px;
      top: 52px;
      transform: rotate(9deg);
      z-index: 1;
    }
  }

  .showcase-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background:
      radial-gradient(circle at 80% 10%, rgba(251, 191, 36, 0.22), transparent 40%),
      linear-gradient(155deg, #eef5f8 0%, #dbe9ef 100%);
    color: #5b7c8a;
    font-size: 12px;
    font-weight: 600;

    .el-icon {
      font-size: 30px;
      color: #7fa3b1;
    }
  }

  .hero-showcase:hover {
    .showcase-card.is-card-1 {
      transform: rotate(-10deg) translateY(-7px);
    }

    .showcase-card.is-card-2 {
      transform: rotate(1deg) translateY(-10px);
    }

    .showcase-card.is-card-3 {
      transform: rotate(11deg) translateY(-7px);
    }
  }

  .showcase-chip {
    position: absolute;
    z-index: 4;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 7px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.24);
    background: rgba(8, 30, 42, 0.62);
    color: #f0f9ff;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.2px;
    backdrop-filter: blur(10px);
    box-shadow: 0 12px 24px rgba(2, 6, 23, 0.28);
    white-space: nowrap;

    .el-icon {
      font-size: 13px;
      color: #fcd34d;
    }

    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.18);
    }

    &.is-top {
      right: 0;
      top: -4px;
    }

    &.is-bottom {
      left: -10px;
      bottom: 4px;
    }
  }

  @media (max-width: 1120px) {
    .hero-showcase {
      width: 330px;
      height: 280px;

      .showcase-card {
        width: 150px;

        &.is-card-1 {
          left: 0;
          top: 44px;
        }

        &.is-card-2 {
          left: 86px;
          width: 160px;
        }

        &.is-card-3 {
          left: 182px;
          top: 50px;
        }
      }
    }

    .hero-title {
      font-size: 34px;
    }
  }

  @media (max-width: 960px) {
    .hero-inner {
      padding: 30px 0 54px;
    }

    .hero-showcase {
      display: none;
    }

    .hero-copy {
      max-width: none;
    }
  }

  @media (max-width: 768px) {
    .hero-inner {
      width: calc(100% - 24px);
      padding: 24px 0 44px;
    }

    .hero-eyebrow {
      font-size: 10.5px;
      letter-spacing: 0.4px;
    }

    .hero-title {
      margin-top: 12px;
      font-size: 25px;
      line-height: 1.32;
    }

    .hero-desc {
      font-size: 13px;
      line-height: 1.7;
    }

    .hero-search {
      flex-direction: column;
      margin-top: 18px;
      gap: 8px;

      :deep(.el-input__wrapper) {
        height: 44px;
      }
    }

    .hero-search-btn {
      height: 44px;
      width: 100%;
    }

    .hero-stats {
      gap: 12px;
      margin-top: 18px;
      padding-top: 14px;
    }

    .hero-stat {
      strong {
        font-size: 19px;
      }

      span {
        font-size: 11px;
      }
    }

    .stat-divider {
      height: 24px;
    }
  }
</style>
