/**
 * 从明细桶数组中提取渠道与销售顾问的可选范围列表，并为重名顾问追加编号区分。
 *
 * @param {Array<Record<string, any>>} buckets 月报明细桶数组
 * @returns {{ source: Array<{ value: string, name: string, label: string }>, advisorId: Array<{ value: any, name: string, label: string }> }} 渠道与顾问选项
 */
export function getScopeOptions(buckets) {
  const sources = new Set()
  const advisors = new Map()
  for (const row of buckets) {
    sources.add(row.source)
    advisors.set(row.advisorId, row.advisor)
  }
  const names = new Map()
  for (const name of advisors.values()) {
    names.set(name, (names.get(name) || 0) + 1)
  }

  return {
    source: [...sources]
      .sort((a, b) => a.localeCompare(b))
      .map(value => ({ value, name: value, label: value })),
    advisorId: [...advisors]
      .map(([value, name]) => ({
        value,
        name,
        label: names.get(name) > 1 && value !== null ? `${name}（${value}）` : name,
      }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  }
}

/**
 * 按渠道和销售顾问范围过滤月报明细桶，并处理重名销售歧义警告。
 *
 * @param {Array<Record<string, any>>} buckets 月报明细桶数组
 * @param {{ source: string | null, advisor: string | number | null }} scope 过滤范围
 * @returns {{ buckets: Array<Record<string, any>>, warning?: string }} 过滤结果
 */
export function filterBuckets(buckets, { source, advisor }) {
  const sourceRows = source === null ? buckets : buckets.filter(row => row.source === source)
  if (advisor === null) return { buckets: sourceRows }
  const matchedId = sourceRows.find(row => row.advisorId === advisor)
  if (matchedId) return { buckets: sourceRows.filter(row => row.advisorId === matchedId.advisorId) }
  const byName = sourceRows.filter(row => row.advisor === advisor)
  if (new Set(byName.map(row => row.advisorId)).size > 1) {
    return { buckets: [], warning: `找到多位名为「${advisor}」的销售，请在问题里注明员工编号或渠道。` }
  }
  return { buckets: byName }
}

/**
 * 将十进制金额字符串安全转换为整数分值，避免浮点精度误差。
 *
 * @param {string} amount 金额字符串
 * @returns {number} 整数分
 */
function toCents(amount) {
  const sign = amount.startsWith('-') ? -1 : 1
  const [yuan, decimal = ''] = (sign < 0 ? amount.slice(1) : amount).split('.')
  const cents = Number(decimal.padEnd(2, '0').slice(0, 2))
  const rounded = Number(decimal[2] || 0) >= 5 ? 1 : 0
  return sign * (Number(yuan) * 100 + cents + rounded)
}

/**
 * 将整数分值格式化为带千分位的人民币金额文本。
 *
 * @param {number | null} cents 金额分值
 * @returns {string} 格式化后的金额字符串
 */
export function formatMoney(cents) {
  if (cents === null) return '—'
  const absolute = Math.abs(cents)
  const yuan = String(Math.floor(absolute / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${cents < 0 ? '-' : ''}¥${yuan}.${String(absolute % 100).padStart(2, '0')}`
}

/**
 * 将转化人数与新增客资数格式化为百分比字符串。
 *
 * @param {number} converted 已签约人数
 * @param {number} leads 新增客资人数
 * @returns {string} 签约率百分比文本
 */
export function formatRate(converted, leads) {
  return leads ? `${((converted / leads) * 100).toFixed(1)}%` : '—'
}

/**
 * 汇总明细桶数组中的订单、金额、客资与转化核心指标。
 *
 * @param {Array<Record<string, any>>} buckets 月报明细桶数组
 * @returns {Record<string, any>} 汇总后的指标对象
 */
export function summarizeBuckets(buckets) {
  let orders = 0
  let amount = 0
  let largest = null
  let missingAmounts = 0
  let leads = 0
  let converted = 0

  for (const row of buckets) {
    if (row.day === 0) {
      leads += row.leads
      converted += row.converted
      continue
    }
    orders += row.orders
    amount += toCents(row.amount)
    missingAmounts += row.missingAmounts
    if (row.largest !== null) {
      const value = toCents(row.largest)
      largest = largest === null ? value : Math.max(largest, value)
    }
  }

  return {
    orders,
    amount: missingAmounts ? null : amount,
    average: !orders || missingAmounts ? null : Math.sign(amount) * Math.round(Math.abs(amount) / orders),
    largest: missingAmounts ? null : largest,
    missingAmounts,
    leads,
    converted,
    rate: leads ? (converted / leads) * 100 : null,
    pending: leads - converted,
  }
}

/**
 * 按指定维度字段对月报明细桶分组。
 *
 * @param {Array<Record<string, any>>} buckets 明细桶数组
 * @param {string} key 分组字段名
 * @returns {Map<any, Array<Record<string, any>>>} 分组映射表
 */
function groupBuckets(buckets, key) {
  const groups = new Map()
  for (const row of buckets) {
    const value = row[key]
    if (!groups.has(value)) groups.set(value, [])
    groups.get(value).push(row)
  }
  return groups
}

/**
 * 按指定指标对渠道或销售维度汇总结果进行降序排名。
 *
 * @param {Array<Record<string, any>>} buckets 明细桶数组
 * @param {string} key 分组维度键名
 * @param {Array<{ value: any, label: string }>} options 维度可选项
 * @param {string} metric 排序指标名
 * @returns {Array<Record<string, any>>} 排好序的维度指标列表
 */
export function getRankings(buckets, key, options, metric) {
  const groups = groupBuckets(buckets, key)
  return options
    .filter(({ value }) => groups.has(value))
    .map(({ value, label }) => ({
      groupValue: value,
      label,
      ...summarizeBuckets(groups.get(value)),
    }))
    .sort((a, b) => {
      if (a[metric] === null && b[metric] !== null) return 1
      if (b[metric] === null && a[metric] !== null) return -1
      return b[metric] - a[metric] || a.label.localeCompare(b.label)
    })
}
