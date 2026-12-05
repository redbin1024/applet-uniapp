<script setup>
import { ref } from 'vue'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const tabList = [{ name: '排房' }, { name: '房态' }]
const dayList = [
  '一月份', '二月份', '三月份', '四月份', '五月份',
  '六月份', '七月份', '八月份', '九月份',
]
const scheduleRows = [
  { time: '8:00', cells: ['课程1', '课程2', '课程3', '课程4', '课程5'] },
  { time: '8:00', cells: ['课程1', '课程2', '课程3', '课程4', '课程5'] },
  { time: '8:00', cells: ['课程1', '课程2', '课程3', '课程4', '课程5'] },
  { time: '8:00', cells: ['课程1', '课程2', '课程3', '课程4', '课程5'] },
]

const tabIndex = ref(0)
const dayIndex = ref(-1)

/** 切换排房与房态顶部页签 */
function switchTab(index) {
  tabIndex.value = index
}

/** 切换月份筛选标签 */
function selectMonth(index) {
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
        @tap="switchTab(index)"
      >{{ item.name }}</view>
    </view>

    <view v-if="tabIndex === 0">
      <scroll-view scroll-x class="tab-h">
        <view
          v-for="(month, index) in dayList"
          :key="month"
          class="tab-item"
          :class="{ 'border-triangle-bottom': dayIndex === index }"
          @tap="selectMonth(index)"
        >{{ month }}</view>
      </scroll-view>

      <view class="status1">
        <view class="status">
          <view class="status1-1" />
          <view class="status2">已入住</view>
        </view>
        <view class="status">
          <view class="status1-2" />
          <view class="status2">已预定</view>
        </view>
        <view class="status">
          <view class="status1-3" />
          <view class="status2">已换房</view>
        </view>
        <view class="status">
          <view class="status1-4" />
          <view class="status2">已退房</view>
        </view>
      </view>

      <view class="title">豪华套房</view>
      <scroll-view scroll-x>
        <view class="container">
          <view class="table">
            <view class="table-row">
              <view class="table-cell-1">时间</view>
              <view class="table-cell-2">周一</view>
              <view class="table-cell-2">周二</view>
              <view class="table-cell-2">周三</view>
              <view class="table-cell-2">周四</view>
              <view class="table-cell-2">周五</view>
            </view>
            <view v-for="(row, rowIndex) in scheduleRows" :key="rowIndex" class="table-row">
              <view class="table-cell-1">{{ row.time }}</view>
              <view v-for="(cell, cellIndex) in row.cells" :key="cellIndex" class="table-cell-3">{{ cell }}</view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <view v-if="tabIndex === 1">
      <view class="status3">
        <view class="status">
          <view class="status1-1" />
          <view class="status2">已入住(17)</view>
        </view>
        <view class="status">
          <view class="status1-2" />
          <view class="status2">已预定(18)</view>
        </view>
        <view class="status">
          <view class="status1-4" />
          <view class="status2">空闲(19)</view>
        </view>
      </view>
      <view class="list">
        <view class="list-title">豪华套房（入住2）</view>
        <view class="list4">
          <view class="list1">
            <view class="list1-1">8001</view>
            <view class="list1-2">王子怡</view>
            <view class="list1-3">入住4天</view>
          </view>
          <view class="list2">
            <view class="list1-1">8001</view>
            <view class="list1-2">王子怡</view>
            <view class="list1-3">入住4天</view>
          </view>
          <view class="list3">
            <view class="list1-4">8001</view>
            <view class="list1-5">空房</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
  padding-bottom: 40rpx;
}

.head-tab {
  padding: 18rpx 0;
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
  font-size: 34rpx;
  white-space: nowrap;
}

.tab-item {
  display: inline-block;
  padding: 8rpx 20rpx;
  border-radius: 6rpx;
  color: #777777;
  font-size: 32rpx;
  background: #ebebeb;
  margin: 36rpx 20rpx 36rpx 0;
}

.border-triangle-bottom {
  position: relative;
  color: #3f6fff;
  font-weight: bold;
}

.status1 {
  display: flex;
  justify-content: space-between;
  padding: 0 24rpx;
}

.status {
  display: flex;
  align-items: center;
}

.status1-1,
.status1-2,
.status1-3,
.status1-4 {
  width: 44rpx;
  height: 42rpx;
  border-radius: 4rpx;
}

.status1-1 { background: #0bbd71; }
.status1-2 { background: #ff4f61; }
.status1-3 { background: #ff6c11; }
.status1-4 { background: #aaaaaa; }

.status2 {
  margin-left: 12rpx;
  color: #000000;
  font-size: 28rpx;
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

.table-row {
  display: flex;
  justify-content: space-between;
}

.table-cell-1 {
  width: 150rpx;
  height: 88rpx;
  background: #ebebeb;
  text-align: center;
  line-height: 88rpx;
  color: #333333;
  font-size: 34rpx;
}

.table-cell-2 {
  width: 140rpx;
  height: 88rpx;
  background: #3f6fff;
  text-align: center;
  line-height: 88rpx;
  color: #ffffff;
  font-size: 34rpx;
}

.table-cell-3 {
  width: 140rpx;
  height: 88rpx;
  background: #0bbd71;
  text-align: center;
  line-height: 88rpx;
  color: #ffffff;
  font-size: 34rpx;
}

.status3 {
  display: flex;
  justify-content: space-between;
  padding: 24rpx;
  background: #ffffff;
}

.list {
  background: #ffffff;
  padding: 24rpx;
  border-radius: 20rpx;
  margin: 24rpx;
}

.list-title {
  color: #333333;
  font-size: 34rpx;
  font-weight: bold;
}

.list4 {
  display: flex;
  justify-content: space-between;
}

.list1,
.list2,
.list3 {
  width: 160rpx;
  height: 160rpx;
  border-radius: 4rpx;
  margin-top: 30rpx;
  color: #ffffff;
  text-align: center;
}

.list1 { background: #0bbd71; }
.list2 { background: #ff4f61; }
.list3 { background: #aaaaaa; }

.list1-1 { font-size: 32rpx; padding-top: 18rpx; }
.list1-2 { font-size: 28rpx; padding: 4rpx 0; }
.list1-3 { font-size: 24rpx; }
.list1-4 { padding-top: 36rpx; }
.list1-5 { padding-top: 8rpx; }
</style>
