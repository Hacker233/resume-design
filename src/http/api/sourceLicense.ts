import http from '../request';

// ==================== 用户端 ====================
export const getMySourceLicenseAsync: any = () => {
  return http.request({
    url: '/huajian/source-license/my',
    method: 'get'
  });
};

// ==================== 管理端：源码授权 ====================
export const getSourceLicensesAsync: any = (params: any = {}) => {
  return http.request({
    url: '/huajian/source-license/admin/licenses',
    method: 'get',
    params
  });
};

export const lookupSourceLicenseUserAsync: any = (email: string) => {
  return http.request({
    url: '/huajian/source-license/admin/user-lookup',
    method: 'get',
    params: { email }
  });
};

export const createSourceLicenseAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/source-license/admin/licenses',
    method: 'post',
    data
  });
};

export const updateSourceLicenseAsync: any = (id: string, data: any) => {
  return http.request({
    url: `/huajian/source-license/admin/licenses/${encodeURIComponent(id)}`,
    method: 'put',
    data
  });
};

export const migrateLegacySourceLicensesAsync: any = () => {
  return http.request({
    url: '/huajian/source-license/admin/licenses/migrate-legacy',
    method: 'post'
  });
};

export const sendLatestSourceLicenseAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/source-license/admin/licenses/${encodeURIComponent(id)}/send-latest`,
    method: 'post'
  });
};

// ==================== 管理端：版本发布与邮件 ====================
export const uploadSourcePackageAsync: any = (formData: FormData) => {
  return http.request({
    url: '/huajian/source-license/admin/upload-package',
    method: 'post',
    data: formData
  });
};

export const getSourceReleasesAsync: any = (params: any = {}) => {
  return http.request({
    url: '/huajian/source-license/admin/releases',
    method: 'get',
    params
  });
};

export const getSourceReleaseContextAsync: any = () => {
  return http.request({
    url: '/huajian/source-license/admin/release-context',
    method: 'get'
  });
};

export const createSourceReleaseAsync: any = (data: any) => {
  return http.request({
    url: '/huajian/source-license/admin/releases',
    method: 'post',
    data
  });
};

export const updateSourceReleaseAsync: any = (id: string, data: any) => {
  return http.request({
    url: `/huajian/source-license/admin/releases/${encodeURIComponent(id)}`,
    method: 'put',
    data
  });
};

export const deleteSourceReleaseAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/source-license/admin/releases/${encodeURIComponent(id)}`,
    method: 'delete'
  });
};

export const getSourceReleaseRecipientsAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/source-license/admin/releases/${encodeURIComponent(id)}/recipients`,
    method: 'get'
  });
};

export const sendSourceReleaseTestEmailAsync: any = (id: string, data: any) => {
  return http.request({
    url: `/huajian/source-license/admin/releases/${encodeURIComponent(id)}/test-email`,
    method: 'post',
    data
  });
};

export const sendSourceReleaseAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/source-license/admin/releases/${encodeURIComponent(id)}/send`,
    method: 'post'
  });
};

export const retrySourceReleaseAsync: any = (id: string) => {
  return http.request({
    url: `/huajian/source-license/admin/releases/${encodeURIComponent(id)}/retry`,
    method: 'post'
  });
};

export const getSourceReleaseLogsAsync: any = (id: string, params: any = {}) => {
  return http.request({
    url: `/huajian/source-license/admin/releases/${encodeURIComponent(id)}/logs`,
    method: 'get',
    params
  });
};
