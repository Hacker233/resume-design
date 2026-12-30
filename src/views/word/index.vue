<template>
  <div class="word-page">
    <ResourceTemplateGallery
      kind="word"
      eyebrow="WORD RESUME TEMPLATES"
      title="精选 Word 简历模板"
      subtitle="覆盖应届生、互联网、金融、职能等多种求职场景，支持按分类、标签与关键词快速筛选，在线预览后即可下载使用。"
      search-placeholder="搜索 Word 模板名称、适用岗位或标签"
    />
    <FooterCom />
  </div>
</template>

<script setup lang="ts">
  import ResourceTemplateGallery from '@/components/ResourceTemplateGallery/ResourceTemplateGallery.vue';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
</script>

<style scoped>
  .word-page {
    width: 100%;
  }
</style>
