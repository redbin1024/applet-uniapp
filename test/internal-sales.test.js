import test from 'node:test'
import assert from 'node:assert/strict'
import { months, period } from '../src/sub-pages/analysis-sub/components/internalPeriod.js'
import { getMetricView, buildMetric } from '../src/sub-pages/analysis-sub/overview/metrics.js'
import {
  formatMoney,
  formatRate,
  getScopeOptions,
  summarizeBuckets,
} from '../src/sub-pages/analysis-sub/overview/report.js'

test('本月末、跨年、历史月份与独立自定义区间', () => {
  assert.deepEqual(months('2027-01-31', '2025-08'), [
    '2027-01',
    '2026-12',
    '2026-11',
    '2026-10',
    '2026-09',
    '2026-08',
    '2025-08',
  ])
  assert.equal(months('2028-03-31')[1], '2028-02')
  assert.deepEqual(period('2027-01', '2026-01-01', '2026-01-02'), { queryPeriod: 1, year: 2027, month: 0 })
  assert.deepEqual(period('2026-12'), { queryPeriod: 1, year: 2026, month: 11 })
  assert.deepEqual(period('历史'), { queryPeriod: 1 })
  assert.deepEqual(period('当天'), { queryPeriod: 2 })
  assert.deepEqual(period('自定义', '2026-12-01', '2027-01-01'), {
    queryPeriod: 5,
    start: '2026-12-01',
    end: '2027-01-01',
  })
})

const buckets = [
  [1, '展会', 0, 1, 1],
  [1, '转介绍', 0, 1, 0],
  [2, '展会', 0, 1, 0],
  [2, '转介绍', 0, 1, 0],
  [1, '展会', 6, 0, 0, '10000.00'],
  [1, '展会', 8, 0, 0, '2000.00'],
  [2, '展会', 9, 0, 0, '3000.00'],
].map(([id, source, day, leads, converted, amount]) => ({
  source,
  advisorId: String(id),
  advisor: id === 1 ? '李明' : '王芳',
  day,
  leads,
  converted,
  amount: amount || '0',
  largest: amount || null,
  orders: day ? 1 : 0,
  missingAmounts: 0,
}))

test('样例月报按单统计金额、按新增去重转化，兼容缺失金额和空月', () => {
  assert.deepEqual(summarizeBuckets(buckets), {
    orders: 3,
    amount: 1500000,
    average: 500000,
    largest: 1000000,
    missingAmounts: 0,
    leads: 4,
    converted: 1,
    rate: 25,
    pending: 3,
  })
  assert.equal(formatMoney(summarizeBuckets([]).largest), '—')
  assert.equal(formatRate(0, 0), '—')
  assert.equal(summarizeBuckets([{ ...buckets[5], missingAmounts: 1 }]).amount, null)
  assert.equal(summarizeBuckets([buckets[6]]).rate, null)
  const same = getScopeOptions(buckets.map((b) => ({ ...b, advisor: '同名' })))
  assert.equal(new Set(same.advisorId.map((x) => x.label)).size, 2)
})

test('公司快照能渲染全部 19 种预设和分组明细', () => {
  const snapshot = {
    month: '2026-12',
    through: '2026-12-31',
    analysisThrough: '2026-12-16',
    buckets,
    unsignedReasons: [{ label: '数据迁移', count: 1 }],
    followUp: { stale: 1, stale7To14: 1, stale15To30: 0, stale31Plus: 0 },
    leadTrend: {
      months: ['2026-09', '2026-10', '2026-11'],
      channels: [{ source: '展会', increasing: true, leads: [1, 2, 3] }],
    },
    signFollowUpLag: { signed: 2, missingFollowUp: 0, buckets: [{ label: '4–7 天', count: 2 }] },
    advisorBacklogAge: {
      asOf: '2026-12-16',
      advisors: [
        {
          advisor: '王芳',
          advisorId: '2',
          total: 2,
          over30Days: 0,
          oldestDays: 6,
          buckets: [{ label: '0–7 天', count: 2 }],
        },
      ],
    },
    unsignedIssueRank: { pending: 3, missingIssue: 2, issues: [{ label: '数据迁移', count: 1 }] },
  }
  for (const metric of 'contractAmount leadTotal channelCount channelAmount channelAverage channelRate channelPending advisorCount advisorRate advisorPending channelSalesRate flow channelFunnel channelLeadTrend staleFollowUp unsignedReason signFollowUpLag advisorBacklogAge unsignedIssueRank'.split(
    ' ',
  )) {
    const chart = buildMetric(getMetricView(metric, metric), buckets, getScopeOptions(buckets), snapshot)
    assert.ok(chart.option && chart.details.length, metric)
  }
})

import {
  dashboardPeriods,
  comparisonParams,
  comparisonRows,
  reportScope,
} from '../src/sub-pages/analysis-sub/components/internalReport.js'
import { dateRange, leadCategories, withLeadCategory, withMonth, withDates } from '../src/sub-pages/internal/filters.js'

test('仅 818801 用销售人员作为客资标签，按 ID 区分同名人员，普通销售只看本人', () => {
  const sales = [
    { id: 52, name: '小李（52）' },
    { id: '1999999999999999999', name: '小李（1999999999999999999）' },
  ]
  const all = { id: '', name: '全部' }
  for (const tenantId of [818801, '818801']) {
    const session = { tenantId, role: 'ADMIN' }
    assert.deepEqual(leadCategories(session, []).tabs, [all])
    assert.deepEqual(leadCategories(session, sales), {
      field: 'salesId', tabs: [all, { id: '52', name: sales[0].name }, sales[1]],
    })
    const personal = leadCategories({ tenantId, role: 'SALES', userId: '52' }, sales)
    assert.deepEqual(personal.tabs.map(tab => tab.id), ['', '52'])
  }
  const other = leadCategories({ tenantId: '881801', role: 'SALES_MANAGER' }, sales)
  assert.equal(other.field, 'metric')
  assert.deepEqual(other.tabs.map(tab => tab.id), ['', 'today', 'overdue', 'unassigned'])
  assert.deepEqual(leadCategories({ role: 'SALES' }, sales).tabs.map(tab => tab.id), ['', 'today', 'overdue'])
})

test('按销售切换和恢复全部保留搜索、意向、有效状态及日期，不带旧待办条件', () => {
  const filter = { keyword: '中心', intent: '高意向', valid: false, queryPeriod: 5, start: '2026-12-01', end: '2026-12-12' }
  const previous = { ...filter, metric: 'today', salesId: '1' }
  const next = withLeadCategory(previous, 'salesId', '1999999999999999999', { queryPeriod: 0 })
  assert.deepEqual(next, { ...filter, salesId: '1999999999999999999' })
  assert.deepEqual(withLeadCategory(next, 'salesId', '', { queryPeriod: 0 }), filter)
  assert.equal(previous.salesId, '1')
  const todo = withLeadCategory(next, 'metric', 'overdue', { queryPeriod: 0 })
  assert.deepEqual(todo, { keyword: '中心', intent: '高意向', valid: false, salesId: next.salesId, metric: 'overdue' })
  assert.deepEqual(withLeadCategory(todo, 'metric', '', { queryPeriod: 2 }), {
    keyword: '中心', intent: '高意向', valid: false, salesId: next.salesId, queryPeriod: 2,
  })
})

test('原版分析页沿用总览月份，上方单人或渠道筛选不影响全员对比', () => {
  const { leads, periods, upper, lower } = dashboardPeriods('2027-01-31', '2025-11', 'sales')
  assert.equal(leads[upper].name, '2025-11')
  assert.equal(periods[lower].name, '2025-11')
  assert.equal(leads[1].name, '当天')
  assert.deepEqual(reportScope('2027-01', 'employee', { id: '101' }), {
    year: 2027,
    month: 0,
    queryPeriod: 1,
    salesId: '101',
  })
  assert.deepEqual(reportScope('历史', 'channel', { source: '转介绍' }), { queryPeriod: 1, source: '转介绍' })
  assert.deepEqual(reportScope('历史', 'channel', { name: '全部' }), { queryPeriod: 1 })
  assert.deepEqual(comparisonParams('employee', '自定义', '2026-12-31', '2027-01-01'), {
    queryPeriod: 5,
    start: '2026-12-31',
    end: '2027-01-01',
    group: 'employee',
  })
})

test('原版七列对比表保留同名员工、精确金额及按人去重的汇总', () => {
  const row = {
    label: '李明',
    newLeads: 3,
    followedNewLeads: 2,
    convertedNewLeads: 1,
    dealCustomers: 2,
    signedAmount: 100,
  }
  const table = comparisonRows({
    ...row,
    dealCustomers: 3,
    signedAmount: 120.01,
    rows: [
      { ...row, salesId: '11' },
      { ...row, salesId: '12', newLeads: 0, convertedNewLeads: 0, followedNewLeads: 0, signedAmount: 20.01 },
    ],
  })
  assert.notEqual(table[0].salesperson, table[1].salesperson)
  assert.equal(table[1].orderRate, '—')
  assert.deepEqual(table[2], {
    salesperson: '汇总',
    dispatched: 3,
    arrived: 2,
    completed: 3,
    transactionAmount: '120.01',
    storeRate: '66.7',
    orderRate: '33.3',
  })
})

test('订单月份、客资日期互切时清空旧区间并保留零值状态和筛选', () => {
  const filter = { canceled: 0, valid: false, salesId: '21', keyword: '中心' }
  const month = withMonth(filter, '2027-01')
  assert.deepEqual(month, { ...filter, year: 2027, month: 0, queryPeriod: 1 })
  const days = withDates(month, '2026-12-30', '2027-01-01')
  assert.deepEqual(days, { ...filter, queryPeriod: 5, start: '2026-12-30', end: '2027-01-01' })
  assert.deepEqual(withMonth(days), filter)
  assert.throws(() => withDates(filter, '2027-02-01', '2027-01-01'))
  assert.throws(() => withDates(filter, '2027-01-01'))
  assert.equal(dateRange('2027-01-31', '历史').start, '2026-11-01')
  assert.equal(dateRange('2027-01-01', '本周').start, '2026-12-28')
  assert.equal(dateRange('2028-02-29', '本月').start, '2028-02-01')
})
