<template>
  <page-meta :page-style="showAssignModal ? 'overflow: hidden;' : ''"></page-meta>
  <view class="main">
    <view class="content_wrapper">
      <!-- 搜索框 -->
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
          <text v-if="keyword" class="clear-btn" @tap="clearKeyword">×</text>
        </view>
      </view>

      <!-- 日期筛选卡片 -->
      <view class="date-filter-section">
        <view class="filter-tabs">
          <view
            v-for="tab in dateTabs"
            :key="tab.value"
            class="filter-tab"
            :class="{ 'active-tab': dateFilterType === tab.value }"
            @tap="selectDateFilter(tab.value)"
          >
            {{ tab.label }}
          </view>
        </view>

        <view class="date-pickers">
          <picker mode="date" :value="startDateLabel" @change="handleStartDateChange">
            <view class="picker-row">
              <text class="picker-label">开始时间</text>
              <view class="picker-content">
                <text class="picker-text">{{ startDateLabel || '请选择' }}</text>
                <text class="arrow-down">⌄</text>
              </view>
            </view>
          </picker>

          <picker mode="date" :value="endDateLabel" @change="handleEndDateChange">
            <view class="picker-row">
              <text class="picker-label">结束时间</text>
              <view class="picker-content">
                <text class="picker-text">{{ endDateLabel || '请选择' }}</text>
                <text class="arrow-down">⌄</text>
              </view>
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 订单卡片列表 -->
    <view v-for="(item, index) in myPageList" :key="item.id || index" class="list">
      <view class="list1">
        <text class="listName">{{ item.customerName || '--' }}</text>
        <text class="listPhone">{{ item.customerTel || '--' }}</text>
      </view>
      <view class="list2">
        <text class="list2_2">实收金额</text>
        <text class="list2_3 amount">￥{{ item.actualAmount || '--' }}</text>
      </view>
      <view class="list2">
        <text class="list2_2">签约时间</text>
        <text class="list2_3">{{ item.createTime || '--' }}</text>
      </view>
      <view class="fgx"></view>
      <view class="presenter">
        <view class="presenter1" @tap.stop="goEditOrder(item.id)">修改</view>
        <view class="presenter1" @tap.stop="goViewOrder(item.id)">查看</view>
      </view>
    </view>

    <view v-if="myPageList.length === 0" class="empty-state">
      <text>暂无订单数据</text>
    </view>

    <view class="black"></view>

    <!-- 底部录入按钮 -->
    <view class="btn">
      <view class="btn1" @tap="goOrderEntry">录入订单</view>
    </view>

    <!-- 分配弹窗 -->
    <view v-if="showAssignModal" class="popup-box" @tap="closeAssignModal"></view>
    <view v-if="showAssignModal" class="info-center">
      <view class="row-info1">
        <view class="floorTitle">分配客户</view>
        <view class="floors_1">
          <view class="floors_2">员工姓名</view>
          <view class="floor">
            <picker
              mode="selector"
              :range="followerList"
              range-key="name"
              @change="handleStaffChange"
            >
              <view class="pickers">
                <text>{{ staffName || '请选择员工' }}</text>
                <text class="arrow-down">⌄</text>
              </view>
            </picker>
          </view>
        </view>
      </view>
      <view class="row-btn">
        <view class="left-btn" @tap="closeAssignModal">取消</view>
        <view class="right-btn" @tap="confirmAssign">确定</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import {
  allocateCustomer,
  fetchCkOrderPage,
  fetchSalesOptions,
  fetchSeasTotal,
} from '../../../api.js'

const dateTabs = [
  { label: '全部', value: 'all' },
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
]

const keyword = ref('')
const pageSize = 10
const pageNum = ref(1)
const types = ref(0)
const myPageList = ref([])
const dateFilterType = ref('all')
const startDate = ref('')
const endDate = ref('')
const startDateLabel = ref('')
const endDateLabel = ref('')

const followerList = ref([])
const showAssignModal = ref(false)
const staffName = ref('')
const userId = ref('')
const customerIds = ref([])

/**
 * 格式化日期为完整起止时间字符串。
 *
 * @param {Date} date 日期对象
 * @param {boolean} [isEnd=false] true 补 23:59:59，false 补 00:00:00
 * @returns {string} 日期时间字符串
 */
function formatDateTime(date, isEnd = false) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day} ${isEnd ? '23:59:59' : '00:00:00'}`
}

/**
 * 分页加载产康订单列表。
 */
async function loadList() {
  uni.showLoading({ title: '加载中' })
  const params = { pageSize, pageNum: pageNum.value }
  if (keyword.value) params.keyword = keyword.value
  if (startDate.value) params.startTime = startDate.value
  if (endDate.value) params.endTime = endDate.value

  try {
    const res = await fetchCkOrderPage(params)
    const rows = (res.rows || []).map((item) => ({ ...item, check: false }))
    types.value = rows.length === pageSize ? 1 : 2
    myPageList.value = pageNum.value === 1 ? rows : myPageList.value.concat(rows)
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 加载销售人员选项与公海统计数据。
 */
async function loadMeta() {
  try {
    followerList.value = await fetchSalesOptions()
    await fetchSeasTotal()
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 切换快捷时间筛选（全部 / 今日 / 本周 / 本月）。
 *
 * @param {'all' | 'today' | 'week' | 'month'} type 快捷时间类型
 */
function selectDateFilter(type) {
  dateFilterType.value = type
  const now = new Date()
  if (type === 'today') {
    startDate.value = formatDateTime(now, false)
    endDate.value = formatDateTime(now, true)
  } else if (type === 'week') {
    const day = now.getDay() || 7
    const start = new Date(now)
    start.setDate(now.getDate() - day + 1)
    const end = new Date(now)
    end.setDate(now.getDate() + (7 - day))
    startDate.value = formatDateTime(start, false)
    endDate.value = formatDateTime(end, true)
  } else if (type === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    startDate.value = formatDateTime(start, false)
    endDate.value = formatDateTime(end, true)
  } else {
    startDate.value = ''
    endDate.value = ''
  }
  startDateLabel.value = startDate.value ? startDate.value.slice(0, 10) : ''
  endDateLabel.value = endDate.value ? endDate.value.slice(0, 10) : ''
  pageNum.value = 1
  loadList()
}

/**
 * 自定义开始日期变更。
 *
 * @param {any} e picker change 事件
 */
function handleStartDateChange(e) {
  startDateLabel.value = e.detail.value
  startDate.value = `${e.detail.value} 00:00:00`
  dateFilterType.value = ''
  pageNum.value = 1
  loadList()
}

/**
 * 自定义结束日期变更。
 *
 * @param {any} e picker change 事件
 */
function handleEndDateChange(e) {
  endDateLabel.value = e.detail.value
  endDate.value = `${e.detail.value} 23:59:59`
  dateFilterType.value = ''
  pageNum.value = 1
  loadList()
}

/**
 * 执行搜索关键字查询。
 */
function handleSearch() {
  pageNum.value = 1
  loadList()
}

/**
 * 清空搜索关键字并刷新列表。
 */
function clearKeyword() {
  keyword.value = ''
  handleSearch()
}

/**
 * 跳转产康订单修改页。
 *
 * @param {string | number} id 订单 ID
 */
function goEditOrder(id) {
  uni.navigateTo({
    url: `/sub-pages/partumcare-sub/partumcare/salesSection/orderEntry/index?id=${id}&type=1`,
  })
}

/**
 * 跳转产康订单详情只读页。
 *
 * @param {string | number} id 订单 ID
 */
function goViewOrder(id) {
  uni.navigateTo({
    url: `/sub-pages/partumcare-sub/partumcare/salesSection/orderEntry/index?id=${id}&type=2`,
  })
}

/**
 * 跳转新增产康订单录入页。
 */
function goOrderEntry() {
  uni.navigateTo({
    url: '/sub-pages/partumcare-sub/partumcare/salesSection/orderEntry/index',
  })
}

/**
 * 选择分配目标员工。
 *
 * @param {any} e picker change 事件
 */
function handleStaffChange(e) {
  const target = followerList.value[Number(e.detail.value)]
  if (!target) return
  staffName.value = target.name
  userId.value = target.userId
}

/**
 * 关闭分配弹窗。
 */
function closeAssignModal() {
  showAssignModal.value = false
  staffName.value = ''
  userId.value = ''
}

/**
 * 确认提交分配请求。
 */
async function confirmAssign() {
  if (!userId.value) {
    uni.showToast({ title: '请选择需要分配的客户', icon: 'none' })
    return
  }
  try {
    await allocateCustomer({ customerIds: customerIds.value, userId: userId.value })
    uni.showToast({ title: '分配成功', icon: 'none' })
    closeAssignModal()
    customerIds.value = []
    pageNum.value = 1
    loadList()
  } catch (err) {
    uni.showToast({ title: err.message || '分配失败', icon: 'none' })
  }
}

onShow(() => {
  pageNum.value = 1
  loadList()
  loadMeta()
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
.main {
  min-height: 100vh;
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
}
.content_wrapper {
  padding: 24rpx 24rpx 0;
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
.date-filter-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}
.filter-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.filter-tab {
  padding: 10rpx 28rpx;
  background: #f5f6f8;
  border: 1rpx solid transparent;
  border-radius: 30rpx;
  color: #666;
  font-size: 26rpx;
}
.active-tab {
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
}
.picker-label {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
  flex-shrink: 0;
}
.picker-content {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}
.picker-text {
  font-size: 26rpx;
  color: #333;
}
.arrow-down {
  font-size: 24rpx;
  color: #c0c4cc;
}
.list {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  margin: 0 24rpx 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}
.list1 {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
  margin-bottom: 16rpx;
}
.listName {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a1a2e;
}
.listPhone {
  font-size: 26rpx;
  color: #94a3b8;
}
.list2 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 12rpx 0;
  font-size: 26rpx;
}
.list2_2 {
  color: #94a3b8;
}
.list2_3 {
  color: #334155;
  font-weight: 500;
}
.list2_3.amount {
  color: #ef4444;
  font-weight: 700;
  font-size: 30rpx;
}
.fgx {
  width: 100%;
  height: 1rpx;
  background: #f1f5f9;
  margin: 16rpx 0;
}
.presenter {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
}
.presenter1 {
  min-width: 120rpx;
  height: 60rpx;
  text-align: center;
  line-height: 60rpx;
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  font-size: 26rpx;
  border-radius: 30rpx;
  padding: 0 28rpx;
  box-shadow: 0 4rpx 12rpx rgba(63, 111, 255, 0.25);
}
.empty-state {
  display: flex;
  justify-content: center;
  padding-top: 120rpx;
  font-size: 30rpx;
  color: #94a3b8;
}
.black {
  height: 160rpx;
}
.btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.06);
  z-index: 100;
}
.btn1 {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
  border-radius: 44rpx;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  box-shadow: 0 8rpx 24rpx rgba(63, 111, 255, 0.25);
}
.popup-box {
  position: fixed;
  z-index: 99;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
}
.info-center {
  position: fixed;
  z-index: 999;
  background-color: white;
  border-radius: 20rpx;
  width: 90%;
  left: 5%;
  top: 30%;
}
.row-info1 {
  width: 100%;
  padding: 34rpx;
  box-sizing: border-box;
}
.floorTitle {
  text-align: center;
  font-size: 34rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}
.floors_1 {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}
.floors_2 {
  width: 28%;
  font-size: 28rpx;
  font-weight: bold;
}
.floor {
  flex: 1;
  background: #f7f8fa;
  border-radius: 10rpx;
  padding: 12rpx 24rpx;
}
.pickers {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.row-btn {
  display: flex;
  border-top: 1rpx solid #f1f1f1;
}
.row-btn view {
  flex: 1;
  text-align: center;
  margin: 20rpx 24rpx;
  padding: 12rpx 0;
  font-size: 32rpx;
  border-radius: 10rpx;
}
.left-btn {
  border: 1rpx solid #ddd;
  color: #999;
}
.right-btn {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: white;
}
</style>
