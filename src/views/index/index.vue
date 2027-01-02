<template>
  <div ref="indexRef" class="home-page">
    <nav-bar :bg-color="navColor" font-color="green" icon-color="green" />

    <main class="home-main">
      <div ref="introduceRef">
        <project-introduce
          @free-make="freeMake"
          @see-more="seeMore"
          @webcode="webcode"
        />
      </div>

      <home-process />

      <more-function v-if="!websiteConfig.all_free" />
      <template-select ref="templeTef" />
      <select-template-by-use />
      <resume-service v-if="!websiteConfig.all_free" />
      <resume-function-introduce />
      <website-open-source />
      <web-data />
      <home-faq />
      <home-cta />
    </main>

    <el-backtop :right="50" :bottom="80" />
  </div>

  <footer-com />

  <notice-dialog
    :dialog-notice-visible="dialogNoticeVisible"
    @cancle="noticeCancle"
  />

  <attendance-dialog
    :dialog-attendance-visible="dialogAttendanceVisible"
    @close="closeAttendanceDialog"
  />

  <customer-service />
</template>

<script setup lang="ts">
  import NavBar from '@/components/NavBar/NavBar.vue';
  import FooterCom from '@/components/FooterCom/FooterCom.vue';
  import NoticeDialog from '@/components/NoticeDialog/NoticeDialog.vue';
  import SelectTemplateByUse from './components/SelectTemplateByUse.vue';
  import ResumeFunctionIntroduce from './components/ResumeFunctionIntroduce.vue';
  import WebsiteOpenSource from './components/WebsiteOpenSource.vue';
  import ResumeService from './components/ResumeService.vue';
  import MoreFunction from './components/MoreFunction.vue';
  import HomeProcess from './components/HomeProcess.vue';
  import HomeFaq from './components/HomeFaq.vue';
  import HomeCta from './components/HomeCta.vue';
  import { homeFaqs } from './components/homeFaqData';
  import ProjectIntroduce from './components/IndexProduct.vue';
  import TemplateSelect from './components/TemplateSelect.vue';
  import WebData from './components/WebData.vue';
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import appStore from '@/store';
  import { title } from '@/config/seo';
  import { DEFAULT_OG_IMAGE, SITE_URL, buildGraphJsonLd, useSeoHead } from '@/utils/seo';

  const { websiteConfig } = storeToRefs(appStore.useWebsiteConfigStore);

  useSeoHead(() => ({
    title: websiteConfig.value.website_title || title,
    description:
      '猫步简历是一款开源、免费、专业的 AI 简历制作工具，提供 AI 简历生成、AI 简历诊断、智能润色、精选简历模板与 PDF / Markdown / 图片多格式导出。',
    keywords: 'AI简历,简历制作,免费简历模板,简历诊断,简历优化,在线简历,猫步简历',
    path: '/',
    image: DEFAULT_OG_IMAGE,
    jsonLd: buildGraphJsonLd([
      {
        '@type': 'WebSite',
        name: '猫步简历',
        url: `${SITE_URL}/`,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/resume?keyword={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'SoftwareApplication',
        name: '猫步简历',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: `${SITE_URL}/`,
        description: '开源、免费、专业的 AI 简历生成与制作工具',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'CNY'
        }
      },
      {
        '@type': 'FAQPage',
        mainEntity: homeFaqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer
          }
        }))
      }
    ])
  }));

  const router = useRouter();

  const dialogNoticeVisible = ref<boolean>(false);
  const noticeCancle = () => {
    dialogNoticeVisible.value = false;
  };

  const navColor = ref<string>('');
  let scrollTicking = false;

  const updateNavStyle = () => {
    navColor.value = window.scrollY > 8 ? 'rgba(255, 255, 255, 0.92)' : '';
  };

  const handleScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateNavStyle();
      scrollTicking = false;
    });
  };

  onMounted(() => {
    updateNavStyle();
    window.addEventListener('scroll', handleScroll, { passive: true });
  });

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleScroll);
  });

  const freeMake = () => {
    router.push('/resume');
  };

  const templeTef = ref<any>(null);
  const seeMore = () => {
    templeTef.value?.scrollIntoView();
  };

  const webcode = () => {
    router.push('/webcode');
  };

  const dialogAttendanceVisible = ref<boolean>(false);
  const { token } = appStore.useTokenStore;

  const lastPopupDate = localStorage.getItem('lastPopupDate');
  const currentDate = new Date().toLocaleDateString();
  if (lastPopupDate !== currentDate && token) {
    dialogAttendanceVisible.value = true;
    localStorage.setItem('lastPopupDate', currentDate);
  }

  const closeAttendanceDialog = () => {
    dialogAttendanceVisible.value = false;
  };
</script>

<style lang="scss" scoped>
  .home-page {
    position: relative;
    z-index: 0;
    width: 100%;
    background: #fff;
    overflow-x: hidden;
  }

  .home-main {
    display: block;
    width: 100%;
  }
</style>
