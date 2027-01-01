<template>
  <section class="filter-panel" aria-label="模板筛选">
    <div class="filter-head">
      <div class="filter-head-title">
        <el-icon><Filter /></el-icon>
        <span>筛选条件</span>
        <span class="filter-tip">
          {{ loading ? '正在整理模板分类…' : '点击标签筛选，再次点击可取消' }}
        </span>
      </div>
      <button v-if="chips.length" type="button" class="clear-all-btn" @click="emit('reset')">
        <el-icon><Refresh /></el-icon>
        清空全部
      </button>
    </div>

    <div v-if="loading" class="filter-skeleton" aria-hidden="true">
      <div v-for="row in 4" :key="row" class="skeleton-row">
        <span class="skeleton-label"></span>
        <span
          v-for="pill in row === 4 ? 5 : 7"
          :key="pill"
          class="skeleton-pill"
          :style="{ width: `${56 + ((pill * 17 + row * 9) % 38)}px` }"
        ></span>
      </div>
    </div>

    <div v-else class="filter-body">
      <div v-for="row in rows" :key="row.key" class="filter-row">
        <span class="filter-label">
          <el-icon><component :is="ROW_ICONS[row.key]" /></el-icon>
          <span>{{ row.label }}</span>
        </span>
        <div class="filter-values">
          <button
            type="button"
            class="filter-pill"
            :class="{ active: !filters[row.key] }"
            @click="emit('select', row.key, '')"
          >
            全部
          </button>
          <button
            v-for="option in visibleOptions(row)"
            :key="`${row.key}-${option.value}`"
            type="button"
            class="filter-pill"
            :class="{ active: filters[row.key] === option.value }"
            :title="`${option.label}${option.count ? `（${option.count} 套模板）` : ''}`"
            @click="emit('select', row.key, option.value)"
          >
            <span>{{ option.label }}</span>
            <span v-if="option.count > 0" class="pill-count">{{ option.count }}</span>
          </button>
          <button
            v-if="row.options.length > row.limit"
            type="button"
            class="row-toggle"
            :aria-expanded="expanded[row.key]"
            @click="toggleExpanded(row.key)"
          >
            <span>{{ expanded[row.key] ? '收起' : `展开全部 ${row.options.length} 个` }}</span>
            <el-icon><component :is="expanded[row.key] ? ArrowUp : ArrowDown" /></el-icon>
          </button>
        </div>
      </div>
    </div>

    <div v-if="chips.length" class="filter-chips">
      <span class="chips-label">已选条件</span>
      <span v-for="chip in chips" :key="chip.key" class="filter-chip">
        <span>{{ chip.text }}</span>
        <button
          type="button"
          :aria-label="`移除筛选：${chip.text}`"
          @click="emitChipClear(chip.key)"
        >
          <el-icon><Close /></el-icon>
        </button>
      </span>
      <button type="button" class="chips-reset" @click="emit('reset')">清空全部</button>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, markRaw, reactive } from 'vue';
  import {
    Aim,
    ArrowDown,
    ArrowUp,
    Briefcase,
    Brush,
    Close,
    Filter,
    OfficeBuilding,
    Refresh
  } from '@element-plus/icons-vue';
  import {
    FILTER_KEYS,
    FILTER_LABELS,
    type FacetOption,
    type FilterKey,
    type TemplateFilters
  } from '../helpers';

  type RowConfig = {
    key: FilterKey;
    label: string;
    limit: number;
    options: FacetOption[];
  };

  const ROW_ICONS: Record<FilterKey, any> = {
    templateStyle: markRaw(Brush),
    templateUse: markRaw(Briefcase),
    templateIndustry: markRaw(OfficeBuilding),
    templatePost: markRaw(Aim)
  };

  const ROW_LIMITS: Record<FilterKey, number> = {
    templateStyle: 12,
    templateUse: 10,
    templateIndustry: 10,
    templatePost: 12
  };

  const props = withDefaults(
    defineProps<{
      filters: TemplateFilters;
      keyword?: string;
      loading?: boolean;
      options?: {
        style: FacetOption[];
        use: FacetOption[];
        industry: FacetOption[];
        post: FacetOption[];
      };
    }>(),
    {
      keyword: '',
      loading: false,
      options: () => ({ style: [], use: [], industry: [], post: [] })
    }
  );

  const emit = defineEmits<{
    (event: 'select', key: FilterKey, value: string): void;
    (event: 'clear', key: FilterKey): void;
    (event: 'clear-keyword'): void;
    (event: 'reset'): void;
  }>();

  const expanded = reactive<Record<FilterKey, boolean>>({
    templateStyle: false,
    templateUse: false,
    templateIndustry: false,
    templatePost: false
  });

  const toggleExpanded = (key: FilterKey) => {
    expanded[key] = !expanded[key];
  };

  const rows = computed<RowConfig[]>(() => [
    {
      key: 'templateStyle',
      label: '风格',
      limit: ROW_LIMITS.templateStyle,
      options: props.options.style || []
    },
    {
      key: 'templateUse',
      label: '用途',
      limit: ROW_LIMITS.templateUse,
      options: props.options.use || []
    },
    {
      key: 'templateIndustry',
      label: '行业',
      limit: ROW_LIMITS.templateIndustry,
      options: props.options.industry || []
    },
    {
      key: 'templatePost',
      label: '职业',
      limit: ROW_LIMITS.templatePost,
      options: props.options.post || []
    }
  ]);

  const visibleOptions = (row: RowConfig): FacetOption[] => {
    const active = props.filters[row.key];
    if (expanded[row.key] || row.options.length <= row.limit) return row.options;
    const visible = row.options.slice(0, row.limit);
    if (active && !visible.some((option) => option.value === active)) {
      const activeOption = row.options.find((option) => option.value === active);
      if (activeOption) {
        visible.splice(visible.length - 1, 1, activeOption);
      }
    }
    return visible;
  };

  type Chip = { key: FilterKey | 'keyword'; text: string };
  const chips = computed<Chip[]>(() => {
    const list: Chip[] = [];
    FILTER_KEYS.forEach((key) => {
      const value = props.filters[key];
      if (value) list.push({ key, text: `${FILTER_LABELS[key]}：${value}` });
    });
    if (props.keyword) {
      list.push({ key: 'keyword', text: `关键词：${props.keyword}` });
    }
    return list;
  });

  const emitChipClear = (key: FilterKey | 'keyword') => {
    if (key === 'keyword') {
      emit('clear-keyword');
    } else {
      emit('clear', key);
    }
  };
</script>

<style scoped lang="scss">
  .filter-panel {
    position: relative;
    padding: 16px 22px 14px;
    border-radius: 20px;
    background: #fff;
    border: 1px solid #e6edf4;
    box-shadow: 0 16px 38px rgba(15, 23, 42, 0.08);
    box-sizing: border-box;
  }

  .filter-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 10px;
  }

  .filter-head-title {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;

    .el-icon {
      font-size: 16px;
      color: #0f9f7f;
    }
  }

  .filter-tip {
    margin-left: 4px;
    font-size: 12px;
    font-weight: 400;
    color: #94a3b8;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clear-all-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
    padding: 5px 11px;
    border: 1px solid #f3d5d5;
    border-radius: 999px;
    background: #fff5f5;
    color: #d94a4a;
    font-size: 12px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.18s ease;

    .el-icon {
      font-size: 12px;
    }

    &:hover {
      background: #ffecec;
      border-color: #efc0c0;
    }
  }

  .filter-body {
    display: flex;
    flex-direction: column;
  }

  .filter-row {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 11px 0;
    border-top: 1px dashed #edf2f7;
  }

  .filter-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    width: 78px;
    flex-shrink: 0;
    padding-top: 6px;
    font-size: 13px;
    font-weight: 600;
    color: #475569;

    .el-icon {
      font-size: 15px;
      color: #0f9f7f;
    }
  }

  .filter-values {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .filter-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 100%;
    height: 30px;
    padding: 0 12px;
    border: 1px solid transparent;
    border-radius: 999px;
    background: #f1f5f9;
    color: #475569;
    font-size: 12.5px;
    font-family: inherit;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background 0.18s ease,
      color 0.18s ease,
      box-shadow 0.18s ease,
      transform 0.18s ease;

    > span:first-child {
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &:hover {
      background: #e7f6f1;
      color: #0b7a66;
    }

    &.active {
      background: linear-gradient(120deg, #0f9f7f, #0e7490);
      color: #fff;
      font-weight: 600;
      box-shadow: 0 6px 14px rgba(15, 159, 127, 0.28);
    }
  }

  .pill-count {
    font-size: 11px;
    font-weight: 500;
    opacity: 0.62;
  }

  .filter-pill.active .pill-count {
    opacity: 0.86;
  }

  .row-toggle {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    height: 30px;
    padding: 0 8px;
    border: none;
    background: transparent;
    color: #0f9f7f;
    font-size: 12px;
    font-weight: 600;
    font-family: inherit;
    white-space: nowrap;
    cursor: pointer;
    transition: color 0.18s ease;

    .el-icon {
      font-size: 12px;
    }

    &:hover {
      color: #0b7a66;
    }
  }

  .filter-chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 2px;
    padding-top: 12px;
    border-top: 1px dashed #edf2f7;
    font-size: 12px;
    color: #94a3b8;
  }

  .chips-label {
    color: #94a3b8;
  }

  .filter-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 6px 4px 10px;
    border-radius: 999px;
    background: #f1f5f9;
    color: #334155;
    font-weight: 500;

    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      padding: 0;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: #64748b;
      cursor: pointer;

      .el-icon {
        font-size: 11px;
      }

      &:hover {
        background: #e2e8f0;
        color: #0f172a;
      }
    }
  }

  .chips-reset {
    border: none;
    background: transparent;
    color: #ef4444;
    font-size: 12px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    padding: 4px 2px;
  }

  .filter-skeleton {
    display: flex;
    flex-direction: column;
    padding-top: 2px;
  }

  .skeleton-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 13px 0;
    border-top: 1px dashed #edf2f7;
  }

  .skeleton-label {
    width: 58px;
    height: 14px;
    margin-right: 34px;
    border-radius: 999px;
    background: #e8eef4;
  }

  .skeleton-pill {
    height: 28px;
    border-radius: 999px;
    background: linear-gradient(100deg, #eef2f7 20%, #f8fafc 40%, #eef2f7 60%);
    background-size: 200% 100%;
    animation: shimmer 1.4s infinite linear;
  }

  @keyframes shimmer {
    0% {
      background-position: 200% 0;
    }

    100% {
      background-position: -200% 0;
    }
  }

  @media (max-width: 768px) {
    .filter-panel {
      padding: 14px 14px 12px;
      border-radius: 18px;
    }

    .filter-tip {
      display: none;
    }

    .filter-row {
      flex-direction: column;
      gap: 8px;
      padding: 10px 0;
    }

    .filter-label {
      width: auto;
      padding-top: 0;
    }

    .filter-values {
      width: 100%;
    }

    .filter-pill {
      height: 29px;
      padding: 0 11px;
      font-size: 12px;
    }

    .row-toggle {
      height: 29px;
    }

    .skeleton-row {
      flex-wrap: wrap;

      .skeleton-label {
        width: 100%;
        margin: 0 0 2px;
      }
    }
  }
</style>
