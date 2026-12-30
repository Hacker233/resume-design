import http from '../request';

// 查询模板分类列表
export const getTemplateStyleListAsync: any = () => {
  return http.request({
    url: '/huajian/common/getTemplateCategoryList',
    method: 'get'
  });
};

// 新增分类
export const templateStyleAddAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/template/templateCategoryAdd',
    method: 'post',
    data: data
  });
};

// 修改分类
export const templateStyleUpdateAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/template/templateCategoryUpdate',
    method: 'put',
    data: data
  });
};

// 删除分类
export const templateStyleDeleteAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/template/templateCategoryDelete/${id}`,
    method: 'delete'
  });
};

// 创建或者更新模版
export const templateAddAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createTemplate/templateAdd',
    method: 'post',
    data: data
  });
};

// 通过id查询模版数据
export const getTemplateByIdAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/common/template/${id}`,
    method: 'get'
  });
};

// 查询模板列表
export const templateListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/common/templateList',
    method: 'get',
    params: params
  });
};

// 获取模板工坊 AI 可用模型状态
export const getStudioAiStatusAsync: any = () => {
  return http.request({
    url: '/huajian/createTemplate/studioAiStatus',
    method: 'get'
  });
};

// 使用 AI 生成原创模板设计方案与岗位示例内容
export const generateStudioAiPlanAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createTemplate/studioAiPlan',
    method: 'post',
    data: data
  });
};

// 模板工坊：获取发布能力配置（本地/代理构建、自动部署开关）
export const getStudioPublishConfigAsync: any = () => {
  return http.request({
    url: '/huajian/createTemplate/studioPublishConfig',
    method: 'get'
  });
};

// 模板工坊：发布模板（可选生成全新物料并自动构建部署前端）
export const studioPublishTemplateAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createTemplate/studioPublish',
    method: 'post',
    data
  });
};

// 模板工坊：查询发布/物料构建任务状态
export const getStudioPublishJobAsync: any = (jobId: string) => {
  return http.request({
    url: `/huajian/createTemplate/studioJob/${jobId}`,
    method: 'get'
  });
};

// 模板工坊：最近发布任务列表
export const getStudioPublishJobsAsync: any = (limit = 10) => {
  return http.request({
    url: '/huajian/createTemplate/studioJobs',
    method: 'get',
    params: { limit }
  });
};

// AI 物料工坊：配置与物料类型元数据
export const getMaterialStudioMetaAsync: any = () => {
  return http.request({
    url: '/huajian/createTemplate/materialStudioMeta',
    method: 'get'
  });
};

// AI 物料工坊：生成整套物料统一设计系统
export const generateMaterialSuitePlanAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createTemplate/materialStudioSuitePlan',
    method: 'post',
    data
  });
};

// AI 物料工坊：生成独立物料方案
export const generateMaterialStudioAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createTemplate/materialStudioGenerate',
    method: 'post',
    data
  });
};

// AI 物料工坊：发布物料（自动创建 PR）
export const publishMaterialStudioAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createTemplate/materialStudioPublish',
    method: 'post',
    data
  });
};

// AI 模板生成记录列表
export const getStudioTemplateRecordsAsync: any = (limit = 30) => {
  return http.request({
    url: '/huajian/createTemplate/studioTemplateRecords',
    method: 'get',
    params: { limit }
  });
};

// AI 物料工坊：生成记录列表
export const getMaterialStudioRecordsAsync: any = (limit = 20) => {
  return http.request({
    url: '/huajian/createTemplate/materialStudioRecords',
    method: 'get',
    params: { limit }
  });
};

// AI 物料工坊：生成记录详情
export const getMaterialStudioRecordAsync: any = (recordId: string) => {
  return http.request({
    url: `/huajian/createTemplate/materialStudioRecord/${encodeURIComponent(recordId)}`,
    method: 'get'
  });
};

// AI 物料工坊：删除生成记录
export const deleteMaterialStudioRecordAsync: any = (recordId: string) => {
  return http.request({
    url: `/huajian/createTemplate/materialStudioRecord/${encodeURIComponent(recordId)}`,
    method: 'delete'
  });
};

// AI 物料工坊：从生成记录发布物料
export const publishMaterialStudioRecordAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createTemplate/materialStudioPublishRecord',
    method: 'post',
    data
  });
};

// 删除模板
export const deleteTemplateAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/createTemplate/deleteTemplate/${id}`,
    method: 'delete'
  });
};

// 审核模板
export const auditTemplateAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createTemplate/auditTemplate',
    method: 'post',
    data: data
  });
};

// 保存草稿
export const saveDraftAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createUserTemplate/saveDraft',
    method: 'post',
    data: data
  });
};

// 根据模版id查询用户简历
export const getUsertemplateAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/createUserTemplate/getUsertemplate/${id}`,
    method: 'get'
  });
};

// 用户分页查询个人简历列表
export const getMyResumeListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/createUserTemplate/getMyResumeList',
    method: 'get',
    params: params
  });
};

// 删除个人简历
export const deleteUserResumeAsync: any = (params: { id: any }) => {
  return http.request({
    url: `/huajian/createUserTemplate/deleteUserResume/${params.id}`,
    method: 'delete'
  });
};

// 管理员分页查询用户简历列表
export const getUserResumeListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/createUserTemplate/getUserResumeList',
    method: 'get',
    params: params
  });
};

// 组织管理员分页查询用户简历列表
export const getOrgUserResumeListAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/createUserTemplate/getOrgUserResumeList',
    method: 'get',
    params: params
  });
};

// 根据流水号id查询简历数据
export const getResumeDataBySerialNumberAsync: any = (params: any) => {
  return http.request({
    url: '/huajian/common/getResumeDataBySerialNumber',
    method: 'get',
    params: params
  });
};

// 获取版本历史
export const getVersionHistoryAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createUserTemplate/getVersionHistory',
    method: 'post',
    data: data
  });
};

// 回退版本
export const rollbackVersionAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createUserTemplate/rollbackVersion',
    method: 'post',
    data: data
  });
};

// 清空版本历史
export const clearVersionHistoryAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/createUserTemplate/clearVersionHistory',
    method: 'post',
    data: data
  });
};
