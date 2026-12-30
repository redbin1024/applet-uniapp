<template>
  <page-meta :page-style="drawer || analysis ? 'overflow: hidden;' : 'overflow: auto;'" />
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
                    v-for="label in periodTabs"
                    :key="label"
                    class="filter-tab"
                    :class="{ active: activePeriod === label }"
                    @tap="selectPeriod(label)"
                  >
                    <text>{{ label }}</text>
                    <view class="filter-tab-line"></view>
                  </view>
                </view>
              </view>
            </view>

            <!-- 各个时间选项保留同样的日期行高度。 -->
            <view v-if="activePeriod === '本月'" class="custom-date-row">
              <view class="date-picker-box">{{ monthStartDate }}</view>
              <text class="date-sep">至</text>
              <view class="date-picker-box">{{ monthEndDate }}</view>
            </view>

            <view v-else-if="activePeriod === '历史'" class="custom-date-row history-range" @tap="drawer = 'filter'">
              <text>{{ historyRange }}</text>
              <text class="range-link">{{ period.start ? '修改' : '选择时间段' }} ›</text>
            </view>

            <view v-else-if="activePeriod === '自定义'" class="custom-date-row">
              <picker
                mode="date"
                :end="period.end || options.today"
                :value="period.start"
                @change="selectPeriod('自定义', $event.detail.value, period.end)"
              >
                <view class="date-picker-box">{{ period.start }}</view>
              </picker>
              <text class="date-sep">至</text>
              <picker
                mode="date"
                :start="period.start"
                :end="options.today"
                :value="period.end"
                @change="selectPeriod('自定义', period.start, $event.detail.value)"
              >
                <view class="date-picker-box">{{ period.end }}</view>
              </picker>
            </view>

            <view v-else class="custom-date-row">
              <text class="date-picker-box">录入时间</text>
              <text class="date-picker-box">{{ period.queryPeriod === 2 ? options.today : '全部日期' }}</text>
            </view>

            <view v-if="!stats" class="list-hint" @tap="refreshStats">{{ statsError || '加载中…' }}</view>
            <view v-else class="stats-body" :class="{ updating: statsPending }">
              <view v-if="statsError" class="stats-retry" @tap="refreshStats">{{ statsError }}</view>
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
            </view>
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
              :key="item.name"
              class="intent-tab"
              :class="[intentClass(item.name), { active: currentIndex === index }]"
              :aria-selected="currentIndex === index"
              @tap="set('intent', item.value)"
            >
              <text class="intent-name">{{ item.name }}</text>
              <text class="intent-count">({{ error ? '–' : counts[index] ?? '–' }})</text>
            </view>
          </view>

          <view class="list-filters-col">
            <view v-if="!caption" class="direction-filter">
              <text class="direction-label">客户方向</text>
              <view
                v-for="direction in directionTabs"
                :key="direction"
                class="direction-tab"
                :class="{ selected: (filter.direction || '全部') === direction }"
                @tap="set('direction', direction === '全部' ? '' : direction)"
              >{{ direction }}</view>
            </view>
            <view v-if="!isSalesTenant" class="search-wrap">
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
            <view class="search-export-row">
              <template v-if="!caption && isSalesTenant">
                <view
                  v-for="label in periodTabs"
                  :key="label"
                  class="direction-tab period-tab"
                  :class="{ selected: activePeriod === label }"
                  :aria-selected="activePeriod === label"
                  @tap="selectPeriod(label)"
                >{{ label }}</view>
                <view class="more-filters" @tap="drawer = 'filter'">
                  筛选<view class="icon-svg icon-chevron-down"></view>
                </view>
              </template>
              <view v-else-if="!caption" class="filter-picker-btn" @tap="drawer = 'filter'">
                <text class="filter-label">筛选</text>
                <text class="filter-value">{{ filterLabel }}</text>
                <view class="icon-svg icon-chevron-down"></view>
              </view>
              <text v-else class="caption">{{ caption }} · {{ total }} 人</text>
              <view v-if="filter.metric !== 'deal'" class="export-btn" @tap="exportList">
                <view class="icon-svg icon-download"></view>
                <text>导出客资</text>
              </view>
            </view>
            <view v-if="!caption && activePeriod === '历史'" class="history-range" @tap="drawer = 'filter'">
              <text>{{ historyRange }}</text>
              <text class="range-link">{{ period.start ? '修改' : '选择时间段' }} ›</text>
            </view>
            <view v-if="!caption && isSalesTenant && statusLabel" class="status-label" @tap="drawer = 'filter'">
              {{ statusLabel }}
            </view>
          </view>
        </view>

        <view class="customer-list" :class="{ updating: replacing }">
          <view
            v-for="(item, index) in rows"
            :key="item.customerId || index"
            class="lead-card"
          >
            <view class="lead-main" @tap="detail(item)">
              <view class="lead-head">
                <view class="lead-avatar">{{ cardLabels[index].avatar }}</view>
                <view class="lead-info">
                  <view class="lead-identity">
                    <text class="lead-name">{{ cardLabels[index].title }}</text>
                    <view v-if="item.tel" class="lead-phone" @tap.stop="callLead(item)">
                      <view class="icon-svg icon-phone"></view>
                      <text>{{ isSalesRole ? maskPhone(item.tel) : item.tel }}</text>
                    </view>
                  </view>
                  <view v-if="!item.orders" class="lead-meta">
                    <text v-if="isSalesRole" :class="item.lastFollow ? 'followed' : 'pending'">
                      {{ item.lastFollow ? '已跟进' : '未跟进' }}
                    </text>
                    <text v-else>负责人：{{ item.salesName || '未分配' }}</text>
                    <text v-if="item.entered" class="meta-time">{{ item.entered.slice(0, 16) }}</text>
                  </view>
                  <view v-if="cardLabels[index].subtitle" class="lead-center">
                    {{ cardLabels[index].subtitle }}
                  </view>
                </view>
                <view v-if="item.intent || Number(item.contracted)" class="lead-badges">
                  <text v-if="item.intent" class="intent-tag" :class="intentClass(item.intent)">{{ item.intent }}</text>
                  <text v-if="Number(item.contracted)" class="signed-tag">已成交</text>
                </view>
              </view>
              <template v-if="item.orders">
                <view v-if="session.canViewTrajectory" class="lead-meta">最近操作：{{ item.lastOperationTime || '暂无记录' }}</view>
                <view class="lead-toolbar">
                  <text>签约 {{ item.orders }} 单</text>
                  <text class="text-amber-600">{{ money(item.amount) }} ›</text>
                </view>
              </template>
              <template v-else>
                <view v-if="item.due" class="lead-due">提醒：{{ item.due }} {{ item.description }}</view>
                <view class="lead-toolbar">
                  <view class="detail-link" @tap.stop="detail(item)">客户详情 ›</view>
                  <view
                    v-if="session.canEditInternalLeads"
                    class="reminder-link"
                    @tap.stop="openInternal('lead', { id: item.customerId, action: 'remind' })"
                  >
                    <view class="icon-svg icon-bell"></view>
                    {{ item.due ? '修改提醒' : '提醒' }}
                  </view>
                  <view class="lead-actions">
                    <view class="lead-btn ai" @tap.stop="analyzeLead(item)">
                      <view class="icon-svg icon-sparkles"></view>AI 分析
                    </view>
                    <view v-if="session.isInternalAdmin || !session.followUpHistoryOnly" class="lead-btn" @tap.stop="follow(item)">
                      {{ session.isInternalAdmin ? '跟进历史' : '写跟进' }}
                    </view>
                    <view
                      v-if="session.canEditInternalLeads"
                      class="lead-btn"
                      @tap.stop="openInternal('lead', { id: item.customerId, action: 'edit' })"
                    >修改</view>
                  </view>
                </view>
              </template>
            </view>
            <LeadAnalysisNotes
              v-if="isSalesTenant && !item.orders && item.customerId"
              :basic-notes="item.basicNotes"
              :notes="item.notes"
            />
            <LeadFollowUps
              v-else-if="!item.orders && item.customerId"
              :customer-id="item.customerId"
              :last-follow="item.lastFollow"
              :revision="revision"
            >
              <view class="lead-facts">
                <text>渠道：{{ item.source || '未填写' }}</text>
                <text v-if="item.directions?.length">
                  方向：{{ Array.isArray(item.directions) ? item.directions.join('、') : item.directions }}
                </text>
                <text v-if="item.sourcePerson">内部来源：{{ item.sourcePerson }}</text>
                <text>{{ Number(item.valid) ? '有效客资' : '无效客资' }}</text>
                <view v-if="session.canViewTrajectory">最近操作：{{ item.lastOperationTime || '暂无记录' }}</view>
                <view>最近跟进：{{ item.lastFollow || '暂无' }}</view>
              </view>
            </LeadFollowUps>
          </view>
        </view>
        <view class="list-hint" @tap="!busy && load(total == null || !!rows.length)">{{ listHint }}</view>
      </view>
    </view>
    <LeadNoteReport
      v-if="isSalesTenant"
      :analysis="analysis"
      @retry="retryAnalysis"
      @close="closeAnalysis"
    />
    <FilterBar
      v-if="drawer"
      :exporting="drawer === 'export'"
      :filter="filter"
      :options="options"
      :personal="isSalesRole"
      :history-mode="isSalesTenant"
      @apply="apply"
      @close="drawer = ''"
    />
  </view>
</template>

<script setup>
import { directions, intentLevels } from './leadForm.js'
import { computed, ref } from 'vue'
import { onHide, onLoad, onUnload } from '@dcloudio/uni-app'
import PageNavigation from '../../ui/PageNavigation.vue'
import { formatWan, maskPhone } from '../../utils/formatters.js'
import { internalApi, cards, drill, money, rate, download, callLead, feedback, getLeadRevision } from '../../api/internal.js'
import { useList } from './list.js'
import { directionTotal, matchesDirection } from './listPages.js'
import {
  dateRange, historyPeriods, isSalesFilterTenant, leadCardIdentity, leadCategories, leadPeriod, leadPeriodLabel, leadPeriods,
  withLeadCategory, withLeadPeriod,
} from './filters.js'
import FilterBar from './FilterBar.vue'
import LeadFollowUps from './LeadFollowUps.vue'
import LeadAnalysisNotes from './LeadAnalysisNotes.vue'
import LeadNoteReport from './LeadNoteReport.vue'
import { useLeadAnalysis } from './useLeadAnalysis.js'

function intentClass(value) {
  return { 高意向: 'high', 中意向: 'medium', 低意向: 'low' }[value] || 'all'
}

const {
  session,
  rows,
  total,
  busy,
  replacing,
  error,
  caption,
  filter,
  options,
  load,
  set,
  replace,
  search,
  openInternal,
} = useList('leads', { onRefresh: refreshStats, onLoaded: updateCounts })
const { token, tenantId } = session
const { analysis, analyzeLead, retryAnalysis, closeAnalysis } = useLeadAnalysis(session)
onHide(closeAnalysis)
onUnload(closeAnalysis)
const cardLabels = computed(() => rows.value.map(item => leadCardIdentity(session.tenantId, item)))
const isSalesTenant = computed(() => isSalesFilterTenant(session.tenantId))
const periodTabs = computed(() => isSalesTenant.value ? historyPeriods : leadPeriods)
const directionTabs = ['全部', ...directions]
const listHint = computed(() => {
  if (error.value) return error.value + ' · 重试'
  if (busy.value) return '加载中…'
  if (total.value == null) return rows.value.length ? '加载更多' : '暂未匹配，点击继续查找'
  if (!total.value) return '暂无客资'
  return rows.value.length >= total.value ? '没有更多数据了' : '加载更多'
})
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
const revision = ref(getLeadRevision())
const statusLabel = computed(() => [
  filter.valid == null ? '' : filter.valid ? '有效' : '无效',
  filter.contracted == null ? '' : filter.contracted ? '已签约' : '未签约',
].filter(Boolean).join(' · '))
const filterLabel = computed(
  () =>
    [
      filter.direction,
      options.value.sales.find((s) => s.id == filter.salesId)?.name,
      statusLabel.value,
      filter.start && filter.start + ' 至 ' + filter.end,
      Number(filter.queryPeriod) === 2 && '本日录入',
      Number(filter.queryPeriod) === 0 && '本月录入',
    ]
      .filter(Boolean)
      .join(' · ') || '全部',
)

let countScope
async function updateCounts({ params, preserve, current }) {
  revision.value = getLeadRevision()
  if (caption.value) return
  const { intent, ...base } = params
  const scope = JSON.stringify(base, Object.keys(base).sort())
  if (total.value == null) {
    counts.value = []
    return
  }
  if (!intent && total.value === rows.value.length) {
    countScope = scope
    counts.value = tabList.map((tab) =>
      tab.value ? rows.value.filter((row) => row.intent === tab.value).length : total.value,
    )
    return
  }
  // 只切换意向时复用相同范围的计数，其余情况等各项都就绪后一起更新。
  if (!preserve && scope === countScope && counts.value[currentIndex.value] === total.value &&
      counts.value.filter(Number.isFinite).length === tabList.length) return
  const next = await Promise.all(tabList.map(async item => {
    if (item.value === intent) return total.value
    try {
      const data = await internalApi('leads', item.value ? { ...base, intent: item.value } : base)
      return directionTotal(data, base.direction)
    } catch {
      return null
    }
  }))
  if (current()) {
    countScope = scope
    counts.value = next
  }
}

function selectCategory(value) {
  replace(withLeadCategory(filter, categories.value.field, value, period.value))
}
function exportList() {
  if (caption.value) return download('leads', filter)
  drawer.value = 'export'
}
async function apply(params) {
  if (drawer.value === 'export') {
    // 旧服务可能忽略方向参数，避免把未筛选的客资作为筛选结果导出。
    if (params.direction) {
      try {
        const data = await internalApi('leads', { ...params, pageNum: 1 })
        if (data.rows.some(row => !matchesDirection(row, params.direction))) {
          return feedback('当前服务暂不支持按客户方向导出')
        }
      } catch (error) {
        return feedback(error)
      }
    }
    return download('leads', params)
  }
  if (!params.metric) syncPeriod(leadPeriod(leadPeriodLabel(params), params.start, params.end))
  replace(params)
}
function follow(item) {
  uni.navigateTo({
    url: '/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=' + item.customerId,
  })
}

// 待办按提醒时间筛选，单独保留上次选择的录入时间，切回全部时恢复。
const period = ref(leadPeriod('本月'))
const activePeriod = computed(() => leadPeriodLabel(period.value, isSalesTenant.value))
const historyRange = computed(() => period.value.start ? period.value.start + ' 至 ' + period.value.end : '全部日期')
let customRange
onLoad(() => {
  if (caption.value || filter.metric) return
  if (Number(filter.queryPeriod) === 5 && (!filter.start || !filter.end || filter.start > filter.end)) {
    Object.assign(filter, period.value)
    delete filter.start
    delete filter.end
  }
  period.value = leadPeriod(leadPeriodLabel(filter), filter.start, filter.end)
})
const monthStartDate = computed(() => (options.value.today ? options.value.today.slice(0, 8) + '01' : ''))
const monthEndDate = computed(() => {
  if (!options.value.today) return ''
  const [year, month] = options.value.today.split('-').map(Number)
  return options.value.today.slice(0, 8) + new Date(year, month, 0).getDate()
})
const stats = ref(null)
const statsError = ref('')
const statsPending = ref(false)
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
  const range = period.value.start ? historyRange.value : activePeriod.value
  drill(key, period.value, range)
}
function syncPeriod(next) {
  const { queryPeriod, start, end } = period.value
  if (next.queryPeriod === queryPeriod && next.start === start && next.end === end) return
  if (activePeriod.value === '自定义') customRange = { start, end }
  period.value = next
  refreshStats()
}
function selectPeriod(label, start, end) {
  if (label === activePeriod.value && !filter.metric && !start && !end) {
    if (label === '历史') drawer.value = 'filter'
    return
  }
  if (label === '自定义' && !start && !end) {
    if (!options.value.today) return feedback('日期加载中，请稍后再试')
    const range = customRange || dateRange(options.value.today, '历史')
    start = range.start
    end = range.end
  }
  try {
    const next = leadPeriod(label, start, end)
    syncPeriod(next)
    replace(withLeadPeriod(filter, next))
  } catch (e) {
    feedback(e)
  }
}
let version = 0
onUnload(() => { version++ })
async function refreshStats() {
  if (caption.value) return
  const current = ++version
  statsPending.value = true
  statsError.value = ''
  try {
    const data = await internalApi('stats', period.value)
    if (current === version) stats.value = data
  } catch (e) {
    if (current === version) statsError.value = e.message + ' · 重试'
  } finally {
    if (current === version) statsPending.value = false
  }
}
function detail(row) {
  if (!row.orders) {
    const { customerId, name, centerName, tel, intent, lastOperationTime } = row
    return uni.navigateTo({
      url: '/sub-pages/internal/lead?id=' + encodeURIComponent(customerId),
      success({ eventChannel }) {
        if (session.token !== token || session.tenantId !== tenantId) return
        eventChannel?.emit('leadPreview', {
          customerId, name, centerName, intent, lastOperationTime,
          tel: isSalesRole.value ? maskPhone(tel) : tel,
        })
      },
    })
  }
  const { keyword, metric, ...period } = filter
  openInternal('orders', {
    ...period,
    customerId: row.customerId,
    canceled: 0,
    caption: caption.value + ' · ' + row.centerName,
  })
}
</script>
<style scoped lang="scss" src="./leads.scss"></style>
