<template>
  <view class="screen">
    <view v-if="!caption" class="band">
      <view class="row">
        <text class="title">本月客资</text>
        <navigator v-if="session.role !== 'SALES'" url="/sub-pages/analysis-sub/overview/index">
          经营数据看板 ›
        </navigator>
      </view>
      <view v-if="stats" class="metrics">
        <view v-for="c in cards" :key="c[0]" class="metric" @tap="drill(c[0], { queryPeriod: 0 }, '本月')">
          <view class="small">{{ c[1] }} ›</view>
          <view class="title">{{ c[0] === 'amount' ? money(stats[c[2]]) : stats[c[2]] + '人' }}</view>
        </view>
      </view>
      <view v-else @tap="refreshStats">{{ statsError || '加载中…' }}</view>
      <view class="small">前三项按本月录入，成交和金额按本月有效签约</view>
    </view>
    <view v-else class="panel title">{{ caption }}</view>
    <FilterBar
      :filter="filter"
      :locked="!!caption"
      :personal="session.role === 'SALES'"
      :sales="options.sales"
      :today="options.today"
      @set="set"
      @date="selectDate"
      @sales="selectSales"
      @clear="clear"
    >
      <picker :range="['全部状态', '有效', '无效']" @change="set('valid', flags[$event.detail.value])">
        <view class="chip">{{ filter.valid == null ? '有效状态' : filter.valid ? '有效' : '无效' }}</view>
      </picker>
      <picker :range="['全部签约', '已签', '未签']" @change="set('contracted', flags[$event.detail.value])">
        <view class="chip">
          {{ filter.contracted == null ? '签约状态' : filter.contracted ? '已签' : '未签' }}
        </view>
      </picker>
      <picker
        :range="intents"
        @change="set('intent', intents[$event.detail.value] === '全部意向' ? '' : intents[$event.detail.value])"
      >
        <view class="chip">{{ filter.intent || '意向度' }}</view>
      </picker>
    </FilterBar>
    <view v-if="!caption" class="wrap">
      <text
        v-for="m in tabs"
        :key="m[1]"
        class="chip"
        :class="{ active: (filter.metric || '') === m[0] }"
        @tap="set('metric', m[0])"
      >
        {{ m[1] }}
      </text>
    </view>
    <view class="row field">
      <text>共 {{ total }} 人</text>
      <view class="wrap">
        <text v-if="total && filter.metric !== 'deal'" class="link" @tap="download('leads', filter)">导出</text>
        <text v-if="!caption" class="btn" @tap="openInternal('lead')">＋ 新增客资</text>
      </view>
    </view>
    <view v-for="row in rows" :key="row.customerId" class="panel" @tap="detail(row)">
      <view class="row">
        <text class="title">{{ row.centerName }}</text>
        <text class="link">
          {{ row.orders ? row.orders + ' 单' : Number(row.contracted) ? '已签' : '未签' }} ›
        </text>
      </view>
      <view>{{ row.name }}　{{ row.tel || '' }}</view>
      <view v-if="row.orders" class="price">{{ money(row.amount) }}</view>
      <template v-else>
        <view class="small">
          {{ row.source }} · {{ row.salesName }} · {{ row.intent }} {{ Number(row.valid) ? '' : '· 无效' }}
        </view>
        <view class="line small">最近跟进　{{ row.lastFollow || '暂无' }}</view>
        <view v-if="row.due" class="link">提醒　{{ row.due }} {{ row.description }}</view>
        <navigator
          class="chip"
          @tap.stop
          :url="'/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=' + row.customerId"
        >
          {{ session.isSalesAdmin ? '跟进历史' : '写跟进' }}
        </navigator>
      </template>
    </view>
    <view class="empty" @tap="load(!!rows.length)">
      {{
        error
          ? error + ' · 重试'
          : busy
            ? '加载中…'
            : !total
              ? '暂无客资'
              : rows.length >= total
                ? '已加载全部'
                : '加载更多'
      }}
    </view>
  </view>
</template>
<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { internalApi, cards, drill, money, download } from '../../api/internal.js'
import { useList } from './list.js'
import FilterBar from './FilterBar.vue'
const {
  session,
  rows,
  total,
  busy,
  error,
  caption,
  filter,
  options,
  load,
  set,
  selectSales,
  selectDate,
  clear,
  openInternal,
} = useList('leads')
const tabs = [
  ['', '全部'],
  ['today', '今日待办'],
  ['overdue', '逾期'],
]
if (session.role !== 'SALES') tabs.push(['unassigned', '待分配'])
const flags = [undefined, true, false],
  intents = ['全部意向', '高意向', '中意向', '低意向']
const stats = ref(null),
  statsError = ref('')
let version = 0
async function refreshStats() {
  if (caption.value) return
  const current = ++version
  stats.value = null
  statsError.value = ''
  try {
    const data = await internalApi('stats', { queryPeriod: 0 })
    if (current === version) stats.value = data
  } catch (e) {
    if (current === version) statsError.value = e.message + ' · 重试'
  }
}
onShow(refreshStats)
function detail(row) {
  if (!row.orders) return openInternal('lead', { id: row.customerId })
  const { keyword, metric, ...period } = filter
  openInternal('orders', {
    ...period,
    customerId: row.customerId,
    canceled: 0,
    caption: caption.value + ' · ' + row.centerName,
  })
}
</script>
<style scoped src="../../styles/internal.css"></style>
