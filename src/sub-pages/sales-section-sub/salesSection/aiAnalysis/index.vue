<template>
  <page-meta :page-style="followUpPanelVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="page-container">
    <PageNavigation :background="bgColor" :color="wzColor" title="AI 客资分析" :back="true" />

    <!-- 客资分析快捷菜单 -->
    <view class="ai-tile-section">
      <view class="ai-tile-grid">
        <view class="ai-tile-card tile-grad-blue" @tap="handleOpenAiExperience">
          <view class="ai-tile-icon">
            <view class="tile-svg tile-svg-bolt"></view>
          </view>
          <text class="ai-tile-title">AI 客资分析测试</text>
        </view>

        <view class="ai-tile-card tile-grad-teal" @tap="handleOpenSalesTraining">
          <view class="ai-tile-icon">
            <view class="tile-svg tile-svg-clipboard"></view>
          </view>
          <text class="ai-tile-title">客资分析成品</text>
        </view>
      </view>
    </view>

    <!-- 吸顶头部：月份 + 意向 Tab + 搜索筛选 -->
    <view class="ai-header" :style="{ top: navTotalHeight + 'px' }">
      <view class="ai-month-row">
        <text class="ai-section-label">客资跟进分析</text>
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
        :history-only="session.followUpHistoryOnly"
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
      @retry="generateFollowUpAnalysis"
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
import { ref } from 'vue'
import { onLoad, onShow, onUnload, onPageScroll, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import AiAdvicePanel from '../../../../ui/AiAdvicePanel.vue'
import { useNavigationMetrics } from '../../../../composables/useNavigationMetrics.js'
import { useFollowUpAiAdvice } from '../../../../composables/useFollowUpAiAdvice.js'
import { canReadStoredCard } from '../../../../utils/aiAdviceRequest.js'
import { useSessionStore } from '../../../../stores/session.js'
import AiCustomerCardList from './components/AiCustomerCardList.vue'
import { findCardRecord, includeCardAdvice } from './cardAdvice.js'
import { useSalesCustomerList } from '../useSalesCustomerList.js'
import { fetchFollowedLogs } from '../../api.js'

const LOG_PAGE_SIZE = 10

const session = useSessionStore()
let listSession = null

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
} = useFollowUpAiAdvice(() => activeAiCustomerId.value, { cardMode: true })

const {
  isSalesRole,
  keyword,
  currentIndex,
  pageNum,
  types,
  toLoad,
  myPageList,
  userId: followerId,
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
  if (followUpPanelVisible.value) closeFollowUpPanel()
  // 重新查询第一页时，避免沿用上一组客户的排名。
  if (canReadStoredCard(session)) myPageList.value = []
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
      ...(includeCardAdvice(session, currentIndex.value, myPageList.value, id) && { withCardAdvice: true }),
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
  const id = idKeyOf(customer?.customerId)
  if (!expandedIds.value[id] || !followUpMap.value[id]?.loaded) return
  let cardRecord = null
  if (record.id && includeCardAdvice(session, currentIndex.value, myPageList.value, id)) {
    cardRecord = findCardRecord(followUpMap.value[id]?.rows, id, record)
    if (!cardRecord) return
  }
  activeAiCustomerId.value = id
  const contextParts = [customer?.name, record.followUpDate || '历史跟进记录'].filter(Boolean)
  openFollowUpAnalysis({
    content: record.notes,
    issueSummary: record.issueSummary,
    context: contextParts.join(' · '),
    cardRecord,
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
    logRequestTokens.delete(id)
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
    logRequestTokens.delete(id)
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
 * 跳转销售实战训练页。
 *
 * @returns {void}
 */
function handleOpenSalesTraining() {
  uni.navigateTo({ url: '/sub-pages/sales-training-sub/index/index' })
}

/**
 * 跳转体验 AI 赋能页。
 *
 * @returns {void}
 */
function handleOpenAiExperience() {
  uni.navigateTo({ url: '/pages/newLogin/aiExperience/index' })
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
  const { tenantId, userId, token } = session
  if (listSession && (listSession.tenantId !== tenantId || listSession.userId !== userId || listSession.token !== token)) {
    resetExpandedState()
    myPageList.value = []
    myStats.value = {}
    followerId.value = ''
    userPage.value = []
    choiceIndex1.value = -1
    nickname.value = '负责人'
    initRoleFlags()
    loadUserOptions()
    needRefreshOnShow = true
  }
  listSession = { tenantId, userId, token }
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

.ai-tile-section {
  padding: 16rpx 24rpx 14rpx;
}

.ai-tile-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}

.ai-tile-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18rpx;
  padding: 30rpx 12rpx 26rpx;
  border-radius: 22rpx;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.ai-tile-card:active {
  transform: scale(0.96);
  box-shadow: 0 2rpx 8rpx rgba(15, 23, 42, 0.05);
}

.ai-tile-icon {
  background: rgba(255, 255, 255, 0.16);
  width: 96rpx;
  height: 96rpx;
  border-radius: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tile-grad-teal {
  background: linear-gradient(135deg, #0f766e 0%, #115e59 100%);
  box-shadow: 0 8rpx 18rpx rgba(15, 118, 110, 0.2);
}

.tile-grad-blue {
  background: linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%);
  box-shadow: 0 8rpx 18rpx rgba(29, 78, 216, 0.2);
}

.tile-svg {
  width: 54rpx;
  height: 54rpx;
  background-color: #ffffff;
  -webkit-mask-size: cover;
  mask-size: cover;
}

.tile-svg-clipboard {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='8' height='4' x='8' y='2' rx='1' ry='1'/%3E%3Cpath d='M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'/%3E%3Cpath d='M12 11h4'/%3E%3Cpath d='M12 16h4'/%3E%3Cpath d='M8 11h.01'/%3E%3Cpath d='M8 16h.01'/%3E%3C/svg%3E");
}

.tile-svg-bolt {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M13 2 3 14h9l-1 8 10-12h-9l1-8z'/%3E%3C/svg%3E");
}

.ai-tile-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.3;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.ai-month-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  padding: 14rpx 24rpx 8rpx;
}

.ai-section-label {
  font-size: 27rpx;
  font-weight: 700;
  color: #0f172a;
}

.ai-month-button {
  gap: 10rpx;
  padding: 8rpx 16rpx;
  flex-shrink: 0;
}

.ai-month-button .filter-value {
  font-size: 25rpx;
}

/* 意向筛选单行胶囊按钮 */
.ai-header .intent-tabs {
  gap: 10rpx;
  padding: 10rpx 24rpx 14rpx;
  border-bottom: none;
}

.ai-header .intent-tab {
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 2rpx;
  min-height: 76rpx;
  padding: 16rpx 4rpx;
  box-sizing: border-box;
  border-width: 2rpx;
  border-color: transparent;
  border-radius: 999rpx;
  background-color: #f4f6f9;
  color: #64748b;
}

.ai-header .intent-tab.intent-high {
  background-color: #eef3ff;
  color: #2563eb;
}

.ai-header .intent-tab.intent-medium {
  background-color: #fff4ec;
  color: #c25712;
}

.ai-header .intent-tab.intent-low {
  background-color: #edf9f3;
  color: #0f8a58;
}

.ai-header .intent-tab.intent-all {
  background-color: #f4f6f9;
  color: #64748b;
}

.ai-header .intent-tab.intent-high.active {
  background-color: #dbe6ff;
  border-color: #93b4ff;
  color: #1456f0;
}

.ai-header .intent-tab.intent-medium.active {
  background-color: #ffe4d1;
  border-color: #f7b281;
  color: #a84608;
}

.ai-header .intent-tab.intent-low.active {
  background-color: #d4f3e5;
  border-color: #7dd8b0;
  color: #08734c;
}

.ai-header .intent-tab.intent-all.active {
  background-color: #e8edf5;
  border-color: #cbd5e1;
  color: #334155;
}

.ai-header .intent-name {
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
}

.ai-header .intent-tab.active .intent-name {
  font-weight: 700;
}

.ai-header .intent-count {
  font-size: 23rpx;
  margin-top: 0;
  line-height: 1.3;
  white-space: nowrap;
}

.ai-header .intent-tab .active-line {
  display: none;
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
