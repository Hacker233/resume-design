import Request from './index';
import { AxiosResponse } from 'axios';
import CONFIG from '@/config/index';
import appStore from '@/store';
import LoginDialog from '@/components/LoginDialog/LoginDialog';
import { ElMessage } from 'element-plus';

const handleUnauthorized = () => {
  const { saveToken } = appStore.useTokenStore;
  const { saveUserInfo } = appStore.useUserInfoStore;
  const { setUuid } = appStore.useRefreshStore;

  saveToken(''); // 清除token
  saveUserInfo(''); // 清除用户信息
  appStore.useMembershipStore?.saveMembershipInfo(''); // 清除会员信息，避免登录态失效后仍显示会员
  setUuid(); // 全局刷新
  LoginDialog(true); // 显示登录对话框
};

const http: any = new Request({
  baseURL: CONFIG.serverAddress,
  timeout: 1000 * 60 * 5,
  interceptors: {
    requestInterceptors: (config) => {
      config.validateStatus = (status) => {
        if (status === 401) {
          handleUnauthorized();
        }
        return status >= 200 && status < 400;
      };
      // 重要：如果是 FormData，不要设置 Content-Type
      if (config.data instanceof FormData) {
        // 删除可能存在的 Content-Type，让浏览器自动设置
        if (config.headers) {
          delete config.headers['Content-Type'];
        }
      }
      return config;
    },
    responseInterceptors: (response: AxiosResponse) => {
      return response;
    },
    responseInterceptorsCatch: async (error: any) => {
      // 错误处理
      // 跳过取消请求的错误提示（axios 取消可能是 'canceled' 也可能是 'aborted'）
      if (error.message === 'canceled' || error.code === 'ERR_CANCELED' || error.name === 'CanceledError') {
        return Promise.reject(error);
      }

      const status = error.response?.status;
      const errorMessages: Record<number, string> = {
        400: '请求错误(400)',
        401: '请登录网站',
        403: '拒绝访问(403)',
        404: '请求出错(404)',
        408: '请求超时(408)',
        500: '服务器错误(500)',
        501: '服务未实现(501)',
        502: '网络错误(502)',
        503: '服务不可用(503)',
        504: '网络超时(504)',
        505: 'HTTP版本不受支持(505)'
      };

      // 当 responseType 为 blob 时，错误响应体是 Blob，需要先读取文本再解析 JSON 中的 message
      const parseServerMessage = async (data: any): Promise<string> => {
        if (!data) return '';
        if (typeof data === 'string') {
          try {
            const parsed = JSON.parse(data);
            return typeof parsed?.message === 'string' ? parsed.message : data;
          } catch {
            return data;
          }
        }
        if (typeof Blob !== 'undefined' && data instanceof Blob) {
          try {
            const text = await data.text();
            if (!text) return '';
            try {
              const parsed = JSON.parse(text);
              return typeof parsed?.message === 'string' ? parsed.message : text;
            } catch {
              return text;
            }
          } catch {
            return '';
          }
        }
        if (typeof data?.message === 'string') return data.message;
        return '';
      };

      let errorMessage = '';
      if (status) {
        const serverMessage = await parseServerMessage(error.response?.data);
        // 检查是否是"您有正在进行的诊断任务"错误，如果是则不显示错误提示
        if (serverMessage && serverMessage.includes('您有正在进行的诊断任务')) {
          // 这个错误由组件自己处理，不显示全局错误提示
          console.error('请求错误:', error);
          return Promise.reject(error);
        }

        errorMessage = errorMessages[status as number] || `连接出错(${status || '服务端错误'})!`;

        // 添加具体错误信息
        if (serverMessage) {
          errorMessage += `: ${serverMessage}`;
          // 把解析出的服务端错误信息写入 error.message，便于调用方直接提示
          try {
            error.message = serverMessage;
          } catch {
            // ignore
          }
        }

        // 网络错误特殊处理
        if (error.message === 'Network Error') {
          errorMessage = '网络连接异常，请检查网络设置';
        }

        console.error('请求错误:', error);
        ElMessage.error({
          message: errorMessage,
          duration: 5000,
          showClose: true
        });
      } else {
        // 非HTTP状态错误
        errorMessage = error.message || '请求发生未知错误';
        ElMessage.error({
          message: errorMessage,
          duration: 5000,
          showClose: true
        });
      }

      return Promise.reject(error);
    }
  }
});

/**
 * 流式请求方法
 * @param url 请求地址
 * @param data 请求数据
 * @param onMessage 接收到数据时的回调
 * @param onError 发生错误时的回调
 * @returns AbortController 用于取消请求
 */
http.streamRequest = (
  url: string,
  data: any,
  onMessage: (chunk: string | object) => void,
  onError: (error: any) => void,
  onComplete?: () => void // 新增完成回调
): AbortController => {
  const controller = new AbortController();
  const signal = controller.signal;

  // 动态设置请求头
  const headers: Record<string, string> = {
    Authorization: `${appStore.useTokenStore.token}`
  };

  // 判断数据类型，FormData不需要设置Content-Type（浏览器会自动添加）
  let body: BodyInit;
  if (data instanceof FormData) {
    body = data;
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(data);
  }

  fetch(`${CONFIG.serverAddress}${url}`, {
    method: 'POST',
    headers,
    body,
    signal
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              onComplete?.(); // 流式传输结束时触发完成回调
              break;
            }
            const chunk = decoder.decode(value);
            onMessage(chunk);
          }
        } catch (error) {
          onError(error);
        }
      }
    })
    .catch((error) => {
      onError(error);
    });

  return controller;
};

export default http;
