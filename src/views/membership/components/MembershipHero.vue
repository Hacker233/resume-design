<template>
  <section class="membership-hero">
    <div class="hero-glow hero-glow-a"></div>
    <div class="hero-glow hero-glow-b"></div>
    <div class="hero-main">
      <div class="hero-user">
        <el-avatar
          :size="64"
          :src="user?.photos?.profilePic?.url || ''"
          class="hero-avatar"
        >
          {{ userInitial }}
        </el-avatar>
        <div class="hero-user-info">
          <div class="hero-name-row">
            <h1>{{ user?.name || (hasToken ? '猫步用户' : '未登录用户') }}</h1>
            <span class="status-chip" :class="statusClass">
              <i class="status-dot"></i>
              {{ statusChipText }}
            </span>
          </div>
          <p class="hero-desc">{{ headerDesc }}</p>
        </div>
      </div>

      <div class="hero-actions">
        <el-button
          v-if="hasToken"
          class="hero-ghost-btn"
          :loading="refreshing"
          @click="$emit('refresh')"
        >
          <el-icon><Refresh /></el-icon>
          <span>刷新状态</span>
        </el-button>
        <el-button v-if="hasToken" class="hero-ghost-btn" @click="$emit('orders')">
          <el-icon><Tickets /></el-icon>
          <span>我的订单</span>
        </el-button>
        <el-button class="hero-primary-btn" @click="$emit('choose')">
          {{ primaryActionText }}
          <el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>

    <div class="hero-meta-row">
      <div class="hero-meta-card">
        <span class="meta-label">当前状态</span>
        <strong>{{ statusMetaTitle }}</strong>
        <span class="meta-sub">{{ statusMetaSub }}</span>
      </div>
      <div class="hero-meta-card">
        <span class="meta-label">会员权益</span>
        <strong>AI 免费模型 · 无限导出</strong>
        <span class="meta-sub">模板免费下载 · 图片证书模块</span>
      </div>
      <div class="hero-meta-card">
        <span class="meta-label">续费与升级</span>
        <strong>同档顺延 · 升级抵扣</strong>
        <span class="meta-sub">按剩余时长折算，不浪费已购权益</span>
      </div>
      <div class="hero-feature-tags">
        <span><el-icon><MagicStick /></el-icon>AI 简历能力</span>
        <span><el-icon><Download /></el-icon>PDF / 图片导出</span>
        <span><el-icon><Files /></el-icon>Word / PPT 模板</span>
        <span><el-icon><Medal /></el-icon>图片证书模块</span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import {
    ArrowRight,
    Download,
    Files,
    MagicStick,
    Medal,
    Refresh,
    Tickets
  } from '@element-plus/icons-vue';
  import { formatMembershipDate } from '@/config/membership';

  const props = defineProps<{
    user: any;
    hasToken: boolean;
    membershipInfo: any;
    membershipStatus: 'active' | 'expired' | 'none';
    membershipStatusText: string;
    isActiveMember: boolean;
    isAllFree: boolean;
    headerDesc: string;
    refreshing?: boolean;
  }>();

  defineEmits<{
    (e: 'refresh'): void;
    (e: 'orders'): void;
    (e: 'choose'): void;
  }>();

  const userInitial = computed(() => {
    const name = String(props.user?.name || props.user?.email || '猫').trim();
    return name.slice(0, 1).toUpperCase();
  });

  const statusClass = computed(() => {
    if (props.isAllFree) return 'is-free';
    if (props.isActiveMember) return 'is-active';
    if (props.membershipStatus === 'expired') return 'is-expired';
    return 'is-none';
  });

  const statusChipText = computed(() => {
    if (props.isAllFree) return '全站免费模式';
    return props.membershipStatusText || '普通用户';
  });

  const statusMetaTitle = computed(() => {
    if (props.isAllFree) return '全站免费 / 纯净模式';
    if (props.isActiveMember) {
      if (props.membershipInfo?.type === 'lifetime') return '永久会员生效中';
      const date = formatMembershipDate(props.membershipInfo?.expiresAt);
      return date ? `有效期至 ${date}` : '会员生效中';
    }
    if (props.membershipStatus === 'expired') return '会员已过期';
    return '尚未开通会员';
  });

  const statusMetaSub = computed(() => {
    if (props.isAllFree) return '当前账号可直接使用全部功能';
    if (props.isActiveMember) {
      if (props.membershipInfo?.type === 'lifetime') return '一次买断，长期有效';
      const days = Number(props.membershipInfo?.daysRemaining || 0);
      return days > 0 ? `还剩 ${days} 天，续费自动顺延` : '续费自动顺延有效期';
    }
    if (props.membershipStatus === 'expired') {
      const days = Number(props.membershipInfo?.expiredDays || 0);
      return days > 0 ? `已过期 ${days} 天，简历数据仍保留` : '续费后即可恢复全部权益';
    }
    return '开通后立即解锁全部会员专享权益';
  });

  const primaryActionText = computed(() => {
    if (props.isAllFree) return '查看会员权益';
    if (props.isActiveMember) return '续费 / 升级套餐';
    if (props.membershipStatus === 'expired') return '立即续费恢复权益';
    return '选择会员套餐';
  });
</script>

<style lang="scss" scoped>
  .membership-hero {
    position: relative;
    overflow: hidden;
    border-radius: 26px;
    padding: 30px 32px 24px;
    color: #fff;
    background:
      linear-gradient(120deg, rgba(8, 28, 26, 0.2) 0%, transparent 40%),
      linear-gradient(125deg, #0c2f2a 0%, #124c40 48%, #0f766e 100%);
    box-shadow: 0 22px 50px rgba(12, 47, 42, 0.28);
    isolation: isolate;
  }

  .hero-glow {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    z-index: -1;
  }

  .hero-glow-a {
    width: 340px;
    height: 340px;
    right: -80px;
    top: -150px;
    background: radial-gradient(circle, rgba(253, 224, 71, 0.36) 0%, transparent 66%);
  }

  .hero-glow-b {
    width: 380px;
    height: 380px;
    left: 22%;
    bottom: -250px;
    background: radial-gradient(circle, rgba(45, 212, 191, 0.32) 0%, transparent 66%);
  }

  .hero-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .hero-user {
    display: flex;
    align-items: center;
    gap: 18px;
    min-width: 0;
  }

  .hero-avatar {
    flex-shrink: 0;
    border: 2px solid rgba(255, 255, 255, 0.45);
    background: linear-gradient(135deg, #facc15, #14b8a6);
    color: #06211d;
    font-weight: 700;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
  }

  .hero-user-info {
    min-width: 0;
  }

  .hero-name-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;

    h1 {
      margin: 0;
      font-size: 24px;
      line-height: 1.3;
      font-weight: 700;
      letter-spacing: 0.4px;
      color: #fff;
    }
  }

  .status-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.4;
    border: 1px solid transparent;

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }

    &.is-active {
      color: #052e2b;
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border-color: rgba(255, 255, 255, 0.35);
      box-shadow: 0 4px 12px rgba(250, 204, 21, 0.28);
    }

    &.is-expired {
      color: #fff7ed;
      background: rgba(249, 115, 22, 0.36);
      border-color: rgba(253, 186, 116, 0.5);
    }

    &.is-none {
      color: #ecfeff;
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.24);
    }

    &.is-free {
      color: #052e2b;
      background: linear-gradient(135deg, #a7f3d0 0%, #6ee7b7 100%);
      border-color: rgba(255, 255, 255, 0.35);
    }
  }

  .hero-desc {
    margin: 6px 0 0;
    font-size: 13px;
    line-height: 1.7;
    color: rgba(236, 253, 245, 0.76);
    max-width: 640px;
  }

  .hero-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    flex-shrink: 0;

    :deep(.el-button) {
      margin-left: 0;
      border-radius: 12px;
    }
  }

  .hero-ghost-btn {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.22);
    color: #ecfdf5;
    &:hover,
    &:focus {
      background: rgba(255, 255, 255, 0.18);
      border-color: rgba(255, 255, 255, 0.4);
      color: #fff;
    }
  }

  .hero-primary-btn {
    background: linear-gradient(120deg, #fde68a 0%, #fbbf24 100%);
    border: none;
    color: #3f2a06;
    font-weight: 700;
    box-shadow: 0 10px 22px rgba(251, 191, 36, 0.26);
    &:hover,
    &:focus {
      color: #3f2a06;
      filter: brightness(1.04);
    }
  }

  .hero-meta-row {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid rgba(255, 255, 255, 0.14);
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
    align-items: stretch;
  }

  .hero-meta-card {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px 14px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    min-width: 0;

    .meta-label {
      font-size: 11.5px;
      color: rgba(209, 250, 229, 0.68);
      letter-spacing: 0.3px;
    }
    strong {
      font-size: 14px;
      color: #fff;
      line-height: 1.45;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .meta-sub {
      font-size: 11.5px;
      color: rgba(236, 253, 245, 0.62);
      line-height: 1.5;
    }
  }

  .hero-feature-tags {
    display: flex;
    flex-wrap: wrap;
    align-content: center;
    gap: 8px;

    span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.14);
      font-size: 11.5px;
      color: #e6fffa;
      white-space: nowrap;
    }
  }

  @media (max-width: 1024px) {
    .membership-hero {
      padding: 24px 22px 20px;
      border-radius: 20px;
    }
    .hero-main {
      flex-direction: column;
      align-items: flex-start;
    }
    .hero-actions {
      justify-content: flex-start;
    }
    .hero-meta-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .hero-feature-tags {
      grid-column: span 2;
    }
  }

  @media (max-width: 640px) {
    .membership-hero {
      padding: 20px 16px 16px;
      border-radius: 18px;
    }
    .hero-user {
      align-items: flex-start;
      gap: 12px;
    }
    .hero-name-row h1 {
      font-size: 20px;
    }
    .hero-actions {
      width: 100%;
      :deep(.el-button) {
        flex: 1;
        min-width: 120px;
      }
    }
    .hero-meta-row {
      grid-template-columns: 1fr;
      gap: 10px;
      margin-top: 18px;
      padding-top: 16px;
    }
    .hero-feature-tags {
      grid-column: span 1;
    }
  }
</style>
