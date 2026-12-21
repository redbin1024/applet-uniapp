import assert from 'node:assert/strict'
import test from 'node:test'
import { useFollowUpAiAdvice } from '../src/composables/useFollowUpAiAdvice.js'
import {
  buildFollowUpCacheKey,
  clearAiCacheMemory,
  getCachedAiResult,
} from '../src/utils/aiAdviceCache.js'
import { clearMemoryStorageFallback } from '../src/stores/storage.js'
import { getSessionStore } from '../src/stores/session.js'
import {
  analyzeCustomer,
  analyzeCustomerExpertAdvice,
  streamAnalyzeCustomer,
  streamAnalyzeCustomerExpertAdvice,
} from '../src/sub-pages/sales-section-sub/services/customerAiAnalysis.js'

const report = {
  issueSummary: 'AI 归纳的核心问题总结',
  issuePlans: [{ title: '首次分析方案', solution: '首次建议' }],
  expertAdvice: '建议先确认客户顾虑',
}
const refreshedReport = {
  issueSummary: '重新分析后的总结',
  issuePlans: [{ title: '最新分析方案', solution: '最新建议' }],
  expertAdvice: '最新建议',
}
const success = { statusCode: 200, data: { code: 200, data: report } }
const refreshedSuccess = { statusCode: 200, data: { code: 200, data: refreshedReport } }

function mockRequest(t, sdkVersion) {
  const originalUni = globalThis.uni
  const requests = []
  globalThis.uni = {
    getSystemInfoSync: () => ({ SDKVersion: sdkVersion }),
    request(options) {
      requests.push(options)
      return { abort() {} }
    },
  }
  t.after(() => {
    if (originalUni === undefined) delete globalThis.uni
    else globalThis.uni = originalUni
  })
  return requests
}

test('自营客资详情按当前客资分析原文，同文跟进不串用其他客资的结果', async t => {
  const requests = mockRequest(t, '2.0.0')
  const session = getSessionStore()
  const { token, profile } = session
  session.token = 'test'
  session.profile = { tenantId: 'test', userId: 'sales', businessType: 'INTERNAL_SALES', roleCode: 'ADMIN' }
  let id = '1999999999999999998'
  const ai = useFollowUpAiAdvice(() => id)
  t.after(() => {
    ai.closeFollowUpPanel()
    session.token = token
    session.profile = profile
    clearAiCacheMemory()
    clearMemoryStorageFallback()
  })
  const input = { content: '12.10 工作日志：电话未接', issueSummary: '未接听' }
  assert.equal(ai.openFollowUpAnalysis(input), true)
  assert.deepEqual(requests[0].data, { ...input, customerId: id })
  requests[0].success(success)
  await Promise.resolve()
  ai.closeFollowUpPanel()
  id = '1999999999999999999'
  assert.equal(ai.openFollowUpAnalysis(input), true)
  assert.equal(requests.length, 2)
  assert.deepEqual(requests[1].data, { ...input, customerId: id })
  requests[1].success(success)
  await Promise.resolve()
  ai.closeFollowUpPanel()
  ai.openFollowUpAnalysis(input)
  assert.equal(ai.followUpReport.value.fromCache, true)
  assert.equal(requests.length, 2)
})

for (const sdkVersion of ['2.0.0', '3.0.0']) {
  test(`跟进记录跨页面重开时命中本地缓存且不再发请求（基础库 ${sdkVersion}）`, async t => {
    clearMemoryStorageFallback()
    clearAiCacheMemory()
    const requests = mockRequest(t, sdkVersion)
    const first = useFollowUpAiAdvice(() => '1', { publicMode: true })
    const input = { content: '到店\r\n了解服务', issueSummary: '护理服务' }
    first.openFollowUpAnalysis(input)
    assert.equal(first.followUpReport.value.fromCache, false)
    requests[0].success(success)
    await Promise.resolve()
    first.closeFollowUpPanel()
    clearAiCacheMemory()

    const next = useFollowUpAiAdvice(() => '1', { publicMode: true })
    t.after(() => next.closeFollowUpPanel())
    next.openFollowUpAnalysis({ ...input, content: '到店\n了解服务', context: '跟进历史' })
    assert.equal(next.followUpReport.value.fromCache, true)
    assert.equal(requests.length, 1)
    next.closeFollowUpPanel()
    next.openFollowUpAnalysis({ ...input, issueSummary: '房间价格' })
    assert.equal(next.followUpReport.value.fromCache, false)
    assert.equal(requests.length, 2)
  })

  test(`跟进面板点击重新分析时清除本地缓存、保持原请求体并重新请求（基础库 ${sdkVersion}）`, async t => {
    clearMemoryStorageFallback()
    clearAiCacheMemory()
    const requests = mockRequest(t, sdkVersion)
    const ai = useFollowUpAiAdvice(() => '', { publicMode: true })
    t.after(() => ai.closeFollowUpPanel())
    const input = { content: `客户想先跟家人商量一下（${sdkVersion}）` }
    const scope = { tenantId: 'public-trial', userId: 'guest' }
    const originalCacheKey = buildFollowUpCacheKey(input)

    assert.equal(ai.openFollowUpAnalysis(input), true)
    assert.equal(new URL(requests[0].url).searchParams.has('forceRefresh'), false)
    requests[0].success(success)
    await Promise.resolve()
    assert.equal(ai.followUpReport.value.status, 'done')
    assert.ok(getCachedAiResult(scope, originalCacheKey), '首次分析完成后应写入原始输入对应的本地缓存')

    ai.refreshFollowUpAnalysis()
    assert.equal(ai.followUpReport.value.fromCache, false)
    assert.equal(getCachedAiResult(scope, originalCacheKey), null, '点击重新分析时应立即清除旧缓存')
    ai.refreshFollowUpAnalysis() // 分析中重复点击不能额外发起请求
    assert.equal(requests.length, 2)
    assert.equal(new URL(requests[1].url).searchParams.get('forceRefresh'), 'true')
    assert.deepEqual(requests[1].data, requests[0].data)
    requests[1].success(refreshedSuccess)
    await Promise.resolve()
    assert.equal(ai.followUpReport.value.status, 'done')
    assert.equal(ai.followUpReport.value.data.issuePlans[0].title, '最新分析方案')
    assert.equal(
      getCachedAiResult(scope, originalCacheKey)?.issuePlans?.[0]?.title,
      '最新分析方案',
      '重新分析成功后应覆盖原始输入的缓存条目，防止再次打开回放到旧结果',
    )

    // 若重新分析失败，旧缓存已被清除，关闭重开时应发起新请求而非回放旧缓存
    ai.refreshFollowUpAnalysis()
    assert.equal(requests.length, 3)
    requests[2].fail({ errMsg: 'request:fail network error' })
    await Promise.resolve()
    assert.equal(ai.followUpReport.value.status, 'error')
    assert.equal(getCachedAiResult(scope, originalCacheKey), null)

    ai.closeFollowUpPanel()
    assert.equal(ai.openFollowUpAnalysis(input), true)
    assert.equal(requests.length, 4)
  })
}

for (const [name, request, stream] of [
  ['综合分析', analyzeCustomer, streamAnalyzeCustomer],
  ['专家建议', analyzeCustomerExpertAdvice, streamAnalyzeCustomerExpertAdvice],
]) {
  test(`${name}的同步、流式及降级请求均保留强制刷新参数`, async t => {
    const requests = mockRequest(t, '3.0.0')
    const id = '1234567890123456789'
    const syncResult = request(id, { forceRefresh: true })
    requests[0].success(success)
    assert.deepEqual(await syncResult, report)

    const streamResult = new Promise((resolve, reject) => {
      stream(id, { onResult: resolve, onError: reject }, { forceRefresh: true })
    })
    requests[1].success({ statusCode: 404 })
    assert.equal(requests.length, 3)
    requests[2].success(success)
    assert.deepEqual(await streamResult, report)

    const urls = requests.map(req => new URL(req.url))
    assert.equal(urls[1].pathname, `${urls[0].pathname}/stream`)
    assert.equal(urls[2].pathname, urls[0].pathname)
    for (const url of urls) assert.equal(url.searchParams.get('forceRefresh'), 'true')
  })
}
