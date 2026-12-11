import assert from 'node:assert/strict'
import test from 'node:test'
import { useFollowUpAiAdvice } from '../src/composables/useFollowUpAiAdvice.js'
import {
  analyzeCustomer,
  analyzeCustomerExpertAdvice,
  streamAnalyzeCustomer,
  streamAnalyzeCustomerExpertAdvice,
} from '../src/sub-pages/sales-section-sub/services/customerAiAnalysis.js'

const report = { expertAdvice: '建议先确认客户顾虑' }
const success = { statusCode: 200, data: { code: 200, data: report } }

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

for (const sdkVersion of ['2.0.0', '3.0.0']) {
  test(`跟进面板点击重新分析时跳过本地缓存并重新请求（基础库 ${sdkVersion}）`, async t => {
    const requests = mockRequest(t, sdkVersion)
    const ai = useFollowUpAiAdvice(() => '', { publicMode: true })
    t.after(() => ai.closeFollowUpPanel())
    const input = { content: `客户想先跟家人商量一下（${sdkVersion}）` }
    assert.equal(ai.openFollowUpAnalysis(input), true)
    assert.equal(new URL(requests[0].url).searchParams.has('forceRefresh'), false)
    requests[0].success(success)
    await Promise.resolve()
    assert.equal(ai.followUpReport.value.status, 'done')

    ai.refreshFollowUpAnalysis()
    ai.refreshFollowUpAnalysis() // 分析中重复点击不能额外发起请求
    assert.equal(requests.length, 2)
    assert.equal(new URL(requests[1].url).searchParams.get('forceRefresh'), 'true')
    assert.deepEqual(requests[1].data, requests[0].data)
    requests[1].success(success)
    await Promise.resolve()
    assert.equal(ai.followUpReport.value.status, 'done')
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
