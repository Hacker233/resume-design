export interface SharePosterDimension {
  label: string;
  score: number;
  max: number;
  hint?: string;
}

export interface SharePosterData {
  badge: string;
  title: string;
  subtitle?: string;
  score: number;
  scoreMax: number;
  grade?: string;
  dimensions: SharePosterDimension[];
  highlights?: string[];
  suggestions?: string[];
  footerNote?: string;
  url?: string;
}

const W = 720;
const SCALE = 2;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const chars = Array.from(String(text || ''));
  const lines: string[] = [];
  let current = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(current);
      current = '';
      continue;
    }
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length === maxLines && chars.length && lines.join('').length < chars.join('').length) {
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
  }
  return lines;
}

function parseScore(value: number | string): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function renderSharePoster(data: SharePosterData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const pad = 44;
  const contentW = W - pad * 2;
  const headerH = 236;
  const fontFamily =
    '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Helvetica Neue", Arial, sans-serif';

  // ---------- 预计算高度 ----------
  const score = parseScore(data.score);
  const scoreMax = Number(data.scoreMax) || 10;
  const ratio = Math.max(0, Math.min(1, score / scoreMax));
  const scoreColor =
    ratio >= 0.8 ? '#10b981' : ratio >= 0.6 ? '#f59e0b' : '#ef4444';

  ctx.font = `bold 26px ${fontFamily}`;
  const titleLines = wrapLines(ctx, data.title, 380, 2);
  ctx.font = `18px ${fontFamily}`;
  const subtitleLines = data.subtitle ? wrapLines(ctx, data.subtitle, 380, 2) : [];

  const dims = data.dimensions || [];
  const dimsH = 44 + dims.length * 54 + 10;

  const highlightLines: string[][] = [];
  for (const item of (data.highlights || []).slice(0, 3)) {
    ctx.font = `17px ${fontFamily}`;
    highlightLines.push(wrapLines(ctx, item, contentW - 26, 2));
  }
  const highlightsH =
    highlightLines.length > 0
      ? 40 + highlightLines.reduce((sum, lines) => sum + lines.length * 28 + 10, 0)
      : 0;

  const suggestionLines: string[][] = [];
  for (const item of (data.suggestions || []).slice(0, 4)) {
    ctx.font = `17px ${fontFamily}`;
    suggestionLines.push(wrapLines(ctx, item, contentW - 26, 2));
  }
  const suggestionsH =
    suggestionLines.length > 0
      ? 40 + suggestionLines.reduce((sum, lines) => sum + lines.length * 28 + 10, 0)
      : 0;

  const bodyTop = headerH - 28;
  const bodyH = 30 + dimsH + highlightsH + suggestionsH + 24;
  const footerH = 96;
  const H = bodyTop + bodyH + footerH;

  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  ctx.scale(SCALE, SCALE);

  // ---------- 背景与头部 ----------
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  const gradient = ctx.createLinearGradient(0, 0, W, headerH);
  gradient.addColorStop(0, '#4f46e5');
  gradient.addColorStop(0.55, '#7c3aed');
  gradient.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, headerH);

  // 装饰圆
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(W - 60, 20, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(80, headerH + 10, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // 顶部 badge 与品牌
  ctx.textBaseline = 'middle';
  ctx.font = `600 17px ${fontFamily}`;
  const badgeText = data.badge || 'AI 简历诊断';
  const badgeW = ctx.measureText(badgeText).width + 28;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, pad, 34, badgeW, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(badgeText, pad + 14, 52);

  ctx.textAlign = 'right';
  ctx.font = `600 17px ${fontFamily}`;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('猫步简历 · maobucv.com', W - pad, 52);

  // 标题与副标题
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `bold 30px ${fontFamily}`;
  ctx.fillStyle = '#ffffff';
  let headerTextY = 88;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, pad, headerTextY);
    headerTextY += 38;
  }
  ctx.font = `17px ${fontFamily}`;
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  for (const line of subtitleLines.slice(0, 2)) {
    ctx.fillText(line, pad, headerTextY + 4);
    headerTextY += 25;
  }

  // 评分圆环（右侧）
  const cx = W - pad - 72;
  const cy = 126;
  const radius = 58;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#fde68a';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
  ctx.stroke();
  ctx.lineCap = 'butt';

  const scoreText = Number.isInteger(score) ? String(score) : score.toFixed(1);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 44px ${fontFamily}`;
  ctx.fillText(scoreText, cx, cy - 6);
  ctx.font = `600 14px ${fontFamily}`;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(`/ ${scoreMax}`, cx, cy + 30);
  if (data.grade) {
    ctx.font = `600 15px ${fontFamily}`;
    ctx.fillStyle = '#fde68a';
    ctx.fillText(data.grade, cx, cy + radius + 11);
  }

  // ---------- 白色内容区 ----------
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 0, bodyTop, W, H - bodyTop, 30);
  ctx.fill();

  let y = bodyTop + 34;

  // 评估维度
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#111827';
  ctx.font = `bold 22px ${fontFamily}`;
  ctx.fillText('评估维度', pad, y);
  y += 40;

  for (const dim of dims) {
    const dimScore = parseScore(dim.score);
    const dimMax = Number(dim.max) || 100;
    const dimRatio = Math.max(0, Math.min(1, dimScore / dimMax));
    ctx.font = `600 17px ${fontFamily}`;
    ctx.fillStyle = '#374151';
    ctx.textAlign = 'left';
    ctx.fillText(dim.label, pad, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4f46e5';
    ctx.fillText(`${dimScore} / ${dimMax}`, W - pad, y);
    if (dim.hint) {
      ctx.textAlign = 'left';
      ctx.font = `13px ${fontFamily}`;
      ctx.fillStyle = '#9ca3af';
      ctx.fillText(dim.hint, pad + 120, y + 3);
    }
    y += 26;
    ctx.fillStyle = '#e5e7eb';
    roundRect(ctx, pad, y, contentW, 10, 5);
    ctx.fill();
    ctx.fillStyle =
      dimRatio >= 0.8 ? '#10b981' : dimRatio >= 0.6 ? '#f59e0b' : '#ef4444';
    roundRect(ctx, pad, y, Math.max(10, contentW * dimRatio), 10, 5);
    ctx.fill();
    y += 28;
  }
  y += 10;

  // 亮点
  if (highlightLines.length) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#111827';
    ctx.font = `bold 22px ${fontFamily}`;
    ctx.fillText('优势亮点', pad, y);
    y += 38;
    for (const lines of highlightLines) {
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(pad + 6, y + 11, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#374151';
      ctx.font = `17px ${fontFamily}`;
      for (const line of lines) {
        ctx.fillText(line, pad + 22, y);
        y += 28;
      }
      y += 10;
    }
  }

  // 改进建议
  if (suggestionLines.length) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#111827';
    ctx.font = `bold 22px ${fontFamily}`;
    ctx.fillText('优先改进', pad, y);
    y += 38;
    for (const lines of suggestionLines) {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(pad + 6, y + 11, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#374151';
      ctx.font = `17px ${fontFamily}`;
      for (const line of lines) {
        ctx.fillText(line, pad + 22, y);
        y += 28;
      }
      y += 10;
    }
  }

  // ---------- 底部 ----------
  const footerY = H - footerH + 8;
  ctx.strokeStyle = '#eef2f7';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, footerY);
  ctx.lineTo(W - pad, footerY);
  ctx.stroke();

  // 品牌标识
  const brandGradient = ctx.createLinearGradient(pad, footerY + 18, pad + 34, footerY + 52);
  brandGradient.addColorStop(0, '#10b981');
  brandGradient.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = brandGradient;
  roundRect(ctx, pad, footerY + 20, 32, 32, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 17px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('猫', pad + 16, footerY + 37);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#111827';
  ctx.font = `bold 19px ${fontFamily}`;
  ctx.fillText('猫步简历 · AI 简历诊断', pad + 44, footerY + 22);
  ctx.fillStyle = '#6b7280';
  ctx.font = `14px ${fontFamily}`;
  ctx.fillText(
    data.footerNote || '上传或粘贴简历，免费获取 AI 简历评分与优化建议',
    pad + 44,
    footerY + 47
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#059669';
  ctx.font = `600 15px ${fontFamily}`;
  ctx.fillText(data.url || 'maobucv.com/aiDiagnosticCV', W - pad, footerY + 34);

  return canvas;
}

export function buildPosterShareText(data: SharePosterData): string {
  const lines: string[] = [];
  lines.push(`【${data.badge}】${data.title}`);
  lines.push(`综合评分：${data.score}/${data.scoreMax}${data.grade ? `（${data.grade}）` : ''}`);
  if (data.highlights?.length) {
    lines.push(`优势：${data.highlights.slice(0, 2).join('；')}`);
  }
  if (data.suggestions?.length) {
    lines.push(`改进：${data.suggestions.slice(0, 2).join('；')}`);
  }
  lines.push(`免费体验：https://maobucv.com/aiDiagnosticCV`);
  return lines.join('\n');
}
