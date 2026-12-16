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
