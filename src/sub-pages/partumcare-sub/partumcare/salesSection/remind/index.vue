<template>
  <view class="main">
    <view class="form_group">
      <view class="form_con">
        <view class="form_label">日期选择</view>
      </view>
      <view class="form_input">
        <picker mode="date" :value="fullDateValue" class="full-picker" @change="handleDateChange">
          <view class="picker">
            <text>{{ detail.date || '选择日期' }}</text>
            <image
              class="right-icon"
              src="http://cdn.xiaodingdang1.com/2024/09/05/4e71de9a60cb4872b420cac243700ff3.png"
            />
          </view>
        </picker>
      </view>
    </view>

    <view class="form_group">
      <view class="form_con">
        <view class="form_label">时间选择</view>
      </view>
      <view class="form_input">
        <picker
          mode="time"
          :value="time"
          start="00:00"
          end="23:59"
          class="full-picker"
          @change="handleTimeChange"
        >
          <view class="picker">
            <text>{{ time || '选择时间' }}</text>
            <image
              class="right-icon"
              src="http://cdn.xiaodingdang1.com/2024/09/05/4e71de9a60cb4872b420cac243700ff3.png"
            />
          </view>
        </picker>
      </view>
    </view>

    <view class="form_group wrap-group">
      <view class="form_input text_input">
        <textarea
          v-model="detail.description"
          class="desc-textarea"
          maxlength="150"
          placeholder="请填写事项提醒..."
        />
      </view>
    </view>

    <view v-if="detail.reminderDate || detail.description" class="form_group wrap-group">
      <view class="form_con full-w">
        <view class="form_label title">{{ detail.reminderDate }}</view>
      </view>
      <view v-if="detail.description" class="form_input preview-wrap">
        <view class="label_content">
          <view class="red-dot"></view>
          <view class="tips">事项提醒:</view>
          <view class="text">{{ detail.description }}</view>
        </view>
      </view>
    </view>

    <view class="btn-area">
      <button class="btn_class" @tap="handleSubmit">确定</button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { fetchCkReminder, saveCkReminder } from '../../../api.js'

const reminderId = ref('')
const customerId = ref('')
const time = ref('')
const fullDateValue = ref('')

const detail = reactive({
  date: '',
  time: '',
  description: '',
  reminderDate: '',
})

/**
 * 加载已有事项提醒详情进行回显。
 */
async function loadReminder() {
  if (!reminderId.value) return
  try {
    const data = await fetchCkReminder({ reminderId: reminderId.value })
    detail.date = data.date || ''
    detail.time = data.time || ''
    detail.description = data.description || ''
    detail.reminderDate = data.reminderDate || ''
    time.value = data.time || ''
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 日期选择回调，按原逻辑截取 MM-DD 格式保存。
 *
 * @param {any} e picker change 事件
 */
function handleDateChange(e) {
  fullDateValue.value = e.detail.value
  const arr = e.detail.value.split('-')
  if (arr.length === 3) {
    detail.date = `${arr[1]}-${arr[2]}`
  }
}

/**
 * 时间选择回调。
 *
 * @param {any} e time picker change 事件
 */
function handleTimeChange(e) {
  time.value = e.detail.value
  detail.time = e.detail.value
}

/**
 * 提交事项提醒表单并返回上一页。
 */
async function handleSubmit() {
  try {
    await saveCkReminder({
      date: detail.date,
      customerId: customerId.value,
      time: time.value,
      description: detail.description,
    })
    uni.showToast({ title: '操作成功', icon: 'success', duration: 2000 })
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 500)
  } catch (err) {
    uni.showToast({ title: err.message || '提交失败', icon: 'none', duration: 2000 })
  }
}

onLoad((options) => {
  reminderId.value = options?.reminderId ? String(options.reminderId) : ''
  customerId.value = options?.customerId ? String(options.customerId) : ''
})

onShow(() => {
  if (reminderId.value) {
    loadReminder()
  }
})
</script>

<style scoped lang="scss">
.main {
  padding: 0 32rpx 200rpx;
  min-height: 100vh;
  background: #ffffff;
  box-sizing: border-box;
}
.form_group {
  font-size: 28rpx;
  color: #8f959e;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #f5f5f5;
}
.wrap-group {
  flex-wrap: wrap;
  border-bottom: none;
}
.form_con {
  display: flex;
  align-items: center;
}
.full-w {
  width: 100%;
}
.form_label {
  font-size: 28rpx;
  color: #333333;
}
.title {
  font-weight: 500;
  font-size: 36rpx;
  color: #333333;
  margin-top: 20rpx;
}
.form_input {
  flex: 1;
  padding: 26rpx 0 26rpx 24rpx;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.full-picker {
  width: 100%;
}
.picker {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  font-size: 28rpx;
  color: #333333;
}
.right-icon {
  height: 16rpx;
  width: 8rpx;
  margin-left: 12rpx;
}
.text_input {
  width: 100%;
  border-radius: 20rpx;
  border: 2rpx solid #ebebeb;
  margin: 20rpx 0;
  padding: 24rpx;
  box-sizing: border-box;
}
.desc-textarea {
  width: 100%;
  height: 200rpx;
  font-size: 28rpx;
  color: #333333;
}
.preview-wrap {
  width: 100%;
  padding-left: 0;
  justify-content: flex-start;
}
.label_content {
  display: flex;
  align-items: center;
  width: 100%;
  margin-top: 12rpx;
}
.red-dot {
  background: #ff0000;
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  flex-shrink: 0;
}
.tips {
  font-size: 28rpx;
  color: #777777;
  margin: 0 12rpx;
}
.text {
  font-size: 28rpx;
  color: #333333;
}
.btn-area {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  padding: 24rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
  z-index: 9;
}
.btn_class {
  background: #3f6fff;
  border-radius: 96rpx;
  font-weight: 500;
  font-size: 28rpx;
  color: #ffffff;
  height: 88rpx;
  line-height: 88rpx;
  width: 100%;
  margin: 0;
}
.btn_class::after {
  display: none;
}
</style>
