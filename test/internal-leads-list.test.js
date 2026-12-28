import test from 'node:test'
import assert from 'node:assert/strict'
import {
  isSalesFilterTenant, leadCardIdentity, leadCategories, leadPeriodLabel, leadPeriod, leadPeriods, historyPeriods, withLeadPeriod, withLeadCategory,
} from '../src/sub-pages/internal/filters.js'
import { directionTotal, isRecentReturn, readListPages } from '../src/sub-pages/internal/listPages.js'
import { internalApi, getLeadRevision } from '../src/api/internal.js'
import { getSessionStore } from '../src/stores/session.js'

test('仅 818801 使用销售标签并隐藏关键词搜索，兼容数字和字符串', () => {
  for (const tenantId of [818801, '818801', 881801, '881801', undefined]) {
    const special = String(tenantId) === '818801'
    assert.equal(isSalesFilterTenant(tenantId), special)
    assert.equal(leadCategories({ tenantId }, []).field, special ? 'salesId' : 'metric')
  }
})

test('818801 客资卡片只用月子中心名称和首字，中心缺失时也不展示联系人', () => {
  const row = Object.freeze({ name: '李女士', centerName: '星月月子中心' })
  for (const tenantId of [818801, '818801']) {
    assert.deepEqual(leadCardIdentity(tenantId, row), {
      title: '星月月子中心', avatar: '星', subtitle: '',
    })
    for (const centerName of [undefined, null, '  ']) {
      assert.deepEqual(leadCardIdentity(tenantId, { ...row, centerName }), {
        title: '未填写月子中心', avatar: '客', subtitle: '',
      })
    }
  }
  assert.deepEqual(leadCardIdentity('881801', row), {
    title: '李女士', avatar: '李', subtitle: '星月月子中心',
  })
  assert.deepEqual(leadCardIdentity('194338', { centerName: row.centerName }), {
    title: '星月月子中心', avatar: '星', subtitle: '',
  })
})

test('客资录入时间在本日、本月、全部和自定义间切换，保留客户方向和已有条件', () => {
  const fixed = { direction: '全案', salesId: '102', valid: false, intent: '低意向', keyword: '门店' }
  const dates = { queryPeriod: 5, start: '2026-12-01', end: '2026-12-24' }
  assert.deepEqual(leadPeriods, ['本日', '本月', '全部', '自定义'])
  for (const [label, next] of [['本日', { queryPeriod: 2 }], ['本月', { queryPeriod: 0 }], ['全部', { queryPeriod: 1 }], ['自定义', dates]]) {
    const period = leadPeriod(label, dates.start, dates.end)
    assert.deepEqual(period, next)
    assert.equal(leadPeriodLabel(period), label)
    const previous = { ...fixed, ...dates, year: 2026, month: 11, metric: 'overdue' }
    const filter = withLeadPeriod(previous, period)
    assert.deepEqual(filter, { ...fixed, ...next })
    assert.equal(previous.metric, 'overdue')
    const todo = withLeadCategory(filter, 'metric', 'today', period)
    assert.deepEqual(todo, { ...fixed, metric: 'today' })
    assert.deepEqual(withLeadCategory(todo, 'metric', '', period), filter)
    assert.deepEqual(withLeadCategory(filter, 'salesId', '12', period), { ...filter, salesId: '12' })
  }
  assert.equal(leadPeriodLabel({ queryPeriod: '0' }), '本月')
  assert.equal(leadPeriodLabel({ queryPeriod: '2' }), '本日')
  assert.throws(() => leadPeriod('自定义'), /起止/)
  assert.throws(() => leadPeriod('自定义', dates.start), /起止/)
  assert.throws(() => leadPeriod('自定义', dates.end, dates.start), /起止/)
})

test('818801 今日、本月、历史在列表和筛选框回显一致，历史默认查全部', () => {
  const mode = isSalesFilterTenant('818801')
  assert.deepEqual(historyPeriods, ['今日', '本月', '历史'])
  for (const [label, queryPeriod] of [['今日', 2], ['本月', 0], ['历史', 1]]) {
    assert.deepEqual(leadPeriod(label), { queryPeriod })
    assert.equal(leadPeriodLabel({ queryPeriod: String(queryPeriod) }, mode), label)
  }
  assert.equal(leadPeriodLabel({}, mode), '历史')
  assert.equal(leadPeriodLabel({ queryPeriod: 5 }, mode), '历史')
  assert.equal(leadPeriodLabel({ queryPeriod: 5 }, isSalesFilterTenant('881801')), '自定义')
})

test('历史可限定起止日期，清除区间或切换快捷日期时仅移除时间条件', () => {
  const start = '2025-01-01', end = '2026-12-28'
  const fixed = { direction: '系统', salesId: '101', intent: '高意向', contracted: false }
  const range = leadPeriod('历史', start, end)
  assert.deepEqual(range, { queryPeriod: 5, start, end })
  assert.deepEqual(leadPeriod('历史', end, end), { queryPeriod: 5, start: end, end })
  const filtered = withLeadPeriod({ ...fixed, queryPeriod: 1, year: 2025, month: 0 }, range)
  assert.deepEqual(filtered, { ...fixed, ...range })
  for (const label of historyPeriods) {
    const period = leadPeriod(label)
    assert.deepEqual(withLeadPeriod(filtered, period), { ...fixed, ...period })
  }
  assert.throws(() => leadPeriod('历史', start, ''), /起止/)
  assert.throws(() => leadPeriod('历史', '', end), /起止/)
  assert.throws(() => leadPeriod('历史', end, start), /起止/)
})

const active = () => true
const rows = [
  { customerId: '1', directions: ['系统', '全案'] },
  { customerId: '2', directions: ['流量'] },
  { customerId: '3', directions: [] },
  { customerId: '4', directions: ['直播', '系统'] },
]
const fetchPage = async page => ({ rows: rows.slice((page - 1) * 2, page * 2), total: '4' })

test('服务端未筛方向时按多选字段匹配，翻页按实际读取数推进，末页精确计数', async () => {
  const opts = { direction: '系统', current: active }
  const first = await readListPages(fetchPage, opts)
  assert.deepEqual(first.rows, [rows[0]])
  assert.equal(first.total, null)
  const last = await readListPages(fetchPage, { ...opts, previous: first })
  assert.deepEqual(last.rows, [rows[0], rows[3]])
  assert.equal(last.total, 2)
  assert.equal(last.received, 4)
  assert.equal(first.rows.length, 1)
  assert.equal(directionTotal(await fetchPage(1), '系统'), null)
  assert.equal(directionTotal({ rows, total: 4 }, '系统'), 2)
  assert.equal(directionTotal({ rows: [rows[0]], total: 6 }, '系统'), 6)
  const live = await readListPages(fetchPage, { ...opts, direction: '直播' })
  assert.deepEqual(live.rows, [rows[3]])
  assert.equal(live.total, 1)
})

test('无匹配时每次最多尝试三页，下一次从未读页继续，避免误判无数据', async () => {
  const calls = []
  const fetch = async page => {
    calls.push(page)
    return { rows: [page === 4 ? rows[3] : rows[0]], total: 4 }
  }
  const opts = { direction: '直播', current: active }
  const first = await readListPages(fetch, opts)
  assert.equal(first.total, null)
  assert.deepEqual(calls, [1, 2, 3])
  const last = await readListPages(fetch, { ...opts, previous: first })
  assert.deepEqual(calls, [1, 2, 3, 4])
  assert.equal(last.total, 1)
  assert.deepEqual(last.rows, [rows[3]])
})

test('同日一分钟内返回可复用列表，首次加载、跨日、超时或系统时钟回退时刷新', () => {
  const now = new Date(2026, 11, 24, 12).getTime()
  const midnight = new Date(2026, 11, 25).getTime()
  assert.equal(isRecentReturn(0, now), false)
  assert.equal(isRecentReturn(now - 59999, now), true)
  assert.equal(isRecentReturn(now - 60000, now), false)
  assert.equal(isRecentReturn(now + 1000, now), false)
  assert.equal(isRecentReturn(midnight - 1000, midnight), false)
})

test('详情返回后台刷新已加载的两页，不提前清空旧列表，切换条件后忽略过时响应', async () => {
  const first = await readListPages(fetchPage, { current: active })
  const list = await readListPages(fetchPage, { current: active, previous: first })
  assert.deepEqual(list.rows, rows)
  const reloaded = await readListPages(async page => {
    assert.deepEqual(list.rows, rows)
    return { rows: (await fetchPage(page)).rows.map(row => ({ ...row, valid: true })), total: 4 }
  }, { current: active, through: list.page })
  assert.equal(reloaded.rows.length, 4)
  assert.equal(reloaded.rows.every(row => row.valid), true)
  assert.equal(list.rows[0].valid, undefined)
  const requested = []
  const stale = await readListPages(async page => {
    requested.push(page)
    return fetchPage(page)
  }, { current: () => false, through: 2 })
  assert.equal(stale, undefined)
  assert.deepEqual(requested, [1])
})

test('只读详情和 AI 建议不触发列表刷新，客资、跟进、订单写入成功才刷新', async t => {
  const session = getSessionStore()
  const { token, profile } = session
  const original = globalThis.uni
  t.after(() => {
    session.token = token
    session.profile = profile
    globalThis.uni = original
  })
  session.token = 'test'
  session.profile = { businessType: 'INTERNAL_SALES', tenantId: 'test', roleCode: 'SALES' }
  let code = 200
  globalThis.uni = { request: ({ success }) => success({ statusCode: 200, data: { code, data: {} } }) }
  let revision = getLeadRevision()
  await internalApi('leads', { customerId: '1' })
  await internalApi('leads/1/advice', {}, 'POST')
  assert.equal(getLeadRevision(), revision)
  for (const path of ['leads', 'leads/1', 'leads/1/state', 'leads/1/follow', 'leads/1/reminder', 'orders', 'orders/3/cancel']) {
    await internalApi(path, {}, 'POST')
    assert.equal(getLeadRevision(), ++revision)
  }
  code = 500
  await assert.rejects(internalApi('leads/1', {}, 'POST'))
  assert.equal(getLeadRevision(), revision)
})
