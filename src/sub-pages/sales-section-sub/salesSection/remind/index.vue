<template>
  <view class="page-container">
    <view class="main-content">
      <!-- 时间设置 -->
      <view class="card">
        <view class="card-title">提醒时间</view>
        <view class="form-row">
          <view class="form-label">日期选择</view>
          <picker mode="date" :value="pickerDateValue" @change="handleDateChange">
            <view class="picker">
              <text :class="detail.date ? 'picker-val' : 'picker-placeholder'">
                {{ detail.date || '选择日期' }}
              </text>
              <view class="right-icon icon-chevron-right"></view>
            </view>
          </picker>
        </view>
        <view class="form-divider"></view>
        <view class="form-row">
          <view class="form-label">时间选择</view>
          <picker mode="time" :value="time" start="00:00" end="23:59" @change="handleTimeChange">
            <view class="picker">
              <text :class="time ? 'picker-val' : 'picker-placeholder'">
                {{ time || '选择时间' }}
              </text>
              <view class="right-icon icon-chevron-right"></view>
            </view>
          </picker>
        </view>
      </view>

      <!-- 提醒内容 -->
      <view class="card">
        <view class="card-title">提醒内容</view>
        <textarea
          v-model="detail.description"
          class="follow-textarea"
          maxlength="150"
          placeholder="请填写事项提醒..."
          placeholder-class="textarea-placeholder"
        />
      </view>

      <!-- 提醒预览 -->
      <view v-if="detail.description || detail.reminderDate" class="card">
        <view v-if="detail.reminderDate" class="card-title">{{ detail.reminderDate }}</view>
        <view v-if="detail.description" class="preview-row">
          <view class="preview-dot"></view>
          <view class="preview-tips">事项提醒：</view>
          <view class="preview-text">{{ detail.description }}</view>
        </view>
      </view>
    </view>

    <view class="btn-area">
      <button class="btn_class" @tap="handleSubmit">确定</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { fetchReminderDetail, saveReminder } from '../../api.js'

const reminderId = ref('')
const customerId = ref('')
const time = ref('')
const pickerDateValue = ref('')
const detail = reactive({
  date: '',
  time: '',
  description: '',
  reminderDate: '',
})

/**
 * 加载已有事项提醒详情并回显表单。
 *
 * @returns {Promise<void>}
 */
async function loadReminderDetail() {
  if (!reminderId.value) return
  try {
    const data = await fetchReminderDetail(reminderId.value)
    Object.assign(detail, data)
    time.value = data.time || ''
  } catch (err) {
    uni.showToast({ title: err?.message || '获取提醒详情失败', icon: 'none' })
  }
}

/**
 * 日期选择器变更回调（与原生一致截取 MM-DD 格式）。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleDateChange(e) {
  pickerDateValue.value = e.detail.value
  const parts = String(e.detail.value || '').split('-')
  if (parts.length >= 3) {
    detail.date = `${parts[1]}-${parts[2]}`
  }
}

/**
 * 时间选择器变更回调。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleTimeChange(e) {
  time.value = e.detail.value
  detail.time = e.detail.value
}

/**
 * 提交创建或修改事项提醒表单。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  const payload = {
    ...detail,
    reminderId: reminderId.value,
    customerId: customerId.value,
  }
  try {
    await saveReminder(payload)
    uni.showToast({ title: '操作成功', icon: 'success', duration: 2000 })
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 500)
  } catch (err) {
    uni.showToast({ title: err?.message || '保存提醒失败', icon: 'none', duration: 2000 })
  }
}

onLoad((options) => {
  reminderId.value = (options && options.reminderId) || ''
  customerId.value = (options && options.customerId) || ''
})

onShow(() => {
  if (reminderId.value) {
    loadReminderDetail()
  }
})
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background: #eff6ff;
  box-sizing: border-box;
}

.main-content {
  padding: 24rpx 24rpx 200rpx;
}

.card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.02);
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 8rpx;
}

.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 0;
}

.form-label {
  font-size: 28rpx;
  color: #4b5563;
  flex-shrink: 0;
}

.picker {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.picker-val {
  font-size: 28rpx;
  font-weight: 500;
  color: #1f2937;
}

.picker-placeholder {
  font-size: 28rpx;
  color: #9ca3af;
}

.right-icon {
  width: 28rpx;
  height: 28rpx;
  background-color: #9ca3af;
  flex-shrink: 0;
}

.form-divider {
  width: 100%;
  height: 1rpx;
  background: #f3f4f6;
}

.follow-textarea {
  width: 100%;
  box-sizing: border-box;
  height: 200rpx;
  background: #f9fafb;
  border-radius: 20rpx;
  border: 1rpx solid #e5e7eb;
  padding: 24rpx;
  margin-top: 16rpx;
  font-size: 28rpx;
  color: #1f2937;
}

.textarea-placeholder {
  color: #9ca3af;
}

.preview-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
  background: #f9fafb;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  margin-top: 16rpx;
}

.preview-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  flex-shrink: 0;
}

.preview-tips {
  font-size: 28rpx;
  color: #6b7280;
}

.preview-text {
  font-size: 28rpx;
  color: #1f2937;
  font-weight: 500;
  flex: 1;
  word-break: break-all;
}

.btn-area {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.04);
  z-index: 9;
}

.btn_class {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 100rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  padding: 22rpx 0;
  width: 100% !important;
  box-shadow: 0 8rpx 24rpx rgba(99, 102, 241, 0.35);
}

.btn_class::after {
  display: none;
}

.icon-chevron-right {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='9 18 15 12 9 6'/%3E%3C/svg%3E");
  -webkit-mask-size: cover;
  mask-size: cover;
}
</style>
