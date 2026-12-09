import { endpoints } from './client.js'
import { clientConfig } from './environment.js'
import { getSessionStore } from '../stores/session.js'
import { expireSession } from '../stores/session-storage.js'

const REQUEST_TIMEOUT = 30000

export const KNOWLEDGE_LIMITS = {
  requestId: 64,
  problem: 120,
  summary: 500,
  customerPsychology: 500,
  responseLogicMin: 1,
  responseLogicMax: 6,
  responseLogicItem: 250,
  taboos: 500,
  solution: 2000,
  talkTrack: 1000,
  pageSizeDefault: 10,
  pageSizeMax: 100,
}

export const KNOWLEDGE_CONFLICT = {
  VERSION_CONFLICT: 'VERSION_CONFLICT',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
  REQUEST_ID_CONFLICT: 'REQUEST_ID_CONFLICT',
}

export const KNOWLEDGE_ERROR_KIND = {
  AUTH: 'auth',
  FORBIDDEN: 'forbidden',
  NOT_FOUND: 'not_found',
  CONFLICT: 'conflict',
  VALIDATION: 'validation',
  BUSINESS: 'business',
  HTTP: 'http',
  TIMEOUT: 'timeout',
  NETWORK: 'network',
}

/**
 * 构造标准化的租户专属私有模型训练异常对象。
 *
 * @param {string} kind 错误分类
 * @param {string} message 用户可读提示文案
 * @param {{ code?: number | string, status?: number, rawMsg?: string, conflict?: string }} [meta={}] 附加元数据
 * @returns {Error} 标准化错误对象
 */
export function createKnowledgeError(kind, message, meta = {}) {
  const err = new Error(message)
  err.kind = kind
  err.code = meta.code
  err.status = meta.status
  err.rawMsg = meta.rawMsg || ''
  err.conflict = meta.conflict || ''
  return err
}

/**
 * 将任务或知识条目标识严格转换为字符串，禁止数值化防止精度丢失。
 *
 * @param {string | number | null | undefined} value 原始标识
 * @returns {string} 字符串标识
 */
export function toKnowledgeIdString(value) {
  if (value === undefined || value === null) return ''
  return typeof value === 'string' ? value.trim() : String(value).trim()
}

/**
 * 按接口规范解析 HTTP 状态码与 R<T> 响应体，统一处理 400/401/403/404/409。
 *
 * @param {number} statusCode HTTP 状态码
 * @param {any} body 响应体
 * @param {{ onUnauthorized?: () => void }} [options={}] 回调选项
 * @returns {{ ok: true, data: any } | { ok: false, error: Error }} 解析结果
 */
export function classifyKnowledgeResponse(statusCode, body, { onUnauthorized } = {}) {
  const hasObjectBody = body && typeof body === 'object'
  const rawCode = hasObjectBody ? body.code : undefined
  const numericCode = rawCode !== undefined && rawCode !== null && rawCode !== '' ? Number(rawCode) : undefined
  const rawMsg = hasObjectBody && typeof body.msg === 'string' ? body.msg.trim() : ''

  if (statusCode === 401 || numericCode === 401) {
    onUnauthorized?.()
    return {
      ok: false,
      error: createKnowledgeError(KNOWLEDGE_ERROR_KIND.AUTH, '登录已过期，请重新登录', {
        code: numericCode ?? 401,
        status: statusCode,
        rawMsg,
      }),
    }
  }

  if (statusCode === 403 || numericCode === 403) {
    return {
      ok: false,
      error: createKnowledgeError(
        KNOWLEDGE_ERROR_KIND.FORBIDDEN,
        rawMsg || '权限不足或当前商户尚未启用',
        { code: numericCode ?? 403, status: statusCode, rawMsg },
      ),
    }
  }

  if (statusCode === 404 || numericCode === 404) {
    return {
      ok: false,
      error: createKnowledgeError(
        KNOWLEDGE_ERROR_KIND.NOT_FOUND,
        rawMsg || '当前账号及租户范围内找不到该条目或任务',
        { code: numericCode ?? 404, status: statusCode, rawMsg },
      ),
    }
  }

  if (statusCode === 409 || numericCode === 409) {
    if (rawMsg === KNOWLEDGE_CONFLICT.VERSION_CONFLICT) {
      return {
        ok: false,
        error: createKnowledgeError(
          KNOWLEDGE_ERROR_KIND.CONFLICT,
          '条目已被更新，已为你重新加载最新详情',
          {
            code: numericCode ?? 409,
            status: statusCode,
            rawMsg,
            conflict: KNOWLEDGE_CONFLICT.VERSION_CONFLICT,
          },
        ),
      }
    }
    if (rawMsg === KNOWLEDGE_CONFLICT.DUPLICATE_ENTRY) {
      return {
        ok: false,
        error: createKnowledgeError(
          KNOWLEDGE_ERROR_KIND.CONFLICT,
          '知识库已存在相同条目，请按问题和总结查找已收录条目',
          {
            code: numericCode ?? 409,
            status: statusCode,
            rawMsg,
            conflict: KNOWLEDGE_CONFLICT.DUPLICATE_ENTRY,
          },
        ),
      }
    }
    if (rawMsg === KNOWLEDGE_CONFLICT.REQUEST_ID_CONFLICT) {
      return {
        ok: false,
        error: createKnowledgeError(
          KNOWLEDGE_ERROR_KIND.CONFLICT,
          '提交编号冲突，请核对提交内容后重新发起独立提交',
          {
            code: numericCode ?? 409,
            status: statusCode,
            rawMsg,
            conflict: KNOWLEDGE_CONFLICT.REQUEST_ID_CONFLICT,
          },
        ),
      }
    }
    return {
      ok: false,
      error: createKnowledgeError(KNOWLEDGE_ERROR_KIND.CONFLICT, rawMsg || '数据存在冲突，请刷新后重试', {
        code: numericCode ?? 409,
        status: statusCode,
        rawMsg,
      }),
    }
  }

  if (statusCode === 400 || numericCode === 400) {
    return {
      ok: false,
      error: createKnowledgeError(
        KNOWLEDGE_ERROR_KIND.VALIDATION,
        rawMsg || '请求参数校验失败，请检查填写内容或先选择商户',
        { code: numericCode ?? 400, status: statusCode, rawMsg },
      ),
    }
  }

  if (statusCode !== 200) {
    return {
      ok: false,
      error: createKnowledgeError(
        KNOWLEDGE_ERROR_KIND.HTTP,
        rawMsg || `服务请求失败（${statusCode}）`,
        { code: numericCode ?? statusCode, status: statusCode, rawMsg },
      ),
    }
  }

  if (!hasObjectBody) {
    return {
      ok: false,
      error: createKnowledgeError(KNOWLEDGE_ERROR_KIND.HTTP, '响应数据异常，请稍后重试', {
        status: statusCode,
      }),
    }
  }

  if (numericCode !== 0 && numericCode !== 200) {
    return {
      ok: false,
      error: createKnowledgeError(
        KNOWLEDGE_ERROR_KIND.BUSINESS,
        rawMsg || '操作失败，请稍后重试',
        { code: numericCode, status: statusCode, rawMsg },
      ),
    }
  }

  return { ok: true, data: body.data }
}

/**
 * 组装专属私有模型训练接口请求头，沿用商家端 Authorization 与 Clientid。
 *
 * @param {() => string} [readToken] 读取登录令牌回调
 * @returns {Record<string, string>} 请求头对象
 */
export function buildKnowledgeHeaders(readToken = () => getSessionStore().token) {
  const headers = {
    'content-type': 'application/json',
    Clientid: clientConfig.clientId,
    'content-language': 'zh_CN',
  }
  const token = readToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

/**
 * 归一化知识条目列表单行数据，确保 knowledgeId 始终为字符串。
 *
 * @param {Record<string, any> | null | undefined} row 原始行对象
 * @returns {{ knowledgeId: string, problem: string, summary: string, updatedAt: string, version: number }}
 */
export function normalizeKnowledgeRow(row) {
  const item = row && typeof row === 'object' ? row : {}
  return {
    knowledgeId: toKnowledgeIdString(item.knowledgeId),
    problem: typeof item.problem === 'string' ? item.problem : String(item.problem || ''),
    summary: typeof item.summary === 'string' ? item.summary : String(item.summary || ''),
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : String(item.updatedAt || ''),
    version: Number.isFinite(Number(item.version)) ? Number(item.version) : 0,
  }
}

/**
 * 归一化知识条目完整七字段详情。
 *
 * @param {Record<string, any> | null | undefined} raw 原始详情数据
 * @returns {Record<string, any>} 标准详情对象
 */
export function normalizeKnowledgeDetail(raw) {
  const item = raw && typeof raw === 'object' ? raw : {}
  const responseLogic = Array.isArray(item.responseLogic)
    ? item.responseLogic
        .filter(step => step !== undefined && step !== null)
        .map(step => String(step).trim())
        .filter(Boolean)
    : []
  return {
    knowledgeId: toKnowledgeIdString(item.knowledgeId),
    version: Number.isFinite(Number(item.version)) ? Number(item.version) : 0,
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : String(item.updatedAt || ''),
    problem: typeof item.problem === 'string' ? item.problem : String(item.problem || ''),
    summary: typeof item.summary === 'string' ? item.summary : String(item.summary || ''),
    customerPsychology:
      typeof item.customerPsychology === 'string'
        ? item.customerPsychology
        : String(item.customerPsychology || ''),
    responseLogic,
    taboos: typeof item.taboos === 'string' ? item.taboos : String(item.taboos || ''),
    solution: typeof item.solution === 'string' ? item.solution : String(item.solution || ''),
    talkTrack: typeof item.talkTrack === 'string' ? item.talkTrack : String(item.talkTrack || ''),
  }
}

/**
 * 对人工编辑的七字段及 version 去首尾空白后执行完整校验。
 *
 * @param {Record<string, any>} form 表单数据
 * @param {{ requireVersion?: boolean }} [options={}] 校验选项
 * @returns {{ ok: true, payload: Record<string, any> } | { ok: false, field: string, message: string }}
 */
export function validateKnowledgeEntryForm(form, { requireVersion = true } = {}) {
  const source = form && typeof form === 'object' ? form : {}

  const version = Number(source.version)
  if (requireVersion && (!Number.isInteger(version) || version < 0)) {
    return { ok: false, field: 'version', message: '缺少有效的条目版本号，请刷新详情后重试' }
  }

  const textRules = [
    { field: 'problem', label: '问题', max: KNOWLEDGE_LIMITS.problem },
    { field: 'summary', label: '核心总结', max: KNOWLEDGE_LIMITS.summary },
    { field: 'customerPsychology', label: '客户心理', max: KNOWLEDGE_LIMITS.customerPsychology },
    { field: 'taboos', label: '禁忌', max: KNOWLEDGE_LIMITS.taboos },
    { field: 'solution', label: '解决方案', max: KNOWLEDGE_LIMITS.solution },
    { field: 'talkTrack', label: '推荐话术', max: KNOWLEDGE_LIMITS.talkTrack },
  ]

  const cleaned = {}
  for (const rule of textRules) {
    const value = typeof source[rule.field] === 'string' ? source[rule.field].trim() : ''
    if (!value) {
      return { ok: false, field: rule.field, message: `请填写${rule.label}` }
    }
    if (value.length > rule.max) {
      return { ok: false, field: rule.field, message: `${rule.label}最多 ${rule.max} 字` }
    }
    cleaned[rule.field] = value
  }

  const rawSteps = Array.isArray(source.responseLogic) ? source.responseLogic : []
  const trimmedSteps = rawSteps.map(step => (typeof step === 'string' ? step.trim() : ''))
  if (
    trimmedSteps.length < KNOWLEDGE_LIMITS.responseLogicMin ||
    trimmedSteps.length > KNOWLEDGE_LIMITS.responseLogicMax
  ) {
    return {
      ok: false,
      field: 'responseLogic',
      message: `应对逻辑需填写 ${KNOWLEDGE_LIMITS.responseLogicMin} 至 ${KNOWLEDGE_LIMITS.responseLogicMax} 项`,
    }
  }
  for (let i = 0; i < trimmedSteps.length; i += 1) {
    const step = trimmedSteps[i]
    if (!step) {
      return { ok: false, field: 'responseLogic', message: `第 ${i + 1} 条应对逻辑不能为空` }
    }
    if (step.length > KNOWLEDGE_LIMITS.responseLogicItem) {
      return {
        ok: false,
        field: 'responseLogic',
        message: `第 ${i + 1} 条应对逻辑最多 ${KNOWLEDGE_LIMITS.responseLogicItem} 字`,
      }
    }
  }

  return {
    ok: true,
    payload: {
      ...(requireVersion ? { version } : {}),
      problem: cleaned.problem,
      summary: cleaned.summary,
      customerPsychology: cleaned.customerPsychology,
      responseLogic: trimmedSteps,
      taboos: cleaned.taboos,
      solution: cleaned.solution,
      talkTrack: cleaned.talkTrack,
    },
  }
}

/**
 * 拼接 URL 查询参数。
 *
 * @param {string} baseUrl 基础 URL
 * @param {Record<string, string | number | undefined | null>} query 查询参数键值
 * @returns {string} 完整 URL
 */
function appendQuery(baseUrl, query) {
  const pairs = []
  for (const [key, val] of Object.entries(query || {})) {
    if (val === undefined || val === null || val === '') continue
    pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(val))}`)
  }
  if (!pairs.length) return baseUrl
  return `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}${pairs.join('&')}`
}

/**
 * 创建支持依赖注入的租户专属私有模型训练 API 客户端（便于单元测试与运行时复用）。
 *
 * @param {{
 *   entriesUrl?: string,
 *   request?: (options: any) => any,
 *   readToken?: () => string,
 *   onUnauthorized?: () => void,
 * }} [deps={}] 注入依赖
 */
export function createSalesKnowledgeApi(deps = {}) {
  const entriesBase = deps.entriesUrl || endpoints.salesKnowledgeEntries
  const readToken = deps.readToken || (() => getSessionStore().token)
  const onUnauthorized = deps.onUnauthorized || expireSession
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

  /**
   * 发起支持主动取消的 JSON 请求，并统一按知识库错误规范解析响应。
   *
   * @param {string} url 请求地址
   * @param {'GET' | 'POST' | 'PUT' | 'DELETE'} method HTTP 方法
   * @param {Record<string, any>} [data] 请求体
   * @param {{ timeout?: number, requireData?: boolean }} [options={}] 选项
   * @returns {Promise<any> & { abort: () => void }}
   */
  function requestJson(url, method, data, { timeout = REQUEST_TIMEOUT, requireData = true } = {}) {
    let task = null
    const promise = new Promise((resolve, reject) => {
      try {
        task = invokeRequest({
          url,
          method,
          header: buildKnowledgeHeaders(readToken),
          ...(data !== undefined ? { data } : {}),
          timeout,
          success(res) {
            const parsed = classifyKnowledgeResponse(res?.statusCode, res?.data, { onUnauthorized })
            if (!parsed.ok) {
              reject(parsed.error)
              return
            }
            if (requireData && (parsed.data === undefined || parsed.data === null)) {
              reject(
                createKnowledgeError(KNOWLEDGE_ERROR_KIND.BUSINESS, '暂无返回结果', {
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
              reject(createKnowledgeError(KNOWLEDGE_ERROR_KIND.TIMEOUT, '请求超时，请稍后重试'))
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
      if (task && typeof task.abort === 'function') task.abort()
    }
    return promise
  }

  /**
   * 分页搜索本租户专属私有模型训练条目列表。
   *
   * @param {{ keyword?: string, pageNum?: number, pageSize?: number }} [params={}] 查询参数
   * @returns {Promise<{ rows: any[], total: number }> & { abort: () => void }}
   */
  function listKnowledgeEntries({ keyword = '', pageNum = 1, pageSize = KNOWLEDGE_LIMITS.pageSizeDefault } = {}) {
    const safePage = Math.max(1, Math.floor(Number(pageNum) || 1))
    const safeSize = Math.min(
      KNOWLEDGE_LIMITS.pageSizeMax,
      Math.max(1, Math.floor(Number(pageSize) || KNOWLEDGE_LIMITS.pageSizeDefault)),
    )
    const trimmedKeyword = typeof keyword === 'string' ? keyword.trim() : ''
    const url = appendQuery(entriesBase, {
      ...(trimmedKeyword ? { keyword: trimmedKeyword } : {}),
      pageNum: safePage,
      pageSize: safeSize,
    })
    const req = requestJson(url, 'GET', undefined)
    const wrapped = req.then(data => {
      const rows = Array.isArray(data?.rows) ? data.rows.map(normalizeKnowledgeRow) : []
      const total = Number.isFinite(Number(data?.total)) ? Number(data.total) : rows.length
      return { rows, total }
    })
    wrapped.abort = req.abort
    return wrapped
  }

  /**
   * 读取单个知识条目的完整七字段详情。
   *
   * @param {string} knowledgeId 知识条目 ID（字符串）
   * @returns {Promise<Record<string, any>> & { abort: () => void }}
   */
  function getKnowledgeEntryDetail(knowledgeId) {
    const id = toKnowledgeIdString(knowledgeId)
    if (!id) {
      const p = Promise.reject(
        createKnowledgeError(KNOWLEDGE_ERROR_KIND.VALIDATION, '缺少知识条目编号'),
      )
      p.abort = () => {}
      return p
    }
    const url = `${entriesBase}/${encodeURIComponent(id)}`
    const req = requestJson(url, 'GET', undefined)
    const wrapped = req.then(data => normalizeKnowledgeDetail(data))
    wrapped.abort = req.abort
    return wrapped
  }

  /**
   * 保存知识条目修改（校验 version 与全部七字段）。
   *
   * @param {string} knowledgeId 知识条目 ID（字符串）
   * @param {Record<string, any>} form 包含 version 和七字段的表单数据
   * @returns {Promise<Record<string, any>> & { abort: () => void }}
   */
  function updateKnowledgeEntry(knowledgeId, form) {
    const id = toKnowledgeIdString(knowledgeId)
    if (!id) {
      const p = Promise.reject(
        createKnowledgeError(KNOWLEDGE_ERROR_KIND.VALIDATION, '缺少知识条目编号'),
      )
      p.abort = () => {}
      return p
    }
    const checked = validateKnowledgeEntryForm(form, { requireVersion: true })
    if (!checked.ok) {
      const p = Promise.reject(
        createKnowledgeError(KNOWLEDGE_ERROR_KIND.VALIDATION, checked.message),
      )
      p.abort = () => {}
      return p
    }
    const url = `${entriesBase}/${encodeURIComponent(id)}`
    const req = requestJson(url, 'PUT', checked.payload)
    const wrapped = req.then(data => normalizeKnowledgeDetail(data))
    wrapped.abort = req.abort
    return wrapped
  }

  /**
   * 删除知识条目（query 传当前 version）。
   *
   * @param {string} knowledgeId 知识条目 ID（字符串）
   * @param {number | string} version 当前版本号
   * @returns {Promise<{ knowledgeId: string, deleted: boolean }> & { abort: () => void }}
   */
  function deleteKnowledgeEntry(knowledgeId, version) {
    const id = toKnowledgeIdString(knowledgeId)
    const ver = Number(version)
    if (!id) {
      const p = Promise.reject(
        createKnowledgeError(KNOWLEDGE_ERROR_KIND.VALIDATION, '缺少知识条目编号'),
      )
      p.abort = () => {}
      return p
    }
    if (!Number.isInteger(ver) || ver < 0) {
      const p = Promise.reject(
        createKnowledgeError(KNOWLEDGE_ERROR_KIND.VALIDATION, '缺少有效的版本号，请刷新详情后重试'),
      )
      p.abort = () => {}
      return p
    }
    const url = appendQuery(`${entriesBase}/${encodeURIComponent(id)}`, { version: ver })
    const req = requestJson(url, 'DELETE', undefined)
    const wrapped = req.then(data => ({
      knowledgeId: toKnowledgeIdString(data?.knowledgeId) || id,
      deleted: Boolean(data?.deleted ?? true),
    }))
    wrapped.abort = req.abort
    return wrapped
  }

  return {
    requestJson,
    listKnowledgeEntries,
    getKnowledgeEntryDetail,
    updateKnowledgeEntry,
    deleteKnowledgeEntry,
  }
}

const defaultApi = createSalesKnowledgeApi()

export const listKnowledgeEntries = defaultApi.listKnowledgeEntries
export const getKnowledgeEntryDetail = defaultApi.getKnowledgeEntryDetail
export const updateKnowledgeEntry = defaultApi.updateKnowledgeEntry
export const deleteKnowledgeEntry = defaultApi.deleteKnowledgeEntry
