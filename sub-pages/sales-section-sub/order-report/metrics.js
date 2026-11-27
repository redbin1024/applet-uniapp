const { formatMoney, getRankings, summarizeBuckets } = require('./report.js');

const categories = [
  { key: 'channel', label: '渠道价值', questions: [
    { key: 'flow', question: '各渠道的订单都由谁签下？', group: 'flow' },
    { key: 'channelCount', question: '哪个渠道签约最多？', group: 'source', field: 'orders' },
    { key: 'channelAmount', question: '哪个渠道合同金额最高？', group: 'source', field: 'amount' },
    { key: 'channelAverage', question: '哪个渠道客单价最高？', group: 'source', field: 'average' },
  ] },
  { key: 'team', label: '团队业绩', questions: [
    { key: 'advisorCount', question: '哪位销售签单最多？', group: 'advisorId', field: 'orders' },
    { key: 'advisorAmount', question: '谁签下的合同金额最高？', group: 'advisorId', field: 'amount' },
    { key: 'advisorAverage', question: '谁的平均每单金额最高？', group: 'advisorId', field: 'average' },
    { key: 'advisorMax', question: '谁签下了最大一单？', group: 'advisorId', field: 'largest' },
  ] },
  { key: 'rhythm', label: '签约节奏', questions: [
    { key: 'periodCount', question: '哪段时间签约最密集？', group: 'period', field: 'orders' },
    { key: 'periodAmount', question: '哪段时间合同金额最高？', group: 'period', field: 'amount' },
    { key: 'cumulativeCount', question: '月内累计签了多少单？', group: 'period', field: 'orders', cumulative: true },
    { key: 'cumulativeAmount', question: '合同金额是怎么累积的？', group: 'period', field: 'amount', cumulative: true },
  ] },
  { key: 'conversion', label: '客资转化', questions: [
    { key: 'channelLeads', question: '哪个渠道带来的客资最多？', group: 'source', field: 'leads' },
    { key: 'channelRate', question: '哪个渠道签约率最高？', group: 'source', field: 'rate' },
    { key: 'channelPending', question: '哪些渠道还有最多未签客资？', group: 'source', field: 'pending' },
    { key: 'advisorRate', question: '哪位销售的客资签约率最高？', group: 'advisorId', field: 'rate' },
  ] },
];
const views = categories.flatMap(({ key, questions }) => questions.map((view) => ({ ...view, category: key })));
const moneyFields = ['amount', 'average', 'largest'];
const units = { orders: '签约订单 · 单', amount: '合同金额 · 元', average: '客单价 · 元/单', largest: '最大单笔 · 元', leads: '新增客资 · 人', pending: '未签客资 · 人', rate: '新增客资签约率 · %' };

function getPeriods(buckets, through, cumulative) {
  const lastDay = Number(through.slice(-2));
  const orderRows = buckets.filter((row) => row.day > 0);
  const periods = [];
  for (let start = 1; start <= lastDay; start += 7) {
    const end = Math.min(start + 6, lastDay);
    const from = cumulative ? 1 : start;
    const totals = summarizeBuckets(orderRows.filter((row) => row.day >= from && row.day <= end));
    periods.push({ ...totals, start: from, end, label: cumulative ? `${end}日` : `${start}–${end}日` });
  }
  return periods;
}

function formatMetric(field, value) {
  if (value === null) return '—';
  if (moneyFields.includes(field)) return formatMoney(value);
  if (field === 'rate') return `${value.toFixed(1)}%`;
  return `${value} ${field === 'orders' ? '单' : '人'}`;
}

function buildChart(buckets, view, scopeOptions, through) {
  const { group, field, cumulative } = view;
  const isPeriod = group === 'period';
  const rows = isPeriod ? getPeriods(buckets, through, cumulative) : getRankings(buckets, group, scopeOptions[group], field);
  let low = 0;
  let high = 0;
  for (const row of rows) {
    low = Math.min(low, row[field] ?? 0);
    high = Math.max(high, row[field] ?? 0);
  }
  const span = high - low || 1;
  const zero = high === low ? 100 : high / span * 100;
  const getPoint = (value) => Math.min(99, Math.max(1, zero - value / span * 100));
  let rank = 0;
  const data = rows.map((row, index) => {
    const value = row[field];
    const size = Math.abs(value ?? 0) / span * 100;
    if (index === 0 || value !== rows[index - 1][field]) rank = index + 1;
    const point = getPoint(value);
    const next = rows[index + 1]?.[field];
    let segment = '';
    if (cumulative && value !== null && next != null) {
      const end = getPoint(next);
      segment = `polygon(0 ${point - .7}%, 100% ${end - .7}%, 100% ${end + .7}%, 0 ${point + .7}%)`;
    }
    return {
      ...row, value, rankLabel: value === null ? '—' : String(rank).padStart(2, '0'),
      first: rank === 1 && value !== null,
      key: isPeriod ? `period:${row.end}` : row.groupValue === null ? 'unassigned' : `group:${row.groupValue}`,
      top: `${value > 0 ? Math.max(0, zero - size) : zero}%`, percent: `${size}%`, point: `${point}%`, segment,
      display: formatMetric(field, value),
    };
  });
  return { chartBaseline: `${zero}%`, chartRows: isPeriod ? data : data.slice(0, 8), metricDetails: data };
}

module.exports = { categories, views, units, buildChart };
