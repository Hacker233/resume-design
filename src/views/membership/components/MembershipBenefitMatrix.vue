<template>
  <div class="benefit-matrix-wrap">
    <div class="matrix-legend">
      <span class="legend-item">
        <el-icon :size="15" color="#16a34a"><CircleCheckFilled /></el-icon>
        会员有效期内免费使用
      </span>
      <span class="legend-item">
        <img :src="jianBImage" width="15" height="15" alt="简币" />
        使用简币按次解锁
      </span>
      <span class="legend-note">当前选中套餐已高亮显示</span>
    </div>

    <div class="benefit-matrix-scroll">
      <div class="benefit-matrix">
        <div class="matrix-row matrix-header">
          <div class="matrix-cell feature-cell feature-header">权益对比</div>
          <div
            v-for="(membership, colIndex) in memberships"
            :key="colIndex"
            class="matrix-cell plan-header"
            :class="[
              headerClass(membership, colIndex),
              {
                'is-selected': selectedKey === columnKey(colIndex),
                'is-current': currentKey === columnKey(colIndex)
              }
            ]"
          >
            <div class="plan-header-tags">
              <span
                v-if="currentKey === columnKey(colIndex) && isActiveMember && columnKey(colIndex) !== 'free'"
                class="matrix-tag current-tag"
              >
                当前
              </span>
              <span
                v-if="selectedKey === columnKey(colIndex) && columnKey(colIndex) !== 'free'"
                class="matrix-tag selected-tag"
              >
                已选
              </span>
            </div>
            <div class="plan-header-name">{{ membership.label }}</div>
            <div class="plan-header-desc">{{ membership.description }}</div>
          </div>
        </div>

        <div
          v-for="(benefit, rowIndex) in benefits"
          :key="rowIndex"
          class="matrix-row"
          :class="{ 'is-odd': rowIndex % 2 === 0 }"
        >
          <div class="matrix-cell feature-cell">{{ benefit.name }}</div>
          <div
            v-for="(membership, colIndex) in memberships"
            :key="colIndex"
            class="matrix-cell benefit-cell"
            :class="{
              'is-selected': selectedKey === columnKey(colIndex),
              'is-current': currentKey === columnKey(colIndex)
            }"
          >
            <template v-for="cell in [getCell(membership, rowIndex)]" :key="`${rowIndex}-${colIndex}`">
              <el-icon v-if="cell?.isCheck" :size="20" color="#16a34a">
                <CircleCheckFilled />
              </el-icon>
              <span v-else-if="cell?.isCoin" class="coin-cell">
                <img :src="jianBImage" width="17" height="17" alt="简币" />
                <span>简币</span>
              </span>
              <span v-else class="cell-text">{{ cell?.content || '-' }}</span>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { CircleCheckFilled } from '@element-plus/icons-vue';
  import jianBImage from '@/assets/images/jianB.png';

  const props = withDefaults(
    defineProps<{
      benefits: Array<{ name: string }>;
      memberships: any[];
      selectedType?: string;
      currentType?: string;
      isActiveMember?: boolean;
    }>(),
    {
      selectedType: '',
      currentType: '',
      isActiveMember: false
    }
  );

  const COLUMN_KEYS = ['free', 'monthly', 'yearly', 'lifetime'];
  const columnKey = (index: number) => COLUMN_KEYS[index] || `col_${index}`;
  const selectedKey = computed(() => props.selectedType || '');
  const currentKey = computed(() => props.currentType || '');

  const headerClass = (membership: any, index: number) => {
    const key = columnKey(index);
    if (['free', 'monthly', 'yearly', 'lifetime'].includes(key)) {
      return `header-${key}`;
    }
    return membership?.class || '';
  };

  const getCell = (membership: any, rowIndex: number) => {
    return membership?.benefits?.[rowIndex] || null;
  };
</script>

<style lang="scss" scoped>
  .benefit-matrix-wrap {
    width: 100%;
  }

  .matrix-legend {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px 20px;
    margin-bottom: 14px;
    font-size: 12px;
    color: #64748b;

    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .legend-note {
      margin-left: auto;
      color: #94a3b8;
    }
  }

  .benefit-matrix-scroll {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    border-radius: 18px;
    border: 1px solid #e6edf4;
    background: #fff;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
  }

  .benefit-matrix {
    min-width: 780px;
  }

  .matrix-row {
    display: grid;
    grid-template-columns: 220px repeat(4, minmax(0, 1fr));
    border-bottom: 1px solid #eef2f7;

    &:last-child {
      border-bottom: none;
    }

    &.is-odd {
      background: #fbfdff;
    }

    &:not(.matrix-header):hover {
      background: #f4fbf9;
    }
  }

  .matrix-cell {
    padding: 15px 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 13px;
    line-height: 1.6;
    color: #475569;
    border-right: 1px solid #f0f4f8;
    min-width: 0;

    &:last-child {
      border-right: none;
    }

    &.is-selected {
      background: rgba(15, 159, 127, 0.055);
    }

    &.is-current {
      background: rgba(250, 204, 21, 0.09);
    }

    &.is-selected.is-current {
      background: linear-gradient(180deg, rgba(15, 159, 127, 0.08), rgba(250, 204, 21, 0.08));
    }
  }

  .matrix-header {
    background: #f8fafc;
    border-bottom: 1px solid #e6edf4;

    .matrix-cell {
      padding: 0;
      border-right-color: #e9eff5;
      align-items: stretch;
    }

    .matrix-cell.feature-header {
      padding: 20px;
      align-items: center;
      justify-content: flex-start;
      text-align: left;
      font-size: 13.5px;
      font-weight: 700;
      color: #334155;
      background: linear-gradient(180deg, #f1f5f9 0%, #f8fafc 100%);
      border-top-left-radius: 17px;
    }
  }

  .feature-cell {
    justify-content: flex-start;
    text-align: left;
    padding-left: 20px;
    font-weight: 600;
    color: #1e293b;
    background: #f8fafc;
  }

  .feature-header {
    font-size: 13.5px;
    color: #334155;
  }

  .plan-header {
    flex-direction: column;
    gap: 3px;
    padding: 18px 10px 16px;
    position: relative;
    background: #fff;

    &.header-monthly {
      .plan-header-name {
        color: #1d4ed8;
      }
    }
    &.header-yearly {
      .plan-header-name {
        color: #b45309;
      }
    }
    &.header-lifetime {
      .plan-header-name {
        color: #6d28d9;
      }
    }
    &.header-free {
      .plan-header-name {
        color: #475569;
      }
    }

    .plan-header-name {
      font-size: 15px;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.4;
    }

    .plan-header-desc {
      font-size: 11.5px;
      color: #94a3b8;
      line-height: 1.4;
    }
  }

  .plan-header-tags {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 18px;
    margin-bottom: 2px;
  }

  .matrix-tag {
    font-size: 10.5px;
    font-weight: 600;
    padding: 1px 7px;
    border-radius: 999px;
    line-height: 1.5;
    white-space: nowrap;
  }

  .current-tag {
    background: #fef3c7;
    color: #b45309;
    border: 1px solid #fde68a;
  }

  .selected-tag {
    background: #ecfdf5;
    color: #0f766e;
    border: 1px solid #a7f3d0;
  }

  .coin-cell {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 999px;
    background: #fff7ed;
    border: 1px solid #fed7aa;
    color: #c2410c;
    font-size: 12px;
    font-weight: 600;
  }

  .cell-text {
    font-size: 13px;
    font-weight: 500;
    color: #334155;
  }

  @media (max-width: 768px) {
    .matrix-legend {
      .legend-note {
        margin-left: 0;
        width: 100%;
      }
    }
    .benefit-matrix {
      min-width: 720px;
    }
    .matrix-row {
      grid-template-columns: 132px repeat(4, minmax(0, 1fr));
    }
    .feature-cell,
    .feature-header {
      position: sticky;
      left: 0;
      z-index: 2;
      padding-left: 12px;
      box-shadow: 4px 0 10px rgba(15, 23, 42, 0.05);
    }
    .matrix-header .matrix-cell.feature-header {
      z-index: 3;
      padding: 14px 12px;
      background: #f1f5f9;
    }
    .matrix-cell {
      padding: 12px 6px;
      font-size: 12px;
    }
    .plan-header {
      padding: 14px 6px 12px;
      .plan-header-name {
        font-size: 13px;
      }
      .plan-header-desc {
        font-size: 10.5px;
      }
    }
  }
</style>
