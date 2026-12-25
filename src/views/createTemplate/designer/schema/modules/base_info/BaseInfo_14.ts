import customCss from '../../customCss';

export default {
  id: 'BaseInfo_14',
  componentName: 'BaseInfo_14',
  commentType: '',
  icon: '',
  title: '基本资料',
  description: '松岚名片头：深色名片式个人信息头部',
  screenShot: {
    width: '100%',
    url: '',
    name: 'BaseInfo_14.png'
  },
  keywords: '基础信息,名片头,横向信息',
  category: 'base_info',
  props: {},
  css: {
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    background: '#12382f',
    fontFamily: '微软雅黑',
    color: '#f8f2e7',
    opacity: 1,
    themeColor: '#c26b4a',
    position: 'relative',
    borderRadius: {
      topLeft: 14,
      topRight: 14,
      bottomLeft: 14,
      bottomRight: 14
    },
    padding: {
      top: 26,
      right: 30,
      bottom: 26,
      left: 30
    },
    margin: {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0
    }
  },
  customCss: customCss['BaseInfo_14'],
  dataSource: {},
  customProps: {}
};
