<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { createLeadReminder } from '../../../api/tailAfter.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('事项提醒')

const customerId = ref('')
const date = ref('')
const time = ref('')
const description = ref('')
const submitting = ref(false)

/**
 * 提取日期字符串中的月-日（MM-DD）片段
 * @param {string} dateStr YYYY-MM-DD 格式日期
 * @returns {string} MM-DD 字符串
 */
function formatMonthDay(dateStr) {
  const parts = String(dateStr || '').split('-')
  if (parts.length >= 3) {
    return `${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
  }
  return dateStr
}

/**
 * 选择提醒日期
 * @param {object} event 日期选择器事件
 */
function handleDateChange(event) {
  date.value = event.detail.value || ''
}

/**
 * 选择提醒时间
 * @param {object} event 时间选择器事件
 */
function handleTimeChange(event) {
  time.value = event.detail.value || ''
}

/** 校验并提交创建提醒事项 */
async function handleSubmit() {
  if (submitting.value) return
  if (!date.value) return showFeedback('请选择日期')
  if (!time.value) return showFeedback('请选择时间')

  submitting.value = true
  try {
    const payload = {
      customerId: customerId.value,
      date: formatMonthDay(date.value),
      time: `${time.value}:00`,
    }
    if (description.value.trim()) {
      payload.description = description.value.trim()
    }
    await createLeadReminder(payload)
    showFeedback('创建成功', 'success')
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 1200)
  } catch (error) {
    submitting.value = false
    showFeedback(error?.message || '创建提醒失败')
  }
}

onLoad((options = {}) => {
  customerId.value = String(options.customerId || '')
})
</script>

<template>
  <view class="main">
    <view class="content">
      <view class="list">
        <view class="label">日期选择</view>
        <view class="section">
          <picker mode="date" :value="date" @change="handleDateChange">
            <view class="picker">{{ date || '请选择日期' }}</view>
          </picker>
        </view>
      </view>
      <view class="fgx" />
      <view class="list">
        <view class="label">时间选择</view>
        <view class="section">
          <picker mode="time" :value="time" start="00:00" end="23:59" @change="handleTimeChange">
            <view class="picker">{{ time || '请选择时间' }}</view>
          </picker>
        </view>
      </view>
    </view>

    <view class="remark">
      <textarea v-model="description" placeholder="请填写备注" class="textarea" />
    </view>

    <view class="btn">
      <view class="btn-config" @tap="handleSubmit">{{ submitting ? '提交中...' : '确定' }}</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  background: #f8f9f9;
  padding-top: 20rpx;
  padding-bottom: 180rpx;
  min-height: 100vh;
  box-sizing: border-box;
}

.list {
  padding: 24rpx;
  background: #ffffff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 28rpx;
}

.label {
  color: #333333;
}

.fgx {
  width: 100%;
  height: 2rpx;
  background: #ebebeb;
}

.section {
  color: #64748b;
}

.remark {
  background: #ffffff;
  margin-top: 20rpx;
  padding: 32rpx 24rpx;
}

.textarea {
  border: 2rpx solid #ebebeb;
  width: 100%;
  height: 240rpx;
  padding: 24rpx;
  border-radius: 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.btn {
  width: 100%;
  position: fixed;
  bottom: 0;
  left: 0;
  padding: 20rpx 24rpx 52rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.btn-config {
  width: 100%;
  height: 84rpx;
  line-height: 84rpx;
  text-align: center;
  background: #3f6fff;
  border-radius: 12rpx;
  color: #ffffff;
  font-size: 30rpx;
}
</style>
