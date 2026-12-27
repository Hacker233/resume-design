<template>
  <div v-if="analysis" class="resume-precheck">
    <div class="precheck-header">
      <div class="precheck-title">
        <span class="precheck-badge">免费 · 本地基础体检</span>
        <h4>简历基础评分</h4>
        <p>{{ analysis.gradeDesc }}</p>
      </div>
      <div class="precheck-score">
        <div class="score-num">
          <strong>{{ analysis.totalScore }}</strong>
          <span>/ 100</span>
        </div>
        <em>{{ analysis.grade }}</em>
      </div>
    </div>

    <div class="precheck-dims">
      <div v-for="dim in analysis.dimensions" :key="dim.key" class="dim-row">
        <div class="dim-top">
          <span class="dim-label">{{ dim.label }}</span>
          <span class="dim-summary">{{ dim.summary }}</span>
          <span class="dim-score">{{ dim.score }}</span>
        </div>
        <div class="dim-bar">
          <i
            :class="dim.score >= 80 ? 'good' : dim.score >= 60 ? 'mid' : 'low'"
            :style="{ width: `${dim.score}%` }"
          ></i>
        </div>
      </div>
    </div>

    <div class="precheck-body">
      <div class="precheck-block">
        <h5>优先改进建议</h5>
        <ul>
          <li v-for="(tip, index) in analysis.improvements" :key="index">{{ tip }}</li>
        </ul>
      </div>
      <div
        v-if="analysis.stats.matchedKeywords.length || analysis.stats.missingKeywords.length"
        class="precheck-block keywords-block"
      >
        <h5>岗位关键词匹配</h5>
        <p v-if="analysis.stats.matchedKeywords.length" class="kw-line">
          <span class="kw-label matched">已匹配</span>
          <span v-for="kw in analysis.stats.matchedKeywords.slice(0, 8)" :key="kw" class="kw matched">{{ kw }}</span>
        </p>
        <p v-if="analysis.stats.missingKeywords.length" class="kw-line">
          <span class="kw-label missing">待补充</span>
          <span v-for="kw in analysis.stats.missingKeywords.slice(0, 8)" :key="kw" class="kw missing">{{ kw }}</span>
        </p>
      </div>
    </div>

    <div class="precheck-footer">
      <span class="precheck-hint">
        本地规则可快速发现基础问题；完整评分、逐条改写建议与岗位匹配分析请使用 AI 深度诊断。
      </span>
      <div class="precheck-actions">
        <el-button class="poster-btn" size="small" @click="emit('share', analysis)">
          生成体检海报
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { analyzeResumeText, type PrecheckAnalysis } from '@/utils/resumePrecheck';

  const props = defineProps<{
    text: string;
    targetJob?: string;
    jobDescription?: string;
  }>();

  const emit = defineEmits<{
    (event: 'share', analysis: PrecheckAnalysis): void;
  }>();

  const analysis = computed(() =>
    analyzeResumeText(props.text || '', {
      targetJob: props.targetJob,
      jobDescription: props.jobDescription
    })
  );
</script>

<style lang="scss" scoped>
  .resume-precheck {
    margin-top: 16px;
    padding: 18px;
    border-radius: 14px;
    border: 1px solid #c7d2fe;
    background: linear-gradient(180deg, #f5f7ff 0%, #ffffff 100%);
    color: #1f2937;
  }

  .precheck-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 14px;

    .precheck-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      background: #e0e7ff;
      color: #4338ca;
      font-size: 12px;
      font-weight: 600;
    }

    h4 {
      margin: 6px 0 4px;
      font-size: 1rem;
      font-weight: 700;
      color: #1e1b4b;
    }

    p {
      margin: 0;
      font-size: 13px;
      line-height: 1.6;
      color: #4b5563;
    }

    .precheck-score {
      flex-shrink: 0;
      text-align: center;
      min-width: 92px;

      .score-num {
        display: flex;
        align-items: baseline;
        justify-content: center;
        gap: 2px;
        color: #4f46e5;

        strong {
          font-size: 2rem;
          font-weight: 800;
          line-height: 1.1;
        }

        span {
          font-size: 12px;
          color: #6b7280;
        }
      }

      em {
        display: inline-block;
        margin-top: 2px;
        padding: 2px 8px;
        border-radius: 6px;
        background: #eef2ff;
        color: #4338ca;
        font-size: 12px;
        font-style: normal;
        font-weight: 600;
      }
    }
  }

  .precheck-dims {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 18px;

    .dim-row {
      min-width: 0;

      .dim-top {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        margin-bottom: 4px;

        .dim-label {
          font-weight: 600;
          color: #1f2937;
          white-space: nowrap;
        }

        .dim-summary {
          flex: 1;
          min-width: 0;
          color: #6b7280;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .dim-score {
          font-weight: 700;
          color: #4f46e5;
          flex-shrink: 0;
        }
      }

      .dim-bar {
        height: 6px;
        border-radius: 999px;
        background: #e5e7eb;
        overflow: hidden;

        i {
          display: block;
          height: 100%;
          border-radius: inherit;
          transition: width 0.25s ease;

          &.good {
            background: linear-gradient(90deg, #10b981, #059669);
          }

          &.mid {
            background: linear-gradient(90deg, #f59e0b, #d97706);
          }

          &.low {
            background: linear-gradient(90deg, #f87171, #dc2626);
          }
        }
      }
    }
  }

  .precheck-body {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 14px;
    margin-top: 14px;

    .precheck-block {
      padding: 12px;
      border-radius: 10px;
      background: #ffffff;
      border: 1px solid #e5e7eb;

      h5 {
        margin: 0 0 8px;
        font-size: 13px;
        font-weight: 700;
        color: #1f2937;
      }

      ul {
        margin: 0;
        padding-left: 16px;

        li {
          font-size: 12px;
          line-height: 1.7;
          color: #4b5563;
          margin-bottom: 3px;
        }
      }

      .kw-line {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        margin: 0 0 6px;

        &:last-child {
          margin-bottom: 0;
        }
      }

      .kw-label {
        font-size: 11px;
        font-weight: 600;

        &.matched {
          color: #047857;
        }

        &.missing {
          color: #b45309;
        }
      }

      .kw {
        padding: 1px 6px;
        border-radius: 4px;
        font-size: 11px;
        line-height: 1.6;

        &.matched {
          background: #ecfdf5;
          color: #047857;
        }

        &.missing {
          background: #fffbeb;
          color: #b45309;
        }
      }
    }
  }

  .precheck-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 12px;
    flex-wrap: wrap;

    .precheck-hint {
      flex: 1;
      min-width: 200px;
      font-size: 12px;
      line-height: 1.6;
      color: #6b7280;
    }

    .poster-btn {
      border-color: #818cf8;
      color: #4338ca;
      background: #eef2ff;
    }
  }

  @media screen and (max-width: 768px) {
    .resume-precheck {
      padding: 14px 12px;
    }

    .precheck-header {
      align-items: flex-start;

      .precheck-score {
        min-width: 72px;

        .score-num strong {
          font-size: 1.6rem;
        }
      }
    }

    .precheck-dims {
      grid-template-columns: minmax(0, 1fr);
      gap: 8px;
    }

    .precheck-body {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    .precheck-footer {
      flex-direction: column;
      align-items: stretch;

      .poster-btn {
        width: 100%;
      }
    }
  }
</style>
