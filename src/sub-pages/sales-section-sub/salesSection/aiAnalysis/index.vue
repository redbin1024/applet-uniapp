<template>
  <page-meta :page-style="followUpPanelVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="page-container">
    <PageNavigation :background="bgColor" :color="wzColor" title="AI 客资分析" :back="true" />

    <!-- 吸顶头部：专属私有模型训练 + 月份 + 意向 Tab + 搜索筛选 -->
    <view class="ai-header" :style="{ top: navTotalHeight + 'px' }">
      <view class="ai-month-row" :class="{ 'is-month-only': !canAccessSalesKnowledge }">
        <view
          v-if="canAccessSalesKnowledge"
          class="ai-knowledge-entry"
          @tap="handleOpenKnowledgeBase"
        >
          <text>专属私有模型训练</text>
          <text class="ai-knowledge-arrow">›</text>
        </view>
        <picker
          mode="date"
          fields="month"
          :value="selectedMonth"
          :end="currentMonth"
          @change="handleMonthChange"
        >
          <view class="filter-picker-btn ai-month-button">
            <text class="filter-label">月份</text>
            <text class="filter-value">{{ selectedMonth }}</text>
            <view class="icon-svg icon-chevron-down"></view>
          </view>
        </picker>
      </view>

      <view class="intent-tabs">
        <view
          v-for="(item, index) in tabList"
          :key="index"
          class="intent-tab"
          :class="[
            index === 0 ? 'intent-high' : index === 1 ? 'intent-medium' : index === 2 ? 'intent-low' : 'intent-all',
            { active: currentIndex === index },
          ]"
          @tap="onSelectIntent(index, item.name)"
        >
          <text class="intent-name">{{ item.name }}</text>
          <text
            v-if="myStats.highIntent != null"
            class="intent-count"
            :style="{ opacity: currentIndex === index ? 1 : 0.6 }"
          >
            ({{ getIntentCount(index) }})
          </text>
          <view v-if="currentIndex === index" class="active-line"></view>
        </view>
      </view>

      <!-- 非 SALES 筛选行 -->
      <view v-if="!isSalesRole" class="list-filters-col">
        <view class="search-export-row">
          <view class="search-wrap">
            <view class="icon-svg icon-search search-icon"></view>
            <input
              type="text"
              placeholder="请输入客户姓名"
              class="search-input"
              :value="keyword"
              @input="onKeywordInput"
            />
          </view>
          <picker
            mode="selector"
            :value="choiceIndex1 >= 0 ? choiceIndex1 : 0"
            :range="userPage"
            range-key="name"
            @change="onSelectFollower"
          >
            <view class="filter-picker-btn">
              <text class="filter-label">负责人:</text>
              <text class="filter-value">{{ nickname }}</text>
              <view class="icon-svg icon-chevron-down"></view>
            </view>
          </picker>
        </view>
      </view>

      <!-- SALES 筛选行 -->
      <view v-else class="list-filters-col">
        <view class="search-export-row">
          <view class="search-wrap">
            <view class="icon-svg icon-search search-icon"></view>
            <input
              type="text"
              placeholder="请输入客户姓名"
              class="search-input"
              :value="keyword"
              @input="onKeywordInput"
            />
          </view>
          <picker :value="remindIndex" :range="remindList" @change="onSelectRemind">
            <view class="filter-picker-btn">
              <text class="filter-label">提醒:</text>
              <text class="filter-value">{{ remindList[remindIndex] }}</text>
              <view class="icon-svg icon-chevron-down"></view>
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 客户卡片列表（独立卡片 + 底部居中展开折叠查看跟进记录与 AI 分析） -->
    <view class="ai-list-section">
      <AiCustomerCardList
        v-if="myPageList.length"
        :list="myPageList"
        :is-sales-role="isSalesRole"
        :expanded-ids="expandedIds"
        :follow-up-map="followUpMap"
        :follow-up-ai-enabled="followUpAiEnabled"
        @toggle-expand="handleToggleExpand"
        @load-more-logs="handleLoadMoreLogs"
        @retry-logs="handleRetryLogs"
        @analyze-record="handleAnalyzeRecord"
        @item-tap="handleItemTap"
        @phone-call="handlePhoneCall"
        @ai-analysis="onGoAiAnalysis"
        @edit-customer="handleEditCustomer"
        @trajectory="handleJumpTrajectory"
        @follow-up="onGoFollowUp"
      />
      <view v-if="!toLoad && myPageList.length === 0" class="ai-empty-card">
        <text class="ai-empty-title">暂无客资记录</text>
        <text class="ai-empty-sub">可切换上方月份、意向度或搜索关键词查看更多客资</text>
      </view>
    </view>

    <!-- 单条跟进记录 AI 分析面板 -->
    <AiAdvicePanel
      id="record-analysis"
      :show="followUpPanelVisible"
      :status="followUpReport.status"
      :follow-up-report="followUpReport"
      title="跟进 AI 分析"
      :refreshable="true"
      :immersive="true"
      :floating-exit="true"
      :context="analysisContext"
      @retry="refreshFollowUpAnalysis"
      @refresh="refreshFollowUpAnalysis"
      @close="closeFollowUpPanel"
    />

    <!-- 常驻 page-container 拦截返回手势关闭 AI 面板 -->
    <page-container
      :show="followUpPanelVisible"
      :duration="100"
      :overlay="false"
      position="bottom"
      :close-on-slide-down="false"
      custom-style="height: 0; min-height: 0; overflow: hidden; background: transparent; pointer-events: none;"
      @beforeleave="onFollowUpBackClose"
      @afterleave="onFollowUpAfterLeave"
    />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow, onUnload, onPageScroll, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import AiAdvicePanel from '../../../../ui/AiAdvicePanel.vue'
import { useNavigationMetrics } from '../../../../composables/useNavigationMetrics.js'
import { useFollowUpAiAdvice } from '../../../../composables/useFollowUpAiAdvice.js'
import { useSessionStore } from '../../../../stores/session.js'
import AiCustomerCardList from './components/AiCustomerCardList.vue'
import { useSalesCustomerList } from '../useSalesCustomerList.js'
import { fetchFollowedLogs } from '../../api.js'

const LOG_PAGE_SIZE = 10

const session = useSessionStore()
const canAccessSalesKnowledge = computed(() => session.canAccessSalesKnowledge)

const selectedMonth = ref('')
const currentMonth = ref('')
const { totalHeight: navTotalHeight } = useNavigationMetrics()

const expandedIds = ref({})
const followUpMap = ref({})
const activeAiCustomerId = ref('')
const logRequestTokens = new Map()
let needRefreshOnShow = false

const {
  followUpAiEnabled,
  followUpPanelVisible,
  followUpReport,
  analysisContext,
  updateFollowUpAiPermission,
  abortFollowUpAnalysis,
  openFollowUpAnalysis,
  generateFollowUpAnalysis,
  refreshFollowUpAnalysis,
  closeFollowUpPanel,
  onFollowUpBackClose,
  onFollowUpAfterLeave,
} = useFollowUpAiAdvice(() => activeAiCustomerId.value)

const {
  isSalesRole,
  keyword,
  currentIndex,
  pageNum,
  types,
  toLoad,
  myPageList,
  choiceIndex1,
  nickname,
  userPage,
  newMonth,
  timeTabIndex,
  startDate,
  endDate,
  tabList,
  myStats,
  remindList,
  remindIndex,
  bgColor,
  wzColor,
  initRoleFlags,
  loadUserOptions,
  loadList,
  loadMyStats,
  cleanupRequests,
  handlePageScroll,
  handleReachBottom,
  handleSelectIntent,
  handleSelectFollower,
  handleSelectRemind,
  handleKeywordInput,
  handlePhoneCall,
  handleItemTap,
  handleJumpTrajectory,
  handleGoFollowUp,
  handleGoAiAnalysis,
} = useSalesCustomerList()

/**
 * 将长整型客户 ID 转为字符串键。
 *
 * @param {string | number} id 客户 ID
 * @returns {string} 字符串键
 */
function idKeyOf(id) {
  if (id === undefined || id === null) return ''
  return String(id)
}

/**
 * 更新指定客户的跟进记录状态条目。
 *
 * @param {string} id 客户 ID 字符串
 * @param {Record<string, any>} patch 增量状态
 * @returns {void}
 */
function setFollowUpState(id, patch) {
  const prev = followUpMap.value[id] || {
    loading: false,
    loadingMore: false,
    loaded: false,
    error: '',
    rows: [],
    total: 0,
    pageNum: 0,
  }
  followUpMap.value = {
    ...followUpMap.value,
    [id]: { ...prev, ...patch },
  }
}

/**
 * 收起全部展开项并清空已缓存的跟进记录（切换筛选条件时调用）。
 *
 * @returns {void}
 */
function resetExpandedState() {
  expandedIds.value = {}
  followUpMap.value = {}
  logRequestTokens.clear()
}

/**
 * 分页拉取指定客户的跟进记录（支持竞态丢弃）。
 *
 * @param {string | number} rawId 客户 ID
 * @param {number} targetPage 目标页码
 * @returns {Promise<void>}
 */
async function loadCustomerFollowUps(rawId, targetPage = 1) {
  const id = idKeyOf(rawId)
  if (!id) return
  const current = followUpMap.value[id]
  if (targetPage === 1 && current?.loading) return
  if (targetPage > 1 && (current?.loading || current?.loadingMore)) return

  const token = {}
  logRequestTokens.set(id, token)
  setFollowUpState(id, {
    loading: targetPage === 1,
    loadingMore: targetPage > 1,
    error: '',
  })

  try {
    const { rows, total } = await fetchFollowedLogs({
      customerId: id,
      pageNum: targetPage,
      pageSize: LOG_PAGE_SIZE,
    })
    if (logRequestTokens.get(id) !== token) return
    const prevRows = targetPage === 1 ? [] : followUpMap.value[id]?.rows || []
    setFollowUpState(id, {
      loading: false,
      loadingMore: false,
      loaded: true,
      error: '',
      rows: prevRows.concat(rows),
      total,
      pageNum: targetPage,
    })
  } catch (err) {
    if (logRequestTokens.get(id) !== token) return
    const msg = err?.message || '跟进记录加载失败'
    setFollowUpState(id, {
      loading: false,
      loadingMore: false,
      error: targetPage === 1 ? msg : '',
    })
    if (targetPage > 1) {
      uni.showToast({ title: msg, icon: 'none' })
    }
  }
}

/**
 * 点击客户卡片展开或折叠跟进记录区域，首次展开时自动拉取跟进日志。
 *
 * @param {Record<string, any>} item 客户数据项
 * @returns {void}
 */
function handleToggleExpand(item) {
  const id = idKeyOf(item?.customerId)
  if (!id) return
  const next = { ...expandedIds.value }
  if (next[id]) {
    delete next[id]
    expandedIds.value = next
    return
  }
  next[id] = true
  expandedIds.value = next
  const state = followUpMap.value[id]
  if (!state || (!state.loaded && !state.loading)) {
    loadCustomerFollowUps(id, 1)
  }
}

/**
 * 重试加载指定客户的首页跟进记录。
 *
 * @param {string | number} rawId 客户 ID
 * @returns {void}
 */
function handleRetryLogs(rawId) {
  loadCustomerFollowUps(rawId, 1)
}

/**
 * 加载指定客户的下一页跟进记录。
 *
 * @param {string | number} rawId 客户 ID
 * @returns {void}
 */
function handleLoadMoreLogs(rawId) {
  const id = idKeyOf(rawId)
  const state = followUpMap.value[id]
  if (!state || state.loading || state.loadingMore || state.rows.length >= state.total) return
  loadCustomerFollowUps(id, (state.pageNum || 1) + 1)
}

/**
 * 触发单条跟进记录的 AI 专家分析面板。
 *
 * @param {{ customer: Record<string, any>, record: Record<string, any> }} payload 客户与跟进记录
 * @returns {void}
 */
function handleAnalyzeRecord({ customer, record }) {
  if (!record || !record.notes) return
  activeAiCustomerId.value = idKeyOf(customer?.customerId)
  const contextParts = [customer?.name, record.followUpDate || '历史跟进记录'].filter(Boolean)
  openFollowUpAnalysis({
    content: record.notes,
    issueSummary: record.issueSummary,
    context: contextParts.join(' · '),
  })
}

/**
 * 跳转写跟进并清理该客户已缓存的跟进记录以便返回后重新拉取。
 *
 * @param {Record<string, any>} item 客户对象
 * @returns {void}
 */
function onGoFollowUp(item) {
  const id = idKeyOf(item?.customerId)
  if (id && followUpMap.value[id]) {
    const next = { ...followUpMap.value }
    delete next[id]
    followUpMap.value = next
  }
  handleGoFollowUp(item)
}

/**
 * 跳转跟进 AI 点评页并在返回后清除对应缓存。
 *
 * @param {Record<string, any>} item 客户对象
 * @returns {void}
 */
function onGoAiAnalysis(item) {
  const id = idKeyOf(item?.customerId)
  if (id && followUpMap.value[id]) {
    const next = { ...followUpMap.value }
    delete next[id]
    followUpMap.value = next
  }
  handleGoAiAnalysis(item)
}

/**
 * 跳转修改客户信息页，返回时自动刷新列表。
 *
 * @param {string | number} rawId 客户 ID
 * @returns {void}
 */
function handleEditCustomer(rawId) {
  const id = idKeyOf(rawId)
  if (!id) return
  needRefreshOnShow = true
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/editCustom/index?id=${id}`,
  })
}

/**
 * 切换意向度筛选并收起旧展开项。
 *
 * @param {number} index Tab 索引
 * @param {string} level 意向度名称
 * @returns {void}
 */
function onSelectIntent(index, level) {
  resetExpandedState()
  handleSelectIntent(index, level)
}

/**
 * 切换负责人筛选并收起旧展开项。
 *
 * @param {any} e 选择事件
 * @returns {void}
 */
function onSelectFollower(e) {
  resetExpandedState()
  handleSelectFollower(e)
}

/**
 * 切换提醒状态筛选并收起旧展开项。
 *
 * @param {any} e 选择事件
 * @returns {void}
 */
function onSelectRemind(e) {
  resetExpandedState()
  handleSelectRemind(e)
}

/**
 * 输入客户姓名关键词并收起旧展开项。
 *
 * @param {any} e 输入事件
 * @returns {void}
 */
function onKeywordInput(e) {
  resetExpandedState()
  handleKeywordInput(e)
}

/**
 * 获取各意向度 Tab 对应的数量展示。
 *
 * @param {number} index Tab 索引
 * @returns {number} 数量
 */
function getIntentCount(index) {
  const h = Number(myStats.value.highIntent) || 0
  const m = Number(myStats.value.mediumIntent) || 0
  const l = Number(myStats.value.lowIntent) || 0
  if (index === 0) return h
  if (index === 1) return m
  if (index === 2) return l
  return h + m + l
}

/**
 * 跳转租户专属私有模型训练列表页。
 *
 * @returns {void}
 */
function handleOpenKnowledgeBase() {
  if (!canAccessSalesKnowledge.value) {
    uni.showToast({ title: '暂无权限', icon: 'none' })
    return
  }
  uni.navigateTo({ url: '/sub-pages/sales-section-sub/salesKnowledge/list/index' })
}

/**
 * 切换分析月份并重新拉取列表和统计。
 *
 * @param {{ detail: { value: string } }} e 月份选择器事件
 * @returns {void}
 */
function handleMonthChange(e) {
  const val = e.detail.value
  if (
    typeof val !== 'string' ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(val) ||
    val > currentMonth.value ||
    val === selectedMonth.value
  ) {
    return
  }
  const [y, m] = val.split('-').map(Number)
  const lastDay = new Date(y, m, 0).getDate()
  const isCurrent = val === currentMonth.value
  selectedMonth.value = val
  timeTabIndex.value = isCurrent ? 1 : 2
  newMonth.value = isCurrent ? -1 : 5
  startDate.value = `${val}-01`
  endDate.value = `${val}-${lastDay}`
  pageNum.value = 1
  myPageList.value = []
  myStats.value = {}
  types.value = ''
  resetExpandedState()
  loadList()
  loadMyStats()
}

onLoad(() => {
  updateFollowUpAiPermission()
  const now = new Date()
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  currentMonth.value = ym
  selectedMonth.value = ym
  toLoad.value = true

  initRoleFlags()
  loadUserOptions()
  loadList()
})

onShow(() => {
  session.restore()
  updateFollowUpAiPermission()
  loadMyStats()
  if (needRefreshOnShow) {
    needRefreshOnShow = false
    pageNum.value = 1
    loadList()
  }
  const expandedList = Object.keys(expandedIds.value)
  for (const id of expandedList) {
    if (!followUpMap.value[id]) {
      loadCustomerFollowUps(id, 1)
    }
  }
})

onUnload(() => {
  abortFollowUpAnalysis()
  logRequestTokens.clear()
  cleanupRequests()
})

onPageScroll(handlePageScroll)
onReachBottom(() => {
  if (followUpPanelVisible.value) return
  handleReachBottom()
})
</script>

<style lang="scss" scoped>
@import '../sales-list.scss';

.page-container {
  min-height: 100vh;
  background: linear-gradient(180deg, #eff4fc 0%, #f5f7fb 36%, #f1f5f9 100%);
}

.ai-header {
  position: sticky;
  z-index: 20;
  background: #ffffff;
  border-bottom: 1rpx solid #e8eef7;
  box-shadow: 0 8rpx 20rpx rgba(15, 23, 42, 0.04);
}

.ai-month-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14rpx 24rpx 10rpx;
}

.ai-month-row.is-month-only {
  justify-content: flex-end;
}

.ai-knowledge-entry {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  background: #eff6ff;
  border: 1rpx solid #bfdbfe;
  color: #1d4ed8;
  font-size: 24rpx;
  font-weight: 600;
}

.ai-knowledge-arrow {
  font-size: 28rpx;
  line-height: 1;
}

.ai-month-button {
  gap: 12rpx;
}

.ai-month-button .filter-value {
  font-size: 26rpx;
}

.ai-list-section {
  padding: 24rpx 24rpx calc(56rpx + env(safe-area-inset-bottom));
}

.ai-empty-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  padding: 110rpx 32rpx;
  border-radius: 28rpx;
  background: #ffffff;
  border: 1rpx solid #e8eef7;
  text-align: center;
}

.ai-empty-title {
  font-size: 29rpx;
  font-weight: 600;
  color: #475569;
}

.ai-empty-sub {
  font-size: 24rpx;
  color: #94a3b8;
}

.ai-header .list-filters-col .search-export-row > picker {
  flex-shrink: 0;
  max-width: 260rpx;
  overflow: hidden;
}

.ai-header .list-filters-col .search-export-row .filter-picker-btn {
  flex: none;
  max-width: 260rpx;
}
</style>
