<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchMyReminders } from '../../../api/tailAfter.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('事项提醒')

const myReminders = ref([])

/** 获取当前用户的全部事项提醒列表 */
async function loadReminders() {
  try {
    const res = await fetchMyReminders()
    myReminders.value = Array.isArray(res?.data) ? res.data : []
  } catch (error) {
    showFeedback(error?.message || '获取提醒事项失败')
  }
}

onLoad(() => {
  loadReminders()
})
</script>

<template>
  <view class="main">
    <view v-for="(item, index) in myReminders" :key="item.id || index" class="list">
      <view class="title">{{ item.reminderDate || '--' }}</view>
      <view class="list1">
        <view class="dot" />
        <view class="title1">事项提醒：</view>
        <view class="title2">{{ item.title || '--' }}</view>
      </view>
      <view class="list1">
        <view class="dot-spacer" />
        <view class="title1">备注：</view>
        <view class="title2">{{ item.description || '暂无' }}</view>
      </view>
    </view>
    <view v-if="myReminders.length === 0" class="empty-tip">暂无提醒事项</view>
  </view>
</template>

<style scoped lang="scss">
.main {
  background-color: #f8f9f9;
  min-height: 100vh;
  padding: 32rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.list {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.list1 {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.title {
  color: #333333;
  font-size: 34rpx;
  font-weight: bold;
}

.title1 {
  width: 150rpx;
  margin-left: 12rpx;
  color: #777777;
  font-size: 28rpx;
  flex-shrink: 0;
}

.title2 {
  flex: 1;
  font-size: 28rpx;
  color: #333333;
}

.dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #ff0000;
  flex-shrink: 0;
}

.dot-spacer {
  width: 14rpx;
  height: 14rpx;
  flex-shrink: 0;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
