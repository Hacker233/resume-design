export function sanitizeWordHtml(raw: any): string {
  return String(raw || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[\s\S]*?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

export function parsePreviewUrls(raw: any): string[] {
  if (!raw) return [];
  let parsed = raw;
  if (typeof raw === 'string') {
    const text = raw.trim();
    if (!text) return [];
    if (text.startsWith('http://') || text.startsWith('https://') || text.startsWith('/')) {
      return [text];
    }
    try {
      parsed = JSON.parse(text);
    } catch (_) {
      return [];
    }
  }
  const list = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
  return list
    .map((item: any) => (typeof item === 'string' ? item : item?.url || ''))
    .filter(Boolean);
}
