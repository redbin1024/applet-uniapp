<template>
  <view class="container">
    <!-- 月历 -->
    <view class="calendar-card">
      <view class="calendar-header">
        <view class="month-selector">
          <view class="arrow-btn" @tap="prevMonth">‹</view>
          <view class="current-date">{{ currentYear }}年{{ currentMonth }}月</view>
          <view class="arrow-btn" @tap="nextMonth">›</view>
        </view>
      </view>

      <view class="calendar-body">
        <view class="weekdays">
          <view v-for="w in weekdays" :key="w" class="weekday">{{ w }}</view>
        </view>
        <view class="days">
          <view
            v-for="(item, idx) in days"
            :key="item.dateString || 'blank-' + idx"
            class="day"
            :class="{
              'other-month': !item.isCurrentMonth,
              today: item.isToday,
              selected: item.isSelected,
              past: item.isPast,
            }"
            @tap="handleDateClick(item)"
          >
            {{ item.day }}
          </view>
        </view>
      </view>
    </view>

    <!-- 预约项目 -->
    <view class="section-card">
      <view class="section-title">预约项目</view>
      <view v-if="loadingItems" class="loading-tip">加载项目中...</view>
      <view v-else-if="!orderItems.length" class="empty-tip">该订单暂无可预约项目</view>
      <scroll-view v-else scroll-x class="chip-scroll" :show-scrollbar="false">
        <view
          v-for="item in orderItems"
          :key="item.id"
          class="chip"
          :class="{ 'chip-active': selectedItemId === item.id }"
          @tap="selectOrderItem(item)"
        >
          {{ item.projectName }}
        </view>
      </scroll-view>
    </view>

    <!-- 产康师 -->
    <view class="section-card">
      <view class="section-title">产康师</view>
      <view v-if="!staffList.length" class="empty-tip">该日期暂无可用产康师</view>
      <scroll-view v-else scroll-x class="chip-scroll" :show-scrollbar="false">
        <view
          v-for="staff in staffList"
          :key="staff.therapistId"
          class="chip"
          :class="{ 'chip-active': selectedStaffId === staff.therapistId }"
          @tap="selectStaff(staff.therapistId)"
        >
          {{ staff.therapistName }}
        </view>
      </scroll-view>
    </view>

    <!-- 服务时段 -->
    <view class="section-card">
      <view class="section-title">服务时间</view>
      <view class="period-row">
        <view
          class="period-card"
          :class="{ 'period-active': selectedPeriod === 'AM' }"
          @tap="selectPeriod('AM')"
        >
          <text class="period-name">上午</text>
          <text class="period-remain">剩余 {{ currentStaff.morningRemaining || 0 }} 个时段</text>
        </view>
        <view
          class="period-card"
          :class="{ 'period-active': selectedPeriod === 'PM' }"
          @tap="selectPeriod('PM')"
        >
          <text class="period-name">下午</text>
          <text class="period-remain">剩余 {{ currentStaff.afternoonRemaining || 0 }} 个时段</text>
        </view>
      </view>
    </view>

    <!-- 预约信息确认 -->
    <view class="section-card confirm-card">
      <view class="confirm-row">
        <text class="confirm-label">项目</text>
        <text class="confirm-value">{{ projectName || '—' }}</text>
      </view>
      <view class="confirm-row">
        <text class="confirm-label">日期</text>
        <text class="confirm-value">{{ selectedDate || '—' }}</text>
      </view>
      <view class="confirm-row">
        <text class="confirm-label">产康师</text>
        <text class="confirm-value">{{ currentStaff.therapistName || '—' }}</text>
      </view>
      <view class="confirm-row">
        <text class="confirm-label">时段</text>
        <text class="confirm-value">{{ selectedPeriod === 'AM' ? '上午' : '下午' }}</text>
      </view>
    </view>

    <view class="bottom-action-bar">
      <view class="submit-btn" :class="{ submitting }" @tap="handleSubmit">
        {{ submitting ? '提交中...' : '确认预约' }}
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  createCkReservation,
  fetchAvailableTherapists,
  fetchCkOrderDetail,
} from '../../../api.js'

const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)
const selectedDate = ref('')
const days = ref([])

const orderId = ref('')
const customerName = ref('')
const customerTel = ref('')

const orderItems = ref([])
const selectedItemId = ref('')
const projectId = ref('')
const projectName = ref('')

const staffList = ref([])
const selectedStaffId = ref('')
const selectedPeriod = ref('AM')

const submitting = ref(false)
const loadingItems = ref(false)

const currentStaff = computed(
  () => staffList.value.find((s) => s.therapistId === selectedStaffId.value) || {},
)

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
 * 安全解码 URL 查询参数。
 *
 * @param {string} val 原始参数值
 * @returns {string} 解码后字符串
 */
function safeDecode(val) {
  if (!val) return ''
  try {
    return decodeURIComponent(val)
  } catch {
    return val
  }
}

/**
 * 生成当前年月的日历数据并标记过去日期、今日与已选日期。
 */
function generateCalendar() {
  const y = currentYear.value
  const m = currentMonth.value
  const list = []
  const firstDay = new Date(y, m - 1, 1)
  const startDayOfWeek = firstDay.getDay()
  const daysInMonth = new Date(y, m, 0).getDate()

  for (let i = 0; i < startDayOfWeek; i += 1) {
    list.push({ day: '', isCurrentMonth: false })
  }

  const today = new Date()
  const todayStr = formatDate(today)
  const isCurrentMonthActual = today.getFullYear() === y && today.getMonth() + 1 === m
  const todayDate = today.getDate()

  for (let i = 1; i <= daysInMonth; i += 1) {
    const dateString = `${y}-${String(m).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    list.push({
      day: i,
      isCurrentMonth: true,
      isToday: isCurrentMonthActual && i === todayDate,
      isSelected: dateString === selectedDate.value,
      isPast: dateString < todayStr,
      dateString,
    })
  }
  days.value = list
}

/**
 * 切换上一个月。
 */
function prevMonth() {
  if (currentMonth.value === 1) {
    currentYear.value -= 1
    currentMonth.value = 12
  } else {
    currentMonth.value -= 1
  }
  generateCalendar()
}

/**
 * 切换下一个月。
 */
function nextMonth() {
  if (currentMonth.value === 12) {
    currentYear.value += 1
    currentMonth.value = 1
  } else {
    currentMonth.value += 1
  }
  generateCalendar()
}

/**
 * 点击可选日期并重新查询当日可用产康师。
 *
 * @param {Record<string, any>} item 日历项
 */
function handleDateClick(item) {
  if (!item || !item.isCurrentMonth || item.isPast) return
  selectedDate.value = item.dateString
  generateCalendar()
  loadStaffList(item.dateString)
}

/**
 * 加载订单内包含的可预约产康项目列表。
 *
 * @param {string} id 订单 ID
 */
async function loadOrderItems(id) {
  loadingItems.value = true
  try {
    const detail = await fetchCkOrderDetail(id)
    const items = detail.items || []
    const first = items[0] || {}
    orderItems.value = items
    selectedItemId.value = first.id || ''
    projectId.value = first.projectId || ''
    projectName.value = first.projectName || ''
  } catch (err) {
    uni.showToast({ title: err.message || '获取订单项目失败', icon: 'none' })
  } finally {
    loadingItems.value = false
  }
}

/**
 * 选中订单中的某个服务项目。
 *
 * @param {Record<string, any>} item 项目对象
 */
function selectOrderItem(item) {
  selectedItemId.value = item.id
  projectId.value = item.projectId
  projectName.value = item.projectName
}

/**
 * 加载指定日期可用的产康师列表并自动去重与选中首位。
 *
 * @param {string} dateStr 日期字符串
 */
async function loadStaffList(dateStr) {
  try {
    const raw = await fetchAvailableTherapists(dateStr)
    const seen = new Set()
    const list = (raw || []).filter((s) => {
      if (seen.has(s.therapistId)) return false
      seen.add(s.therapistId)
      return true
    })
    staffList.value = list
    if (!list.find((s) => s.therapistId === selectedStaffId.value)) {
      selectedStaffId.value = list.length ? list[0].therapistId : ''
    }
  } catch {
    staffList.value = []
  }
}

/**
 * 选中产康师。
 *
 * @param {string | number} id 产康师 ID
 */
function selectStaff(id) {
  selectedStaffId.value = id
}

/**
 * 选择服务时段（上午 AM / 下午 PM）。
 *
 * @param {'AM' | 'PM'} period 时段编码
 */
function selectPeriod(period) {
  selectedPeriod.value = period
}

/**
 * 校验并提交产康服务预约申请。
 */
async function handleSubmit() {
  if (submitting.value) return
  if (!projectId.value) {
    uni.showToast({ title: '请选择预约项目', icon: 'none' })
    return
  }
  if (!selectedStaffId.value) {
    uni.showToast({ title: '请选择产康师', icon: 'none' })
    return
  }
  if (!selectedPeriod.value) {
    uni.showToast({ title: '请选择服务时段', icon: 'none' })
    return
  }

  submitting.value = true
  try {
    await createCkReservation({
      customerName: customerName.value,
      customerTel: customerTel.value,
      orderId: orderId.value,
      orderItemId: selectedItemId.value,
      projectId: projectId.value,
      projectName: projectName.value,
      therapistId: selectedStaffId.value,
      therapistName: currentStaff.value.therapistName || '',
      appointmentDate: `${selectedDate.value} 00:00:00`,
      timeSlot: selectedPeriod.value === 'AM' ? 'MORNING' : 'AFTERNOON',
    })
    uni.showToast({ title: '预约成功', icon: 'success', duration: 1500 })
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 1000)
  } catch (err) {
    uni.showToast({ title: err.message || '预约失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onLoad((options) => {
  const now = new Date()
  const todayStr = formatDate(now)
  currentYear.value = now.getFullYear()
  currentMonth.value = now.getMonth() + 1
  selectedDate.value = todayStr
  orderId.value = safeDecode(options?.orderId)
  customerName.value = safeDecode(options?.customerName)
  customerTel.value = safeDecode(options?.customerTel)

  generateCalendar()
  loadStaffList(todayStr)
  if (orderId.value) {
    loadOrderItems(orderId.value)
  }
})
</script>

<style scoped lang="scss">
page {
  background-color: #f8f9fb;
}
.container {
  padding: 24rpx;
  padding-bottom: 180rpx;
  min-height: 100vh;
  background-color: #f8f9fb;
  box-sizing: border-box;
}
.calendar-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.02);
  margin-bottom: 24rpx;
}
.calendar-header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 32rpx;
}
.month-selector {
  display: flex;
  align-items: center;
  gap: 32rpx;
}
.arrow-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f4ff;
  border-radius: 50%;
  width: 56rpx;
  height: 56rpx;
  font-size: 36rpx;
  color: #3f6fff;
  font-weight: 600;
}
.current-date {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}
.weekdays {
  display: flex;
  justify-content: space-around;
  margin-bottom: 24rpx;
}
.weekday {
  width: 14.28%;
  text-align: center;
  font-size: 24rpx;
  color: #999;
}
.days {
  display: flex;
  flex-wrap: wrap;
}
.day {
  width: 14.28%;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: #333;
  position: relative;
  margin-bottom: 8rpx;
  z-index: 1;
}
.day.other-month {
  visibility: hidden;
}
.day.past {
  color: #ccc;
}
.day.today {
  color: #fff;
  font-weight: 500;
}
.day.today::before {
  content: '';
  position: absolute;
  width: 60rpx;
  height: 60rpx;
  background-color: #3f6fff;
  border-radius: 50%;
  z-index: -1;
}
.day.selected:not(.today) {
  color: #3f6fff;
  font-weight: 600;
}
.day.selected:not(.today)::before {
  content: '';
  position: absolute;
  width: 60rpx;
  height: 60rpx;
  background-color: #f0f4ff;
  border-radius: 50%;
  z-index: -1;
}
.section-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.02);
  box-sizing: border-box;
  width: 100%;
}
.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 20rpx;
}
.empty-tip {
  font-size: 26rpx;
  color: #999;
  text-align: center;
  padding: 16rpx 0;
}
.loading-tip {
  font-size: 26rpx;
  color: #3f6fff;
  text-align: center;
  padding: 16rpx 0;
}
.chip-scroll {
  white-space: nowrap;
}
.chip {
  display: inline-block;
  font-size: 26rpx;
  color: #666;
  background: #f5f5f5;
  border-radius: 40rpx;
  padding: 12rpx 28rpx;
  margin-right: 16rpx;
  border: 2rpx solid transparent;
}
.chip-active {
  color: #3f6fff;
  background: #f0f4ff;
  border-color: #3f6fff;
  font-weight: 600;
}
.period-row {
  display: flex;
  gap: 20rpx;
}
.period-card {
  flex: 1;
  border: 2rpx solid #e8e8e8;
  border-radius: 12rpx;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  background: #fafafa;
}
.period-card.period-active {
  border-color: #3f6fff;
  background: #f0f4ff;
}
.period-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}
.period-card.period-active .period-name {
  color: #3f6fff;
}
.period-remain {
  font-size: 22rpx;
  color: #999;
}
.confirm-card {
  background: #f8faff;
  border: 1rpx solid #e0e8ff;
}
.confirm-row {
  display: flex;
  align-items: center;
  padding: 14rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}
.confirm-row:last-child {
  border-bottom: none;
}
.confirm-label {
  font-size: 26rpx;
  color: #999;
  width: 120rpx;
  flex-shrink: 0;
}
.confirm-value {
  font-size: 26rpx;
  color: #333;
  font-weight: 500;
}
.bottom-action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);
  z-index: 100;
}
.submit-btn {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
  border-radius: 44rpx;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  box-shadow: 0 8rpx 24rpx rgba(59, 130, 246, 0.25);
}
.submit-btn.submitting {
  opacity: 0.6;
}
</style>
