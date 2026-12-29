import http from '../request';

// 查询软件分类
export const getSoftCategoryListAsync: any = () => {
  return http.request({
    url: '/huajian/common/getSoftCategoryList',
    method: 'get'
  });
};

// 用户查询软件列表
export const getSoftShareCardListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/common/getSoftShareCardList',
    method: 'get',
    params: params
  });
};

// 用户查询单个软件资源，不带下载链接
export const getSoftDetailByIdAsync: any = (params: any) => {
  return http.request({
    url: `/huajian/common/getSoftDetailById/${params.id}`,
    method: 'get'
  });
};

// 获取软件下载链接
export const softDownloadUrl: any = (id: string) => {
  return http.request({
    url: `/huajian/softShare/softDownloadUrl/${id}`,
    method: 'get'
  });
};
