export type TemplateItem = {
  _id: string;
  template_title?: string;
  template_style?: string;
  template_use?: string;
  template_industry?: string;
  template_post?: string;
  template_cover?: string;
  template_views?: number;
  createDate?: string;
  updateDate?: string;
  [key: string]: any;
};

export type FilterKey =
  | 'templateStyle'
  | 'templateUse'
  | 'templateIndustry'
  | 'templatePost';

export type TemplateFilters = Record<FilterKey, string>;

export type FacetOption = {
  value: string;
  label: string;
  count: number;
};

export type SortKey = 'hot' | 'latest';

export const FILTER_KEYS: FilterKey[] = [
  'templateStyle',
  'templateUse',
  'templateIndustry',
  'templatePost'
];

export const FILTER_LABELS: Record<FilterKey, string> = {
  templateStyle: '风格',
  templateUse: '用途',
  templateIndustry: '行业',
  templatePost: '职业'
};

export const HOT_KEYWORDS = ['简约', '经典', '校招', '产品经理', '前端开发', '运营'];

export const PAGE_LIMIT = 12;

/** 格式化使用人数：1.6万 / 20.8万 / 1.2亿 */
export function formatViews(value: any): string {
  const num = Number(value || 0);
  if (!Number.isFinite(num) || num <= 0) return '0';
  if (num >= 100000000) {
    return `${(num / 100000000).toFixed(1).replace(/\.0$/, '')}亿`;
  }
  if (num >= 10000) {
    return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}万`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(Math.floor(num));
}

/** 判断模板是否为近期新上架（默认 14 天内） */
export function isRecentTemplate(item: TemplateItem, days = 14): boolean {
  const raw = item?.createDate;
  if (!raw) return false;
  const time = new Date(raw).getTime();
  if (!Number.isFinite(time)) return false;
  const diff = Date.now() - time;
  return diff >= 0 && diff <= days * 24 * 60 * 60 * 1000;
}

/** 归一化路由 query 值（数组取首个） */
export function queryValue(value: any): string {
  if (Array.isArray(value)) return String(value[0] ?? '').trim();
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

export function normalizeQueryRecord(query: Record<string, any>): Record<string, string> {
  const result: Record<string, string> = {};
  Object.keys(query || {}).forEach((key) => {
    const value = queryValue(query[key]);
    if (value) result[key] = value;
  });
  return result;
}

export function isSameQuery(a: Record<string, string>, b: Record<string, string>): boolean {
  const ak = Object.keys(a).sort();
  const bk = Object.keys(b).sort();
  if (ak.length !== bk.length) return false;
  return ak.every((key, index) => key === bk[index] && a[key] === b[key]);
}
