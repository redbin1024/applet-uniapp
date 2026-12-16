import { ref } from 'vue'
import { getAiAdviceRequestUrl } from '../utils/aiAdviceRequest.js'
import { endpoints } from '../api/client.js'
import { clientConfig } from '../api/environment.js'
import {
  SSE_ERROR_KIND,
  makeSseError,
  openSseStream,
  redirectToLogin,
  supportsChunkedRequest,
} from '../utils/sseStream.js'
import {
  buildFollowUpCacheKey,
  getCachedAiResult,
  removeCachedAiResult,
  replayFollowUpAdvice,
  setCachedAiResult,
} from '../utils/aiAdviceCache.js'
import { getSessionStore } from '../stores/session.js'

const REQUEST_TIMEOUT = 120000
const MAX_CONTENT_CHARS = 2000
const MAX_FOLLOW_UP_LOG = 1000
const MAX_ISSUE_SUMMARY = 500
const ALLOWED_ROLES = ['BOSS', 'ADMIN', 'SALES_MANAGER', 'APP_SUPER_ADMIN', 'SUPERADMIN', 'SALES']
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
]

/**
 * 校验当前登录账号是否拥有客资跟进 AI 点评权限。
 *
 * @returns {boolean} 是否允许使用跟进 AI 功能
 */
export function canUseFollowUpAi() {
  return getSessionStore().canUseFollowUpAi
}

/**
 * 构造跟进 AI 接口请求头。
 *
 * @param {boolean} [stream=false] 是否为 SSE 流式请求
 * @param {{ includeAuth?: boolean }} [options={}] 请求头附加选项
 * @returns {Record<string, string>} 请求头对象
 */
function buildAiHeaders(stream = false, options = {}) {
  const includeAuth = options.includeAuth !== false
  const headers = {
    'content-type': 'application/json',
    Clientid: clientConfig.clientId,
    'content-language': 'zh_CN',
  }
  if (includeAuth) {
    const token = getSessionStore().token
    if (token) headers.Authorization = `Bearer ${token}`
  }
  if (stream) headers.Accept = 'text/event-stream, application/json'
  return headers
}

/**
 * 校验跟进原文与核心问题总结是否满足请求长度与必填要求。
 *
 * @param {string} content 跟进原文
 * @param {string | undefined} issueSummary 核心问题总结
 * @param {{ allowOmittedSummary?: boolean }} [options={}] 校验选项
 * @returns {{ ok: boolean, message?: string, body?: Record<string, any> }} 校验结果
 */
export function validateFollowUpText(content, issueSummary, options = {}) {
  const text = typeof content === 'string' ? content.trim() : ''
  const summary = typeof issueSummary === 'string' ? issueSummary.trim() : ''
  if (!text) return { ok: false, message: '请填写跟进原文' }
  if (text.length > MAX_CONTENT_CHARS) return { ok: false, message: `跟进原文最多 ${MAX_CONTENT_CHARS} 字` }
  if (options.allowOmittedSummary && issueSummary === undefined) return { ok: true, body: { content: text } }
  if (!summary) return { ok: false, message: '请填写核心问题总结' }
  if (summary.length > MAX_ISSUE_SUMMARY) return { ok: false, message: `核心问题总结最多 ${MAX_ISSUE_SUMMARY} 字` }
  return { ok: true, body: { content: text, issueSummary: summary } }
}

/**
 * 校验并构造保存跟进记录时所需的 followUpLog 与 issueSummary 字段。
 *
 * @param {string} content 跟进原文
 * @param {string} issueSummary 核心问题总结
 * @param {boolean} [optional=false] 是否允许两者同时留空（用于新增客户首条跟进）
 * @returns {{ ok: boolean, message?: string, body?: Record<string, any> }} 校验与组装结果
 */
export function followUpSaveFields(content, issueSummary, optional = false) {
  const text = typeof content === 'string' ? content.trim() : ''
  const summary = typeof issueSummary === 'string' ? issueSummary.trim() : ''
  if (optional && !text && !summary) return { ok: true, body: {} }
  if (!text) return { ok: false, message: '请填写跟进原文' }
  if (text.length > MAX_FOLLOW_UP_LOG) return { ok: false, message: `跟进原文最多 ${MAX_FOLLOW_UP_LOG} 字` }
  if (!summary) return { ok: false, message: '请填写核心问题总结' }
  if (summary.length > MAX_ISSUE_SUMMARY) return { ok: false, message: `核心问题总结最多 ${MAX_ISSUE_SUMMARY} 字` }
  return { ok: true, body: { followUpLog: text, issueSummary: summary } }
}

/**
 * 创建空白的跟进 AI 点评展示数据结构。
 *
 * @returns {Record<string, any>} 初始点评对象
 */
function createEmptyAdvice() {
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
  }
}

/**
 * 归一化单个流式字段增量。
 *
 * @param {string} field 字段名
 * @param {any} value 字段值
 * @returns {Record<string, any>} 归一化后的增量对象
 */
function normalizeSection(field, value) {
  const toStrArray = list =>
    Array.isArray(list)
      ? list.filter(it => it !== undefined && it !== null && String(it).trim() !== '').map(String)
      : []
  if (field === 'issuePlans') return { issuePlans: Array.isArray(value) ? value : [] }
  if (['issueSummary', 'qualityLevel', 'summary', 'polishedContent', 'basisStatement'].includes(field)) {
    return { [field]: String(value || '').trim() }
  }
  if (field === 'strengths') return { strengths: toStrArray(value) }
  if (field === 'gaps') {
    return {
      gaps: (Array.isArray(value) ? value : [])
        .map(it => ({ point: String(it?.point || '').trim(), suggestion: String(it?.suggestion || '').trim() }))
        .filter(it => it.point || it.suggestion),
    }
  }
  if (field === 'suggestions') {
    return {
      suggestions: (Array.isArray(value) ? value : [])
        .map(it => ({ title: String(it?.title || '').trim(), action: String(it?.action || '').trim() }))
        .filter(it => it.title || it.action),
    }
  }
  if (field === 'talkTracks') {
    return {
      talkTracks: (Array.isArray(value) ? value : [])
        .map(it => ({
          scenario: String(it?.scenario || '').trim(),
          objective: String(it?.objective || '').trim(),
          content: String(it?.content || '').trim(),
        }))
        .filter(it => it.content || it.scenario || it.objective),
    }
  }
  return {}
}

/**
 * 补充质量等级样式类与是否存在有效内容的派生标志。
 *
 * @param {Record<string, any>} advice 点评对象
 * @returns {Record<string, any>} 更新后的点评对象
 */
function withDerived(advice) {
  const level = advice.qualityLevel ? String(advice.qualityLevel) : ''
  advice.qualityClass = !level
    ? ''
    : level.includes('优秀')
      ? 'ai-quality-good'
      : level.includes('待改进')
        ? 'ai-quality-warn'
        : 'ai-quality-ok'
  advice.hasContent = Boolean(
    advice.issuePlans.length ||
      advice.qualityLevel ||
      advice.summary ||
      advice.strengths.length ||
      advice.gaps.length ||
      advice.suggestions.length ||
      advice.talkTracks.length ||
      advice.polishedContent ||
      advice.basisStatement,
  )
  return advice
}

/**
 * 将完整接口响应转换为标准点评结构。
 *
 * @param {Record<string, any>} raw 接口返回 data
 * @returns {Record<string, any>} 标准点评结构
 */
function adviceFromResult(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  let advice = createEmptyAdvice()
  ADVICE_FIELDS.forEach(field => {
    advice = Object.assign(advice, normalizeSection(field, source[field]))
  })
  return withDerived(advice)
}

/**
 * 创建初始的跟进 AI 面板报告状态。
 *
 * @returns {Record<string, any>} 初始报告对象
 */
function createEmptyReport() {
  return { status: 'idle', fromCache: false, data: null, feedbackPlan: null, thinking: '', error: '' }
}

/**
 * 同步调用单条跟进专家建议接口（用于不支持分块接收的低版本基础库兜底）。
 *
 * @param {Record<string, any>} body 请求体
 * @param {{ publicMode?: boolean, forceRefresh?: boolean }} [options={}] 调用选项
 * @returns {Promise<Record<string, any>> & { abort?: () => void }} 同步请求 Promise
 */
function requestExpertAdviceSync(body, options = {}) {
  const publicMode = options.publicMode === true
  let task = null
  const promise = new Promise((resolve, reject) => {
    task = uni.request({
      url: getAiAdviceRequestUrl(endpoints.customerFollowUpExpertAdvice, options.forceRefresh),
      method: 'POST',
      header: buildAiHeaders(false),
      data: body,
      timeout: REQUEST_TIMEOUT,
      success(res) {
        const resp = res.data
        const code = resp?.code
        if (res.statusCode === 401 || code === 401) {
          if (!publicMode) redirectToLogin()
          reject(
            makeSseError(
              SSE_ERROR_KIND.AUTH,
              publicMode ? resp?.msg || '当前暂未开放免登录访问，请登录后体验' : '登录已过期，请重新登录',
              code,
            ),
          )
          return
        }
        if (res.statusCode === 403 || code === 403) {
          reject(makeSseError(SSE_ERROR_KIND.FORBIDDEN, resp?.msg || '当前角色无权使用该功能', code))
          return
        }
        if (res.statusCode !== 200 || !resp || (resp.code !== 0 && resp.code !== 200) || !resp.data) {
          reject(makeSseError(SSE_ERROR_KIND.BUSINESS, resp?.msg || 'AI建议暂时不可用，请稍后重试', resp?.code))
          return
        }
        resolve(resp.data)
      },
      fail(err) {
        const msg = err?.errMsg || ''
        if (msg.includes('timeout')) reject(makeSseError(SSE_ERROR_KIND.TIMEOUT, '生成超时，请稍后重试'))
        else reject(makeSseError(SSE_ERROR_KIND.NETWORK, '网络异常，请检查网络后重试'))
      },
    })
  })
  promise.abort = () => task?.abort?.()
  return promise
}

/**
 * 单条跟进记录 AI 专家分析组合式函数，封装流式 SSE 接收、同步兜底与 page-container 返回拦截。
 *
 * @param {() => string} [getCustomerId] 获取当前客户 ID 的回调（用于切换客资时隔离异步结果）
 * @param {{ publicMode?: boolean, requireSummary?: boolean, useLocalCache?: boolean }} [config={}] 可选运行模式配置
 * @returns {Record<string, any>} AI 面板响应式状态与控制方法
 */
export function useFollowUpAiAdvice(getCustomerId = () => '', config = {}) {
  const publicMode = config?.publicMode === true
  const requireSummary = config?.requireSummary === true
  const useLocalCache = config?.useLocalCache !== false
  const followUpAiEnabled = ref(publicMode ? true : canUseFollowUpAi())
  const followUpPanelVisible = ref(false)
  const followUpReport = ref(createEmptyReport())
  const analysisContent = ref('')
  const analysisSummary = ref('')
  const analysisContext = ref('')

  let currentRun = null
  let queuedTimer = null
  let programmaticClosing = false
  let ignoreBackUntil = 0

  /**
   * 取消已排队的自动触发 AI 分析定时任务。
   *
   * @returns {void}
   */
  function cancelQueuedFollowUpAnalysis() {
    if (queuedTimer) {
      clearTimeout(queuedTimer)
      queuedTimer = null
    }
  }

  /**
   * 延迟排队触发自动 AI 点评，避免失焦瞬间与按钮点击冲突。
   *
   * @param {() => void} fn 触发回调
   * @returns {void}
   */
  function queueFollowUpAnalysis(fn) {
    cancelQueuedFollowUpAnalysis()
    queuedTimer = setTimeout(() => {
      queuedTimer = null
      fn?.()
    }, 180)
  }

  /**
   * 刷新当前账号的 AI 功能权限标志。
   */
  function updateFollowUpAiPermission() {
    followUpAiEnabled.value = publicMode ? true : canUseFollowUpAi()
  }

  /**
   * 中止正在进行的 AI 分析流请求。
   */
  function abortFollowUpAnalysis() {
    const run = currentRun
    currentRun = null
    run?.request?.abort?.()
  }

  /**
   * 关闭跟进 AI 分析面板并清理状态，主动关闭时设置保护标志防止迟到的返回事件误关新面板。
   *
   * @param {{ fromBack?: boolean }} [options={}] 关闭来源选项
   */
  function closeFollowUpPanel(options = {}) {
    const fromBack = options?.fromBack === true
    const wasVisible = followUpPanelVisible.value
    abortFollowUpAnalysis()
    if (wasVisible && !fromBack) {
      programmaticClosing = true
    } else if (fromBack) {
      programmaticClosing = false
      ignoreBackUntil = 0
    }
    followUpReport.value = createEmptyReport()
    followUpPanelVisible.value = false
    analysisContent.value = ''
    analysisSummary.value = ''
    analysisContext.value = ''
  }

  /**
   * 响应 page-container 的 beforeleave 事件，过滤主动关闭产生的延迟回调。
   */
  function onFollowUpBackClose() {
    if (programmaticClosing) {
      programmaticClosing = false
      ignoreBackUntil = 0
      return
    }
    if (ignoreBackUntil && Date.now() < ignoreBackUntil) {
      ignoreBackUntil = 0
      return
    }
    if (followUpPanelVisible.value) closeFollowUpPanel({ fromBack: true })
  }

  /**
   * 响应 page-container 的 afterleave 事件，重置关闭保护标记。
   */
  function onFollowUpAfterLeave() {
    programmaticClosing = false
    ignoreBackUntil = 0
  }

  /**
   * 发起单条跟进记录的 AI 专家分析请求：
   * - 未强制刷新且命中本地缓存时，以流式回放快速展示；
   * - 未命中缓存或用户主动刷新时，走真实流式 SSE（低版本回退同步）并写入缓存。
   *
   * @param {{ forceRefresh?: boolean }} [options={}] 请求选项
   */
  function generateFollowUpAnalysis(options = {}) {
    const forceRefresh = options?.forceRefresh === true
    if (!followUpPanelVisible.value || followUpReport.value.status === 'streaming') return
    if (!publicMode && !canUseFollowUpAi()) {
      uni.showToast({ title: '当前账号无 AI 分析权限', icon: 'none' })
      return
    }
    const checked = validateFollowUpText(
      analysisContent.value,
      requireSummary ? analysisSummary.value : analysisSummary.value || undefined,
      { allowOmittedSummary: !requireSummary },
    )
    if (!checked.ok) {
      uni.showToast({ title: checked.message, icon: 'none' })
      return
    }
    abortFollowUpAnalysis()
    const run = {}
    currentRun = run
    const session = getSessionStore()
    const snapshotCustomerId = getCustomerId()
    const snapshotToken = session.token
    const cacheScope = publicMode && !session.token
      ? { tenantId: 'public-trial', userId: 'guest' }
      : { tenantId: session.tenantId, userId: session.userId }
    const isCurrent = () =>
      currentRun === run &&
      followUpPanelVisible.value &&
      getCustomerId() === snapshotCustomerId &&
      (publicMode || getSessionStore().token === snapshotToken)

    const previousResolvedSummary = String(followUpReport.value?.data?.issueSummary || '').trim()
    followUpReport.value = { ...createEmptyReport(), status: 'streaming', data: createEmptyAdvice() }
    const { body } = checked
    if (session?.internal && snapshotCustomerId) body.customerId = snapshotCustomerId
    const cacheKey = buildFollowUpCacheKey(body)

    const applySection = (field, value) => {
      if (!isCurrent()) return
      const merged = withDerived({
        ...(followUpReport.value.data || createEmptyAdvice()),
        ...normalizeSection(field, value),
      })
      followUpReport.value = {
        ...followUpReport.value,
        data: merged,
        ...(merged.hasContent ? { thinking: '' } : {}),
      }
    }

    const finish = (result, { fromCache = false } = {}) => {
      if (!isCurrent()) return
      currentRun = null
      const data = adviceFromResult(result)
      const resolvedSummary = (data.issueSummary || body.issueSummary || '').trim()
      if (resolvedSummary && !data.issueSummary) {
        data.issueSummary = resolvedSummary
      }
      if (useLocalCache && !fromCache && data.hasContent) {
        setCachedAiResult(cacheScope, cacheKey, {
          ...(result && typeof result === 'object' ? result : {}),
          ...(resolvedSummary ? { issueSummary: resolvedSummary } : {}),
        })
      }
      let feedbackPlan = null
      if (data.hasContent && !data.issuePlans.length) {
        const suggestion = data.suggestions.find(item => item.action && item.action.length <= 2000)
        feedbackPlan = {
          title: (resolvedSummary || data.summary || '跟进分析反馈')
            .slice(0, 120)
            .replace(/[\uD800-\uDBFF]$/, '')
            .trim(),
          summary: (resolvedSummary || data.summary || '')
            .slice(0, 500)
            .replace(/[\uD800-\uDBFF]$/, '')
            .trim(),
          solution: suggestion?.action || '',
        }
      }
      followUpReport.value = { ...followUpReport.value, status: 'done', data, feedbackPlan, thinking: '' }
    }

    const fail = error => {
      if (!isCurrent()) return
      currentRun = null
      followUpReport.value = {
        ...followUpReport.value,
        status: 'error',
        error: error?.message || '分析中断，请重试',
        thinking: '',
      }
    }

    if (useLocalCache && forceRefresh) {
      removeCachedAiResult(cacheScope, cacheKey)
      if (previousResolvedSummary && previousResolvedSummary !== (body.issueSummary || '')) {
        removeCachedAiResult(
          cacheScope,
          buildFollowUpCacheKey({ content: body.content, issueSummary: previousResolvedSummary }),
        )
      }
    } else if (useLocalCache) {
      const cached = getCachedAiResult(cacheScope, cacheKey)
      if (cached) {
        followUpReport.value.fromCache = true
        run.request = replayFollowUpAdvice(cached, {
          onSection: applySection,
          onResult: res => finish(res, { fromCache: true }),
        })
        return
      }
    }

    if (supportsChunkedRequest()) {
      run.request = openSseStream({
        url: getAiAdviceRequestUrl(endpoints.customerFollowUpExpertAdviceStream, forceRefresh),
        data: body,
        header: buildAiHeaders(true),
        redirectOnAuthError: !publicMode,
        requestTimeout: REQUEST_TIMEOUT,
        onEvent(evt) {
          if (!isCurrent()) return false
          if (evt.event === 'thinking' && evt.data?.text) {
            followUpReport.value = {
              ...followUpReport.value,
              thinking: `${followUpReport.value.thinking}${evt.data.text}`.slice(-200),
            }
          } else if (evt.event === 'issuePlans' && Array.isArray(evt.data)) {
            applySection('issuePlans', evt.data)
          } else if (evt.event === 'section' && evt.data?.field) {
            applySection(evt.data.field, evt.data.value)
          } else if (evt.event === 'result') {
            finish(evt.data || {})
          } else if (evt.event === 'error') {
            fail(makeSseError(SSE_ERROR_KIND.BUSINESS, evt.data?.message || 'AI建议暂时不可用，请稍后重试'))
            return false
          }
          return true
        },
        onError: fail,
      })
    } else {
      const req = requestExpertAdviceSync(body, { publicMode, forceRefresh })
      run.request = req
      req.then(res => finish(res), fail)
    }
  }

  /**
   * 忽略缓存强制向服务端重新发起流式 AI 分析。
   *
   * @returns {void}
   */
  function refreshFollowUpAnalysis() {
    generateFollowUpAnalysis({ forceRefresh: true })
  }

  /**
   * 校验跟进内容后打开分析面板并立即发起 AI 分析。
   *
   * @param {{ content: string, issueSummary?: string, context?: string }} payload 待分析的跟进记录
   * @returns {boolean} 是否成功打开面板
   */
  function openFollowUpAnalysis({ content, issueSummary, context = '' }) {
    if (!publicMode && !canUseFollowUpAi()) {
      uni.showToast({ title: '当前账号无 AI 分析权限', icon: 'none' })
      return false
    }
    const summary = typeof issueSummary === 'string' ? issueSummary.trim() : ''
    const checked = validateFollowUpText(content, requireSummary ? summary : summary || undefined, {
      allowOmittedSummary: !requireSummary,
    })
    if (!checked.ok) {
      uni.showToast({ title: checked.message, icon: 'none' })
      return false
    }
    const reopeningDuringLeave = programmaticClosing
    programmaticClosing = false
    ignoreBackUntil = reopeningDuringLeave ? Date.now() + 250 : 0
    abortFollowUpAnalysis()
    followUpReport.value = createEmptyReport()
    followUpPanelVisible.value = true
    analysisContent.value = checked.body.content
    analysisSummary.value = summary
    analysisContext.value = context
    generateFollowUpAnalysis()
    return true
  }

  return {
    followUpAiEnabled,
    followUpPanelVisible,
    followUpReport,
    analysisContext,
    updateFollowUpAiPermission,
    abortFollowUpAnalysis,
    openFollowUpAnalysis,
    generateFollowUpAnalysis,
    refreshFollowUpAnalysis,
    closeFollowUpPanel,
    onFollowUpBackClose,
    onFollowUpAfterLeave,
    queueFollowUpAnalysis,
    cancelQueuedFollowUpAnalysis,
  }
}
