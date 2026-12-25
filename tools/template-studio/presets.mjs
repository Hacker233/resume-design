// 模板预设库：预设由「基准模板 + 配色映射 + 默认元信息」组成
// 生成器会基于基准模板 JSON 注入内容并重新着色，输出可直接导入设计器/模板库的模板包

const twoColumnBaseColors = {
  sidebar: '#12382f',
  header: '#1c4b40',
  paper: '#fbf7ef',
  accent: '#c26b4a',
  gold: '#d9b078',
  sidebarTitle: '#ecd2a6',
  name: '#f8f2e7',
  sidebarText: '#c4d8cf',
  sidebarText2: '#d7e4de',
  heading: '#153e35',
  ink: '#1f2a26',
  body: '#56645e',
  line: '#ddd4c4',
  border: '#e7dfd1'
};

const makeTwoColumnMap = (p) => ({
  [twoColumnBaseColors.sidebar]: p.sidebar,
  [twoColumnBaseColors.header]: p.header,
  [twoColumnBaseColors.paper]: p.paper,
  [twoColumnBaseColors.accent]: p.accent,
  [twoColumnBaseColors.gold]: p.gold,
  [twoColumnBaseColors.sidebarTitle]: p.sidebarTitle,
  [twoColumnBaseColors.name]: p.name,
  [twoColumnBaseColors.sidebarText]: p.sidebarText,
  [twoColumnBaseColors.sidebarText2]: p.sidebarText2,
  [twoColumnBaseColors.heading]: p.heading,
  [twoColumnBaseColors.ink]: p.ink,
  [twoColumnBaseColors.body]: p.body,
  [twoColumnBaseColors.line]: p.line,
  [twoColumnBaseColors.border]: p.border,
  '#eee': p.border
});

const songlanPalette = {
  sidebar: '#12382f',
  header: '#1c4b40',
  paper: '#fbf7ef',
  accent: '#c26b4a',
  gold: '#d9b078',
  sidebarTitle: '#ecd2a6',
  name: '#f8f2e7',
  sidebarText: '#c4d8cf',
  sidebarText2: '#d7e4de',
  heading: '#153e35',
  ink: '#1f2a26',
  body: '#56645e',
  line: '#ddd4c4',
  border: '#e7dfd1'
};

export const presets = {
  songlan: {
    id: 'songlan',
    name: '松岚暖白双栏',
    category: '创意双栏',
    description: '松柏深绿 × 暖白纸感 × 陶土橙，左侧信息栏 + 右侧内容区，适合产品 / 技术 / 设计岗',
    baseId: '6b2e60420135320e7d3c2d09',
    templateTitle: '松岚暖白双栏简历模板',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '产品经理',
    coverBg: songlanPalette.paper,
    palette: songlanPalette,
    colorMap: makeTwoColumnMap(songlanPalette)
  },
  'ink-editorial': {
    id: 'ink-editorial',
    name: '墨岩暖白双栏',
    category: '创意双栏',
    description: '炭黑 × 暖砂白 × 琥珀棕，沉稳克制的高级编辑感',
    baseId: '6b2e60420135320e7d3c2d09',
    templateTitle: '墨岩暖白双栏简历模板',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '产品经理',
    coverBg: '#f6f1e8',
    palette: {
      sidebar: '#1b1f1d',
      header: '#2a302c',
      paper: '#f6f1e8',
      accent: '#b7794b',
      gold: '#d3b17d',
      sidebarTitle: '#e8cf9f',
      name: '#faf5ea',
      sidebarText: '#c9d3cb',
      sidebarText2: '#d8dfda',
      heading: '#1f2923',
      ink: '#202522',
      body: '#5a625d',
      line: '#d9d2c5',
      border: '#e8e0d3'
    },
    colorMap: makeTwoColumnMap({
      sidebar: '#1b1f1d',
      header: '#2a302c',
      paper: '#f6f1e8',
      accent: '#b7794b',
      gold: '#d3b17d',
      sidebarTitle: '#e8cf9f',
      name: '#faf5ea',
      sidebarText: '#c9d3cb',
      sidebarText2: '#d8dfda',
      heading: '#1f2923',
      ink: '#202522',
      body: '#5a625d',
      line: '#d9d2c5',
      border: '#e8e0d3'
    })
  },
  'midnight-violet': {
    id: 'midnight-violet',
    name: '午夜紫双栏',
    category: '创意双栏',
    description: '深靛蓝 × 雾紫 × 暖白，适合 AI / 设计 / 创新业务岗位',
    baseId: '6b2e60420135320e7d3c2d09',
    templateTitle: '午夜紫双栏简历模板',
    templateStyle: '创意',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '产品经理',
    coverBg: '#f7f5ff',
    palette: {
      sidebar: '#1b1b3a',
      header: '#2b2a5c',
      paper: '#f7f5ff',
      accent: '#7c5cff',
      gold: '#c7b8ff',
      sidebarTitle: '#e0d5ff',
      name: '#fbfaff',
      sidebarText: '#d4d0ee',
      sidebarText2: '#e3dff5',
      heading: '#211f47',
      ink: '#1f1d36',
      body: '#5c5a75',
      line: '#ddd8f0',
      border: '#e6e1f4'
    },
    colorMap: makeTwoColumnMap({
      sidebar: '#1b1b3a',
      header: '#2b2a5c',
      paper: '#f7f5ff',
      accent: '#7c5cff',
      gold: '#c7b8ff',
      sidebarTitle: '#e0d5ff',
      name: '#fbfaff',
      sidebarText: '#d4d0ee',
      sidebarText2: '#e3dff5',
      heading: '#211f47',
      ink: '#1f1d36',
      body: '#5c5a75',
      line: '#ddd8f0',
      border: '#e6e1f4'
    })
  },
  'rose-sand': {
    id: 'rose-sand',
    name: '玫瑰沙暖双栏',
    category: '创意双栏',
    description: '酒红棕 × 暖米白 × 焦糖橙，适合品牌 / 运营 / 内容岗位',
    baseId: '6b2e60420135320e7d3c2d09',
    templateTitle: '玫瑰沙暖双栏简历模板',
    templateStyle: '时尚',
    templateUse: '社招简历',
    templateIndustry: '广告传媒',
    templatePost: '内容运营',
    coverBg: '#fbf4ef',
    palette: {
      sidebar: '#4a2631',
      header: '#5e303e',
      paper: '#fbf4ef',
      accent: '#c77d61',
      gold: '#e0b08f',
      sidebarTitle: '#f3d4bd',
      name: '#fff8f2',
      sidebarText: '#ecd5d5',
      sidebarText2: '#f1e0e0',
      heading: '#3d232b',
      ink: '#2f1e24',
      body: '#6b555b',
      line: '#ead8cd',
      border: '#f0e2d9'
    },
    colorMap: makeTwoColumnMap({
      sidebar: '#4a2631',
      header: '#5e303e',
      paper: '#fbf4ef',
      accent: '#c77d61',
      gold: '#e0b08f',
      sidebarTitle: '#f3d4bd',
      name: '#fff8f2',
      sidebarText: '#ecd5d5',
      sidebarText2: '#f1e0e0',
      heading: '#3d232b',
      ink: '#2f1e24',
      body: '#6b555b',
      line: '#ead8cd',
      border: '#f0e2d9'
    })
  },
  'classic-ink': {
    id: 'classic-ink',
    name: '经典墨蓝金单栏',
    category: '经典单栏',
    description: '双色典雅简洁版式，墨蓝主色 + 暖金点缀，通用社招 / 校招',
    baseId: '674708c52f0052cb6a9367bb',
    templateTitle: '经典墨蓝金单栏简历模板',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '互联网通信',
    templatePost: '项目管理',
    coverBg: '#ffffff',
    palette: { primary: '#1e3552', accent: '#c09a5c', ink: '#1f2933', body: '#5f6b76', paper: '#ffffff' },
    colorMap: {
      '#254665': '#1e3552',
      '#258bb1': '#c09a5c',
      '#551a8b': '#9c7436'
    }
  },
  'classic-forest': {
    id: 'classic-forest',
    name: '经典森绿单栏',
    category: '经典单栏',
    description: '简约轻快版式，森绿主色 + 暖木色点缀，清爽耐看',
    baseId: '674704bd2f0052cb6a9366c5',
    templateTitle: '经典森绿单栏简历模板',
    templateStyle: '简洁',
    templateUse: '社招简历',
    templateIndustry: '职能支持',
    templatePost: '项目管理',
    coverBg: '#ffffff',
    palette: { primary: '#1f4d3e', accent: '#c58a4d', ink: '#1f2d27', body: '#596861', paper: '#ffffff' },
    colorMap: {
      '#254665': '#1f4d3e',
      '#258bb1': '#c58a4d',
      '#551a8b': '#8f5c2d'
    }
  },
  'classic-burgundy': {
    id: 'classic-burgundy',
    name: '经典酒红单栏',
    category: '经典单栏',
    description: '深色横幅抬头 + 酒红主色，稳重有质感，适合管理 / 职能岗',
    baseId: '677e7bacfa61491bda1aa6db',
    templateTitle: '经典酒红单栏简历模板',
    templateStyle: '经典',
    templateUse: '社招简历',
    templateIndustry: '职能支持',
    templatePost: '人力资源',
    coverBg: '#ffffff',
    palette: { primary: '#7f2f3d', accent: '#c59a6b', ink: '#2b2426', body: '#66585c', paper: '#ffffff' },
    colorMap: {
      '#5974d4': '#7f2f3d',
      '#254665': '#5a2330',
      '#292929': '#3a262b',
      '#555555': '#6d4a50',
      '#e5e5e5': '#efe4df',
      '#258bb1': '#c59a6b',
      '#551a8b': '#9d5b4d'
    }
  },
  'editorial-coffee': {
    id: 'editorial-coffee',
    name: '杂志咖啡单栏',
    category: '经典单栏',
    description: '浅色编辑风版式，咖啡棕主色 + 奶白点缀，适合设计 / 内容 / 品牌岗',
    baseId: '676d4a717017be6da0dfef21',
    templateTitle: '杂志咖啡单栏简历模板',
    templateStyle: '时尚',
    templateUse: '校招简历',
    templateIndustry: '广告传媒',
    templatePost: '交互设计',
    coverBg: '#ffffff',
    palette: { primary: '#8b5e3c', accent: '#d8a77a', ink: '#2d241e', body: '#6c5b4f', paper: '#ffffff' },
    colorMap: {
      'rgb(51, 144, 205)': '#8b5e3c',
      '#254665': '#4a3428',
      '#555555': '#5d4639',
      '#551a8b': '#8b5e3c'
    }
  }
};

export const defaultContent = {
  name: '猫步简历',
  abstract: '专注 B 端 SaaS 与 AI 产品创新',
  age: '30',
  address: '杭州',
  degree: '全日制本科',
  workService: '8',
  phoneNumber: '138-0000-1234',
  email: 'hello@maobucv.com',
  targetRole: '高级产品经理',
  jobIntention: {
    intendedPositions: '高级产品经理',
    intendedCity: '杭州',
    expectSalary: '35K-50K·15薪',
    jobStatus: '随时到岗',
    jobSearchType: '全职'
  },
  education: [
    {
      date: ['2013-09', '2017-06'],
      schoolName: '浙江大学',
      specialized: '计算机科学与技术',
      degree: '全日制本科',
      majorCourse: '主修课程：数据结构、数据库系统、人机交互、机器学习导论；GPA 3.8/4.0。'
    }
  ],
  work: [
    {
      date: ['2022-04', '至今'],
      companyName: '云栖智能科技',
      posts: '高级产品经理',
      contentTtile: '核心职责',
      items: [
        '主导 AI 知识工作台从 0 到 1 的规划与交付，6 个月签约 30+ 企业客户，首年 ARR 突破 600 万。',
        '搭建 PLG 增长漏斗与新手引导体系，注册转付费率提升 42%，核心功能周留存提升至 68%。'
      ]
    },
    {
      date: ['2019-07', '2022-03'],
      companyName: '青禾协同软件',
      posts: '产品经理',
      contentTtile: '核心职责',
      items: [
        '负责协同办公与审批流产品线，服务 200+ 中大型客户，主导审批引擎 2.0 重构。',
        '将复杂流程配置耗时从 2 天缩短至 30 分钟，客户实施工单量下降 35%。'
      ]
    }
  ],
  projects: [
    {
      date: ['2023-06', '2024-03'],
      companyName: 'Atlas AI 知识工作台',
      posts: '产品负责人',
      contentTtile: '项目内容',
      items: [
        '定义 RAG 检索、引用溯源与多模型路由方案，主导 MVP 到商业化全流程，首月付费转化率 9.6%。',
        '建立产品指标体系与灰度发布机制，推动核心场景使用频次提升 2.3 倍。'
      ]
    }
  ],
  internships: [
    {
      date: ['2016-07', '2016-10'],
      companyName: '星图网络',
      posts: '产品实习生',
      contentTtile: '实习内容',
      items: ['参与后台权限与开放平台需求梳理，独立完成竞品分析与原型设计。']
    }
  ],
  campus: [
    {
      date: ['2014-09', '2016-06'],
      companyName: '校学生会技术部',
      posts: '部长',
      contentTtile: '主要职责',
      items: ['组织校园技术分享活动，累计参与 800+ 人次。']
    }
  ],
  skills: [
    { skillName: '产品策略与规划', proficiency: '精通' },
    { skillName: '用户研究与需求分析', proficiency: '精通' },
    { skillName: '数据驱动增长', proficiency: '熟练' },
    { skillName: 'B 端权限与工作流设计', proficiency: '熟练' },
    { skillName: 'AI 产品实践 / RAG', proficiency: '熟练' },
    { skillName: 'Figma / SQL', proficiency: '熟练' }
  ],
  awards: [
    { date: '2024-12', awardsName: '年度最佳创新项目奖', awardsGrade: '公司级', awardsAbstract: '' },
    { date: '2020-01', awardsName: '年度优秀员工', awardsGrade: '公司级', awardsAbstract: '' }
  ],
  hobbies: '长跑、摄影、阅读与开源社区分享。',
  selfEvaluation: '8 年 B 端产品经验，兼具业务抽象与技术理解；习惯用数据验证判断，能在不确定性中拆解问题并推动跨团队落地；持续关注 AI 产品与效率工具。',
  works: [
    { worksName: '《B 端产品方法论》内部分享', worksLink: '', worksIntroduce: '面向产品与研发团队输出需求分析、流程设计与数据验证方法。' },
    { worksName: 'AI 产品实践工作坊', worksLink: '', worksIntroduce: '持续研究 RAG、Agent 与多模型路由在知识管理场景的落地。' }
  ]
};
