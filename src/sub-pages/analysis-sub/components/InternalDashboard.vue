<template>
  <view class="screen">
    <view v-if="initError" class="empty" @tap="init">{{ initError }} · 点击重试</view>
    <template v-else-if="today">
      <view v-if="mode !== 'sales'" class="wrap field">
        <text v-for="(item, i) in tabs" :key="i" class="chip" :class="{ active: i === index }" @tap="select(i)">
          {{ item.label }}
        </text>
      </view>
      <view class="band">
        <view class="row">
          <text class="title">客资与签约</text>
          <picker :range="periods" :value="periods.indexOf(upper)" @change="changeUpper">
            <text>{{ upper }} ⌄</text>
          </picker>
        </view>
        <view v-if="stats" class="metrics">
          <view v-for="c in cards" :key="c[0]" class="metric" @tap="open(c[0])">
            <view class="small">{{ c[1] }} ›</view>
            <text class="title">{{ c[0] === 'amount' ? money(stats[c[2]]) : stats[c[2]] + '人' }}</text>
          </view>
        </view>
        <view v-else @tap="loadStats">{{ statsError || '读取中…' }}</view>
        <view class="small">
          前三项按本期录入，跟进截至期末。成交按本期有效签约去重，含老客。金额含续签与增购。
        </view>
        <view v-if="stats" class="line">
          <view @tap="open('followed')">
            跟进率　{{ rate(stats.followedNewLeads, stats.newLeads) }}（{{ stats.followedNewLeads }} /
            {{ stats.newLeads }}） ›
          </view>
          <view @tap="open('converted')">
            新客签约率　{{ rate(stats.convertedNewLeads, stats.newLeads) }}（{{ stats.convertedNewLeads }} /
            {{ stats.newLeads }}） ›
          </view>
        </view>
      </view>
      <view v-if="stats" class="panel">
        <view class="title">签约金额构成</view>
        <template v-if="stats.products.length">
          <slot name="income-chart" :option="pie" />
          <view v-for="(p, i) in stats.products" :key="p.productName" class="row">
            <text>
              <text :style="{ color: colors[i % colors.length] }">●</text>
              {{ p.productName }}
            </text>
            <text>{{ money(p.signedAmount) }}</text>
          </view>
          <view class="line title">产品签约单数</view>
          <view v-for="p in stats.products" :key="p.productName" class="field">
            <view class="row">
              <text>{{ p.productName }}</text>
              <text>{{ p.orders }} 单</text>
            </view>
            <progress
              :percent="(100 * p.orders) / stats.signedOrders"
              activeColor="#3281ee"
              backgroundColor="#edf3fb"
              stroke-width="6"
              border-radius="6"
            />
          </view>
        </template>
        <view v-else class="empty">本期暂无签约产品</view>
      </view>
      <view class="panel">
        <view class="row">
          <text class="title">全部授权{{ channel ? '渠道' : '员工' }}对比</text>
          <picker :range="comparePeriods" :value="comparePeriods.indexOf(lower)" @change="changeLower">
            <text class="link">{{ lower }} ⌄</text>
          </picker>
        </view>
        <view v-if="lower === '自定义'" class="wrap field">
          <picker mode="date" :end="end || today" @change="fromDate">
            <text class="chip">{{ start || '开始日期' }}</text>
          </picker>
          <picker mode="date" :start="start" :end="today" @change="toDate">
            <text class="chip">{{ end || '结束日期' }}</text>
          </picker>
        </view>
        <view class="wrap field">
          <text class="chip" :class="{ active: !graph }" @tap="graph = false">表格</text>
          <text class="chip" :class="{ active: graph }" @tap="graph = true">图表</text>
          <text v-if="rows.length" class="link" @tap="exportStats">导出</text>
        </view>
        <view v-if="!comparison" class="empty" @tap="loadComparison">{{ compareError || '读取中…' }}</view>
        <view v-else-if="!rows.length" class="empty">本期暂无数据</view>
        <template v-else-if="graph">
          <view class="small">签约金额（万元）</view>
          <slot name="amount-chart" :option="line" />
          <slot name="bar-chart" :option="bars" />
          <view v-for="r in rows" :key="r.label" class="row small">
            <text>{{ r.label }}</text>
            <text>{{ money(r.signedAmount) }}</text>
          </view>
        </template>
        <scroll-view v-else scroll-x style="width: 100%">
          <view class="table">
            <view class="tr small">
              <text>{{ channel ? '渠道' : '员工' }}</text>
              <text>新增</text>
              <text>已跟进</text>
              <text>成交</text>
              <text>签约金额（元）</text>
              <text>跟进率</text>
              <text>新客签约率</text>
            </view>
            <view v-for="(r, i) in allRows" :key="i" class="tr">
              <text>{{ r.label }}</text>
              <text>{{ r.newLeads }}</text>
              <text>{{ r.followedNewLeads }}</text>
              <text>{{ r.dealCustomers }}</text>
              <text>{{ Number(r.signedAmount).toFixed(2) }}</text>
              <text>{{ rate(r.followedNewLeads, r.newLeads) }}</text>
              <text>{{ rate(r.convertedNewLeads, r.newLeads) }}</text>
            </view>
          </view>
        </scroll-view>
        <view class="small line">
          汇总按联系人重新去重，同一人可在多组签约。新客签约率按本期新增中的已签人数计算。
        </view>
      </view>
    </template>
  </view>
</template>
<script setup>
import { computed, ref, onMounted } from 'vue'
import { internalApi, cards, drill, money, rate, download } from '../../../api/internal.js'
import { months, period } from './internalPeriod.js'
const props = defineProps({ mode: String, month: String })
const channel = computed(() => props.mode === 'channel')
const today = ref(''),
  upper = ref(''),
  lower = ref(''),
  start = ref(''),
  end = ref(''),
  graph = ref(false)
const index = ref(0),
  tabs = ref([]),
  stats = ref(null),
  comparison = ref(null)
const initError = ref(''),
  statsError = ref(''),
  compareError = ref('')
let statsVersion = 0,
  compareVersion = 0
const base = computed(() => [...months(today.value, props.month), '历史'])
const periods = computed(() => (props.mode === 'sales' ? ['当天', ...base.value] : base.value))
const comparePeriods = computed(() => [...base.value, '自定义'])
const conditions = computed(() => ({ ...period(upper.value), ...tabs.value[index.value]?.params }))
function labeled(items) {
  return items.map((item) => ({
    ...item,
    label:
      item.salesId && items.some((r) => r !== item && r.label === item.label)
        ? item.label + '（' + item.salesId + '）'
        : item.label,
  }))
}
async function init() {
  initError.value = ''
  try {
    const opts = await internalApi('options')
    const items = channel.value
      ? opts.sources.map((s) => ({ label: s.name, params: { source: s.name } }))
      : opts.sales.map((s) => ({ label: s.name, salesId: s.id, params: { salesId: s.id } }))
    tabs.value = [{ label: '全部', params: {} }, ...labeled(items)]
    today.value = opts.today
    upper.value = lower.value = base.value.includes(props.month) ? props.month : base.value[0]
    loadStats()
    loadComparison()
  } catch (e) {
    initError.value = e.message
  }
}
onMounted(init)
async function loadStats() {
  const v = ++statsVersion
  stats.value = null
  statsError.value = ''
  try {
    const data = await internalApi('stats', conditions.value)
    if (v === statsVersion) stats.value = data
  } catch (e) {
    if (v === statsVersion) statsError.value = e.message + ' · 重试'
  }
}
async function loadComparison() {
  const v = ++compareVersion
  comparison.value = null
  compareError.value = ''
  if (lower.value === '自定义' && (!start.value || !end.value)) {
    compareError.value = '请选起止日期'
    return
  }
  try {
    const data = await internalApi('stats', {
      ...period(lower.value, start.value, end.value),
      group: channel.value ? 'channel' : 'employee',
    })
    if (v === compareVersion) comparison.value = data
  } catch (e) {
    if (v === compareVersion) compareError.value = e.message + ' · 重试'
  }
}
function exportStats() {
  download('stats', {
    ...period(lower.value, start.value, end.value),
    group: channel.value ? 'channel' : 'employee',
  })
}
function changeLower(e) {
  lower.value = comparePeriods.value[e.detail.value]
  start.value = end.value = ''
  loadComparison()
}
function changeUpper(e) {
  upper.value = periods.value[e.detail.value]
  loadStats()
}
function fromDate(e) {
  start.value = e.detail.value
  loadComparison()
}
function toDate(e) {
  end.value = e.detail.value
  loadComparison()
}
function select(i) {
  index.value = i
  loadStats()
}
function open(metric) {
  drill(metric, conditions.value, upper.value + ' · ' + tabs.value[index.value].label)
}
const rows = computed(() => labeled(comparison.value?.rows || []))
const allRows = computed(() => [...rows.value, { ...comparison.value, label: '汇总' }])
const colors = ['#2478ee', '#08b5b3', '#8056d9', '#f4aa32', '#e95a87', '#468bab']
const pie = computed(() => ({
  animation: false,
  color: colors,
  series: [
    {
      type: 'pie',
      radius: ['52%', '85%'],
      label: { show: false },
      data: (stats.value?.products || []).map((p) => ({ name: p.productName, value: Number(p.signedAmount) })),
    },
  ],
}))
function cartesian(series) {
  return {
    animation: false,
    color: colors,
    tooltip: { trigger: 'axis' },
    legend: { show: true },
    grid: { containLabel: true, left: 8, right: 15, top: 40, bottom: 10 },
    xAxis: { type: 'category', data: rows.value.map((r) => r.label), axisLabel: { rotate: 20 } },
    yAxis: { type: 'value' },
    series,
  }
}
const line = computed(() =>
  cartesian([
    { type: 'line', name: '签约金额（万元）', data: rows.value.map((r) => Number(r.signedAmount) / 10000) },
  ]),
)
const bars = computed(() =>
  cartesian(
    [
      ['新增', 'newLeads'],
      ['已跟进', 'followedNewLeads'],
      ['成交', 'dealCustomers'],
    ].map(([name, k]) => ({ name, type: 'bar', data: rows.value.map((r) => Number(r[k])) })),
  ),
)
</script>
<style scoped src="../../../styles/internal.css"></style>
<style scoped>
.table {
  width: 1110rpx;
}
.tr {
  display: grid;
  grid-template-columns: 190rpx 90rpx 110rpx 90rpx 235rpx 150rpx 195rpx;
  gap: 5rpx;
  text-align: center;
  padding: 19rpx 0;
  border-bottom: 1px solid #edf1f6;
}
.tr:last-child {
  background: #eef5ff;
  font-weight: 600;
}
</style>
