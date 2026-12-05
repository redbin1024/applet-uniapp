<template>
  <view class="main">
    <view class="coment">
      <view>
        <text class="required">*</text>
        <text class="title">请假类型</text>
      </view>
      <picker :value="typeIndex >= 0 ? typeIndex : 0" :range="typeList" @change="handleTypeChange">
        <view class="inp">
          <view :class="{ filled: !!typeName }">{{ typeName || '请选择请假类型' }}</view>
          <image
            src="http://cdn.xiaodingdang1.com/2025/08/21/c4d579efe15948fbb2bc4bd5a9aa4c6f.png"
            class="arrow-icon"
          />
        </view>
      </picker>
    </view>

    <view class="coment">
      <view>
        <text class="required">*</text>
        <text class="title">开始时间</text>
      </view>
      <view class="inps">
        <picker mode="date" :value="startDate" class="half-picker" @change="handleStartDateChange">
          <view class="inps1" :class="{ filled: !!startDate }">{{ startDate || '日期' }}</view>
        </picker>
        <picker
          mode="multiSelector"
          :value="startTimeIndex"
          :range="timeArray"
          class="half-picker"
          @change="handleStartTimeChange"
        >
          <view class="inps1" :class="{ filled: !!startTime }">{{ startTime || '时间' }}</view>
        </picker>
      </view>
    </view>

    <view class="coment">
      <view>
        <text class="required">*</text>
        <text class="title">结束时间</text>
      </view>
      <view class="inps">
        <picker mode="date" :value="endDate" class="half-picker" @change="handleEndDateChange">
          <view class="inps1" :class="{ filled: !!endDate }">{{ endDate || '日期' }}</view>
        </picker>
        <picker
          mode="multiSelector"
          :value="endTimeIndex"
          :range="timeArray"
          class="half-picker"
          @change="handleEndTimeChange"
        >
          <view class="inps1" :class="{ filled: !!endTime }">{{ endTime || '时间' }}</view>
        </picker>
      </view>
    </view>

    <view class="coment">
      <view>
        <text class="required">*</text>
        <text class="title">请假事由</text>
      </view>
      <view class="textarea">
        <textarea v-model="reason" placeholder="请输入请假事由" class="reason-textarea" />
      </view>
    </view>

    <view class="black"></view>
    <view class="btn">
      <view class="btn1" @tap="handleSubmit">提交申请</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { createCkLeave } from '../../api.js'

const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))
const seconds = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))
const timeArray = [hours, minutes, seconds]
const typeList = ['事假', '病假', '调休', '年假', '其他']

const typeIndex = ref(-1)
const typeName = ref('')
const startDate = ref('')
const startTime = ref('')
const endDate = ref('')
const endTime = ref('')
const reason = ref('')
const startTimeIndex = ref([0, 0, 0])
const endTimeIndex = ref([0, 0, 0])

/**
 * 选择请假类型。
 *
 * @param {any} e picker change 事件
 */
function handleTypeChange(e) {
  const idx = Number(e.detail.value)
  typeIndex.value = idx
  typeName.value = typeList[idx] || ''
}

/**
 * 选择开始日期。
 *
 * @param {any} e picker change 事件
 */
function handleStartDateChange(e) {
  startDate.value = e.detail.value
}

/**
 * 选择开始时分秒。
 *
 * @param {any} e multiSelector picker change 事件
 */
function handleStartTimeChange(e) {
  const arr = e.detail.value
  startTimeIndex.value = arr
  startTime.value = `${timeArray[0][arr[0]]}:${timeArray[1][arr[1]]}:${timeArray[2][arr[2]]}`
}

/**
 * 选择结束日期。
 *
 * @param {any} e picker change 事件
 */
function handleEndDateChange(e) {
  endDate.value = e.detail.value
}

/**
 * 选择结束时分秒。
 *
 * @param {any} e multiSelector picker change 事件
 */
function handleEndTimeChange(e) {
  const arr = e.detail.value
  endTimeIndex.value = arr
  endTime.value = `${timeArray[0][arr[0]]}:${timeArray[1][arr[1]]}:${timeArray[2][arr[2]]}`
}

/**
 * 校验请假时间与事由并提交请假申请。
 */
async function handleSubmit() {
  if (!typeName.value) {
    uni.showToast({ title: '请选择请假类型', icon: 'none' })
    return
  }
  if (!startDate.value || !startTime.value) {
    uni.showToast({ title: '请选择开始时间', icon: 'none' })
    return
  }
  if (!endDate.value || !endTime.value) {
    uni.showToast({ title: '请选择结束时间', icon: 'none' })
    return
  }
  if (!reason.value.trim()) {
    uni.showToast({ title: '请填写请假事由', icon: 'none' })
    return
  }

  const startMs = new Date(`${startDate.value} ${startTime.value}`.replace(/-/g, '/')).getTime()
  const endMs = new Date(`${endDate.value} ${endTime.value}`.replace(/-/g, '/')).getTime()
  if (endMs <= startMs) {
    uni.showToast({ title: '结束时间必须晚于开始时间', icon: 'none' })
    return
  }

  uni.showLoading({ title: '提交中...' })
  try {
    await createCkLeave({
      leaveCategory: typeName.value,
      startTime: `${startDate.value} ${startTime.value}`,
      endTime: `${endDate.value} ${endTime.value}`,
      reason: reason.value.trim(),
    })
    uni.hideLoading()
    uni.showToast({ title: '提交成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    uni.hideLoading()
    uni.showToast({ title: err.message || '提交失败', icon: 'none' })
  }
}
</script>

<style scoped lang="scss">
.main {
  background: #f1f3f4;
  min-height: 100vh;
  padding: 24rpx 30rpx;
  box-sizing: border-box;
}
.coment {
  margin-bottom: 20rpx;
}
.required {
  color: #ff0000;
}
.title {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}
.inp {
  padding: 26rpx 24rpx;
  background: #fff;
  margin-top: 20rpx;
  color: #8f959e;
  font-size: 28rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 12rpx;
}
.filled {
  color: #333333;
}
.arrow-icon {
  width: 22rpx;
  height: 22rpx;
}
.inps {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.half-picker {
  width: 48%;
}
.inps1 {
  padding: 26rpx 24rpx;
  background: #fff;
  margin-top: 20rpx;
  color: #8f959e;
  font-size: 28rpx;
  text-align: center;
  border-radius: 12rpx;
  box-sizing: border-box;
}
.textarea {
  background: #ffffff;
  padding: 26rpx;
  border-radius: 12rpx;
  margin-top: 20rpx;
  height: 180rpx;
  width: 100%;
  box-sizing: border-box;
}
.reason-textarea {
  width: 100%;
  height: 100%;
  font-size: 28rpx;
  color: #333;
}
.btn {
  position: fixed;
  bottom: 0;
  left: 0;
  padding: 20rpx 24rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #fff;
  width: 100%;
  z-index: 99;
  box-sizing: border-box;
}
.btn1 {
  background: #3f6fff;
  color: #fff;
  font-size: 28rpx;
  border-radius: 100rpx;
  width: 100%;
  height: 92rpx;
  line-height: 92rpx;
  text-align: center;
}
.black {
  height: 160rpx;
}
</style>
