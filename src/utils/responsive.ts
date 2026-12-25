/**
 * 视口断点工具
 * - 手机：<= 768px
 * - 平板：769px ~ 1024px（与手机一起归为紧凑布局 <= 1024px）
 * - 桌面：> 1024px
 */
export const MOBILE_BREAKPOINT = 768;
export const COMPACT_BREAKPOINT = 1024;

export const getViewportWidth = (): number => {
  return typeof window === 'undefined' ? 0 : window.innerWidth;
};

export const isMobileViewport = (width: number = getViewportWidth()): boolean => {
  return width > 0 && width <= MOBILE_BREAKPOINT;
};

export const isCompactViewport = (width: number = getViewportWidth()): boolean => {
  return width > 0 && width <= COMPACT_BREAKPOINT;
};
