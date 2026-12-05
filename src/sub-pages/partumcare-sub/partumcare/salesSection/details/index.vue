<template>
  <view class="main">
    <view class="container">
      <view class="row">
        <view class="label">姓名</view>
        <view class="value">{{ customerDetail.name || '--' }}</view>
      </view>
      <view class="row">
        <view class="label">联系方式</view>
        <view class="value">{{ customerDetail.tel || '--' }}</view>
      </view>
      <view class="row">
        <view class="label">客户微信</view>
        <view class="value">
          {{ customerDetail.wechat || customerDetail.customerWechat || '--' }}
        </view>
      </view>
      <view class="row">
        <view class="label"><text class="required">*</text>线索来源</view>
        <view class="value">{{ customerDetail.source || '--' }}</view>
      </view>
      <view class="row">
        <view class="label">宝妈生日</view>
        <view class="value">{{ customerDetail.birthday || '--' }}</view>
      </view>
      <view class="row">
        <view class="label">地址</view>
        <view class="value">{{ customerDetail.address || '--' }}</view>
      </view>
      <view class="row create-time">
        <view class="label">创建时间</view>
        <view class="value">{{ customerDetail.createTime || '--' }}</view>
      </view>

      <view class="section-title">备注</view>
      <view class="textarea">
        <textarea
          v-model="customerDetail.notes"
          class="notes-input"
          placeholder="备注内容"
        />
      </view>
    </view>

    <view class="footer">
      <view v-if="customerDetail.status == 0" class="btn btn-primary" @tap="goSign">签约</view>
      <view class="btn btn-secondary" @tap="goEdit">修改</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { fetchCkCustomerDetail } from '../../../api.js'

const customerId = ref('')
const customerDetail = ref({})

/**
 * 加载产康客户详情信息。
 *
 * @param {string} id 客户 ID
 */
async function loadCustomerDetail(id) {
  if (!id) return
  try {
    customerDetail.value = await fetchCkCustomerDetail({ id })
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  }
}

/**
 * 跳转至产康客户签约录入页。
 */
function goSign() {
  const mobileJson = encodeURIComponent(JSON.stringify(customerDetail.value))
  uni.navigateTo({
    url: `/sub-pages/partumcare-sub/partumcare/salesSection/contractDetail/index?id=${customerId.value}&mobile=${mobileJson}`,
  })
}

/**
 * 跳转至产康客户修改页。
 */
function goEdit() {
  uni.navigateTo({
    url: `/sub-pages/partumcare-sub/partumcare/salesSection/add/index?id=${customerId.value}`,
  })
}

onLoad((options) => {
  if (options?.id) {
    customerId.value = String(options.id)
    loadCustomerDetail(customerId.value)
  }
})

onShow(() => {
  if (customerId.value) {
    loadCustomerDetail(customerId.value)
  }
})
</script>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
}
.container {
  background: #ffffff;
  padding: 0 32rpx;
  flex: 1;
}
.row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}
.label {
  color: #333333;
  font-size: 30rpx;
  display: flex;
  align-items: center;
}
.required {
  color: #e84e4e;
  margin-right: 4rpx;
}
.value {
  color: #333333;
  font-size: 30rpx;
}
.create-time .label,
.create-time .value {
  color: #999999;
}
.section-title {
  width: 100%;
  margin-top: 32rpx;
  margin-bottom: 24rpx;
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}
.textarea {
  margin-bottom: 40rpx;
  width: 100%;
}
.notes-input {
  width: 100%;
  height: 240rpx;
  border: 1rpx solid #e5e5e5;
  border-radius: 12rpx;
  padding: 24rpx;
  box-sizing: border-box;
  background: #fff;
  font-size: 28rpx;
  color: #333;
}
.footer {
  background: #ffffff;
  padding: 20rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
  display: flex;
  gap: 24rpx;
}
.btn {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 500;
}
.btn-primary {
  background: #e8eeff;
  color: #3f6fff;
}
.btn-secondary {
  background: #3f6fff;
  color: #ffffff;
}
</style>
