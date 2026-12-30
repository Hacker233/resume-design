import http from '../request';

// ============ 统一支付/订单接口 ============

// 获取支付商品列表（membership / coins / source_license）
export const getPayProductsAsync: any = (type?: string) => {
  return http.request({
    url: '/huajian/pay/products',
    method: 'get',
    params: type ? { type } : {}
  });
};

// 创建统一支付订单并获取支付二维码
export const createPayOrderAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/pay/createOrder',
    method: 'post',
    data
  });
};

// 查询订单状态（服务端同步渠道并幂等履约）
export const queryPayOrderAsync: any = (orderNo: string) => {
  return http.request({
    url: '/huajian/pay/queryOrder',
    method: 'get',
    params: { orderNo }
  });
};

// 取消未支付订单
export const cancelPayOrderAsync: any = (orderNo: string) => {
  return http.request({
    url: '/huajian/pay/cancelOrder',
    method: 'post',
    data: { orderNo }
  });
};

// 当前用户订单列表
export const getMyPayOrdersAsync: any = (params: any = {}) => {
  return http.request({
    url: '/huajian/pay/myOrders',
    method: 'get',
    params
  });
};

// 当前用户源码授权记录
export const getMySourceLicensesAsync: any = () => {
  return http.request({
    url: '/huajian/pay/myLicenses',
    method: 'get'
  });
};

// 会员升级抵扣报价
export const getMembershipUpgradeQuoteAsync: any = (productCode: string) => {
  return http.request({
    url: '/huajian/pay/membershipUpgradeQuote',
    method: 'get',
    params: { productCode }
  });
};

// 源码升级抵扣报价
export const getSourceUpgradeQuoteAsync: any = (productCode: string) => {
  return http.request({
    url: '/huajian/pay/sourceUpgradeQuote',
    method: 'get',
    params: { productCode }
  });
};

// 管理员订单列表
export const getAdminPayOrdersAsync: any = (params: any = {}) => {
  return http.request({
    url: '/huajian/pay/admin/orders',
    method: 'get',
    params
  });
};

// 管理员同步订单
export const syncAdminPayOrderAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/pay/admin/syncOrder',
    method: 'post',
    data
  });
};

// 管理员重新发放待发放订单权益
export const retryAdminPayOrderFulfillAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/pay/admin/retryFulfill',
    method: 'post',
    data
  });
};

// 管理员重试退款订单权益回收
export const retryAdminPayOrderRevokeAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/pay/admin/retryRevoke',
    method: 'post',
    data
  });
};

// 管理员退款并回收权益
export const refundAdminPayOrderAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/pay/admin/refundOrder',
    method: 'post',
    data
  });
};

// 新增付费用户
export const paystatsAddAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/paystats/paystatsAdd',
    method: 'post',
    data: data
  });
};

// 查询付费列表
export const getPaystatsListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/paystats/getPaystatsList',
    method: 'get',
    params: params
  });
};

// 删除付费用户
export const paystatsDeleteAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/paystats/paystatsDelete/${id}`,
    method: 'delete'
  });
};

// 修改付费用户
export const paystatsUpdateAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/paystats/paystatsUpdate',
    method: 'put',
    data: data
  });
};

// 查询用户是否付费过，即是否有查看权限
export const userIsPayCodeAsync: any = () => {
  return http.request({
    url: '/huajian/paystats/userIsPayCode',
    method: 'get'
  });
};

// 获取微信支付页面地址
export const getPayURLAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/yiPay/getPayURL',
    method: 'post',
    data: data
  });
};

// 微信支付查询订单信息
export const wxtradeQueryAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/yiPay/tradeQuery',
    method: 'get',
    params: params
  });
};

// 管理员分页查询易支付订单
export const yipayTradeQueryListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/yiPay/yipayTradeQueryList',
    method: 'get',
    params: params
  });
};

// 组织管理员分页查询易支付订单
export const yipayTradeQueryListByOrgAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/yiPay/yipayTradeQueryListByOrg',
    method: 'get',
    params: params
  });
};

// 管理员发起支付宝当面付退款
export const aliPayRefundAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/aliPay/aliPayRefund',
    method: 'post',
    data: data
  });
};

// 管理员同步易支付订单
export const yipayTradeQueryByAdminAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/yiPay/yipayTradeQueryByAdmin',
    method: 'get',
    params: params
  });
};

// 获取易支付页面支付链接
export const yipayGetPayURLAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/yiPay/getPayPageURL',
    method: 'post',
    data: data
  });
};

// 管理员发起易支付退款
export const yipayRefundAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/yiPay/refundByAdmin',
    method: 'post',
    data: data
  });
};
