<template>
  <page-meta :page-style="drawer ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="page-container">
    <PageNavigation :title="caption ? '客资明细' : '客资管理'" :back="true" />

    <view class="main-content">
      <template v-if="!caption">
        <!-- ② Banner -->
        <view class="banner-section">
          <view class="banner-card">
            <view class="decor-1"></view>
            <view class="decor-2"></view>
            <view class="banner-content">
              <text class="banner-subtitle">公司自营</text>
              <text class="banner-title">高效客资跟进</text>
              <text class="banner-desc">智能化客资管理，提升转化效率</text>
            </view>
            <view class="banner-icon-bg">
              <view class="icon-svg icon-users banner-icon"></view>
            </view>
          </view>
        </view>

        <!-- ③ 线索数据统计 -->
        <view class="stats-section">
          <view class="stats-card">
            <view class="stats-header">
              <text class="stats-title">线索数据</text>
              <view class="stats-filters">
                <view class="filter-tabs">
                  <view
                    v-for="(item, index) in timeTabList"
                    :key="index"
                    class="filter-tab"
                    :class="{ active: timeTabIndex === index }"
                    @tap="handleSwitchTimeTab(index)"
                  >
                    <text>{{ item.name }}</text>
                    <view class="filter-tab-line"></view>
                  </view>
                </view>
              </view>
            </view>

            <!-- 本月固定区间展示 -->
            <view v-if="timeTabIndex === 1" class="custom-date-row">
              <view class="date-picker-box">{{ monthStartDate }}</view>
              <text class="date-sep">至</text>
              <view class="date-picker-box">{{ monthEndDate }}</view>
            </view>

            <!-- 历史自定义区间选择器 -->
            <view v-if="timeTabIndex === 2" class="custom-date-row">
              <picker
                mode="date"
                :end="endDate || options.today"
                :value="startDate"
                @change="handleStartDateChange"
              >
                <view class="date-picker-box">{{ startDate || '开始日期' }}</view>
              </picker>
              <text class="date-sep">至</text>
              <picker
                mode="date"
                :start="startDate"
                :end="options.today"
                :value="endDate"
                @change="handleEndDateChange"
              >
                <view class="date-picker-box">{{ endDate || '结束日期' }}</view>
              </picker>
            </view>

            <view v-if="!stats" class="list-hint" @tap="refreshStats">{{ statsError || '加载中…' }}</view>
            <template v-else>
              <view class="funnel-grid">
                <view v-for="cell in funnel" :key="cell.key" class="funnel-cell" @tap="openStats(cell.key)">
                  <view class="funnel-head">
                    <text class="funnel-step">{{ cell.step }}</text>
                    <text class="funnel-label">{{ cell.label }}</text>
                    <text class="funnel-pct">{{ cell.pct }}</text>
                    <view class="icon-svg icon-chevron-right funnel-arrow"></view>
                  </view>
                  <text class="funnel-value" :class="cell.text">{{ cell.count }}</text>
                  <view class="funnel-bar">
                    <view class="funnel-fill" :class="cell.fill" :style="{ width: cell.width }"></view>
                  </view>
                </view>
              </view>
              <view class="stats-money">
                <view class="money-cell" @tap="openStats('amount')">
                  <text class="money-label">签约金额 ›</text>
                  <text class="money-value text-amber-600">¥{{ formatWan(stats.signedAmount) }}</text>
                </view>
                <view class="money-cell" @tap="openStats('converted')">
                  <text class="money-label">新客签约率 ›</text>
                  <text class="money-value text-amber-600">
                    {{ rate(stats.convertedNewLeads, stats.newLeads) }}
                  </text>
                </view>
              </view>
              <view class="scope-note">前三项看本期新增，成交按本期签约客户去重，含老客。</view>
            </template>
          </view>
        </view>

        <!-- ④ 快捷操作（按角色区分） -->
        <view
          class="quick-actions"
          :class="{
            'admin-actions': session.isSalesAdmin && session.canManageChannels,
            'actions-count-2': !session.isSalesAdmin && !session.canManageChannels,
          }"
        >
          <view v-if="session.isSalesAdmin" class="action-btn" @tap="analysis('employeeAnalysis')">
            <view class="action-icon-wrapper grad-emerald-teal">
              <view class="icon-svg icon-user-check text-white"></view>
            </view>
            <text class="action-title">员工分析</text>
          </view>
          <view v-if="session.isSalesAdmin" class="action-btn" @tap="analysis('channelAnalys')">
            <view class="action-icon-wrapper grad-violet-purple">
              <view class="icon-svg icon-barchart text-white"></view>
            </view>
            <text class="action-title">渠道分析</text>
          </view>
          <view v-if="session.canManageChannels" class="action-btn" @tap="openInternal('settings')">
            <view class="action-icon-wrapper grad-amber-orange">
              <view class="icon-svg icon-clipboard text-white"></view>
            </view>
            <text class="action-title">渠道配置</text>
          </view>
          <view class="action-btn" @tap="openInternal('lead')">
            <view class="action-icon-wrapper grad-blue-indigo">
              <view class="icon-svg icon-user-plus text-white"></view>
            </view>
            <text class="action-title">客资录入</text>
          </view>
          <view v-if="!session.isSalesAdmin" class="action-btn" @tap="openInternal('orders')">
            <view class="action-icon-wrapper grad-emerald-teal">
              <view class="icon-svg icon-clipboard text-white"></view>
            </view>
            <text class="action-title">订单管理</text>
          </view>
        </view>

        <view class="tags-section">
          <view class="tags-card">
            <text class="tags-title">客资分类</text>
            <view class="tags-list">
              <view
                v-for="tab in tabs"
                :key="tab[1]"
                class="tag-chip"
                :class="{ selected: (filter.metric || '') === tab[0] }"
                @tap="selectCategory(tab[0])"
              >
                <text class="tag-label">{{ tab[1] }}</text>
              </view>
            </view>
          </view>
        </view>
      </template>

      <!-- ⑥ 客户列表 -->
      <view class="list-section">
        <view class="list-card">
          <view v-if="!caption" class="intent-tabs">
            <view
              v-for="(item, index) in tabList"
              :key="index"
              class="intent-tab"
              :class="[
                index === 0
                  ? 'intent-high'
                  : index === 1
                    ? 'intent-medium'
                    : index === 2
                      ? 'intent-low'
                      : 'intent-all',
                { active: currentIndex === index },
              ]"
              @tap="set('intent', item.value)"
            >
              <text class="intent-name">{{ item.name }}</text>
              <text class="intent-count" :style="{ opacity: currentIndex === index ? 1 : 0.6 }">
                ({{ counts[index] ?? '–' }})
              </text>
              <view v-if="currentIndex === index" class="active-line"></view>
            </view>
          </view>

          <view class="list-filters-col">
            <view class="search-export-row">
              <view class="search-wrap">
                <view class="icon-svg icon-search search-icon"></view>
                <input
                  type="text"
                  placeholder="中心、联系人或电话"
                  class="search-input"
                  confirm-type="search"
                  :value="filter.keyword || ''"
                  @input="search($event)"
                  @confirm="search($event, true)"
                />
              </view>
              <view v-if="filter.metric !== 'deal'" class="export-btn" @tap="exportList">
                <view class="icon-svg icon-download"></view>
                <text>导出客资</text>
              </view>
            </view>
            <view v-if="!caption" class="filter-row">
              <view class="filter-picker-btn" @tap="drawer = 'filter'">
                <text class="filter-label">筛选:</text>
                <text class="filter-value">{{ filterLabel }}</text>
                <view class="icon-svg icon-chevron-down"></view>
              </view>
            </view>
            <text v-else class="filter-label">{{ caption }} · {{ total }} 人</text>
          </view>

          <view class="customer-list">
            <view
              v-for="(item, index) in rows"
              :key="item.customerId || index"
              class="customer-item"
              @tap="detail(item)"
            >
              <!-- 顶部：头像 + 姓名电话 + 意向徽章 -->
              <view class="item-header">
                <view class="item-user-info">
                  <view class="avatar-bg">
                    <view class="icon-svg icon-user text-blue-600"></view>
                  </view>
                  <view class="user-details">
                    <view class="user-name-phone">
                      <text class="user-name">{{ item.name }}</text>
                      <view v-if="item.tel" class="phone-wrap" @tap.stop="call(item)">
                        <view class="icon-svg icon-phone"></view>
                        <text class="user-phone">
                          {{ isSalesRole ? maskPhone(item.tel) : item.tel }}
                        </text>
                      </view>
                    </view>

                    <view class="user-sales">{{ item.centerName }}</view>
                    <view v-if="!isSalesRole && !item.orders" class="user-sales">
                      <view class="icon-svg icon-user-small"></view>
                      <text>业务负责人：</text>
                      <text class="sales-name">{{ item.salesName || '未分配' }}</text>
                    </view>

                    <view v-if="isSalesRole && !item.orders" class="user-sales">
                      <view
                        class="follow-status-tag"
                        :class="item.lastFollow ? 'tag-followed' : 'tag-not-followed'"
                      >
                        {{ item.lastFollow ? '已跟进' : '未跟进' }}
                      </view>
                    </view>
                  </view>
                </view>

                <view class="intent-badge-group">
                  <view
                    v-if="item.intent"
                    class="intent-badge"
                    :class="
                      item.intent === '高意向'
                        ? 'intent-high'
                        : item.intent === '中意向'
                          ? 'intent-medium'
                          : 'intent-low'
                    "
                  >
                    {{ item.intent }}
                  </view>
                  <view v-if="Number(item.contracted)" class="contract-badge">已成交</view>
                </view>
              </view>

              <view v-if="item.orders" class="item-footer">
                <text class="sales-name">签约 {{ item.orders }} 单</text>
                <text class="text-amber-600">{{ money(item.amount) }} ›</text>
              </view>
              <template v-else>
                <view class="item-tracking">
                  <view class="tracking-log">
                    <text class="log-note">最近跟进：{{ item.lastFollow || '暂无' }}</text>
                  </view>
                  <view v-if="item.due" class="due">提醒：{{ item.due }} {{ item.description }}</view>
                </view>
                <view class="item-meta-row">
                  <view class="meta-tag">
                    <text class="meta-label">来源：</text>
                    {{ item.source }}
                  </view>
                  <view class="meta-tag">
                    <text class="meta-label">有效：</text>
                    <text class="meta-val" :class="Number(item.valid) ? 'meta-yes' : 'meta-muted'">
                      {{ Number(item.valid) ? '是' : '否' }}
                    </text>
                  </view>
                </view>
                <view class="item-footer">
                  <view class="created-time">
                    <view class="icon-svg icon-clock"></view>
                    <text>{{ item.entered }}</text>
                  </view>
                  <view class="footer-btns">
                    <view
                      class="ai-analysis-btn"
                      @tap.stop="openInternal('lead', { id: item.customerId, action: 'advice' })"
                    >
                      <view class="icon-svg icon-sparkles ai-analysis-icon"></view>
                      <text>AI 分析</text>
                    </view>
                    <view class="footer-tag-btn btn-follow" @tap.stop="follow(item)">
                      {{ session.isSalesAdmin ? '跟进历史' : '写跟进' }}
                    </view>
                  </view>
                </view>
                <view v-if="isSalesRole" class="item-actions">
                  <view v-if="item.tel" class="action-item" @tap.stop="call(item)">
                    <view class="icon-svg action-icon icon-phone text-blue-600"></view>
                    <text class="action-text">打电话</text>
                  </view>
                  <view
                    class="action-item"
                    @tap.stop="openInternal('lead', { id: item.customerId, action: 'remind' })"
                  >
                    <view class="icon-svg action-icon icon-bell text-amber-600"></view>
                    <text class="action-text">{{ item.due ? '修改提醒' : '创建提醒' }}</text>
                  </view>
                  <view class="action-item">
                    <view class="icon-svg action-icon icon-eye text-gray-500"></view>
                    <text class="action-text">查看</text>
                  </view>
                </view>
              </template>
            </view>
          </view>
          <view class="list-hint" @tap="load(!!rows.length)">
            {{
              error
                ? error + ' · 重试'
                : busy
                  ? '加载中…'
                  : !total
                    ? '暂无客资'
                    : rows.length >= total
                      ? '没有更多数据了'
                      : '加载更多'
            }}
          </view>
        </view>
      </view>
    </view>
    <FilterBar
      v-if="drawer"
      :exporting="drawer === 'export'"
      :filter="filter"
      :options="options"
      :personal="isSalesRole"
      @apply="apply"
      @close="drawer = ''"
    />
  </view>
</template>

<script setup>
import { intentLevels } from './leadForm.js'
import { computed, ref, watch } from 'vue'
import { onShow, onUnload } from '@dcloudio/uni-app'
import PageNavigation from '../../ui/PageNavigation.vue'
import { formatWan, maskPhone } from '../../utils/formatters.js'
import { internalApi, cards, drill, money, rate, download } from '../../api/internal.js'
import { useList } from './list.js'
import { dateRange, withDates } from './filters.js'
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
  replace,
  search,
  openInternal,
} = useList('leads')
const drawer = ref('')
const isSalesRole = computed(() => session.role === 'SALES')
const tabs = [
  ['', '全部'],
  ['today', '今日待办'],
  ['overdue', '逾期'],
]
if (!isSalesRole.value) tabs.push(['unassigned', '待分配'])
const tabList = [...intentLevels, '全部'].map((name) => ({
  name,
  value: name === '全部' ? undefined : name,
}))
const currentIndex = computed(() => tabList.findIndex((item) => item.value === filter.intent))
const counts = ref([])
const filterLabel = computed(
  () =>
    [
      options.value.sales.find((s) => s.id == filter.salesId)?.name,
      filter.valid == null ? '' : filter.valid ? '有效' : '无效',
      filter.contracted == null ? '' : filter.contracted ? '已签约' : '未签约',
      filter.start && filter.start + ' 至 ' + filter.end,
      filter.queryPeriod === 2 && '今日录入',
      filter.queryPeriod === 0 && '本月录入',
    ]
      .filter(Boolean)
      .join(' · ') || '全部',
)

let countVersion = 0
onUnload(() => {
  countVersion++
})
watch(busy, async (loading) => {
  const version = ++countVersion
  if (loading || caption.value || error.value || rows.value.length > 20) return
  const { intent, ...base } = filter
  if (!intent && total.value === rows.value.length) {
    counts.value = tabList.map((tab) =>
      tab.value ? rows.value.filter((row) => row.intent === tab.value).length : total.value,
    )
    return
  }
  counts.value = []
  for (const [i, item] of tabList.entries()) {
    if (item.value === intent) counts.value[i] = total.value
    else {
      try {
        const data = await internalApi('leads', item.value ? { ...base, intent: item.value } : base)
        if (version !== countVersion || busy.value) return
        counts.value[i] = data.total
      } catch {
        // 计数请求失败不阻塞名单，保持该项为占位符。
      }
    }
  }
})

// 待办按提醒时间筛选，不受录入月份限制。
function selectCategory(metric) {
  const params = withDates(filter)
  if (metric) params.metric = metric
  else {
    delete params.metric
    Object.assign(params, conditions.value)
  }
  replace(params)
}
function exportList() {
  if (caption.value) return download('leads', filter)
  drawer.value = 'export'
}
function apply(params) {
  if (drawer.value === 'export') download('leads', params)
  else replace(params)
}
function analysis(page) {
  uni.navigateTo({ url: '/sub-pages/analysis-sub/' + page + '/index' })
}
function call(item) {
  uni.makePhoneCall({ phoneNumber: item.tel })
}
function follow(item) {
  uni.navigateTo({
    url: '/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=' + item.customerId,
  })
}

const timeTabIndex = ref(1)
const timeTabList = [{ name: '今日' }, { name: '本月' }, { name: '历史' }]
const monthStartDate = computed(() => (options.value.today ? options.value.today.slice(0, 8) + '01' : ''))
const monthEndDate = computed(() => {
  if (!options.value.today) return ''
  const [year, month] = options.value.today.split('-').map(Number)
  return options.value.today.slice(0, 8) + new Date(year, month, 0).getDate()
})
const startDate = ref('')
const endDate = ref('')
const stats = ref(null)
const statsError = ref('')
const conditions = computed(() => {
  if (timeTabIndex.value === 2) return { queryPeriod: 5, start: startDate.value, end: endDate.value }
  return { queryPeriod: timeTabIndex.value === 0 ? 2 : 0 }
})
const funnel = computed(() => {
  if (!stats.value) return []
  return cards.slice(0, 4).map(([key, label, field], i) => {
    const count = Number(stats.value[field])
    const base = i === 3 ? Number(stats.value.signedOrders) : Number(stats.value.newLeads)
    return {
      key,
      label,
      count,
      step: '①②③④'[i],
      text: ['text-blue-600', 'text-emerald-600', 'text-violet-600', 'text-rose-600'][i],
      fill: ['fill-blue', 'fill-emerald', 'fill-violet', 'fill-rose'][i],
      pct: i === 3 ? stats.value.signedOrders + '单' : rate(count, base),
      width: base ? (100 * count) / base + '%' : '0%',
    }
  })
})
function openStats(key) {
  const range =
    timeTabIndex.value === 2 ? startDate.value + ' 至 ' + endDate.value : timeTabList[timeTabIndex.value].name
  drill(key, conditions.value, range)
}
function handleSwitchTimeTab(index) {
  if (index === 2 && !startDate.value) {
    if (!options.value.today) return
    const range = dateRange(options.value.today, '历史')
    startDate.value = range.start
    endDate.value = range.end
  }
  timeTabIndex.value = index
  applyPeriod()
}
function handleStartDateChange(e) {
  startDate.value = e.detail.value
  applyPeriod()
}
function handleEndDateChange(e) {
  endDate.value = e.detail.value
  applyPeriod()
}
function applyPeriod() {
  const params = withDates(filter)
  delete params.metric
  replace({ ...params, ...conditions.value })
  refreshStats()
}
let version = 0
async function refreshStats() {
  if (caption.value) return
  const current = ++version
  stats.value = null
  statsError.value = ''
  try {
    const data = await internalApi('stats', conditions.value)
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
<style scoped lang="scss">
@import '../sales-section-sub/salesSection/sales-list.scss';
.admin-actions {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14rpx;
}
.admin-actions .action-btn {
  padding: 24rpx 4rpx;
}
.admin-actions .action-icon-wrapper {
  width: 82rpx;
  height: 82rpx;
}
.admin-actions .action-title {
  font-size: 26rpx;
}
.tag-chip.selected {
  background: #2563eb;
}
.tag-chip.selected .tag-label {
  color: white;
}
.list-hint {
  padding: 40rpx 12rpx;
  font-size: 26rpx;
  text-align: center;
  color: #64748b;
}
.due {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #d97706;
}
.item-footer,
.funnel-head,
.item-meta-row {
  flex-wrap: wrap;
}
.item-tracking,
.user-sales,
.meta-tag,
.user-name {
  overflow-wrap: anywhere;
}
.scope-note {
  margin-top: 18rpx;
  font-size: 22rpx;
  color: #64748b;
}
.funnel-label {
  font-size: 24rpx;
  white-space: nowrap;
}
.funnel-pct {
  font-size: 22rpx;
}
</style>
