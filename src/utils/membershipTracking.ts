// 会员转化埋点：统一通过 CustomEvent / dataLayer 派发，接入第三方统计时只需监听 membership:track
// 不包含任何敏感信息（密码 / token / 手机号等）
export function trackMembershipEvent(event: string, payload: Record<string, any> = {}) {
  if (typeof window === 'undefined') return;
  const detail = {
    event: `membership_${event}`,
    timestamp: Date.now(),
    ...payload
  };
  try {
    window.dispatchEvent(new CustomEvent('membership:track', { detail }));
    const dataLayer = (window as any).dataLayer;
    if (Array.isArray(dataLayer)) {
      dataLayer.push(detail);
    }
    if (import.meta.env.DEV) {
      console.debug('[membership:track]', detail);
    }
  } catch (error) {
    // 埋点失败不影响业务流程
  }
}
