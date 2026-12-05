<template>
  <view class="page-container">
    <PageNavigation :background="bgColor" :color="wzColor" title="AI 客资分析" :back="true" />

    <!-- 吸顶头部：月份 + 意向 Tab + 搜索筛选 -->
    <view class="ai-header" :style="{ top: navTotalHeight + 'px' }">
      <view class="ai-month-row">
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
          @tap="handleSelectIntent(index, item.name)"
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
              @input="handleKeywordInput"
            />
          </view>
          <picker
            mode="selector"
            :value="choiceIndex1 >= 0 ? choiceIndex1 : 0"
            :range="userPage"
            range-key="name"
            @change="handleSelectFollower"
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
              @input="handleKeywordInput"
            />
          </view>
          <picker :value="remindIndex" :range="remindList" @change="handleSelectRemind">
            <view class="filter-picker-btn">
              <text class="filter-label">提醒:</text>
              <text class="filter-value">{{ remindList[remindIndex] }}</text>
              <view class="icon-svg icon-chevron-down"></view>
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 客户列表 -->
    <view class="list-section ai-list-section">
      <view class="list-card">
        <SalesCustomerCardList
          :list="myPageList"
          :is-sales-role="isSalesRole"
          @item-tap="handleItemTap"
          @phone-call="handlePhoneCall"
          @ai-analysis="handleGoAiAnalysis"
          @trajectory="handleJumpTrajectory"
          @send-back="handleSendBack"
          @follow-up="handleGoFollowUp"
          @remind="(item) => handleQuickItemAction(1, item.reminderId, item.customerId)"
          @view-detail="(id) => handleQuickItemAction(2, id)"
        />
        <view v-if="!toLoad && myPageList.length === 0" class="ai-empty">暂无客资</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow, onUnload, onPageScroll, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import SalesCustomerCardList from '../components/SalesCustomerCardList.vue'
import { useSalesCustomerList } from '../useSalesCustomerList.js'

const selectedMonth = ref('')
const currentMonth = ref('')
const navTotalHeight = ref(64)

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
  handleSendBack,
  handleQuickItemAction,
  handleGoFollowUp,
  handleGoAiAnalysis,
} = useSalesCustomerList()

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
  loadList()
  loadMyStats()
}

onLoad(() => {
  try {
    const info = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    navTotalHeight.value = (info.statusBarHeight || 0) + 44
  } catch (e) {
    navTotalHeight.value = 64
  }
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
  loadMyStats()
})

onUnload(() => {
  cleanupRequests()
})

onPageScroll(handlePageScroll)
onReachBottom(handleReachBottom)
</script>

<style lang="scss" scoped>
@import '../sales-list.scss';

.ai-header {
  position: sticky;
  z-index: 20;
  background: #ffffff;
  box-shadow: 0 6rpx 16rpx rgba(15, 23, 42, 0.04);
}

.ai-month-row {
  display: flex;
  justify-content: flex-end;
  padding: 12rpx 24rpx;
}

.ai-month-button {
  gap: 12rpx;
}

.ai-month-button .filter-value {
  font-size: 26rpx;
}

.ai-list-section {
  padding-bottom: 40rpx;
}

.ai-empty {
  padding: 120rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #9ca3af;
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
