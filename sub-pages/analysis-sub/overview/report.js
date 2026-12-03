function getScopeOptions(buckets) {
  const sources = new Set();
  const advisors = new Map();
  for (const row of buckets) {
    sources.add(row.source);
    advisors.set(row.advisorId, row.advisor);
  }
  const names = new Map();
  for (const name of advisors.values()) names.set(name, (names.get(name) || 0) + 1);

  return {
    source: [...sources].sort((a, b) => a.localeCompare(b)).map((value) => ({ value, name: value, label: value })),
    advisorId: [...advisors].map(([value, name]) => ({
      value,
      name,
      label: names.get(name) > 1 && value !== null ? `${name}（${value}）` : name,
    })).sort((a, b) => a.label.localeCompare(b.label)),
  };
}

function filterBuckets(buckets, { source, advisor }) {
  const sourceRows = source === null ? buckets : buckets.filter(row => row.source === source);
  if (advisor === null) return { buckets: sourceRows };
  const matchedId = sourceRows.find(row => row.advisorId === advisor);
  if (matchedId) return { buckets: sourceRows.filter(row => row.advisorId === matchedId.advisorId) };
  const byName = sourceRows.filter(row => row.advisor === advisor);
  if (new Set(byName.map(row => row.advisorId)).size > 1) {
    return { buckets: [], warning: `找到多位名为「${advisor}」的销售，请在问题里注明员工编号或渠道。` };
  }
  return { buckets: byName };
}

function toCents(amount) {
  const sign = amount.startsWith('-') ? -1 : 1;
  const [yuan, decimal = ''] = (sign < 0 ? amount.slice(1) : amount).split('.');
  const cents = Number(decimal.padEnd(2, '0').slice(0, 2));
  const rounded = Number(decimal[2] || 0) >= 5 ? 1 : 0;
  return sign * (Number(yuan) * 100 + cents + rounded);
}

function formatMoney(cents) {
  if (cents === null) return '—';
  const absolute = Math.abs(cents);
  const yuan = String(Math.floor(absolute / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${cents < 0 ? '-' : ''}¥${yuan}.${String(absolute % 100).padStart(2, '0')}`;
}

function formatRate(converted, leads) {
  return leads ? `${(converted / leads * 100).toFixed(1)}%` : '—';
}

function summarizeBuckets(buckets) {
  let orders = 0;
  let amount = 0;
  let largest = null;
  let missingAmounts = 0;
  let leads = 0;
  let converted = 0;

  for (const row of buckets) {
    if (row.day === 0) {
      leads += row.leads;
      converted += row.converted;
      continue;
    }
    orders += row.orders;
    amount += toCents(row.amount);
    missingAmounts += row.missingAmounts;
    if (row.largest !== null) {
      const value = toCents(row.largest);
      largest = largest === null ? value : Math.max(largest, value);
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
    rate: leads ? converted / leads * 100 : null,
    pending: leads - converted,
  };
}

function groupBuckets(buckets, key) {
  const groups = new Map();
  for (const row of buckets) {
    const value = row[key];
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(row);
  }
  return groups;
}

function getRankings(buckets, key, options, metric) {
  const groups = groupBuckets(buckets, key);
  return options.filter(({ value }) => groups.has(value)).map(({ value, label }) => ({
    groupValue: value,
    label,
    ...summarizeBuckets(groups.get(value)),
  })).sort((a, b) => {
    if (a[metric] === null && b[metric] !== null) return 1;
    if (b[metric] === null && a[metric] !== null) return -1;
    return b[metric] - a[metric] || a.label.localeCompare(b.label);
  });
}

module.exports = {
  filterBuckets, formatMoney, formatRate, getRankings,
  getScopeOptions, summarizeBuckets,
};
