import { ref } from 'vue';
import { trackMembershipEvent } from './membershipTracking';

export interface MembershipPaywallOptions {
  /** 触发来源，用于埋点与场景文案 */
  source?: string;
  title?: string;
  description?: string;
  benefits?: string[];
  /** 预选套餐，例如 yearly / lifetime */
  preferredPlan?: string;
  /** 支付成功后的继续操作 */
  onSuccess?: () => void | Promise<void>;
}

const visible = ref(false);
const options = ref<MembershipPaywallOptions | null>(null);

export function openMembershipPaywall(paywallOptions: MembershipPaywallOptions = {}) {
  options.value = { ...paywallOptions };
  visible.value = true;
  trackMembershipEvent('paywall_open', {
    source: paywallOptions.source || 'unknown',
    preferredPlan: paywallOptions.preferredPlan || ''
  });
}

export function closeMembershipPaywall() {
  visible.value = false;
}

export function useMembershipPaywallState() {
  return { visible, options };
}
