export interface PricePlan {
  title: string; // 标题
  subtitle: string; // 副标题
  productCode?: string; // 服务端商品编码
  price: number; // 价格
  priceDesc?: string; // 价格描述
  badge: string; // 角标
  accentColor: string; // 主题色
  recommended?: boolean; // 是否推荐
  buttonText: string; // 按钮文字
  buttonColor: string; // 兼容旧字段
  highlights: string[]; // 卡片重点权益
  features: {
    text: string; // 权益描述
    included: boolean; // 是否包含该权益
    desc: string;
  }[];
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
      { text: '预算有限 / 可接受旧版', state: 'warn' },
      { text: '进阶功能 / 愿自行部署', state: 'warn' },
      { text: '强烈推荐 · 一步到位', state: 'best' }
    ]
  },
  {
    label: '简历设计器',
    values: [
      { text: '老版设计器', state: 'warn' },
      { text: '新版可视化设计器', state: 'yes' },
      { text: '新版设计器（持续优化）', state: 'best' }
    ]
  },
  {
    label: '部署方式',
    values: [
      { text: '手动部署，环境配置较繁琐', state: 'warn' },
      { text: '手动部署，需自行准备数据库 / MinIO / 域名', state: 'warn' },
      { text: '一键部署：自动构建 / 上传 / 启动 / 健康检查', state: 'best' }
    ]
  },
  {
    label: '部署脚本与文档',
    values: [
      { text: '基础 Docker 配置', state: 'warn' },
      { text: '部署文档（无一键部署脚本）', state: 'warn' },
      { text: '完整文档 + 一键脚本 + 备份 / 回滚 / 清理', state: 'best' }
    ]
  },
  {
    label: 'SEO 能力',
    values: [
      { text: '不支持', state: 'no' },
      { text: '仅基础预渲染，无完整 SEO 体系', state: 'warn' },
      { text: '完整 SEO：角色 / 模板落地页 + 站点地图 + 预渲染', state: 'best' }
    ]
  },
  {
    label: '后端版本与更新',
    values: [
      { text: '旧版后端（更新至 2023.08）', state: 'warn' },
      { text: '新版后端（更新至 2025.05）', state: 'neutral' },
      { text: '官网同款后端（永久更新）', state: 'best' }
    ]
  },
  {
    label: 'AI 简历能力',
    values: [
      { text: '不支持 AI 简历功能', state: 'no' },
      { text: '支持润色 / 翻译 / 创作 / 诊断 / 生成', state: 'yes' },
      { text: '全部支持 + 简历上传 AI 诊断', state: 'best' }
    ]
  },
  {
    label: '在线支付与订单',
    values: [
      { text: '无在线支付模块', state: 'no' },
      { text: '支付宝 + 易支付（旧版支付）', state: 'neutral' },
      { text: '统一支付订单中心（支付宝 / 微信）+ 自动履约', state: 'best' }
    ]
  },
  {
    label: '源码授权与交付',
    values: [
      { text: '人工交付', state: 'warn' },
      { text: '人工交付', state: 'warn' },
      { text: '授权中心 + 自助下载 + 邮件推送 + 升级抵扣', state: 'best' }
    ]
  },
  {
    label: '企业 / 组织入驻',
    values: [
      { text: '不支持', state: 'no' },
      { text: '不支持', state: 'no' },
      { text: '支持（组织管理 + 组织后台）', state: 'best' }
    ]
  },
  {
    label: '整站纯净免费模式',
    values: [
      { text: '不支持', state: 'no' },
      { text: '不支持', state: 'no' },
      { text: '支持', state: 'best' }
    ]
  },
  {
    label: '后台管理系统',
    values: [
      { text: '旧版后台（基础功能）', state: 'warn' },
      { text: '新版后台（模板 / 会员 / 支付 / AI）', state: 'neutral' },
      { text: '完整后台（含组织 / 源码授权 / 导出记录 / 统一订单）', state: 'best' }
    ]
  },
  {
    label: '会员与简币体系',
    values: [
      { text: '基础会员 / 简币（旧版）', state: 'warn' },
      { text: '月度 / 年度 / 永久会员 + 简币体系', state: 'neutral' },
      { text: '完整会员 / 简币 / 组织等体系', state: 'best' }
    ]
  },
  {
    label: '赠送网站会员',
    values: [
      { text: '月度会员（价值 9.9 元）', state: 'neutral' },
      { text: '年度会员（价值 29.9 元）', state: 'neutral' },
      { text: '永久会员（价值 59.9 元）', state: 'best' }
    ]
  },
  {
    label: 'Word / PPT 模板与资源',
    values: [
      { text: 'Word / PPT 模板', state: 'neutral' },
      { text: 'Word / PPT 模板 + 资源分享体系', state: 'yes' },
      { text: '模板与资源体系持续更新', state: 'best' }
    ]
  },
  {
    label: '一对一技术指导 / 二次开发',
    values: [
      { text: '不支持', state: 'no' },
      { text: '一对一技术指导', state: 'yes' },
      { text: '一对一技术指导 + 二次开发指导', state: 'best' }
    ]
  },
  {
    label: '商业使用授权',
    values: [
      { text: '个人商用', state: 'neutral' },
      { text: '个人商用', state: 'neutral' },
      { text: '个人 / 企业商用', state: 'best' }
    ]
  },
  {
    label: '存量 Bug 修复与功能迭代',
    values: [
      { text: '不含', state: 'no' },
      { text: '不含（更新至 2025.05）', state: 'warn' },
      { text: '持续修复 + 功能持续迭代', state: 'best' }
    ]
  },
  {
    label: '官网功能一致性',
    values: [
      { text: '旧版功能', state: 'warn' },
      { text: '2025.05 版本', state: 'neutral' },
      { text: '与官网保持一致', state: 'best' }
    ]
  },
  {
    label: '适用场景',
    values: [
      { text: '学习体验 / 预算有限', state: 'neutral' },
      { text: '预算有限但需要新版设计器与 AI', state: 'neutral' },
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
    buttonColor: '#ecf1f9',
    highlights: [
      '猫步简历前端最新源码',
      'Vue3 + Vite + TypeScript',
      '官方微信交流群',
      '适合学习与个人项目体验'
    ],
    features: [
      { text: '猫步简历官方微信交流群', included: true, desc: '' },
      { text: '前端最新源码', included: true, desc: '' },
      { text: '个人用户可用于商业应用开发', included: false, desc: '' },
      { text: '网站开发部署文档', included: false, desc: '' },
      { text: '网站后端源码', included: false, desc: '' },
      { text: '是否具备后台管理系统', included: false, desc: '' },
      { text: '赠送网站会员', included: false, desc: '' },
      { text: '赠送上千套word简历模板', included: false, desc: '' },
      { text: '赠送上千套PPT模板', included: false, desc: '' },
      { text: '系统具备简币积分体系功能', included: false, desc: '' },
      { text: '一对一技术指导', included: false, desc: '' },
      { text: 'AI简历润色', included: false, desc: '' },
      { text: 'AI简历翻译', included: false, desc: '' },
      { text: 'AI简历创作', included: false, desc: '' },
      { text: 'AI简历诊断', included: false, desc: '' },
      { text: 'AI简历生成', included: false, desc: '' },
      { text: '简历上传AI诊断', included: false, desc: '' },
      { text: '后端代码持续更新', included: false, desc: '' },
      { text: '企业/学校/组织入驻功能', included: false, desc: '' },
      { text: '整站纯净免费模式', included: false, desc: '' },
      { text: '企业用户可用于商业应用开发', included: false, desc: '' },
      { text: '网站功能持续更新迭代', included: false, desc: '' },
      { text: '存量bug修复', included: false, desc: '' },
      { text: '二次开发指导', included: false, desc: '' },
      { text: '是否与猫步简历官网一致', included: false, desc: '' }
    ],
    bottomText: '无后端源码',
    bottomDesc: '仅包含前端源码，适合先体验；正式上线建议直接选择永久更新版'
  },
  {
    title: '基础版',
    productCode: 'source_basic',
    subtitle: '老版设计器 · 旧版后端 · 手动部署',
    price: 399,
    badge: '旧版 · 入门',
    accentColor: '#94a3b8',
    buttonText: '立即获取',
    buttonColor: '#9a95eb',
    highlights: [
      '老版简历设计器（非新版）',
      '旧版后端源码（更新至 2023.08）',
      '手动部署，环境配置较繁琐',
      '不含 AI 简历能力与 SEO 体系',
      '赠送月度会员 + 上千套模板',
      '仅建议预算有限 / 学习改造'
    ],
    features: [
      { text: '猫步简历官方微信交流群', included: true, desc: '' },
      { text: '前端最新源码', included: true, desc: '' },
      { text: '个人用户可用于商业应用开发', included: true, desc: '' },
      { text: '网站开发部署文档', included: true, desc: '' },
      { text: '网站后端源码', included: true, desc: '' },
      { text: '是否具备后台管理系统', included: true, desc: '' },
      { text: '赠送网站月度会员（价值9.9￥）', included: true, desc: '' },
      { text: '赠送上千套word简历模板', included: true, desc: '' },
      { text: '赠送上千套PPT模板', included: true, desc: '' },
      { text: '系统具备简币积分体系功能', included: true, desc: '' },
      { text: '一对一技术指导', included: false, desc: '' },
      { text: 'AI简历翻译', included: false, desc: '' },
      { text: 'AI简历创作', included: false, desc: '' },
      { text: 'AI简历润色', included: false, desc: '' },
      { text: 'AI简历诊断', included: false, desc: '' },
      { text: 'AI简历生成', included: false, desc: '' },
      { text: '简历上传AI诊断', included: false, desc: '' },
      { text: '后端代码持续更新', included: false, desc: '' },
      { text: '企业/学校/组织入驻功能', included: false, desc: '' },
      { text: '整站纯净免费模式', included: false, desc: '' },
      { text: '企业用户可用于商业应用开发', included: false, desc: '' },
      { text: '网站功能持续更新迭代', included: false, desc: '' },
      { text: '存量bug修复', included: false, desc: '' },
      { text: '二次开发指导', included: false, desc: '' },
      { text: '是否与猫步简历官网一致', included: false, desc: '' }
    ],
    bottomText: '旧版后端 + 老版设计器',
    bottomDesc: '价格最低，但部署较麻烦、功能较旧，后续升级和迁移成本更高'
  },
  {
    title: '升级版',
    productCode: 'source_upgrade',
    subtitle: '新版设计器 + AI · 仍需手动部署',
    price: 699,
    badge: '进阶之选',
    accentColor: '#0ea5e9',
    buttonText: '立即获取',
    buttonColor: '#6ed6bd',
    highlights: [
      '新版可视化简历设计器',
      '后端更新至 2025.05，含 AI 能力',
      '手动部署，需自行配置数据库 / 存储 / 域名',
      '无一键部署脚本，缺少完整 SEO 体系',
      '不含组织入驻 / 源码授权交付中心',
      '赠送年度会员 + 上千套模板'
    ],
    features: [
      { text: '猫步简历官方微信交流群', included: true, desc: '' },
      { text: '前端最新源码', included: true, desc: '' },
      { text: '个人用户可用于商业应用开发', included: true, desc: '' },
      { text: '网站开发部署文档', included: true, desc: '' },
      { text: '网站后端源码', included: true, desc: '' },
      { text: '是否具备后台管理系统', included: true, desc: '' },
      { text: '赠送网站年度会员（价值29.9￥）', included: true, desc: '' },
      { text: '赠送上千套word简历模板', included: true, desc: '' },
      { text: '赠送上千套PPT模板', included: true, desc: '' },
      { text: '系统具备简币积分体系功能', included: true, desc: '' },
      { text: '一对一技术指导', included: true, desc: '' },
      { text: 'AI简历润色', included: true, desc: '' },
      { text: 'AI简历翻译', included: true, desc: '' },
      { text: 'AI简历创作', included: true, desc: '' },
      { text: 'AI简历诊断', included: true, desc: '' },
      { text: 'AI简历生成', included: true, desc: '' },
      { text: '简历上传AI诊断', included: false, desc: '' },
      { text: '后端代码持续更新', included: false, desc: '' },
      { text: '企业/学校/组织入驻功能', included: false, desc: '' },
      { text: '整站纯净免费模式', included: false, desc: '' },
      { text: '企业用户可用于商业应用开发', included: false, desc: '' },
      { text: '网站功能持续更新迭代', included: false, desc: '' },
      { text: '存量bug修复', included: false, desc: '' },
      { text: '二次开发指导', included: false, desc: '' },
      { text: '是否与猫步简历官网一致', included: false, desc: '' }
    ],
    bottomText: '后端源码更新至 2025.05',
    bottomDesc: '功能较新，但部署仍较复杂、SEO 不完整；长期运营建议直接升级永久更新版'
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
    buttonColor: '#bd9772',
    highlights: [
      '一键部署 + 完整部署文档与备份 / 回滚脚本',
      '完整 SEO 体系（角色 / 模板落地页、站点地图）',
      '新版设计器 + 全套 AI 能力（含上传诊断）',
      '统一支付订单中心 + 源码授权自助交付',
      '企业 / 组织入驻 + 整站纯净免费模式',
      '永久更新，与官网保持一致（最省心）'
    ],
    features: [
      { text: '猫步简历官方微信交流群', included: true, desc: '' },
      { text: '前端最新源码', included: true, desc: '' },
      { text: '个人用户可用于商业应用开发', included: true, desc: '' },
      { text: '网站开发部署文档', included: true, desc: '' },
      { text: '网站后端源码', included: true, desc: '' },
      { text: '是否具备后台管理系统', included: true, desc: '' },
      { text: '赠送网站永久会员（价值59.9￥）', included: true, desc: '' },
      { text: '赠送上千套word简历模板', included: true, desc: '' },
      { text: '赠送上千套PPT模板', included: true, desc: '' },
      { text: '系统具备简币积分体系功能', included: true, desc: '' },
      { text: '一对一技术指导', included: true, desc: '' },
      { text: 'AI简历润色', included: true, desc: '' },
      { text: 'AI简历翻译', included: true, desc: '' },
      { text: 'AI简历创作', included: true, desc: '' },
      { text: 'AI简历诊断', included: true, desc: '' },
      { text: 'AI简历生成', included: true, desc: '' },
      { text: '简历上传AI诊断', included: true, desc: '' },
      { text: '后端代码持续更新', included: true, desc: '' },
      { text: '企业/学校/组织入驻功能', included: true, desc: '' },
      { text: '整站纯净免费模式', included: true, desc: '' },
      { text: '企业用户可用于商业应用开发', included: true, desc: '' },
      { text: '网站功能持续更新迭代', included: true, desc: '' },
      { text: '存量bug修复', included: true, desc: '' },
      { text: '二次开发指导', included: true, desc: '' },
      { text: '是否与猫步简历官网一致', included: true, desc: '' }
    ],
    bottomText: '一键部署 · 完整 SEO · 永久更新',
    bottomDesc: '强烈建议：正式上线 / 长期运营直接选永久更新版，省部署、省维护、省二次开发时间'
  }
];
