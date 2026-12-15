import assert from 'node:assert/strict'
import test from 'node:test'
import {
  AI_CACHE_MAX_ENTRIES,
  AI_CACHE_TTL_MS,
  buildCustomerCacheKey,
  buildFollowUpCacheKey,
  buildFollowUpLogsFingerprint,
  clearAiCacheMemory,
  getCachedAiResult,
  removeCachedAiResult,
  replayCustomerAnalysis,
  replayCustomerExpert,
  replayFollowUpAdvice,
  setCachedAiResult,
} from '../src/utils/aiAdviceCache.js'
import { clearMemoryStorageFallback } from '../src/stores/storage.js'

test('AI 分析缓存按租户与用户严格隔离，并支持过期淘汰与 LRU 上限', () => {
  clearMemoryStorageFallback()
  clearAiCacheMemory()

  const scopeA = { tenantId: 'T1', userId: 'U1' }
  const scopeB = { tenantId: 'T2', userId: 'U1' }
  const key = buildFollowUpCacheKey({ content: '客户担心价格太高', issueSummary: '价格异议' })

  const t0 = 1_700_000_000_000
  setCachedAiResult(scopeA, key, { summary: '租户1结果' }, t0)
  assert.deepEqual(getCachedAiResult(scopeA, key, t0 + 1000), { summary: '租户1结果' })
  assert.equal(getCachedAiResult(scopeB, key, t0 + 1000), null)

  // 超过 TTL 后自动失效
  assert.equal(getCachedAiResult(scopeA, key, t0 + AI_CACHE_TTL_MS + 1), null)

  // 主动删除后同步从内存与持久化存储移除
  setCachedAiResult(scopeA, key, { summary: '待清除结果' }, t0)
  removeCachedAiResult(scopeA, key, t0 + 100)
  assert.equal(getCachedAiResult(scopeA, key, t0 + 200), null)
  clearAiCacheMemory()
  assert.equal(getCachedAiResult(scopeA, key, t0 + 200), null)

  // LRU 淘汰超出上限的最早记录
  clearAiCacheMemory()
  clearMemoryStorageFallback()
  for (let i = 0; i < AI_CACHE_MAX_ENTRIES + 5; i += 1) {
    setCachedAiResult(scopeA, `k-${i}`, { idx: i }, t0 + i * 100)
  }
  assert.equal(getCachedAiResult(scopeA, 'k-0', t0 + 10_000), null)
  assert.deepEqual(
    getCachedAiResult(scopeA, `k-${AI_CACHE_MAX_ENTRIES + 4}`, t0 + 10_000),
    { idx: AI_CACHE_MAX_ENTRIES + 4 },
  )
})

test('刚查看的分析在重启并写满缓存后仍可复用，读取不延长 24 小时有效期', () => {
  clearMemoryStorageFallback()
  clearAiCacheMemory()
  const scope = { tenantId: 'T1', userId: 'U1' }
  const now = 1_700_000_000_000
  for (let i = 0; i < AI_CACHE_MAX_ENTRIES; i++) {
    setCachedAiResult(scope, `k-${i}`, { i }, now + i)
  }
  assert.deepEqual(getCachedAiResult(scope, 'k-0', now + 100), { i: 0 })
  clearAiCacheMemory()
  setCachedAiResult(scope, 'new', { i: 30 }, now + 100)
  assert.equal(getCachedAiResult(scope, 'k-1', now + 110), null)
  assert.deepEqual(getCachedAiResult(scope, 'k-0', now + 110), { i: 0 })
  assert.equal(getCachedAiResult(scope, 'k-0', now + AI_CACHE_TTL_MS + 1), null)
})

test('跟进记录乱序或换行风格变化不影响命中，等长修改使旧分析失效', () => {
  const a = { id: '1', notes: '咨询\r\n房间', issueSummary: '价格' }
  const b = { id: '2', notes: '到店' }
  const fingerprint = buildFollowUpLogsFingerprint([a, b])
  assert.equal(fingerprint, buildFollowUpLogsFingerprint([b, { ...a, notes: '咨询\n房间' }]))
  assert.notEqual(fingerprint, buildFollowUpLogsFingerprint([{ ...a, issueSummary: '服务' }, b]))
  assert.notEqual(fingerprint, buildFollowUpLogsFingerprint([a, { ...b, notes: '电话' }]))
})

test('客资缓存键随跟进记录指纹变化自动失效', () => {
  const fp1 = buildFollowUpLogsFingerprint([
    { id: '1', followUpDate: '2026-12-08', notes: '首次到店参观', issueSummary: '房型对比' },
  ])
  const fp2 = buildFollowUpLogsFingerprint([
    { id: '1', followUpDate: '2026-12-08', notes: '首次到店参观', issueSummary: '房型对比' },
    { id: '2', followUpDate: '2026-12-09', notes: '二次回访确认预产期', issueSummary: '改期入住' },
  ])
  assert.notEqual(
    buildCustomerCacheKey('analysis', '1234567890123456789', fp1),
    buildCustomerCacheKey('analysis', '1234567890123456789', fp2),
  )
})

test('命中缓存后依然通过多帧流式回放并触发最终 onResult', async () => {
  const sample = {
    issueSummary: '客户担心提前出院后无法连续住满原房',
    issuePlans: [
      {
        title: '改期后原房能否连续入住？',
        evidence: '客户表示可能提前出院',
        customerPsychology: '担心中途换房影响产后休息与宝宝适应。',
        responseLogic: ['先确认最早与最晚可能到店日期', '由排房核对原房连续空档并给备选方案'],
        taboos: '房态未核实前切忌口头承诺保留原房。',
        solution: '确认日期范围后立即核对房态，能连续覆盖则锁房回复，否则给出同级连续备选。',
        knowledgeId: 'SALES-K001',
      },
    ],
    basisStatement: '基于本次跟进记录与门店知识库整理',
    talkTracks: [
      {
        scenario: '确认到店窗口',
        objective: '锁定核房日期范围',
        content: '宝妈您预计最早和最晚哪天出院呢？我马上按这个范围帮您核对原房连续档期。',
      },
    ],
  }

  const frames = []
  let finalData = null
  await new Promise(resolve => {
    replayFollowUpAdvice(
      sample,
      {
        onSection(field, value) {
          frames.push({ field, value })
        },
        onResult(data) {
          finalData = data
          resolve()
        },
      },
      { tickMs: 2 },
    )
  })

  assert.ok(frames.length > 3, '应产生多帧渐进式流式更新')
  assert.equal(frames[0].field, 'issuePlans')
  assert.deepEqual(finalData, sample)
})

test('客资综合分析与专家建议回放支持随时 abort 中止后续帧', async () => {
  const analysisSample = {
    profile: {
      summary: '高意向二胎宝妈，核心关注月子餐和护理团队稳定性，近期有望签约。',
      intentLevel: '高意向',
      salesStage: '方案对比',
      tags: ['二胎', '高意向'],
      keyNeeds: ['现做月子餐', '专职护士'],
      objections: ['对比竞品价格'],
    },
    riskAlerts: ['竞品周末有试吃活动，需提前邀约品鉴'],
    talkTracks: [{ scenario: '邀约品鉴', objective: '促成到店', content: '本周六下午安排了现做月子餐品鉴，给您留位？' }],
  }
  const expertSample = {
    issuePlans: [
      {
        title: '价格对比异议',
        customerPsychology: '需要看到高出竞品的真实服务价值。',
        responseLogic: ['拆分日均护理与餐食成本', '邀请体验真实服务'],
        taboos: '不要直接贬低竞品。',
        solution: '用透明配置清单和客户口碑对比，邀约线下品鉴。',
      },
    ],
    customerAnalysis: '客户属于价值敏感型而非纯低价导向。',
    expertAdvice: '先锁体验再谈优惠梯度。',
  }

  let analysisFrames = 0
  let analysisCompleted = false
  const player = replayCustomerAnalysis(
    analysisSample,
    {
      onSection() {
        analysisFrames += 1
        if (analysisFrames === 2) player.abort()
      },
      onResult() {
        analysisCompleted = true
      },
    },
    { tickMs: 2 },
  )

  await new Promise(resolve => setTimeout(resolve, 40))
  assert.equal(analysisFrames, 2)
  assert.equal(analysisCompleted, false)

  let expertDone = null
  await new Promise(resolve => {
    replayCustomerExpert(
      expertSample,
      {
        onResult(data) {
          expertDone = data
          resolve()
        },
      },
      { tickMs: 2 },
    )
  })
  assert.deepEqual(expertDone, expertSample)
})
