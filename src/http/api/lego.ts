import http from '../request';

// 用户查询个人单个积木数据
export const getLegoUserResumeByIdAsync: any = (params: { id: any }) => {
  return http.request({
    url: `/huajian/lego/legoUserResumeById/${params.id}`,
    method: 'get'
  });
};

// 新增积木分类
export const addLegoCategoryAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/legoCategory/legoCategoryAdd',
    method: 'post',
    data: data
  });
};

// 查询积木分类列表
export const getLegoCategoryListAsync: any = () => {
  return http.request({
    url: '/huajian/legoCategory/getLegoCategoryList',
    method: 'get'
  });
};

// 修改积木分类
export const legoCategoryUpdateAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/legoCategory/legoCategoryUpdate',
    method: 'put',
    data: data
  });
};

// 删除积木分类
export const legoCategoryDeleteAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/legoCategory/legoCategoryDelete/${id}`,
    method: 'delete'
  });
};

// 管理员查询所有模板列表
export const getLegoTemplateListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/legoTemplate/getLegoTemplateList',
    method: 'get',
    params: params
  });
};

// 管理员删除模板
export const deleteLegoTemplateByAdminAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/legoTemplate/deleteLegoTemplateByAdmin/${id}`,
    method: 'delete'
  });
};

// 管理员审核模板
export const auditTemplateByAdminAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/legoTemplate/auditTemplateByAdmin',
    method: 'post',
    data: data
  });
};

// 管理员查询用户创作列表
export const legoUserResumeListByAdminAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/lego/legoUserResumeListByAdmin',
    method: 'get',
    params: params
  });
};

// 删除个人积木创作模板
export const deleteLegoUserResumeByAdminAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/lego/deleteLegoUserResumeByAdmin',
    method: 'delete',
    params: params
  });
};
