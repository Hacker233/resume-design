<template>
  <div class="panel-page">
    <section class="panel-hero">
      <div class="hero-copy">
        <span class="hero-eyebrow">DASHBOARD</span>
        <h2>{{ greeting }}，{{ userName }}</h2>
        <p>欢迎回到猫步简历管理后台。今天的站点运营数据与系统状态都在这里。</p>
        <div class="hero-meta">
          <span><el-icon><Calendar /></el-icon>{{ todayText }}</span>
          <span><el-icon><Monitor /></el-icon>站点运行中</span>
        </div>
      </div>
      <div class="hero-actions">
        <router-link class="hero-action primary" to="/admin/addArticle">
          <el-icon><EditPen /></el-icon>
          发布文章
        </router-link>
        <router-link class="hero-action" to="/" target="_blank">
          <el-icon><Monitor /></el-icon>
          访问前台
        </router-link>
      </div>
    </section>

    <section class="quick-section">
      <div class="section-head">
        <div>
          <h3>快捷入口</h3>
          <p>常用管理功能一键直达</p>
        </div>
      </div>
      <div class="quick-grid">
        <router-link
          v-for="item in quickLinks"
          :key="item.path"
          :to="item.path"
          class="quick-card"
        >
          <span class="quick-icon" :style="{ background: item.bg, color: item.color }">
            <el-icon :size="20"><component :is="item.icon" /></el-icon>
          </span>
          <div class="quick-text">
            <strong>{{ item.title }}</strong>
            <span>{{ item.desc }}</span>
          </div>
          <el-icon class="quick-arrow"><ArrowRight /></el-icon>
        </router-link>
      </div>
    </section>

    <div class="section-head chart-head">
      <div>
        <h3>数据概览</h3>
        <p>注册、访问、收入与支付趋势</p>
      </div>
    </div>

    <div class="panel-box">
      <sign-users-vue></sign-users-vue>
      <attendance-number></attendance-number>
      <daily-max-online></daily-max-online>
      <percentage-revenue></percentage-revenue>
      <income-statistics></income-statistics>
      <wx-income></wx-income>
      <alipay-income></alipay-income>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import {
    ArrowRight,
    Calendar,
    Cpu,
    Document,
    EditPen,
    Monitor,
    Tickets,
    User,
    Wallet
  } from '@element-plus/icons-vue';
  import appStore from '@/store';
  import SignUsersVue from './components/SignUsers.vue';
  import PercentageRevenue from './components/PercentageRevenue.vue';
  import IncomeStatistics from './components/IncomeStatistics.vue';
  import WxIncome from './components/WxIncome.vue';
  import AlipayIncome from './components/AlipayIncome.vue';
  import AttendanceNumber from './components/AttendanceNumber.vue';
  import DailyMaxOnline from './components/DailyMaxOnline.vue';

  const userInfo = computed(() => appStore.useUserInfoStore.userInfo || {});
  const userName = computed(() => userInfo.value?.name || '管理员');

  const greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了';
    if (hour < 12) return '上午好';
    if (hour < 18) return '下午好';
    return '晚上好';
  });

  const todayText = computed(() => {
    const now = new Date();
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日 ${weekdays[now.getDay()]}`;
  });

  const quickLinks = [
    {
      title: '文章管理',
      desc: '文章列表、SEO 与发布状态',
      path: '/admin/articleList',
      icon: Document,
      bg: 'rgba(15, 159, 127, 0.12)',
      color: '#0f9f7f'
    },
    {
      title: '发布文章',
      desc: 'Markdown 编辑与 SEO 预览',
      path: '/admin/addArticle',
      icon: EditPen,
      bg: 'rgba(37, 99, 235, 0.12)',
      color: '#2563eb'
    },
    {
      title: '源码授权',
      desc: '授权用户、版本发布与推送',
      path: '/admin/payList',
      icon: Tickets,
      bg: 'rgba(124, 58, 237, 0.12)',
      color: '#7c3aed'
    },
    {
      title: '统一订单',
      desc: '支付订单查询与统计',
      path: '/admin/orderList',
      icon: Wallet,
      bg: 'rgba(234, 88, 12, 0.12)',
      color: '#ea580c'
    },
    {
      title: '用户管理',
      desc: '注册用户、会员与权限',
      path: '/admin/userList',
      icon: User,
      bg: 'rgba(14, 165, 233, 0.12)',
      color: '#0ea5e9'
    },
    {
      title: 'AI 模型',
      desc: '模型配置与调用日志',
      path: '/admin/aiModelList',
      icon: Cpu,
      bg: 'rgba(219, 39, 119, 0.12)',
      color: '#db2777'
    }
  ];
</script>

<style lang="scss" scoped>
  .panel-page {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .panel-hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 24px 26px;
    border-radius: 18px;
    background:
      radial-gradient(circle at 88% 20%, rgba(94, 234, 212, 0.18), transparent 32%),
      linear-gradient(120deg, #10233c 0%, #123b4d 48%, #0f766e 100%);
    color: #fff;
    box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16);
    overflow: hidden;

    .hero-copy {
      min-width: 0;
      .hero-eyebrow {
        display: inline-block;
        font-size: 11px;
        letter-spacing: 2.4px;
        color: #7dd3c7;
        font-weight: 700;
        margin-bottom: 6px;
      }
      h2 {
        margin: 0;
        font-size: 24px;
        font-weight: 800;
        letter-spacing: 0.2px;
      }
      p {
        margin: 8px 0 12px;
        font-size: 13px;
        color: rgba(226, 232, 240, 0.78);
      }
      .hero-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        font-size: 12px;
        color: rgba(226, 232, 240, 0.72);
        span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
      }
    }

    .hero-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: none;
      .hero-action {
        height: 38px;
        padding: 0 16px;
        border-radius: 10px;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 13px;
        font-weight: 600;
        color: #e2e8f0;
        text-decoration: none;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.16);
        transition: all 0.18s ease;
        &:hover {
          background: rgba(255, 255, 255, 0.18);
          color: #fff;
        }
        &.primary {
          background: #5eead4;
          border-color: #5eead4;
          color: #0f2a2a;
          &:hover {
            background: #7df0df;
          }
        }
      }
    }
  }

  .section-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
    }
    p {
      margin: 4px 0 0;
      font-size: 12px;
      color: #94a3b8;
    }
  }

  .chart-head {
    margin-bottom: -6px;
  }

  .quick-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    margin-top: 12px;
  }

  .quick-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    border-radius: 14px;
    border: 1px solid #e5ecf4;
    background: #fff;
    text-decoration: none;
    color: inherit;
    transition: all 0.18s ease;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.03);
    &:hover {
      transform: translateY(-2px);
      border-color: rgba(15, 159, 127, 0.28);
      box-shadow: 0 12px 26px rgba(15, 23, 42, 0.08);
      .quick-arrow {
        color: #0f9f7f;
        transform: translateX(2px);
      }
    }
    .quick-icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;
    }
    .quick-text {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
      flex: 1;
      strong {
        font-size: 14px;
        color: #0f172a;
      }
      span {
        font-size: 12px;
        color: #94a3b8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    .quick-arrow {
      color: #cbd5e1;
      transition: all 0.18s ease;
      flex: none;
    }
  }

  .panel-box {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    > * {
      min-width: 0;
    }
  }

  @media screen and (max-width: 1100px) {
    .quick-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media screen and (max-width: 900px) {
    .panel-box {
      grid-template-columns: 1fr;
    }
    .panel-hero {
      flex-direction: column;
      align-items: flex-start;
      padding: 20px;
      .hero-actions {
        width: 100%;
        .hero-action {
          flex: 1;
          justify-content: center;
        }
      }
    }
  }

  @media screen and (max-width: 640px) {
    .quick-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
