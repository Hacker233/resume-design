export interface HomeFaqItem {
  question: string;
  answer: string;
}

export const homeFaqs: HomeFaqItem[] = [
  {
    question: '猫步简历可以免费使用吗？',
    answer:
      '可以。猫步简历提供免费在线简历制作、精选简历模板与 AI 简历诊断体验，登录后还可以云端保存简历并随时修改。部分高级模板、会员专属能力及付费 AI 模型按页面展示的简币或会员规则使用。'
  },
  {
    question: '支持导出哪些简历格式？',
    answer:
      '支持导出超高清 PDF、Markdown 和图片等常用格式，满足在线投递、打印、作品集展示及本地二次编辑等不同场景需求。'
  },
  {
    question: 'AI 简历诊断和 AI 润色有什么区别？',
    answer:
      'AI 简历诊断会从结构完整性、内容表达、岗位匹配度等维度分析整份简历并给出修改建议；AI 润色则针对具体模块或段落优化措辞，让经历描述更专业、更精炼。'
  },
  {
    question: '简历数据会保存吗？',
    answer:
      '登录后制作的简历会实时保存到云端，可以在「个人中心」随时查看、继续编辑或导出，无需担心本地浏览器数据丢失。'
  },
  {
    question: '支持私有化部署或团队使用吗？',
    answer:
      '支持。项目提供 GitHub / Gitee 前端源码与 NestJS 后端源码，可按照部署文档进行私有化部署；企业、学校和组织也可以通过「组织入驻」获取专属合作与定制方案。'
  }
];
