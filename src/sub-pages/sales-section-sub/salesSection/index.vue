<template>
  <page-meta :page-style="exportPanelVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="page-container">
    <PageNavigation :background="bgColor" :color="wzColor" title="客资管理" :back="true" />

    <view class="main-content">
      <!-- ① 提醒条 -->
      <view v-if="myReminders.length > 0" class="remind" @tap="openInformPage">
        <view class="remind-left">
          <image
            src="http://cdn.xiaodingdang1.com/2025/01/13/8f9275de8ce54d6e9d20634df7625165.png"
            class="remind-icon"
          />
          <text class="remind-text">{{ myReminders[0].note }}</text>
        </view>
        <view class="remind-right">
          <text class="remind-time">{{ myReminders[0].reminderDate }}</text>
          <view class="icon-svg icon-chevron-right remind-arrow"></view>
        </view>
      </view>

      <!-- ② Banner -->
      <view class="banner-section">
        <view class="banner-card">
          <view class="decor-1"></view>
          <view class="decor-2"></view>
          <view class="banner-content">
            <text class="banner-subtitle">助力商家</text>
            <text class="banner-title">高效会员招募</text>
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
                  @tap="handleSwitchTimeTab(index, item.month)"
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
            <picker mode="date" :value="startDate" @change="handleStartDateChange">
              <view class="date-picker-box">{{ startDate || '开始日期' }}</view>
            </picker>
            <text class="date-sep">至</text>
            <picker mode="date" :value="endDate" @change="handleEndDateChange">
              <view class="date-picker-box">{{ endDate || '结束日期' }}</view>
            </picker>
          </view>

          <!-- 2×2 转化漏斗 -->
          <view class="funnel-grid">
            <view class="funnel-cell" @tap="openMkList">
              <view class="funnel-head">
                <text class="funnel-step">①</text>
                <text class="funnel-label">总客</text>
                <text class="funnel-pct">{{ funnelPct.total }}%</text>
                <view class="icon-svg icon-chevron-right funnel-arrow"></view>
              </view>
              <text class="funnel-value text-blue-600">{{ leadStats.totalLeads || 0 }}</text>
              <view class="funnel-bar">
                <view class="funnel-fill fill-blue" :style="{ width: funnelPct.total + '%' }"></view>
              </view>
            </view>

            <view class="funnel-cell" @tap="openEffective">
              <view class="funnel-head">
                <text class="funnel-step">②</text>
                <text class="funnel-label">有效</text>
                <text class="funnel-pct">{{ funnelPct.valid }}%</text>
                <view class="icon-svg icon-chevron-right funnel-arrow"></view>
              </view>
              <text class="funnel-value text-emerald-600">{{ leadStats.validLeads || 0 }}</text>
              <view class="funnel-bar">
                <view class="funnel-fill fill-emerald" :style="{ width: funnelPct.valid + '%' }"></view>
              </view>
            </view>

            <view class="funnel-cell" @tap="openReachStore">
              <view class="funnel-head">
                <text class="funnel-step">③</text>
                <text class="funnel-label">到店</text>
                <text class="funnel-pct">{{ funnelPct.arrival }}%</text>
                <view class="icon-svg icon-chevron-right funnel-arrow"></view>
              </view>
              <text class="funnel-value text-violet-600">{{ leadStats.arrivals || 0 }}</text>
              <view class="funnel-bar">
                <view class="funnel-fill fill-violet" :style="{ width: funnelPct.arrival + '%' }"></view>
              </view>
            </view>

            <view class="funnel-cell" @tap="openTransaction">
              <view class="funnel-head">
                <text class="funnel-step">④</text>
                <text class="funnel-label">成交</text>
                <text class="funnel-pct">{{ funnelPct.deal }}%</text>
                <view class="icon-svg icon-chevron-right funnel-arrow"></view>
              </view>
              <text class="funnel-value text-rose-600">{{ leadStats.deals || 0 }}</text>
              <view class="funnel-bar">
                <view class="funnel-fill fill-rose" :style="{ width: funnelPct.deal + '%' }"></view>
              </view>
            </view>
          </view>

          <!-- 金额行 -->
          <view class="stats-money">
            <view class="money-cell">
              <text class="money-label">合同金额</text>
              <text class="money-value text-amber-600">¥{{ formatWan(leadStats.amount) }}</text>
            </view>
            <view class="money-cell">
              <text class="money-label">实收金额</text>
              <text class="money-value text-amber-600">¥{{ formatWan(leadStats.receivedAmount) }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- ④ 快捷操作（按角色区分） -->
      <view v-if="isAdmin && !isSalesRole" class="quick-actions">
        <view class="action-btn" @tap="openEmployeeAnalysis">
          <view class="action-icon-wrapper grad-emerald-teal">
            <view class="icon-svg icon-user-check text-white"></view>
          </view>
          <text class="action-title">员工分析</text>
        </view>
        <view class="action-btn" @tap="openChannelAnalysis">
          <view class="action-icon-wrapper grad-violet-purple">
            <view class="icon-svg icon-barchart text-white"></view>
          </view>
          <text class="action-title">渠道分析</text>
        </view>
        <view class="action-btn" @tap="openPrimaryQuickAction">
          <view class="action-icon-wrapper grad-blue-indigo">
            <view class="icon-svg icon-users text-white"></view>
          </view>
          <text class="action-title">客户公海</text>
        </view>
      </view>

      <view v-else-if="!isSalesRole && !isAdmin" class="quick-actions">
        <view class="action-btn" @tap="openSecondaryQuickAction">
          <view class="action-icon-wrapper grad-emerald-teal">
            <view class="icon-svg icon-clipboard text-white"></view>
          </view>
          <text class="action-title">订单查看</text>
        </view>
        <view class="action-btn" @tap="openArchived">
          <view class="action-icon-wrapper grad-violet-purple">
            <view class="icon-svg icon-archive text-white"></view>
          </view>
          <text class="action-title">客户存档</text>
        </view>
        <view class="action-btn" @tap="openPrimaryQuickAction">
          <view class="action-icon-wrapper grad-blue-indigo">
            <view class="icon-svg icon-users text-white"></view>
          </view>
          <text class="action-title">客户公海</text>
        </view>
      </view>

      <view v-else class="quick-actions actions-count-2">
        <view class="action-btn" @tap="openPrimaryQuickAction">
          <view class="action-icon-wrapper grad-blue-indigo">
            <view class="icon-svg icon-user-plus text-white"></view>
          </view>
          <text class="action-title">客资录入</text>
        </view>
        <view class="action-btn" @tap="openSecondaryQuickAction">
          <view class="action-icon-wrapper grad-emerald-teal">
            <view class="icon-svg icon-clipboard text-white"></view>
          </view>
          <text class="action-title">订单管理</text>
        </view>
      </view>

      <!-- ⑤ 标签分类（非 SALES 显示） -->
      <view v-if="!isSalesRole" class="tags-section">
        <view class="tags-card">
          <text class="tags-title">标签分类</text>
          <view class="tags-list">
            <block v-for="(item, index) in tagGroupList" :key="index">
              <view
                v-if="showTag || index <= 4"
                class="tag-chip"
                @tap="openTagPage(item)"
              >
                <text class="tag-label">{{ item.tagName }}</text>
                <text class="tag-count">{{ item.num }}</text>
              </view>
            </block>
            <view
              v-if="tagGroupList.length > 4"
              class="tag-chip tag-more"
              @tap="showTag = !showTag"
            >
              <text class="tag-label text-gray-500">{{ showTag ? '收起' : '展开' }}</text>
              <view
                class="icon-svg text-gray-500"
                :class="showTag ? 'icon-chevron-up' : 'icon-chevron-down'"
              ></view>
            </view>
          </view>
        </view>
      </view>

      <!-- ⑥ 客户列表 -->
      <view class="list-section">
        <view class="list-card">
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
              <text class="intent-count" :style="{ opacity: currentIndex === index ? 1 : 0.6 }">
                ({{ getIntentCount(index) }})
              </text>
              <view v-if="currentIndex === index" class="active-line"></view>
            </view>
          </view>

          <!-- 非 SALES 筛选区 -->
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
              <view class="export-btn" @tap="exportPanelVisible = true">
                <view class="icon-svg icon-download"></view>
                <text>导出客资</text>
              </view>
            </view>
            <view class="filter-row">
              <picker
                class="filter-selector"
                mode="selector"
                :value="choiceIndex1 >= 0 ? choiceIndex1 : 0"
                :range="userPage"
                range-key="name"
                @change="handleSelectFollower"
              >
                <view class="filter-picker-btn">
                  <text class="filter-label">筛选:</text>
                  <text class="filter-value">{{ nickname }}</text>
                  <view class="icon-svg icon-chevron-down"></view>
                </view>
              </picker>
            </view>
          </view>

          <!-- SALES 筛选区 -->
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
              <view class="export-btn" @tap="exportPanelVisible = true">
                <view class="icon-svg icon-download"></view>
                <text>导出客资</text>
              </view>
            </view>
            <view class="filter-row">
              <picker class="filter-selector" :value="remindIndex" :range="remindList" @change="handleSelectRemind">
                <view class="filter-picker-btn">
                  <text class="filter-label">提醒:</text>
                  <text class="filter-value">{{ remindList[remindIndex] }}</text>
                  <view class="icon-svg icon-chevron-down"></view>
                </view>
              </picker>
            </view>
          </view>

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
        </view>
      </view>
    </view>

    <!-- 导出客资遮罩与抽屉 -->
    <view
      class="export-mask"
      :class="{ visible: exportPanelVisible }"
      @tap="exportPanelVisible = false"
    ></view>
    <view class="export-panel" :class="{ 'slide-up': exportPanelVisible }">
      <view class="export-panel-header">
        <text class="export-panel-title">导出客资</text>
        <view class="icon-svg icon-x export-close" @tap="exportPanelVisible = false"></view>
      </view>

      <view class="export-section">
        <text class="export-section-label">有效状态</text>
        <view class="export-chips">
          <view
            class="export-chip"
            :class="{ 'chip-active': exportForm.isValid === '' }"
            @tap="exportForm.isValid = ''"
          >
            不限
          </view>
          <view
            class="export-chip"
            :class="{ 'chip-active': exportForm.isValid === true }"
            @tap="exportForm.isValid = true"
          >
            有效
          </view>
          <view
            class="export-chip"
            :class="{ 'chip-active': exportForm.isValid === false }"
            @tap="exportForm.isValid = false"
          >
            无效
          </view>
        </view>
      </view>

      <view class="export-section">
        <text class="export-section-label">签约状态</text>
        <view class="export-chips">
          <view
            class="export-chip"
            :class="{ 'chip-active': exportForm.isContract === '' }"
            @tap="exportForm.isContract = ''"
          >
            不限
          </view>
          <view
            class="export-chip"
            :class="{ 'chip-active': exportForm.isContract === true }"
            @tap="exportForm.isContract = true"
          >
            已签约
          </view>
          <view
            class="export-chip"
            :class="{ 'chip-active': exportForm.isContract === false }"
            @tap="exportForm.isContract = false"
          >
            未签约
          </view>
        </view>
      </view>

      <view class="export-section">
        <text class="export-section-label">业务员</text>
        <picker
          mode="selector"
          :value="exportFollowerIndex"
          :range="exportFollowerList"
          range-key="name"
          @change="handleExportFollowerChange"
        >
          <view class="export-picker-btn">
            <text class="export-picker-val">
              {{ exportFollowerList[exportFollowerIndex] ? exportFollowerList[exportFollowerIndex].name : '不限' }}
            </text>
            <view class="icon-svg icon-chevron-down"></view>
          </view>
        </picker>
      </view>

      <view class="export-section">
        <text class="export-section-label">意向度</text>
        <view class="export-chips">
          <view
            class="export-chip"
            :class="{ 'chip-active': exportForm.intentLeve === '' }"
            @tap="exportForm.intentLeve = ''"
          >
            不限
          </view>
          <block v-for="(item, index) in tabList" :key="index">
            <view
              v-if="item.name !== '全部'"
              class="export-chip"
              :class="{ 'chip-active': exportForm.intentLeve === item.name }"
              @tap="exportForm.intentLeve = item.name"
            >
              {{ item.name }}
            </view>
          </block>
        </view>
      </view>

      <view class="export-section">
        <text class="export-section-label">创建日期</text>
        <view class="export-chips export-date-shortcuts">
          <view
            v-for="label in ['当日', '本周', '本月']"
            :key="label"
            class="export-chip"
            :class="{ 'chip-active': exportDateShortcut === label }"
            @tap="handleExportDateShortcut(label)"
          >
            {{ label }}
          </view>
        </view>
        <view class="export-date-row">
          <picker
            mode="date"
            :value="exportForm.createTimeStart"
            @change="(e) => { exportForm.createTimeStart = e.detail.value; exportDateShortcut = '' }"
          >
            <view class="export-date-btn">
              <text class="export-date-val">{{ exportForm.createTimeStart || '开始日期' }}</text>
            </view>
          </picker>
          <text class="export-date-sep">—</text>
          <picker
            mode="date"
            :value="exportForm.createTimeEnd"
            @change="(e) => { exportForm.createTimeEnd = e.detail.value; exportDateShortcut = '' }"
          >
            <view class="export-date-btn">
              <text class="export-date-val">{{ exportForm.createTimeEnd || '结束日期' }}</text>
            </view>
          </picker>
        </view>
      </view>

      <view class="export-actions">
        <view class="export-reset-btn" @tap="resetExportForm">重置</view>
        <view
          class="export-confirm-btn"
          :class="{ 'btn-disabled': exportLoading }"
          @tap="handleDoExport"
        >
          {{ exportLoading ? '导出中...' : '确认导出' }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onLoad, onShow, onUnload, onPageScroll, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { formatWan } from '../../../utils/formatters.js'
import SalesCustomerCardList from './components/SalesCustomerCardList.vue'
import {
  useSalesCustomerList,
  getMonthRange,
  getLastThreeMonthsRange,
} from './useSalesCustomerList.js'

const {
  isSalesRole,
  isAdmin,
  keyword,
  currentIndex,
  pageNum,
  myPageList,
  choiceIndex1,
  nickname,
  userPage,
  tagGroupList,
  newMonth,
  year,
  leadStats,
  funnelPct,
  myReminders,
  timeTabIndex,
  timeTabList,
  monthStartDate,
  monthEndDate,
  showTag,
  startDate,
  endDate,
  tabList,
  myStats,
  remindList,
  remindIndex,
  bgColor,
  wzColor,
  exportPanelVisible,
  exportLoading,
  exportFollowerIndex,
  exportFollowerList,
  exportDateShortcut,
  exportForm,
  initRoleFlags,
  loadMyReminders,
  loadLeadStats,
  loadTagGroup,
  loadUserOptions,
  loadList,
  loadMyStats,
  cleanupRequests,
  handlePageScroll,
  handleReachBottom,
  handleSwitchTimeTab,
  handleStartDateChange,
  handleEndDateChange,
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
  resetExportForm,
  handleExportFollowerChange,
  handleExportDateShortcut,
  handleDoExport,
} = useSalesCustomerList()

/**
 * 获取各意向度 Tab 对应的客户数量。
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
 * 跳转总客（毛客）明细列表。
 *
 * @returns {void}
 */
function openMkList() {
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/mkList/mkList?newMonth=${newMonth.value}&year=${year.value}&customerType=0`,
  })
}

/**
 * 跳转有效客户明细列表。
 *
 * @returns {void}
 */
function openEffective() {
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/effective/effective?newMonth=${newMonth.value}&year=${year.value}`,
  })
}

/**
 * 跳转到店客户明细列表。
 *
 * @returns {void}
 */
function openReachStore() {
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/ddList/ddList?newMonth=${newMonth.value}&year=${year.value}`,
  })
}

/**
 * 跳转成交客户明细列表。
 *
 * @returns {void}
 */
function openTransaction() {
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/transaction/transaction?newMonth=${newMonth.value}&year=${year.value}`,
  })
}

/**
 * 主快捷入口：普通销售进客资录入，管理员/主管进客户公海。
 *
 * @returns {void}
 */
function openPrimaryQuickAction() {
  if (isSalesRole.value) {
    uni.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/addCustom/index',
      events: {
        refresh: () => {
          pageNum.value = 1
          loadList()
        },
      },
    })
  } else {
    uni.navigateTo({ url: '/pages/clientList/list/list' })
  }
}

/**
 * 次快捷入口：普通销售进订单管理，非销售进订单查看。
 *
 * @returns {void}
 */
function openSecondaryQuickAction() {
  if (isSalesRole.value) {
    uni.navigateTo({ url: '/sub-pages/sales-section-sub/salesSection/orderManage/index' })
  } else {
    uni.navigateTo({ url: '/sub-pages/guest-capital-sub/signContract/signContract' })
  }
}

/**
 * 跳转消息通知页。
 *
 * @returns {void}
 */
function openInformPage() {
  uni.navigateTo({ url: '/sub-pages/guest-capital-sub/inform/inform' })
}

/**
 * 跳转指定标签分类下的客户列表页。
 *
 * @param {{ tagName: string, num: number, customerTagId: string }} item 标签项
 * @returns {void}
 */
function openTagPage(item) {
  uni.navigateTo({
    url: `/pages/classifyTag/index?name=${item.tagName}&num=${item.num}&id=${item.customerTagId}`,
  })
}

/**
 * 跳转客户存档页。
 *
 * @returns {void}
 */
function openArchived() {
  uni.navigateTo({ url: '/sub-pages/guest-capital-sub/customerArchive/index' })
}

/**
 * 跳转员工分析页。
 *
 * @returns {void}
 */
function openEmployeeAnalysis() {
  uni.navigateTo({ url: '/sub-pages/analysis-sub/employeeAnalysis/index' })
}

/**
 * 跳转渠道分析页。
 *
 * @returns {void}
 */
function openChannelAnalysis() {
  uni.navigateTo({ url: '/sub-pages/analysis-sub/channelAnalys/index' })
}

onLoad(() => {
  initRoleFlags()
  const monthRange = getMonthRange()
  const historyRange = getLastThreeMonthsRange()
  monthStartDate.value = monthRange.start
  monthEndDate.value = monthRange.end
  exportForm.createTimeStart = monthRange.start
  exportForm.createTimeEnd = monthRange.end
  startDate.value = historyRange.start
  endDate.value = historyRange.end

  loadMyReminders()
  loadLeadStats()
  loadTagGroup()
  loadUserOptions()
  loadList()
})

onShow(() => {
  const monthRange = getMonthRange()
  monthStartDate.value = monthRange.start
  monthEndDate.value = monthRange.end
  loadMyStats()
  loadLeadStats()
})

onUnload(() => {
  cleanupRequests()
})

onPageScroll(handlePageScroll)
onReachBottom(handleReachBottom)
</script>

<style lang="scss" scoped>
@import './sales-list.scss';
</style>
