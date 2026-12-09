import { endpoints } from './client.js'
import {
  buildKnowledgeHeaders,
  classifyKnowledgeResponse,
  createKnowledgeError,
  KNOWLEDGE_CONFLICT,
  KNOWLEDGE_ERROR_KIND,
  KNOWLEDGE_LIMITS,
  toKnowledgeIdString,
} from './salesKnowledge.js'
import { expireSession } from '../stores/session-storage.js'
import { getSessionStore } from '../stores/session.js'
import { getPreferenceStore } from '../stores/preference.js'

const REQUEST_TIMEOUT = 120000
const MAX_CONTENT_CHARS = 2000
const MAX_ISSUE_SUMMARY = 500
const VALID_STATUSES = ['PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED']

const tasks = new Map()
let sessionIdentity = ''
let storageKey = ''
let savedRefs = []

/**
 * 安全裁剪字符串至指定长度（避免截断 UTF-16 代理对）。
 *
 * @param {string} value 原始字符串
 * @param {number} max 最大长度
 * @returns {string} 裁剪后的字符串
 */
function safeSlice(value, max) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text.length <= max) return text
  return text.slice(0, max).replace(/[\uD800-\uDBFF]$/, '').trim()
}

/**
 * 生成长度不超过 64 字符的幂等请求编号（UUID v4 格式，36 字符）。
 *
 * @returns {string} requestId
 */
export function generateSupplementRequestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().slice(0, KNOWLEDGE_LIMITS.requestId)
  }
  const template = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'
  return template.replace(/[xy]/g, ch => {
    const rand = Math.floor(Math.random() * 16)
    const val = ch === 'x' ? rand : (rand & 0x3) | 0x8
    return val.toString(16)
  })
}

/**
 * 发送支持主动取消的 JSON 请求，统一按知识库规范处理 400/401/403/404/409。
 *
 * @param {string} url 接口地址
 * @param {'GET' | 'POST'} method HTTP 方法
 * @param {Record<string, any>} [data] 请求体
 * @param {{ request?: (opts: any) => any, readToken?: () => string, onUnauthorized?: () => void }} [deps={}] 可注入依赖
 * @returns {Promise<any> & { abort: () => void }} 可取消的 Promise
 */
function requestCancelableJson(url, method, data, deps = {}) {
  const invokeRequest =
    deps.request ||
    (options => {
      if (typeof uni !== 'undefined' && typeof uni.request === 'function') {
        return uni.request(options)
      }
      if (typeof wx !== 'undefined' && typeof wx.request === 'function') {
        return wx.request(options)
      }
      throw new Error('当前环境不支持网络请求')
    })
  const readToken = deps.readToken || (() => getSessionStore().token)
  const onUnauthorized = deps.onUnauthorized || expireSession

  let reqTask = null
  const promise = new Promise((resolve, reject) => {
    try {
      reqTask = invokeRequest({
        url,
        method,
        header: buildKnowledgeHeaders(readToken),
        ...(data !== undefined ? { data } : {}),
        timeout: REQUEST_TIMEOUT,
        success(res) {
          const parsed = classifyKnowledgeResponse(res?.statusCode, res?.data, { onUnauthorized })
          if (!parsed.ok) {
            reject(parsed.error)
            return
          }
          if (parsed.data === undefined || parsed.data === null) {
            reject(
              createKnowledgeError(KNOWLEDGE_ERROR_KIND.BUSINESS, res?.data?.msg || '暂无返回结果', {
                code: res?.data?.code,
                status: res?.statusCode,
              }),
            )
            return
          }
          resolve(parsed.data)
        },
        fail(err) {
          const msg = String(err?.errMsg || '')
          if (msg.includes('timeout')) {
            reject(createKnowledgeError(KNOWLEDGE_ERROR_KIND.TIMEOUT, '生成超时，请稍后重试'))
            return
          }
          if (msg.includes('abort')) {
            reject(createKnowledgeError(KNOWLEDGE_ERROR_KIND.NETWORK, '请求已取消'))
            return
          }
          reject(createKnowledgeError(KNOWLEDGE_ERROR_KIND.NETWORK, '网络异常，请检查网络后重试'))
        },
      })
    } catch (err) {
      reject(
        createKnowledgeError(KNOWLEDGE_ERROR_KIND.NETWORK, err?.message || '请求发起失败，请稍后重试'),
      )
    }
  })
  promise.abort = () => {
    if (reqTask && typeof reqTask.abort === 'function') reqTask.abort()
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
    const p = Promise.reject(createKnowledgeError(KNOWLEDGE_ERROR_KIND.VALIDATION, '请先填写跟进内容'))
    p.abort = () => {}
    return p
  }
  if (text.length > MAX_CONTENT_CHARS) {
    const p = Promise.reject(
      createKnowledgeError(
        KNOWLEDGE_ERROR_KIND.VALIDATION,
        `跟进内容最多 ${MAX_CONTENT_CHARS} 个字符`,
      ),
    )
    p.abort = () => {}
    return p
  }
  const req = requestCancelableJson(endpoints.customerFollowUpIssueSummary, 'POST', {
    content: text,
  })
  const draft = req.then(data => {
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
 * 清洗应对逻辑步骤数组（去首尾空白、过滤空项、裁剪超长与最多 6 项）。
 *
 * @param {any} raw 原始应对逻辑
 * @returns {string[]} 清洗后的应对逻辑数组
 */
function sanitizeResponseLogic(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(item => item !== undefined && item !== null)
    .map(item => safeSlice(String(item), KNOWLEDGE_LIMITS.responseLogicItem))
    .filter(Boolean)
    .slice(0, KNOWLEDGE_LIMITS.responseLogicMax)
}

/**
 * 从分析结果问题方案提取知识库补充草稿载荷（不上传客户姓名、电话、房号与完整跟进原文）。
 * 对有原文依据的条目默认用 title 作 problem、issueSummary 作 summary，同时携带可选五字段作整理素材。
 *
 * @param {Record<string, any> | null} plan 问题方案对象
 * @param {{ issueSummary?: string, allowMissingEvidence?: boolean, allowMissingSummary?: boolean }} [options={}] 提取选项
 * @returns {Record<string, any> | null} 规范化补充草稿
 */
export function payloadOf(
  plan,
  { issueSummary = '', allowMissingEvidence = false, allowMissingSummary = true } = {},
) {
  if (!plan || typeof plan !== 'object') return null
  const hasEvidence = typeof plan.evidence === 'string' && Boolean(plan.evidence.trim())
  if (!allowMissingEvidence && !hasEvidence) return null

  const rawProblem =
    typeof plan.problem === 'string' && plan.problem.trim()
      ? plan.problem
      : typeof plan.title === 'string'
        ? plan.title
        : ''
  const problem = safeSlice(rawProblem, KNOWLEDGE_LIMITS.problem)
  if (!problem) return null

  const rawSummary =
    typeof plan.summary === 'string' && plan.summary.trim()
      ? plan.summary
      : typeof plan.issueSummary === 'string' && plan.issueSummary.trim()
        ? plan.issueSummary
        : typeof issueSummary === 'string'
          ? issueSummary
          : ''
  const summary = safeSlice(rawSummary, KNOWLEDGE_LIMITS.summary)
  if (!summary && !allowMissingSummary) return null

  const draft = { problem }
  if (summary) draft.summary = summary

  const customerPsychology = safeSlice(plan.customerPsychology, KNOWLEDGE_LIMITS.customerPsychology)
  if (customerPsychology) draft.customerPsychology = customerPsychology

  const responseLogic = sanitizeResponseLogic(plan.responseLogic)
  if (responseLogic.length) draft.responseLogic = responseLogic

  const taboos = safeSlice(plan.taboos, KNOWLEDGE_LIMITS.taboos)
  if (taboos) draft.taboos = taboos

  const rawSolution =
    typeof plan.solution === 'string' && plan.solution.trim()
      ? plan.solution
      : typeof plan.action === 'string'
        ? plan.action
        : ''
  const solution = safeSlice(rawSolution, KNOWLEDGE_LIMITS.solution)
  if (solution) draft.solution = solution

  const talkTrack = safeSlice(plan.talkTrack, KNOWLEDGE_LIMITS.talkTrack)
  if (talkTrack) draft.talkTrack = talkTrack

  return draft
}

/**
 * 校验并组装 POST /supplements 的最终请求体（含幂等 requestId、必填 problem/summary 及可选整理素材）。
 *
 * @param {Record<string, any>} baseDraft 基础草稿
 * @param {{
 *   problem?: string,
 *   summary?: string,
 *   customerPsychology?: string,
 *   responseLogic?: string[],
 *   taboos?: string,
 *   solution?: string,
 *   talkTrack?: string,
 *   explicitFields?: boolean,
 * }} [edits={}] 用户编辑字段
 * @param {string} [requestId] 幂等请求编号（省略时自动生成）
 * @returns {{ ok: true, body: Record<string, any> } | { ok: false, message: string }}
 */
export function buildSupplementSubmitPayload(baseDraft, edits = {}, requestId = '') {
  const source = baseDraft && typeof baseDraft === 'object' ? baseDraft : {}
  const explicit = Boolean(edits && edits.explicitFields)
  const problem = String(edits.problem !== undefined ? edits.problem : source.problem || '').trim()
  const summary = String(edits.summary !== undefined ? edits.summary : source.summary || '').trim()

  if (!problem) return { ok: false, message: '请填写跟进记录' }
  if (problem.length > KNOWLEDGE_LIMITS.problem) {
    return { ok: false, message: `跟进记录最多 ${KNOWLEDGE_LIMITS.problem} 字` }
  }
  if (!summary) return { ok: false, message: '请填写问题总结' }
  if (summary.length > KNOWLEDGE_LIMITS.summary) {
    return { ok: false, message: `问题总结最多 ${KNOWLEDGE_LIMITS.summary} 字` }
  }

  const pickOptionalText = (field, label, max) => {
    const raw =
      edits[field] !== undefined
        ? edits[field]
        : explicit
          ? ''
          : source[field] || ''
    const text = typeof raw === 'string' ? raw.trim() : ''
    if (text.length > max) {
      return { ok: false, message: `${label}最多 ${max} 字` }
    }
    return { ok: true, value: text }
  }

  const psychRes = pickOptionalText('customerPsychology', '客户心理', KNOWLEDGE_LIMITS.customerPsychology)
  if (!psychRes.ok) return psychRes
  const taboosRes = pickOptionalText('taboos', '禁忌', KNOWLEDGE_LIMITS.taboos)
  if (!taboosRes.ok) return taboosRes
  const solutionRes = pickOptionalText('solution', '对应解决方案', KNOWLEDGE_LIMITS.solution)
  if (!solutionRes.ok) return solutionRes
  const talkTrackRes = pickOptionalText('talkTrack', '推荐话术', KNOWLEDGE_LIMITS.talkTrack)
  if (!talkTrackRes.ok) return talkTrackRes

  let logic = []
  const rawLogic =
    edits.responseLogic !== undefined
      ? edits.responseLogic
      : explicit
        ? []
        : source.responseLogic
  if (Array.isArray(rawLogic)) {
    const cleaned = rawLogic
      .filter(item => item !== undefined && item !== null)
      .map(item => String(item).trim())
      .filter(Boolean)
    if (cleaned.length > KNOWLEDGE_LIMITS.responseLogicMax) {
      return { ok: false, message: `应对逻辑最多 ${KNOWLEDGE_LIMITS.responseLogicMax} 项` }
    }
    for (let i = 0; i < cleaned.length; i += 1) {
      if (cleaned[i].length > KNOWLEDGE_LIMITS.responseLogicItem) {
        return {
          ok: false,
          message: `第 ${i + 1} 条应对逻辑最多 ${KNOWLEDGE_LIMITS.responseLogicItem} 字`,
        }
      }
    }
    logic = cleaned
  }

  const finalRequestId = String(requestId || '').trim() || generateSupplementRequestId()
  if (finalRequestId.length > KNOWLEDGE_LIMITS.requestId) {
    return { ok: false, message: '请求编号长度异常，请重新提交' }
  }

  const body = {
    requestId: finalRequestId,
    problem,
    summary,
  }
  if (psychRes.value) body.customerPsychology = psychRes.value
  if (logic.length) body.responseLogic = logic
  if (taboosRes.value) body.taboos = taboosRes.value
  if (solutionRes.value) body.solution = solutionRes.value
  if (talkTrackRes.value) body.talkTrack = talkTrackRes.value

  return { ok: true, body }
}

/**
 * 同步当前会话上下文（按租户、用户、令牌隔离；切换商户或重登时自动清空内存任务表）。
 *
 * @returns {void}
 */
function ensureSessionScope() {
  const session = getSessionStore()
  const preference = getPreferenceStore()
  const tenant = session.tenantId
  const user = session.userId
  const identity = JSON.stringify([tenant, user, session.token])
  if (sessionIdentity !== identity) {
    for (const existing of tasks.values()) {
      existing.request?.abort?.()
      existing.request = null
    }
    tasks.clear()
    sessionIdentity = identity
    storageKey = tenant && user ? `aiSupplementRefs:${tenant}:${user}` : ''
    savedRefs = storageKey ? preference.getSupplementRefs(storageKey).slice() : []
  }
}

/**
 * 获取或创建当前会话下的知识库补充任务状态对象。
 *
 * @param {Record<string, any>} draft 补充草稿载荷
 * @returns {Record<string, any>} 任务状态对象
 */
export function taskFor(draft) {
  ensureSessionScope()
  const problemKey = String(draft?.problem || draft?.title || '').trim()
  const summaryKey = String(draft?.summary || draft?.action || '').trim()
  const key = JSON.stringify([problemKey, summaryKey])
  if (!tasks.has(key)) {
    const ref = savedRefs.find(item => item.key === key)
    const savedTaskId = toKnowledgeIdString(ref?.taskId)
    tasks.set(key, {
      key,
      status: savedTaskId ? 'PENDING' : '',
      taskId: savedTaskId,
      requestId: typeof ref?.requestId === 'string' ? ref.requestId : '',
      submittedBody: ref?.submittedBody && typeof ref.submittedBody === 'object' ? ref.submittedBody : null,
      message: '',
      conflict: '',
      result: null,
      request: null,
    })
  }
  return tasks.get(key)
}

/**
 * 将补充任务编号及幂等请求上下文持久化到本地缓存。
 *
 * @param {Record<string, any>} task 任务对象
 * @returns {void}
 */
function rememberTask(task) {
  if (!storageKey || tasks.get(task.key) !== task) return
  const record = {
    key: task.key,
    taskId: toKnowledgeIdString(task.taskId),
    requestId: task.requestId || '',
    ...(task.submittedBody ? { submittedBody: task.submittedBody } : {}),
  }
  savedRefs = [record, ...savedRefs.filter(item => item.key !== task.key)].slice(0, 100)
  try {
    getPreferenceStore().setSupplementRefs(storageKey, savedRefs)
  } catch {
    // 存储不可用时仅在内存保持
  }
}

/**
 * 从本地缓存移除过期或已重置的任务索引。
 *
 * @param {Record<string, any>} task 任务对象
 * @returns {void}
 */
function forgetTask(task) {
  if (!storageKey) return
  savedRefs = savedRefs.filter(item => item.key !== task.key)
  try {
    getPreferenceStore().setSupplementRefs(storageKey, savedRefs)
  } catch {
    // 忽略存储写入异常
  }
}

/**
 * 主动中止正在进行中的补充提交或轮询请求。
 *
 * @param {Record<string, any> | null} task 任务对象
 * @returns {void}
 */
export function abortSupplementTask(task) {
  if (!task) return
  const req = task.request
  task.request = null
  req?.abort?.()
}

/**
 * 在条目已删除或需独立重新收录时重置任务状态，强制下次提交使用新的 requestId。
 *
 * @param {Record<string, any>} task 任务对象
 * @returns {void}
 */
export function resetTaskForResubmit(task) {
  if (!task) return
  abortSupplementTask(task)
  task.status = ''
  task.taskId = ''
  task.requestId = ''
  task.submittedBody = null
  task.message = ''
  task.conflict = ''
  task.result = null
  forgetTask(task)
}

/**
 * 归一化 SUCCEEDED 响应中的 data.result（确保 knowledgeId 为字符串、entryStatus 明确为 ACTIVE/DELETED）。
 *
 * @param {Record<string, any> | null | undefined} raw 原始 result
 * @returns {Record<string, any> | null} 归一化后的 result
 */
export function normalizeSupplementResult(raw) {
  if (!raw || typeof raw !== 'object') return null
  const problem = typeof raw.problem === 'string' ? raw.problem : String(raw.title || '')
  const title = typeof raw.title === 'string' && raw.title ? raw.title : problem
  const entryStatus = raw.entryStatus === 'DELETED' ? 'DELETED' : 'ACTIVE'
  return {
    knowledgeId: toKnowledgeIdString(raw.knowledgeId),
    problem,
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    alreadyExists: Boolean(raw.alreadyExists),
    entryStatus,
    title,
  }
}

/**
 * 提交新的知识库补充任务或轮询查询已有任务状态。
 * - 网络重试或 FAILED 重试时自动沿用同一 requestId 和请求体；
 * - 响应中的 taskId 和 knowledgeId 均严格保存为字符串；
 * - 遇到 409 REQUEST_ID_CONFLICT 自动清空旧 requestId 以便下次独立提交；
 * - 遇到 404 查询不到任务时清理本地陈旧任务编号。
 *
 * @param {Record<string, any>} task 任务状态对象
 * @param {Record<string, any>} body 请求体（查询时可省略）
 * @param {boolean} submit true 为 POST 提交，false 为 GET 查询进度
 * @param {{ supplementsUrl?: string, request?: (opts: any) => any, readToken?: () => string, onUnauthorized?: () => void }} [deps={}] 注入依赖
 * @returns {Promise<void>}
 */
export async function advanceSupplementTask(task, body, submit, deps = {}) {
  if (task.request) return task.request
  task.message = ''
  task.conflict = ''

  const supplementsBase = deps.supplementsUrl || endpoints.salesKnowledgeSupplements
  let req
  if (submit) {
    const requestId =
      String(body?.requestId || '').trim() ||
      task.requestId ||
      generateSupplementRequestId()
    const payload = { ...body, requestId }
    task.requestId = requestId
    task.submittedBody = payload
    rememberTask(task)
    req = requestCancelableJson(supplementsBase, 'POST', payload, deps)
  } else {
    const taskId = toKnowledgeIdString(task.taskId)
    req = requestCancelableJson(
      `${supplementsBase}/${encodeURIComponent(taskId)}`,
      'GET',
      undefined,
      deps,
    )
  }

  const run = req
    .then(data => {
      const nextTaskId = toKnowledgeIdString(data?.taskId)
      if (!nextTaskId || !VALID_STATUSES.includes(data?.status)) {
        throw new Error('知识库任务响应异常')
      }
      const nextStatus = data.status
      Object.assign(task, {
        status: nextStatus,
        taskId: nextTaskId,
        message: nextStatus === 'FAILED' ? data.message || '整理失败，请重试' : '',
        conflict: '',
        result: normalizeSupplementResult(data.result),
      })
      rememberTask(task)
    })
    .catch(err => {
      if (task.request !== run) return
      task.message = err?.message || '网络异常，请重试'
      task.conflict = err?.conflict || ''
      if (err?.conflict === KNOWLEDGE_CONFLICT.REQUEST_ID_CONFLICT) {
        task.requestId = ''
        task.submittedBody = null
        forgetTask(task)
      } else if (!submit && err?.kind === KNOWLEDGE_ERROR_KIND.NOT_FOUND) {
        task.taskId = ''
        task.status = ''
        forgetTask(task)
      }
    })
    .finally(() => {
      if (task.request === run) {
        task.request = null
      }
    })

  run.abort = req.abort
  task.request = run
  return run
}

/**
 * 测试辅助：清空模块内内存任务缓存与会话标识。
 *
 * @returns {void}
 */
export function clearSupplementTaskCache() {
  for (const existing of tasks.values()) {
    existing.request?.abort?.()
  }
  tasks.clear()
  sessionIdentity = ''
  storageKey = ''
  savedRefs = []
}
