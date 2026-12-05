<script setup>
import { ref } from 'vue'
import { useShare } from '../../../composables/useShare.js'
import BottomTab from '../../../ui/BottomTab.vue'

useShare('房间管理')

const tabList = [{ name: '排房' }, { name: '房态' }]
const dayList = [
  '一月份',
  '二月份',
  '三月份',
  '四月份',
  '五月份',
  '六月份',
  '七月份',
  '八月份',
  '九月份',
]
const scheduleHeaders = ['时间', '周一', '周二', '周三', '周四', '周五']
const scheduleRows = [
  ['8:00', '课程1', '课程2', '课程3', '课程4', '课程5'],
  ['8:00', '课程1', '课程2', '课程3', '课程4', '课程5'],
  ['8:00', '课程1', '课程2', '课程3', '课程4', '课程5'],
  ['8:00', '课程1', '课程2', '课程3', '课程4', '课程5'],
]

const tabIndex = ref(0)
const dayIndex = ref(0)

/**
 * 切换顶部“排房”/“房态”视图选项卡
 * @param {number} index 选项卡索引
 */
function handleTabChange(index) {
  tabIndex.value = index
}

/**
 * 切换月份筛选标签
 * @param {number} index 月份索引
 */
function handleMonthSelect(index) {
  dayIndex.value = index
}
</script>

<template>
  <view class="main">
    <view class="head-tab">
      <view
        v-for="(item, index) in tabList"
        :key="item.name"
        :class="tabIndex === index ? 'tab-active' : 'tab'"
        @tap="handleTabChange(index)"
      >
        {{ item.name }}
      </view>
    </view>

    <view v-if="tabIndex === 0">
      <scroll-view scroll-x class="tab-h">
        <view
          v-for="(monthName, index) in dayList"
          :key="monthName"
          :class="['tab-item', dayIndex === index ? 'tab-item-active' : '']"
          @tap="handleMonthSelect(index)"
        >
          {{ monthName }}
        </view>
      </scroll-view>

      <view class="status-row">
        <view class="status">
          <view class="dot-green" />
          <view class="status-label">已入住</view>
        </view>
        <view class="status">
          <view class="dot-red" />
          <view class="status-label">已预定</view>
        </view>
        <view class="status">
          <view class="dot-orange" />
          <view class="status-label">已换房</view>
        </view>
        <view class="status">
          <view class="dot-gray" />
          <view class="status-label">已退房</view>
        </view>
      </view>

      <view class="title">豪华套房</view>
      <scroll-view scroll-x>
        <view class="table">
          <view class="table-row">
            <view
              v-for="(header, hIdx) in scheduleHeaders"
              :key="header"
              :class="hIdx === 0 ? 'table-cell-1' : 'table-cell-2'"
            >
              {{ header }}
            </view>
          </view>
          <view v-for="(row, rIdx) in scheduleRows" :key="rIdx" class="table-row">
            <view
              v-for="(cell, cIdx) in row"
              :key="cIdx"
              :class="cIdx === 0 ? 'table-cell-1' : 'table-cell-3'"
            >
              {{ cell }}
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <view v-if="tabIndex === 1">
      <view class="status-summary">
        <view class="status">
          <view class="dot-green" />
          <view class="status-label">已入住(17)</view>
        </view>
        <view class="status">
          <view class="dot-red" />
          <view class="status-label">已预定(18)</view>
        </view>
        <view class="status">
          <view class="dot-gray" />
          <view class="status-label">空闲(19)</view>
        </view>
      </view>

      <view class="room-section">
        <view class="room-title">豪华套房（入住2）</view>
        <view class="room-grid">
          <view class="room-card room-occupied">
            <view class="room-no">8001</view>
            <view class="room-guest">王子怡</view>
            <view class="room-days">入住4天</view>
          </view>
          <view class="room-card room-reserved">
            <view class="room-no">8001</view>
            <view class="room-guest">王子怡</view>
            <view class="room-days">入住4天</view>
          </view>
          <view class="room-card room-empty">
            <view class="room-no-empty">8001</view>
            <view class="room-empty-text">空房</view>
          </view>
        </view>
      </view>
    </view>

    <view class="bottom-spacer" />
    <BottomTab variant="newTailAfter" :selected="1" />
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
  padding-bottom: 40rpx;
}

.head-tab {
  padding: 20rpx 0;
  background: #ffffff;
  display: flex;
  justify-content: space-around;
}

.tab-active {
  color: #3f6fff;
  font-size: 36rpx;
  font-weight: bold;
}

.tab {
  color: #aaaaaa;
  font-size: 36rpx;
  font-weight: bold;
}

.tab-h {
  width: 100%;
  box-sizing: border-box;
  white-space: nowrap;
  padding: 0 24rpx;
}

.tab-item {
  display: inline-block;
  padding: 10rpx 22rpx;
  border-radius: 8rpx;
  color: #777777;
  font-size: 30rpx;
  background: #ebebeb;
  margin: 28rpx 20rpx 28rpx 0;
}

.tab-item-active {
  color: #3f6fff;
  font-weight: bold;
  background: #e3eaff;
}

.status-row {
  display: flex;
  justify-content: space-between;
  padding: 0 24rpx;
}

.status-summary {
  display: flex;
  justify-content: space-between;
  padding: 24rpx;
  background: #ffffff;
  margin-top: 16rpx;
}

.status {
  display: flex;
  align-items: center;
}

.dot-green,
.dot-red,
.dot-orange,
.dot-gray {
  width: 40rpx;
  height: 38rpx;
  border-radius: 6rpx;
}

.dot-green {
  background: #0bbd71;
}

.dot-red {
  background: #ff4f61;
}

.dot-orange {
  background: #ff6c11;
}

.dot-gray {
  background: #aaaaaa;
}

.status-label {
  margin-left: 10rpx;
  color: #000000;
  font-size: 26rpx;
  font-weight: bold;
}

.title {
  padding: 20rpx 0;
  background: #ffffff;
  text-align: center;
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
  margin-top: 28rpx;
}

.table {
  display: inline-block;
  min-width: 100%;
}

.table-row {
  display: flex;
}

.table-cell-1,
.table-cell-2,
.table-cell-3 {
  height: 88rpx;
  text-align: center;
  line-height: 88rpx;
  font-size: 30rpx;
  border: 1rpx solid #ffffff;
  box-sizing: border-box;
  flex-shrink: 0;
}

.table-cell-1 {
  width: 150rpx;
  background: #ebebeb;
  color: #333333;
}

.table-cell-2 {
  width: 140rpx;
  background: #3f6fff;
  color: #ffffff;
}

.table-cell-3 {
  width: 140rpx;
  background: #0bbd71;
  color: #ffffff;
}

.room-section {
  background: #ffffff;
  padding: 24rpx;
  border-radius: 20rpx;
  margin: 24rpx;
}

.room-title {
  color: #333333;
  font-size: 34rpx;
  font-weight: bold;
}

.room-grid {
  display: flex;
  justify-content: space-between;
  margin-top: 28rpx;
}

.room-card {
  width: 196rpx;
  height: 168rpx;
  border-radius: 10rpx;
  color: #ffffff;
  text-align: center;
  box-sizing: border-box;
}

.room-occupied {
  background: #0bbd71;
}

.room-reserved {
  background: #ff4f61;
}

.room-empty {
  background: #aaaaaa;
}

.room-no {
  font-size: 32rpx;
  font-weight: 600;
  padding-top: 20rpx;
}

.room-guest {
  font-size: 28rpx;
  padding: 6rpx 0;
}

.room-days {
  font-size: 24rpx;
}

.room-no-empty {
  font-size: 32rpx;
  font-weight: 600;
  padding-top: 40rpx;
}

.room-empty-text {
  font-size: 26rpx;
  padding-top: 10rpx;
}

.bottom-spacer {
  height: 140rpx;
}
</style>
