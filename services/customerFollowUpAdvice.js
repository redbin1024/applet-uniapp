/**
 * 客资跟进 AI 点评（移动端）
 *
 * POST /mp/ai/customer-follow-up/advice         同步，兼容旧客户端
 * POST /mp/ai/customer-follow-up/advice/stream  流式（推荐）
 *
 * 只分析本次传入的这一段跟进文字：不读取客资 / 合同 / 历史跟进，
 * 因此不需要客资 ID，也不占用客资分析缓存。与管理端共用同一份服务、
 * 同一份提示词和同一份角色白名单。
 *
 * 为什么不用 utils/request.js：
 * 该文件在 statusCode=200 且 body.code===401 时既不 resolve 也不 reject，
 * 只清 token 并跳转登录页。本接口单次生成可能耗时几十秒，一旦走到这个分支，
 * 调用方的加载态会永久卡死且没有任何回调能恢复。所以这里直连 wx.request，
 * 自己保证 Promise / 回调必定 settle。
 *
 * SSE 传输层见 utils/sseStream.js，与客资分析流式接口共用。
 */
const api = require('../config/api.js');
const {
  ERROR_KIND,
  makeError,
  compareVersion,
  supportsChunkedRequest,
  redirectToLogin,
  parseSseBlock,
  createSseParser,
  openSseStream,
} = require('../utils/sseStream.js');

// wx.request 超时：服务端生成上限 90s、MVC 异步响应上限 120s。
// 流式接口另设 110s 绝对上限，会先于该超时触发并主动 abort
const REQUEST_TIMEOUT = 120000;
const MAX_CONTENT_CHARS = 2000;
const MAX_FOLLOW_UP_LOG = 1000;
const MAX_ISSUE_SUMMARY = 500;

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

function normalizeContent(content) {
  return typeof content === 'string' ? content.trim() : '';
}

function validateContent(content) {
  const text = normalizeContent(content);
  if (!text) return { ok: false, message: '请先填写跟进内容' };
  if (text.length > MAX_CONTENT_CHARS) {
    return { ok: false, message: `跟进内容最多 ${MAX_CONTENT_CHARS} 个字符` };
  }
  return { ok: true, text };
}

function validateFollowUp(content, issueSummary, { max = MAX_CONTENT_CHARS, optional = false, allowOmittedSummary = false } = {}) {
  const text = normalizeContent(content);
  const summary = normalizeContent(issueSummary);
  if (optional && !text && !summary) return { ok: true, body: {} };
  if (!text) return { ok: false, message: '请填写跟进原文' };
  if (text.length > max) return { ok: false, message: `跟进原文最多 ${max} 字` };
  if (allowOmittedSummary && issueSummary === undefined) return { ok: true, body: { content: text } };
  if (!summary) return { ok: false, message: '请填写核心问题总结' };
  if (summary.length > MAX_ISSUE_SUMMARY) return { ok: false, message: `核心问题总结最多 ${MAX_ISSUE_SUMMARY} 字` };
  return { ok: true, body: { content: text, issueSummary: summary } };
}

function canUseFollowUpAi() {
  return Boolean(wx.getStorageSync('token')) && ['BOSS', 'ADMIN', 'SALES_MANAGER', 'APP_SUPER_ADMIN', 'SUPERADMIN', 'SALES'].includes(wx.getStorageSync('roleCode'));
}

function followUpSaveFields(content, issueSummary, optional = false) {
  const checked = validateFollowUp(content, issueSummary, { max: MAX_FOLLOW_UP_LOG, optional });
  if (!checked.ok) return checked;
  return { ok: true, body: checked.body.content ? { followUpLog: checked.body.content, issueSummary: checked.body.issueSummary } : {} };
}

function toStrArray(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(it => it !== undefined && it !== null && String(it).trim() !== '')
    .map(it => String(it));
}

/**
 * 顶层字段归一化：集合字段为空时一律返回空数组，客户端无需判空即可遍历。
 * @returns {Object} 可直接合并进展示对象的增量字段
 */
function normalizeSection(field, value) {
  if (field === 'issuePlans') return { issuePlans: Array.isArray(value) ? value : [] };
  if (field === 'issueSummary') return { issueSummary: normalizeContent(value) };
  if (field === 'qualityLevel') {
    return { qualityLevel: String(value || '').trim() };
  }
  if (field === 'summary') {
    return { summary: String(value || '').trim() };
  }
  if (field === 'strengths') {
    return { strengths: toStrArray(value) };
  }
  if (field === 'gaps') {
    return {
      gaps: (Array.isArray(value) ? value : []).map(it => ({
        point: String((it && it.point) || '').trim(),
        suggestion: String((it && it.suggestion) || '').trim(),
      })).filter(it => it.point || it.suggestion),
    };
  }
  if (field === 'suggestions') {
    return {
      suggestions: (Array.isArray(value) ? value : []).map(it => ({
        title: String((it && it.title) || '').trim(),
        action: String((it && it.action) || '').trim(),
      })).filter(it => it.title || it.action),
    };
  }
  if (field === 'talkTracks') {
    return {
      talkTracks: (Array.isArray(value) ? value : []).map(it => ({
        scenario: String((it && it.scenario) || '').trim(),
        objective: String((it && it.objective) || '').trim(),
        content: String((it && it.content) || '').trim(),
      })).filter(it => it.content || it.scenario || it.objective),
    };
  }
  if (field === 'polishedContent') {
    return { polishedContent: String(value || '').trim() };
  }
  if (field === 'basisStatement') {
    return { basisStatement: String(value || '').trim() };
  }
  return {};
}

// ---- 展示态归一化（8 个顶层字段拼装成一个可直接渲染的对象） ----

const ADVICE_FIELDS = [
  'issuePlans',
  'issueSummary',
  'qualityLevel',
  'summary',
  'strengths',
  'gaps',
  'suggestions',
  'talkTracks',
  'polishedContent',
  'basisStatement',
];

/** 记录质量配色：优秀=绿、待改进=橙、其余（合格/未知）走中性蓝 */
function qualityClassOf(level) {
  const s = level ? String(level) : '';
  if (s.indexOf('优秀') > -1) return 'ai-quality-good';
  if (s.indexOf('待改进') > -1) return 'ai-quality-warn';
  return 'ai-quality-ok';
}

function createAdvice() {
  return {
    issuePlans: [],
    issueSummary: '',
    qualityLevel: '',
    qualityClass: '',
    summary: '',
    strengths: [],
    gaps: [],
    suggestions: [],
    talkTracks: [],
    polishedContent: '',
    basisStatement: '',
    hasContent: false,
  };
}

function withDerived(advice) {
  const next = advice;
  next.qualityClass = next.qualityLevel ? qualityClassOf(next.qualityLevel) : '';
  next.hasContent = !!(
    next.issuePlans.length
    || next.qualityLevel
    || next.summary
    || next.strengths.length
    || next.gaps.length
    || next.suggestions.length
    || next.talkTracks.length
    || next.polishedContent
    || next.basisStatement
  );
  return next;
}

/** 合并一个已完整生成的顶层字段（section 事件） */
function mergeAdviceSection(advice, field, value) {
  return withDerived(Object.assign({}, advice || createAdvice(), normalizeSection(field, value)));
}

/** result 事件 / 同步接口返回的完整对象 */
function adviceFromResult(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  let advice = createAdvice();
  ADVICE_FIELDS.forEach(field => {
    advice = Object.assign(advice, normalizeSection(field, source[field]));
  });
  return withDerived(advice);
}

/**
 * 流式点评。返回 { abort }，页面卸载 / 切换内容 / 重新分析时调用 abort。
 *
 * @param {string} url 单条跟进点评或专家建议的流式接口
 * @param {Object} options
 * @param {string} options.content 跟进原文
 * @param {Function} [options.onStart]      ({ contentChars })
 * @param {Function} [options.onThinking]   (text) 思考片段，按到达顺序自行拼接
 * @param {Function} [options.onSection]    (field, value) 一个完整顶层字段
 * @param {Function} [options.onResult]     (data) 完整结果，字段与同步接口 data 一致
 * @param {Function} [options.onError]      (Error) 带 kind
 * @param {Function} [options.onComplete]   () 仅在收到 result 后回调
 */
function streamAdvice(url, options, debugLabel) {
  const opts = options || {};
  const checked = validateFollowUp(opts.content, opts.issueSummary, { allowOmittedSummary: true });

  if (!checked.ok) {
    const message = checked.message;
    setTimeout(() => opts.onError && opts.onError(makeError(ERROR_KIND.BUSINESS, message)), 0);
    return { abort() {} };
  }

  return openSseStream({
    url,
    data: checked.body,
    header: streamHeaders(),
    debugLabel,
    requestTimeout: REQUEST_TIMEOUT,
    onEvent(evt) {
      if (evt.event === 'start') {
        if (opts.onStart) opts.onStart(evt.data || {});
        return;
      }
      // 心跳只用于重置连接空闲计时，不代表生成进度
      if (evt.event === 'heartbeat') return;
      if (evt.event === 'thinking') {
        const text = evt.data && evt.data.text;
        if (text && opts.onThinking) opts.onThinking(String(text));
        return;
      }
      if (evt.event === 'issuePlans') {
        if (Array.isArray(evt.data) && opts.onSection) opts.onSection('issuePlans', evt.data);
        return;
      }
      if (evt.event === 'section') {
        const field = evt.data && evt.data.field;
        if (field && opts.onSection) opts.onSection(field, evt.data.value);
        return;
      }
      if (evt.event === 'result') {
        if (opts.onResult) opts.onResult(evt.data || {});
        return;
      }
      if (evt.event === 'error') {
        const message = (evt.data && evt.data.message) || 'AI建议暂时不可用，请稍后重试';
        if (opts.onError) opts.onError(makeError(ERROR_KIND.BUSINESS, message));
        return false;   // 终止本次流，释放心跳与超时计时
      }
      return true;
    },
    onError: opts.onError,
    onComplete: opts.onComplete,
  });
}

/**
 * 同步接口（旧客户端兼容 / 基础库不支持分块接收时的兜底）。
 * @param {string} url 单条跟进点评或专家建议的同步接口
 * @param {string} content
 * @returns {Promise<Object>} 成功 resolve 后端 data；失败必定 reject(Error)
 */
function requestAdvice(url, content, issueSummary) {
  const checked = validateFollowUp(content, issueSummary, { allowOmittedSummary: true });
  if (!checked.ok) {
    return Promise.reject(makeError(ERROR_KIND.BUSINESS, checked.message));
  }

  return requestJson(url, 'POST', checked.body);
}

function requestJson(url, method, data) {
  let task;
  const promise = new Promise((resolve, reject) => {
    try {
      task = wx.request({
        url,
        method,
        header: getHeaders(),
        ...(data !== undefined ? { data } : {}),
        timeout: REQUEST_TIMEOUT,
        success(res) {
          const body = res.data;
          const code = body && body.code;

          if (res.statusCode === 401 || code === 401) {
            redirectToLogin();
            reject(makeError(ERROR_KIND.AUTH, '登录已过期，请重新登录', code));
            return;
          }
          if (res.statusCode === 403 || code === 403) {
            reject(makeError(
              ERROR_KIND.FORBIDDEN,
              (body && body.msg) || '当前角色无权使用该功能',
              code
            ));
            return;
          }
          if (res.statusCode !== 200) {
            reject(makeError(ERROR_KIND.HTTP, `服务请求失败（${res.statusCode}）`, res.statusCode));
            return;
          }
          if (!body || typeof body !== 'object') {
            reject(makeError(ERROR_KIND.HTTP, '响应数据异常，请稍后重试'));
            return;
          }
          if (body.code !== 0 && body.code !== 200) {
            reject(makeError(ERROR_KIND.BUSINESS, body.msg || 'AI建议暂时不可用，请稍后重试', body.code));
            return;
          }
          if (!body.data) {
            reject(makeError(ERROR_KIND.BUSINESS, body.msg || '暂无点评结果', body.code));
            return;
          }
          resolve(body.data);
        },
        fail(err) {
          const errMsg = (err && err.errMsg) || '';
          if (errMsg.indexOf('timeout') > -1) {
            reject(makeError(ERROR_KIND.TIMEOUT, '生成超时，请稍后重试'));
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
      reject(makeError(ERROR_KIND.NETWORK, '请求发起失败，请稍后重试'));
    }
  });
  promise.abort = () => { if (task && task.abort) task.abort(); };
  return promise;
}

function draftIssueSummary(content) {
  const checked = validateContent(content);
  if (!checked.ok) return Promise.reject(makeError(ERROR_KIND.BUSINESS, checked.message));
  const request = requestJson(api.customerFollowUpIssueSummary, 'POST', { content: checked.text });
  const draft = request.then(data => {
    const text = normalizeContent(data);
    if (!text || text.length > MAX_ISSUE_SUMMARY) throw new Error('AI 返回的总结无效，请手动填写或重试');
    return text;
  });
  draft.abort = request.abort;
  return draft;
}
function submitSupplement(body) { return requestJson(api.salesKnowledgeSupplements, 'POST', body); }
function getSupplement(taskId) { return requestJson(api.salesKnowledgeSupplements + '/' + encodeURIComponent(taskId), 'GET'); }

function streamFollowUpAdvice(options) {
  return streamAdvice(api.customerFollowUpAdviceStream, options, '单条跟进·普通');
}

function adviseFollowUp(content, issueSummary) {
  return requestAdvice(api.customerFollowUpAdvice, content, issueSummary);
}

function streamFollowUpExpertAdvice(options) {
  return streamAdvice(api.customerFollowUpExpertAdviceStream, options, '单条跟进·专家');
}

function adviseFollowUpExpert(content, issueSummary) {
  return requestAdvice(api.customerFollowUpExpertAdvice, content, issueSummary);
}

module.exports = {
  draftIssueSummary, validateFollowUp, followUpSaveFields, canUseFollowUpAi, submitSupplement, getSupplement,
  streamFollowUpAdvice,
  adviseFollowUp,
  streamFollowUpExpertAdvice,
  adviseFollowUpExpert,
  supportsChunkedRequest,
  normalizeSection,
  createAdvice,
  mergeAdviceSection,
  adviceFromResult,
  createSseParser,
  parseSseBlock,
  validateContent,
  compareVersion,
  MAX_CONTENT_CHARS,
  ERROR_KIND,
};
