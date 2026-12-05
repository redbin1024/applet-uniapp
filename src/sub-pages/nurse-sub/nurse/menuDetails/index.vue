<template>
  <view class="main-page">
    <!-- 日历卡片 -->
    <view class="calendar-container">
      <view class="calendar-header-row">
        <view class="header-btn" @tap="prevMonth">
          <text class="header-arrow">‹</text>
        </view>
        <text class="header-title">{{ currentYear }}年{{ currentMonth }}月</text>
        <view class="header-btn" @tap="nextMonth">
          <text class="header-arrow">›</text>
        </view>
      </view>

      <view class="week-header">
        <view v-for="w in weekDays" :key="w" class="week-cell">{{ w }}</view>
      </view>

      <view class="days-grid">
        <view
          v-for="(item, index) in daysArray"
          :key="item.fullDate"
          class="day-cell"
          :class="{ 'other-month': !item.isCurrentMonth, today: item.isSelected }"
          @tap="handleDayTap(index, item)"
        >
          {{ item.day }}
        </view>
      </view>
    </view>

    <!-- 当日五餐展示 -->
    <view v-for="meal in mealSections" :key="meal.key" class="meal-card">
      <view class="meal-header">
        <view class="meal-icon-box">
          <image :src="meal.icon" mode="aspectFit" class="meal-icon" />
        </view>
        <view class="meal-title">{{ meal.label }}</view>
      </view>
      <view class="meal-body">
        <textarea
          :value="menuData[meal.key] || ''"
          placeholder="菜品名"
          class="meal-textarea"
          disabled
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchCustomerMenu, keepRawId } from '../../api.js'
import { useShare } from '../../../../composables/useShare.js'

useShare()

const weekDays = ['日', '一', '二', '三', '四', '五', '六']

const mealSections = [
  {
    key: 'breakfast',
    label: '早餐',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/25/e0ade65201284f299c70b4a84123f32a.png',
  },
  {
    key: 'lunch',
    label: '午餐',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/25/f4e91d464b27475eba5b6edc472d8ba0.png',
  },
  {
    key: 'afternoonTea',
    label: '下午茶',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/25/4834040060d445108bfd5bc0698846c7.png',
  },
  {
    key: 'dinner',
    label: '晚餐',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/25/5fb06e8f8b2f47259324439440d689e2.png',
  },
  {
    key: 'nightSnack',
    label: '夜宵',
    icon: 'http://cdn.xiaodingdang1.com/2025/06/25/3b2d575060cd4b9987a51653558db53a.png',
  },
]

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)
const selectedDate = ref('')
const customerId = ref('')
const daysArray = ref([])
const menuData = ref({})

/**
 * 构造单日网格数据对象。
 *
 * @param {number} day 日期号
 * @param {boolean} isCurrentMonth 是否为当前月
 * @param {number} year 年份
 * @param {number} month 月份
 * @returns {Record<string, any>} 单日数据项
 */
function createDayCell(day, isCurrentMonth, year, month) {
  const fullDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  return {
    day,
    isCurrentMonth,
    fullDate,
    isSelected: isCurrentMonth && fullDate === selectedDate.value,
  }
}

/**
 * 生成 6×7 月历网格数据。
 *
 * @returns {void}
 */
function generateCalendarData() {
  const year = currentYear.value
  const month = currentMonth.value
  const days = []
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const startWeekDay = firstDay.getDay()
  const totalDays = lastDay.getDate()

  const prevMonthDays = new Date(year, month - 1, 0).getDate()
  let prevYear = year
  let prevMonthVal = month - 1
  if (prevMonthVal === 0) {
    prevYear -= 1
    prevMonthVal = 12
  }
  for (let i = startWeekDay - 1; i >= 0; i -= 1) {
    days.push(createDayCell(prevMonthDays - i, false, prevYear, prevMonthVal))
  }

  for (let i = 1; i <= totalDays; i += 1) {
    days.push(createDayCell(i, true, year, month))
  }

  const remaining = 42 - days.length
  let nextYear = year
  let nextMonthVal = month + 1
  if (nextMonthVal === 13) {
    nextYear += 1
    nextMonthVal = 1
  }
  for (let i = 1; i <= remaining; i += 1) {
    days.push(createDayCell(i, false, nextYear, nextMonthVal))
  }
  daysArray.value = days
}

/**
 * 查询客户在指定日期的餐单详情。
 *
 * @param {string} dateStr 日期字符串 YYYY-MM-DD
 * @returns {Promise<void>}
 */
async function loadMenuByDate(dateStr) {
  try {
    const data = await fetchCustomerMenu({
      date: dateStr,
      customerId: customerId.value,
    })
    menuData.value = data || {}
  } catch (err) {
    uni.showToast({ title: err?.message || '获取餐单失败', icon: 'none' })
  }
}

/**
 * 切换至上一个月并刷新月历网格。
 *
 * @returns {void}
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
 * 切换至下一个月并刷新月历网格。
 *
 * @returns {void}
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
 * 点击月历中的某一天，选中并查询该日餐单。
 *
 * @param {number} index 网格索引
 * @param {Record<string, any>} item 日期项
 * @returns {void}
 */
function handleDayTap(index, item) {
  selectedDate.value = item.fullDate
  daysArray.value = daysArray.value.map((day, idx) => ({
    ...day,
    isSelected: idx === index && day.isCurrentMonth,
  }))
  loadMenuByDate(item.fullDate)
}

onLoad((options = {}) => {
  const today = new Date()
  let year = today.getFullYear()
  let month = today.getMonth() + 1
  let dateStr = `${year}-${String(month).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  if (options.date) {
    const parts = String(options.date).split('-')
    if (parts.length === 3) {
      year = parseInt(parts[0], 10)
      month = parseInt(parts[1], 10)
      dateStr = options.date
    }
  }
  currentYear.value = year
  currentMonth.value = month
  selectedDate.value = dateStr
  customerId.value = keepRawId(options.customerId)
  generateCalendarData()
  loadMenuByDate(dateStr)
})
</script>

<style scoped lang="scss">
.main-page {
  min-height: 100vh;
  background: #f0f9fb;
  padding: 24rpx;
  box-sizing: border-box;
}

.calendar-container {
  background: rgba(255, 255, 255, 0.92);
  border: 1rpx solid rgba(8, 145, 178, 0.12);
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(8, 145, 178, 0.08);
  margin-top: 8rpx;
}

.calendar-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12rpx 8rpx;
}

.header-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #164e63;
}

.header-btn {
  width: 64rpx;
  height: 64rpx;
  background: rgba(8, 145, 178, 0.1);
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-arrow {
  font-size: 38rpx;
  line-height: 1;
  color: #0891b2;
  font-weight: bold;
}

.week-header {
  display: flex;
  justify-content: space-around;
  padding: 16rpx 0;
  background: rgba(8, 145, 178, 0.05);
  border-radius: 12rpx;
  margin: 12rpx 0;
  color: #164e63;
  font-weight: bold;
  font-size: 24rpx;
}

.week-cell {
  width: 14.28%;
  text-align: center;
}

.days-grid {
  display: flex;
  flex-wrap: wrap;
}

.day-cell {
  width: 14.28%;
  height: 84rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 26rpx;
  color: #164e63;
  font-weight: 500;
}

.other-month {
  color: #94a3b8;
}

.today {
  color: #ffffff;
  background: linear-gradient(135deg, #0891b2, #22d3ee);
  border-radius: 14rpx;
  font-weight: bold;
  box-shadow: 0 4rpx 10rpx rgba(8, 145, 178, 0.25);
}

.meal-card {
  background: rgba(255, 255, 255, 0.94);
  border: 1rpx solid rgba(8, 145, 178, 0.12);
  border-radius: 24rpx;
  padding: 28rpx 30rpx;
  margin-top: 24rpx;
  box-shadow: 0 6rpx 20rpx rgba(8, 145, 178, 0.06);
}

.meal-header {
  display: flex;
  align-items: center;
}

.meal-icon-box {
  width: 48rpx;
  height: 48rpx;
  background: rgba(8, 145, 178, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.meal-icon {
  width: 24rpx;
  height: 25rpx;
}

.meal-title {
  color: #164e63;
  font-size: 28rpx;
  font-weight: bold;
  margin-left: 16rpx;
}

.meal-body {
  padding: 20rpx 24rpx;
  background: rgba(240, 249, 255, 0.6);
  border: 1rpx solid rgba(8, 145, 178, 0.15);
  border-radius: 16rpx;
  margin-top: 18rpx;
}

.meal-textarea {
  height: 100rpx;
  width: 100%;
  font-size: 26rpx;
  color: #164e63;
  line-height: 1.5;
}
</style>
