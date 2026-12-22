import { getLegoPNGAsync, getLegoResumePdfAsync } from '@/http/api/lego';
import { createRequestId } from '@/utils/pdf';
import appStore from '@/store';

// 生成pdf方法
export const exportLegoPdf = async (id?: string) => {
  const { HJSchemaJsonStore } = appStore.useLegoJsonStore;
  const fileName = HJSchemaJsonStore.config.title;
  const params = {
    scene: 'lego',
    resumeId: id,
    requestId: createRequestId(),
    printBackground: true,
    timezone: '',
    margin: '',
    filename: '',
    width: HJSchemaJsonStore.css.width + 'px',
    height: HJSchemaJsonStore.css.height + 'px'
  };
  const pdfData = await getLegoResumePdfAsync(params);
  const blob = new Blob([pdfData], { type: 'application/pdf' });
  const downloadElement = document.createElement('a');
  const href = window.URL.createObjectURL(blob); //创建下载的链接
  downloadElement.href = href;
  downloadElement.download = `${fileName}.pdf`; //下载后的文件名，根据需求定义
  document.body.appendChild(downloadElement);
  downloadElement.click(); //点击下载
  document.body.removeChild(downloadElement); //下载完成移除元素
  window.URL.revokeObjectURL(href); //释放掉blob对象
};

// 生成PNG方法
export const exportLegoPNG = async (id?: string) => {
  const { HJSchemaJsonStore } = appStore.useLegoJsonStore;
  const fileName = HJSchemaJsonStore.config.title;
  const params = {
    scene: 'lego',
    resumeId: id,
    requestId: createRequestId(),
    selector: '#lego-preview-designer',
    filename: ''
  };
  const pdfData = await getLegoPNGAsync(params);
  const blob = new Blob([pdfData], { type: 'image/png' });
  const downloadElement = document.createElement('a');
  const href = window.URL.createObjectURL(blob); //创建下载的链接
  downloadElement.href = href;
  downloadElement.download = `${fileName}.png`; //下载后的文件名，根据需求定义
  document.body.appendChild(downloadElement);
  downloadElement.click(); //点击下载
  document.body.removeChild(downloadElement); //下载完成移除元素
  window.URL.revokeObjectURL(href); //释放掉blob对象
};

export const getLegoPdfUrl = (id?: string) => {
  return `${location.origin}/legoPrintPdfPreview?id=${id}`;
};
