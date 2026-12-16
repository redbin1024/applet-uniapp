import { months, period } from './internalPeriod.js'

export function dashboardPeriods(today, month, mode) {
  const names = [...months(today, month), '历史']
  const periods = names.map((name) => ({ name }))
  const leads = [...periods]
  if (mode === 'sales') leads.splice(1, 0, { name: '当天' })
  return {
    periods,
    leads,
    upper: Math.max(
      0,
      leads.findIndex((item) => item.name === month),
    ),
    lower: Math.max(0, names.indexOf(month)),
  }
}

export function reportScope(label, mode, tab) {
  const params = period(label)
  if (mode === 'channel' && tab?.source) params.source = tab.source
  if (mode === 'employee' && tab?.id != null) params.salesId = tab.id
  return params
}

export function comparisonParams(mode, label, start, end) {
  return {
    ...period(label, start, end),
    group: mode === 'channel' ? 'channel' : 'employee',
  }
}

function percent(n, total) {
  return Number(total) ? ((100 * n) / total).toFixed(1) : '—'
}

export function comparisonRows(data) {
  const names = new Set()
  const duplicate = new Set()
  for (const row of data.rows) {
    if (names.has(row.label)) duplicate.add(row.label)
    names.add(row.label)
  }
  // 同一客户可在不同组签约，汇总以服务端去重结果为准。
  return [...data.rows, { ...data, label: '汇总' }].map((row) => ({
    salesperson: row.salesId && duplicate.has(row.label) ? row.label + '（' + row.salesId + '）' : row.label,
    dispatched: row.newLeads,
    arrived: row.followedNewLeads,
    completed: row.dealCustomers,
    transactionAmount: Number(row.signedAmount).toFixed(2),
    storeRate: percent(row.followedNewLeads, row.newLeads),
    orderRate: percent(row.convertedNewLeads, row.newLeads),
  }))
}
