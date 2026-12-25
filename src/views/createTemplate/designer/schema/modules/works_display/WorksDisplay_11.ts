import customCss from '../../customCss';

export default {
  "id": "WorksDisplay_11",
  "componentName": "WorksDisplay_11",
  "commentType": "",
  "icon": "",
  "title": "作品展示",
  "description": "松岚暖白风格 · 双列作品卡片",
  "screenShot": {
    "width": "100%",
    "url": "",
    "name": "WorksDisplay_11.png"
  },
  "keywords": "作品展示",
  "category": "works_display",
  "props": {
    "title": {
      "chName": "作品展示",
      "show": true,
      "iconfont": "icon-zhuanyezhishijineng",
      "config": true
    },
    "worksLink": {
      "show": false
    }
  },
  "css": {
    "position": "relative",
    "themeColor": "#c26b4a",
    "display": "flex",
    "flexDirection": "column",
    "justifyContent": "flex-start",
    "padding": {
      "top": 20,
      "right": 26,
      "bottom": 14,
      "left": 26
    },
    "background": "#fbf7ef",
    "color": "#56645e",
    "fontFamily": "微软雅黑"
  },
  "customCss": customCss['WorksDisplay_11'],
  "dataSource": {},
  "customProps": {
    "ModuleTitleCpt": "ModuleTitle_20"
  }
};
