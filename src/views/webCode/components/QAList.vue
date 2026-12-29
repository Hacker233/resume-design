<template>
  <div class="q-a-list-box">
    <el-collapse v-model="activeName" accordion>
      <el-collapse-item v-for="(item, index) in faqList" :key="item.name" :name="item.name">
        <template #title>
          <div class="q-title-row">
            <span class="q-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3 class="q-title">{{ item.question }}</h3>
          </div>
        </template>
        <div class="answer-box">
          <p v-for="(line, lineIndex) in item.answers" :key="lineIndex">{{ line }}</p>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script lang="ts" setup>
  const activeName = ref('1');

  const faqList = ref([
    {
      name: '1',
      question: '购买后如何获取源码？支持哪些交付方式？',
      answers: [
        '在线支付成功后会自动生成源码授权记录，无需等待人工开通；登录后进入「个人中心 → 源码授权」，即可查看授权版本、授权码、更新权益并下载已发布的源码包。',
        '同时支持版本更新邮件推送：后台发布新版本后，会按授权版本与更新有效期筛选用户并发送更新说明与下载入口。微信成交或历史付费用户也可以由管理员在后台手动录入授权。'
      ]
    },
    {
      name: '2',
      question: '源码包含哪些内容？目前在售哪些版本？',
      answers: [
        '目前仅售免费版和永久更新版。基础版（399）与升级版（699）已停止新购；已经购买基础版 / 升级版的老用户仍可继续使用，并可在登录后按旧授权价值补差价升级至永久更新版。',
        '免费版：提供前端开源最新源码与官方微信交流群，适合学习、体验与前端二次开发，不含后端源码、后台管理系统、AI 后端服务与 SEO 体系。',
        '永久更新版（899）：完整前端 + 官网同款后端源码，支持一键部署（自动构建、上传、启动、健康检查、备份与回滚）、完整 SEO 体系（角色 / 模板落地页、站点地图、预渲染）、全套 AI 能力（含简历上传诊断）、统一支付订单中心、源码授权自助交付、企业 / 组织入驻、整站纯净免费模式与永久更新，正式上线强烈建议直接一步到位。'
      ]
    },
    {
      name: '3',
      question: '历史购买基础版 / 升级版可以升级吗？如何抵扣？',
      answers: [
        '支持升级。历史购买基础版（399）或升级版（699）的用户登录后进入源码购买页，选择永久更新版，系统会自动按旧授权价值抵扣并计算差价；例如升级版 699 升永久更新版 899 补差 200 元，基础版 399 补差 500 元，实际以账户中授权记录价值和页面报价为准。',
        '升级成功后新授权会记录抵扣明细，旧授权会标记为已抵扣；升级订单退款后旧授权的抵扣资格会自动恢复。微信成交的老用户也可以联系作者补差价升级。新用户目前直接选择永久更新版即可，无需再经过低版本升级。'
      ]
    },
    {
      name: '4',
      question: '后续版本如何更新？会收到通知吗？',
      answers: [
        '购买后在授权更新有效期内，可随时在「个人中心 → 源码授权」查看当前可下载的源码版本、更新说明、文件信息与 SHA256 校验值，并直接下载源码包。',
        '历史升级版后端源码更新至 2025.05；永久更新版永久同步官网最新功能与存量 Bug 修复。后台发布新版本时，还可按授权版本与更新有效期筛选用户并批量发送更新邮件。'
      ]
    },
    {
      name: '5',
      question: '是否提供部署服务？部署环境有什么要求？',
      answers: [
        '当前不提供免费人工部署服务，需要客户自行按照部署文档实施部署。永久更新版提供一键部署脚本与完整文档（自动构建推送、上传、启动、健康检查、备份、回滚与清理），按步骤操作即可大幅降低部署难度；免费版仅包含前端源码，历史老版本需自行准备数据库、MinIO、域名等环境并手动部署。',
        '推荐服务器配置至少 2 核 4G，需要准备 MongoDB、MinIO 对象存储、Node.js 运行环境以及域名和服务器（生产环境建议配置 HTTPS）。如需协助部署或二次开发指导，可添加作者微信 LHQfighting 单独沟通。'
      ]
    },
    {
      name: '6',
      question: '免费版和永久更新版有什么区别？',
      answers: [
        '免费版提供前端最新源码与官方交流群，适合学习、体验和前端二次开发；不包含后端源码、后台管理系统、部署脚本、会员与简币体系、AI 后端服务、统一支付和 SEO 能力。',
        '永久更新版包含完整前端 + 后端源码、一键部署脚本与文档、完整 SEO 体系、全套 AI 能力、统一支付订单中心、源码授权自助交付、组织入驻、永久会员、上千套模板资源与永久更新，是目前唯一在售的付费授权版本，适合正式上线与长期运营。'
      ]
    },
    {
      name: '7',
      question: '源码是否支持二次开发和商业项目使用？',
      answers: [
        '永久更新版支持在授权范围内进行二次开发，并提供个人及企业商业使用授权；免费版仅适合学习与个人体验，不可用于商业应用开发。',
        '二次开发前建议先阅读项目开发指南与部署文档；永久更新版包含企业 / 学校 / 组织入驻、整站纯净免费模式、统一支付订单中心与源码授权自助交付等完整能力，适合正式商业化运营。'
      ]
    },
    {
      name: '8',
      question: '系统更新频率如何？会持续修复问题吗？',
      answers: [
        '更新频率根据作者时间与项目迭代计划安排，不同阶段可能有所差异。永久更新版持续获得后续版本更新、功能迭代与存量 Bug 修复；历史基础版与升级版已停止新购，更新截止时间分别为 2023.08 与 2025.05。',
        '已购买用户不会因为永久更新版后续涨价而受影响；新增功能与修复会通过源码授权中心和个人中心下载同步，并可按授权范围通过邮件推送通知。'
      ]
    },
    {
      name: '9',
      question: '购买后在哪里查看我的授权记录和订单？',
      answers: [
        '登录后进入「个人中心 → 源码授权」即可查看当前授权版本、服务类型、更新权益、授权码、订单号、历史授权记录以及可下载的源码版本。',
        '历史版本用户如需升级，可直接在授权页返回源码购买页选择永久更新版，系统会自动识别当前有效授权并计算升级抵扣；永久更新版新增版本会通过个人中心与邮件通知。'
      ]
    },
    {
      name: '10',
      question: '为什么强烈建议直接购买永久更新版？',
      answers: [
        '省部署：永久更新版提供一键部署脚本与完整文档，覆盖自动构建、上传、启动、健康检查、备份、回滚和清理，避免在服务器环境配置上反复踩坑；免费版不含后端和部署能力。',
        '省时间：完整 SEO 体系、全套 AI 能力（含简历上传诊断）、统一支付订单中心、源码授权自助交付、企业 / 组织入驻与整站纯净免费模式全部具备，无需后续再折腾升级和补功能。',
        '省维护：永久同步官网最新功能与存量 Bug 修复，且后续涨价不影响已购用户。目前仅售永久更新版这一档付费版本，一步到位综合成本最低、最省心。'
      ]
    }
  ]);
</script>

<style lang="scss" scoped>
  .q-a-list-box {
    margin-top: 36px;
    padding: 8px 26px;
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #e8eef6;
    box-shadow: 0 8px 28px rgba(15, 23, 42, 0.05);

    :deep(.el-collapse) {
      border: none;
    }

    :deep(.el-collapse-item) {
      border-bottom: 1px solid #eef3f9;

      &:last-child {
        border-bottom: none;
      }
    }

    :deep(.el-collapse-item__header) {
      height: auto;
      min-height: 68px;
      padding: 14px 0;
      line-height: 1.5;
      border-bottom: none;
      background: transparent;
      transition: color 0.2s ease;
    }

    :deep(.el-collapse-item__wrap) {
      border-bottom: none;
      background: transparent;
    }

    :deep(.el-collapse-item__content) {
      padding-bottom: 18px;
    }

    :deep(.el-collapse-item__arrow) {
      color: #94a3b8;
      margin-left: 12px;
      flex-shrink: 0;
    }

    :deep(.el-collapse-item.is-active .el-collapse-item__header) {
      .q-title {
        color: #0f9d6f;
      }

      .q-index {
        color: #ffffff;
        background: linear-gradient(135deg, #10b981, #0d9488);
        border-color: transparent;
      }
    }

    .q-title-row {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      padding-right: 8px;
    }

    .q-index {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 9px;
      font-size: 12px;
      font-weight: 800;
      color: #0f9d6f;
      background: #ecfbf4;
      border: 1px solid #d5f3e5;
      transition: all 0.2s ease;
    }

    .q-title {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: #1e293b;
      transition: color 0.2s ease;
    }

    .answer-box {
      padding: 0 0 0 44px;

      p {
        margin: 0 0 8px;
        font-size: 13px;
        line-height: 1.85;
        color: #64748b;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }

  @media screen and (max-width: 768px) {
    .q-a-list-box {
      margin-top: 24px;
      padding: 4px 16px;
      border-radius: 16px;

      :deep(.el-collapse-item__header) {
        min-height: 58px;
      }

      .q-title {
        font-size: 14px;
      }

      .answer-box {
        padding-left: 0;

        p {
          font-size: 12.5px;
          line-height: 1.75;
        }
      }
    }
  }
</style>
