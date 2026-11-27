function addOrders(totals, key, orders) {
  totals.set(key, (totals.get(key) || 0) + orders);
}

function compareOrders(a, b) {
  return b.orders - a.orders || a.label.localeCompare(b.label);
}

function buildColumn(totals, options, side) {
  return options.filter(({ value }) => totals.has(value)).map(({ label, value }) => ({
    label, member: value, orders: totals.get(value),
  })).sort(compareOrders).map((node, index) => ({ ...node, id: `${side}${index}` }));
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
  const visible = details.slice(0, 8);
  const sourceTotals = new Map();
  const advisorTotals = new Map();
  for (const item of visible) {
    addOrders(sourceTotals, item.source, item.orders);
    addOrders(advisorTotals, item.advisor, item.orders);
  }
  const sources = buildColumn(sourceTotals, options.source, 'source');
  const advisors = buildColumn(advisorTotals, options.advisorId, 'advisor');
  const sourceIds = new Map(sources.map(({ member, id }) => [member, id]));
  const advisorIds = new Map(advisors.map(({ member, id }) => [member, id]));
  const links = visible.map(({ source, advisor, ...item }) => {
    const from = sourceIds.get(source);
    const to = advisorIds.get(advisor);
    return { ...item, from, to, id: `${from}-${to}` };
  });
  const [top, runnerUp] = details;
  return {
    sources, advisors, links,
    truncated: details.length > visible.length,
    details: details.map(({ label, orders }, index) => ({ key: `flow:${index}`, label, display: `${orders} 单` })),
    headline: top ? `${top.label} · ${top.orders} 单${top.orders === runnerUp?.orders ? '，并列最多' : '，签单最多'}。` : '',
  };
}

function getOrderFlowFocus(flow, focusId) {
  if (!focusId) return null;
  const link = flow.links.find((item) => item.id === focusId);
  const source = flow.sources.find((node) => node.id === (link ? link.from : focusId));
  const advisor = flow.advisors.find((node) => node.id === (link ? link.to : focusId));
  const target = link || source || advisor;
  if (!target) return null;
  return { label: target.label, sources: source && [source.member], advisors: advisor && [advisor.member] };
}

module.exports = { buildOrderFlow, getOrderFlowFocus };
