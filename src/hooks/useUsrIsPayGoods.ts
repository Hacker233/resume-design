import { getUserIsPayGoodsAsync } from '@/http/api/integral';
import { normalizeApiResponse } from '@/utils/apiResponse';

/**
 * @description 返回用户是否支付该资源
 */
export const useUserIsPayGoods = async (id: any): Promise<boolean> => {
  const token = localStorage.getItem('token'); // 判断是否登录
  if (!token) return false;
  try {
    const res = normalizeApiResponse(
      await getUserIsPayGoodsAsync({
        integralPayGoodsId: id
      })
    );
    if (res.status === 200) {
      return Boolean(res.data);
    }
    ElMessage.error(res.message || '查询支付状态失败');
    return false;
  } catch (error) {
    return false;
  }
};
