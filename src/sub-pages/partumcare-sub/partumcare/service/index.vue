<template>
  <view class="container">
    <!-- 月历卡片 -->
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
            }"
            @tap="handleDateClick(item)"
          >
            {{ item.day }}
          </view>
        </view>
      </view>
    </view>

    <!-- 今日服务预约列表 -->
    <view class="service-list">
      <view v-for="item in serviceList" :key="item.id" class="service-card">
        <view class="card-header">
          <text class="service-title">{{ item.projectName }}</text>
        </view>
        <view class="card-body">
          <view class="info-row">
            <text class="label">客户姓名：</text>
            <text class="value">{{ item.customerName }}</text>
          </view>
          <view class="info-row">
            <text class="label">预约时间：</text>
            <text class="value">{{ item.appointmentDate }}</text>
          </view>
          <view class="info-row">
            <text class="label">产康师：</text>
            <text class="value">{{ item.therapistName || '暂未分配' }}</text>
          </view>
        </view>
        <view
          v-if="item.status === 'PENDING' || item.status === 'IN_SERVICE'"
          class="card-footer"
        >
          <view class="action-btn" @tap="handleFinishService(item.id)">服务完成</view>
        </view>
      </view>

      <view v-if="serviceList.length === 0" class="empty-state">
        <text>今日暂无预约</text>
      </view>
    </view>

    <!-- 底部新增预约按钮 -->
    <view class="bottom-action-bar">
      <view class="add-btn" @tap="goAddAppointment">新增预约</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { completeCkService, fetchCkTodayList } from '../../api.js'

const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)
const selectedDate = ref('')
const days = ref([])
const serviceList = ref([])

/**
 * 将 Date 对象格式化为 YYYY-MM-DD 字符串。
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
 * 生成当前年月的日历网格并标注今日与选中日。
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
  const isThisMonth = today.getFullYear() === y && today.getMonth() + 1 === m
  const todayDate = today.getDate()

  for (let i = 1; i <= daysInMonth; i += 1) {
    const dateString = `${y}-${String(m).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    list.push({
      day: i,
      isCurrentMonth: true,
      isToday: isThisMonth && i === todayDate,
      isSelected: dateString === selectedDate.value,
      dateString,
    })
  }
  days.value = list
}

/**
 * 查询指定日期的产康预约服务列表。
 *
 * @param {string} dateStr 日期（YYYY-MM-DD）
 */
async function loadServiceList(dateStr) {
  try {
    serviceList.value = await fetchCkTodayList(dateStr)
  } catch (err) {
    uni.showToast({ title: err.message || '获取列表失败', icon: 'none' })
  }
}

/**
 * 切换至上一个月并刷新日历。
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
 * 切换至下一个月并刷新日历。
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
 * 点击日历某一天时切换选中日期并拉取当日预约列表。
 *
 * @param {Record<string, any>} item 日历项
 */
function handleDateClick(item) {
  if (!item || !item.isCurrentMonth) return
  selectedDate.value = item.dateString
  generateCalendar()
  loadServiceList(item.dateString)
}

/**
 * 弹窗确认并将指定预约服务标记为已完成。
 *
 * @param {string | number} id 预约记录 ID
 */
function handleFinishService(id) {
  uni.showModal({
    title: '提示',
    content: '确认完成该服务吗？',
    success: async (res) => {
      if (!res.confirm) return
      try {
        await completeCkService(id)
        uni.showToast({ title: '操作成功', icon: 'success' })
        loadServiceList(selectedDate.value)
      } catch (err) {
        uni.showToast({ title: err.message || '操作失败', icon: 'none' })
      }
    },
  })
}

/**
 * 跳转至产康订单服务预约列表页。
 */
function goAddAppointment() {
  uni.navigateTo({
    url: '/sub-pages/partumcare-sub/partumcare/service/serviceReservation/index',
  })
}

onLoad(() => {
  const now = new Date()
  currentYear.value = now.getFullYear()
  currentMonth.value = now.getMonth() + 1
  selectedDate.value = formatDate(now)
  generateCalendar()
  loadServiceList(selectedDate.value)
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
.day.today {
  color: #fff;
  font-weight: 600;
}
.day.today::before {
  content: '';
  position: absolute;
  width: 60rpx;
  height: 60rpx;
  background-color: #3f6fff;
  border-radius: 50%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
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
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: -1;
}
.service-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.02);
}
.card-header {
  margin-bottom: 24rpx;
}
.service-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}
.card-body {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.info-row {
  display: flex;
  align-items: center;
}
.label {
  font-size: 28rpx;
  color: #666;
  width: 150rpx;
  flex-shrink: 0;
}
.value {
  font-size: 28rpx;
  color: #333;
  flex: 1;
}
.card-footer {
  display: flex;
  justify-content: flex-end;
  border-top: 1rpx solid #f5f5f5;
  padding-top: 24rpx;
}
.action-btn {
  border-radius: 8rpx;
  font-size: 26rpx;
  padding: 0 32rpx;
  height: 60rpx;
  line-height: 60rpx;
  background-color: #3f6fff;
  color: #fff;
}
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 120rpx 0 60rpx;
  font-size: 40rpx;
  color: #79a3ff;
  font-weight: bold;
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
.add-btn {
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
</style>
