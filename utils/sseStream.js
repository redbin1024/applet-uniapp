/**
 * 小程序 SSE（text/event-stream）通用客户端。
 *
 * 微信小程序没有原生 EventSource，也无法用 EventSource 发 POST，
 * 只能用 wx.request 的 enableChunked + onChunkReceived 分块接收。
 * 本模块把「分块 → UTF-8 解码 → 未完成帧缓冲 → 完整事件 → JSON」这段
 * 与业务无关的传输逻辑收敛到一处，供客资分析、跟进点评等接口复用。
 *
 * 协议约定（两端一致）：
 *   start      { contentChars }        已建流
 *   heartbeat  {}                      每 5s 一次，只用于重置空闲计时
 *   thinking   { text }                思考片段，按到达顺序拼接，不进入结果
 *   section    { field, value }        一个已完整生成的顶层字段
 *   result     完整结果对象            生成成功
 *   error      { message }             生成失败
 *
 * 注意：网络分块不等于事件，一个中文或一个事件可能跨多个分块；
 * 必须持续解码并保留未完成帧，兼容 LF / CRLF 与多行 data:。
 */
const { createUtf8StreamDecoder } = require('./utf8StreamDecoder.js');

const ERROR_KIND = {
  BUSINESS: 'business',     // 业务失败（业务码非 0/200），按 msg 展示
  AUTH: 'auth',             // 未登录 / 登录过期
  FORBIDDEN: 'forbidden',   // 角色不足
  TIMEOUT: 'timeout',       // 总超时 / 空闲超时
  NETWORK: 'network',       // 其他网络失败
  HTTP: 'http',             // 其他 HTTP 异常 / 响应体不可解析
  INCOMPLETE: 'incomplete', // 流已结束但没收到 result（部分 section 不算成功）
};

// 30s 未收到任何事件即判定连接中断，心跳会重置该计时
const IDLE_TIMEOUT = 30000;
// 总等待上限 110s，心跳不会把这个上限无限延长
const TOTAL_TIMEOUT = 110000;
// enableChunked / onChunkReceived 需要的基础库版本
const CHUNKED_SDK_MIN_VERSION = '2.20.2';

function makeError(kind, message, code, status) {
  const error = new Error(message);
  error.kind = kind;
  error.code = code;
  error.status = status;
  return error;
}

function compareVersion(a, b) {
  const pa = String(a || '0').split('.');
  const pb = String(b || '0').split('.');
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const na = parseInt(pa[i], 10) || 0;
    const nb = parseInt(pb[i], 10) || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

/** 当前基础库是否支持 wx.request 分块接收 */
function supportsChunkedRequest() {
  try {
    const info = wx.getSystemInfoSync();
    return compareVersion(info && info.SDKVersion, CHUNKED_SDK_MIN_VERSION) >= 0;
  } catch (error) {
    return false;
  }
}

function redirectToLogin() {
  wx.removeStorageSync('token');
  wx.redirectTo({ url: '/pages/newLogin/login/login' });
}

/** @returns {boolean} 该 HTTP 状态是否代表「路径不存在」 */
function isEndpointMissing(status) {
  return status === 404 || status === 405 || status === 501;
}

function tryParseJson(text) {
  const raw = (text || '').trim();
  if (!raw || raw[0] !== '{') return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (error) {
    return null;
  }
}

function parseSseBlock(block) {
  let event = '';
  const dataLines = [];
  String(block || '').split(/\r?\n/).forEach(line => {
    if (!line || line.startsWith(':')) return;      // 注释 / keep-alive
    if (line.startsWith('event:')) {
      event = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).replace(/^ /, ''));
    }
  });
  if (!event && !dataLines.length) return null;
  let data = {};
  if (dataLines.length) {
    try {
      data = JSON.parse(dataLines.join('\n'));
    } catch (error) {
      // 服务端保证不会返回半截 JSON；无法解析的帧直接丢弃
      return null;
    }
  }
  return { event: event || 'message', data: data && typeof data === 'object' ? data : {} };
}

function createSseParser(onEvent) {
  let buffer = '';

  function dispatch(block) {
    const parsed = parseSseBlock(block);
    if (parsed && onEvent) onEvent(parsed);
  }

  return {
    push(text) {
      if (!text) return;
      buffer += text;
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() || '';
      blocks.forEach(dispatch);
    },
    flush() {
      const rest = buffer;
      buffer = '';
      if (rest.trim()) dispatch(rest);
    },
  };
}

function canLogStreamResult(label) {
  if (!label) return false;
  try {
    const platform = wx.getDeviceInfo?.().platform || wx.getSystemInfoSync().platform;
    return platform === 'devtools' && wx.getAccountInfoSync().miniProgram.envVersion === 'develop';
  } catch (error) {
    return false;
  }
}

/**
 * 打开一个 SSE 流。返回 { abort }，页面卸载 / 切换对象 / 重新请求时调用
 * abort，服务端检测到断线后会取消上游生成。
 *
 * @param {Object} options
 * @param {string} options.url
 * @param {*} [options.data]              POST body
 * @param {Object} options.header
 * @param {Function} options.onEvent      ({ event, data }) 每一个完整事件；
 *                                        返回 false 表示终止本次流（如收到 error 事件）
 * @param {Function} options.onError      (Error) 终止性失败，error.kind / error.status
 * @param {Function} [options.onComplete] 仅在收到 result 后回调
 * @param {number} [options.idleTimeout]
 * @param {number} [options.totalTimeout]
 * @param {string} [options.debugLabel]  开发者工具内的调试日志标签
 * @returns {{ abort: Function }}
 */
function openSseStream(options) {
  const opts = options || {};
  const onEvent = opts.onEvent;
  const onError = opts.onError;
  const logResult = canLogStreamResult(opts.debugLabel);
  const idleTimeout = opts.idleTimeout || IDLE_TIMEOUT;
  const totalTimeout = opts.totalTimeout || TOTAL_TIMEOUT;

  const decoder = createUtf8StreamDecoder();
  const parser = createSseParser(handleEvent);
  let rawText = '';
  let receivedChunk = false;
  let receivedAnyEvent = false;
  let receivedResult = false;
  let finished = false;
  let idleTimer = null;
  let totalTimer = null;
  let task = null;

  function clearTimers() {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    if (totalTimer) { clearTimeout(totalTimer); totalTimer = null; }
  }

  function finish() {
    finished = true;
    clearTimers();
  }

  function fail(error) {
    if (finished) return;
    finish();
    if (task && task.abort) task.abort();
    if (onError) onError(error);
  }

  function resetIdleTimer() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      fail(makeError(ERROR_KIND.TIMEOUT, '连接已中断，请重试'));
    }, idleTimeout);
  }

  function logEvent(evt, eventName = evt.event) {
    if (!logResult || !['issuePlans', 'section', 'result', 'error'].includes(evt.event)) return;
    const label = `[AI SSE][${opts.debugLabel}] ${eventName}`;
    if (evt.event === 'result') {
      const plans = evt.data?.issuePlans;
      console.log(`${label} 字段摘要`, JSON.stringify({
        fields: Object.keys(evt.data || {}),
        issuePlans: Array.isArray(plans) ? plans.length : plans === undefined ? '未返回' : '格式异常',
        talkTracks: Array.isArray(evt.data?.talkTracks) ? evt.data.talkTracks.length : '未返回数组',
      }));
    }
    console.log(label, evt.data);
  }

  function handleEvent(evt) {
    if (finished || !evt) return;
    receivedAnyEvent = true;
    logEvent(evt);
    if (evt.event === 'result') receivedResult = true;
    resetIdleTimer();
    const keepAlive = onEvent ? onEvent(evt) : true;
    if (keepAlive === false) {
      // 上游已经给出终止事件（如 error），不需要再等 result
      finish();
      if (task && task.abort) task.abort();
    }
  }

  try {
    task = wx.request({
      url: opts.url,
      method: 'POST',
      data: opts.data,
      header: opts.header,
      enableChunked: true,
      responseType: 'arraybuffer',
      timeout: opts.requestTimeout || 120000,
      success(res) {
        if (finished) return;
        // 建流前的 JSON 错误有时只会出现在 success 的响应体中。
        let responseJson = null;
        if (!receivedChunk) {
          const body = res && res.data;
          if (typeof body === 'string') rawText = body;
          else if (body instanceof ArrayBuffer) rawText = decoder.decode(body);
          else if (body && typeof body === 'object') responseJson = body;
          if (rawText) parser.push(rawText);
        }
        // 冲刷解码器与解析器残留，兼容最后一个事件没有空行结尾。
        parser.push(decoder.decode());
        parser.flush();
        if (finished) return;

        const status = res && res.statusCode;
        const parsed = receivedAnyEvent ? null : responseJson || tryParseJson(rawText);
        const code = parsed ? parsed.code : undefined;
        finish();

        if (status === 401 || code === 401) {
          redirectToLogin();
          if (onError) onError(makeError(ERROR_KIND.AUTH, '登录已过期，请重新登录', code, status));
          return;
        }
        if (status === 403 || code === 403) {
          if (onError) onError(makeError(
            ERROR_KIND.FORBIDDEN,
            (parsed && parsed.msg) || '当前角色无权使用该功能',
            code,
            status
          ));
          return;
        }
        if (code !== undefined && code !== 0 && code !== 200) {
          if (onError) onError(makeError(
            ERROR_KIND.BUSINESS,
            (parsed && parsed.msg) || 'AI建议暂时不可用，请稍后重试',
            code,
            status
          ));
          return;
        }
        if (status !== 200) {
          if (onError) onError(makeError(ERROR_KIND.HTTP, (parsed && parsed.msg) || `服务请求失败（${status}）`, status, status));
          return;
        }
        if (receivedResult) {
          if (opts.onComplete) opts.onComplete();
          return;
        }
        // 服务端忽略了 Accept、直接按同步 JSON 返回：当成一次完整的 result
        if (parsed && parsed.data) {
          const evt = { event: 'result', data: parsed.data };
          logEvent(evt, 'result（JSON 响应）');
          if (onEvent) onEvent(evt);
          if (opts.onComplete) opts.onComplete();
          return;
        }
        // 必须收到 result 才认定为完整成功；只收到部分 section 按未完成处理
        if (onError) onError(makeError(ERROR_KIND.INCOMPLETE, '生成中断，未收到完整结果，请重试'));
      },
      fail(err) {
        if (finished) return;
        finish();
        const errMsg = (err && err.errMsg) || '';
        if (errMsg.indexOf('abort') > -1) return;   // 主动取消，不报错
        if (errMsg.indexOf('timeout') > -1) {
          if (onError) onError(makeError(ERROR_KIND.TIMEOUT, '生成超时，请稍后重试'));
          return;
        }
        if (onError) onError(makeError(ERROR_KIND.NETWORK, '网络异常，请检查网络后重试'));
      },
    });
  } catch (error) {
    fail(makeError(ERROR_KIND.NETWORK, '请求发起失败，请稍后重试'));
    return { abort() {} };
  }

  // 分块回调不是事件：一个中文或一个事件可能跨多个分块
  if (task && typeof task.onChunkReceived === 'function') {
    task.onChunkReceived(res => {
      receivedChunk = true;
      const text = decoder.decode(new Uint8Array(res.data), { stream: true });
      rawText += text;
      parser.push(text);
    });
  }

  totalTimer = setTimeout(() => {
    fail(makeError(ERROR_KIND.TIMEOUT, '生成超时，请稍后重试'));
  }, totalTimeout);
  resetIdleTimer();

  return {
    abort() {
      if (finished) return;
      finish();
      if (task && task.abort) task.abort();
    },
  };
}

module.exports = {
  ERROR_KIND,
  IDLE_TIMEOUT,
  TOTAL_TIMEOUT,
  CHUNKED_SDK_MIN_VERSION,
  makeError,
  compareVersion,
  supportsChunkedRequest,
  redirectToLogin,
  isEndpointMissing,
  parseSseBlock,
  createSseParser,
  openSseStream,
};
