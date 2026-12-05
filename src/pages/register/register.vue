<script setup>
import { reactive, ref } from 'vue'
import PageNavigation from '../../ui/PageNavigation.vue'
import { submitMerchantApply } from '../../api/clientSide.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'

useShare('商家注册')

const submitting = ref(false)
const form = reactive({
  merchantName: '',
  contactName: '',
  contactPhone: '',
  address: '请选择城市',
})

/**
 * 监听省市区选择器变更并拼接完整城市地址
 * @param {object} event 地区选择事件
 */
function handleRegionChange(event) {
  const value = event.detail.value || []
  form.address = value.join('')
}

/**
 * 联系电话失焦时校验中国大陆手机号格式
 */
function handlePhoneBlur() {
  const phone = form.contactPhone.trim()
  if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
    showFeedback('手机号格式不正确')
    form.contactPhone = ''
  }
}

/** 校验商家入驻必填信息并提交申请 */
async function handleSubmit() {
  if (submitting.value) return
  if (!form.merchantName.trim()) return showFeedback('请填写商家名称')
  if (!form.contactName.trim()) return showFeedback('请填写联系人姓名')
  if (!form.contactPhone.trim()) return showFeedback('请填写联系电话')
  if (!/^1[3-9]\d{9}$/.test(form.contactPhone.trim())) return showFeedback('手机号格式不正确')
  if (form.address === '请选择城市') return showFeedback('请选择城市')

  submitting.value = true
  try {
    await submitMerchantApply({ ...form })
    showFeedback('提交成功', 'success')
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 1200)
  } catch (error) {
    submitting.value = false
    showFeedback(error?.message || '提交失败')
  }
}
</script>

<template>
  <view class="main">
    <PageNavigation title="注册" :back="true" />
    <view class="mainss">
      <view class="title">注册账户</view>
      <view class="form-wrap">
        <view class="field-group">
          <view class="title-name">*商家名称</view>
          <view class="input-box">
            <input
              v-model="form.merchantName"
              type="text"
              placeholder="请输入商家名称"
              placeholder-class="b-placeholder"
              class="field-input"
            />
          </view>
        </view>

        <view class="field-group">
          <view class="title-name">*联系人姓名</view>
          <view class="input-box">
            <input
              v-model="form.contactName"
              type="text"
              placeholder="请输入联系人姓名"
              placeholder-class="b-placeholder"
              class="field-input"
            />
          </view>
        </view>

        <view class="field-group">
          <view class="title-name">*联系电话</view>
          <view class="input-box">
            <input
              v-model="form.contactPhone"
              type="number"
              maxlength="11"
              placeholder="请输入联系电话"
              placeholder-class="b-placeholder"
              class="field-input"
              @blur="handlePhoneBlur"
            />
          </view>
          <view class="hint">会有工作人员与您联系开通权限</view>
        </view>

        <view class="field-group">
          <view class="title-name">*城市</view>
          <view class="input-box">
            <picker mode="region" @change="handleRegionChange">
              <view :class="['picker', form.address === '请选择城市' ? 'picker-placeholder' : '']">
                {{ form.address }}
              </view>
            </picker>
          </view>
        </view>
      </view>

      <view class="log-btn" @tap="handleSubmit">{{ submitting ? '提交中...' : '提交' }}</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: url('http://cdn.xiaodingdang1.com/2024/09/19/0cca984030ab4859acf3f11cdd8f1330.png') no-repeat top / 100% auto;
  background-color: #16a0f8;
}

.mainss {
  padding: 56rpx 64rpx 80rpx;
  box-sizing: border-box;
}

.title {
  font-size: 60rpx;
  color: #ffffff;
  font-weight: bold;
}

.form-wrap {
  margin-top: 48rpx;
}

.field-group {
  margin-top: 28rpx;
}

.title-name {
  color: #ffffff;
  font-size: 28rpx;
}

.input-box {
  padding: 0 20rpx;
  background: #f8f8f8;
  border-radius: 10rpx;
  margin-top: 14rpx;
}

.field-input {
  height: 76rpx;
  line-height: 76rpx;
  font-size: 28rpx;
  color: #1e293b;
}

.b-placeholder {
  color: #aaaaaa;
}

.picker {
  height: 76rpx;
  line-height: 76rpx;
  font-size: 28rpx;
  color: #1e293b;
}

.picker-placeholder {
  color: #aaaaaa;
}

.hint {
  color: rgba(255, 255, 255, 0.9);
  font-size: 24rpx;
  margin-top: 10rpx;
}

.log-btn {
  width: 100%;
  height: 100rpx;
  background: #ffffff;
  color: #16a0f8;
  font-size: 32rpx;
  font-weight: 600;
  text-align: center;
  line-height: 100rpx;
  border-radius: 200rpx;
  margin-top: 88rpx;
}
</style>
