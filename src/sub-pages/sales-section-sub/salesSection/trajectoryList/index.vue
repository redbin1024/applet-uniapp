<template>
  <PageNavigation background="#ffffff" color="black" title="客户轨迹列表" :back="true" />

  <view class="container">
    <!-- 搜索与筛选区 -->
    <view class="search-filter-section" :style="{ top: navTotalHeight + 'px' }">
      <view class="search-bar">
        <view class="search-input-wrap">
          <view class="icon-svg icon-search"></view>
          <input
            v-model="keyword"
            type="text"
            placeholder="搜索客户姓名/手机号"
            class="search-input"
            @confirm="handleSearch"
          />
          <view v-if="keyword" class="clear-btn" @tap="handleClearSearch">
            <view class="icon-svg icon-x"></view>
          </view>
        </view>
        <view class="search-btn" @tap="handleSearch">搜索</view>
      </view>

      <view class="filter-row">
        <picker mode="date" :value="startTime" @change="handleStartDateChange">
          <view class="filter-picker">
            <text class="filter-picker-label">起:</text>
            <text class="filter-picker-val">{{ startTime || '请选择' }}</text>
            <view class="icon-svg icon-chevron-down"></view>
          </view>
        </picker>

        <picker mode="date" :value="endTime" @change="handleEndDateChange">
          <view class="filter-picker">
            <text class="filter-picker-label">止:</text>
            <text class="filter-picker-val">{{ endTime || '请选择' }}</text>
            <view class="icon-svg icon-chevron-down"></view>
          </view>
        </picker>

        <picker
          v-if="!isSalesRole"
          mode="selector"
          :value="salesIndex"
          :range="salesList"
          range-key="name"
          @change="handleSalesChange"
        >
          <view class="filter-picker filter-sales">
            <text class="filter-picker-val">{{ salesList[salesIndex] ? salesList[salesIndex].name : '全部跟进人' }}</text>
            <view class="icon-svg icon-chevron-down"></view>
          </view>
        </picker>
      </view>
    </view>

    <!-- 列表区 -->
    <scroll-view class="list-scroll" scroll-y>
      <view v-if="list.length > 0" class="customer-list">
        <view
          v-for="item in list"
          :key="item.customerId"
          class="customer-card"
          @tap="openTrajectoryDetail(item.customerId)"
        >
          <view class="card-header">
            <view class="user-info">
              <view class="avatar-wrapper">
                <view class="icon-svg icon-user"></view>
              </view>
              <view class="name-phone">
                <text class="name">{{ item.name }}</text>
                <text class="phone">{{ item.tel }}</text>
              </view>
            </view>
            <view class="count-badge">
              <text class="count-num">{{ item.trackCount }}</text>
              <text class="count-unit">次访问</text>
            </view>
          </view>

          <view class="track-details">
            <view class="detail-item">
              <text class="label">最近页面：</text>
              <view class="module-wrapper">
                <view class="module-badge" :class="item.lastTrackModule">
                  {{ formatModuleLabel(item.lastTrackModule) }}
                </view>
                <text class="page-title">{{ item.lastTrackPageTitle }}</text>
              </view>
            </view>

            <view class="detail-item">
              <text class="label">访问时间：</text>
              <text class="time">{{ item.lastTrackTime }}</text>
            </view>

            <view v-if="item.followerName" class="detail-item">
              <text class="label">跟进人：</text>
              <text class="follower">{{ item.followerName }}</text>
            </view>
          </view>

          <view class="card-footer">
            <text class="action-hint">查看行为分析</text>
            <view class="icon-svg icon-arrow-right"></view>
          </view>
        </view>

        <view v-if="loading" class="loading-status"><text>加载中...</text></view>
        <view v-if="!hasMore && !loading" class="loading-status"><text>没有更多数据了</text></view>
      </view>

      <view v-else-if="!loading" class="empty-state">
        <image
          src="http://cdn.xiaodingdang1.com/2024/11/29/51a2818c5f7f43f3b10068cda58d9e90.png"
          class="empty-img"
        />
        <text class="empty-text">该日期范围内暂无客户轨迹</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import { useNavigationMetrics } from '../../../../composables/useNavigationMetrics.js'
import { fetchSalesOptions, fetchTrajectoryPage } from '../../api.js'
import { useSessionStore } from '../../../../stores/session.js'

const { totalHeight: navTotalHeight } = useNavigationMetrics()

const MODULE_LABELS = {
  room: '月子套房',
  community: '社区',
  meal: '膳食',
  recovery: '产后康复',
  review: '评价',
  staff: '护理团队',
  diary: '服务笔记',
}

const isSalesRole = ref(false)
const keyword = ref('')
const startTime = ref('')
const endTime = ref('')
const followerId = ref('')
const salesList = ref([{ name: '全部跟进人', userId: '' }])
const salesIndex = ref(0)

const pageNum = ref(1)
const pageSize = 10
const list = ref([])
const loading = ref(false)
const hasMore = ref(true)

/**
 * 格式化日期为 YYYY-MM-DD。
 *
 * @param {Date} date 日期对象
 * @returns {string} 日期字符串
 */
function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * 将模块编码转换为中文标签名称。
 *
 * @param {string} mod 模块编码
 * @returns {string} 中文标签
 */
function formatModuleLabel(mod) {
  return MODULE_LABELS[mod] || '其他'
}

/**
 * 加载跟进销售员下拉选项列表。
 *
 * @returns {Promise<void>}
 */
async function loadSalesOptions() {
  try {
    const res = await fetchSalesOptions()
    salesList.value = [{ name: '全部跟进人', userId: '' }, ...res]
  } catch (err) {
    // 忽略次要筛选加载失败
  }
}

/**
 * 分页查询客户轨迹列表。
 *
 * @param {boolean} [isRefresh=false] 是否重置为第一页刷新
 * @returns {Promise<void>}
 */
async function loadTrajectoryList(isRefresh = false) {
  if (loading.value) return
  loading.value = true

  if (isRefresh) {
    pageNum.value = 1
    list.value = []
    hasMore.value = true
  }

  const params = {
    pageNum: pageNum.value,
    pageSize,
  }
  if (keyword.value) params.keyword = keyword.value
  if (startTime.value) params.startTime = startTime.value
  if (endTime.value) params.endTime = endTime.value
  if (followerId.value) params.followerId = followerId.value

  try {
    const { rows } = await fetchTrajectoryPage(params)
    list.value = isRefresh ? rows : list.value.concat(rows)
    hasMore.value = rows.length === pageSize
    pageNum.value += 1
  } catch (err) {
    uni.showToast({ title: err?.message || '数据加载失败', icon: 'none' })
  } finally {
    loading.value = false
    uni.stopPullDownRefresh()
  }
}

/**
 * 触发关键字搜索。
 *
 * @returns {void}
 */
function handleSearch() {
  loadTrajectoryList(true)
}

/**
 * 清空搜索关键字并重新加载列表。
 *
 * @returns {void}
 */
function handleClearSearch() {
  keyword.value = ''
  loadTrajectoryList(true)
}

/**
 * 变更开始日期筛选。
 *
 * @param {{ detail: { value: string } }} e 日期选择事件
 * @returns {void}
 */
function handleStartDateChange(e) {
  startTime.value = e.detail.value
  loadTrajectoryList(true)
}

/**
 * 变更结束日期筛选。
 *
 * @param {{ detail: { value: string } }} e 日期选择事件
 * @returns {void}
 */
function handleEndDateChange(e) {
  endTime.value = e.detail.value
  loadTrajectoryList(true)
}

/**
 * 变更跟进销售员筛选。
 *
 * @param {{ detail: { value: string | number } }} e 选择器事件
 * @returns {void}
 */
function handleSalesChange(e) {
  const idx = Number(e.detail.value)
  const sale = salesList.value[idx]
  salesIndex.value = idx
  followerId.value = (sale && sale.userId) || ''
  loadTrajectoryList(true)
}

/**
 * 点击轨迹卡片进入客户轨迹详情分析页。
 *
 * @param {string} customerId 客户 ID
 * @returns {void}
 */
function openTrajectoryDetail(customerId) {
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/trajectoryDetail/index?customerId=${customerId}`,
  })
}

onLoad(() => {
  const session = useSessionStore()
  const roleCode = session.role
  isSalesRole.value = roleCode === 'SALES'
  const today = formatDate(new Date())
  startTime.value = today
  endTime.value = today

  if (!isSalesRole.value) {
    loadSalesOptions()
  } else {
    followerId.value = session.userId || ''
  }
  loadTrajectoryList(true)
})

onPullDownRefresh(() => {
  loadTrajectoryList(true)
})

onReachBottom(() => {
  if (hasMore.value && !loading.value) {
    loadTrajectoryList(false)
  }
})
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f4f7fc;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.search-filter-section {
  background: #ffffff;
  padding: 24rpx 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.02);
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.search-input-wrap {
  flex: 1;
  height: 76rpx;
  background: #f1f3f9;
  border-radius: 38rpx;
  display: flex;
  align-items: center;
  padding: 0 28rpx;
  box-sizing: border-box;
}

.search-input-wrap .icon-search {
  width: 32rpx;
  height: 32rpx;
  background-color: #9ca3af;
  margin-right: 16rpx;
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #1f2937;
  height: 76rpx;
  line-height: 76rpx;
}

.clear-btn {
  padding: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-btn .icon-x {
  width: 28rpx;
  height: 28rpx;
  background-color: #9ca3af;
}

.search-btn {
  font-size: 28rpx;
  font-weight: bold;
  color: #ffffff;
  background: linear-gradient(135deg, #3f6fff, #2b57de);
  padding: 0 32rpx;
  height: 76rpx;
  border-radius: 38rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(63, 111, 255, 0.2);
}

.filter-row {
  display: flex;
  gap: 16rpx;
  overflow-x: auto;
  padding-bottom: 4rpx;
}

.filter-picker {
  background: #f1f3f9;
  border-radius: 16rpx;
  padding: 12rpx 20rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
  white-space: nowrap;
}

.filter-picker-label {
  font-size: 24rpx;
  color: #9ca3af;
  font-weight: 500;
}

.filter-picker-val {
  font-size: 24rpx;
  color: #374151;
  font-weight: 600;
  max-width: 180rpx;
  overflow: hidden;
  text-overflow: ellipsis;
}

.filter-picker .icon-chevron-down {
  width: 24rpx;
  height: 24rpx;
  background-color: #6b7280;
}

.filter-sales {
  background: #e8eeff;
}

.filter-sales .filter-picker-val {
  color: #3f6fff;
}

.filter-sales .icon-chevron-down {
  background-color: #3f6fff;
}

.list-scroll {
  flex: 1;
}

.customer-list {
  padding: 24rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.customer-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 28rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.015);
  border: 1rpx solid rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.avatar-wrapper {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-wrapper .icon-user {
  width: 36rpx;
  height: 36rpx;
  background-color: #3f6fff;
}

.name-phone {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.name {
  font-size: 28rpx;
  font-weight: bold;
  color: #111827;
}

.phone {
  font-size: 24rpx;
  color: #6b7280;
}

.count-badge {
  background: #fff1f2;
  border-radius: 30rpx;
  padding: 8rpx 20rpx;
  display: flex;
  align-items: baseline;
  gap: 2rpx;
}

.count-num {
  font-size: 28rpx;
  font-weight: bold;
  color: #f43f5e;
}

.count-unit {
  font-size: 20rpx;
  color: #fb7185;
}

.track-details {
  border-top: 1rpx dashed #f1f3f9;
  padding-top: 16rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.detail-item {
  display: flex;
  align-items: flex-start;
  font-size: 24rpx;
  line-height: 36rpx;
}

.detail-item .label {
  color: #9ca3af;
  flex-shrink: 0;
  width: 120rpx;
}

.detail-item .time,
.detail-item .follower,
.detail-item .page-title {
  color: #4b5563;
  font-weight: 500;
}

.module-wrapper {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex: 1;
  min-width: 0;
}

.page-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.module-badge {
  font-size: 20rpx;
  font-weight: bold;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  white-space: nowrap;
  color: #4b5563;
  background: #f3f4f6;
}

.module-badge.room {
  color: #2563eb;
  background: #eff6ff;
}
.module-badge.community {
  color: #059669;
  background: #ecfdf5;
}
.module-badge.meal {
  color: #d97706;
  background: #fffbeb;
}
.module-badge.recovery {
  color: #7c3aed;
  background: #f5f3ff;
}
.module-badge.review {
  color: #0891b2;
  background: #ecfeff;
}
.module-badge.staff {
  color: #db2777;
  background: #fdf2f8;
}
.module-badge.diary {
  color: #dc2626;
  background: #fef2f2;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8rpx;
  border-top: 1rpx solid #f9fafb;
  padding-top: 16rpx;
}

.action-hint {
  font-size: 22rpx;
  color: #3f6fff;
  font-weight: bold;
}

.card-footer .icon-arrow-right {
  width: 24rpx;
  height: 24rpx;
  background-color: #3f6fff;
}

.loading-status {
  text-align: center;
  padding: 30rpx 0;
  font-size: 24rpx;
  color: #9ca3af;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 32rpx;
}

.empty-img {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 24rpx;
}

.empty-text {
  font-size: 26rpx;
  color: #9ca3af;
}

.icon-svg {
  background-color: currentColor;
  -webkit-mask-size: cover;
  mask-size: cover;
}

.icon-search {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cline x1='21' x2='16.65' y1='21' y2='16.65'/%3E%3C/svg%3E");
}

.icon-x {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='18' x2='6' y1='6' y2='18'/%3E%3Cline x1='6' x2='18' y1='6' y2='18'/%3E%3C/svg%3E");
}

.icon-chevron-down {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
}

.icon-user {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E");
}

.icon-arrow-right {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='5' x2='19' y1='12' y2='12'/%3E%3Cpolyline points='12 5 19 12 12 19'/%3E%3C/svg%3E");
}
</style>
