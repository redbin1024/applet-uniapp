<script setup>
import { computed, ref } from 'vue'
import { onLoad, onReachBottom, onShow } from '@dcloudio/uni-app'
import PageNavigation from '../../ui/PageNavigation.vue'
import {
  fetchLeadStats,
  fetchMyCustomerPage,
  fetchMyCustomerStats,
  fetchSalesNotifications,
  fetchSalesOptions,
  fetchTagGroupStats,
  refundCustomerToSeas,
} from '../../api/salesFollowUp.js'
import { formatWan, maskPhone } from '../../utils/formatters.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'

useShare('客资管理')

const remindList = ['全部', '已开启', '未开启']
const downList = [
  { name: '本月', timeCycle: 'month' },
  { name: '历史', timeCycle: '' },
]
const timeTabList = [
  { month: -3, name: '今日' },
  { month: -1, name: '本月' },
  { month: 5, name: '自定义' },
]
const tabList = [
  { name: '高意向', activeColor: '#3F6FFF' },
  { name: '中意向', activeColor: '#F84343' },
  { name: '低意向', activeColor: '#0BBD71' },
  { name: '全部', activeColor: '#aaaaaa' },
]

const keyword = ref('')
const remindIndex = ref(0)
const currentIndex = ref(0)
const intentLeve = ref('高意向')
const timeCycle = ref('month')
const choiceIndex2 = ref(0)
const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(false)
const myPageList = ref([])
const userId = ref('')
const userPage = ref([])
const tagGroup = ref([])
const indexSel = ref(0)
const choicename = ref('历史')
const newMonth = ref(-1)
const year = ref('')
const cloeList1 = ref([])
const leadStats = ref({})
const notifications = ref([])
const timeTabIndex = ref(1)
const startDate = ref('')
const endDate = ref('')
const myStats = ref({})

/** 计算当前用户全部意向客户总数 */
const totalIntentCount = computed(() => {
  const high = Number(myStats.value?.highIntent || 0)
  const medium = Number(myStats.value?.mediumIntent || 0)
  const low = Number(myStats.value?.lowIntent || 0)
  return high + medium + low
})

/** 生成近六个月及“历史”时间选项 */
function buildRecentSixMonths() {
  const options = []
  const now = new Date()
  let currentYear = now.getFullYear()
  let currentMonth = now.getMonth() + 1
  for (let i = 0; i < 6; i += 1) {
    if (currentMonth <= 0) {
      currentYear -= 1
      currentMonth += 12
    }
    const monthStr = currentMonth < 10 ? `0${currentMonth}` : String(currentMonth)
    options.push({
      name: `${currentYear}-${monthStr}`,
      year: currentYear,
      month: monthStr,
    })
    currentMonth -= 1
  }
  options.push({ month: -2, name: '历史' })
  cloeList1.value = options
}

/**
 * 获取今日 YYYY-MM-DD 格式日期字符串
 * @returns {string} 今日日期
 */
function getTodayDateString() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** 加载顶部提醒通知列表 */
async function loadNotifications() {
  try {
    const res = await fetchSalesNotifications()
    notifications.value = Array.isArray(res?.data) ? res.data : []
  } catch (error) {
    showFeedback(error?.message || '获取通知失败')
  }
}

/** 按当前时间范围查询线索汇总统计 */
async function loadLeadStats() {
  const params = {}
  if (timeTabIndex.value === 2) {
    params.queryPeriod = 5
    if (startDate.value) params.startDate = `${startDate.value} 00:00:00`
    if (endDate.value) params.endDate = `${endDate.value} 23:59:59`
  } else {
    const selectedMonth = Number(newMonth.value)
    if (selectedMonth === -3) {
      params.queryPeriod = 2
    } else if (selectedMonth === -1) {
      params.queryPeriod = 0
    } else if (selectedMonth === -2) {
      params.queryPeriod = 1
    } else {
      params.queryPeriod = 1
      if (selectedMonth === 1) {
        params.month = 12
        params.year = Number(year.value) - 1
      } else {
        params.month = selectedMonth - 1
        params.year = year.value
      }
    }
  }
  try {
    const res = await fetchLeadStats(params)
    leadStats.value = res?.data || {}
  } catch (error) {
    showFeedback(error?.message || '获取线索统计失败')
  }
}

/** 加载标签分类统计 */
async function loadTagGroup() {
  try {
    const res = await fetchTagGroupStats({ queryPeriod: 1 })
    tagGroup.value = Array.isArray(res?.data) ? res.data : []
  } catch {
    tagGroup.value = []
  }
}

/** 加载销售人员列表 */
async function loadSalesOptions() {
  try {
    const res = await fetchSalesOptions()
    userPage.value = Array.isArray(res?.data) ? res.data : []
  } catch {
    userPage.value = []
  }
}

/** 加载我的客户意向统计数量 */
async function loadMyStats() {
  const params = {}
  if (timeCycle.value) {
    params.timeCycle = timeCycle.value
  }
  try {
    const res = await fetchMyCustomerStats(params)
    myStats.value = res?.data || {}
  } catch (error) {
    showFeedback(error?.message || '获取客户统计失败')
  }
}

/**
 * 分页加载我的客户列表
 * @param {boolean} reset 是否重置分页从第一页开始
 */
async function loadCustomerList(reset = false) {
  if (reset) {
    pageNum.value = 1
  }
  let reminderStatus = ''
  if (Number(remindIndex.value) === 1) reminderStatus = true
  if (Number(remindIndex.value) === 2) reminderStatus = false

  const params = {
    pageSize,
    pageNum: pageNum.value,
    reminderStatus,
  }
  if (keyword.value) params.name = keyword.value
  if (timeCycle.value) params.timeCycle = timeCycle.value
  if (userId.value) params.followerId = userId.value
  if (intentLeve.value !== '全部') params.intentLeve = intentLeve.value

  try {
    const res = await fetchMyCustomerPage(params)
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === pageSize
    myPageList.value = pageNum.value === 1 ? rows : myPageList.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取客户列表失败')
  }
}

/**
 * 切换线索数据快捷时间维度（今日/本月/自定义）
 * @param {number} index 选项卡索引
 * @param {number} month 对应时间标识
 */
function handleTimeTab(index, month) {
  timeTabIndex.value = index
  newMonth.value = month
  choicename.value = '历史'
  if (month === 5 && (!startDate.value || !endDate.value)) {
    const today = getTodayDateString()
    startDate.value = today
    endDate.value = today
  }
  loadLeadStats()
}

/**
 * 选择自定义开始日期并刷新线索统计
 * @param {object} event 日期选择器事件
 */
function handleStartDateChange(event) {
  startDate.value = event.detail.value || ''
  loadLeadStats()
}

/**
 * 选择自定义结束日期并刷新线索统计
 * @param {object} event 日期选择器事件
 */
function handleEndDateChange(event) {
  endDate.value = event.detail.value || ''
  loadLeadStats()
}

/**
 * 选择历史月份并刷新线索统计
 * @param {object} event 下拉选择事件
 */
function handleHistoryMonthChange(event) {
  const idx = Number(event.detail.value || 0)
  const picked = cloeList1.value[idx]
  if (!picked) return
  indexSel.value = idx
  choicename.value = picked.name
  newMonth.value = picked.month
  year.value = picked.year || ''
  timeTabIndex.value = -1
  loadLeadStats()
}

/**
 * 切换意向度筛选标签
 * @param {number} index 标签索引
 * @param {string} name 意向度名称
 */
function handleIntentTabClick(index, name) {
  currentIndex.value = index
  intentLeve.value = name
  loadCustomerList(true)
}

/**
 * 输入客户姓名关键词进行实时搜索
 * @param {object} event 输入事件
 */
function handleKeywordInput(event) {
  keyword.value = event.detail.value || ''
  loadCustomerList(true)
}

/**
 * 切换提醒状态筛选条件
 * @param {object} event 下拉选择事件
 */
function handleRemindFilterChange(event) {
  remindIndex.value = Number(event.detail.value || 0)
  loadCustomerList(true)
  loadMyStats()
}

/**
 * 切换筛选时间周期（本月/历史）
 * @param {object} event 下拉选择事件
 */
function handleCycleFilterChange(event) {
  const idx = Number(event.detail.value || 0)
  const picked = downList[idx]
  if (!picked) return
  choiceIndex2.value = idx
  timeCycle.value = picked.timeCycle
  loadCustomerList(true)
  loadMyStats()
}

/**
 * 获取各意向度 Tab 对应的展示数量
 * @param {number} index Tab 索引
 * @returns {number} 客户数量
 */
function getIntentCount(index) {
  if (index === 0) return myStats.value?.highIntent ?? 0
  if (index === 1) return myStats.value?.mediumIntent ?? 0
  if (index === 2) return myStats.value?.lowIntent ?? 0
  return totalIntentCount.value
}

/**
 * 获取意向度对应的文字颜色
 * @param {string} level 意向度文案
 * @returns {string} 颜色值
 */
function getIntentColor(level) {
  if (level === '中意向') return '#FF6C11'
  if (level === '低意向') return '#0BBD71'
  return '#3F6FFF'
}

/**
 * 将客户退回公海并刷新当前列表与统计
 * @param {string|number} customerId 客户 ID
 */
function handleSendBack(customerId) {
  if (!customerId) return
  uni.showModal({
    title: '提示',
    content: '是否确定退回公海?',
    success: async res => {
      if (!res.confirm) return
      try {
        await refundCustomerToSeas(customerId)
        showFeedback('已退回公海', 'success')
        loadCustomerList(true)
        loadMyStats()
        loadLeadStats()
      } catch (error) {
        showFeedback(error?.message || '退回公海失败')
      }
    },
  })
}

/**
 * 跳转写跟进页面并监听保存后刷新列表
 * @param {object} item 客户卡片数据
 */
function handleWriteFollowUp(item) {
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${String(item.customerId)}&intentLeve=${encodeURIComponent(item.intentLeve || '')}&customerTagId=${item.customerTagId || ''}`,
    events: {
      refresh: () => {
        loadCustomerList(true)
        loadMyStats()
      },
    },
  })
}

/**
 * 跳转至销售端客户详情页面
 * @param {string|number} id 客户 ID
 */
function handleOpenDetail(id) {
  if (!id) return
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=${String(id)}`,
  })
}

/**
 * 拨打客户联系电话
 * @param {string} tel 手机号
 */
function handlePhoneCall(tel) {
  if (!tel) {
    showFeedback('暂无联系电话')
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

/**
 * 申请订阅消息并跳转创建或修改客户提醒页面
 * @param {object} item 客户数据
 */
function handleOpenRemind(item) {
  if (typeof wx !== 'undefined' && typeof wx.requestSubscribeMessage === 'function') {
    wx.requestSubscribeMessage({
      tmplIds: ['WRSJ6awVT1nZQINDmDgy2IyECMOFHpdqEi9NJNU0PnI'],
      fail: () => {},
    })
  }
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${item.reminderId || ''}&customerId=${String(item.customerId)}`,
  })
}

/**
 * 跳转毛客/有效/到店/成交明细列表页
 * @param {string} target 目标明细路由名称
 */
function handleStatJump(target) {
  const query = `newMonth=${newMonth.value}&year=${year.value}`
  const routeMap = {
    mk: `/sub-pages/guest-capital-sub/mkList/mkList?${query}`,
    followup: '/pages/clientFollowups/index',
    effective: `/sub-pages/guest-capital-sub/effective/effective?${query}`,
    arrival: `/sub-pages/guest-capital-sub/ddList/ddList?${query}`,
    deal: `/sub-pages/guest-capital-sub/transaction/transaction?${query}`,
    addCustom: '/sub-pages/sales-section-sub/salesSection/addCustom/index',
    orderManage: '/sub-pages/sales-section-sub/salesSection/orderManage/index',
    inform: '/sub-pages/guest-capital-sub/inform/inform',
  }
  const url = routeMap[target]
  if (url) uni.navigateTo({ url })
}

onLoad(() => {
  buildRecentSixMonths()
  loadNotifications()
  loadLeadStats()
  loadTagGroup()
  loadSalesOptions()
  loadCustomerList(true)
})

onShow(() => {
  loadMyStats()
  loadLeadStats()
})

onReachBottom(() => {
  if (hasMore.value) {
    pageNum.value += 1
    loadCustomerList(false)
  }
})
</script>

<template>
  <view class="main">
    <PageNavigation title="客资管理" :back="true" />
    <view class="mains">
      <view class="head-img">
        <image
          src="http://cdn.xiaodingdang1.com/2025/01/10/6ac95815461e495cbaa8e35118b0c144.png"
          mode="scaleToFill"
          class="banner-img"
        />
      </view>

      <view
        v-for="(item, index) in notifications.slice(0, 1)"
        :key="index"
        class="remind"
        @tap="handleStatJump('inform')"
      >
        <view class="remind-left">
          <image
            src="http://cdn.xiaodingdang1.com/2025/01/13/8f9275de8ce54d6e9d20634df7625165.png"
            mode="aspectFill"
            class="remind-avatar"
          />
          <view class="remind-note">{{ item.note }}</view>
        </view>
        <view class="remind-date">{{ item.reminderDate }}</view>
      </view>

      <!-- 线索数据 -->
      <view class="thread-card">
        <view class="thread-header">
          <view class="thread-title">线索数据</view>
          <view class="thread-tab">
            <view class="time-tabs">
              <view
                v-for="(item, index) in timeTabList"
                :key="item.name"
                :class="timeTabIndex === index ? 'time-tab-active' : 'time-tab-btn'"
                @tap="handleTimeTab(index, item.month)"
              >
                {{ item.name }}
              </view>
            </view>
            <view class="date-sel">
              <picker
                mode="selector"
                :value="indexSel"
                :range="cloeList1"
                range-key="name"
                @change="handleHistoryMonthChange"
              >
                <view class="picker">
                  <view class="picker-title">{{ choicename }}</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                    class="down-icon"
                  />
                </view>
              </picker>
            </view>
          </view>
        </view>

        <view v-if="timeTabIndex === 2" class="custom-date-row">
          <picker mode="date" :value="startDate" @change="handleStartDateChange">
            <view class="date-picker-box">{{ startDate || '开始日期' }}</view>
          </picker>
          <text class="date-sep">至</text>
          <picker mode="date" :value="endDate" @change="handleEndDateChange">
            <view class="date-picker-box">{{ endDate || '结束日期' }}</view>
          </picker>
        </view>

        <view class="stats-grid">
          <view class="stat-item" @tap="handleStatJump('mk')">
            <image
              src="http://cdn.xiaodingdang1.com/2025/01/13/354d3aa08f9a4e299a025e76e19c5645.png"
              class="stat-icon"
            />
            <view class="stat-content">
              <view class="stat-num">{{ leadStats.leads ?? 0 }}</view>
              <view class="stat-label-row">
                <text class="stat-label">毛客</text>
                <image
                  src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                  class="stat-arrow"
                />
              </view>
            </view>
          </view>

          <view class="stat-item" @tap="handleStatJump('followup')">
            <image
              src="http://cdn.xiaodingdang1.com/2025/03/12/8b3c6698415744cdb6010b6b7496d89f.png"
              class="stat-icon"
            />
            <view class="stat-content">
              <view class="stat-num">{{ leadStats.followUp ?? 0 }}</view>
              <view class="stat-label-row">
                <text class="stat-label">跟进</text>
                <image
                  src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                  class="stat-arrow"
                />
              </view>
            </view>
          </view>

          <view class="stat-item" @tap="handleStatJump('effective')">
            <image
              src="http://cdn.xiaodingdang1.com/2025/01/13/d72dbd32921a4c539fca2ede53098bd2.png"
              class="stat-icon"
            />
            <view class="stat-content">
              <view class="stat-num">{{ leadStats.validLeads ?? 0 }}</view>
              <view class="stat-label-row">
                <text class="stat-label">有效</text>
                <image
                  src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                  class="stat-arrow"
                />
              </view>
            </view>
          </view>

          <view class="stat-item" @tap="handleStatJump('arrival')">
            <image
              src="http://cdn.xiaodingdang1.com/2025/01/13/f260b13aabe7487bba7077cfacecae1c.png"
              class="stat-icon"
            />
            <view class="stat-content">
              <view class="stat-num">{{ leadStats.arrivals ?? 0 }}</view>
              <view class="stat-label-row">
                <text class="stat-label">到店</text>
                <image
                  src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                  class="stat-arrow"
                />
              </view>
            </view>
          </view>

          <view class="stat-item" @tap="handleStatJump('deal')">
            <image
              src="http://cdn.xiaodingdang1.com/2025/01/13/1b514d21af2c47778734b9f4fffa1bf3.png"
              class="stat-icon"
            />
            <view class="stat-content">
              <view class="stat-num">{{ leadStats.deals ?? 0 }}</view>
              <view class="stat-label-row">
                <text class="stat-label">成交</text>
                <image
                  src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                  class="stat-arrow"
                />
              </view>
            </view>
          </view>

          <view class="stat-item">
            <image
              src="http://cdn.xiaodingdang1.com/2025/01/13/7f1882ed4db842999dd0175e4ae46e94.png"
              class="stat-icon"
            />
            <view class="stat-content stat-double">
              <view class="double-row">
                <text class="double-label">合同:</text>
                <text class="double-val">¥{{ formatWan(leadStats.amount) }}</text>
              </view>
              <view class="double-row">
                <text class="double-label">实收:</text>
                <text class="double-val">¥{{ formatWan(leadStats.receivedAmount) }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 快捷操作 -->
      <view class="quick-actions">
        <view class="quick-card" @tap="handleStatJump('addCustom')">
          <image
            src="http://cdn.xiaodingdang1.com/2025/02/11/23512d4dfa4b4ceea05dc2d4107ec374.png"
            class="quick-icon"
          />
          <view>
            <view class="quick-title">客资录入</view>
            <view class="quick-sub">智能化帮您录入</view>
          </view>
        </view>
        <view class="quick-card" @tap="handleStatJump('orderManage')">
          <image
            src="http://cdn.xiaodingdang1.com/2025/02/11/18191d0ba5854e9683f0e9f5ccf067f0.png"
            class="quick-icon"
          />
          <view>
            <view class="quick-title">订单管理</view>
            <view class="quick-sub">智能化帮您管理</view>
          </view>
        </view>
      </view>

      <!-- 意向度筛选 -->
      <view class="thread-card">
        <view class="intention-tab">
          <view
            v-for="(item, index) in tabList"
            :key="item.name"
            class="intention-item"
            :style="{ color: item.activeColor }"
            @tap="handleIntentTabClick(index, item.name)"
          >
            <view :class="currentIndex === index ? 'intention-name-active' : 'intention-name'">
              {{ item.name }}
            </view>
            <view class="intention-count">({{ getIntentCount(index) }})</view>
          </view>
        </view>

        <view class="input-name">
          <input
            type="text"
            :value="keyword"
            placeholder="请输入客户姓名"
            class="search-input"
            @input="handleKeywordInput"
          />
        </view>

        <view class="filter-row">
          <view class="filter-box">
            <picker :value="remindIndex" :range="remindList" @change="handleRemindFilterChange">
              <view class="picker">
                <view class="filter-label">提醒状态:</view>
                <view class="filter-val">{{ remindList[remindIndex] }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                  class="down-icon"
                />
              </view>
            </picker>
          </view>
          <view class="filter-box">
            <picker
              mode="selector"
              :value="choiceIndex2"
              :range="downList"
              range-key="name"
              @change="handleCycleFilterChange"
            >
              <view class="picker">
                <view class="filter-label-short">筛选:</view>
                <view class="filter-val">{{ timeCycle === 'month' ? '本月' : '历史' }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                  class="down-icon"
                />
              </view>
            </picker>
          </view>
        </view>
      </view>

      <!-- 客户卡片列表 -->
      <view
        v-for="(item, index) in myPageList"
        :key="item.customerId || index"
        class="thread-card"
        @tap="handleOpenDetail(item.customerId)"
      >
        <view class="customer-head">
          <view :class="item.leadStatus === 'FOLLOWED_UP' ? 'follow-up' : 'not-followed-up'">
            {{ item.leadStatus === 'FOLLOWED_UP' ? '已跟进' : '未跟进' }}
          </view>
          <view class="customer-name">{{ item.name || '--' }}</view>
          <view class="customer-tel">{{ maskPhone(item.tel) }}</view>
        </view>

        <view class="customer-row">
          <view class="info-item">
            <image
              src="http://cdn.xiaodingdang1.com/2025/01/23/7ff6c6180ed34979abd7c8edf884b5db.png"
              class="info-icon"
            />
            <view class="info-text">
              意向度 :
              <text class="info-highlight" :style="{ color: getIntentColor(item.intentLeve) }">
                {{ item.intentLeve || '--' }}
              </text>
            </view>
          </view>
          <view class="info-item">
            <image
              src="http://cdn.xiaodingdang1.com/2024/10/10/ef4ad2e3c0724e33909331a01f5e902f.png"
              class="info-icon"
            />
            <view class="info-text">
              有效客户 : <text class="info-highlight">{{ item.isValid ? '是' : '否' }}</text>
            </view>
          </view>
        </view>

        <view class="customer-row">
          <view class="info-item">
            <image
              src="http://cdn.xiaodingdang1.com/2024/09/03/b97eb37975aa40ffa68844d6680000ca.png"
              class="info-icon"
            />
            <view class="info-text">
              是否到店 :
              <text
                class="info-highlight"
                :style="{ color: item.isToStore ? '#646A73' : '#3F6FFF' }"
              >
                {{ item.isToStore ? '是' : '否' }}
              </text>
            </view>
          </view>
          <view
            v-if="item.followerId"
            class="action-pill"
            @tap.stop="handleSendBack(item.customerId)"
          >
            退回公海
          </view>
        </view>

        <view class="customer-row">
          <view class="info-item">
            <image
              src="http://cdn.xiaodingdang1.com/2025/01/23/7ff6c6180ed34979abd7c8edf884b5db.png"
              class="info-icon"
            />
            <view class="info-text">预产时间：{{ item.dueDate || '-' }}</view>
          </view>
          <view class="action-pill" @tap.stop="handleWriteFollowUp(item)">写跟进</view>
        </view>

        <view class="fgx" />

        <view class="clue-footer">
          <view class="btn-list" @tap.stop="handlePhoneCall(item.tel)">
            <image
              class="clue-icon"
              src="http://cdn.xiaodingdang1.com/2024/09/03/eb550760ef044972ac1ad62d5cb209d7.png"
            />
            <view class="btn-text blue">打电话</view>
          </view>
          <view class="btn-list" @tap.stop="handleOpenRemind(item)">
            <image
              class="clue-icon"
              src="http://cdn.xiaodingdang1.com/2024/09/03/75be7bd5aaaf4687b42b8f542231e9bb.png"
            />
            <view class="btn-text red">{{ item.reminderId ? '修改提醒' : '创建提醒' }}</view>
          </view>
          <view class="btn-list" @tap.stop="handleOpenDetail(item.customerId)">
            <image
              class="clue-icon"
              src="http://cdn.xiaodingdang1.com/2024/09/03/5a320bad32d4401fad58d8d4acc1c0d9.png"
            />
            <view class="btn-text">查看</view>
          </view>
        </view>
      </view>

      <view v-if="myPageList.length === 0" class="empty-tip">暂无客户数据</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #eff2f5;
}

.mains {
  background: url('http://cdn.xiaodingdang1.com/2025/01/10/3f975bc0383448a9908c76c3caa2f2a7.png') no-repeat top / 100% auto;
  padding: 24rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.banner-img {
  width: 100%;
  height: 180rpx;
  display: block;
}

.remind {
  background: #ffffff;
  border-radius: 32rpx;
  margin: 24rpx 0;
  display: flex;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  align-items: center;
  font-size: 28rpx;
}

.remind-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.remind-avatar {
  width: 50rpx;
  height: 50rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.remind-note {
  color: #696d6e;
  margin-left: 20rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remind-date {
  color: #aaaaaa;
  font-size: 24rpx;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.thread-card {
  padding: 30rpx 32rpx;
  background: #ffffff;
  border-radius: 32rpx;
  margin: 24rpx 0;
  box-sizing: border-box;
}

.thread-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.thread-title {
  font-size: 34rpx;
  color: #414d55;
  font-weight: bold;
}

.thread-tab {
  display: flex;
  align-items: center;
}

.time-tabs {
  display: flex;
}

.time-tab-btn,
.time-tab-active {
  width: 92rpx;
  height: 58rpx;
  border-radius: 12rpx;
  font-size: 26rpx;
  text-align: center;
  line-height: 58rpx;
  margin-right: 12rpx;
}

.time-tab-btn {
  background: #f3f3f3;
  color: #333333;
}

.time-tab-active {
  background: #3f6fff;
  color: #ffffff;
}

.date-sel {
  width: 152rpx;
  height: 58rpx;
  line-height: 58rpx;
  background: #f2f5f8;
  padding: 0 12rpx;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.picker-title {
  font-size: 24rpx;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.down-icon {
  width: 22rpx;
  height: 18rpx;
  flex-shrink: 0;
}

.custom-date-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f3f4f6;
  border-radius: 20rpx;
  padding: 16rpx 32rpx;
  margin-top: 20rpx;
  box-sizing: border-box;
}

.date-picker-box {
  font-size: 26rpx;
  color: #3b82f6;
  font-weight: 500;
}

.date-sep {
  font-size: 24rpx;
  color: #9ca3af;
}

.stats-grid {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  margin-top: 28rpx;
}

.stat-item {
  display: flex;
  align-items: center;
  width: 33.33%;
  margin-bottom: 22rpx;
  box-sizing: border-box;
}

.stat-icon {
  width: 64rpx;
  height: 64rpx;
  flex-shrink: 0;
}

.stat-content {
  margin-left: 8rpx;
}

.stat-num {
  color: #ff715b;
  font-size: 36rpx;
  font-weight: bold;
}

.stat-label-row {
  display: flex;
  align-items: center;
}

.stat-label {
  font-size: 24rpx;
  color: #696d6e;
}

.stat-arrow {
  width: 22rpx;
  height: 22rpx;
  margin-left: 4rpx;
}

.stat-double {
  display: flex;
  flex-direction: column;
  gap: 2rpx;
}

.double-row {
  display: flex;
  align-items: baseline;
  gap: 4rpx;
}

.double-label {
  font-size: 18rpx;
  color: #696d6e;
}

.double-val {
  color: #ff715b;
  font-size: 22rpx;
  font-weight: bold;
}

.quick-actions {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
}

.quick-card {
  flex: 1;
  background: #ffffff;
  padding: 28rpx 24rpx;
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  gap: 18rpx;
  box-sizing: border-box;
}

.quick-icon {
  width: 68rpx;
  height: 68rpx;
  flex-shrink: 0;
}

.quick-title {
  color: #414d55;
  font-size: 32rpx;
  font-weight: bold;
}

.quick-sub {
  color: #696d6e;
  font-size: 24rpx;
  margin-top: 4rpx;
}

.intention-tab {
  display: flex;
  justify-content: space-between;
  align-items: center;
  text-align: center;
}

.intention-item {
  font-weight: bold;
}

.intention-name-active {
  font-size: 32rpx;
}

.intention-name {
  font-size: 28rpx;
}

.intention-count {
  font-size: 26rpx;
  margin-top: 4rpx;
}

.input-name {
  background: #f2f5f8;
  border-radius: 12rpx;
  margin-top: 28rpx;
  padding: 0 20rpx;
}

.search-input {
  height: 72rpx;
  line-height: 72rpx;
  font-size: 28rpx;
  color: #1e293b;
}

.filter-row {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
  margin-top: 28rpx;
}

.filter-box {
  flex: 1;
  background: #f2f5f8;
  border-radius: 12rpx;
  height: 68rpx;
  line-height: 68rpx;
  padding: 0 18rpx;
  color: #777777;
  font-size: 26rpx;
  box-sizing: border-box;
}

.filter-label {
  flex-shrink: 0;
}

.filter-label-short {
  flex-shrink: 0;
}

.filter-val {
  flex: 1;
  text-align: center;
  color: #334155;
}

.customer-head {
  display: flex;
  align-items: center;
  font-size: 30rpx;
  color: #000000;
  font-weight: bold;
}

.not-followed-up {
  background: rgba(248, 67, 67, 0.1);
  border-radius: 6rpx;
  color: #f84343;
  font-size: 22rpx;
  padding: 6rpx 18rpx;
}

.follow-up {
  background: #3f6fff;
  padding: 6rpx 18rpx;
  border-radius: 6rpx;
  color: #ffffff;
  font-size: 24rpx;
}

.customer-name {
  margin: 0 20rpx;
}

.customer-tel {
  font-size: 28rpx;
  color: #475569;
  font-weight: 500;
}

.customer-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20rpx 0;
}

.info-item {
  display: flex;
  align-items: center;
}

.info-icon {
  width: 30rpx;
  height: 30rpx;
  flex-shrink: 0;
}

.info-text {
  margin-left: 10rpx;
  color: #646a73;
  font-size: 28rpx;
}

.info-highlight {
  color: #1456f0;
  margin-left: 6rpx;
}

.action-pill {
  background: #3f6fff;
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  color: #ffffff;
  font-size: 26rpx;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #e2e8f0;
  margin-top: 12rpx;
}

.clue-footer {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding-top: 22rpx;
}

.btn-list {
  display: flex;
  align-items: center;
  justify-content: center;
}

.clue-icon {
  width: 26rpx;
  height: 26rpx;
  margin-right: 10rpx;
}

.btn-text {
  font-size: 28rpx;
  color: #333333;
}

.blue {
  color: #3f6fff;
}

.red {
  color: #f84343;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
