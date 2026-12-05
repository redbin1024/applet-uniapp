<script setup>
import { reactive, ref } from 'vue'
import { applyMerchant } from '../../../api/employee.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const PHONE_REGEX = /^1[3-9]\d{9}$/

const region = ref([])
const form = reactive({
  merchantName: '',
  contactName: '',
  contactPhone: '',
  address: '',
  password: '',
})

const submitTask = useTask(async (payload) => {
  await applyMerchant(payload)
  showFeedback('提交成功')
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1500)
})

/** 选择企业所在省市区地址 */
function onRegionChange(event) {
  const value = event.detail.value || []
  region.value = value
  form.address = value.join('')
}

/** 失焦校验联系人手机号格式 */
function validatePhoneOnBlur() {
  const phone = form.contactPhone.trim()
  if (phone && !PHONE_REGEX.test(phone)) {
    showFeedback('手机号格式不正确')
    form.contactPhone = ''
  }
}

/** 校验表单并提交商家入驻申请 */
function handleSubmit() {
  if (!form.merchantName.trim()) {
    showFeedback('请填写企业名称')
    return
  }
  if (!form.contactName.trim()) {
    showFeedback('请填写联系人姓名')
    return
  }
  if (!form.contactPhone.trim()) {
    showFeedback('请填写联系电话')
    return
  }
  if (!PHONE_REGEX.test(form.contactPhone.trim())) {
    showFeedback('手机号格式不正确')
    return
  }
  if (!form.password.trim()) {
    showFeedback('请填写密码')
    return
  }
  if (!form.address) {
    showFeedback('请选择企业地址')
    return
  }
  submitTask.run({
    merchantName: form.merchantName.trim(),
    contactName: form.contactName.trim(),
    contactPhone: form.contactPhone.trim(),
    address: form.address,
    password: form.password.trim(),
  })
}

/** 取消入驻并返回上一页 */
function handleCancel() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="page-wrap">
    <PageNavigation title="商家入驻" back />
    <view class="main-container">
      <view class="register-card">
        <view class="header-section">
          <view class="title">商家入驻</view>
          <view class="subtitle">填写企业信息，开启您的数字化运营之旅</view>
        </view>

        <view class="form-section">
          <view class="form-item">
            <view class="form-label"><text class="required">*</text>企业名称</view>
            <view class="input-group">
              <input
                v-model="form.merchantName"
                type="text"
                placeholder="请输入企业名称"
                class="custom-input"
                placeholder-class="custom-placeholder"
              />
            </view>
          </view>

          <view class="form-item">
            <view class="form-label"><text class="required">*</text>联系人</view>
            <view class="input-group">
              <input
                v-model="form.contactName"
                type="text"
                placeholder="请输入联系人姓名"
                class="custom-input"
                placeholder-class="custom-placeholder"
              />
            </view>
          </view>

          <view class="form-item">
            <view class="form-label"><text class="required">*</text>联系电话</view>
            <view class="input-group">
              <input
                v-model="form.contactPhone"
                type="number"
                placeholder="请输入联系电话"
                class="custom-input"
                placeholder-class="custom-placeholder"
                @blur="validatePhoneOnBlur"
              />
            </view>
          </view>

          <view class="form-item">
            <view class="form-label"><text class="required">*</text>登录密码</view>
            <view class="input-group">
              <input
                v-model="form.password"
                type="text"
                password
                placeholder="请设置登录密码"
                class="custom-input"
                placeholder-class="custom-placeholder"
              />
            </view>
          </view>

          <view class="form-item">
            <view class="form-label"><text class="required">*</text>企业地址</view>
            <picker mode="region" :value="region" @change="onRegionChange">
              <view class="input-group address-group">
                <view class="picker-text" :class="{ 'picker-selected': form.address }">
                  {{ form.address || '请选择企业地址' }}
                </view>
                <text class="arrow-icon">›</text>
              </view>
            </picker>
          </view>
        </view>

        <view class="action-section">
          <view class="btn-primary" @tap="handleSubmit">
            {{ submitTask.pending.value ? '提交中...' : '提交申请' }}
          </view>
          <view class="btn-secondary" @tap="handleCancel">取消</view>
        </view>

        <view class="tips-section">
          <view class="tips-icon">💡</view>
          <view class="tips-text">提交后会有工作人员与您联系，审核通过后即可使用系统</view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
page {
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.page-wrap {
  min-height: 100vh;
}

.main-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28rpx 40rpx 60rpx;
  box-sizing: border-box;
}

.register-card {
  width: 100%;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(20px);
  border-radius: 40rpx;
  padding: 56rpx 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(37, 99, 235, 0.14);
  box-sizing: border-box;
}

.header-section {
  margin-bottom: 48rpx;
  text-align: center;
}

.title {
  font-size: 50rpx;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 14rpx;
}

.subtitle {
  font-size: 26rpx;
  color: #64748b;
  line-height: 1.6;
}

.form-section {
  margin-bottom: 44rpx;
}

.form-item {
  margin-bottom: 30rpx;
}

.form-label {
  font-size: 26rpx;
  color: #475569;
  font-weight: 600;
  margin-bottom: 14rpx;
  display: flex;
  align-items: center;
}

.required {
  color: #ef4444;
  margin-right: 6rpx;
  font-size: 28rpx;
}

.input-group {
  position: relative;
  background: #f1f5f9;
  border: 2rpx solid #e2e8f0;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  height: 100rpx;
  box-sizing: border-box;
}

.custom-input {
  flex: 1;
  height: 100%;
  font-size: 30rpx;
  color: #1e293b;
}

.custom-placeholder {
  color: #94a3b8;
}

.address-group {
  justify-content: space-between;
}

.picker-text {
  font-size: 30rpx;
  color: #94a3b8;
  flex: 1;
}

.picker-selected {
  color: #1e293b;
}

.arrow-icon {
  font-size: 40rpx;
  color: #94a3b8;
  line-height: 1;
}

.action-section {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  margin-bottom: 36rpx;
}

.btn-primary {
  width: 100%;
  height: 100rpx;
  background: linear-gradient(135deg, #1e3a8a, #3b82f6);
  color: #ffffff;
  font-size: 32rpx;
  font-weight: bold;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 20rpx rgba(37, 99, 235, 0.25);
}

.btn-secondary {
  width: 100%;
  height: 100rpx;
  background: #ffffff;
  color: #3b82f6;
  font-size: 32rpx;
  font-weight: bold;
  border: 2rpx solid #3b82f6;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.tips-section {
  display: flex;
  align-items: flex-start;
  background: #eff6ff;
  border-radius: 16rpx;
  padding: 24rpx;
  border-left: 4rpx solid #3b82f6;
}

.tips-icon {
  font-size: 28rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.tips-text {
  font-size: 24rpx;
  color: #3b82f6;
  line-height: 1.6;
}
</style>
