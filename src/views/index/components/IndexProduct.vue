<template>
  <div class="index-product-box">
    <div class="content">
      <div class="left">
        <!--内容区域-->
        <div class="content-box">
          <!-- 动态标题 -->
          <h1 class="dynamic-title">一款开源、免费、专业的AI简历生成制作神器</h1>
          <h2
            >提供智能简历生成、专业简历评估、智能润色修改等功能，交付源码级JSON格式；支持导出超高清PDF、Markdown和图片等多种格式，满足不同场景需求。</h2
          >

          <!-- DeepSeek 提示 -->
          <!-- <div class="deepseek-tip">已接入 DeepSeek，精准、专业的AI简历优化</div> -->

          <!-- 查看更多按钮 -->
          <div class="see-more-box">
            <hj-button-1 text="免费制作专业简历" @click="freeMakeResume"></hj-button-1>
            <hj-button-1 text="免费 AI 诊断简历" @click="goToAiDiagnostic"></hj-button-1>
            <!-- <hj-button-1 text="AI智能生成简历" @click="generateAiResume"></hj-button-1> -->
            <!-- <hj-button-1 v-config:open_jobzx text="AI面试助手" @click="toJobzx"></hj-button-1> -->
            <!-- <hj-button-1 text="私有部署" @click="resumeContact"></hj-button-1> -->
          </div>
          <div class="hero-seo-links">
            <a href="/resume-examples/">76 个岗位简历范文</a>
            <a href="/resume-templates/">按行业选择简历模板</a>
            <a href="/aiDiagnosticCV">AI 简历诊断</a>
          </div>
          <!-- 核心功能介绍 -->
          <div class="card-box">
            <div class="card">
              <img
                src="@/assets/images/home/ai-optimize.svg"
                width="120"
                alt="AI诊断"
                title="AI诊断"
              />
              <h3>AI诊断</h3>
            </div>
            <div class="card">
              <img src="@/assets/images/home/ai-edit.svg" width="120" alt="AI润色" title="AI润色" />
              <h3>AI润色</h3>
            </div>
            <div class="card">
              <img
                src="@/assets/images/home/ai-translate.svg"
                width="120"
                alt="AI翻译"
                title="AI翻译"
              />
              <h3>AI翻译</h3>
            </div>
            <div class="card">
              <img
                src="@/assets/images/home/ai-create.svg"
                width="120"
                alt="AI创作"
                title="AI创作"
              />
              <h3>AI生成</h3>
            </div>
          </div>
        </div>
      </div>
      <div class="right">
        <!-- 简历背景图 -->
        <img src="@/assets/images/home/cover.svg" alt="简历图片" title="简历图片" />
      </div>
    </div>
    <!-- 下滑提示按钮 -->
    <div class="scroll-more-box" @click.prevent="seeMore">
      <svg-icon
        icon-name="icon-z044"
        size="25px"
        color="rgb(50,205,50, 0.7)"
        class-name="more-icon"
      ></svg-icon>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { closeGlobalLoading } from '@/utils/common';
  import HjButton1 from '@/components/HjButton/HjButton1/index.vue';
  import appStore from '@/store';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { onUnmounted } from 'vue';
  // import { useToJobzxAi } from '@/hooks/useToJobzxAi';

  const emit = defineEmits(['freeMake', 'seeMore']);

  const { websiteConfig } = storeToRefs(appStore.useWebsiteConfigStore);

  const freeMakeResume = () => {
    emit('freeMake');
  };

  // 跳转AI生成简历
  const router = useRouter();
  // const generateAiResume = () => {
  //   router.push({
  //     path: '/generateAiResume'
  //   });
  // };

  // 跳转AI简历评估
  const goToAiDiagnostic = () => {
    router.push({
      path: '/aiDiagnosticCV'
    });
  };

  // 跳转至简历服务页面
  // const resumeContact = () => {
  //   router.push({
  //     path: '/webCode'
  //   });
  // };

  // 前往使用
  // const toJobzx = () => {
  //   useToJobzxAi();
  // };

  const seeMore = () => {
    emit('seeMore');
  };

  onUnmounted(() => {
    closeGlobalLoading();
  });
</script>
<style lang="scss" scoped>
  .index-product-box {
    width: 100%;
    height: 100vh;
    background: #f5f5f5;
    background-image: url('@/assets/images/home/home-bg.png');
    background-size: cover;
    display: flex;
    justify-content: center;
    padding-top: 65px;
    overflow: hidden;
    max-height: 1500px;
    position: relative;
    .content {
      height: 100%;
      width: 100vw;
      display: flex;
      position: relative;
      min-height: 850px;
      .left {
        width: 50%;
        padding: 0 0 0 4vw;
        .content-box {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          box-sizing: border-box;

          .dynamic-title {
            font-size: min(4vh, 52px);
            letter-spacing: 2px;
            line-height: 1.5;
            background: linear-gradient(45deg, rgb(176, 165, 203), rgb(33, 4, 86));
            background-clip: text;
            color: transparent;
            margin-bottom: 15px;
            text-align: justify;
          }

          h2 {
            font-size: min(1.7vh, 20px);
            letter-spacing: 2px;
            line-height: 2;
            background: linear-gradient(45deg, #827999, #7f6dbb);
            background-clip: text;
            color: transparent;
            opacity: 0.9;
            text-align: justify;
          }

          .see-more-box {
            display: flex;
            flex-wrap: wrap;
            z-index: 1;
            margin: 30px 0 80px 0;

            :deep(.custom-btn) {
              height: 50px;
              margin-bottom: 15px;
              margin-right: 25px;
              width: auto;
              min-width: 130px;
              padding: 10px 15px;
              span {
                font-size: 18px;
                letter-spacing: 4px;
              }
            }
            .btn-9:after {
              background-image: linear-gradient(300deg, #1fd1f9 0%, #7f6dbb 50%);
            }
          }

          .hero-seo-links {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            margin: -50px 0 30px;
            color: #6b7280;

            a {
              display: inline-flex;
              align-items: center;
              padding: 4px 11px;
              border-radius: 999px;
              border: 1px solid rgba(16, 185, 129, 0.18);
              background: rgba(16, 185, 129, 0.08);
              color: #047857;
              font-size: 13px;
              font-weight: 600;
              line-height: 1.5;
              text-decoration: none;
              white-space: nowrap;
              transition:
                background 0.2s ease,
                border-color 0.2s ease,
                transform 0.2s ease;

              &:hover {
                background: #ecfdf5;
                border-color: #6ee7b7;
                color: #047857;
                text-decoration: none;
                transform: translateY(-1px);
              }
            }
          }

          .card-box {
            display: flex;
            gap: 20px;
            justify-content: flex-start;
            width: 100%;
            flex-shrink: 1;

            .card {
              width: calc(25% - 15px);
              min-width: 120px;
              max-width: 220px;
              flex-shrink: 1;
              height: 180px;
              background-color: #fff;
              border-radius: 20px;
              box-shadow: #a7a7b01a 0 7px 20px;
              display: flex;
              align-items: center;
              padding-top: 15px;
              flex-direction: column;
              user-select: none;
              flex-shrink: 1;

              h3 {
                font-size: 18px;
                letter-spacing: 1px;
                background: linear-gradient(45deg, #827999, #7f6dbb);
                background-clip: text;
                color: transparent;
              }
            }
          }
        }
      }
      .right {
        width: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        img {
          width: 88%;
        }
      }
    }
    .scroll-more-box {
      position: absolute;
      left: 50%;
      bottom: 5px;
      z-index: 1;
      transition: all 0.3s;

      &:hover {
        opacity: 0.7;
      }

      .more-icon {
        cursor: pointer;
        animation: myfirst 2s infinite;
      }
    }

    @keyframes myfirst {
      0% {
        transform: translate(0px, 0px);
      }
      50% {
        transform: translate(0px, -10px);
      }
      100% {
        transform: translate(0px, 0px);
      }
    }

    @media screen and (max-width: 1024px) {
      height: auto;
      min-height: auto;
      max-height: none;
      overflow: visible;
      padding-top: 65px;
      .content {
        min-height: auto;
        .left {
          padding-left: 24px;
          .content-box {
            .dynamic-title {
              font-size: 34px;
              line-height: 1.35;
            }
            h2 {
              font-size: 15px;
              line-height: 1.8;
            }
            .see-more-box {
              margin: 20px 0 30px;
              :deep(.custom-btn) {
                span {
                  font-size: 16px;
                  letter-spacing: 2px;
                }
              }
            }
            .hero-seo-links {
              margin: -18px 0 16px;
              gap: 6px;
              font-size: 12px;

              a {
                padding: 3px 9px;
                font-size: 12px;
              }
            }
            .card-box {
              gap: 12px;
              .card {
                min-width: 0;
                height: 140px;
                padding-top: 10px;
                border-radius: 14px;
                img {
                  width: 72px;
                }
                h3 {
                  font-size: 14px;
                }
              }
            }
          }
        }
        .right {
          img {
            width: 96%;
          }
        }
      }
    }

    @media screen and (max-width: 768px) {
      padding-top: 56px;
      background-position: center top;
      .content {
        flex-direction: column;
        .left {
          width: 100%;
          padding: 0 16px;
          box-sizing: border-box;
          .content-box {
            height: auto;
            padding: 24px 0 8px;
            .dynamic-title {
              font-size: 26px;
              letter-spacing: 0.5px;
              margin-bottom: 12px;
              text-align: left;
            }
            h2 {
              font-size: 13px;
              letter-spacing: 0.5px;
              line-height: 1.8;
              text-align: left;
            }
            .see-more-box {
              width: 100%;
              margin: 18px 0 20px;
              gap: 10px;
              :deep(.custom-btn) {
                width: 100%;
                min-width: 0;
                height: 44px;
                margin: 0;
                padding: 8px 12px;
                span {
                  font-size: 15px;
                  letter-spacing: 2px;
                }
              }
            }
            .hero-seo-links {
              margin: 0 0 12px;
              gap: 6px;
              font-size: 12px;

              a {
                padding: 3px 9px;
                font-size: 12px;
              }
            }
            .card-box {
              display: grid;
              grid-template-columns: repeat(4, minmax(0, 1fr));
              gap: 8px;
              .card {
                width: 100%;
                height: 104px;
                padding-top: 8px;
                border-radius: 12px;
                img {
                  width: 48px;
                }
                h3 {
                  font-size: 12px;
                  letter-spacing: 0;
                }
              }
            }
          }
        }
        .right {
          width: 100%;
          padding: 4px 16px 28px;
          box-sizing: border-box;
          img {
            width: 100%;
            max-width: 460px;
          }
        }
      }
      .scroll-more-box {
        display: none;
      }
    }
  }
</style>
