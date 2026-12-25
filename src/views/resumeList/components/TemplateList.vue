<template>
  <div class="template-card-list-box">
    <div v-for="(item, index) in templateList" :key="index" class="card-box-item">
      <template-card-new :card-data="item" @to-design="toDesign"> </template-card-new>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import appStore from '@/store';
  import { ITempList } from '@/template/type';
  import TemplateCardNew from '@/components/TemplateCardNew/TemplateCardNew.vue';
  import { storeToRefs } from 'pinia';
  import templates from '@/static/templates';

  defineProps<{
    templateList: Array<ITempList>;
  }>();

  const router = useRouter();
  const { selectedModuleId } = storeToRefs(appStore.useCreateTemplateStore);

  const toDesign = (item: any) => {
    console.log('import.meta.env.', import.meta.env);

    selectedModuleId.value = ''; // 重置选中模块
    const pageName = templates.find((template: any) => template.id === item._id).page;
    console.log('pageName', pageName);

    if (import.meta.env.MODE === 'development') {
      router.push({
        path: `/resumedetail/${item._id}`
      });
    } else {
      if (pageName) {
        const mode = ref(import.meta.env.VITE_BUILD_MODE || 'spa');
        if (mode.value === 'spa') {
          router.push({
            path: `/resumedetail/${item._id}`
          });
        } else {
          window.open(`/template/${pageName}`, '_blank');
        }
      } else {
        router.push({
          path: `/resumedetail/${item._id}`
        });
      }
    }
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
      gap: 10px;
      .card-box-item {
        flex: 0 0 calc(50% - 5px);
      }
    }
  }
</style>
