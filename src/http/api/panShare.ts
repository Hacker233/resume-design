import http from '../request';

// 查询网盘资源分类列表
export const panShareCategroyListAsync: any = () => {
  return http.request({
    url: '/huajian/common/panShareCategroyList',
    method: 'get'
  });
};

// 查询所有标签列表
export const getPanShareTagsListAsync: any = () => {
  return http.request({
    url: '/huajian/common/getPanShareTagsList',
    method: 'get'
  });
};

// 查询网盘分享列表，不查询详细信息
export const getPanShareListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/common/getPanShareList',
    method: 'get',
    params: params
  });
};

// 用户查询单个网盘资源，不带下载链接
export const getPanShareDetailByIdAsync: any = (params: any) => {
  return http.request({
    url: `/huajian/common/getPanShareDetailById/${params.id}`,
    method: 'get'
  });
};

// 获取网盘资源下载链接
export const panShareDownloadUrlAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/panShare/panShareDownloadUrl/${id}`,
    method: 'get'
  });
};
