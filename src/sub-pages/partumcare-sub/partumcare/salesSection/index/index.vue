<template>
  <view class="page">
    <!-- 统计头部卡片 -->
    <view class="stats-card">
      <view class="stats-title">线索数据</view>
      <view class="stats-row">
        <view class="stat-item">
          <text class="stat-num">{{ statistics.totalCustomerCount || 0 }}</text>
          <text class="stat-label">毛客</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-num stat-deal">{{ statistics.dealCustomerCount || 0 }}</text>
          <text class="stat-label">成交</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-num stat-amount">{{ statistics.totalDealAmount || 0 }}</text>
          <text class="stat-label">金额</text>
        </view>
      </view>
    </view>

    <!-- 搜索栏 -->
    <view class="search-wrap">
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input
          v-model="keyword"
          class="search-input"
          placeholder="搜索客户姓名或手机号"
          confirm-type="search"
          @confirm="handleSearch"
          @blur="handleSearch"
        />
        <text v-if="keyword" class="clear-btn" @tap="handleClear">×</text>
      </view>
    </view>

    <!-- 日期筛选 -->
    <view class="filter-card">
      <view class="quick-btns">
        <view
          v-for="tab in dateTabs"
          :key="tab.value"
          class="quick-btn"
          :class="{ active: dateFilterType === tab.value }"
          @tap="selectDateFilter(tab.value)"
        >
          {{ tab.label }}
        </view>
      </view>

      <view class="date-pickers">
        <picker mode="date" :value="startTimeLabel" @change="handleStartTimeChange">
          <view class="picker-row">
            <text class="picker-label">开始时间</text>
            <view class="picker-content">
              <text class="picker-text" :class="{ placeholder: !startTime }">
                {{ startTimeLabel || '请选择' }}
              </text>
              <text v-if="startTime" class="clear-date" @tap.stop="clearStartTime">×</text>
              <text v-else class="arrow-down">⌄</text>
            </view>
          </view>
        </picker>

        <picker mode="date" :value="endTimeLabel" @change="handleEndTimeChange">
          <view class="picker-row">
            <text class="picker-label">结束时间</text>
            <view class="picker-content">
              <text class="picker-text" :class="{ placeholder: !endTime }">
                {{ endTimeLabel || '请选择' }}
              </text>
              <text v-if="endTime" class="clear-date" @tap.stop="clearEndTime">×</text>
              <text v-else class="arrow-down">⌄</text>
            </view>
          </view>
        </picker>
      </view>
    </view>

    <!-- 客户卡片列表 -->
    <view v-for="item in myPageList" :key="item.id" class="customer-card">
      <view class="card-top">
        <view class="customer-info">
          <text class="customer-name">{{ item.name }}</text>
          <text class="customer-tel">{{ item.tel }}</text>
        </view>
        <view class="follow-btn" @tap="goFollowUp(item.id)">写跟进</view>
      </view>

      <view class="source-row">
        <text class="source-tag">{{ item.source || '未知来源' }}</text>
      </view>

      <view class="divider"></view>

      <view class="action-row">
        <view class="action-btn" @tap.stop="callCustomer(item.tel)">
          <text class="action-icon blue">📞</text>
          <text class="action-text action-text--blue">打电话</text>
        </view>
        <view class="action-sep"></view>
        <view class="action-btn" @tap.stop="goRemind(item)">
          <text class="action-icon red">🔔</text>
          <text class="action-text action-text--red">
            {{ item.reminderId ? '修改提醒' : '创建提醒' }}
          </text>
        </view>
        <view class="action-sep"></view>
        <view class="action-btn" @tap.stop="goDetail(item.id)">
          <text class="action-icon gray">📄</text>
          <text class="action-text action-text--gray">查看记录</text>
        </view>
      </view>
    </view>

    <view v-if="myPageList.length === 0" class="empty-state">
      <text class="empty-icon">📋</text>
      <text class="empty-text">暂无线索数据</text>
    </view>

    <view class="bottom-spacer"></view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="bar-btn bar-btn--ghost" @tap="goAdd">客资录入</view>
      <view class="bar-btn bar-btn--primary" @tap="goOrder">订单管理</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { fetchCkCustomerPage, fetchCkStatistics } from '../../../api.js'

const dateTabs = [
  { label: '全部', value: 'all' },
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
]

const keyword = ref('')
const pageSize = 4
const pageNum = ref(1)
const types = ref(0)
const myPageList = ref([])
const dateFilterType = ref('all')
const startTime = ref('')
const endTime = ref('')
const startTimeLabel = ref('')
const endTimeLabel = ref('')
const statistics = ref({})

/**
 * 格式化日期为起止时间字符串。
 *
 * @param {Date} date 日期对象
 * @param {boolean} isEnd 是否作为结束时间
 * @returns {string} 完整时间字符串
 */
function formatDate(date, isEnd) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d} ${isEnd ? '23:59:59' : '00:00:00'}`
}

/**
 * 根据快捷时间类型计算起止时间范围。
 *
 * @param {'all' | 'today' | 'week' | 'month'} type 快捷时间类型
 * @returns {{ start: string, end: string }} 起止时间
 */
function getDateRange(type) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const day = now.getDate()
  if (type === 'today') {
    const today = new Date(year, month, day)
    return { start: formatDate(today, false), end: formatDate(today, true) }
  }
  if (type === 'week') {
    const dayOfWeek = now.getDay() || 7
    const monday = new Date(now)
    monday.setDate(now.getDate() - dayOfWeek + 1)
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    return { start: formatDate(monday, false), end: formatDate(sunday, true) }
  }
  if (type === 'month') {
    const start = new Date(year, month, 1)
    const end = new Date(year, month + 1, 0)
    return { start: formatDate(start, false), end: formatDate(end, true) }
  }
  return { start: '', end: '' }
}

/**
 * 加载顶部产康销售线索统计数据。
 */
async function loadStatistics() {
  const params = {}
  if (startTime.value) params.startTime = startTime.value
  if (endTime.value) params.endTime = endTime.value
  try {
    statistics.value = await fetchCkStatistics(params)
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 分页加载产康销售客资列表。
 */
async function loadList() {
  const params = { pageSize, pageNum: pageNum.value }
  if (startTime.value) params.startTime = startTime.value
  if (endTime.value) params.endTime = endTime.value
  if (keyword.value) params.keyword = keyword.value

  try {
    const res = await fetchCkCustomerPage(params)
    const rows = res.rows || []
    types.value = rows.length === pageSize ? 1 : 2
    myPageList.value = pageNum.value === 1 ? rows : myPageList.value.concat(rows)
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  }
}

/**
 * 切换快捷日期筛选。
 *
 * @param {'all' | 'today' | 'week' | 'month'} type 快捷时间类型
 */
function selectDateFilter(type) {
  const { start, end } = getDateRange(type)
  dateFilterType.value = type
  startTime.value = start
  endTime.value = end
  startTimeLabel.value = start ? start.slice(0, 10) : ''
  endTimeLabel.value = end ? end.slice(0, 10) : ''
  pageNum.value = 1
  myPageList.value = []
  loadList()
  loadStatistics()
}

/**
 * 自定义开始日期选择。
 *
 * @param {any} e picker change 事件
 */
function handleStartTimeChange(e) {
  startTimeLabel.value = e.detail.value
  startTime.value = `${e.detail.value} 00:00:00`
  dateFilterType.value = 'custom'
  pageNum.value = 1
  myPageList.value = []
  loadList()
  loadStatistics()
}

/**
 * 自定义结束日期选择。
 *
 * @param {any} e picker change 事件
 */
function handleEndTimeChange(e) {
  endTimeLabel.value = e.detail.value
  endTime.value = `${e.detail.value} 23:59:59`
  dateFilterType.value = 'custom'
  pageNum.value = 1
  myPageList.value = []
  loadList()
  loadStatistics()
}

/**
 * 清空开始日期筛选。
 */
function clearStartTime() {
  startTime.value = ''
  startTimeLabel.value = ''
  dateFilterType.value = 'custom'
  pageNum.value = 1
  myPageList.value = []
  loadList()
  loadStatistics()
}

/**
 * 清空结束日期筛选。
 */
function clearEndTime() {
  endTime.value = ''
  endTimeLabel.value = ''
  dateFilterType.value = 'custom'
  pageNum.value = 1
  myPageList.value = []
  loadList()
  loadStatistics()
}

/**
 * 关键字搜索刷新列表。
 */
function handleSearch() {
  pageNum.value = 1
  myPageList.value = []
  loadList()
}

/**
 * 清空关键字并刷新列表。
 */
function handleClear() {
  keyword.value = ''
  handleSearch()
}

/**
 * 跳转客资录入页。
 */
function goAdd() {
  uni.navigateTo({ url: '/sub-pages/partumcare-sub/partumcare/salesSection/add/index' })
}

/**
 * 跳转产康订单管理页。
 */
function goOrder() {
  uni.navigateTo({ url: '/sub-pages/partumcare-sub/partumcare/salesSection/order/index' })
}

/**
 * 拨打客户电话。
 *
 * @param {string} tel 客户手机号
 */
function callCustomer(tel) {
  if (!tel) return
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

/**
 * 请求订阅消息并跳转创建/修改事项提醒页。
 *
 * @param {Record<string, any>} item 客户数据项
 */
function goRemind(item) {
  const url = `/sub-pages/partumcare-sub/partumcare/salesSection/remind/index?customerId=${item.id}&reminderId=${item.reminderId || ''}`
  // #ifdef MP-WEIXIN
  uni.requestSubscribeMessage({
    tmplIds: ['WRSJ6awVT1nZQINDmDgy2IyECMOFHpdqEi9NJNU0PnI'],
    complete: () => {
      uni.navigateTo({ url })
    },
  })
  // #endif
  // #ifndef MP-WEIXIN
  uni.navigateTo({ url })
  // #endif
}

/**
 * 跳转产康客户详情页。
 *
 * @param {string | number} id 客户 ID
 */
function goDetail(id) {
  uni.navigateTo({
    url: `/sub-pages/partumcare-sub/partumcare/salesSection/details/index?id=${id}`,
  })
}

/**
 * 跳转产康写跟进页面。
 *
 * @param {string | number} id 客户 ID
 */
function goFollowUp(id) {
  uni.navigateTo({
    url: `/sub-pages/partumcare-sub/partumcare/salesSection/followUp/index?id=${id}`,
  })
}

onShow(() => {
  pageNum.value = 1
  myPageList.value = []
  loadList()
  loadStatistics()
})

onReachBottom(() => {
  if (types.value === 1) {
    pageNum.value += 1
    loadList()
  }
})
</script>

<style scoped lang="scss">
page {
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
  min-height: 100vh;
}
.page {
  padding: 24rpx 24rpx 0;
  min-height: 100vh;
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
  box-sizing: border-box;
}
.stats-card {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  border-radius: 24rpx;
  padding: 32rpx 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 8rpx 24rpx rgba(63, 111, 255, 0.25);
}
.stats-title {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 24rpx;
  font-weight: 500;
}
.stats-row {
  display: flex;
  align-items: center;
}
.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}
.stat-num {
  font-size: 44rpx;
  font-weight: 700;
  color: #fff;
  line-height: 1;
}
.stat-deal {
  color: #a5f3d0;
}
.stat-amount {
  color: #fde68a;
  font-size: 36rpx;
}
.stat-label {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
}
.stat-divider {
  width: 1rpx;
  height: 48rpx;
  background: rgba(255, 255, 255, 0.25);
}
.search-wrap {
  background: #fff;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  padding: 12rpx 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}
.search-box {
  display: flex;
  align-items: center;
  background: #f7f8fa;
  border-radius: 999rpx;
  padding: 10rpx 20rpx;
}
.search-icon {
  font-size: 26rpx;
  margin-right: 12rpx;
}
.search-input {
  flex: 1;
  height: 44rpx;
  line-height: 44rpx;
  font-size: 28rpx;
  color: #333;
}
.clear-btn {
  font-size: 34rpx;
  color: #999;
  padding: 0 8rpx;
}
.filter-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}
.quick-btns {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.quick-btn {
  padding: 10rpx 28rpx;
  background: #f5f6f8;
  border: 1rpx solid transparent;
  border-radius: 30rpx;
  color: #666;
  font-size: 26rpx;
  text-align: center;
}
.quick-btn.active {
  background: #eef2ff;
  border-color: #3f6fff;
  color: #3f6fff;
  font-weight: 600;
}
.date-pickers {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.picker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f7f8fa;
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  box-sizing: border-box;
}
.picker-label {
  font-size: 26rpx;
  color: #333;
  font-weight: 500;
  flex-shrink: 0;
}
.picker-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
}
.picker-text {
  font-size: 26rpx;
  color: #333;
}
.picker-text.placeholder {
  color: #c0c4cc;
}
.clear-date {
  font-size: 32rpx;
  color: #999;
  padding: 0 6rpx;
}
.arrow-down {
  font-size: 24rpx;
  color: #c0c4cc;
}
.customer-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}
.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}
.customer-info {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
}
.customer-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a1a2e;
}
.customer-tel {
  font-size: 26rpx;
  color: #94a3b8;
}
.follow-btn {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  font-size: 24rpx;
  padding: 10rpx 28rpx;
  border-radius: 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(63, 111, 255, 0.3);
}
.source-row {
  margin-bottom: 20rpx;
}
.source-tag {
  display: inline-block;
  font-size: 22rpx;
  color: #64748b;
  background: #f1f5f9;
  border-radius: 6rpx;
  padding: 4rpx 16rpx;
}
.divider {
  width: 100%;
  height: 1rpx;
  background: #f1f5f9;
  margin-bottom: 20rpx;
}
.action-row {
  display: flex;
  align-items: center;
  justify-content: space-around;
}
.action-btn {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 20rpx;
}
.action-icon {
  font-size: 28rpx;
}
.action-sep {
  width: 1rpx;
  height: 36rpx;
  background: #f1f5f9;
}
.action-text {
  font-size: 26rpx;
}
.action-text--blue {
  color: #3f6fff;
}
.action-text--red {
  color: #f84343;
}
.action-text--gray {
  color: #64748b;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 120rpx;
  gap: 20rpx;
}
.empty-icon {
  font-size: 80rpx;
}
.empty-text {
  font-size: 30rpx;
  color: #94a3b8;
}
.bottom-spacer {
  height: 160rpx;
}
.bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.06);
  z-index: 100;
}
.bar-btn {
  flex: 1;
  height: 84rpx;
  border-radius: 42rpx;
  font-size: 30rpx;
  font-weight: 500;
  text-align: center;
  line-height: 84rpx;
}
.bar-btn--ghost {
  background: #eef2ff;
  color: #3f6fff;
}
.bar-btn--primary {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  box-shadow: 0 6rpx 20rpx rgba(63, 111, 255, 0.3);
}
</style>
