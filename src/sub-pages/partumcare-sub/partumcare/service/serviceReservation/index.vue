<template>
  <view class="page">
    <view v-if="!serviceList.length && !loading" class="empty-state">
      <text class="empty-icon">📋</text>
      <text class="empty-text">暂无产康订单</text>
      <text class="empty-sub">请联系工作人员完成签约后再预约</text>
    </view>

    <view class="service-list">
      <view v-for="item in serviceList" :key="item.id" class="order-card">
        <view class="card-header">
          <view class="order-no-row">
            <text class="order-label">订单号</text>
            <text class="order-no">{{ item.orderNo }}</text>
          </view>
        </view>

        <view class="info-row">
          <text class="info-icon">👤</text>
          <text class="info-text">{{ item.customerName }}</text>
          <text class="info-tel">{{ item.customerTel }}</text>
        </view>

        <view class="amount-row">
          <view class="amount-block">
            <text class="amount-label">订单总额</text>
            <text class="amount-value">¥{{ item.totalAmount }}</text>
          </view>
          <view class="amount-divider"></view>
          <view class="amount-block">
            <text class="amount-label">实付金额</text>
            <text class="amount-value amount-actual">¥{{ item.actualAmount }}</text>
          </view>
          <view class="amount-divider"></view>
          <view class="amount-block">
            <text class="amount-label">优惠</text>
            <text class="amount-value amount-discount">¥{{ item.discountAmount }}</text>
          </view>
        </view>

        <view class="time-row">
          <text class="time-text">下单时间：{{ item.createTime }}</text>
        </view>

        <view class="card-footer">
          <view class="reserve-btn" @tap.stop="goReserve(item)">立即预约</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fetchCkOrderPage } from '../../../api.js'

const serviceList = ref([])
const loading = ref(true)

/**
 * 获取当前用户可预约的产康订单列表。
 */
async function loadOrderList() {
  loading.value = true
  try {
    const res = await fetchCkOrderPage({ pageNum: 1, pageSize: 50 })
    serviceList.value = res.rows || []
  } catch (err) {
    uni.showToast({ title: err.message || '获取订单失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 携带订单 ID 与客户信息跳转至预约时间选择页面。
 *
 * @param {Record<string, any>} item 产康订单对象
 */
function goReserve(item) {
  const params = {
    orderId: item.id,
    customerName: item.customerName,
    customerTel: item.customerTel,
  }
  const query = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .map((k) => `${k}=${encodeURIComponent(params[k])}`)
    .join('&')
  uni.navigateTo({
    url: `/sub-pages/partumcare-sub/partumcare/service/serviceReservationAdd/index?${query}`,
  })
}

onShow(() => {
  loadOrderList()
})
</script>

<style scoped lang="scss">
page {
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
  min-height: 100vh;
}
.page {
  padding: 24rpx 24rpx 40rpx;
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
  box-sizing: border-box;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 160rpx;
  gap: 16rpx;
}
.empty-icon {
  font-size: 80rpx;
}
.empty-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #64748b;
}
.empty-sub {
  font-size: 26rpx;
  color: #94a3b8;
}
.order-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 36rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(37, 99, 235, 0.06);
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f1f5f9;
}
.order-no-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.order-label {
  font-size: 24rpx;
  color: #94a3b8;
  background: #f1f5f9;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}
.order-no {
  font-size: 26rpx;
  font-weight: 600;
  color: #334155;
  letter-spacing: 1rpx;
}
.info-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 20rpx;
}
.info-icon {
  font-size: 28rpx;
}
.info-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #1e293b;
}
.info-tel {
  font-size: 26rpx;
  color: #64748b;
  margin-left: 8rpx;
}
.amount-row {
  display: flex;
  align-items: center;
  background: #f8fafc;
  border-radius: 16rpx;
  padding: 20rpx 0;
  margin-bottom: 20rpx;
}
.amount-block {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}
.amount-label {
  font-size: 22rpx;
  color: #94a3b8;
}
.amount-value {
  font-size: 30rpx;
  font-weight: 700;
  color: #1e293b;
}
.amount-actual {
  color: #2563eb;
}
.amount-discount {
  color: #10b981;
}
.amount-divider {
  width: 1rpx;
  height: 44rpx;
  background: #e2e8f0;
}
.time-row {
  margin-bottom: 24rpx;
}
.time-text {
  font-size: 24rpx;
  color: #94a3b8;
}
.card-footer {
  display: flex;
  justify-content: flex-end;
  border-top: 1rpx solid #f1f5f9;
  padding-top: 24rpx;
}
.reserve-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: #fff;
  font-size: 28rpx;
  font-weight: 500;
  border-radius: 40rpx;
  padding: 16rpx 48rpx;
  box-shadow: 0 6rpx 16rpx rgba(37, 99, 235, 0.25);
}
</style>
