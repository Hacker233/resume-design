<template>
  <div class="right-content">
    <div v-if="showTitle" class="page-header">
      <ContentTitleVue :title="pageTitle" :subtitle="pageSubtitle" />
    </div>

    <div class="content-area">
      <router-view></router-view>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { computed } from 'vue';
  import { useRoute } from 'vue-router';
  import ContentTitleVue from './ContentTitle.vue';

  const route = useRoute();
  const showTitle = computed(() => Boolean(route.meta.showTitle));
  const pageTitle = computed(() => String(route.meta.title || '个人中心'));

  const pageSubtitleMap: Record<string, string> = {
    PersonDetail: '管理个人资料、会员状态与账号概览',
    PersonIntegral: '查看简币余额、充值记录与历史订单',
    PersonSourceLicense: '查看源码授权、下载版本与后端部署授权令牌',
    AccountSetting: '管理登录邮箱与密码，保障账号安全',
    MyResume: '查看和管理通过模板创建的简历',
    MyOnlineResume: '管理对外展示的在线简历',
    AiOptimizeLogs: '查看 AI 简历诊断历史与详细报告',
    AiGenerateLogs: '查看 AI 简历生成记录与生成内容',
    MyExportRecords: '查看 PDF / 图片导出文件及有效期限'
  };
  const pageSubtitle = computed(
    () =>
      pageSubtitleMap[String(route.name || '')] ||
      '管理你的账户、内容与资产'
  );
</script>

<style lang="scss" scoped>
  .right-content {
    flex: 1;
    min-width: 0;
    min-height: 600px;
    border-radius: 20px;
    background: #ffffff;
    border: 1px solid #e8eef6;
    box-shadow: 0 10px 30px rgba(31, 45, 86, 0.06);
    overflow: hidden;
  }

  .page-header {
    padding: 22px 28px 18px;
    border-bottom: 1px solid #eef2f7;
    background: linear-gradient(180deg, #fbfcff 0%, #ffffff 100%);
  }

  .content-area {
    padding: 24px 28px 30px;
    min-height: 480px;
    box-sizing: border-box;
  }

  @media screen and (max-width: 1240px) {
    .right-content {
      width: 100%;
      min-height: 500px;
    }
  }

  @media screen and (max-width: 768px) {
    .right-content {
      min-height: 400px;
      border-radius: 16px;

      .page-header {
        padding: 16px 16px 14px;
      }

      .content-area {
        padding: 16px 14px 22px;
        min-height: 340px;
      }
    }
  }
</style>
