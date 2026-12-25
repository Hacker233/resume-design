import { getIntegralPayNumberAsync } from '@/http/api/common';

// 根据类型查询所需要的简币数
export const getIntegralPayNumber = (integralPayType: string) => {
  return new Promise(async (resolve) => {
    const params = {
      integralPayType: integralPayType
    };
    const data = await getIntegralPayNumberAsync(params);
    resolve(data.data.integral_pay_num);
  });
};
