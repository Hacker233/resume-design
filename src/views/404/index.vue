<template>
  <div class="not-found">
    <div class="container">
      <h1>404</h1>
      <p>我的天啦~ 你来到了未知领域，页面可能已被移动或删除。</p>
      <div class="not-found-links">
        <router-link to="/" class="home-button">返回首页</router-link>
        <a href="/resume-examples/" class="secondary-button">岗位简历范文</a>
        <a href="/resume-templates/" class="secondary-button">简历模板专题</a>
        <a href="/aiDiagnosticCV" class="secondary-button">AI 简历诊断</a>
        <a href="/resume/" class="secondary-button">在线制作简历</a>
      </div>
    </div>
    <div class="background-circles">
      <div class="circle circle1"></div>
      <div class="circle circle2"></div>
      <div class="circle circle3"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useHead } from '@vueuse/head';

  useHead({
    title: '页面未找到（404） - 猫步简历',
    meta: [
      { name: 'description', content: '抱歉，你访问的页面不存在或已被移动。' },
      { name: 'robots', content: 'noindex,follow' }
    ]
  });
</script>

<style scoped>
  .not-found {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    padding: 40px 16px;
    box-sizing: border-box;
    background-color: #f5f5f5;
    font-family: Arial, sans-serif;
    position: relative;
    overflow: hidden;
  }

  .container {
    text-align: center;
    z-index: 1;
    max-width: 760px;
  }

  .container h1 {
    font-size: 10rem;
    color: #333;
    margin-bottom: 20px;
    line-height: 1;
  }

  .container p {
    font-size: 1.5rem;
    color: #666;
    margin-bottom: 32px;
  }

  .not-found-links {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
  }

  .home-button,
  .secondary-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 12px 24px;
    font-size: 1rem;
    border-radius: 8px;
    text-decoration: none;
    transition: all 0.2s ease;
  }

  .home-button {
    color: #fff;
    background-color: #00c091;
  }

  .home-button:hover {
    background-color: #00a87e;
  }

  .secondary-button {
    color: #047857;
    background: #ffffff;
    border: 1px solid #d1fae5;
  }

  .secondary-button:hover {
    background: #ecfdf5;
  }

  .background-circles {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    pointer-events: none;
  }

  .circle {
    position: absolute;
    border-radius: 50%;
    background-color: rgba(0, 123, 255, 0.1);
    animation: float 10s infinite ease-in-out;
  }

  .circle1 {
    width: 100px;
    height: 100px;
    top: 20%;
    left: 10%;
    animation-delay: 0s;
  }

  .circle2 {
    width: 150px;
    height: 150px;
    top: 60%;
    left: 30%;
    animation-delay: 2s;
  }

  .circle3 {
    width: 200px;
    height: 200px;
    top: 40%;
    left: 70%;
    animation-delay: 4s;
  }

  @media screen and (max-width: 768px) {
    .container {
      padding: 0 8px;
    }

    .container h1 {
      font-size: 6rem;
      margin-bottom: 12px;
    }

    .container p {
      font-size: 1.05rem;
      margin-bottom: 24px;
    }

    .not-found-links {
      gap: 8px;
    }

    .home-button,
    .secondary-button {
      padding: 10px 16px;
      font-size: 0.9rem;
    }
  }

  @keyframes float {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-20px);
    }
  }
</style>
