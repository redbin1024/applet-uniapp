import { endpoints } from './client.js'
import { clientConfig } from './environment.js'
import { makeSseError, redirectToLogin, SSE_ERROR_KIND } from '../utils/sseStream.js'
import { getSessionStore } from '../stores/session.js'
import { getPreferenceStore } from '../stores/preference.js'

const REQUEST_TIMEOUT = 120000
const MAX_CONTENT_CHARS = 2000
const MAX_ISSUE_SUMMARY = 500
const LIMITS = {
  title: 240,
  impact: 1000,
  action: 2000,
  talkTrack: 1000,
  successSignal: 1000,
}

const tasks = new Map()
let sessionIdentity = ''
let storageKey = ''
let savedRefs = []

/**
 * 组装 AI 建议/知识库补充接口请求头。
 *
 * @returns {Record<string, string>} 请求头对象
 */
function buildHeaders() {
  const headers = {
    'content-type': 'application/json',
    Clientid: clientConfig.clientId,
    'content-language': 'zh_CN',
  }
  const token = getSessionStore().token
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

/**
 * 发送支持主动取消的 JSON 请求，并保证 401/403/超时/网络异常均明确 settle。
 *
 * @param {string} url 接口地址
 * @param {'GET' | 'POST'} method HTTP 方法
 * @param {Record<string, any>} [data] 请求体
 * @returns {Promise<any> & { abort: () => void }} 可取消的 Promise
 */
function requestCancelableJson(url, method, data) {
  let task = null
  const promise = new Promise((resolve, reject) => {
    try {
      task = wx.request({
        url,
        method,
        header: buildHeaders(),
        ...(data !== undefined ? { data } : {}),
        timeout: REQUEST_TIMEOUT,
        success(res) {
          const body = res.data
          const code = body && body.code
          if (res.statusCode === 401 || code === 401) {
            redirectToLogin()
            reject(makeSseError(SSE_ERROR_KIND.AUTH, '登录已过期，请重新登录', code))
            return
          }
          if (res.statusCode === 403 || code === 403) {
            reject(
              makeSseError(
                SSE_ERROR_KIND.FORBIDDEN,
                (body && body.msg) || '当前角色无权使用该功能',
                code,
              ),
            )
            return
          }
          if (res.statusCode !== 200) {
            reject(
              makeSseError(
                SSE_ERROR_KIND.HTTP,
                `服务请求失败（${res.statusCode}）`,
                res.statusCode,
              ),
            )
            return
          }
          if (!body || typeof body !== 'object') {
            reject(makeSseError(SSE_ERROR_KIND.HTTP, '响应数据异常，请稍后重试'))
            return
          }
          if (body.code !== 0 && body.code !== 200) {
            reject(
              makeSseError(
                SSE_ERROR_KIND.BUSINESS,
                body.msg || 'AI建议暂时不可用，请稍后重试',
                body.code,
              ),
            )
            return
          }
          if (!body.data) {
            reject(makeSseError(SSE_ERROR_KIND.BUSINESS, body.msg || '暂无返回结果', body.code))
            return
          }
          resolve(body.data)
        },
        fail(err) {
          const msg = (err && err.errMsg) || ''
          if (msg.includes('timeout')) {
            reject(makeSseError(SSE_ERROR_KIND.TIMEOUT, '生成超时，请稍后重试'))
            return
          }
          if (msg.includes('abort')) {
            reject(makeSseError(SSE_ERROR_KIND.NETWORK, '请求已取消'))
            return
          }
          reject(makeSseError(SSE_ERROR_KIND.NETWORK, '网络异常，请检查网络后重试'))
        },
      })
    } catch (err) {
      reject(makeSseError(SSE_ERROR_KIND.NETWORK, '请求发起失败，请稍后重试'))
    }
  })
  promise.abort = () => {
    if (task && typeof task.abort === 'function') task.abort()
  }
  return promise
}

/**
 * 调用 AI 根据跟进原文起草核心问题总结（支持取消）。
 *
 * @param {string} content 跟进原文
 * @returns {Promise<string> & { abort: () => void }} 起草结果 Promise
 */
export function draftIssueSummary(content) {
  const text = typeof content === 'string' ? content.trim() : ''
  if (!text) {
    const p = Promise.reject(makeSseError(SSE_ERROR_KIND.BUSINESS, '请先填写跟进内容'))
    p.abort = () => {}
    return p
  }
  if (text.length > MAX_CONTENT_CHARS) {
    const p = Promise.reject(
      makeSseError(SSE_ERROR_KIND.BUSINESS, `跟进内容最多 ${MAX_CONTENT_CHARS} 个字符`),
    )
    p.abort = () => {}
    return p
  }
  const req = requestCancelableJson(endpoints.customerFollowUpIssueSummary, 'POST', {
    content: text,
  })
  const draft = req.then((data) => {
    const result = typeof data === 'string' ? data.trim() : ''
    if (!result || result.length > MAX_ISSUE_SUMMARY) {
      throw new Error('AI 返回的总结无效，请手动填写或重试')
    }
    return result
  })
  draft.abort = req.abort
  return draft
}

/**
 * 校验并提取问题方案中的知识库补充提交载荷。
 *
 * @param {Record<string, any> | null} plan 问题方案对象
 * @param {{ allowMissingAction?: boolean, allowMissingEvidence?: boolean }} [options={}] 校验选项
 * @returns {Record<string, string> | null} 规范化载荷
 */
export function payloadOf(
  plan,
  { allowMissingAction = false, allowMissingEvidence = false } = {},
) {
  if (!plan || (!allowMissingEvidence && !plan.evidence?.trim())) return null
  const body = {}
  for (const [field, max] of Object.entries(LIMITS)) {
    const text = typeof plan[field] === 'string' ? plan[field].trim() : ''
    if (text.length > max) {
      throw new Error(`方案字段超过 ${max} 字，请重新生成后提交`)
    }
    if (text) body[field] = text
  }
  if (!body.title || (!body.action && !allowMissingAction)) return null
  if (!body.action) {
    const solution = typeof plan.solution === 'string' ? plan.solution.trim() : ''
    body.action = solution.length <= LIMITS.action ? solution : ''
  }
  return body
}

/**
 * 获取或创建当前会话下的知识库补充任务状态对象。
 *
 * @param {Record<string, string>} body 补充任务载荷
 * @returns {Record<string, any>} 任务状态对象
 */
export function taskFor(body) {
  const session = getSessionStore()
  const preference = getPreferenceStore()
  const tenant = session.tenantId
  const user = session.userId
  const identity = JSON.stringify([tenant, user, session.token])
  if (sessionIdentity !== identity) {
    tasks.clear()
    sessionIdentity = identity
    storageKey = tenant && user ? `aiSupplementRefs:${tenant}:${user}` : ''
    savedRefs = storageKey ? preference.getSupplementRefs(storageKey).slice() : []
  }
  const key = JSON.stringify([body.title, body.action])
  if (!tasks.has(key)) {
    const ref = savedRefs.find((item) => item.key === key)
    tasks.set(key, {
      key,
      status: ref ? 'PENDING' : '',
      taskId: ref?.taskId || '',
      message: '',
      result: null,
      request: null,
    })
  }
  return tasks.get(key)
}

/**
 * 将补充任务编号索引持久化到本地缓存，便于跨页面继续查询进度。
 *
 * @param {Record<string, any>} task 任务对象
 * @returns {void}
 */
function rememberTask(task) {
  if (!storageKey || tasks.get(task.key) !== task) return
  if (savedRefs.find((item) => item.key === task.key)?.taskId === task.taskId) return
  savedRefs = [
    { key: task.key, taskId: task.taskId },
    ...savedRefs.filter((item) => item.key !== task.key),
  ].slice(0, 100)
  try {
    getPreferenceStore().setSupplementRefs(storageKey, savedRefs)
  } catch (err) {
    // 存储不可用时仅在内存保持
  }
}

/**
 * 提交新的知识库补充任务或轮询查询已有任务状态。
 *
 * @param {Record<string, any>} task 任务状态对象
 * @param {Record<string, any>} body 请求体
 * @param {boolean} submit true 为提交新任务，false 为查询已有任务进度
 * @returns {Promise<void>}
 */
export async function advanceSupplementTask(task, body, submit) {
  if (task.request) return task.request
  task.message = ''
  const req = submit
    ? requestCancelableJson(endpoints.salesKnowledgeSupplements, 'POST', body)
    : requestCancelableJson(
        `${endpoints.salesKnowledgeSupplements}/${encodeURIComponent(task.taskId)}`,
        'GET',
      )
  task.request = req
    .then((data) => {
      if (
        !data?.taskId ||
        !['PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED'].includes(data.status)
      ) {
        throw new Error('知识库任务响应异常')
      }
      Object.assign(task, {
        status: data.status,
        taskId: data.taskId,
        message: data.status === 'FAILED' ? data.message || '整理失败' : '',
        result: data.result || null,
      })
      rememberTask(task)
    })
    .catch((err) => {
      task.message = err?.message || '网络异常，请重试'
    })
    .finally(() => {
      task.request = null
    })
  return task.request
}
