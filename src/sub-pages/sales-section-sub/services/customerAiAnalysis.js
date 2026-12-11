import { endpoints } from '../../../api/client.js'
import { getAiAdviceRequestUrl } from '../../../utils/aiAdviceRequest.js'
import { clientConfig } from '../../../api/environment.js'
import {
  SSE_ERROR_KIND,
  makeSseError,
  openSseStream,
  redirectToLogin,
  supportsChunkedRequest,
} from '../../../utils/sseStream.js'
import { getSessionStore } from '../../../stores/session.js'

const TIMEOUT = 60000
const STREAM_TOTAL_TIMEOUT = 260000
const STREAM_REQUEST_TIMEOUT = 270000

/**
 * 将长整型客户 ID 统一转换为字符串，禁止数值化防止精度丢失。
 *
 * @param {string | number | null | undefined} value 原始 ID
 * @returns {string} 字符串 ID
 */
export function toIdString(value) {
  if (value === undefined || value === null) return ''
  return typeof value === 'string' ? value : String(value)
}

/**
 * 构造整体客资 AI 分析接口请求头。
 *
 * @param {boolean} [stream=false] 是否为流式 SSE 请求
 * @returns {Record<string, string>} 请求头对象
 */
function buildHeaders(stream = false) {
  const headers = {
    'content-type': 'application/json',
    Clientid: clientConfig.clientId,
    'content-language': 'zh_CN',
  }
  const token = getSessionStore().token
  if (token) headers.Authorization = `Bearer ${token}`
  if (stream) headers.Accept = 'text/event-stream, application/json'
  return headers
}

/**
 * 判断状态码是否表示流式子路径不存在，需要回退同步路径。
 *
 * @param {number} status HTTP 状态码
 * @returns {boolean} 是否应回退
 */
function isEndpointMissing(status) {
  return status === 404 || status === 405 || status === 501
}

/**
 * 同步请求客资综合分析或专家建议。
 *
 * @param {string} customerId 客户 ID
 * @param {string} pathSuffix 接口路径后缀（'' 或 '/expert-advice'）
 * @param {{ forceRefresh?: boolean }} [options={}] 请求选项
 * @returns {Promise<Record<string, any>> & { abort?: () => void }} 同步请求 Promise
 */
function requestAnalysis(customerId, pathSuffix, { forceRefresh = false } = {}) {
  const id = toIdString(customerId)
  if (!id) {
    return Promise.reject(makeSseError(SSE_ERROR_KIND.BUSINESS, '缺少客资标识'))
  }
  let task = null
  const promise = new Promise((resolve, reject) => {
    task = uni.request({
      url: getAiAdviceRequestUrl(`${endpoints.customerAiAnalysis}/${id}${pathSuffix}`, forceRefresh),
      method: 'POST',
      header: buildHeaders(false),
      timeout: TIMEOUT,
      success(res) {
        const body = res.data
        const code = body && body.code
        if (res.statusCode === 401 || code === 401) {
          redirectToLogin()
          reject(makeSseError(SSE_ERROR_KIND.AUTH, '登录已过期，请重新登录', code))
          return
        }
        if (res.statusCode === 403 || code === 403) {
          reject(makeSseError(SSE_ERROR_KIND.FORBIDDEN, body?.msg || '当前角色无权查看该客资分析', code))
          return
        }
        if (res.statusCode !== 200 || !body || typeof body !== 'object') {
          reject(makeSseError(SSE_ERROR_KIND.HTTP, `服务请求失败（${res.statusCode}）`, res.statusCode))
          return
        }
        if (body.code !== 0 && body.code !== 200) {
          reject(makeSseError(SSE_ERROR_KIND.BUSINESS, body.msg || '请求失败，请稍后重试', body.code))
          return
        }
        if (!body.data) {
          reject(makeSseError(SSE_ERROR_KIND.BUSINESS, body.msg || '暂无分析结果', body.code))
          return
        }
        resolve(body.data)
      },
      fail(err) {
        const msg = err?.errMsg || ''
        if (msg.includes('timeout')) {
          reject(makeSseError(SSE_ERROR_KIND.TIMEOUT, '分析超时。模型可能仍在生成，请稍后重试'))
        } else if (msg.includes('abort')) {
          reject(makeSseError(SSE_ERROR_KIND.NETWORK, '请求已取消'))
        } else {
          reject(makeSseError(SSE_ERROR_KIND.NETWORK, '网络异常，请检查网络后重试'))
        }
      },
    })
  })
  promise.abort = () => task?.abort?.()
  return promise
}

/**
 * 流式请求客资综合分析或专家建议，支持 404/405/501 自动回退同步路径。
 *
 * @param {string} customerId 客户 ID
 * @param {Record<string, Function>} handlers 事件回调集合
 * @param {string} pathSuffix 路径后缀（'' 或 '/expert-advice'）
 * @param {{ forceRefresh?: boolean }} [options={}] 请求选项
 * @returns {{ abort: () => void }} 中止控制器
 */
function streamAnalysis(customerId, handlers = {}, pathSuffix = '', { forceRefresh = false } = {}) {
  const id = toIdString(customerId)
  if (!id) {
    setTimeout(() => handlers.onError?.(makeSseError(SSE_ERROR_KIND.BUSINESS, '缺少客资标识')), 0)
    return { abort() {} }
  }

  const state = { aborted: false, task: null }

  /**
   * 建立流式 SSE 请求并在端点缺失时自动降级。
   *
   * @param {string} url 目标地址
   * @param {boolean} allowFallback 是否允许降级重试
   */
  function open(url, allowFallback) {
    if (state.aborted) return
    state.task = openSseStream({
      url: getAiAdviceRequestUrl(url, forceRefresh),
      header: buildHeaders(true),
      totalTimeout: STREAM_TOTAL_TIMEOUT,
      requestTimeout: STREAM_REQUEST_TIMEOUT,
      onEvent(evt) {
        if (state.aborted) return true
        if (evt.event === 'start') {
          handlers.onStart?.(evt.data || {})
          return true
        }
        if (evt.event === 'heartbeat') return true
        if (evt.event === 'thinking') {
          if (evt.data?.text) handlers.onThinking?.(String(evt.data.text))
          return true
        }
        if (evt.event === 'issuePlans') {
          if (Array.isArray(evt.data)) handlers.onSection?.('issuePlans', evt.data)
          return true
        }
        if (evt.event === 'section') {
          if (evt.data?.field) handlers.onSection?.(evt.data.field, evt.data.value)
          return true
        }
        if (evt.event === 'result') {
          handlers.onResult?.(evt.data || {})
          return true
        }
        if (evt.event === 'error') {
          handlers.onError?.(makeSseError(SSE_ERROR_KIND.BUSINESS, evt.data?.message || 'AI分析暂时不可用，请稍后重试'))
          return false
        }
        return true
      },
      onError(error) {
        if (state.aborted) return
        if (allowFallback && isEndpointMissing(error?.status)) {
          open(`${endpoints.customerAiAnalysis}/${id}${pathSuffix}`, false)
          return
        }
        handlers.onError?.(error)
      },
      onComplete: handlers.onComplete,
    })
  }

  open(`${endpoints.customerAiAnalysisStream}/${id}${pathSuffix}/stream`, true)
  return {
    abort() {
      state.aborted = true
      state.task?.abort?.()
    },
  }
}

/**
 * 同步发起客资综合分析。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Record<string, any>>} 分析结果
 */
export function analyzeCustomer(customerId, options) {
  return requestAnalysis(customerId, '', options)
}

/**
 * 同步发起小叮当专家建议分析。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<Record<string, any>>} 专家建议结果
 */
export function analyzeCustomerExpertAdvice(customerId, options) {
  return requestAnalysis(customerId, '/expert-advice', options)
}

/**
 * 流式发起客资综合分析。
 *
 * @param {string} customerId 客户 ID
 * @param {Record<string, Function>} handlers 事件回调
 * @returns {{ abort: () => void }} 中止控制器
 */
export function streamAnalyzeCustomer(customerId, handlers, options) {
  return streamAnalysis(customerId, handlers, '', options)
}

/**
 * 流式发起小叮当专家建议分析。
 *
 * @param {string} customerId 客户 ID
 * @param {Record<string, Function>} handlers 事件回调
 * @returns {{ abort: () => void }} 中止控制器
 */
export function streamAnalyzeCustomerExpertAdvice(customerId, handlers, options) {
  return streamAnalysis(customerId, handlers, '/expert-advice', options)
}

export { SSE_ERROR_KIND as ERROR_KIND, supportsChunkedRequest }
