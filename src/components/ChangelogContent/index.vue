<template>
  <div class="changelog-content-wrapper" :class="{ 'is-collapsible': collapsible, 'is-collapsed': isCollapsed }">
    <div v-if="content" class="changelog-content" v-html="html"></div>
    <div v-else class="changelog-empty">{{ emptyText }}</div>
    <div v-if="collapsible && canCollapse" class="changelog-toggle-row">
      <button type="button" class="changelog-toggle" @click="expanded = !expanded">
        {{ expanded ? '收起更新说明' : '展开完整更新说明' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { renderChangelogMarkdown, stripChangelogMarkdown } from '@/utils/changelog';

  const props = withDefaults(
    defineProps<{
      content?: string;
      collapsible?: boolean;
      collapseLength?: number;
      previewLineClamp?: number;
      emptyText?: string;
    }>(),
    {
      content: '',
      collapsible: false,
      collapseLength: 220,
      previewLineClamp: 0,
      emptyText: '暂无更新说明'
    }
  );

  const expanded = ref(false);
  const html = computed(() => renderChangelogMarkdown(props.content || ''));
  const plainLength = computed(() => stripChangelogMarkdown(props.content || '').length);
  const canCollapse = computed(
    () =>
      props.collapsible &&
      (plainLength.value > props.collapseLength ||
        String(props.content || '').split(/\r?\n/).length > 6)
  );
  const isCollapsed = computed(() => canCollapse.value && !expanded.value);
</script>

<style lang="scss" scoped>
  .changelog-content-wrapper {
    position: relative;
    min-width: 0;
  }

  .changelog-content {
    font-size: 12px;
    line-height: 1.75;
    color: #475569;
    word-break: break-word;

    :deep(h1),
    :deep(h2),
    :deep(h3),
    :deep(h4) {
      margin: 14px 0 6px;
      font-size: 13px;
      line-height: 1.5;
      font-weight: 700;
      color: #263449;

      &:first-child {
        margin-top: 0;
      }
    }

    :deep(p) {
      margin: 6px 0;
    }

    :deep(ul),
    :deep(ol) {
      margin: 4px 0 8px;
      padding-left: 18px;
    }

    :deep(li) {
      margin: 4px 0;
      line-height: 1.7;

      > p {
        margin: 2px 0;
      }

      > ul,
      > ol {
        margin: 3px 0 4px;
      }
    }

    :deep(strong) {
      color: #263449;
      font-weight: 700;
    }

    :deep(code) {
      padding: 1px 5px;
      border-radius: 5px;
      background: #eef2f7;
      color: #3b4a5f;
      font-size: 11px;
      word-break: break-all;
    }

    :deep(a) {
      color: #4457d6;
      text-decoration: underline;
    }

    :deep(blockquote) {
      margin: 8px 0;
      padding: 6px 10px;
      border-left: 3px solid #c7d2fe;
      background: #f8faff;
      color: #64748b;
    }

    :deep(hr) {
      border: none;
      border-top: 1px dashed #e2e8f0;
      margin: 10px 0;
    }
  }

  .is-collapsible.is-collapsed {
    .changelog-content {
      max-height: 154px;
      overflow: hidden;
    }

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 24px;
      height: 46px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0), #ffffff 88%);
      pointer-events: none;
    }
  }

  .changelog-toggle-row {
    display: flex;
    justify-content: center;
    margin-top: 6px;
  }

  .changelog-toggle {
    border: none;
    background: transparent;
    color: #4457d6;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    padding: 2px 8px;

    &:hover {
      text-decoration: underline;
    }
  }

  .changelog-empty {
    font-size: 12px;
    color: #94a3b8;
    line-height: 1.6;
  }
</style>
