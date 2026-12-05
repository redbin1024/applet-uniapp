import { formatMoney, formatRate, getRankings, getScopeOptions, summarizeBuckets } from './report.js'
import { buildOrderFlow } from './orderFlow.js'

// 仅注册客户端支持的计算方式。分类、题目和展示顺序来自服务端。
const metricTypes = new Map([
  ['contractAmount', { group: 'daily' }],
  ['leadTotal', { group: 'source', field: 'leads' }],
  ['staleFollowUp', { group: 'global' }],
  ['unsignedReason', { group: 'global' }],
  ['channelCount', { group: 'source', field: 'orders' }],
  ['channelAmount', { group: 'source', field: 'amount' }],
  ['channelAverage', { group: 'source', field: 'average' }],
  ['channelRate', { group: 'source', field: 'rate' }],
  ['channelPending', { group: 'source', field: 'pending' }],
  ['advisorCount', { group: 'advisorId', field: 'orders' }],
  ['advisorRate', { group: 'advisorId', field: 'rate' }],
  ['advisorPending', { group: 'advisorId', field: 'pending' }],
  ['channelSalesRate', { group: 'heat' }],
  ['flow', { group: 'flow' }],
  ['channelFunnel', { group: 'funnel' }],
  ['channelLeadTrend', { group: 'global' }],
  ['signFollowUpLag', { group: 'global', usesAnalysisThrough: true }],
  ['advisorBacklogAge', { group: 'global', usesAnalysisThrough: true }],
  ['unsignedIssueRank', { group: 'global', usesAnalysisThrough: true }],
])

const colors = ['#3573d5', '#15a38a', '#9266cc', '#cf8145', '#c75989', '#4d909f']
const rankingLabels = {
  orders: '签约单数',
  amount: '合同额',
  average: '平均合同金额',
  rate: '签约率',
  pending: '未签新客资',
  leads: '新增客资',
}
const axis = {
  axisLabel: { fontSize: 10, color: '#51647b' },
  splitLine: { lineStyle: { color: '#e6edf5' } },
}
const grid = { left: 5, right: 12, top: 35, bottom: 5, containLabel: true }

/**
 * 按指标标识构造客户端支持的指标视图描述对象。
 *
 * @param {string} metric 指标标识
 * @param {string} question 对应的展示问题文案
 * @returns {Record<string, any> | null} 指标视图配置
 */
export function getMetricView(metric, question) {
  const type = metricTypes.get(metric)
  return type ? { key: metric, question, ...type } : null
}

/**
 * 将服务端返回的预设问题配置分页整理为轮播页数组（每页 4 题）。
 *
 * @param {Record<string, any>} config 服务端预设问题配置
 * @returns {Array<{ key: string, questions: Array<Record<string, any>> }>} 分页后的问题列表
 */
export function getQuestionPages(config) {
  if (!Array.isArray(config?.topics) || !Array.isArray(config.questions)) {
    throw new Error('预设问题配置格式异常')
  }
  const topics = new Set(config.topics)
  const ordered = config.questions
    .filter(
      item =>
        item?.enabled === true &&
        metricTypes.has(item.metric) &&
        topics.has(item.topic) &&
        typeof item.label === 'string' &&
        item.label.trim(),
    )
    .sort((a, b) => a.sortOrder - b.sortOrder)
  const questionsPerPage = 4
  const pages = []
  for (let start = 0; start < ordered.length; start += questionsPerPage) {
    const questions = ordered.slice(start, start + questionsPerPage).map(item => getMetricView(item.metric, item.label))
    pages.push({ key: String(pages.length), questions })
  }
  return pages
}

/**
 * 包装标准图表配置与附带标签、明细和说明。
 *
 * @param {Record<string, any>} option ECharts 配置项
 * @param {string} label 图表标题
 * @param {Array<Record<string, any>>} details 明细行数组
 * @param {string} [note=''] 辅助说明
 * @returns {{ option: Record<string, any>, label: string, details: Array<Record<string, any>>, note: string }} 完整图表结果
 */
function graph(option, label, details, note = '') {
  return {
    option: { color: colors, animation: false, textStyle: { color: '#344b68', fontSize: 11 }, ...option },
    label,
    details,
    note,
  }
}

/**
 * 生成明细列表行对象。
 *
 * @param {string} label 左侧标签
 * @param {string} display 右侧展示值
 * @param {number | string} id 唯一键
 * @returns {{ key: string, label: string, display: string }} 明细行
 */
function detail(label, display, id) {
  return { key: String(id), label, display }
}

/**
 * 将 AI 自由提问返回的结构化图表数据转换为 ECharts 配置及明细。
 *
 * @param {Record<string, any>} chart 服务端返回的图表数据结构
 * @returns {Record<string, any>} 图表结果对象
 */
export function buildInterpretationChart(chart) {
  const types = ['bar', 'line', 'stackedBar']
  const { type, unit, categories, series } = chart || {}
  if (
    !types.includes(type) ||
    typeof unit !== 'string' ||
    !Array.isArray(categories) ||
    !categories.every(category => typeof category === 'string') ||
    !Array.isArray(series) ||
    !series.every(
      item =>
        typeof item?.name === 'string' &&
        Array.isArray(item.data) &&
        item.data.length === categories.length &&
        item.data.every(value => value === null || Number.isFinite(value)),
    )
  ) {
    throw new Error('自由提问的图表数据格式异常。')
  }
  if (!categories.length || !series.length) return { empty: '当前统计范围暂无数据' }

  const stacked = type === 'stackedBar'
  const option = {
    grid: { ...grid, top: series.length > 1 ? 56 : 32 },
    tooltip: { trigger: 'axis', confine: true },
    xAxis: { type: 'category', data: categories, axisLabel: { ...axis.axisLabel, hideOverlap: true } },
    yAxis: { type: 'value', name: unit, ...axis },
    series: series.map(item => ({
      name: item.name,
      type: type === 'line' ? 'line' : 'bar',
      data: item.data,
      ...(stacked ? { stack: 'total' } : {}),
    })),
  }
  if (series.length > 1) option.legend = { type: 'scroll' }
  const details = categories.map((category, index) => {
    const values = series.map(item => {
      const value = item.data[index]
      const display = value === null ? '—' : `${value}${unit}`
      return series.length > 1 ? `${item.name} ${display}` : display
    })
    return detail(category, values.join(' · '), index)
  })
  return graph(option, series.length === 1 ? series[0].name : '', details)
}

/**
 * 构造每日与累计合同金额组合柱线图。
 *
 * @param {Array<Record<string, any>>} rows 明细桶列表
 * @param {Record<string, any>} snapshot 月报快照
 * @returns {Record<string, any>} 图表结果对象
 */
function amountChart(rows, snapshot) {
  const days = Array.from({ length: Number(snapshot.through.slice(-2)) }, () => [])
  for (const row of rows) {
    if (row.day > 0 && days[row.day - 1]) days[row.day - 1].push(row)
  }
  const daily = days.map(group => summarizeBuckets(group).amount)
  let sum = 0
  const running = daily.map(value => (sum = value === null || sum === null ? null : sum + value))
  const yuan = cents => (cents === null ? null : cents / 100)
  const amount = summarizeBuckets(rows).amount
  return graph(
    {
      grid,
      legend: { data: ['每日', '累计'] },
      xAxis: { type: 'category', data: days.map((_, i) => `${i + 1}日`), ...axis },
      yAxis: { type: 'value', ...axis },
      series: [
        { name: '每日', type: 'bar', data: daily.map(yuan), barMaxWidth: 12 },
        { name: '累计', type: 'line', data: running.map(yuan), showSymbol: false, connectNulls: false },
      ],
    },
    '合同金额（元）',
    daily.map((v, i) => detail(`${i + 1}日`, `每日 ${formatMoney(v)} · 累计 ${formatMoney(running[i])}`, i)),
    `本月合同额 ${formatMoney(amount)}`,
  )
}

/**
 * 构造中心带总人数的环形占比图。
 *
 * @param {Array<{ label: string, count: number }>} rows 分类统计数组
 * @param {number} total 总人数
 * @param {string} label 图表标题
 * @param {string} note 说明文本
 * @returns {Record<string, any>} 图表结果对象
 */
function ring(rows, total, label, note) {
  return graph(
    {
      title: { text: `${total} 人`, left: 'center', top: '35%', textStyle: { fontSize: 17 } },
      legend: { bottom: 0, textStyle: { fontSize: 10 } },
      series: [
        {
          type: 'pie',
          center: ['50%', '41%'],
          radius: ['42%', '67%'],
          label: { show: false },
          stillShowZeroSum: false,
          data: rows.map(r => ({ name: r.label, value: r.count })),
        },
      ],
    },
    label,
    rows.map((r, i) => detail(r.label, `${r.count} 人`, i)),
    note,
  )
}

/**
 * 构造按人数统计的横向条形图。
 *
 * @param {Array<{ label: string, count: number }>} rows 分类统计数组
 * @param {string} label 图表标题
 * @param {string} note 说明文本
 * @param {string} empty 空状态提示
 * @returns {Record<string, any>} 图表结果对象
 */
function countBars(rows, label, note, empty) {
  const details = rows.map((row, index) => detail(row.label, `${row.count} 人`, index))
  if (!rows.some(row => row.count > 0)) return { label, note, empty }
  const visible = rows.slice(0, 8)
  return graph(
    {
      grid: { ...grid, top: 12, right: 30 },
      xAxis: { type: 'value', minInterval: 1, ...axis },
      yAxis: {
        type: 'category',
        inverse: true,
        data: visible.map(row => row.label),
        axisLabel: { ...axis.axisLabel, width: 110, overflow: 'truncate', interval: 0 },
      },
      series: [{ type: 'bar', barMaxWidth: 16, data: visible.map(row => row.count), label: { show: true, position: 'right' } }],
    },
    label,
    details,
    note,
  )
}

/**
 * 构造销售未签客资积压时长堆叠条形图。
 *
 * @param {{ advisors: Array<Record<string, any>>, asOf?: string }} report 积压统计对象
 * @returns {Record<string, any>} 图表结果对象
 */
function backlogChart({ advisors, asOf }) {
  const label = '销售未签客资积压时长'
  const rows = advisors
    .filter(advisor => advisor.total > 0)
    .sort((a, b) => b.over30Days - a.over30Days || b.total - a.total)
  if (!rows.length) return { label, empty: '当前统计范围暂无未签客资' }
  const visible = rows.slice(0, 8)
  const ageLabels = [...new Set(visible.flatMap(row => row.buckets.map(bucket => bucket.label)))]
  const names = getScopeOptions(rows).advisorId
  const nameById = new Map(names.map(({ value, label: name }) => [value, name]))
  const details = rows.map((row, index) => {
    const age = Number.isFinite(row.oldestDays) ? `${row.oldestDays} 天` : '—'
    return detail(nameById.get(row.advisorId), `未签 ${row.total} 人 · 超 30 天 ${row.over30Days} 人 · 最久 ${age}`, index)
  })
  const note = asOf ? `截至 ${asOf}，按积压超过 30 天的人数排序。` : '按积压超过 30 天的人数排序。'
  return graph(
    {
      grid: { ...grid, top: 44, right: 20 },
      legend: { type: 'scroll' },
      tooltip: { trigger: 'axis', confine: true },
      xAxis: { type: 'value', name: '人', minInterval: 1, ...axis },
      yAxis: {
        type: 'category',
        inverse: true,
        data: visible.map(row => nameById.get(row.advisorId)),
        axisLabel: { ...axis.axisLabel, width: 90, overflow: 'truncate', interval: 0 },
      },
      series: ageLabels.map(name => ({
        name,
        type: 'bar',
        stack: 'backlog',
        barMaxWidth: 18,
        data: visible.map(row => row.buckets.find(bucket => bucket.label === name)?.count ?? 0),
      })),
    },
    label,
    details,
    note,
  )
}

/**
 * 构造全局聚合类指标图表（跟进时滞、积压时长、未签问题、未签原因、超期未跟进、连续增长渠道）。
 *
 * @param {string} key 指标标识
 * @param {Record<string, any>} snapshot 月报快照
 * @param {string | null} source 指定渠道过滤值
 * @returns {Record<string, any>} 图表结果对象
 */
function aggregateChart(key, snapshot, source) {
  const unavailable = { label: '全部授权范围', empty: '当前月份未提供这项统计', details: [] }
  if (key === 'signFollowUpLag') {
    const report = snapshot.signFollowUpLag
    if (!Array.isArray(report?.buckets)) return unavailable
    const note = `已签约 ${report.signed} 人，其中 ${report.missingFollowUp} 人缺少跟进记录，未计入时滞分布。`
    return countBars(report.buckets, '跟进至签约的时长分布', note, '当前月份暂无可统计的签约跟进时长')
  }
  if (key === 'advisorBacklogAge') {
    const report = snapshot.advisorBacklogAge
    if (!Array.isArray(report?.advisors) || report.advisors.some(row => !Array.isArray(row?.buckets))) return unavailable
    return backlogChart(report)
  }
  if (key === 'unsignedIssueRank') {
    const report = snapshot.unsignedIssueRank
    if (!Array.isArray(report?.issues)) return unavailable
    const rows = [...report.issues].sort((a, b) => b.count - a.count)
    const note = `未签约 ${report.pending} 人，其中 ${report.missingIssue} 人未记录问题。`
    return countBars(rows, '未签单问题排行', note, '当前月份暂无未签单问题记录')
  }
  if (key === 'unsignedReason') {
    if (!Array.isArray(snapshot.unsignedReasons)) return unavailable
    const rows = [...snapshot.unsignedReasons].sort((a, b) => b.count - a.count).slice(0, 3)
    const note = '按当月新增未签客资最近一条跟进记录的关键词归类。'
    if (!rows.length) return { ...unavailable, empty: '当前月份暂无未签原因记录', note }
    return ring(rows, rows.reduce((n, r) => n + r.count, 0), '未签原因 Top 3', note)
  }
  if (key === 'staleFollowUp') {
    const f = snapshot.followUp
    if (!f || ![f.stale, f.stale7To14, f.stale15To30, f.stale31Plus].every(Number.isFinite)) return unavailable
    return ring(
      [
        { label: '8–14 天', count: f.stale7To14 },
        { label: '15–30 天', count: f.stale15To30 },
        { label: '31 天以上', count: f.stale31Plus },
      ],
      f.stale,
      '超 7 天未跟进',
      `超过 7 天未跟进的未签客资共 ${f.stale} 人。`,
    )
  }
  const trend = snapshot.leadTrend
  if (!Array.isArray(trend?.months) || trend.months.length !== 3 || !Array.isArray(trend.channels)) return unavailable
  const ordered = trend.channels
    .filter(row => row.increasing === true && (source === null || row.source === source))
    .sort((a, b) => b.leads[2] - a.leads[2])
  const period = `${trend.months[0]} 至 ${trend.months[2]}`
  if (!ordered.length) return { label: '新增客资连续增加的渠道', empty: `${period} 暂无符合条件的渠道` }
  return graph(
    {
      grid: { ...grid, top: 50 },
      legend: { type: 'scroll' },
      xAxis: { type: 'category', data: trend.months, ...axis },
      yAxis: { type: 'value', minInterval: 1, ...axis },
      series: ordered.slice(0, 6).map(row => ({ name: row.source, type: 'line', data: row.leads, lineStyle: { width: 3 } })),
    },
    '新增客资连续增加的渠道',
    ordered.map((row, index) => detail(row.source, row.leads.join(' → '), index)),
    `${period}，${ordered.length} 个渠道连续增加。`,
  )
}

/**
 * 构造「渠道 × 销售」签约率热力图与差值明细。
 *
 * @param {Array<Record<string, any>>} rows 明细桶数组
 * @param {{ advisorId: Array<{ value: any, label: string }> }} options 维度名称映射
 * @returns {Record<string, any>} 图表结果对象
 */
function heatChart(rows, options) {
  const groups = new Map()
  for (const row of rows) {
    const key = JSON.stringify([row.source, row.advisorId])
    if (!groups.has(key)) groups.set(key, { source: row.source, advisorId: row.advisorId, leads: 0, converted: 0 })
    if (row.day === 0) {
      const pair = groups.get(key)
      pair.leads += row.leads
      pair.converted += row.converted
    }
  }
  const pairs = [...groups.values()]
  const sources = [...new Set(pairs.map(r => r.source))]
  const ids = [...new Set(pairs.map(r => r.advisorId))]
  const names = new Map(options.advisorId.map(o => [o.value, o.label]))
  const data = pairs
    .filter(r => r.leads > 0)
    .map(r => ({
      value: [sources.indexOf(r.source), ids.indexOf(r.advisorId), Number(((r.converted / r.leads) * 100).toFixed(1))],
      scope: { source: r.source, advisorId: r.advisorId },
    }))
  const details = []
  for (const source of sources) {
    const channelPairs = pairs.filter(pair => pair.source === source)
    const rates = channelPairs.filter(pair => pair.leads > 0).map(pair => (pair.converted / pair.leads) * 100)
    const gap = rates.length >= 2 ? `${(Math.max(...rates) - Math.min(...rates)).toFixed(1)} 个百分点` : '—'
    details.push(detail(`${source} · 最高与最低差值`, gap, details.length))
    for (const pair of channelPairs) {
      details.push(detail(`${source} → ${names.get(pair.advisorId)}`, formatRate(pair.converted, pair.leads), details.length))
    }
  }
  if (!data.length) return { label: '渠道 × 销售签约率', empty: '当前范围暂无新增客资', details }
  return graph(
    {
      grid: { ...grid, top: 12 },
      xAxis: { type: 'category', data: sources, ...axis },
      yAxis: { type: 'category', data: ids.map(id => names.get(id)), ...axis },
      visualMap: { show: false, min: 0, max: 100, inRange: { color: ['#edf4ff', '#659ee2', '#196ac8'] } },
      series: [
        {
          type: 'heatmap',
          data,
          label: { show: data.length <= 30, formatter: '{@[2]}%', color: '#182e49', fontSize: 10 },
        },
      ],
    },
    '渠道 × 销售签约率',
    details,
    '展开明细查看同一渠道内最高与最低签约率的差值。',
  )
}

/**
 * 按当前指标视图生成对应的图表配置、标签、明细与说明文案。
 *
 * @param {Record<string, any>} view 指标视图对象
 * @param {Array<Record<string, any>>} rows 明细桶数组
 * @param {Record<string, any>} options 维度名称映射
 * @param {Record<string, any>} snapshot 月报快照
 * @param {{ source?: string | null, advisor?: string | number | null }} [scope={}] 过滤范围
 * @returns {Record<string, any>} 图表结果对象
 */
export function buildMetric(view, rows, options, snapshot, { source = null, advisor = null } = {}) {
  if (view.group === 'global') {
    if (advisor !== null || (source !== null && view.key !== 'channelLeadTrend')) {
      return { label: '数据范围', empty: '该指标的月报未提供按指定渠道或销售拆分的数据。' }
    }
    return aggregateChart(view.key, snapshot, source)
  }
  if (view.group === 'daily') return amountChart(rows, snapshot)
  if (view.group === 'heat') return heatChart(rows, options)
  if (view.group === 'flow') return buildOrderFlow(rows, options)

  const group = view.group === 'funnel' ? 'source' : view.group
  const field = view.field || 'leads'
  const ranked = getRankings(rows, group, options[group], field)
  const isMoney = field === 'amount' || field === 'average'

  /**
   * 格式化单行指标值用于柱体标签与明细展示。
   *
   * @param {number | null} value 指标原始数值
   * @returns {string} 格式化后的文本
   */
  const format = value => {
    if (isMoney) return formatMoney(value)
    if (field === 'rate') return value === null ? '—' : `${value.toFixed(1)}%`
    return `${value} ${field === 'orders' ? '单' : '人'}`
  }

  if (view.group === 'funnel') {
    const visible = ranked.slice(0, 8)
    const series = ['已签', '未签'].map((name, i) => ({
      name,
      type: 'bar',
      stack: 'leads',
      barMaxWidth: 17,
      data: visible.map(r => ({ value: i ? r.pending : r.converted, scope: { source: r.groupValue } })),
    }))
    return graph(
      {
        grid,
        legend: { data: ['已签', '未签'] },
        xAxis: { type: 'value', minInterval: 1, ...axis },
        yAxis: { type: 'category', inverse: true, data: visible.map(r => r.label), ...axis },
        series,
      },
      '新增客资 · 已签 / 未签',
      ranked.map((r, i) => detail(r.label, `新增 ${r.leads} · 已签 ${r.converted} · 未签 ${r.pending}`, i)),
    )
  }

  const visible = ranked.slice(0, 8)
  const details = ranked.map((row, index) => detail(row.label, format(row[field]), index))
  const data = visible.map(row => ({
    value: isMoney && row[field] !== null ? row[field] / 100 : row[field],
    scope: { [group]: row.groupValue },
    label: { formatter: format(row[field]) },
  }))
  return graph(
    {
      grid: { ...grid, top: 12, right: 90 },
      xAxis: { type: 'value', ...axis },
      yAxis: {
        type: 'category',
        inverse: true,
        data: visible.map(row => row.label),
        axisLabel: { fontSize: 10, width: 70, overflow: 'truncate' },
      },
      series: [{ type: 'bar', barMaxWidth: 16, data, label: { show: true, position: 'right', fontSize: 10 } }],
    },
    `${group === 'source' ? '渠道' : '销售'}${rankingLabels[field]}`,
    details,
    view.key === 'leadTotal' ? `本月共新增 ${summarizeBuckets(rows).leads} 人。` : '',
  )
}
