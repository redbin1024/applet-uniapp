<template>
  <view class="main">
    <view class="headss">
      <view class="head-time">
        <view class="head-time1" @tap="prevMonth">
          <image
            src="http://cdn.xiaodingdang1.com/2025/06/25/75e64c7243c247c9b1edcb23a495f381.png"
            class="month-arrow"
          />
        </view>
        <view class="head-time2">
          <text>{{ currentYear }}年{{ currentMonth }}月</text>
        </view>
        <view class="head-time1" @tap="nextMonth">
          <image
            src="http://cdn.xiaodingdang1.com/2025/06/25/edaefae8de0e47faadb5b369ec3c7599.png"
            class="month-arrow"
          />
        </view>
      </view>
      <view class="head-tab">
        <view class="head-tab1">排班时间</view>
      </view>
    </view>

    <view class="calendar-container">
      <view class="week-header">
        <view v-for="w in weekDays" :key="w">{{ w }}</view>
      </view>
      <view class="days-grid">
        <view
          v-for="(item, index) in daysArray"
          :key="item.fullDate"
          class="day-cell"
          :class="{ 'other-month': !item.isCurrentMonth, today: item.isToday }"
          @tap="handleDayTap(index, item)"
        >
          {{ item.day }}
          <view v-if="item.hasEvent" class="event-mark"></view>
        </view>
      </view>
    </view>

    <view class="Midwife">
      <view class="title">产康师</view>
      <view class="Midwife1">
        <view
          v-for="idx in 9"
          :key="idx"
          :class="idx - 1 === selectedTherapist ? 'active' : 'name'"
          @tap="selectTherapist(idx - 1)"
        >
          张三
        </view>
      </view>
    </view>

    <view class="Midwife">
      <view class="title">服务时间</view>
      <view class="title1">预约上午时间</view>
      <view class="Midwife2">
        <view
          v-for="(slot, index) in forenoonList"
          :key="slot"
          :class="selectedSlot === `am-${index}` ? 'active' : 'time'"
          @tap="selectSlot(`am-${index}`)"
        >
          {{ slot }}
        </view>
      </view>
      <view class="title1">预约下午时间</view>
      <view class="Midwife2">
        <view
          v-for="(slot, index) in afternoonList"
          :key="slot"
          :class="selectedSlot === `pm-${index}` ? 'active' : 'time'"
          @tap="selectSlot(`pm-${index}`)"
        >
          {{ slot }}
        </view>
      </view>
    </view>

    <view class="black"></view>
    <view class="addbtn">
      <view class="add-btn" @tap="handleSubmit">提交</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'

const weekDays = ['日', '一', '二', '三', '四', '五', '六']
const forenoonList = [
  '08:00-08:30',
  '08:30-09:00',
  '09:00-09:30',
  '09:30-10:00',
  '10:00-10:30',
  '10:30-11:00',
  '11:00-11:30',
  '11:30-12:00',
]
const afternoonList = [
  '14:00-14:30',
  '14:30-15:00',
  '15:00-15:30',
  '15:30-16:00',
  '16:00-16:30',
  '16:30-17:00',
  '17:00-17:30',
  '17:30-18:00',
]

const now = new Date()
const currentYear = ref(now.getFullYear())
const currentMonth = ref(now.getMonth() + 1)
const daysArray = ref([])
const selectedDate = ref('')
const selectedTherapist = ref(0)
const selectedSlot = ref('am-0')

/**
 * 构造单日网格数据对象。
 *
 * @param {number} day 日期号
 * @param {boolean} isCurrentMonth 是否属于当月
 * @param {number} year 年份
 * @param {number} month 月份
 * @param {boolean} [isToday=false] 是否选中/今日
 * @returns {Record<string, any>} 单日数据
 */
function createDayData(day, isCurrentMonth, year, month, isToday = false) {
  return {
    day,
    isCurrentMonth,
    isToday,
    fullDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    hasEvent: false,
  }
}

/**
 * 生成当前年月的 6x7 日历网格。
 */
function generateCalendarData() {
  const y = currentYear.value
  const m = currentMonth.value
  const days = []
  const firstDay = new Date(y, m - 1, 1)
  const lastDay = new Date(y, m, 0)
  const startWeekDay = firstDay.getDay()
  const totalDays = lastDay.getDate()
  const today = new Date()

  const prevMonthDays = new Date(y, m - 1, 0).getDate()
  for (let i = startWeekDay - 1; i >= 0; i -= 1) {
    days.push(createDayData(prevMonthDays - i, false, y, m - 1))
  }

  for (let i = 1; i <= totalDays; i += 1) {
    const isToday = y === today.getFullYear() && m === today.getMonth() + 1 && i === today.getDate()
    days.push(createDayData(i, true, y, m, isToday))
  }

  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i += 1) {
    days.push(createDayData(i, false, y, m + 1))
  }
  daysArray.value = days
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
  generateCalendarData()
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
  generateCalendarData()
}

/**
 * 选中某日历单元格。
 *
 * @param {number} index 单元格下标
 * @param {Record<string, any>} item 单元格日期数据
 */
function handleDayTap(index, item) {
  daysArray.value = daysArray.value.map((d, i) => ({
    ...d,
    isToday: i === index && d.isCurrentMonth,
  }))
  selectedDate.value = item.fullDate
}

/**
 * 选择产康师下标。
 *
 * @param {number} idx 产康师下标
 */
function selectTherapist(idx) {
  selectedTherapist.value = idx
}

/**
 * 选择上午或下午服务时间段。
 *
 * @param {string} key 时间段标识
 */
function selectSlot(key) {
  selectedSlot.value = key
}

/**
 * 提交预约排班选择并返回上一页。
 */
function handleSubmit() {
  uni.navigateBack()
}

onShow(() => {
  generateCalendarData()
})
</script>

<style scoped lang="scss">
.main {
  background: #f1f3f5;
  min-height: 100vh;
  padding: 24rpx;
  box-sizing: border-box;
}
.headss {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.head-time {
  background: #ffffff;
  display: flex;
  align-items: center;
  border-radius: 60rpx;
  padding: 7rpx;
}
.head-time1 {
  background: #e8eeff;
  width: 60rpx;
  height: 60rpx;
  border-radius: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.month-arrow {
  width: 20rpx;
  height: 28rpx;
}
.head-time2 {
  color: #333333;
  font-size: 28rpx;
  font-weight: bold;
  padding: 0 31rpx;
}
.head-tab {
  background: #fff;
  border-radius: 60rpx;
  display: flex;
  align-items: center;
  text-align: center;
  line-height: 60rpx;
  font-weight: bold;
  font-size: 24rpx;
}
.head-tab1 {
  width: 140rpx;
  height: 60rpx;
  color: #333333;
}
.calendar-container {
  width: 100%;
  padding: 20rpx;
  box-sizing: border-box;
  background: #fff;
  border-radius: 20rpx;
  margin-top: 20rpx;
}
.week-header {
  display: flex;
  justify-content: space-around;
  padding: 15rpx 0;
  background: #f7f7f7;
  font-size: 26rpx;
}
.days-grid {
  display: flex;
  flex-wrap: wrap;
}
.day-cell {
  width: 14.28%;
  height: 80rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  border-bottom: 1rpx solid #eee;
  font-size: 28rpx;
}
.other-month {
  color: #ccc;
}
.today {
  color: #07c160;
  font-weight: bold;
}
.event-mark {
  position: absolute;
  bottom: 5rpx;
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
}
.Midwife {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-top: 20rpx;
}
.title {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
}
.title1 {
  font-size: 24rpx;
  color: #333333;
  margin: 24rpx 0 20rpx 0;
}
.Midwife1 {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  margin: 20rpx 0;
}
.Midwife2 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  margin: 20rpx 0;
}
.name,
.time {
  border-radius: 10rpx;
  color: #333333;
  font-size: 24rpx;
  background: #f6f6f6;
  height: 70rpx;
  line-height: 70rpx;
  text-align: center;
}
.active {
  height: 70rpx;
  line-height: 70rpx;
  text-align: center;
  border-radius: 10rpx;
  color: #3f6fff;
  font-size: 24rpx;
  background: #e8eeff;
}
.black {
  height: 180rpx;
}
.addbtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 22rpx 24rpx 44rpx 24rpx;
  box-sizing: border-box;
}
.add-btn {
  width: 100%;
  height: 80rpx;
  background-color: #3f6fff;
  line-height: 80rpx;
  color: white;
  border-radius: 100rpx;
  text-align: center;
  font-size: 30rpx;
}
</style>
