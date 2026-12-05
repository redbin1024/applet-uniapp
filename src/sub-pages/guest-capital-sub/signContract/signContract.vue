<template>
  <page-meta :page-style="drawerVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="page-container">
    <scroll-view class="tab-bar-wrap" scroll-x>
      <view class="tab-bar">
        <view
          v-for="item in tabList"
          :key="item.index"
          class="tab-item"
          :class="{ 'tab-item-active': item.index === tabIndex }"
          @tap="switchTab(item.index)"
        >
          {{ item.name }}
          <view v-if="item.index === tabIndex" class="tab-active-line"></view>
        </view>
      </view>
    </scroll-view>

    <view class="main-content">
      <view class="search-filter-bar">
        <view class="search-bar">
          <view class="icon-svg icon-search search-icon"></view>
          <input
            v-model="keyword"
            class="search-input"
            type="text"
            placeholder="搜索客户姓名或手机号"
            placeholder-class="search-placeholder"
            @confirm="handleSearch"
          />
          <view class="search-btn" @tap="handleSearch">搜索</view>
        </view>
        <view class="filter-btn" @tap="openDrawer">
          <view class="icon-svg icon-sliders"></view>
          <text class="filter-btn-text">筛选</text>
        </view>
      </view>

      <view class="contract-list">
        <view
          v-for="(item, index) in list"
          :key="item.id || index"
          class="contract-card"
          @tap="openSignDetail(item.id)"
        >
          <view class="payment-badge" :class="paymentBadgeClass(item.actualPaymentType)">
            {{ paymentStatusText(item.actualPaymentType) }}
          </view>

          <view class="card-header">
            <view class="avatar-wrap">
              <view class="icon-svg icon-user card-avatar-icon"></view>
            </view>
            <view class="customer-info">
              <view class="customer-name-row">
                <text class="customer-name">{{ item.customerName }}</text>
                <text class="customer-tel">{{ item.tel }}</text>
              </view>
              <view
                v-if="Number(item.actualPaymentType) === 0 || Number(item.actualPaymentType) === 1"
                class="payment-type-tag"
                :class="Number(item.actualPaymentType) === 0 ? 'type-deposit' : 'type-contract'"
              >
                {{ Number(item.actualPaymentType) === 0 ? '定' : '合' }}
              </view>
            </view>
          </view>

          <view class="card-divider"></view>

          <view class="card-info-grid">
            <view class="info-row">
              <view class="info-item">
                <view class="icon-svg icon-dollar info-icon"></view>
                <text class="info-label">实收：</text>
                <text class="info-value amount-value">{{ item.paymentAmount }}元</text>
              </view>
              <view class="info-item">
                <view class="icon-svg icon-user-small info-icon"></view>
                <text class="info-label">签约人：</text>
                <text class="info-value">{{ item.salesName }}</text>
              </view>
            </view>
            <view class="info-row">
              <view class="info-item info-item-full">
                <view class="icon-svg icon-package info-icon"></view>
                <text class="info-label">套餐：</text>
                <text class="info-value info-package">{{ item.packageName }}</text>
              </view>
            </view>
            <view class="info-row">
              <view class="info-item">
                <view class="icon-svg icon-clock info-icon"></view>
                <text class="info-label">签约：</text>
                <text class="info-value">{{ item.contractSignDate }}</text>
              </view>
              <view class="info-item">
                <view class="icon-svg icon-calendar info-icon"></view>
                <text class="info-label">开始：</text>
                <text class="info-value">{{ item.serviceStartDate }}</text>
              </view>
            </view>
          </view>

          <view class="card-footer">
            <view class="detail-btn" @tap.stop="openSignDetail(item.id)">
              <view class="icon-svg icon-eye detail-icon"></view>
              <text>查看详情</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="!hasMore" class="load-tip">
        <view class="icon-svg icon-check-all load-icon"></view>
        <text>没有更多数据了</text>
      </view>
      <view v-else-if="loading" class="load-tip load-tip-ing">
        <text>努力加载中…</text>
      </view>
    </view>

    <view v-if="drawerVisible" class="drawer-mask" @tap="closeDrawer"></view>
    <view v-if="drawerVisible" class="filter-drawer">
      <view class="drawer-header">
        <view class="drawer-line left-line"></view>
        <text class="drawer-title">全部筛选</text>
        <view class="drawer-line right-line"></view>
      </view>

      <view class="drawer-section">
        <text class="drawer-section-label">负责人</text>
        <view class="chip-list">
          <view
            v-for="(item, index) in chargeList"
            :key="item.userId || index"
            class="chip"
            :class="{ 'chip-active': chargeIndex === index }"
            @tap="selectCharge(index, item.userId)"
          >
            {{ item.name }}
          </view>
        </view>
      </view>

      <view class="drawer-section">
        <text class="drawer-section-label">套餐</text>
        <view class="chip-list">
          <view
            v-for="(item, index) in setMealList"
            :key="item.packageId || index"
            class="chip"
            :class="{ 'chip-active': setMealIndex === index }"
            @tap="selectPackage(index, item.packageId)"
          >
            {{ item.packageName }}
          </view>
        </view>
      </view>

      <view class="drawer-section">
        <text class="drawer-section-label">签约时间</text>
        <view class="chip-list">
          <view
            v-for="(item, index) in dateList"
            :key="item.dateType"
            class="chip"
            :class="{ 'chip-active': dateIndex === index }"
            @tap="selectDatePreset(index, item.dateType)"
          >
            {{ item.name }}
          </view>
        </view>
        <view class="date-range">
          <view class="date-picker-wrap">
            <picker mode="date" :value="date1" @change="handleStartDateChange">
              <view class="date-picker-inner">
                <view class="icon-svg icon-calendar date-cal-icon"></view>
                <text class="date-picker-text">{{ date1 || '开始日期' }}</text>
              </view>
            </picker>
          </view>
          <text class="date-range-sep">—</text>
          <view class="date-picker-wrap">
            <picker mode="date" :value="date2" @change="handleEndDateChange">
              <view class="date-picker-inner">
                <view class="icon-svg icon-calendar date-cal-icon"></view>
                <text class="date-picker-text">{{ date2 || '结束日期' }}</text>
              </view>
            </picker>
          </view>
        </view>
      </view>

      <view class="drawer-section">
        <text class="drawer-section-label">入住状态</text>
        <view class="chip-list">
          <view
            v-for="(item, index) in statusList"
            :key="item.type"
            class="chip"
            :class="{ 'chip-active': statusIndex === index }"
            @tap="selectCheckinStatus(index, item.type)"
          >
            {{ item.name }}
          </view>
        </view>
      </view>

      <view class="drawer-placeholder"></view>
      <view class="drawer-footer">
        <view class="drawer-btn drawer-btn-reset" @tap="resetFilters">清空选择</view>
        <view class="drawer-btn drawer-btn-confirm" @tap="confirmFilters">确定</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { fetchContractPage, fetchPackageList, fetchSalesOptions } from '../api.js'

useShare()

const tabList = [
  { name: '已交定金', index: 0 },
  { name: '已交合同金', index: 1 },
  { name: '全部', index: -1 },
]
const statusList = [
  { name: '已入住', type: 1 },
  { name: '未入住', type: 0 },
]
const dateList = [
  { name: '一个月内', dateType: 1 },
  { name: '三个月内', dateType: 2 },
  { name: '半年内', dateType: 3 },
  { name: '一年内', dateType: 4 },
]

const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const list = ref([])

const tabIndex = ref(0)
const keyword = ref('')
const drawerVisible = ref(false)

const chargeList = ref([])
const setMealList = ref([])
const chargeIndex = ref(-1)
const setMealIndex = ref(-1)
const dateIndex = ref(-1)
const statusIndex = ref(-1)

const userId = ref('')
const packageId = ref('')
const dateType = ref('')
const checkinStatus = ref('')
const date1 = ref('')
const date2 = ref('')

/**
 * 返回支付类型徽章样式类名。
 *
 * @param {number | string} type 支付类型码
 * @returns {string} 徽章类名
 */
function paymentBadgeClass(type) {
  const num = Number(type)
  if (num === 0) return 'badge-deposit'
  if (num === 1) return 'badge-contract'
  if (num === 3) return 'badge-cancel'
  return 'badge-default'
}

/**
 * 返回支付类型对应的展示文本。
 *
 * @param {number | string} type 支付类型码
 * @returns {string} 支付状态文案
 */
function paymentStatusText(type) {
  const num = Number(type)
  if (num === 0) return '已交定金'
  if (num === 1) return '已交合同金'
  if (num === 3) return '已取消'
  return '--'
}

/**
 * 分页查询签约订单列表。
 *
 * @param {boolean} [reset=false] 是否重置回第一页
 */
async function loadContracts(reset = false) {
  if (loading.value) return
  if (reset) {
    pageNum.value = 1
    hasMore.value = true
  }
  loading.value = true
  try {
    const params = { pageSize, pageNum: pageNum.value }
    if (keyword.value.trim()) params.keyword = keyword.value.trim()
    if (tabIndex.value !== -1) params.actualPaymentType = tabIndex.value
    if (packageId.value) params.packageId = packageId.value
    if (userId.value) params.userId = userId.value
    if (checkinStatus.value !== '') params.checkinStatus = checkinStatus.value
    if (date1.value || date2.value) {
      params.dateType = 5
      if (date1.value) params.startDate = date1.value
      if (date2.value) params.endDate = date2.value
    } else if (dateType.value) {
      params.dateType = dateType.value
    }
    const { rows } = await fetchContractPage(params)
    list.value = pageNum.value === 1 ? rows : list.value.concat(rows)
    hasMore.value = rows.length >= pageSize
  } catch (error) {
    uni.showToast({ title: error?.message || '获取订单列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 加载筛选抽屉所需的套餐与负责人列表。
 */
async function loadFilterOptions() {
  try {
    const [packages, sales] = await Promise.all([fetchPackageList(), fetchSalesOptions()])
    setMealList.value = packages
    chargeList.value = sales
  } catch {}
}

/**
 * 切换顶部支付类型选项卡。
 *
 * @param {number} index 选项卡值
 */
function switchTab(index) {
  tabIndex.value = index
  list.value = []
  loadContracts(true)
}

/**
 * 执行关键字搜索。
 */
function handleSearch() {
  loadContracts(true)
}

/**
 * 打开右侧高级筛选抽屉。
 */
function openDrawer() {
  drawerVisible.value = true
}

/**
 * 关闭右侧高级筛选抽屉。
 */
function closeDrawer() {
  drawerVisible.value = false
}

/**
 * 选择负责人筛选项。
 *
 * @param {number} index 下标
 * @param {string} id 员工 ID
 */
function selectCharge(index, id) {
  chargeIndex.value = index
  userId.value = id
}

/**
 * 选择套餐筛选项。
 *
 * @param {number} index 下标
 * @param {string} id 套餐 ID
 */
function selectPackage(index, id) {
  setMealIndex.value = index
  packageId.value = id
}

/**
 * 选择快捷签约时间段筛选项。
 *
 * @param {number} index 下标
 * @param {number} type 周期类型码
 */
function selectDatePreset(index, type) {
  dateIndex.value = index
  dateType.value = type
}

/**
 * 选择入住状态筛选项。
 *
 * @param {number} index 下标
 * @param {number} type 入住状态值
 */
function selectCheckinStatus(index, type) {
  statusIndex.value = index
  checkinStatus.value = type
}

/**
 * 更新自定义开始日期。
 *
 * @param {{ detail: { value: string } }} event 日期选择事件
 */
function handleStartDateChange(event) {
  date1.value = event.detail.value
}

/**
 * 更新自定义结束日期。
 *
 * @param {{ detail: { value: string } }} event 日期选择事件
 */
function handleEndDateChange(event) {
  date2.value = event.detail.value
}

/**
 * 清空抽屉中全部已选条件并刷新订单列表。
 */
function resetFilters() {
  statusIndex.value = -1
  dateIndex.value = -1
  chargeIndex.value = -1
  setMealIndex.value = -1
  date1.value = ''
  date2.value = ''
  checkinStatus.value = ''
  dateType.value = ''
  userId.value = ''
  packageId.value = ''
  loadContracts(true)
}

/**
 * 确认筛选条件、关闭抽屉并重新加载订单列表。
 */
function confirmFilters() {
  drawerVisible.value = false
  loadContracts(true)
}

/**
 * 跳转查看签约订单详情页。
 *
 * @param {string} id 订单 ID
 */
function openSignDetail(id) {
  if (!id) return
  uni.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/signDetails/index?id=${id}` })
}

onShow(() => {
  loadContracts(true)
  loadFilterOptions()
})

onReachBottom(() => {
  if (!hasMore.value || loading.value) return
  pageNum.value += 1
  loadContracts(false)
})
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background: #eff6ff;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.tab-bar-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1rpx solid rgba(243, 244, 246, 0.6);
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.tab-bar {
  display: inline-flex;
  padding: 0 24rpx;
  white-space: nowrap;
}

.tab-item {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 28rpx 32rpx 24rpx;
  font-size: 30rpx;
  color: #9ca3af;
  font-weight: 500;
}

.tab-item-active {
  color: #2563eb;
  font-weight: 700;
}

.tab-active-line {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 48rpx;
  height: 4rpx;
  border-radius: 100rpx;
  background: linear-gradient(to right, #3b82f6, #6366f1);
}

.main-content {
  padding: 132rpx 32rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.search-filter-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12rpx;
  background: #ffffff;
  border-radius: 100rpx;
  padding: 10rpx 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid rgba(243, 244, 246, 0.9);
}

.search-icon {
  background-color: #9ca3af;
}

.search-input {
  flex: 1;
  height: 64rpx;
  line-height: 64rpx;
  font-size: 28rpx;
  color: #374151;
}

.search-placeholder {
  color: #9ca3af;
}

.search-btn {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 600;
  padding: 10rpx 24rpx;
  border-radius: 100rpx;
  flex-shrink: 0;
}

.filter-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 14rpx 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  flex-shrink: 0;
  width: 80rpx;
}

.filter-btn .icon-svg {
  background-color: #6366f1;
  width: 34rpx;
  height: 34rpx;
}

.filter-btn-text {
  font-size: 22rpx;
  color: #6366f1;
  font-weight: 500;
}

.contract-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.contract-card {
  position: relative;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 28rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.payment-badge {
  position: absolute;
  top: 0;
  right: 0;
  font-size: 22rpx;
  font-weight: 500;
  padding: 10rpx 24rpx;
  border-radius: 0 24rpx 0 16rpx;
}

.badge-deposit {
  background: linear-gradient(135deg, #fcd34d, #f59e0b);
  color: #ffffff;
}

.badge-contract {
  background: linear-gradient(135deg, #6ee7b7, #059669);
  color: #ffffff;
}

.badge-cancel,
.badge-default {
  background: #f3f4f6;
  color: #9ca3af;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding-right: 140rpx;
  margin-bottom: 24rpx;
}

.avatar-wrap {
  width: 76rpx;
  height: 76rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-avatar-icon {
  width: 38rpx;
  height: 38rpx;
  background-color: #4f46e5;
}

.customer-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.customer-name-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-wrap: wrap;
}

.customer-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
}

.customer-tel {
  font-size: 26rpx;
  color: #9ca3af;
}

.payment-type-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40rpx;
  height: 40rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #ffffff;
}

.type-deposit {
  background: linear-gradient(135deg, #fb923c, #ea580c);
}

.type-contract {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
}

.card-divider {
  height: 1rpx;
  background: #f3f4f6;
  margin-bottom: 24rpx;
}

.card-info-grid {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.info-row {
  display: flex;
  gap: 16rpx;
}

.info-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}

.info-item-full {
  flex: 2;
}

.info-icon {
  width: 26rpx;
  height: 26rpx;
  background-color: #9ca3af;
}

.info-label {
  font-size: 24rpx;
  color: #9ca3af;
  flex-shrink: 0;
}

.info-value {
  font-size: 26rpx;
  color: #374151;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.amount-value {
  color: #059669;
  font-weight: 700;
}

.info-package {
  color: #2563eb;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
}

.detail-btn {
  display: flex;
  align-items: center;
  gap: 10rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 500;
  padding: 14rpx 32rpx;
  border-radius: 100rpx;
  box-shadow: 0 4rpx 12rpx rgba(59, 130, 246, 0.3);
}

.detail-icon {
  width: 28rpx;
  height: 28rpx;
  background-color: #ffffff;
}

.load-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  padding: 24rpx 0 40rpx;
  font-size: 26rpx;
  color: #94a3b8;
}

.load-tip-ing {
  color: #3b82f6;
}

.load-icon {
  background-color: #94a3b8;
  width: 28rpx;
  height: 28rpx;
}

.drawer-mask {
  position: fixed;
  z-index: 99;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
}

.filter-drawer {
  position: fixed;
  z-index: 999;
  top: 0;
  right: 0;
  width: 78%;
  height: 100%;
  background: #ffffff;
  border-top-left-radius: 24rpx;
  border-bottom-left-radius: 24rpx;
  box-shadow: -8rpx 0 40rpx rgba(0, 0, 0, 0.12);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  padding: 48rpx 32rpx 32rpx;
  flex-shrink: 0;
}

.drawer-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
}

.drawer-line {
  flex: 1;
  height: 2rpx;
  border-radius: 100rpx;
}

.left-line {
  background: linear-gradient(to left, #e0e7ff, transparent);
}

.right-line {
  background: linear-gradient(to right, #e0e7ff, transparent);
}

.drawer-section {
  padding: 0 32rpx 32rpx;
  border-bottom: 1rpx solid #f3f4f6;
  margin-bottom: 8rpx;
}

.drawer-section-label {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #374151;
  margin-bottom: 20rpx;
  padding-top: 24rpx;
}

.chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.chip {
  padding: 14rpx 28rpx;
  background: #f3f4f6;
  color: #6b7280;
  font-size: 26rpx;
  font-weight: 500;
  border-radius: 100rpx;
  border: 2rpx solid transparent;
}

.chip-active {
  background: #eff6ff;
  color: #2563eb;
  border-color: #bfdbfe;
  font-weight: 600;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 20rpx;
}

.date-picker-wrap {
  flex: 1;
}

.date-picker-inner {
  display: flex;
  align-items: center;
  gap: 10rpx;
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  border-radius: 16rpx;
  padding: 16rpx 20rpx;
}

.date-cal-icon {
  width: 28rpx;
  height: 28rpx;
  background-color: #9ca3af;
}

.date-picker-text {
  font-size: 24rpx;
  color: #374151;
}

.date-range-sep {
  font-size: 28rpx;
  color: #d1d5db;
}

.drawer-placeholder {
  flex: 1;
  min-height: 120rpx;
}

.drawer-footer {
  position: sticky;
  bottom: 0;
  display: flex;
  gap: 20rpx;
  padding: 20rpx 32rpx calc(36rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  border-top: 1rpx solid #f3f4f6;
}

.drawer-btn {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 600;
  border-radius: 100rpx;
}

.drawer-btn-reset {
  background: #f3f4f6;
  color: #6b7280;
  border: 2rpx solid #e5e7eb;
}

.drawer-btn-confirm {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.35);
}

.icon-svg {
  width: 32rpx;
  height: 32rpx;
  background-color: currentColor;
  -webkit-mask-size: cover;
  mask-size: cover;
  display: inline-block;
  flex-shrink: 0;
}

.icon-search {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cline x1='21' y1='21' x2='16.65' y2='16.65'/%3E%3C/svg%3E");
}

.icon-sliders {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='4' y1='21' x2='4' y2='14'/%3E%3Cline x1='4' y1='10' x2='4' y2='3'/%3E%3Cline x1='12' y1='21' x2='12' y2='12'/%3E%3Cline x1='12' y1='8' x2='12' y2='3'/%3E%3Cline x1='20' y1='21' x2='20' y2='16'/%3E%3Cline x1='20' y1='12' x2='20' y2='3'/%3E%3Cline x1='1' y1='14' x2='7' y2='14'/%3E%3Cline x1='9' y1='8' x2='15' y2='8'/%3E%3Cline x1='17' y1='16' x2='23' y2='16'/%3E%3C/svg%3E");
}

.icon-user,
.icon-user-small {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E");
}

.icon-dollar {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='12' y1='1' x2='12' y2='23'/%3E%3Cpath d='M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'/%3E%3C/svg%3E");
}

.icon-package {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='16.5' y1='9.4' x2='7.5' y2='4.21'/%3E%3Cpath d='M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z'/%3E%3Cpolyline points='3.27 6.96 12 12.01 20.73 6.96'/%3E%3Cline x1='12' y1='22.08' x2='12' y2='12'/%3E%3C/svg%3E");
}

.icon-clock {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpolyline points='12 6 12 12 16 14'/%3E%3C/svg%3E");
}

.icon-calendar {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='18' x='3' y='4' rx='2' ry='2'/%3E%3Cline x1='16' x2='16' y1='2' y2='6'/%3E%3Cline x1='8' x2='8' y1='2' y2='6'/%3E%3Cline x1='3' x2='21' y1='10' y2='10'/%3E%3C/svg%3E");
}

.icon-eye {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'/%3E%3Ccircle cx='12' cy='12' r='3'/%3E%3C/svg%3E");
}

.icon-check-all {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'/%3E%3C/svg%3E");
}
</style>
