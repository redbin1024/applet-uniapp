/**
 * 累加某条流向键对应的签约单数。
 *
 * @param {Map<any, number>} totals 计数映射
 * @param {any} key 分组键
 * @param {number} orders 订单数
 */
function addOrders(totals, key, orders) {
  totals.set(key, (totals.get(key) || 0) + orders)
}

/**
 * 按订单数降序、标签字典序升序比较两条流向记录。
 *
 * @param {{ orders: number, label: string }} a 第一条记录
 * @param {{ orders: number, label: string }} b 第二条记录
 * @returns {number} 比较结果
 */
function compareOrders(a, b) {
  return b.orders - a.orders || a.label.localeCompare(b.label)
}

/**
 * 构造「渠道 → 销售」签约单数流向横向柱状图配置与明细。
 *
 * @param {Array<Record<string, any>>} buckets 月报明细桶数组
 * @param {{ source: Array<{ value: any, label: string }>, advisorId: Array<{ value: any, label: string }> }} options 维度名称映射
 * @returns {{ option: Record<string, any> | null, label: string, empty: string, details: Array<Record<string, any>>, note: string }} 图表配置包
 */
export function buildOrderFlow(buckets, options) {
  const orderPairs = new Map()
  for (const row of buckets) {
    if (row.day === 0 || row.orders <= 0) continue
    if (!orderPairs.has(row.source)) orderPairs.set(row.source, new Map())
    addOrders(orderPairs.get(row.source), row.advisorId, row.orders)
  }
  const sourceLabels = new Map(options.source.map(item => [item.value, item.label]))
  const advisorLabels = new Map(options.advisorId.map(item => [item.value, item.label]))
  const details = []
  for (const [source, destinations] of orderPairs) {
    for (const [advisor, orders] of destinations) {
      details.push({
        source,
        advisor,
        orders,
        label: `${sourceLabels.get(source)} → ${advisorLabels.get(advisor)}`,
      })
    }
  }
  details.sort(compareOrders)
  const [top, runnerUp] = details
  const visible = details.slice(0, 8)
  return {
    option: top
      ? {
          animation: false,
          grid: { top: 6, bottom: 6, left: 2, right: 52, containLabel: true },
          xAxis: { type: 'value', show: false, min: 0 },
          yAxis: {
            type: 'category',
            inverse: true,
            data: visible.map(item => item.label),
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { interval: 0, color: '#344b68', fontSize: 11, width: 126, overflow: 'truncate' },
          },
          series: [
            {
              type: 'bar',
              barMaxWidth: 14,
              itemStyle: { color: '#4f83d7', borderRadius: [0, 4, 4, 0] },
              label: { show: true, position: 'right', formatter: '{c} 单', color: '#344b68' },
              data: visible.map(({ source, advisor, orders }) => ({
                value: orders,
                scope: { source, advisorId: advisor },
              })),
            },
          ],
        }
      : null,
    label: '渠道 → 销售 · 签约单数',
    empty: top ? '' : '当前范围暂无签约订单',
    details: details.map(({ label, orders }, index) => ({
      key: `flow:${index}`,
      label,
      display: `${orders} 单`,
    })),
    note: top ? `${top.label} · ${top.orders} 单${top.orders === runnerUp?.orders ? '，并列最多' : '，签单最多'}。` : '',
  }
}
