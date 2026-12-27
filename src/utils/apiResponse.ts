/**
 * 统一解析接口响应，兼容历史/不同后端返回结构：
 * 1. { status: 200, message, data } （当前标准结构）
 * 2. { data: { status: 200, message, data } }（旧嵌套结构）
 * 3. AxiosResponse（含 headers/config）
 */
export interface NormalizedApiResponse<T = any> {
  status: number;
  message: string;
  data: T;
}

export function normalizeApiResponse<T = any>(response: any): NormalizedApiResponse<T> {
  if (!response || typeof response !== 'object') {
    return { status: 0, message: '', data: null as T };
  }

  // AxiosResponse
  if (response.headers && response.config) {
    const body = response.data;
    if (body && typeof body === 'object' && ('status' in body || 'data' in body)) {
      return {
        status: Number(body.status ?? response.status ?? 0),
        message: String(body.message ?? ''),
        data: body.data
      };
    }
    return {
      status: Number(response.status ?? 0),
      message: '',
      data: body
    };
  }

  // 旧嵌套结构：{ data: { status, message, data } }
  if (
    response.status === undefined &&
    response.data &&
    typeof response.data === 'object' &&
    'status' in response.data
  ) {
    return {
      status: Number(response.data.status ?? 0),
      message: String(response.data.message ?? ''),
      data: response.data.data
    };
  }

  // 标准结构
  if ('status' in response) {
    return {
      status: Number(response.status ?? 0),
      message: String(response.message ?? ''),
      data: response.data
    };
  }

  // 兜底：旧结构 { data: 业务数据 }
  if ('data' in response) {
    return {
      status: 200,
      message: String(response.message ?? ''),
      data: response.data
    };
  }

  return { status: 0, message: '', data: null as T };
}
