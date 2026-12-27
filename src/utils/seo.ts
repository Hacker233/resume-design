import { computed } from 'vue';
import { useHead } from '@vueuse/head';

export const SITE_URL = 'https://maobucv.com';
export const DEFAULT_OG_IMAGE = 'https://maobucv.com/static/images/logo-maobu-Cs7LMwDk.png';

export interface SeoFaqItem {
  q: string;
  a: string;
}

export interface SeoBreadcrumbItem {
  name: string;
  href?: string;
}

export interface SeoHeadInput {
  title: string;
  description: string;
  keywords?: string;
  /** 页面路径，例如 /resume-examples/frontend/ */
  path: string;
  /** 可选，覆盖 canonical 地址 */
  canonical?: string;
  image?: string;
  type?: string;
  noindex?: boolean;
  jsonLd?: Record<string, any> | null;
}

export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL + '/';
  if (/^https?:\/\//i.test(path)) return path;
  return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

export function buildSeoHead(input: SeoHeadInput) {
  const canonical = input.canonical || absoluteUrl(input.path);
  const image = input.image || DEFAULT_OG_IMAGE;
  const meta: Record<string, string>[] = [
    { name: 'description', content: input.description },
    { name: 'keywords', content: input.keywords || '' },
    { property: 'og:title', content: input.title },
    { property: 'og:description', content: input.description },
    { property: 'og:type', content: input.type || 'website' },
    { property: 'og:url', content: canonical },
    { property: 'og:image', content: image },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: input.title },
    { name: 'twitter:description', content: input.description },
    { name: 'twitter:image', content: image }
  ];
  if (input.noindex) {
    meta.push({ name: 'robots', content: 'noindex,follow' });
  }
  const script = input.jsonLd
    ? [
        {
          id: 'seo-jsonld',
          type: 'application/ld+json',
          innerHTML: JSON.stringify(input.jsonLd)
        }
      ]
    : [];
  return {
    title: input.title,
    meta,
    link: [{ rel: 'canonical', href: canonical }],
    script
  };
}

/**
 * 在页面 setup 中调用，支持路由参数变化时响应式更新。
 */
export function useSeoHead(getter: () => SeoHeadInput) {
  const head = computed(() => buildSeoHead(getter()));
  useHead(head);
}

export function buildBreadcrumbJsonLd(items: SeoBreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.href ? { item: absoluteUrl(item.href) } : {})
    }))
  };
}

export function buildFaqJsonLd(items: SeoFaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a
      }
    }))
  };
}

export function buildGraphJsonLd(graph: Record<string, any>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}

export function buildWebPageJsonLd(input: {
  name: string;
  description: string;
  url: string;
  type?: string;
  dateModified?: string;
  image?: string;
}) {
  return {
    '@type': input.type || 'WebPage',
    name: input.name,
    description: input.description,
    url: input.url,
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: input.image } } : {}),
    isPartOf: {
      '@type': 'WebSite',
      name: '猫步简历',
      url: SITE_URL + '/'
    }
  };
}
