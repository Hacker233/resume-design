<template>
  <div class="template-card-list-box">
    <div v-for="(item, index) in templateList" :key="index" class="card-box-item">
      <template-card :card-data="item" @to-preview="toPreview"> </template-card>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import TemplateCard from './TemplateCard.vue';

  defineProps<{
    templateList: any;
  }>();

  const router = useRouter();
  const toPreview = (item: any) => {
    const newpage = router.resolve({
      path: '/panShareDetail',
      query: {
        id: item._id
      }
    });
    window.open(newpage.href, '_blank');
  };
</script>
<style lang="scss" scoped>
  .template-card-list-box {
    display: flex;
    flex-wrap: wrap;
    padding: 30px 0 0 0;
    .card-box-item {
      &:not(:nth-child(4n)) {
        margin-right: 33px;
      }
    }

    @media screen and (max-width: 1300px) {
      justify-content: center;
      gap: 20px 24px;

      .card-box-item {
        margin-right: 0 !important;
      }
    }

    @media screen and (max-width: 1024px) {
      .card-box-item {
        flex: 0 0 calc(33.333% - 16px);
        min-width: 0;
      }
    }

    @media screen and (max-width: 768px) {
      padding-top: 16px;
      gap: 12px 10px;

      .card-box-item {
        flex: 0 0 calc(50% - 5px);
      }
    }
  }
</style>
