export interface PricePlan {
  title: string; // 标题
  subtitle: string; // 副标题
  productCode?: string; // 服务端商品编码
  price: number; // 价格
  badge: string; // 角标
  accentColor: string; // 主题色
  recommended?: boolean; // 是否推荐
  buttonText: string; // 按钮文字
  highlights: string[]; // 卡片重点权益
  bottomText: string; // 底部文字
  bottomDesc?: string; // 底部描述
}

export type ComparisonState = 'yes' | 'no' | 'warn' | 'best' | 'neutral';

export interface SourceComparisonValue {
  text: string;
  state: ComparisonState;
}

export interface SourceComparisonRow {
  label: string;
  values: SourceComparisonValue[];
}

export const sourceComparisonRows: SourceComparisonRow[] = [
  {
    label: '推荐结论',
    values: [
      { text: '适合学习体验 / 前端研究', state: 'neutral' },
      { text: '强烈推荐 · 唯一付费版 · 一步到位', state: 'best' }
    ]
  },
  {
    label: '源码范围',
    values: [
      { text: '仅前端开源源码', state: 'warn' },
      { text: '完整前端 + 官网同款后端源码', state: 'best' }
    ]
  },
  {
    label: '简历设计器',
    values: [
      { text: '仅前端开源版本', state: 'neutral' },
      { text: '新版可视化设计器（持续优化）', state: 'best' }
    ]
  },
  {
    label: '后台管理系统',
    values: [
      { text: '不支持', state: 'no' },
      { text: '完整后台（模板 / 会员 / 支付 / AI / 组织 / 源码授权等）', state: 'best' }
    ]
  },
  {
    label: '部署方式',
    values: [
      { text: '仅前端自行部署', state: 'warn' },
      { text: '一键部署：自动构建 / 上传 / 启动 / 健康检查', state: 'best' }
    ]
  },
  {
    label: '部署脚本与文档',
    values: [
      { text: '不含后端部署文档与脚本', state: 'no' },
      { text: '完整文档 + 一键脚本 + 备份 / 回滚 / 清理', state: 'best' }
    ]
  },
  {
    label: 'SEO 能力',
    values: [
      { text: '不支持', state: 'no' },
      { text: '完整 SEO：角色 / 模板落地页 + 站点地图 + 预渲染', state: 'best' }
    ]
  },
  {
    label: 'AI 简历能力',
    values: [
      { text: '不含后端 AI 服务', state: 'no' },
      { text: '全套 AI：润色 / 翻译 / 创作 / 诊断 / 生成 + 上传诊断', state: 'best' }
    ]
  },
  {
    label: '在线支付与订单',
    values: [
      { text: '不支持', state: 'no' },
      { text: '统一支付订单中心（支付宝 / 微信）+ 自动履约', state: 'best' }
    ]
  },
  {
    label: '源码授权与交付',
    values: [
      { text: '从开源仓库获取前端源码', state: 'neutral' },
      { text: '授权中心 + 自助下载 + 邮件推送 + 升级抵扣', state: 'best' }
    ]
  },
  {
    label: '企业 / 组织入驻',
    values: [
      { text: '不支持', state: 'no' },
      { text: '支持（组织管理 + 组织后台）', state: 'best' }
    ]
  },
  {
    label: '整站纯净免费模式',
    values: [
      { text: '不支持', state: 'no' },
      { text: '支持', state: 'best' }
    ]
  },
  {
    label: '会员与简币体系',
    values: [
      { text: '不支持', state: 'no' },
      { text: '完整会员 / 简币 / 邀请 / 组织等体系', state: 'best' }
    ]
  },
  {
    label: '赠送网站会员',
    values: [
      { text: '无', state: 'no' },
      { text: '永久会员（价值 59.9 元）', state: 'best' }
    ]
  },
  {
    label: 'Word / PPT 模板与资源',
    values: [
      { text: '不赠送', state: 'no' },
      { text: '上千套 Word / PPT 模板 + 资源分享体系持续更新', state: 'best' }
    ]
  },
  {
    label: '技术指导与二次开发',
    values: [
      { text: '官方微信交流群', state: 'neutral' },
      { text: '一对一技术指导 + 二次开发指导', state: 'best' }
    ]
  },
  {
    label: '商业使用授权',
    values: [
      { text: '仅学习与个人体验', state: 'warn' },
      { text: '个人 / 企业商业使用授权', state: 'best' }
    ]
  },
  {
    label: '更新与维护',
    values: [
      { text: '仅开源前端仓库更新', state: 'neutral' },
      { text: '永久更新 + 存量 Bug 修复 + 与官网保持一致', state: 'best' }
    ]
  },
  {
    label: '适用场景',
    values: [
      { text: '学习体验 / 前端二次开发', state: 'neutral' },
      { text: '正式上线 / 长期运营 / 强烈推荐', state: 'best' }
    ]
  }
];

export const pricePlans: PricePlan[] = [
  {
    title: '免费版',
    subtitle: '开源前端 · 适合学习与体验',
    price: 0,
    badge: '开源体验',
    accentColor: '#64748b',
    buttonText: '去 GitHub 下载',
    highlights: [
      '猫步简历前端最新源码',
      'Vue3 + Vite + TypeScript',
      '官方微信交流群',
      '适合学习与个人项目体验'
    ],
    bottomText: '无后端源码',
    bottomDesc: '仅包含前端源码，适合先体验；正式上线建议直接选择永久更新版'
  },
  {
    title: '永久更新版',
    productCode: 'source_lifetime',
    subtitle: '一键部署 · 完整 SEO · 永久更新',
    price: 899,
    badge: '强烈推荐',
    accentColor: '#d97706',
    recommended: true,
    buttonText: '立即获取',
    highlights: [
      '当前唯一付费版本，一次到位更省心',
      '一键部署 + 完整部署文档与备份 / 回滚脚本',
      '完整 SEO 体系（角色 / 模板落地页、站点地图）',
      '新版设计器 + 全套 AI 能力（含上传诊断）',
      '统一支付订单中心 + 源码授权自助交付',
      '企业 / 组织入驻 + 整站纯净免费模式 + 永久更新',
      '赠送永久会员 + 上千套 Word / PPT 模板'
    ],
    bottomText: '一键部署 · 完整 SEO · 永久更新',
    bottomDesc: '目前仅售的付费授权版本：正式上线 / 长期运营直接一步到位，省部署、省维护、省二次开发时间'
  }
];
