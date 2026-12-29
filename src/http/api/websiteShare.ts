import http from '../request';

// 查询网站分享类型
export const getWebsiteTypeListAsync: any = () => {
  return http.request({
    url: '/huajian/common/getWebsiteTypeList',
    method: 'get'
  });
};

// 查询网站分享分类
export const getWebsiteCategoryListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/common/getWebsiteCategoryList',
    method: 'get',
    params: params
  });
};

// 根据网站类型查询出所有网站列表
export const getWebsiteListByTypeAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/common/getWebsiteListByType',
    method: 'get',
    params: params
  });
};

// 根据id查询网站详细信息
export const getWebsiteInfoAsync: any = (params: any) => {
  return http.request({
    url: `/huajian/common/getWebsiteInfo/${params.id}`,
    method: 'get'
  });
};

// 根据网站类型和分类查询出网站列表
export const getWebsiteListByTypeAndCategoryAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/common/getWebsiteListByTypeAndCategory',
    method: 'get',
    params: params
  });
};

// 网站浏览量+1
export const addWebsiteViewByIdAsync: any = (params: any) => {
  return http.request({
    url: `/huajian/common/addWebsiteViewById/${params.id}`,
    method: 'get'
  });
};
