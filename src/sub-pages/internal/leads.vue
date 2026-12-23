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
              <text class="banner-title">自营客资管理</text>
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
                    <text class="funnel-label">{{ cell.label }}</text>
                    <view class="icon-svg icon-chevron-right funnel-arrow"></view>
                  </view>
                  <text class="funnel-value" :class="cell.text">{{ cell.count }}</text>
                  <text class="funnel-pct">{{ cell.pct }}</text>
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
              <view class="scope-note">有效客资按本期新增统计，成交客户按本期签约去重，含老客。</view>
            </template>
          </view>
        </view>

        <view v-if="session.canEditInternalLeads" class="quick-actions actions-count-2">
          <view class="action-btn" @tap="openInternal('lead')">
            <view class="action-icon-wrapper grad-blue-indigo">
              <view class="icon-svg icon-user-plus text-white"></view>
            </view>
            <text class="action-title">客资录入</text>
          </view>
          <view class="action-btn" @tap="openInternal('orders')">
            <view class="action-icon-wrapper grad-emerald-teal">
              <view class="icon-svg icon-clipboard text-white"></view>
            </view>
            <text class="action-title">订单管理</text>
          </view>
        </view>

        <view class="tags-section">
          <view class="tags-card">
            <text class="tags-title">{{ categories.field === 'salesId' ? '销售人员' : '客资分类' }}</text>
            <view class="tags-list">
              <view
                v-for="tab in categories.tabs"
                :key="tab.id"
                class="tag-chip"
                :class="{ selected: activeCategory === tab.id }"
                @tap="selectCategory(tab.id)"
              >
                <text class="tag-label">{{ tab.name }}</text>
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
                      <text class="user-name">{{ item.name || item.centerName }}</text>
                      <view v-if="item.tel" class="phone-wrap" @tap.stop="callLead(item)">
                        <view class="icon-svg icon-phone"></view>
                        <text class="user-phone">
                          {{ isSalesRole ? maskPhone(item.tel) : item.tel }}
                        </text>
                      </view>
                    </view>

                    <view v-if="item.name && item.centerName && item.centerName !== item.name" class="user-sales">
                      {{ item.centerName }}
                    </view>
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

                <view v-if="item.intent || Number(item.contracted)" class="intent-badge-group">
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

              <view v-if="session.canViewTrajectory || !item.orders" class="item-tracking">
                <view v-if="session.canViewTrajectory">最近操作：{{ item.lastOperationTime || '暂无记录' }}</view>
                <template v-if="!item.orders">
                  <view>最近跟进：{{ item.lastFollow || '暂无' }}</view>
                  <view v-if="item.due" class="due">提醒：{{ item.due }} {{ item.description }}</view>
                </template>
              </view>
              <view v-if="item.orders" class="item-footer">
                <text class="sales-name">签约 {{ item.orders }} 单</text>
                <text class="text-amber-600">{{ money(item.amount) }} ›</text>
              </view>
              <template v-else>
                <view class="item-meta-row">
                  <view class="meta-tag">
                    <text class="meta-label">渠道：</text>
                    {{ item.source }}
                  </view>
                  <view v-if="item.sourcePerson" class="meta-tag">
                    <text class="meta-label">内部来源：</text>
                    <text class="source-person">{{ item.sourcePerson }}</text>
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
                      {{ session.isInternalAdmin ? '跟进历史' : '写跟进' }}
                    </view>
                  </view>
                </view>
                <view v-if="session.canEditInternalLeads" class="item-actions">
                  <view v-if="item.tel" class="action-item" @tap.stop="callLead(item)">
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
                  <view
                    class="action-item"
                    @tap.stop="openInternal('lead', { id: item.customerId, action: 'edit' })"
                  >
                    <view class="icon-svg action-icon edit-icon text-blue-600"></view>
                    <text class="action-text">修改客资</text>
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
import { internalApi, cards, drill, money, rate, download, callLead } from '../../api/internal.js'
import { useList } from './list.js'
import { dateRange, leadCategories, withDates, withLeadCategory } from './filters.js'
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
const categories = computed(() => leadCategories(session, options.value.sales))
const activeCategory = computed(() => String(filter[categories.value.field] ?? ''))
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

function selectCategory(value) {
  replace(withLeadCategory(filter, categories.value.field, value, conditions.value))
}
function exportList() {
  if (caption.value) return download('leads', filter)
  drawer.value = 'export'
}
function apply(params) {
  if (drawer.value === 'export') download('leads', params)
  else replace(params)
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
  return cards.filter(([key]) => ['new', 'valid', 'deal'].includes(key)).map(([key, label, field], i) => {
    const count = Number(stats.value[field])
    const base = key === 'deal' ? Number(stats.value.signedOrders) : Number(stats.value.newLeads)
    return {
      key,
      label,
      count,
      text: ['text-blue-600', 'text-emerald-600', 'text-rose-600'][i],
      fill: ['fill-blue', 'fill-emerald', 'fill-rose'][i],
      pct: key === 'deal' ? stats.value.signedOrders + '单' : rate(count, base),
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
.funnel-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14rpx;
}
.funnel-cell {
  padding: 20rpx 16rpx;
}
.funnel-value {
  font-size: 46rpx;
  overflow-wrap: anywhere;
}
.edit-icon {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/%3E%3Cpath d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'/%3E%3C/svg%3E");
}
.tag-chip {
  max-width: 100%;
  box-sizing: border-box;
  overflow-wrap: anywhere;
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
.item-user-info {
  align-items: flex-start;
  gap: 16rpx;
}
.avatar-bg {
  width: 64rpx;
  height: 64rpx;
}
.user-name-phone {
  flex-direction: column;
  align-items: flex-start;
  gap: 8rpx;
}
.user-name {
  font-size: 30rpx;
  line-height: 1.45;
}
.intent-badge,
.contract-badge {
  padding: 6rpx 14rpx;
  white-space: nowrap;
}
/* 自营客资的头像只属于头部，下面的记录、渠道和操作共用整行宽度。 */
.item-tracking {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin: 0 0 16rpx;
  padding: 16rpx 20rpx;
  background: #f1f5fb;
  font-size: 24rpx;
  color: #475569;
}
.due {
  color: #b45309;
}
.item-meta-row {
  margin-left: 0;
  padding: 0 0 20rpx;
  gap: 10rpx 20rpx;
}
.meta-tag {
  max-width: 100%;
}
.meta-label {
  flex-shrink: 0;
}
.item-footer {
  padding-left: 0;
}
.source-person {
  max-width: 200rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
}
</style>
