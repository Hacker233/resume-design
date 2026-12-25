<template>
  <div class="resume-function-introduce-box">
    <introduce-title-vue
      title="简历制作功能介绍"
      subtitle="专注简历制作，提升求职效率"
      title-color="#000"
      subtitle-color="#7f8b96"
    ></introduce-title-vue>
    <div class="function-card-box">
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/cloud.svg"
          alt="云端存储"
          title="数据存储至云端，实时同步，永不丢失"
          loading="lazy"
        />
        <h5>云端存储</h5>
        <p>数据存储至云端，实时同步，永不丢失</p>
      </div>
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/module.svg"
          alt="模块定制"
          title="所有简历模块皆可自由调整、隐藏或显示"
          loading="lazy"
        />
        <h5>模块定制</h5>
        <p>所有简历模块皆可自由调整、隐藏或显示</p>
      </div>
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/theme.svg"
          alt="皮肤色彩定制"
          title="海量皮肤随心定制，做出独一无二的简历"
          loading="lazy"
        />
        <h5>皮肤色彩定制</h5>
        <p>海量皮肤随心定制，做出独一无二的简历</p>
      </div>
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/ainew.svg"
          alt="AI帮写"
          title="AI智能帮写简历，快速完成简历"
          loading="lazy"
        />
        <h5>AI帮写</h5>
        <p>AI智能帮写简历，快速完成简历</p>
      </div>
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/aiedit.svg"
          alt="AI润色"
          title="AI帮改简历、提高专业性"
          loading="lazy"
        />
        <h5>AI润色</h5>
        <p>AI帮改简历、提高专业性</p>
      </div>
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/aifanyi.svg"
          alt="AI翻译"
          title="AI多语言翻译简历、快速生成"
          loading="lazy"
        />
        <h5>AI翻译</h5>
        <p>AI多语言翻译简历、快速生成</p>
      </div>
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/download.svg"
          alt="多端下载"
          title="多端一键下载简历，打印、投递更方便"
          loading="lazy"
        />
        <h5>多端下载</h5>
        <p>多端一键下载简历，打印、投递更方便</p>
      </div>
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/data.svg"
          alt="专注数据"
          title="专注于简历数据填写，排除其他干扰"
          loading="lazy"
        />
        <h5>专注数据</h5>
        <p>专注于简历数据填写，排除其他干扰</p>
      </div>
      <div class="card">
        <img
          src="../../../assets/images/resumeFunctionIntro/json.svg"
          alt="导出JSON"
          title="源码级别JSON数据导出，本地编辑"
          loading="lazy"
        />
        <h5>导出JSON</h5>
        <p>源码级别JSON数据导出，本地编辑</p>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import IntroduceTitleVue from './IntroduceTitle.vue';
</script>
<style lang="scss" scoped>
  .resume-function-introduce-box {
    background-image: linear-gradient(120deg, #fdfbfb 0%, #ebedee 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-bottom: 10vh;

    .function-card-box {
      display: grid;
      grid-template-columns: repeat(3, 295px);
      column-gap: 105px;
      row-gap: 50px;
      width: 1200px;
      padding: 0 52.5px;
      box-sizing: border-box;

      .card {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 295px;
        box-shadow: rgba(100, 100, 111, 0.1) 0px 7px 29px 0px;
        border-radius: 10px;
        padding: 10px 15px 40px 15px;
        box-sizing: border-box;
        transition: all 0.3s;

        &:hover {
          box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
        }

        img {
          max-width: 60%;
          height: auto;
        }

        h5 {
          font-size: 20px;
          color: #383737;
          margin: 10px;
          padding: 0;
          letter-spacing: 2px;
        }

        p {
          font-size: 14px;
          color: #7f8b96;
          text-align: justify;
        }
      }

      @media screen and (max-width: 1024px) {
        width: 100%;
        max-width: 1200px;
        padding: 0 20px;
        box-sizing: border-box;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;

        .card {
          width: 100%;
          min-width: 0;
          padding: 16px 12px 24px;
        }
      }

      @media screen and (max-width: 768px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        padding: 0 12px;

        .card {
          width: 100%;
          min-width: 0;
          padding: 14px 8px 16px;

          img {
            max-width: 52%;
          }

          h5 {
            font-size: 15px;
            letter-spacing: 0.5px;
            margin: 8px 0 4px;
          }

          p {
            font-size: 12px;
            line-height: 1.5;
            text-align: center;
            margin: 0;
          }

          &:last-child {
            grid-column: 1 / -1;
            width: calc(50% - 5px);
            justify-self: center;
          }
        }
      }
    }

    @media screen and (max-width: 768px) {
      padding-bottom: 36px;
    }
  }
</style>
