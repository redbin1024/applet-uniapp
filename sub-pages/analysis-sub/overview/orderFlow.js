function addOrders(totals, key, orders) {
  totals.set(key, (totals.get(key) || 0) + orders);
}

function compareOrders(a, b) {
  return b.orders - a.orders || a.label.localeCompare(b.label);
}

function buildOrderFlow(buckets, options) {
  const orderPairs = new Map();
  for (const row of buckets) {
    if (row.day === 0 || row.orders <= 0) continue;
    if (!orderPairs.has(row.source)) orderPairs.set(row.source, new Map());
    addOrders(orderPairs.get(row.source), row.advisorId, row.orders);
  }
  const sourceLabels = new Map(options.source.map((item) => [item.value, item.label]));
  const advisorLabels = new Map(options.advisorId.map((item) => [item.value, item.label]));
  const details = [];
  for (const [source, destinations] of orderPairs) {
    for (const [advisor, orders] of destinations) {
      details.push({ source, advisor, orders, label: `${sourceLabels.get(source)} → ${advisorLabels.get(advisor)}` });
    }
  }
  details.sort(compareOrders);
  const [top, runnerUp] = details;
  const visible = details.slice(0, 8);
  return {
    option: top ? {
      animation: false,
      grid: { top: 6, bottom: 6, left: 2, right: 52, containLabel: true },
      xAxis: { type: 'value', show: false, min: 0 },
      yAxis: {
        type: 'category', inverse: true, data: visible.map(item => item.label),
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { interval: 0, color: '#344b68', fontSize: 11, width: 126, overflow: 'truncate' },
      },
      series: [{
        type: 'bar', barMaxWidth: 14,
        itemStyle: { color: '#4f83d7', borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: 'right', formatter: '{c} 单', color: '#344b68' },
        data: visible.map(({ source, advisor, orders }) => ({
          value: orders, scope: { source, advisorId: advisor },
        })),
      }],
    } : null,
    label: '渠道 → 销售 · 签约单数',
    empty: top ? '' : '当前范围暂无签约订单',
    details: details.map(({ label, orders }, index) => ({ key: `flow:${index}`, label, display: `${orders} 单` })),
    note: top ? `${top.label} · ${top.orders} 单${top.orders === runnerUp?.orders ? '，并列最多' : '，签单最多'}。` : '',
  };
}

module.exports = { buildOrderFlow };
