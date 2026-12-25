// 简历字体统一追加韩文字体兜底，避免 Linux / 服务端无韩文字体时 PDF 导出缺字
const RESUME_FALLBACK_FONTS = "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";

/**
 * 返回带韩文兜底的完整 font-family
 * 选择的中文字体优先，未覆盖的韩文字符回退到项目内置的 Noto Sans KR
 */
export const getResumeFontFamily = (fontFamily?: string) => {
  const primary = fontFamily?.trim() || '微软雅黑';
  if (primary.includes('Noto Sans KR')) return primary;
  return `${primary}, ${RESUME_FALLBACK_FONTS}`;
};
