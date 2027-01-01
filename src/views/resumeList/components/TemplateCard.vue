<template>
  <article class="tpl-card">
    <div class="card-cover">
      <img
        v-if="coverUrl && !coverFailed"
        class="cover-img"
        :src="coverUrl"
        :alt="`${title}预览图`"
        loading="lazy"
        decoding="async"
        @error="coverFailed = true"
      />
      <div v-else class="cover-fallback">
        <el-icon><Document /></el-icon>
        <span>简历模板</span>
      </div>

      <span v-if="styleLabel" class="cover-badge">{{ styleLabel }}</span>
      <span v-if="isNewTemplate" class="cover-new">NEW</span>

      <button
        type="button"
        class="preview-btn"
        aria-label="快速预览模板"
        title="快速预览"
        @click.stop="emit('preview', item)"
      >
        <el-icon><View /></el-icon>
        <span>预览</span>
      </button>

      <div class="cover-hover" aria-hidden="true">
        <span class="hover-cta">
          查看模板详情
          <el-icon><ArrowRight /></el-icon>
        </span>
      </div>
    </div>

    <div class="card-body">
      <h3 class="card-title">
        <a
          class="card-link"
          :href="href"
          :target="openInNewTab ? '_blank' : undefined"
          :rel="openInNewTab ? 'noopener' : undefined"
          :title="title"
          @click="handleLinkClick"
        >
          {{ title }}
        </a>
      </h3>

      <div class="card-tags">
        <span
          v-for="tag in cardTags"
          :key="`${tag.type}-${tag.label}`"
          class="card-tag"
          :class="tag.type"
          :title="tag.label"
        >
          {{ tag.label }}
        </span>
      </div>

      <div class="card-foot">
        <span class="views" :title="viewsTitle">
          <el-icon><UserFilled /></el-icon>
          <span>{{ viewsText }}</span>
        </span>
        <span class="foot-link">
          查看详情
          <el-icon><ArrowRight /></el-icon>
        </span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { ArrowRight, Document, UserFilled, View } from '@element-plus/icons-vue';
  import { formatViews, isRecentTemplate, type TemplateItem } from '../helpers';

  const props = withDefaults(
    defineProps<{
      item: TemplateItem;
      href: string;
      openInNewTab?: boolean;
    }>(),
    {
      openInNewTab: false
    }
  );

  const emit = defineEmits<{
    (event: 'open', item: TemplateItem): void;
    (event: 'preview', item: TemplateItem): void;
  }>();

  const coverFailed = ref(false);
  const coverUrl = computed(() => String(props.item?.template_cover || '').trim());
  const title = computed(() => String(props.item?.template_title || '未命名简历模板').trim());
  const styleLabel = computed(() => String(props.item?.template_style || '').trim());
  const isNewTemplate = computed(() => isRecentTemplate(props.item));

  const cardTags = computed(() => {
    const list: Array<{ label: string; type: string }> = [];
    const use = String(props.item?.template_use || '').trim();
    const post = String(props.item?.template_post || '').trim();
    const industry = String(props.item?.template_industry || '').trim();
    if (use) list.push({ label: use, type: 'is-use' });
    if (post) list.push({ label: post, type: 'is-post' });
    if (industry) list.push({ label: industry, type: 'is-industry' });
    if (!list.length) list.push({ label: '通用模板', type: 'is-use' });
    return list.slice(0, 3);
  });

  const viewsNumber = computed(() => Number(props.item?.template_views || 0));
  const viewsText = computed(() =>
    viewsNumber.value > 0 ? `${formatViews(viewsNumber.value)} 次使用` : '新上架'
  );
  const viewsTitle = computed(() => `${viewsNumber.value} 次使用`);

  const handleLinkClick = (event: MouseEvent) => {
    if (props.openInNewTab) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    emit('open', props.item);
  };
</script>

<style scoped lang="scss">
  .tpl-card {
    position: relative;
    display: flex;
    flex-direction: column;
    border-radius: 18px;
    background: #fff;
    border: 1px solid #e8eef4;
    box-shadow: 0 8px 22px rgba(15, 23, 42, 0.05);
    overflow: hidden;
    transition:
      transform 0.24s ease,
      box-shadow 0.24s ease,
      border-color 0.24s ease;

    &:hover {
      transform: translateY(-4px);
      border-color: #b7e4d9;
      box-shadow: 0 22px 44px rgba(15, 23, 42, 0.13);

      .cover-img {
        transform: scale(1.035);
      }

      .cover-hover {
        opacity: 1;
      }

      .hover-cta {
        transform: translateY(0);
      }

      .foot-link .el-icon {
        transform: translateX(3px);
      }

      .card-link {
        color: #0b7a66;
      }
    }
  }

  .card-cover {
    position: relative;
    aspect-ratio: 3 / 4;
    overflow: hidden;
    background: #eef4f7;
  }

  .cover-img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    object-position: top center;
    transition: transform 0.5s ease;
  }

  .cover-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #94a3b8;
    font-size: 12px;
    background: linear-gradient(160deg, #f1f5f9, #e2e8f0);

    .el-icon {
      font-size: 34px;
    }
  }

  .cover-badge {
    position: absolute;
    left: 10px;
    top: 10px;
    z-index: 2;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(6, 24, 36, 0.68);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.3px;
    line-height: 1.5;
    max-width: calc(100% - 96px);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    backdrop-filter: blur(6px);
  }

  .cover-new {
    position: absolute;
    left: 10px;
    bottom: 10px;
    z-index: 2;
    padding: 3px 8px;
    border-radius: 999px;
    background: linear-gradient(120deg, #fde68a, #fbbf24);
    color: #442c05;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.6px;
    line-height: 1.6;
    box-shadow: 0 4px 10px rgba(2, 6, 23, 0.2);
  }

  .preview-btn {
    position: absolute;
    right: 10px;
    top: 10px;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 30px;
    padding: 0 10px;
    border: 1px solid rgba(255, 255, 255, 0.55);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.92);
    color: #0f172a;
    font-size: 12px;
    font-weight: 600;
    font-family: inherit;
    line-height: 1;
    cursor: pointer;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.16);
    backdrop-filter: blur(8px);
    transition: all 0.2s ease;

    .el-icon {
      font-size: 14px;
      color: #0f9f7f;
    }

    &:hover {
      background: #fff;
      color: #0b7a66;
      transform: translateY(-1px);
      box-shadow: 0 8px 18px rgba(15, 23, 42, 0.22);
    }
  }

  .cover-hover {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 14px;
    background: linear-gradient(180deg, rgba(6, 24, 36, 0) 45%, rgba(6, 24, 36, 0.62) 100%);
    opacity: 0;
    transition: opacity 0.22s ease;
    pointer-events: none;
  }

  .hover-cta {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 8px 14px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.95);
    color: #0f172a;
    font-size: 12.5px;
    font-weight: 700;
    box-shadow: 0 8px 20px rgba(2, 6, 23, 0.22);
    transform: translateY(6px);
    transition: transform 0.22s ease;

    .el-icon {
      font-size: 13px;
      color: #0f9f7f;
    }
  }

  .card-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 13px 14px 12px;
  }

  .card-title {
    margin: 0;
    font-size: 14.5px;
    line-height: 1.45;
    font-weight: 700;
    letter-spacing: 0.1px;
  }

  .card-link {
    display: -webkit-box;
    min-height: 42px;
    color: #0f172a;
    text-decoration: none;
    overflow: hidden;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    transition: color 0.18s ease;

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 1;
    }

    &:focus-visible {
      outline: none;

      &::after {
        outline: 2px solid #0f9f7f;
        outline-offset: -2px;
        border-radius: 18px;
      }
    }
  }

  .card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    min-height: 22px;
  }

  .card-tag {
    max-width: 100%;
    padding: 2px 8px;
    border-radius: 999px;
    background: #f1f5f9;
    color: #64748b;
    font-size: 11px;
    line-height: 1.55;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    &.is-use {
      background: #ecfdf5;
      color: #0f766e;
    }

    &.is-post {
      background: #eff6ff;
      color: #1d4ed8;
    }

    &.is-industry {
      background: #f5f3ff;
      color: #6d28d9;
    }
  }

  .card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: auto;
    padding-top: 9px;
    border-top: 1px dashed #edf2f7;
    color: #94a3b8;
    font-size: 11.5px;
  }

  .views {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    white-space: nowrap;

    .el-icon {
      font-size: 13px;
    }
  }

  .foot-link {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
    color: #0f9f7f;
    font-size: 11.5px;
    font-weight: 600;

    .el-icon {
      font-size: 12px;
      transition: transform 0.2s ease;
    }
  }

  @media (max-width: 768px) {
    .tpl-card {
      border-radius: 15px;
    }

    .card-body {
      gap: 6px;
      padding: 10px 10px 9px;
    }

    .card-title {
      font-size: 13px;
      line-height: 1.42;
    }

    .card-link {
      min-height: 37px;
    }

    .cover-badge {
      left: 8px;
      top: 8px;
      padding: 3px 8px;
      font-size: 10px;
      max-width: calc(100% - 20px);
    }

    .cover-new {
      left: 8px;
      bottom: 8px;
    }

    .preview-btn {
      right: 8px;
      top: 8px;
      height: 26px;
      padding: 0 8px;
      font-size: 11px;

      .el-icon {
        font-size: 13px;
      }
    }

    .card-tags {
      min-height: 20px;
      gap: 4px;
    }

    .card-tag {
      font-size: 10px;
      padding: 1px 6px;
    }

    .card-foot {
      gap: 4px;
      font-size: 10.5px;
      padding-top: 7px;
    }

    .foot-link {
      display: none;
    }

    .cover-hover {
      display: none;
    }
  }
</style>
