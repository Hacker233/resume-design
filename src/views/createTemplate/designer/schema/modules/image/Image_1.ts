import customCss from '../../customCss';

export default {
  id: 'Image_1', // 组件唯一性id
  componentName: 'Image_1', // 组件名
  commentType: '', // 组件类型
  icon: '', // 组件icon
  title: '图片/证书', // 组件中文名称
  description: '插入证书、证明或作品图片，可调整图片尺寸与样式', // 组件描述信息
  screenShot: {
    width: '100%',
    url: '',
    name: 'Image_1.png'
  }, // 组件快照
  keywords: '图片 照片 证书 证明 附件 图片尺寸', // 组件关键词，用于搜索
  category: 'image', // 组件分类
  props: {}, // 组件属性
  css: {
    themeColor: '#254665',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    padding: {
      top: 12,
      right: 24,
      bottom: 12,
      left: 24
    }
  }, // 组件样式
  customCss: customCss['Image_1'],
  dataSource: {}, // 组件单独数据
  customProps: {} // 自定义属性字段
};
