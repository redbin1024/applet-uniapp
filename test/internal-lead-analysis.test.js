import assert from 'node:assert/strict'
import test from 'node:test'
import { useLeadAnalysis } from '../src/sub-pages/internal/useLeadAnalysis.js'

function setup(t, tenantId = '818801') {
  const original = globalThis.uni
  const session = { tenantId, token: 'test', canUseFollowUpAi: true }
  const requests = [], messages = [], routes = []
  globalThis.uni = {
    showToast: ({ title }) => messages.push(title),
    navigateTo: ({ url }) => routes.push(url),
  }
  const ai = useLeadAnalysis(session, (...args) => new Promise((resolve, reject) => {
    requests.push({ args, resolve, reject })
  }))
  t.after(() => {
    if (original === undefined) delete globalThis.uni
    else globalThis.uni = original
  })
  return { ...ai, session, requests, messages, routes }
}

test('818801 点击即分析两类备注，按客户 ID 请求，不跳转或重复提交', async t => {
  const { analyzeLead, requests, routes, analysis, retryAnalysis } = setup(t, 818801)
  const lead = {
    customerId: '1999999999999999999', basicNotes: ' 筹备开业 ', notes: ' 资料已发 ',
    systemRemark: '沟通备注', lastFollow: null, tel: '123456',
  }
  const running = analyzeLead(lead)
  analyzeLead(lead)
  retryAnalysis()
  assert.equal(requests.length, 1)
  assert.deepEqual(routes, [])
  assert.equal(analysis.value.loading, true)
  assert.equal(analysis.value.notes, '筹备开业\n资料已发')
  assert.deepEqual(requests[0].args, ['leads/1999999999999999999/notes/advice', {}, 'POST'])
  requests[0].resolve({ progress: '正在筹备开业' })
  await running
  assert.equal(analysis.value.result.progress, '正在筹备开业')
})

test('关闭后迟到的响应不会覆盖下一条客资，分析失败可重试', async t => {
  const { analyzeLead, closeAnalysis, requests, analysis, retryAnalysis } = setup(t)
  const first = analyzeLead({ customerId: '1', basicNotes: '准备开业' })
  closeAnalysis()
  const second = analyzeLead({ customerId: '2', basicNotes: '预约演示', notes: '预约演示 ' })
  requests[0].resolve({ progress: '准备开业' })
  await first
  assert.equal(analysis.value.notes, '预约演示')
  assert.equal(analysis.value.loading, true)
  requests[1].reject(new Error('网络异常'))
  await second
  assert.equal(analysis.value.error, '网络异常')
  const retry = retryAnalysis()
  assert.deepEqual(requests[2].args, requests[1].args)
  requests[2].resolve({ progress: '预约演示' })
  await retry
  assert.equal(analysis.value.result.progress, '预约演示')
})

test('没有可用备注或没有权限时不发起分析，不回退到跟进历史', t => {
  const { analyzeLead, session, requests, routes, messages, analysis } = setup(t)
  analyzeLead({ customerId: '3', basicNotes: ' ', notes: null, trafficRemark: '已沟通' })
  session.canUseFollowUpAi = false
  analyzeLead({ customerId: '3', basicNotes: '筹备开业' })
  assert.deepEqual(messages, ['暂无可分析的备注', '当前账号无 AI 分析权限'])
  assert.equal(analysis.value, null)
  assert.deepEqual(requests, [])
  assert.deepEqual(routes, [])
})

test('其他租户保留原有详情分析入口', t => {
  const { analyzeLead, requests, routes } = setup(t, '881801')
  analyzeLead({ customerId: '4', basicNotes: '筹备开业' })
  assert.deepEqual(routes, ['/sub-pages/internal/lead?id=4&action=advice'])
  assert.deepEqual(requests, [])
})
