<template>
  <div class="title">
    <h1>{{ title }}</h1>
    <p>{{ subtitle }}</p>
  </div>
</template>
<script lang="ts" setup>
  defineProps<{
    title: string;
    subtitle: string;
    titleColor: string;
    subtitleColor: string;
  }>();
</script>
<style lang="scss" scoped>
  .title {
    margin-top: 100px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    h1 {
      position: relative;
      letter-spacing: 3px;
      margin-bottom: 25px;
      color: v-bind('titleColor');
      &::before {
        content: '';
        width: 200px;
        height: 1px;
        background-color: #bdc7d0;
        position: absolute;
        left: -250px;
        top: 50%;
      }
      &::after {
        content: '';
        width: 200px;
        height: 1px;
        background-color: #bdc7d0;
        position: absolute;
        right: -250px;
        top: 50%;
      }
    }
    p {
      font-size: 14px;
      color: v-bind('subtitleColor');
    }
  }

  @media screen and (max-width: 768px) {
    .title {
      margin-top: 40px;
      padding: 0 12px;
      box-sizing: border-box;
      text-align: center;
      overflow: hidden;

      h1 {
        font-size: 22px;
        line-height: 1.4;
        letter-spacing: 1px;
        margin-bottom: 12px;

        &::before,
        &::after {
          display: none;
        }
      }

      p {
        font-size: 13px;
        line-height: 1.6;
      }
    }
  }
</style>
