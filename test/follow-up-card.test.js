import assert from 'node:assert/strict'
import test from 'node:test'
import { nextTick } from 'vue'
import { useFollowUpAiAdvice } from '../src/composables/useFollowUpAiAdvice.js'
import { getSessionStore } from '../src/stores/session.js'
import { clearMemoryStorageFallback } from '../src/stores/storage.js'
import { clearAiCacheMemory } from '../src/utils/aiAdviceCache.js'
import {
  findCardRecord,
  includeCardAdvice,
} from '../src/sub-pages/sales-section-sub/salesSection/aiAnalysis/cardAdvice.js'

const note = { content: '客户询问最终总价。', issueSummary: '费用明细', context: '历史跟进记录' }
const plan = { title: '先核对费用', solution: '按项目列出收费明细' }
const result = { issuePlans: [plan], talkTracks: [{ content: '您想先了解哪一项？' }] }

function setup(t, SDKVersion = '3.0.0') {
  const original = globalThis.uni
  const session = getSessionStore()
  const { token, profile } = session
  session.token = 'test'
  session.profile = { tenantId: 'tenant', userId: 'sales', roleCode: 'SALES' }
  const requests = []
  const timings = []
  t.mock.method(console, 'info', (...args) => timings.push(args))
  globalThis.uni = {
    getSystemInfoSync: () => ({ SDKVersion }),
    request(options) {
      let receive
      const request = {
        options,
        url: new URL(options.url),
        aborted: false,
        abort() { request.aborted = true },
        onChunkReceived(fn) { receive = fn },
        send(event, data) {
          const frame = 'event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n'
          receive({ data: new TextEncoder().encode(frame).buffer })
        },
        section(field, value) { request.send('section', { field, value }) },
        end() { options.success({ statusCode: 200 }) },
        finish(data) {
          request.send('result', data)
          request.end()
        },
      }
      requests.push(request)
      return request
    },
  }
  const customer = { id: '10001' }
  const ai = useFollowUpAiAdvice(() => customer.id, { cardMode: true })
  t.after(() => {
    ai.closeFollowUpPanel()
    session.token = token
    session.profile = profile
    clearAiCacheMemory()
    clearMemoryStorageFallback()
    if (original === undefined) delete globalThis.uni
    else globalThis.uni = original
  })
  return { ai, customer, session, requests, timings, report: () => ai.followUpReport.value }
}

test('卡片只展示已审核内容，首条建议只计时一次，完整结果可立即重开', async t => {
  const { ai, requests, report, timings } = setup(t)
  ai.openFollowUpAnalysis(note)
  ai.openFollowUpAnalysis(note)
  assert.equal(requests.length, 1)
  const req = requests[0]
  assert.equal(req.url.searchParams.get('view'), 'followup-card-v2')
  assert.equal(req.url.searchParams.has('forceRefresh'), false)
  assert.deepEqual(req.options.data, { content: note.content, issueSummary: note.issueSummary })
  assert.equal(report().card.source, note.issueSummary)
  assert.equal(report().card.phaseText, '正在核对跟进内容')
  const analysisId = 'ce800d9c-fdef-4442-b9cc-d4c8e61a46a2'
  req.send('start', { analysisId, other: '不应记录' })
  req.send('thinking', { text: '未审核' })
  req.section('phase', 'generating')
  req.section('phase', '未审核')
  req.section('summary', '未审核')
  req.section('quickAdvice', { text: '未审核' })
  req.send('heartbeat', {})
  assert.equal(report().card.phaseText, '正在生成跟进建议')
  assert.ok(!JSON.stringify(report()).includes('未审核'))
  await nextTick()
  assert.equal(timings.length, 0)
  req.section('quickAdvice', '先核对房型和天数。')
  assert.equal(report().card.quickAdvice, '先核对房型和天数。')
  await nextTick()
  assert.equal(timings.length, 1)
  const ms = timings[0][1].firstAdviceMs
  assert.ok(Number.isFinite(ms) && ms >= 0)
  assert.deepEqual(timings[0], ['[跟进 AI 分析]', { firstAdviceMs: ms, source: 'quickAdvice', analysisId }])
  req.section('phase', 'matching')
  req.section('issuePlans', [plan])
  assert.equal(report().card.quickAdvice, '先核对房型和天数。')
  assert.equal(report().card.phaseText, '正在匹配相关经验')
  assert.deepEqual(report().data.issuePlans, [plan])
  assert.equal(report().status, 'streaming')
  req.finish({ ...result, advisedAt: '2026-12-23 11:26:00' })
  await nextTick()
  assert.equal(timings.length, 1)
  assert.equal(report().status, 'done')
  assert.equal(report().card.quickAdvice, '先核对房型和天数。')
  ai.closeFollowUpPanel()
  clearAiCacheMemory()
  ai.openFollowUpAnalysis(note)
  assert.equal(requests.length, 1)
  assert.equal(report().status, 'done')
  assert.equal(report().fromCache, true)
  assert.equal(report().card.quickAdvice, '先核对房型和天数。')
  assert.equal(report().data.advisedAt, '2026-12-23 11:26:00')
  assert.equal(report().data.talkTracks[0].content, result.talkTracks[0].content)
  await nextTick()
  assert.equal(timings[1][1].source, 'cache')
  assert.equal(timings[1][1].analysisId, undefined)
})

test('日志不采纳非 UUID 请求标识，未知事件和字段不作为建议计时', async t => {
  const { ai, requests, timings } = setup(t)
  ai.openFollowUpAnalysis(note)
  requests[0].send('start', { analysisId: note.content })
  requests[0].send('draft', { text: '草稿' })
  requests[0].section('stage', '审核前的建议')
  requests[0].finish(result)
  await nextTick()
  assert.equal(timings.length, 1)
  assert.deepEqual(Object.keys(timings[0][1]).sort(), ['firstAdviceMs', 'source'])
  assert.equal(timings[0][1].source, 'result')
})

test('强制刷新保留带标记的上次报告，断流重试不强刷，分段和旧版正文不混用', t => {
  const { ai, requests, report } = setup(t)
  ai.openFollowUpAnalysis(note)
  requests[0].finish(result)
  ai.refreshFollowUpAnalysis()
  ai.refreshFollowUpAnalysis()
  assert.equal(requests.length, 2)
  assert.equal(requests[1].url.searchParams.get('forceRefresh'), 'true')
  assert.equal(requests[1].url.searchParams.get('view'), 'followup-card-v2')
  assert.equal(report().card.previous, true)
  assert.deepEqual(report().data.issuePlans, [plan])
  requests[1].section('quickAdvice', '先核对收费项。')
  requests[1].end()
  assert.equal(report().status, 'error')
  assert.equal(report().card.previous, true)
  ai.generateFollowUpAnalysis()
  assert.equal(requests[2].url.searchParams.has('forceRefresh'), false)
  assert.equal(report().card.quickAdvice, '')
  requests[2].section('phase', 'retrying')
  assert.equal(report().card.phaseText, '正在重新生成建议')
  requests[2].section('expertAnswer', '已审核正文')
  assert.equal(report().card.previous, false)
  assert.equal(report().data.expertAnswer, '已审核正文')
  assert.deepEqual(report().data.issuePlans, [])
  assert.deepEqual(report().data.talkTracks, [])
  requests[2].send('issuePlans', [plan])
  assert.equal(report().data.expertAnswer, undefined)
  requests[2].finish({ expertAnswer: '仅有正文的答复' })
  assert.equal(report().data.expertAnswer, '仅有正文的答复')
  assert.equal(report().status, 'done')
  assert.equal(report().feedbackPlan, null)
  ai.closeFollowUpPanel()
  ai.openFollowUpAnalysis(note)
  assert.equal(report().data.expertAnswer, '仅有正文的答复')
  assert.equal(report().fromCache, true)
})

test('没有 result 的分段答案和空结果不作为成功缓存', t => {
  const { ai, requests, report } = setup(t)
  const input = { content: note.content }
  ai.openFollowUpAnalysis(input)
  assert.equal(report().card.source, note.content)
  requests[0].section('issuePlans', [plan])
  requests[0].end()
  assert.equal(report().status, 'error')
  ai.closeFollowUpPanel()
  ai.openFollowUpAnalysis(input)
  requests[1].finish({})
  assert.equal(report().status, 'error')
  ai.generateFollowUpAnalysis()
  assert.equal(requests.length, 3)
  ai.closeFollowUpPanel()
  assert.equal(requests[2].aborted, true)
})

test('切换客户及账号时隔离在途消息、同文缓存和上次结果', t => {
  const { ai, requests, report, customer, session } = setup(t)
  ai.openFollowUpAnalysis(note)
  requests[0].finish(result)
  customer.id = '10002'
  ai.openFollowUpAnalysis(note)
  assert.equal(requests.length, 2)
  requests[1].finish(result)
  ai.refreshFollowUpAnalysis()
  customer.id = '10003'
  ai.openFollowUpAnalysis(note)
  assert.equal(requests[2].aborted, true)
  requests[2].section('quickAdvice', '旧客户的建议')
  requests[2].finish(result)
  assert.equal(report().card.previous, false)
  assert.equal(report().card.quickAdvice, '')
  assert.equal(report().data.hasContent, false)
  session.profile = { ...session.profile, userId: 'sales2' }
  requests[3].finish(result)
  assert.equal(report().data.hasContent, false)
  ai.updateFollowUpAiPermission()
  assert.equal(ai.followUpPanelVisible.value, false)
})

test('默认入口不带卡片参数且不复用卡片结果', t => {
  const { ai, customer, requests } = setup(t)
  ai.openFollowUpAnalysis(note)
  requests[0].finish(result)
  const other = useFollowUpAiAdvice(() => customer.id)
  t.after(() => other.closeFollowUpPanel())
  other.openFollowUpAnalysis(note)
  assert.equal(requests.length, 2)
  assert.equal(requests[1].url.searchParams.has('view'), false)
  requests[1].section('quickAdvice', '行动建议')
  assert.equal(other.followUpReport.value.card, undefined)
  requests[1].finish(result)
})

test('低版本基础库保持原同步请求，卡片命中缓存仍可直接展示', async t => {
  const { ai, requests, report } = setup(t, '2.0.0')
  ai.openFollowUpAnalysis(note)
  assert.ok(requests[0].url.pathname.endsWith('/expert-advice'))
  assert.equal(requests[0].url.search, '')
  requests[0].options.success({ statusCode: 200, data: { code: 200, data: result } })
  await Promise.resolve()
  ai.closeFollowUpPanel()
  ai.openFollowUpAnalysis(note)
  assert.equal(requests.length, 1)
  assert.equal(report().status, 'done')
  assert.equal(report().fromCache, true)
  ai.refreshFollowUpAnalysis()
  assert.equal(requests[1].url.search, '?forceRefresh=true')
})

function storedRecord(id, cardAdvice = null) {
  return { id, notes: note.content, issueSummary: note.issueSummary, cardAdvice }
}

test('仅指定租户各意向页前 20 位客户附带分析，第二页可用，第三页不重置排名', () => {
  const session = { tenantId: '484683', canUseFollowUpAi: true }
  const customers = Array.from({ length: 30 }, (_, i) => ({ customerId: String(i + 1) }))
  for (const tab of [0, 1, 2]) {
    const firstPage = customers.slice(0, 10)
    assert.equal(includeCardAdvice(session, tab, firstPage, '10'), true)
    assert.equal(includeCardAdvice(session, tab, firstPage, '11'), false)
    for (const rank of [1, 5, 6, 10, 11, 19, 20]) {
      assert.equal(includeCardAdvice(session, tab, customers, String(rank)), true)
    }
    assert.equal(includeCardAdvice(session, tab, customers, '21'), false)
    assert.equal(includeCardAdvice(session, tab, customers, '30'), false)
    assert.equal(includeCardAdvice(session, tab, customers.slice(10), '21'), true)
    assert.equal(includeCardAdvice(session, tab, customers.slice(10), '1'), false)
  }
  assert.equal(includeCardAdvice(session, 3, customers, '1'), false)
  assert.equal(includeCardAdvice({ ...session, tenantId: 'other' }, 0, customers, '1'), false)
  assert.equal(includeCardAdvice({ ...session, canUseFollowUpAi: false }, 0, customers, '1'), false)
  assert.equal(includeCardAdvice({ ...session, tenantId: 484683 }, 0, customers, '1'), true)
})

test('只绑定当前记录的原始行，忽略过期的筛选及客户、原文、总结不匹配的事件', () => {
  const row = { ...storedRecord('1999999999999999998', result), customerId: '10001' }
  const event = { ...row, cardAdvice: null }
  assert.strictEqual(findCardRecord([row], '10001', event), row)
  assert.equal(findCardRecord([], '10001', event), null)
  assert.equal(findCardRecord([row], '10002', event), null)
  assert.equal(findCardRecord([row], '10001', { ...event, id: '1999999999999999999' }), null)
  assert.equal(findCardRecord([row], '10001', { ...event, notes: '新原文' }), null)
  assert.equal(findCardRecord([row], '10001', { ...event, issueSummary: '新问题' }), null)
})

for (const SDKVersion of ['2.0.0', '3.0.0']) {
  test('预载报告优先直接展示，刷新用字符串双 ID，成功才回写当前行和本地缓存（基础库 ' + SDKVersion + '）', async t => {
    const { ai, session, customer, report, requests, timings } = setup(t, SDKVersion)
    session.profile = { ...session.profile, tenantId: '484683' }
    customer.id = '1999999999999999997'
    const row = storedRecord('1999999999999999998', { ...result, advisedAt: '2026-12-23 11:00:00' })
    const open = () => ai.openFollowUpAnalysis({ ...note, cardRecord: row })
    open()
    assert.equal(requests.length, 0)
    assert.equal(report().status, 'done')
    assert.equal(report().data.advisedAt, row.cardAdvice.advisedAt)
    assert.equal(report().fromCache, true)
    await nextTick()
    assert.equal(timings[0][1].source, 'record')
    ai.refreshFollowUpAnalysis()
    assert.equal(requests.length, 1)
    const req = requests[0]
    assert.deepEqual(req.options.data, {
      customerId: customer.id, followUpId: row.id, content: note.content, issueSummary: note.issueSummary,
    })
    assert.equal(req.url.searchParams.get('forceRefresh'), 'true')
    assert.equal(req.url.searchParams.get('view'), SDKVersion === '3.0.0' ? 'followup-card-v2' : null)
    const update = { issuePlans: [{ ...plan, title: '核对新的报价单' }] }
    if (SDKVersion === '3.0.0') {
      req.section('issuePlans', update.issuePlans)
      assert.equal(row.cardAdvice.issuePlans[0].title, plan.title)
      req.finish(update)
    } else {
      req.options.success({ statusCode: 200, data: { code: 200, data: update } })
      await Promise.resolve()
    }
    assert.deepEqual(row.cardAdvice.issuePlans, update.issuePlans)
    assert.deepEqual(report().data.issuePlans, update.issuePlans)
    ai.closeFollowUpPanel()
    open()
    assert.deepEqual(report().data.issuePlans, update.issuePlans)
    ai.closeFollowUpPanel()
    row.cardAdvice = null
    open()
    assert.deepEqual(report().data.issuePlans, update.issuePlans)
    assert.equal(requests.length, 1)
    ai.closeFollowUpPanel()
    row.cardAdvice = result
    open()
    assert.equal(report().data.issuePlans[0].title, plan.title, '随记录返回的完整报告优先于本机缓存')
    assert.equal(requests.length, 1)
  })
}

test('预载报告刷新中断恢复上次报告，重试继续刷新，迟到结果不会覆盖另一行同文记录', t => {
  const { ai, session, report, requests } = setup(t)
  session.profile = { ...session.profile, tenantId: '484683' }
  const one = storedRecord('1999999999999999996', result)
  const two = storedRecord('1999999999999999997', {})
  ai.openFollowUpAnalysis({ ...note, cardRecord: one })
  ai.refreshFollowUpAnalysis()
  requests[0].section('issuePlans', [{ title: '未完成的报告' }])
  requests[0].end()
  assert.equal(report().status, 'error')
  assert.equal(report().card.previous, true)
  assert.equal(report().data.issuePlans[0].title, plan.title)
  assert.strictEqual(one.cardAdvice, result)
  ai.generateFollowUpAnalysis()
  assert.equal(requests[1].url.searchParams.get('forceRefresh'), 'true')
  assert.equal(requests[1].options.data.followUpId, one.id)
  ai.openFollowUpAnalysis({ ...note, cardRecord: two })
  assert.equal(requests[1].aborted, true)
  assert.equal(requests[2].options.data.followUpId, two.id)
  requests[1].finish({ issuePlans: [{ title: '迟到的旧分析' }] })
  assert.strictEqual(one.cardAdvice, result)
  assert.deepEqual(two.cardAdvice, {})
  assert.equal(report().data.hasContent, false)
  requests[2].finish({ expertAnswer: '第二条的答复' })
  assert.equal(two.cardAdvice.expertAnswer, '第二条的答复')
  ai.closeFollowUpPanel()
  one.cardAdvice = null
  ai.openFollowUpAnalysis({ ...note, cardRecord: one })
  assert.equal(report().data.issuePlans[0].title, plan.title, '刷新失败不清除该记录的本地缓存')
  assert.equal(requests.length, 3)
})

test('预载模式的本地缓存仍按内容、问题、用户和租户隔离', t => {
  const { ai, session, requests } = setup(t)
  session.profile = { ...session.profile, tenantId: '484683' }
  const row = storedRecord('1999999999999999998', result)
  ai.openFollowUpAnalysis({ ...note, cardRecord: row })
  ai.closeFollowUpPanel()
  row.cardAdvice = null
  const reopen = (notes, issueSummary) => {
    ai.openFollowUpAnalysis({
      content: notes,
      issueSummary,
      cardRecord: { ...row, notes, issueSummary },
    })
    ai.closeFollowUpPanel()
  }
  reopen('客户询问基础房。', note.issueSummary)
  reopen(note.content, '其他问题')
  session.profile = { ...session.profile, userId: 'someone' }
  reopen(note.content, note.issueSummary)
  session.profile = { ...session.profile, userId: 'sales', tenantId: 'other' }
  reopen(note.content, note.issueSummary)
  assert.equal(requests.length, 4)
})

test('其他租户即使带入遗留行数据，也不读预载内容或提交跟进标识', t => {
  const { ai, requests, report } = setup(t)
  const record = storedRecord('1999999999999999998', result)
  ai.openFollowUpAnalysis({ ...note, cardRecord: record })
  assert.equal(report().status, 'streaming')
  assert.deepEqual(requests[0].options.data, { content: note.content, issueSummary: note.issueSummary })
  requests[0].finish({ expertAnswer: '本次新分析' })
  assert.strictEqual(record.cardAdvice, result)
})

test('刷新期间行内容发生变化，旧请求不能写入更新后的记录', t => {
  const { ai, session, requests } = setup(t)
  session.profile = { ...session.profile, tenantId: '484683' }
  const record = storedRecord('1999999999999999998', result)
  ai.openFollowUpAnalysis({ ...note, cardRecord: record })
  ai.refreshFollowUpAnalysis()
  record.notes = '跟进内容已更新'
  record.cardAdvice = null
  requests[0].finish({ expertAnswer: '旧跟进的建议' })
  assert.equal(record.cardAdvice, null)
  ai.updateFollowUpAiPermission()
  assert.equal(ai.followUpPanelVisible.value, false)
})
