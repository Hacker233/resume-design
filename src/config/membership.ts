// 会员中心统一配置：套餐元信息、权益矩阵、FAQ、付费墙场景文案
// 会员页面、付费墙弹窗、会员标识与到期提醒均从这里读取，避免多处硬编码不一致

export type MembershipPlanType = 'monthly' | 'yearly' | 'lifetime' | string;

export interface MembershipPlanMeta {
  type: string;
  label: string;
  shortLabel: string;
  description: string;
  badge: string;
  durationDays: number;
  order: number;
  recommended?: boolean;
}

export interface MembershipPlan {
  type: string;
  label: string;
  description: string;
  badge: string;
  durationDays: number;
  price: number;
  originalPrice: number;
  order: number;
  recommended?: boolean;
  perDayPrice?: number | null;
  discountLabel?: string;
  raw?: any;
}

export const MEMBERSHIP_PLAN_META: Record<string, MembershipPlanMeta> = {
  monthly: {
    type: 'monthly',
    label: '月度会员',
    shortLabel: '月度会员',
    description: '灵活体验，按月开通',
    badge: '',
    durationDays: 31,
    order: 1
  },
  yearly: {
    type: 'yearly',
    label: '年度会员',
    shortLabel: '年度会员',
    description: '高频求职，性价比之选',
    badge: '最划算',
    durationDays: 365,
    order: 2,
    recommended: true
  },
  lifetime: {
    type: 'lifetime',
    label: '永久会员',
    shortLabel: '永久会员',
    description: '一次买断，长期有效',
    badge: '一次买断',
    durationDays: 0,
    order: 3
  }
};

export const MEMBERSHIP_PLAN_ORDER = ['monthly', 'yearly', 'lifetime'];

export const DEFAULT_MEMBERSHIP_INFO = {
  hasMembership: false,
  isExpired: false,
  daysRemaining: 0,
  expiredDays: 0,
  type: '',
  expiresAt: ''
};

export interface MembershipBenefitCell {
  content?: string;
  isCheck?: boolean;
  isCoin?: boolean;
  special?: boolean;
}

export interface MembershipBenefitRow {
  key: string;
  name: string;
  free: MembershipBenefitCell;
  monthly: MembershipBenefitCell;
  yearly: MembershipBenefitCell;
  lifetime: MembershipBenefitCell;
}

const checked: MembershipBenefitCell = { content: '', isCheck: true, isCoin: false, special: false };
const coin: MembershipBenefitCell = { content: '', isCheck: false, isCoin: true, special: false };

// 权益对比表：免费 / 月度 / 年度 / 永久
export const MEMBERSHIP_BENEFITS: MembershipBenefitRow[] = [
  { key: 'ai_generate', name: 'AI智能生成简历', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'ai_diagnosis', name: 'AI简历诊断', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'ai_diagnosis_file', name: 'AI诊断PDF/Word简历', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'ai_translate', name: 'AI简历翻译', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'ai_polish', name: 'AI简历润色', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'ai_create', name: 'AI简历创作', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'export_pdf', name: '导出PDF文件', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'export_png', name: '导出PNG图片', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'download_word', name: '下载Word简历模板', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  { key: 'download_ppt', name: '下载PPT模版', free: coin, monthly: checked, yearly: checked, lifetime: checked },
  {
    key: 'resume_count',
    name: '制作简历份数',
    free: { content: '2份', isCheck: false, isCoin: false, special: false },
    monthly: { content: '4份', isCheck: false, isCoin: false, special: false },
    yearly: { content: '8份', isCheck: false, isCoin: false, special: false },
    lifetime: { content: '无限', isCheck: false, isCoin: false, special: false }
  }
];

// 权益对比表展示列（与旧页面结构保持一致）
export function buildMembershipBenefitTable() {
  const columns = [
    { key: 'free', label: '免费用户', description: '(欢迎白嫖)', className: 'non-vip', isActive: false },
    { key: 'monthly', label: '月度会员', description: '(一瓶饮料钱)', className: 'vip', isActive: false },
    { key: 'yearly', label: '年度会员', description: '(一杯奶茶钱)', className: 'svip', isActive: false },
    { key: 'lifetime', label: '永久会员', description: '(一顿饭钱)', className: 'ssvip', isActive: true }
  ];
  return columns.map((column) => ({
    label: column.label,
    description: column.description,
    class: column.className,
    isActive: column.isActive,
    benefits: MEMBERSHIP_BENEFITS.map((row) => ({ ...(row as any)[column.key] }))
  }));
}

export const MEMBERSHIP_FAQS = [
  {
    q: '开通会员后是自动续费吗？',
    a: '不是。当前会员为一次性购买，不会自动扣费；到期后如需继续使用可手动续费，续费天数会自动累加。'
  },
  {
    q: '会员什么时候生效？有效期怎么算？',
    a: '支付成功后立即生效，具体到期时间以会员中心显示为准。会员有效期内再次购买，新增天数会在原有效期基础上顺延累加。'
  },
  {
    q: '会员和简币有什么区别？',
    a: '会员有效期内可无限使用「会员免费」AI 模型，并免费导出 PDF / 图片 / Markdown、使用图片证书模块等会员权益；旗舰 AI 模型按次消耗简币。简币适合不常开通会员或需要使用旗舰模型的用户按次解锁功能。'
  },
  {
    q: '会员到期后我的简历和数据还在吗？',
    a: '在。会员到期只会关闭会员专享权益，你保存的在线简历、账号信息等数据仍会保留，续费后可继续使用。'
  },
  {
    q: '支付成功但会员没有生效怎么办？',
    a: '请先点击会员状态旁的刷新按钮，或在「个人中心 → 我的资产 → 订单信息」查看订单状态。若仍显示未生效，请保留支付截图并联系客服处理。'
  },
  {
    q: '遇到重复支付或其他支付问题怎么办？',
    a: '如遇到重复支付、支付异常等问题需要退款，请通过页面右下角客服入口或添加页脚微信联系客服，并提供注册邮箱和支付订单号，我们会尽快核实处理。'
  }
];

export interface PaywallPreset {
  title: string;
  description: string;
  benefits: string[];
}

export const PAYWALL_PRESETS: Record<string, PaywallPreset> = {
  imageModule: {
    title: '图片 / 证书模块为会员专享',
    description: '开通会员后即可在简历中插入图片与证书，并自由调整尺寸、圆角、边框和对齐样式。',
    benefits: ['图片 / 证书模块无限使用', '会员免费 AI 模型不限次', '导出 PDF / PNG / Markdown 无限次']
  },
  exportMarkdown: {
    title: 'Markdown 导出为会员专享',
    description: '开通会员后即可导出 Markdown 简历，方便本地修改、内容提取与二次编辑。',
    benefits: ['支持导出 Markdown 简历', '导出 PDF / PNG 无限次', '会员免费 AI 模型不限次使用']
  },
  exportPdf: {
    title: '开通会员，无限次导出 PDF 简历',
    description: '会员有效期内可免费导出高清 PDF、PNG、Markdown 简历，不限次数。',
    benefits: ['高清 PDF / PNG 导出不限次数', 'Markdown 导出与本地编辑', '会员免费 AI 模型不限次使用']
  },
  exportImage: {
    title: '开通会员，无限次导出简历图片',
    description: '会员有效期内可免费导出 PDF、PNG、Markdown 简历，不限次数。',
    benefits: ['高清 PDF / PNG 导出不限次数', 'Markdown 导出与本地编辑', '会员免费 AI 模型不限次使用']
  },
  aiFeature: {
    title: '开通会员，解锁 AI 简历能力',
    description: '会员有效期内可无限使用会员免费 AI 模型；旗舰 AI 模型按次消耗简币，导出与下载不限次。',
    benefits: ['会员免费 AI 模型不限次使用', '导出 PDF / PNG / Markdown 不限次数', '图片 / 证书模块专享']
  },
  templateDownload: {
    title: '开通会员，免费下载全部模板',
    description: '会员有效期内可免费下载 Word / PPT 模板，同时享受全部会员权益。',
    benefits: ['Word / PPT 模板免费下载', '会员免费 AI 模型不限次使用', '导出 PDF / PNG / Markdown 不限次数']
  },
  expiryNotice: {
    title: '续费会员，恢复全部专享权益',
    description: '续费后新增天数会在原有效期基础上自动累加，简历数据不会丢失。',
    benefits: ['续费天数自动累加', '会员免费 AI 模型与导出不限次', '图片 / 证书模块继续可用']
  },
  general: {
    title: '开通猫步简历会员',
    description: '一次开通，解锁会员免费 AI 模型、无限导出与全部会员专享功能。',
    benefits: ['会员免费 AI 模型不限次使用', '导出 PDF / PNG / Markdown 不限次数', '图片 / 证书模块与全部模板免费下载']
  }
};

export const PAYWALL_DEFAULT_BENEFITS = PAYWALL_PRESETS.general.benefits;

export function getPlanMeta(type: string): MembershipPlanMeta | undefined {
  return MEMBERSHIP_PLAN_META[type];
}

export function normalizeMembershipInfo(raw: any) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_MEMBERSHIP_INFO };
  }
  const info: any = { ...DEFAULT_MEMBERSHIP_INFO, ...raw };
  const type = String(info.type || '');
  const hasMembership = Boolean(info.hasMembership);
  let daysRemaining = Number.isFinite(Number(info.daysRemaining)) ? Number(info.daysRemaining) : 0;
  let expiredDays = Number.isFinite(Number(info.expiredDays)) ? Number(info.expiredDays) : 0;
  let isExpired = Boolean(info.isExpired);

  // 1. 兼容后端返回常见到期时间字段（毫秒时间戳 / 秒时间戳 / 日期 / ISO），并在本地及时判断过期
  const expireCandidates = [
    info.expiresAt,
    info.endDate,
    info.expireAt,
    info.expireTime,
    info.expiredTime,
    info.endTime,
    info.membershipExpireTime,
    info.expirationDate,
    info.membershipEndTime
  ];
  const parseExpireMs = (value: any): number | null => {
    if (value === null || value === undefined || value === '') return null;
    const text = String(value).trim();
    if (!text) return null;
    if (/^\d+$/.test(text)) {
      const num = Number(text);
      if (!Number.isFinite(num) || num <= 0) return null;
      // 10 位秒级时间戳兼容为毫秒
      return num < 1e12 ? num * 1000 : num;
    }
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (dateOnly) {
      // 仅日期时按本地当天 23:59:59 到期，避免到期当天 0 点就被判过期
      const ms = new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
        23,
        59,
        59,
        999
      ).getTime();
      return Number.isFinite(ms) ? ms : null;
    }
    const ms = new Date(text).getTime();
    return Number.isFinite(ms) ? ms : null;
  };
  let expireMs: number | null = null;
  for (const candidate of expireCandidates) {
    const parsed = parseExpireMs(candidate);
    if (parsed !== null) {
      expireMs = parsed;
      break;
    }
  }
  let expiresAt = typeof info.expiresAt === 'string' ? info.expiresAt : '';
  if (expireMs !== null && hasMembership && type !== 'lifetime') {
    expiresAt = new Date(expireMs).toISOString();
    const now = Date.now();
    const diffDays = Math.ceil((expireMs - now) / 86400000);
    if (expireMs <= now) {
      isExpired = true;
      daysRemaining = 0;
      expiredDays = Math.max(expiredDays, Math.ceil((now - expireMs) / 86400000));
    } else {
      isExpired = false;
      daysRemaining = diffDays;
      expiredDays = 0;
    }
  }

  if (!hasMembership) {
    isExpired = false;
    daysRemaining = 0;
    if (type !== 'lifetime') expiredDays = expiredDays || 0;
  } else if (type === 'lifetime') {
    isExpired = false;
    daysRemaining = 0;
    expiredDays = 0;
  } else if (!isExpired && daysRemaining <= 0 && raw.daysRemaining !== undefined) {
    isExpired = true;
  }

  return {
    ...info,
    type,
    hasMembership,
    isExpired,
    daysRemaining: Math.max(0, daysRemaining),
    expiredDays: Math.max(0, expiredDays),
    expiresAt
  };
}

export function normalizeMembershipPlans(list: any[] = [], rawMap: Record<string, any> = {}): MembershipPlan[] {
  const merged: any[] = [];
  const seen = new Set<string>();
  for (const item of list || []) {
    const type = String(item?.type || '').trim();
    if (!type || seen.has(type)) continue;
    seen.add(type);
    merged.push({ ...(rawMap[type] || {}), ...item, type });
  }
  // 如果接口只返回部分套餐，不凭空编造价格；仅补充展示所需的元信息
  const plans = merged.map((item) => {
    const meta = getPlanMeta(item.type);
    const price = Number(item.price) || 0;
    const originalPrice = Number(item.originalPrice ?? item.orgPrice ?? 0);
    const durationDays = Number(item.durationDays ?? meta?.durationDays ?? 0);
    const discountValue =
      originalPrice > price && price > 0
        ? Math.max(1, Math.round((1 - price / originalPrice) * 100))
        : 0;
    return {
      type: item.type,
      label: item.membershipName || meta?.label || item.type,
      description: item.description || meta?.description || '',
      badge: item.badge || meta?.badge || '',
      durationDays,
      price,
      originalPrice,
      order: meta?.order ?? 99,
      recommended: Boolean(meta?.recommended),
      perDayPrice: durationDays > 0 && price > 0 ? price / durationDays : null,
      discountLabel: discountValue > 0 ? `省 ${discountValue}%` : '',
      raw: item
    } as MembershipPlan;
  });
  return plans.sort((a, b) => a.order - b.order);
}

export function formatPlanPerDay(plan: MembershipPlan): string {
  if (plan.type === 'lifetime') return '一次买断，永久有效';
  if (!plan.perDayPrice) return plan.durationDays ? `${plan.durationDays} 天有效` : '';
  const value = plan.perDayPrice;
  const text = value >= 1 ? value.toFixed(1) : value.toFixed(2);
  return `约 ¥${text}/天 · ${plan.durationDays} 天有效`;
}

export function formatMembershipDate(value: any): string {
  if (!value) return '';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
