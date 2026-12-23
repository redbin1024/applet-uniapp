import { getStorageItem, setStorageItem } from '../stores/storage.js'

export const AI_CACHE_TTL_MS = 24 * 60 * 60 * 1000
export const AI_CACHE_MAX_ENTRIES = 30
const REPLAY_TICK_MS = 40
const TARGET_REPLAY_TICKS = 24
const MIN_CHARS_PER_TICK = 8

const memoryBuckets = new Map()

/**
 * 计算字符串的稳定 64 位 FNV-1a 风格哈希指纹（避免把超长原文直接作为存储键）。
 *
 * @param {string} input 原始文本
 * @returns {string} 16 进制短指纹
 */
export function hashText(input) {
  const str = String(input || '')
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i)
    h1 ^= ch
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= ch + i
    h2 = Math.imul(h2, 0x85ebca6b)
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`
}

/**
 * 归一化租户与用户作用域，构造隔离的持久化存储键。
 *
 * @param {{ tenantId?: string, userId?: string }} [scope={}] 会话作用域
 * @returns {string} 存储桶键名
 */
function bucketKeyOf(scope = {}) {
  const tenant = String(scope?.tenantId || '').trim() || 'default'
  const user = String(scope?.userId || '').trim() || 'anon'
  return `aiAdviceCache:${tenant}:${user}`
}

/**
 * 读取指定作用域下的缓存映射（优先内存，冷启动回源本地存储并自动淘汰过期条目）。
 *
 * @param {string} bucketKey 作用域存储键
 * @param {number} now 当前时间戳
 * @returns {Record<string, { savedAt: number, accessedAt?: number, data: any }>} 缓存字典
 */
function readBucket(bucketKey, now = Date.now()) {
  let bucket = memoryBuckets.get(bucketKey)
  if (!bucket) {
    const stored = getStorageItem(bucketKey, null)
    bucket = stored && typeof stored === 'object' && !Array.isArray(stored) ? { ...stored } : {}
    memoryBuckets.set(bucketKey, bucket)
  }
  let dirty = false
  for (const [key, entry] of Object.entries(bucket)) {
    if (
      !entry ||
      typeof entry !== 'object' ||
      !Number.isFinite(entry.savedAt) ||
      now - entry.savedAt > AI_CACHE_TTL_MS
    ) {
      delete bucket[key]
      dirty = true
    }
  }
  if (dirty) persistBucket(bucketKey, bucket)
  return bucket
}

/**
 * 按 LRU 裁剪并持久化缓存桶（容量异常时优雅降级仅保留内存缓存）。
 *
 * @param {string} bucketKey 作用域存储键
 * @param {Record<string, { savedAt: number, accessedAt?: number, data: any }>} bucket 缓存字典
 * @returns {void}
 */
function persistBucket(bucketKey, bucket) {
  // 兼容旧缓存。最近访问只影响淘汰顺序，有效期始终从写入时间算起。
  const entries = Object.entries(bucket).sort(
    ([, a], [, b]) => (b.accessedAt ?? b.savedAt) - (a.accessedAt ?? a.savedAt),
  )
  const trimmed = Object.fromEntries(entries.slice(0, AI_CACHE_MAX_ENTRIES))
  memoryBuckets.set(bucketKey, trimmed)
  try {
    setStorageItem(bucketKey, trimmed)
  } catch {
    // 本地存储配额满时仅保持内存缓存
  }
}

/**
 * 生成单条跟进 AI 分析缓存键。
 *
 * @param {{ customerId?: string, followUpId?: string, content?: string, issueSummary?: string }} body 跟进分析请求体
 * @returns {string} 缓存键
 */
export function buildFollowUpCacheKey(body = {}) {
  const content = normalizeCacheText(body?.content)
  const summary = normalizeCacheText(body?.issueSummary)
  // 自营分析会带客资上下文，其他客户的同文记录不能命中这份结果。
  const scope = body?.customerId ? `customer:${body.customerId}:` : ''
  const record = body?.followUpId ? `record:${body.followUpId}:` : ''
  return `followup:${scope}${record}${hashText(content)}:${hashText(summary)}:${content.length}`
}

function normalizeCacheText(value) {
  return String(value ?? '').trim().replace(/\r\n?/g, '\n')
}

/**
 * 生成客资整体分析/专家建议缓存键（绑定跟进记录指纹，新增跟进后自动失效）。
 *
 * @param {'analysis' | 'expert'} kind 分析类型
 * @param {string} customerId 客户 ID 字符串
 * @param {string} [fingerprint=''] 跟进记录指纹
 * @returns {string} 缓存键
 */
export function buildCustomerCacheKey(kind, customerId, fingerprint = '') {
  return `customer:${kind}:${String(customerId || '').trim()}:${hashText(fingerprint)}`
}

/**
 * 根据客户跟进日志列表生成轻量指纹，跟进内容有变更时自动令旧缓存失效。
 *
 * @param {Array<Record<string, any>>} logs 跟进日志数组
 * @returns {string} 指纹文本
 */
export function buildFollowUpLogsFingerprint(logs) {
  if (!Array.isArray(logs) || !logs.length) return 'empty'
  // 排序只作用于指纹，列表展示顺序不变。等长修改也应使旧分析失效。
  return logs
    .map(item => hashText(JSON.stringify([
      String(item?.id ?? ''),
      item?.followUpDate || '',
      normalizeCacheText(item?.notes),
      normalizeCacheText(item?.issueSummary),
    ])))
    .sort()
    .join(';')
}

/**
 * 读取指定缓存条目（深拷贝返回，防止调用方原地修改污染缓存）。
 *
 * @param {{ tenantId?: string, userId?: string }} scope 会话作用域
 * @param {string} key 缓存键
 * @param {number} [now=Date.now()] 当前时间戳
 * @returns {any | null} 命中返回缓存数据，否则返回 null
 */
export function getCachedAiResult(scope, key, now = Date.now()) {
  if (!key) return null
  const bucketKey = bucketKeyOf(scope)
  const bucket = readBucket(bucketKey, now)
  const entry = bucket[key]
  if (!entry || now - entry.savedAt > AI_CACHE_TTL_MS) return null
  if (Object.keys(bucket)[0] !== key) {
    entry.accessedAt = now
    persistBucket(bucketKey, { [key]: entry, ...bucket })
  }
  try {
    return JSON.parse(JSON.stringify(entry.data))
  } catch {
    return entry.data
  }
}

/**
 * 写入指定缓存条目并刷新 LRU 活跃时间。
 *
 * @param {{ tenantId?: string, userId?: string }} scope 会话作用域
 * @param {string} key 缓存键
 * @param {any} data 完整最终分析结果
 * @param {number} [now=Date.now()] 当前时间戳
 * @returns {void}
 */
export function setCachedAiResult(scope, key, data, now = Date.now()) {
  if (!key || !data || typeof data !== 'object') return
  const bucketKey = bucketKeyOf(scope)
  const bucket = readBucket(bucketKey, now)
  let snapshot = data
  try {
    snapshot = JSON.parse(JSON.stringify(data))
  } catch {
    // 保留原对象引用
  }
  bucket[key] = { savedAt: now, data: snapshot }
  // 同一毫秒内写满缓存时，新条目排在相同时间的旧条目前面。
  persistBucket(bucketKey, { [key]: bucket[key], ...bucket })
}

/**
 * 删除指定缓存条目并同步持久化（用于主动重新分析时立即失效旧缓存）。
 *
 * @param {{ tenantId?: string, userId?: string }} scope 会话作用域
 * @param {string} key 缓存键
 * @param {number} [now=Date.now()] 当前时间戳
 * @returns {void}
 */
export function removeCachedAiResult(scope, key, now = Date.now()) {
  if (!key) return
  const bucketKey = bucketKeyOf(scope)
  const bucket = readBucket(bucketKey, now)
  if (!(key in bucket)) return
  delete bucket[key]
  persistBucket(bucketKey, bucket)
}

/**
 * 清空内存态缓存桶（用于测试或主动清理）。
 *
 * @returns {void}
 */
export function clearAiCacheMemory() {
  memoryBuckets.clear()
}

/**
 * 按指定字数步长截取字符串，避免切碎 UTF-16 代理对。
 *
 * @param {string} text 原文本
 * @param {number} limit 截取长度
 * @returns {string} 安全前缀
 */
function sliceSafe(text, limit) {
  const s = String(text || '')
  if (limit >= s.length) return s
  return s.slice(0, limit).replace(/[\uD800-\uDBFF]$/, '')
}

/**
 * 按当前进度游标构造单条 issuePlan 的部分流式快照。
 *
 * @param {Record<string, any>} plan 完整问题方案
 * @param {{ budget: number }} cursor 共享字符预算游标
 * @returns {Record<string, any> | null} 当前帧可见的方案快照
 */
function partialPlan(plan, cursor) {
  if (!plan || typeof plan !== 'object' || cursor.budget <= 0) return null
  const out = {}
  const takeString = (field, raw) => {
    const text = typeof raw === 'string' ? raw : ''
    if (!text) return
    if (cursor.budget <= 0) return
    const taken = sliceSafe(text, cursor.budget)
    cursor.budget -= taken.length
    if (taken) out[field] = taken
  }

  takeString('title', plan.title)
  takeString('evidence', plan.evidence)
  takeString('customerPsychology', plan.customerPsychology)

  if (Array.isArray(plan.responseLogic) && plan.responseLogic.length && cursor.budget > 0) {
    const steps = []
    for (const step of plan.responseLogic) {
      if (cursor.budget <= 0) break
      const text = typeof step === 'string' ? step : String(step || '')
      if (!text) continue
      const taken = sliceSafe(text, cursor.budget)
      cursor.budget -= taken.length
      if (taken) steps.push(taken)
    }
    if (steps.length) out.responseLogic = steps
  }

  takeString('taboos', plan.taboos)
  takeString('solution', plan.solution)
  takeString('impact', plan.impact)
  takeString('talkTrack', plan.talkTrack)

  if (plan.knowledgeId && cursor.budget > 0) {
    out.knowledgeId = plan.knowledgeId
  }
  if (plan.summary && cursor.budget > 0) {
    out.summary = plan.summary
  }
  if (plan.issueSummary && cursor.budget > 0) {
    out.issueSummary = plan.issueSummary
  }

  return Object.keys(out).length ? out : null
}

/**
 * 估算对象内所有可流式展示文本的总字符数，用于自适应计算每帧步长。
 *
 * @param {any} raw 缓存数据对象
 * @returns {number} 估算字符总数
 */
function estimateTotalChars(raw) {
  if (!raw || typeof raw !== 'object') return 0
  let total = 0
  const countStr = value => {
    if (typeof value === 'string') total += value.length
  }
  const countPlans = plans => {
    if (!Array.isArray(plans)) return
    for (const plan of plans) {
      countStr(plan?.title)
      countStr(plan?.evidence)
      countStr(plan?.customerPsychology)
      if (Array.isArray(plan?.responseLogic)) plan.responseLogic.forEach(countStr)
      countStr(plan?.taboos)
      countStr(plan?.solution)
      countStr(plan?.impact)
      countStr(plan?.talkTrack)
    }
  }
  const countTracks = tracks => {
    if (!Array.isArray(tracks)) return
    for (const track of tracks) {
      countStr(track?.scenario)
      countStr(track?.objective)
      countStr(track?.content)
    }
  }

  countPlans(raw.issuePlans)
  countTracks(raw.talkTracks)
  countStr(raw.basisStatement)
  countStr(raw.customerAnalysis)
  countStr(raw.expertAdvice)
  countStr(raw.summary)
  if (raw.profile && typeof raw.profile === 'object') {
    countStr(raw.profile.summary)
    if (Array.isArray(raw.profile.keyNeeds)) raw.profile.keyNeeds.forEach(countStr)
    if (Array.isArray(raw.profile.objections)) raw.profile.objections.forEach(countStr)
  }
  if (Array.isArray(raw.riskAlerts)) raw.riskAlerts.forEach(countStr)
  return total
}

/**
 * 按当前字符预算截取话术数组的部分流式快照。
 *
 * @param {Array<Record<string, any>>} tracks 完整话术列表
 * @param {{ budget: number }} cursor 字符预算游标
 * @returns {Array<Record<string, any>>} 部分话术列表
 */
function partialTalkTracks(tracks, cursor) {
  if (!Array.isArray(tracks) || !tracks.length || cursor.budget <= 0) return []
  const list = []
  for (const track of tracks) {
    if (cursor.budget <= 0) break
    const scenario = typeof track?.scenario === 'string' ? track.scenario : ''
    const objective = typeof track?.objective === 'string' ? track.objective : ''
    const content = typeof track?.content === 'string' ? track.content : ''
    const takenContent = content ? sliceSafe(content, cursor.budget) : ''
    cursor.budget -= takenContent.length + Math.min(scenario.length, 10)
    list.push({
      scenario,
      objective,
      content: takenContent,
    })
  }
  return list
}

/**
 * 按字符预算启动通用缓存流式回放控制器，确保每次命中缓存也平滑逐段流式展现且支持随时 abort。
 *
 * @param {Record<string, any>} cached 缓存的完整结果对象
 * @param {(budget: number) => void} renderFrame 每帧增量推送回调
 * @param {() => void} onDone 回放完成回调
 * @param {{ tickMs?: number }} [options={}] 回放节拍配置
 * @returns {{ abort: () => void }} 取消句柄
 */
function startProgressiveReplay(cached, renderFrame, onDone, options = {}) {
  const tickMs = Number.isFinite(options.tickMs) ? options.tickMs : REPLAY_TICK_MS
  const totalChars = Math.max(1, estimateTotalChars(cached))
  const stepChars = Math.max(MIN_CHARS_PER_TICK, Math.ceil(totalChars / TARGET_REPLAY_TICKS))
  let budget = 0
  let aborted = false
  let timer = null

  function tick() {
    if (aborted) return
    budget += stepChars
    if (budget >= totalChars) {
      timer = null
      onDone?.()
      return
    }
    renderFrame(budget)
    timer = setTimeout(tick, tickMs)
  }

  timer = setTimeout(tick, tickMs)

  return {
    abort() {
      aborted = true
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
    },
  }
}

/**
 * 将缓存的单条跟进 AI 分析结果以流式方式回放到现有 SSE 回调协议中。
 *
 * @param {Record<string, any>} cached 缓存的完整跟进分析结果
 * @param {{ onSection?: (field: string, value: any) => void, onResult?: (data: any) => void }} handlers 回调集合
 * @param {{ tickMs?: number }} [options={}] 回放配置
 * @returns {{ abort: () => void }} 取消句柄
 */
export function replayFollowUpAdvice(cached, handlers = {}, options = {}) {
  return startProgressiveReplay(
    cached,
    budget => {
      const cursor = { budget }
      if (Array.isArray(cached.issuePlans) && cached.issuePlans.length) {
        const plans = []
        for (const plan of cached.issuePlans) {
          const piece = partialPlan(plan, cursor)
          if (piece) plans.push(piece)
        }
        if (plans.length) handlers.onSection?.('issuePlans', plans)
      }
      if (cached.basisStatement && cursor.budget > 0) {
        const text = sliceSafe(cached.basisStatement, cursor.budget)
        cursor.budget -= text.length
        if (text) handlers.onSection?.('basisStatement', text)
      }
      if (Array.isArray(cached.talkTracks) && cached.talkTracks.length && cursor.budget > 0) {
        const tracks = partialTalkTracks(cached.talkTracks, cursor)
        if (tracks.length) handlers.onSection?.('talkTracks', tracks)
      }
    },
    () => {
      handlers.onResult?.(cached)
    },
    options,
  )
}

/**
 * 将缓存的客资综合分析结果以流式方式回放到现有流式回调协议中。
 *
 * @param {Record<string, any>} cached 缓存的完整客资综合分析结果
 * @param {{ onSection?: (field: string, value: any) => void, onResult?: (data: any) => void }} handlers 回调集合
 * @param {{ tickMs?: number }} [options={}] 回放配置
 * @returns {{ abort: () => void }} 取消句柄
 */
export function replayCustomerAnalysis(cached, handlers = {}, options = {}) {
  return startProgressiveReplay(
    cached,
    budget => {
      const cursor = { budget }
      if (cached.profile && typeof cached.profile === 'object') {
        const p = cached.profile
        const nextProfile = {
          intentLevel: p.intentLevel || '',
          salesStage: p.salesStage || '',
          tags: Array.isArray(p.tags) ? p.tags : [],
        }
        if (p.summary && cursor.budget > 0) {
          const taken = sliceSafe(p.summary, cursor.budget)
          cursor.budget -= taken.length
          nextProfile.summary = taken
        }
        if (Array.isArray(p.keyNeeds) && cursor.budget > 0) {
          nextProfile.keyNeeds = []
          for (const item of p.keyNeeds) {
            if (cursor.budget <= 0) break
            const taken = sliceSafe(item, cursor.budget)
            cursor.budget -= taken.length
            if (taken) nextProfile.keyNeeds.push(taken)
          }
        }
        if (Array.isArray(p.objections) && cursor.budget > 0) {
          nextProfile.objections = []
          for (const item of p.objections) {
            if (cursor.budget <= 0) break
            const taken = sliceSafe(item, cursor.budget)
            cursor.budget -= taken.length
            if (taken) nextProfile.objections.push(taken)
          }
        }
        handlers.onSection?.('profile', nextProfile)
      }

      if (Array.isArray(cached.issuePlans) && cached.issuePlans.length && cursor.budget > 0) {
        const plans = []
        for (const plan of cached.issuePlans) {
          const piece = partialPlan(plan, cursor)
          if (piece) plans.push(piece)
        }
        if (plans.length) handlers.onSection?.('issuePlans', plans)
      }

      if (Array.isArray(cached.riskAlerts) && cached.riskAlerts.length && cursor.budget > 0) {
        const risks = []
        for (const item of cached.riskAlerts) {
          if (cursor.budget <= 0) break
          const taken = sliceSafe(item, cursor.budget)
          cursor.budget -= taken.length
          if (taken) risks.push(taken)
        }
        if (risks.length) handlers.onSection?.('riskAlerts', risks)
      }

      if (Array.isArray(cached.talkTracks) && cached.talkTracks.length && cursor.budget > 0) {
        const tracks = partialTalkTracks(cached.talkTracks, cursor)
        if (tracks.length) handlers.onSection?.('talkTracks', tracks)
      }

      if (cached.basisStatement && cursor.budget > 0) {
        const text = sliceSafe(cached.basisStatement, cursor.budget)
        cursor.budget -= text.length
        if (text) handlers.onSection?.('basisStatement', text)
      }
    },
    () => {
      handlers.onResult?.(cached)
    },
    options,
  )
}

/**
 * 将缓存的客资小叮当专家建议结果以流式方式回放。
 *
 * @param {Record<string, any>} cached 缓存的专家建议结果
 * @param {{ onSection?: (field: string, value: any) => void, onResult?: (data: any) => void }} handlers 回调集合
 * @param {{ tickMs?: number }} [options={}] 回放配置
 * @returns {{ abort: () => void }} 取消句柄
 */
export function replayCustomerExpert(cached, handlers = {}, options = {}) {
  return startProgressiveReplay(
    cached,
    budget => {
      const cursor = { budget }
      if (Array.isArray(cached.issuePlans) && cached.issuePlans.length) {
        const plans = []
        for (const plan of cached.issuePlans) {
          const piece = partialPlan(plan, cursor)
          if (piece) plans.push(piece)
        }
        if (plans.length) handlers.onSection?.('issuePlans', plans)
      }
      if (cached.customerAnalysis && cursor.budget > 0) {
        const text = sliceSafe(cached.customerAnalysis, cursor.budget)
        cursor.budget -= text.length
        if (text) handlers.onSection?.('customerAnalysis', text)
      }
      if (cached.expertAdvice && cursor.budget > 0) {
        const text = sliceSafe(cached.expertAdvice, cursor.budget)
        cursor.budget -= text.length
        if (text) handlers.onSection?.('expertAdvice', text)
      }
      if (Array.isArray(cached.talkTracks) && cached.talkTracks.length && cursor.budget > 0) {
        const tracks = partialTalkTracks(cached.talkTracks, cursor)
        if (tracks.length) handlers.onSection?.('talkTracks', tracks)
      }
    },
    () => {
      handlers.onResult?.(cached)
    },
    options,
  )
}
