<template>
  <view class="container">
    <view class="section">
      <view class="section-title">写跟进</view>
      <view class="input-area">
        <textarea
          v-model="content"
          class="textarea"
          placeholder="请填写跟进..."
          placeholder-class="placeholder"
          maxlength="500"
        />
      </view>
    </view>

    <view class="section history-section">
      <view class="section-title">跟进历史</view>
      <view class="timeline">
        <view
          v-for="(item, index) in historyList"
          :key="item.id || index"
          class="timeline-item"
        >
          <view v-if="index !== historyList.length - 1" class="timeline-line"></view>
          <view class="timeline-dot"></view>
          <view class="timeline-content">
            <view class="timeline-date">{{ item.followUpDate }}</view>
            <view class="timeline-text">{{ item.notes }}</view>
          </view>
        </view>
      </view>
    </view>

    <view class="footer">
      <button class="confirm-btn" @tap="handleConfirm">确认</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { addCkFollowLog, fetchCkFollowLogs } from '../../../api.js'

const customerId = ref('')
const content = ref('')
const historyList = ref([])

/**
 * 加载产康客户历史跟进记录。
 */
async function loadFollowLogs() {
  if (!customerId.value) return
  try {
    historyList.value = await fetchCkFollowLogs({ customerId: customerId.value })
  } catch {
    historyList.value = []
  }
}

/**
 * 提交新的产康跟进记录并返回上一页。
 */
async function handleConfirm() {
  if (!content.value.trim()) {
    uni.showToast({ title: '请输入跟进内容', icon: 'none' })
    return
  }
  uni.showLoading({ title: '提交中...' })
  try {
    await addCkFollowLog({
      customerId: customerId.value,
      notes: content.value.trim(),
    })
    uni.hideLoading()
    uni.showToast({ title: '提交成功', icon: 'success' })
    content.value = ''
    uni.navigateBack()
  } catch (err) {
    uni.hideLoading()
    uni.showToast({ title: err.message || '提交失败', icon: 'none' })
  }
}

onLoad((options) => {
  if (options?.id) {
    customerId.value = String(options.id)
    loadFollowLogs()
  }
})
</script>

<style scoped lang="scss">
page {
  background-color: #f8f9fb;
}
.container {
  padding: 32rpx 32rpx 160rpx;
  min-height: 100vh;
  background-color: #f8f9fb;
  box-sizing: border-box;
}
.section {
  margin-bottom: 48rpx;
  width: 100%;
}
.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 24rpx;
}
.input-area {
  background: #ffffff;
  border: 2rpx solid #3f6fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-sizing: border-box;
}
.textarea {
  width: 100%;
  height: 200rpx;
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
}
.placeholder {
  color: #999999;
}
.timeline {
  padding-left: 10rpx;
  padding-top: 10rpx;
}
.timeline-item {
  position: relative;
  padding-left: 40rpx;
  padding-bottom: 60rpx;
}
.timeline-item:last-child {
  padding-bottom: 0;
}
.timeline-dot {
  position: absolute;
  left: 0;
  top: 10rpx;
  width: 24rpx;
  height: 24rpx;
  background-color: #3f6fff;
  border-radius: 50%;
  z-index: 2;
}
.timeline-line {
  position: absolute;
  left: 11rpx;
  top: 34rpx;
  bottom: -10rpx;
  width: 2rpx;
  background-color: #3f6fff;
  z-index: 1;
}
.timeline-content {
  display: flex;
  flex-direction: column;
}
.timeline-date {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 12rpx;
  line-height: 1;
  margin-top: 6rpx;
}
.timeline-text {
  font-size: 28rpx;
  color: #999999;
  line-height: 1.6;
}
.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
  z-index: 100;
}
.confirm-btn {
  background-color: #3f6fff;
  color: #ffffff;
  font-size: 32rpx;
  border-radius: 48rpx;
  height: 88rpx;
  line-height: 88rpx;
  border: none;
  margin: 0;
}
.confirm-btn::after {
  border: none;
}
</style>
