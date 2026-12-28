<template>
  <div class="resume-workspace" :class="{ 'is-compact': compact }">
    <div class="workspace-header">
      <div class="workspace-title-wrap">
        <span class="workspace-spinner"></span>
        <div class="workspace-title-copy">
          <h3>{{ title || 'AI 正在生成完整简历' }}</h3>
          <p>{{ message || '正在准备生成...' }}</p>
        </div>
      </div>
      <div class="workspace-meta">
        <span class="meta-pill">{{ completedCount }}/{{ sectionList.length }} 模块完成</span>
        <span class="meta-time">已用时 {{ elapsed }} 秒</span>
      </div>
    </div>

    <div class="workspace-progress">
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: `${clampedProgress}%` }"></div>
      </div>
      <span class="progress-number">{{ clampedProgress }}%</span>
    </div>

    <div class="workspace-sections">
      <div
        v-for="section in sectionList"
        :key="section.key"
        class="workspace-section-card"
        :class="[`is-${section.status || 'pending'}`]"
      >
        <div class="section-card-head">
          <span class="section-status-dot">
            <span v-if="section.status === 'completed'">✓</span>
            <span v-else-if="section.status === 'running'" class="mini-spinner"></span>
            <span v-else>{{ sectionIndex(section) + 1 }}</span>
          </span>
          <div class="section-card-title">
            <span class="section-name">{{ section.title }}</span>
            <span class="section-desc">{{ section.description }}</span>
          </div>
          <span v-if="section.status === 'completed' && section.source === 'fallback'" class="fallback-tag">
            知识库兜底
          </span>
        </div>

        <div v-if="section.status === 'completed' && section.preview?.length" class="section-preview">
          <p v-for="(line, index) in section.preview" :key="index">{{ line }}</p>
        </div>
        <div v-else-if="section.status === 'running'" class="section-skeleton">
          <span></span>
          <span></span>
          <span class="short"></span>
        </div>
        <div v-else-if="section.status === 'pending'" class="section-pending-text">
          等待生成...
        </div>
      </div>
    </div>

    <div class="workspace-footer">
      <span class="workspace-tip">生成结果会按模块逐步展示；已生成的模块不会因为个别模块重试而丢失。</span>
      <button type="button" class="workspace-cancel-btn" @click="emit('cancel')">
        取消生成
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

  interface WorkspaceSection {
    key: string;
    title: string;
    description?: string;
    status?: string;
    source?: string;
    preview?: string[];
  }

  const props = withDefaults(
    defineProps<{
      sections?: WorkspaceSection[];
      progress?: number;
      message?: string;
      title?: string;
      compact?: boolean;
    }>(),
    {
      sections: () => [],
      progress: 0,
      message: '',
      title: '',
      compact: false
    }
  );

  const emit = defineEmits(['cancel']);
  const elapsed = ref(0);
  let timer: any = null;

  const sectionList = computed(() => props.sections || []);
  const completedCount = computed(
    () => sectionList.value.filter((item) => item.status === 'completed').length
  );
  const clampedProgress = computed(() =>
    Math.max(0, Math.min(100, Math.round(Number(props.progress) || 0)))
  );

  const sectionIndex = (section: WorkspaceSection) =>
    sectionList.value.findIndex((item) => item.key === section.key);

  onMounted(() => {
    timer = setInterval(() => {
      elapsed.value += 1;
    }, 1000);
  });

  onBeforeUnmount(() => {
    if (timer) clearInterval(timer);
  });
</script>

<style lang="scss" scoped>
  .resume-workspace {
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 20px;
    box-sizing: border-box;
    border-radius: 18px;
    background: #fff;
    border: 1px solid #e9eef8;
    box-shadow: 0 12px 36px rgba(102, 126, 234, 0.12);
    color: #303133;

    &.is-compact {
      padding: 14px;
      border-radius: 14px;
      box-shadow: none;
      max-width: 100%;
    }
  }

  .workspace-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .workspace-title-wrap {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }

  .workspace-spinner {
    width: 20px;
    height: 20px;
    margin-top: 3px;
    flex-shrink: 0;
    border-radius: 50%;
    border: 2px solid #dbe6ff;
    border-top-color: #5a7bf3;
    animation: workspace-spin 0.8s linear infinite;
  }

  .workspace-title-copy {
    min-width: 0;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: #2f4a7a;
      line-height: 1.4;
    }

    p {
      margin: 4px 0 0;
      font-size: 13px;
      color: #5b6b82;
      line-height: 1.6;
    }
  }

  .workspace-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    flex-shrink: 0;
  }

  .meta-pill {
    padding: 4px 10px;
    border-radius: 999px;
    background: #eef5ff;
    color: #3b67d6;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
  }

  .meta-time {
    font-size: 12px;
    color: #909399;
    white-space: nowrap;
  }

  .workspace-progress {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 16px 0 18px;
  }

  .progress-track {
    flex: 1;
    height: 8px;
    border-radius: 999px;
    background: #eef2f9;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #6e8cff 0%, #8a66e8 55%, #37c7b5 100%);
    transition: width 0.35s ease;
  }

  .progress-number {
    width: 40px;
    text-align: right;
    font-size: 12px;
    font-weight: 600;
    color: #4e6bc6;
  }

  .workspace-sections {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .workspace-section-card {
    min-width: 0;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid #edf1f7;
    background: #fbfcff;
    transition: border-color 0.2s, background-color 0.2s;

    &.is-running {
      border-color: #c9d9ff;
      background: #f7faff;
    }

    &.is-completed {
      border-color: #d9eee4;
      background: #fbfffd;
    }
  }

  .section-card-head {
    display: flex;
    align-items: flex-start;
    gap: 9px;
  }

  .section-status-dot {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    color: #8a94a6;
    background: #eef2f8;
    border: 1px solid #e2e8f3;

    .mini-spinner {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid #c9d9ff;
      border-top-color: #5a7bf3;
      animation: workspace-spin 0.8s linear infinite;
    }
  }

  .is-running .section-status-dot {
    color: #fff;
    background: linear-gradient(135deg, #6e8cff, #8a66e8);
    border-color: transparent;
    box-shadow: 0 0 0 4px rgba(110, 140, 255, 0.12);
  }

  .is-completed .section-status-dot {
    color: #2e9f6b;
    background: #e8f7ef;
    border-color: #bfead3;
  }

  .section-card-title {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    flex: 1;
  }

  .section-name {
    font-size: 13px;
    font-weight: 600;
    color: #3f4b5e;
    line-height: 1.4;
  }

  .section-desc {
    font-size: 11px;
    color: #9aa3b2;
    line-height: 1.45;
  }

  .fallback-tag {
    flex-shrink: 0;
    padding: 2px 7px;
    border-radius: 999px;
    background: #fff7e6;
    color: #b26a00;
    font-size: 10px;
    font-weight: 600;
    white-space: nowrap;
  }

  .section-preview {
    margin-top: 9px;
    padding-top: 8px;
    border-top: 1px dashed #e6edf7;

    p {
      margin: 0 0 4px;
      font-size: 12px;
      color: #4b5563;
      line-height: 1.6;
      word-break: break-word;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }

  .section-skeleton {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 10px;

    span {
      height: 8px;
      border-radius: 999px;
      background: linear-gradient(90deg, #edf2fb 25%, #f7faff 50%, #edf2fb 75%);
      background-size: 200% 100%;
      animation: workspace-shimmer 1.4s infinite linear;
    }

    .short {
      width: 62%;
    }
  }

  .section-pending-text {
    margin-top: 8px;
    font-size: 12px;
    color: #c0c6d2;
  }

  .workspace-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid #f0f3f9;
  }

  .workspace-tip {
    font-size: 12px;
    color: #8f99a8;
    line-height: 1.5;
  }

  .workspace-cancel-btn {
    flex-shrink: 0;
    padding: 7px 18px;
    border-radius: 999px;
    border: 1px solid #dfe6f2;
    background: #fff;
    color: #606266;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.2s, color 0.2s, background-color 0.2s;

    &:hover {
      border-color: #c3d2f5;
      color: #3d5fd6;
      background: #f4f8ff;
    }
  }

  @keyframes workspace-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes workspace-shimmer {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  @media screen and (max-width: 768px) {
    .resume-workspace {
      padding: 14px;
    }

    .workspace-title-copy h3 {
      font-size: 16px;
    }

    .workspace-sections {
      grid-template-columns: minmax(0, 1fr);
    }

    .workspace-footer {
      flex-direction: column;
      align-items: stretch;
    }

    .workspace-cancel-btn {
      width: 100%;
    }
  }
</style>
