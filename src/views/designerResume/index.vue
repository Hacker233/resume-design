<template>
  <div class="design-resume-box">
    <!-- 导航栏 -->
    <nav-bar
      ref="navBarRef"
      @reset="reset"
      @generate-report="generateReport"
      @download-m-d="downloadMD"
      @download-json="downloadJson"
      @preview-resume="handlePreviewResume"
      @open-edit-panel="mobileEditOpen = true"
    ></nav-bar>
    <!-- 底部区域 -->
    <div :key="resetKey" class="bottom-box" :class="{ 'mobile-panel-open': mobileEditOpen }">
      <div class="mobile-panel-mask" @click="mobileEditOpen = false"></div>
      <!-- 数据配置 -->
      <div v-loading="isLoading" class="left">
        <div class="mobile-panel-header">
          <span class="mobile-panel-title">编辑内容</span>
          <div class="mobile-panel-close" @click="mobileEditOpen = false">
            <el-icon :size="18"><Close /></el-icon>
          </div>
        </div>
        <data-config v-if="HJNewJsonStore.componentsTree.length"></data-config>
        <!-- 暂无数据 -->
        <div v-else class="no-data-box">
          <no-data-vue></no-data-vue>
        </div>
      </div>
      <!-- 简历预览 -->
      <div id="resume-container" class="right">
        <!-- 主题配置 -->
        <global-theme-setting-bar></global-theme-setting-bar>
        <div v-loading="isLoading" class="resume-container" :style="{ zoom: zoomScale }">
          <resume-render :is-loading="isLoading"></resume-render>
        </div>
      </div>
      <!-- 操作列 -->
      <div class="page-eidtor-box">
        <page-editor-list></page-editor-list>
      </div>
    </div>

    <!-- 导出pdf进度弹窗 -->
    <process-bar-dialog
      :dialog-visible="dialogVisible"
      :percentage-num="percentage"
      @cancle="cancleProgress"
    ></process-bar-dialog>
  </div>

  <!-- AI JSON转md -->
  <ai-json-to-md-drawer
    :drawer="aiToMdDrawer"
    @close-ai-optimize-drawer="closeAiDrawer"
  ></ai-json-to-md-drawer>

  <!-- 预览弹窗 -->
  <preview-resume-dialog
    :dialog-preview-resume-visible="dialogPreviewResumeVisible"
    @cancle="canclePreviewResume"
  ></preview-resume-dialog>
</template>

<script lang="ts" setup>
  import { normalizeApiResponse } from '@/utils/apiResponse';
import NavBar from './components/NavBar.vue';
  import DataConfig from '../createTemplate/designer/components/DataConfig.vue';
  import appStore from '@/store';
  import { storeToRefs } from 'pinia';
  import { getTemplateByIdAsync, getUsertemplateAsync } from '@/http/api/createTemplate';
  import { closeGlobalLoading, getUuid } from '@/utils/common';
  import { nextTick } from 'vue';
  import pageSchemas from '../createTemplate/designer/schema/pageSchema';
  import { useRoute } from 'vue-router';
  import ResumeRender from '../createTemplate/designer/components/ResumeRender.vue';
  import PageEditorList from './components/PageEditorList.vue';
  import { exportPdfNew, exportPNGNew } from '@/utils/pdf';
  import ProcessBarDialog from '@/components/ProcessBarDialog/ProcessBarDialog.vue';
  import { useHead } from '@vueuse/head';
  import GlobalThemeSettingBar from '../createTemplate/designer/components/GlobalThemeSettingBar.vue';
  import { title } from '@/config/seo';
  import NoDataVue from '@/components/NoData/NoData.vue';
  import AiJsonToMdDrawer from './components/AiJsonToMdDrawer.vue';
  import PreviewResumeDialog from './components/PreviewResumeDialog.vue';
  import FileSaver from 'file-saver';
  import { Close } from '@element-plus/icons-vue';
  import { isCompactViewport } from '@/utils/responsive';

  const isLoading = ref(true);
  // 移动端编辑面板开关
  const mobileEditOpen = ref(false);
  const { HJNewJsonStore, selectedPageName, fromAiGenerate } = storeToRefs(
    appStore.useCreateTemplateStore
  );
  const route = useRoute();

  // 响应式缩放比例
  const zoomScale = ref(1);
  const adjustZoomScale = () => {
    const rightBox = document.getElementById('resume-container') as HTMLElement;
    const fixedWidth = 820; // ResumeRender 的固定宽度
    if (rightBox) {
      // 获取容器宽度，减去左右 padding 的宽度
      const styles = window.getComputedStyle(rightBox);
      const paddingLeft = parseFloat(styles.paddingLeft || '0');
      const paddingRight = parseFloat(styles.paddingRight || '0');
      const isCompact = isCompactViewport();
      // 桌面端保持原有留白；移动端只保留少量安全边距
      const sideGap = isCompact ? 8 : 90;
      let availableWidth = rightBox.clientWidth - paddingLeft - paddingRight - sideGap; // 可用宽度
      if (isCompact) {
        availableWidth = Math.min(availableWidth, window.innerWidth - 16);
      }
      zoomScale.value = Math.max(0.2, Math.min(availableWidth / fixedWidth, 1)); // 计算缩放比例
    }
  };

  // 查询模版数据
  const getTemplateData = async () => {
    isLoading.value = true;
    try {
      const res = normalizeApiResponse(await getTemplateByIdAsync(String(route.params.id || '')));
      if (res.status === 200 && res.data?.template_json) {
        HJNewJsonStore.value = res.data.template_json;
        if (!HJNewJsonStore.value.props) HJNewJsonStore.value.props = {} as any;
        HJNewJsonStore.value.props.title =
          res.data.template_title ||
          res.data.template_json.config?.title ||
          HJNewJsonStore.value.props.title ||
          title;
        ElMessage.success('初始化成功');
        useHead({
          title: HJNewJsonStore.value.props.title || title
        });
        isLoading.value = false;
      } else {
        defaultTemplate();
      }
    } catch (error) {
      console.error('初始化模板失败:', error);
      defaultTemplate();
    }
  };

  // 重置
  const { resetKey } = storeToRefs(appStore.useCreateTemplateStore);
  const reset = async () => {
    await getTemplateData();
    resetKey.value++; // 增加key，强制重新渲染
  };

  // 查询用户数据
  const getUserTemplate = async () => {
    try {
      const res = normalizeApiResponse(await getUsertemplateAsync(String(route.params.id || '')));
      if (res.status === 200 && res.data?.template_json) {
        HJNewJsonStore.value = res.data.template_json;
        if (!HJNewJsonStore.value.props) HJNewJsonStore.value.props = {} as any;
        HJNewJsonStore.value.props.title =
          res.data.template_title ||
          res.data.template_json.config?.title ||
          HJNewJsonStore.value.props.title ||
          title;
        useHead({
          title: HJNewJsonStore.value.props.title || title
        });
        isLoading.value = false;
      } else {
        defaultTemplate();
      }
    } catch (error) {
      console.error('查询用户简历失败:', error);
      defaultTemplate();
    }
  };

  // 默认模版数据
  const defaultTemplate = () => {
    HJNewJsonStore.value = pageSchemas[selectedPageName.value];
    HJNewJsonStore.value.id = getUuid();
    isLoading.value = false;
  };

  const { token } = appStore.useTokenStore;
  if (token) {
    // 如果是从AI智能生成简历跳转过来，则不查询模版
    console.log('fromAiGenerate', fromAiGenerate.value);
    if (!fromAiGenerate.value) {
      // 查询用户简历
      getUserTemplate();
    } else {
      isLoading.value = false;
    }
  } else {
    getTemplateData();
  }

  // 初始化和窗口变化事件绑定
  onMounted(async () => {
    nextTick(() => adjustZoomScale());
    window.addEventListener('resize', adjustZoomScale);
    closeGlobalLoading(); // 闭全局等待层
  });

  // 数据加载后重新计算缩放比例
  watch(
    () => isLoading.value,
    (loading) => {
      if (!loading) {
        nextTick(() => adjustZoomScale());
      }
    },
    { immediate: true }
  );

  onBeforeUnmount(() => {
    fromAiGenerate.value = false;
    window.removeEventListener('resize', adjustZoomScale);
  });

  // 生成pdf方法
  const dialogVisible = ref<boolean>(false);
  const percentage = ref<number>(10);
  let timer: any = null;
  let currentExportUrl: string = '';
  const generateReport = async (type: string) => {
    dialogVisible.value = true;
    timer = setInterval(() => {
      percentage.value += 5;
      if (percentage.value > 95) {
        percentage.value = 98;
        clearInterval(timer);
      }
    }, 500);
    try {
      if (type === 'pdf') {
        currentExportUrl = '/huajian/pdf/getPdf';
        await exportPdfNew(route.params.id as string);
      } else {
        currentExportUrl = '/huajian/pdf/getPNG';
        await exportPNGNew(route.params.id as string);
      }
      clearInterval(timer);
      percentage.value = 100;
      // 查询用简币信息
      const { getUserIntegralTotal } = appStore.useUserInfoStore;
      getUserIntegralTotal();
    } catch (error) {
      clearInterval(timer);
      dialogVisible.value = false;
      percentage.value = 10;
      console.error('导出取消:', error);
    } finally {
      currentExportUrl = '';
    }
  };

  // 导出为Markdown
  const aiToMdDrawer = ref(false); // ai json to md drawer
  const downloadMD = () => {
    aiToMdDrawer.value = true;
  };

  // 导出为JSON
  const downloadJson = () => {
    try {
      console.log('开始导出JSON');
      console.log('HJNewJsonStore.value:', HJNewJsonStore.value);
      
      // 确保数据存在
      if (!HJNewJsonStore.value) {
        ElMessage.error('简历数据不存在');
        return;
      }
      
      // 确保config和title存在
      const title = HJNewJsonStore.value.config?.title || 'resume';
      console.log('导出文件名:', title + '.json');
      
      const JSONData = JSON.stringify(HJNewJsonStore.value, null, 4);
      const blob = new Blob([JSONData], { type: 'application/json' });
      FileSaver.saveAs(blob, title + '.json');
      
      console.log('JSON导出成功');
    } catch (error) {
      console.error('JSON导出失败:', error);
      ElMessage.error('JSON导出失败，请重试');
    }
  };

  // 关闭AI转md抽屉
  const closeAiDrawer = () => {
    aiToMdDrawer.value = false;
  };

  // 关闭进度弹窗
  let isCanceling = false;
  const cancleProgress = () => {
    // 防止重复执行
    if (isCanceling) return;
    isCanceling = true;
    
    // 取消当前正在进行的导出请求
    if (currentExportUrl) {
      // 导入http模块（使用已缓存的实例）
      import('@/http/request').then(({ default: http }) => {
        // 取消所有请求，确保能取消当前的导出请求
        http.cancelAllRequest();
      });
      ElMessage({ message: '导出操作已取消', type: 'info' });
    }
    // 清除定时器
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    // 先关闭弹窗，再重置状态，避免状态闪烁
    dialogVisible.value = false;
    // 使用nextTick确保DOM更新后再重置percentage，避免触发watch监听器
    nextTick(() => {
      percentage.value = 10;
      currentExportUrl = '';
      isCanceling = false;
    });
  };

  // 打开预览弹窗：先保存当前草稿，确保服务端渲染预览的是最新编辑内容
  const navBarRef = ref<any>(null);
  const previewOpening = ref(false);
  const dialogPreviewResumeVisible = ref<boolean>(false);
  const handlePreviewResume = async () => {
    if (previewOpening.value) return;
    previewOpening.value = true;
    try {
      const saveDataToLocal = navBarRef.value?.saveDataToLocal;
      if (typeof saveDataToLocal === 'function') {
        const saved = await saveDataToLocal('preview');
        if (!saved) return;
      }
      dialogPreviewResumeVisible.value = true;
    } finally {
      previewOpening.value = false;
    }
  };

  // 关闭预览弹窗
  const canclePreviewResume = () => {
    dialogPreviewResumeVisible.value = false;
  };
</script>

<style lang="scss" scoped>
  .design-resume-box {
    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    overflow-y: hidden;
    white-space: pre-line;

    .bottom-box {
      width: 100%;
      flex: 1;
      display: flex;
      box-sizing: border-box;
      overflow: hidden;
      overflow-x: auto;
      // background-image: linear-gradient(to right, rgb(203 213 225) 1px, transparent 1px),
      //   linear-gradient(to bottom, rgb(203 213 225) 1px, transparent 1px);
      // background-size: 10px 10px;
      // background-position: center center;
      background-image: linear-gradient(-20deg, #e9defa 0%, #fbfcdb 100%);

      .left {
        flex: 0 0 40%; // 固定宽度占比
        max-width: 40%; // 防止超出
        min-width: 450px; // 设置最小宽度（可以根据需求调整）
        background: #fff;
        .no-data-box {
          height: 100%;
          display: flex;
          align-items: center;
        }

        .no-data {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #fff;

          p {
            font-size: 16px;
            letter-spacing: 1px;
            color: #2cbd99;
          }

          :deep(img) {
            width: 40%;
            height: auto;
          }
        }
      }

      .right {
        flex: 1; // 动态占据剩余空间
        min-width: 500px; // 设置最小宽度
        overflow-x: hidden;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-bottom: 20px;
        position: relative;

        .resume-container {
          margin-top: 20px;
          width: 820px; // 固定宽度
          height: auto;
          z-index: 1;
        }
      }
      .page-eidtor-box {
        width: 60px;
        min-height: 300px;
        position: absolute;
        right: 15px;
        top: 130px;
      }
    }

    :deep(.full-screen) {
      display: none;
      .el-drawer__body {
        overflow: hidden;
      }
    }
  }

  .mobile-panel-header,
  .mobile-panel-mask {
    display: none;
  }

  @media screen and (max-width: 1024px) {
    .design-resume-box {
      height: 100dvh;

      .bottom-box {
        position: relative;
        overflow: hidden;

        .mobile-panel-mask {
          display: block;
          position: fixed;
          inset: 0;
          z-index: 30;
          background: rgba(0, 0, 0, 0.35);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.25s ease;
        }

        &.mobile-panel-open .mobile-panel-mask {
          opacity: 1;
          pointer-events: auto;
        }

        .left {
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          max-width: none;
          min-width: 0;
          height: 86dvh;
          max-height: 86dvh;
          z-index: 40;
          display: flex;
          flex-direction: column;
          padding-bottom: env(safe-area-inset-bottom, 0px);
          border-radius: 16px 16px 0 0;
          overflow: hidden;
          background: #fff;
          box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.18);
          transform: translateY(105%);
          transition: transform 0.25s ease;

          .mobile-panel-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-shrink: 0;
            height: 48px;
            padding: 0 16px;
            border-bottom: 1px solid #f0f0f0;
            background: #fff;

            .mobile-panel-title {
              font-size: 16px;
              font-weight: 600;
              color: #303133;
            }

            .mobile-panel-close {
              display: flex;
              align-items: center;
              justify-content: center;
              width: 34px;
              height: 34px;
              border-radius: 50%;
              color: #606266;
              background: #f5f7fa;
              cursor: pointer;
            }
          }

          :deep(.data-config-box) {
            flex: 1;
            min-height: 0;
          }
        }

        &.mobile-panel-open .left {
          transform: translateY(0);
        }

        .right {
          flex: 1 1 100%;
          width: 100%;
          min-width: 0;
          padding-bottom: calc(78px + env(safe-area-inset-bottom, 0px));
          box-sizing: border-box;

          :deep(.global-theme-setting-bar-box) {
            display: none;
          }

          .resume-container {
            margin-top: 10px;
          }
        }

        .page-eidtor-box {
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          top: auto;
          z-index: 25;
          width: 100%;
          min-height: 0;
          padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px));
          box-sizing: border-box;
          background: rgba(255, 255, 255, 0.96);
          border-top: 1px solid #eef0f2;
          box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);
          backdrop-filter: blur(8px);

          :deep(.page-editor-icon-list) {
            width: 100%;

            ul {
              flex-direction: row;
              align-items: center;
              gap: 8px;
              overflow-x: auto;
              scrollbar-width: none;

              &::-webkit-scrollbar {
                display: none;
              }

              li {
                flex-shrink: 0;
                width: 40px;
                height: 40px;
                margin-bottom: 0;
              }
            }
          }
        }
      }
    }
  }
</style>
