<template>
  <div class="ppt-page">
    <ResourceTemplateGallery
      kind="ppt"
      eyebrow="PPT PRESENTATION TEMPLATES"
      title="精选 PPT 模板"
      subtitle="覆盖商务汇报、述职答辩、科技发布与极简风格演示场景，支持按分类、标签与关键词检索，快速找到适合的演示模板。"
      search-placeholder="搜索 PPT 模板名称、适用场景或标签"
    />
    <FooterCom />
  </div>
</template>

<script setup lang="ts">
  import ResourceTemplateGallery from '@/components/ResourceTemplateGallery/ResourceTemplateGallery.vue';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
</script>

<style scoped>
  .ppt-page {
    width: 100%;
  }
</style>
