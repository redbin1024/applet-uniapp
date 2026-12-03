/**
 * 客资 AI 分析（移动端）
 *
 * 综合分析：
 *   POST /mp/ai/customer-analysis/{customerId}
 *   POST /mp/ai/customer-analysis/{customerId}/stream
 * 小叮当专家建议（独立分析，缓存与综合分析隔离）：
 *   POST /mp/ai/customer-analysis/{customerId}/expert-advice
 *   POST /mp/ai/customer-analysis/{customerId}/expert-advice/stream
 *
 * 为什么不用 utils/request.js：
 * 该文件在 statusCode=200 且 body.code===401 时既不 resolve 也不 reject，
 * 只清 token 并跳转登录页。本接口首次生成可能耗时 30-60 秒，一旦走到这个分支，
 * 调用方的加载态会永久卡死且没有任何回调能恢复。
 * 所以这里直连 wx.request，自己保证 Promise 必定 settle。
 */
const api = require('../config/api.js');
const {
  ERROR_KIND: SSE_ERROR_KIND,
  supportsChunkedRequest,
  isEndpointMissing,
  openSseStream,
} = require('../utils/sseStream.js');

// 同步接口与管理端保持一致，不放大：超时只代表客户端不再等待，后端多半仍在生成
const TIMEOUT = 60000;

// 流式总等待上限：服务端生成上限 240s、MVC 异步响应上限 250s，客户端至少 260s。
// 心跳只重置 30s 空闲计时，不会把这个总上限无限延长
const STREAM_TOTAL_TIMEOUT = 260000;
const STREAM_REQUEST_TIMEOUT = 270000;

const ERROR_KIND = {
  BUSINESS: 'business',   // HTTP 200，业务码非 0/200（含「该客资正在分析中」）
  AUTH: 'auth',           // 未登录 / 登录过期
  FORBIDDEN: 'forbidden', // 角色不足
  TIMEOUT: 'timeout',     // 客户端超时
  NETWORK: 'network',     // 其他网络失败
  HTTP: 'http',           // 其他 HTTP 异常 / 响应体不可解析
  INCOMPLETE: SSE_ERROR_KIND.INCOMPLETE, // 流已结束但没收到 result
};

function getHeaders() {
  const headers = {
    'content-type': 'application/json',
    'Clientid': '428a8310cd442757ae699df5d894f051',
    'content-language': 'zh_CN',
  };
  const token = wx.getStorageSync('token');
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function streamHeaders() {
  const headers = getHeaders();
  // 建流成功是 text/event-stream；建流前的登录、角色、参数错误仍是普通 JSON
  headers.Accept = 'text/event-stream, application/json';
  return headers;
}

function makeError(kind, message, code) {
  const error = new Error(message);
  error.kind = kind;
  error.code = code;
  return error;
}

function redirectToLogin() {
  wx.removeStorageSync('token');
  wx.redirectTo({ url: '/pages/newLogin/login/login' });
}

/**
 * 唯一的 id 转换入口。长整型 ID 全程按字符串传递，
 * 禁止 Number()/parseInt()/算术运算，否则会丢精度。
 */
function toIdString(value) {
  if (value === undefined || value === null) return '';
  return typeof value === 'string' ? value : String(value);
}

/**
 * 同步分析的公共实现。
 * @param {string|number} customerId 客资 ID（按字符串使用）
 * @param {string} pathSuffix '' | '/expert-advice'
 * @returns {Promise<Object>} 成功 resolve 后端 data 原样返回；
 *                            失败必定 reject(Error)，错误对象带 kind 字段
 */
function requestAnalysis(customerId, pathSuffix) {
  const id = toIdString(customerId);
  if (!id) {
    return Promise.reject(makeError(ERROR_KIND.BUSINESS, '缺少客资标识'));
  }

  let task;
  const promise = new Promise((resolve, reject) => {
    try {
      task = wx.request({
        url: `${api.customerAiAnalysis}/${id}${pathSuffix || ''}`,
        method: 'POST',
        header: getHeaders(),
        timeout: TIMEOUT,
        success(res) {
          const body = res.data;
          const code = body && body.code;

          // 未登录：HTTP 401 或业务码 401。
          // 注意必须先 reject —— utils/request.js 就是漏了这一步才导致调用方悬空
          if (res.statusCode === 401 || code === 401) {
            redirectToLogin();
            reject(makeError(ERROR_KIND.AUTH, '登录已过期，请重新登录', code));
            return;
          }

          if (res.statusCode === 403 || code === 403) {
            reject(makeError(
              ERROR_KIND.FORBIDDEN,
              (body && body.msg) || '当前角色无权查看该客资分析',
              code
            ));
            return;
          }

          if (res.statusCode !== 200) {
            reject(makeError(
              ERROR_KIND.HTTP,
              `服务请求失败（${res.statusCode}）`,
              res.statusCode
            ));
            return;
          }

          if (!body || typeof body !== 'object') {
            reject(makeError(ERROR_KIND.HTTP, '响应数据异常，请稍后重试'));
            return;
          }

          if (body.code !== 0 && body.code !== 200) {
            // 业务失败按 msg 展示，包含「该客资正在分析中…」这类并发提示
            reject(makeError(
              ERROR_KIND.BUSINESS,
              body.msg || '请求失败，请稍后重试',
              body.code
            ));
            return;
          }

          if (!body.data) {
            reject(makeError(ERROR_KIND.BUSINESS, body.msg || '暂无分析结果', body.code));
            return;
          }

          resolve(body.data);
        },
        fail(err) {
          const errMsg = (err && err.errMsg) || '';
          if (errMsg.indexOf('timeout') > -1) {
            // 超时不等于后端已取消：模型通常仍在生成并会写入缓存，
            // 所以文案要引导用户稍后手动重试，而不是宣告失败
            reject(makeError(
              ERROR_KIND.TIMEOUT,
              '分析超时。模型可能仍在生成，请稍后点击重试，已生成的结果会被复用'
            ));
            return;
          }
          if (errMsg.indexOf('abort') > -1) {
            reject(makeError(ERROR_KIND.NETWORK, '请求已取消'));
            return;
          }
          reject(makeError(ERROR_KIND.NETWORK, '网络异常，请检查网络后重试'));
        },
      });
    } catch (error) {
      // wx.request 在 url 非法等情况下会同步抛，兜住以保证 Promise 必定 settle
      reject(makeError(ERROR_KIND.NETWORK, '请求发起失败，请稍后重试'));
    }
  });
  promise.abort = () => { if (task && task.abort) task.abort(); };
  return promise;
}

/** 客资综合分析（同步） */
function analyzeCustomer(customerId) {
  return requestAnalysis(customerId, '');
}

/** 小叮当专家建议（同步，独立分析，缓存与综合分析隔离） */
function analyzeCustomerExpertAdvice(customerId) {
  return requestAnalysis(customerId, '/expert-advice');
}

/**
 * 流式分析的公共实现（综合分析 / 专家建议共用）。
 *
 * 优先 POST /{customerId}{suffix}/stream；若该路径在网关或服务端还不存在
 * （404 / 405 / 501），退回同一个同步路径并带 Accept 头。服务端若忽略
 * Accept 继续返回普通 JSON，utils/sseStream.js 会把该 JSON 当成一次完整
 * 的 result，行为等价于旧的同步接口 —— 不会产生第二次模型调用。
 *
 * @param {string|number} customerId 客资 ID（按字符串使用）
 * @param {Object} handlers
 * @param {Function} [handlers.onStart]    ({ contentChars })
 * @param {Function} [handlers.onThinking] (text) 思考片段，按到达顺序拼接
 * @param {Function} [handlers.onSection]  (field, value) 一个完整顶层字段
 * @param {Function} [handlers.onResult]   (data) 完整结果，字段与同步接口 data 一致
 * @param {Function} [handlers.onError]    (Error) 带 kind
 * @param {Function} [handlers.onComplete] () 仅在收到 result 后回调
 * @param {string} [pathSuffix] '' | '/expert-advice'
 * @returns {{ abort: Function }}
 */
function streamAnalysis(customerId, handlers, pathSuffix) {
  const suffix = pathSuffix || '';
  const opts = handlers || {};
  const id = toIdString(customerId);
  if (!id) {
    setTimeout(() => {
      if (opts.onError) opts.onError(makeError(ERROR_KIND.BUSINESS, '缺少客资标识'));
    }, 0);
    return { abort() {} };
  }

  const state = { aborted: false, task: null };

  function open(url, allowFallback) {
    if (state.aborted) return;
    state.task = openSseStream({
      url,
      header: streamHeaders(),
      debugLabel: suffix ? '整体客资·专家' : '整体客资·普通',
      totalTimeout: STREAM_TOTAL_TIMEOUT,
      requestTimeout: STREAM_REQUEST_TIMEOUT,
      onEvent(evt) {
        if (state.aborted) return true;
        if (evt.event === 'start') {
          if (opts.onStart) opts.onStart(evt.data || {});
          return true;
        }
        // 心跳只用于重置连接空闲计时，不代表生成进度
        if (evt.event === 'heartbeat') return true;
        if (evt.event === 'thinking') {
          const text = evt.data && evt.data.text;
          if (text && opts.onThinking) opts.onThinking(String(text));
          return true;
        }
        if (evt.event === 'issuePlans') {
          if (Array.isArray(evt.data) && opts.onSection) opts.onSection('issuePlans', evt.data);
          return true;
        }
        if (evt.event === 'section') {
          const field = evt.data && evt.data.field;
          if (field && opts.onSection) opts.onSection(field, evt.data.value);
          return true;
        }
        if (evt.event === 'result') {
          if (opts.onResult) opts.onResult(evt.data || {});
          return true;
        }
        if (evt.event === 'error') {
          const message = (evt.data && evt.data.message) || 'AI分析暂时不可用，请稍后重试';
          if (opts.onError) opts.onError(makeError(ERROR_KIND.BUSINESS, message));
          return false;   // 终止本次流，释放心跳与超时计时
        }
        return true;
      },
      onError(error) {
        if (state.aborted) return;
        if (allowFallback && isEndpointMissing(error && error.status)) {
          open(`${api.customerAiAnalysis}/${id}${suffix}`, false);
          return;
        }
        if (opts.onError) opts.onError(error);
      },
      onComplete: opts.onComplete,
    });
  }

  open(`${api.customerAiAnalysisStream}/${id}${suffix}/stream`, true);

  return {
    abort() {
      state.aborted = true;
      if (state.task && state.task.abort) state.task.abort();
    },
  };
}

/** 客资综合分析（流式，推荐） */
function streamAnalyzeCustomer(customerId, handlers) {
  return streamAnalysis(customerId, handlers, '');
}

/** 小叮当专家建议（流式，独立分析，缓存与综合分析隔离） */
function streamAnalyzeCustomerExpertAdvice(customerId, handlers) {
  return streamAnalysis(customerId, handlers, '/expert-advice');
}

module.exports = {
  analyzeCustomer,
  analyzeCustomerExpertAdvice,
  streamAnalyzeCustomer,
  streamAnalyzeCustomerExpertAdvice,
  ERROR_KIND,
  toIdString,
  supportsChunkedRequest,
};
