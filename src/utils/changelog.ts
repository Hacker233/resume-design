import MarkdownIt from 'markdown-it';

export type ChangelogSource = 'frontend' | 'server';

export interface ChangelogEntry {
  key: string;
  source: ChangelogSource;
  sourceLabel: string;
  sourceFile: string;
  version: string;
  tag: string;
  date: string;
  body: string;
  summary: string;
  raw: string;
}

export interface ParseChangelogOptions {
  source: ChangelogSource;
  sourceLabel: string;
  sourceFile: string;
}

const md = new MarkdownIt({
  html: false,
  linkify: false,
  breaks: true,
  typographer: false
});

const defaultLinkOpen = md.renderer.rules.link_open;
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const href = token.attrGet('href') || '';
  if (/^https?:\/\//i.test(href)) {
    token.attrSet('target', '_blank');
    token.attrSet('rel', 'noopener noreferrer');
  }
  if (defaultLinkOpen) {
    return defaultLinkOpen(tokens, idx, options, env, self);
  }
  return self.renderToken(tokens, idx, options);
};

export function renderChangelogMarkdown(source: string): string {
  return md.render(String(source || '').trim());
}

export function normalizeReleaseVersion(value: any): string {
  const raw = String(value || '')
    .trim()
    .replace(/^\[|\]$/g, '');
  if (!raw) return '';
  return /^v/i.test(raw) ? `v${raw.slice(1)}` : `v${raw}`;
}

export function stripChangelogMarkdown(value: string): string {
  return String(value || '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[*\-+]\s+/gm, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSummary(body: string, maxLength = 86) {
  const lines = String(body || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !/^[-_*]{3,}$/.test(line));
  const firstContent =
    lines.find((line) => !/^#{1,6}\s+/.test(line)) || lines[0] || '';
  const text = stripChangelogMarkdown(firstContent.replace(/^[*\-+]\s+/, ''));
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trim()}…`;
}

export function parseChangelogEntries(
  markdown: string,
  options: ParseChangelogOptions
): ChangelogEntry[] {
  const text = String(markdown || '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const entries: ChangelogEntry[] = [];
  let current: {
    version: string;
    date: string;
    lines: string[];
    rawLines: string[];
  } | null = null;

  const finalize = () => {
    if (!current) return;
    const version = current.version.trim();
    if (!version) return;
    const body = current.lines.join('\n').trim();
    const tag = normalizeReleaseVersion(version);
    entries.push({
      key: `${options.source}:${version}`,
      source: options.source,
      sourceLabel: options.sourceLabel,
      sourceFile: options.sourceFile,
      version,
      tag,
      date: current.date.trim(),
      body,
      summary: buildSummary(body) || `${options.sourceLabel} ${tag}`,
      raw: current.rawLines.join('\n').trim()
    });
  };

  const headingPattern = /^##\s+\[?([^\]\s]+)\]?\s*(?:[-–—]\s*(.*))?$/;
  for (const line of lines) {
    const match = line.match(headingPattern);
    if (match) {
      finalize();
      current = {
        version: match[1] || '',
        date: match[2] || '',
        lines: [],
        rawLines: [line]
      };
      continue;
    }
    if (current) {
      current.rawLines.push(line);
      current.lines.push(line);
    }
  }
  finalize();
  return entries;
}

export function buildReleaseTitle(version: string, source?: ChangelogSource): string {
  const tag = normalizeReleaseVersion(version);
  if (!tag) return '';
  const prefix = source === 'server' ? '猫步简历后端' : '猫步简历源码';
  return `${prefix} ${tag} 更新`;
}

export function extractVersionFromFileName(fileName: string): string {
  const match = String(fileName || '').match(/(?:^|[^a-zA-Z0-9])v?(\d+\.\d+(?:\.\d+)?)/i);
  return match ? `v${match[1]}` : '';
}

export function bumpPatchVersion(version: string): string {
  const match = String(version || '').match(/^v?(\d+)\.(\d+)\.(\d+)/i);
  if (!match) return '';
  return `v${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
}

export function summarizeMarkdownForTable(markdown: string, maxLength = 48): string {
  const text = stripChangelogMarkdown(markdown);
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trim()}…`;
}

export interface ChangelogMark {
  version: string;
  tag: string;
  date: string;
}

export interface ChangelogWatermark {
  frontend: ChangelogMark | null;
  server: ChangelogMark | null;
  capturedAt?: string;
}

export function parseChangelogDate(value: string): number {
  const match = String(value || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (!match) return 0;
  return (
    Number(match[1]) * 10000 + Number(match[2]) * 100 + Number(match[3])
  );
}

export function entryToMark(entry?: ChangelogEntry | null): ChangelogMark | null {
  if (!entry) return null;
  return {
    version: entry.version,
    tag: entry.tag,
    date: entry.date
  };
}

export function filterEntriesFromDate(
  entries: ChangelogEntry[],
  startDate: string
): ChangelogEntry[] {
  const start = parseChangelogDate(startDate);
  if (!start) return entries;
  return entries.filter((entry) => parseChangelogDate(entry.date) >= start);
}

export function getEntriesAfterWatermark(
  entries: ChangelogEntry[],
  mark?: ChangelogMark | null
): ChangelogEntry[] {
  if (!entries.length) return [];
  if (!mark || (!mark.version && !mark.date)) return entries;
  const markVersion = String(mark.version || '').replace(/^v/i, '');
  if (markVersion) {
    const index = entries.findIndex(
      (entry) => String(entry.version || '').replace(/^v/i, '') === markVersion
    );
    if (index >= 0) return entries.slice(0, index);
  }
  if (mark.date) {
    const markDate = parseChangelogDate(mark.date);
    if (markDate) {
      return entries.filter((entry) => parseChangelogDate(entry.date) > markDate);
    }
  }
  return [];
}

export function buildChangelogWatermark(
  frontendLatest?: ChangelogEntry | null,
  serverLatest?: ChangelogEntry | null
): ChangelogWatermark {
  return {
    frontend: entryToMark(frontendLatest),
    server: entryToMark(serverLatest),
    capturedAt: new Date().toISOString()
  };
}

export function buildAggregatedChangelog(
  frontendEntries: ChangelogEntry[],
  serverEntries: ChangelogEntry[]
): string {
  const buildGroup = (title: string, entries: ChangelogEntry[]) => {
    if (!entries.length) return '';
    const latest = entries[0];
    const oldest = entries[entries.length - 1];
    const range =
      latest.tag === oldest.tag ? latest.tag : `${latest.tag} → ${oldest.tag}`;
    const lines = [`# ${title}（${range}）`];
    entries.forEach((entry) => {
      lines.push('');
      lines.push(`## ${entry.tag}${entry.date ? ` · ${entry.date}` : ''}`);
      lines.push('');
      lines.push(entry.body.trim());
    });
    return lines.join('\n');
  };
  return [
    buildGroup('前端更新', frontendEntries),
    buildGroup('后端更新', serverEntries)
  ]
    .filter(Boolean)
    .join('\n\n---\n\n');
}

export function compareReleaseVersions(a: string, b: string): number {
  const parse = (value: string) => {
    const match = String(value || '').match(/(\d+)\.(\d+)\.(\d+)/);
    return match ? match.slice(1).map(Number) : [0, 0, 0];
  };
  const av = parse(a);
  const bv = parse(b);
  for (let i = 0; i < 3; i++) {
    if (av[i] !== bv[i]) return av[i] - bv[i];
  }
  return 0;
}
