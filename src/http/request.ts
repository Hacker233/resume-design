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


// 请求错误提示去重：后端不可用时多个并发请求只提示一次
const recentErrorToastMap = new Map<string, number>();
const showErrorToastOnce = (message: string, key: string, interval = 3000) => {
  const now = Date.now();
  for (const [cacheKey, time] of recentErrorToastMap.entries()) {
    if (now - time > 60000) recentErrorToastMap.delete(cacheKey);
  }
  const last = recentErrorToastMap.get(key) || 0;
  if (now - last < interval) return;
  recentErrorToastMap.set(key, now);
  ElMessage.error({
    message,
    duration: 5000,
    showClose: true,
    grouping: true
  });
};

const sanitizeServerMessage = (value: string) => {
  const text = String(value || '').trim();
  if (!text) return '';
  if (/^<!doctype|<html|<head|<body/i.test(text)) return '';
  return text.slice(0, 200);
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
      // 跳过取消请求的错误提示
      if (
        error?.message === 'canceled' ||
        error?.code === 'ERR_CANCELED' ||
        error?.name === 'CanceledError'
      ) {
        return Promise.reject(error);
      }

      const status = error?.response?.status;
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
            return sanitizeServerMessage(
              typeof parsed?.message === 'string' ? parsed.message : data
            );
          } catch {
            return sanitizeServerMessage(data);
          }
        }
        if (typeof Blob !== 'undefined' && data instanceof Blob) {
          try {
            const text = await data.text();
            if (!text) return '';
            try {
              const parsed = JSON.parse(text);
              return sanitizeServerMessage(
                typeof parsed?.message === 'string' ? parsed.message : text
              );
            } catch {
              return sanitizeServerMessage(text);
            }
          } catch {
            return '';
          }
        }
        if (typeof data?.message === 'string') {
          return sanitizeServerMessage(data.message);
        }
        return '';
      };

      const rawMessage = String(error?.message || '');
      const isTimeout =
        error?.code === 'ETIMEDOUT' ||
        error?.code === 'ECONNABORTED' ||
        /timeout of \d+ms exceeded|timeout/i.test(rawMessage);
      const isNetworkError =
        !error?.response &&
        !isTimeout &&
        (error?.code === 'ERR_NETWORK' ||
          /network error|networkerror|failed to fetch/i.test(rawMessage));

      // 先统一处理断网 / 后端未启动 / 跨域连接失败等网络层错误
      if (isNetworkError) {
        const offline =
          typeof navigator !== 'undefined' && navigator.onLine === false;
        const message = offline
          ? '当前网络已断开，请检查网络连接后重试'
          : '后端服务暂时不可用，请稍后重试';
        try {
          error.message = message;
          error.isNetworkError = true;
        } catch {
          // ignore
        }
        console.error('网络请求失败:', error);
        showErrorToastOnce(message, offline ? 'offline' : 'network', 4000);
        return Promise.reject(error);
      }

      if (isTimeout) {
        const message = '请求超时，请稍后重试';
        try {
          error.message = message;
          error.isTimeout = true;
        } catch {
          // ignore
        }
        console.error('请求超时:', error);
        showErrorToastOnce(message, 'timeout', 4000);
        return Promise.reject(error);
      }

      if (status) {
        const serverMessage = await parseServerMessage(error.response?.data);
        // 检查是否是"您有正在进行的诊断任务"错误，如果是则不显示错误提示
        if (serverMessage && serverMessage.includes('您有正在进行的诊断任务')) {
          console.error('请求错误:', error);
          return Promise.reject(error);
        }

        let errorMessage =
          errorMessages[status as number] ||
          `连接出错(${status || '服务端错误'})!`;

        if (serverMessage) {
          errorMessage += `: ${serverMessage}`;
          try {
            error.message = serverMessage;
          } catch {
            // ignore
          }
        } else {
          try {
            error.message = errorMessage;
          } catch {
            // ignore
          }
        }

        console.error('请求错误:', error);
        // 401 由登录弹窗引导用户处理，避免同时叠加错误提示
        if (status !== 401) {
          showErrorToastOnce(
            errorMessage,
            `http:${status}:${serverMessage || ''}`,
            2500
          );
        }
      } else {
        const errorMessage = rawMessage || '请求发生未知错误';
        try {
          error.message = errorMessage;
        } catch {
          // ignore
        }
        showErrorToastOnce(errorMessage, `unknown:${errorMessage}`, 3000);
      }

      return Promise.reject(error);
    }
  }
});

const readFetchErrorMessage = async (response: any): Promise<string> => {
  let message = `请求失败（${response.status}）`;
  try {
    const text = await response.text();
    if (text) {
      try {
        const body = JSON.parse(text);
        const rawMessage =
          body?.message ?? body?.msg ?? body?.error ?? body?.data?.message;
        if (typeof rawMessage === 'string' && rawMessage.trim()) {
          message = rawMessage.trim();
        } else if (Array.isArray(rawMessage) && rawMessage.length) {
          message = rawMessage.join('；');
        }
      } catch {
        message = text.slice(0, 200) || message;
      }
    }
  } catch {
    // ignore
  }
  return message;
};

/**
 * 流式请求方法（兼容原有按行回调）
 * 修复点：UTF-8 流式解码、跨 chunk 行缓冲、非 2xx 错误解析、取消不触发错误
 */
http.streamRequest = (
  url: string,
  data: any,
  onMessage: (chunk: string) => void,
  onError: (error: any) => void,
  onComplete?: () => void
): AbortController => {
  const controller = new AbortController();
  const signal = controller.signal;
  const headers: Record<string, string> = {
    Authorization: `${appStore.useTokenStore.token}`
  };
  let body: BodyInit;
  if (data instanceof FormData) {
    body = data;
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(data);
  }

  let finished = false;
  let idleTimer: any = null;
  const idleMs = 180000;
  const clearTimer = () => {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  };
  const fail = (error: any, force = false) => {
    if (finished) return;
    if (signal.aborted && !force) return;
    finished = true;
    clearTimer();
    onError?.(error);
  };
  const resetTimer = () => {
    clearTimer();
    idleTimer = setTimeout(() => {
      fail(new Error('AI 请求超时，请稍后重试'), true);
      controller.abort();
    }, idleMs);
  };
  resetTimer();

  fetch(`${CONFIG.serverAddress}${url}`, {
    method: 'POST',
    headers,
    body,
    signal
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await readFetchErrorMessage(response));
      }
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('当前浏览器不支持流式响应');
      }
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        resetTimer();
        buffer += decoder.decode(value, { stream: true });
        let lineEnd = buffer.indexOf('\n');
        while (lineEnd >= 0) {
          const line = buffer.slice(0, lineEnd) + '\n';
          buffer = buffer.slice(lineEnd + 1);
          try {
            onMessage?.(line);
          } catch (error) {
            console.error('处理流式数据失败:', error);
          }
          lineEnd = buffer.indexOf('\n');
        }
      }
      buffer += decoder.decode();
      if (buffer.trim()) {
        try {
          onMessage?.(buffer);
        } catch (error) {
          console.error('处理流式数据失败:', error);
        }
      }
      if (finished) return;
      finished = true;
      clearTimer();
      onComplete?.();
    })
    .catch((error) => {
      if (finished) {
        clearTimer();
        return;
      }
      if (signal.aborted) {
        finished = true;
        clearTimer();
        return;
      }
      fail(error);
    });

  return controller;
};

/**
 * SSE 事件流请求方法：按完整 SSE event 解析，返回结构化事件
 * 事件协议：{ type: 'progress' | 'chunk' | 'complete' | 'error', ... }
 */
http.sseRequest = (
  url: string,
  data: any,
  handlers: {
    onEvent?: (event: any, eventName?: string) => void;
    onError?: (error: any) => void;
    onComplete?: () => void;
  } = {},
  idleMs = 180000,
  method: 'GET' | 'POST' = 'POST'
): AbortController => {
  const { onEvent, onError, onComplete } = handlers;
  const controller = new AbortController();
  const signal = controller.signal;
  const headers: Record<string, string> = {
    Authorization: `${appStore.useTokenStore.token}`,
    Accept: 'text/event-stream'
  };
  let body: BodyInit | undefined;
  if (method !== 'GET') {
    if (data instanceof FormData) {
      body = data;
    } else {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(data);
    }
  }

  let finished = false;
  let receivedComplete = false;
  let idleTimer: any = null;
  const clearTimer = () => {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  };
  const fail = (error: any, force = false) => {
    if (finished) return;
    if (signal.aborted && !force) return;
    finished = true;
    clearTimer();
    onError?.(error);
  };
  const resetTimer = () => {
    clearTimer();
    idleTimer = setTimeout(() => {
      fail(new Error('AI 生成超时，请稍后重试'), true);
      controller.abort();
    }, idleMs);
  };
  resetTimer();

  const fetchOptions: any = {
    method,
    headers,
    signal
  };
  if (method !== 'GET') {
    fetchOptions.body = body;
  }
  fetch(`${CONFIG.serverAddress}${url}`, fetchOptions)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(await readFetchErrorMessage(response));
      }
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('当前浏览器不支持流式响应');
      }
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let eventName = '';
      let dataLines: string[] = [];

      const dispatchEvent = (name: string, rawData: string) => {
        if (!rawData || rawData.trim() === '' || rawData.trim() === '[DONE]') {
          return;
        }
        let payload: any;
        try {
          payload = JSON.parse(rawData);
        } catch {
          payload = rawData;
        }
        if (
          payload &&
          typeof payload === 'object' &&
          !Array.isArray(payload) &&
          payload.type === undefined &&
          payload.data &&
          typeof payload.data === 'object' &&
          typeof payload.data.type === 'string'
        ) {
          // 兼容后端全局 TransformInterceptor 对 SSE 消息的 { data: message } 包装
          payload = payload.data;
        }
        let event: any;
        if (
          payload &&
          typeof payload === 'object' &&
          !Array.isArray(payload) &&
          typeof payload.type === 'string'
        ) {
          event = payload;
        } else {
          const fallbackType =
            name ||
            (payload &&
            typeof payload === 'object' &&
            typeof payload.status === 'string'
              ? payload.status
              : 'message');
          event = { type: fallbackType, data: payload };
        }
        if (name === 'error' && event.type !== 'error') {
          event = {
            ...event,
            type: 'error',
            message:
              event.message ||
              (typeof payload === 'string' ? payload : 'AI 服务返回错误')
          };
        }
        if (event.type === 'error') {
          fail(new Error(event.message || 'AI 生成失败'), true);
          controller.abort();
          return;
        }
        if (event.type === 'complete') {
          receivedComplete = true;
        }
        try {
          onEvent?.(event, name);
        } catch (error) {
          console.error('处理 SSE 事件失败:', error);
        }
      };

      const flushBlock = () => {
        if (!dataLines.length) {
          eventName = '';
          return;
        }
        const raw = dataLines.join('\n');
        const name = eventName;
        eventName = '';
        dataLines = [];
        dispatchEvent(name, raw);
      };

      const processLine = (rawLine: string) => {
        const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
        if (line === '') {
          flushBlock();
          return;
        }
        if (line.startsWith(':')) return;
        const colonIndex = line.indexOf(':');
        const field = colonIndex === -1 ? line : line.slice(0, colonIndex);
        let value = colonIndex === -1 ? '' : line.slice(colonIndex + 1);
        if (value.startsWith(' ')) value = value.slice(1);
        if (field === 'event') {
          eventName = value;
        } else if (field === 'data') {
          dataLines.push(value);
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        resetTimer();
        buffer += decoder.decode(value, { stream: true });
        let lineEnd = buffer.indexOf('\n');
        while (lineEnd >= 0) {
          const line = buffer.slice(0, lineEnd);
          buffer = buffer.slice(lineEnd + 1);
          processLine(line);
          if (finished) {
            try {
              await reader.cancel();
            } catch {
              // ignore
            }
            return;
          }
          lineEnd = buffer.indexOf('\n');
        }
      }
      buffer += decoder.decode();
      if (buffer.trim()) {
        processLine(buffer);
      }
      flushBlock();
      if (finished) return;
      if (!receivedComplete) {
        fail(new Error('生成连接已中断，请重试'), true);
        return;
      }
      finished = true;
      clearTimer();
      onComplete?.();
    })
    .catch((error) => {
      if (finished) {
        clearTimer();
        return;
      }
      if (signal.aborted) {
        finished = true;
        clearTimer();
        return;
      }
      fail(error);
    });

  return controller;
};

export default http;
