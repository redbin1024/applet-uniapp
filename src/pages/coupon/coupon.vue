<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fetchCouponPage } from '../../api/clientSide.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'

useShare('优惠券')

const listData = ref([])

/** 加载当前可用的优惠券列表 */
async function loadCoupons() {
  try {
    const res = await fetchCouponPage({ pageSize: 1000, pageNum: 1 })
    listData.value = Array.isArray(res?.rows) ? res.rows : []
  } catch (error) {
    showFeedback(error?.message || '获取优惠券失败')
  }
}

onShow(() => {
  loadCoupons()
})
</script>

<template>
  <view class="main">
    <view v-for="(item, index) in listData" :key="item.id || index" class="content">
      <view class="content2">
        <image :src="item.image" mode="aspectFill" class="coupon-img" />
        <view class="content1">
          <view class="content-top">
            <view class="coupon-name">{{ item.couponName || '--' }}</view>
            <view class="price-box">
              <text class="currency">￥</text>
              <text class="price">{{ item.price ?? 0 }}</text>
            </view>
          </view>
          <view class="content-bottom">
            <view />
            <view class="use-btn">去使用</view>
          </view>
        </view>
      </view>
    </view>
    <view v-if="listData.length === 0" class="empty-tip">暂无可用优惠券</view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
  padding: 20rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.content {
  background: #ffffff;
  padding: 24rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}

.content2 {
  display: flex;
  align-items: center;
}

.coupon-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 10rpx;
  flex-shrink: 0;
}

.content1 {
  margin-left: 20rpx;
  flex: 1;
  min-width: 0;
}

.content-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.coupon-name {
  color: #333333;
  font-size: 30rpx;
  font-weight: 500;
}

.price-box {
  flex-shrink: 0;
}

.currency {
  font-size: 24rpx;
  color: #ff7a00;
}

.price {
  font-size: 44rpx;
  color: #ff7a00;
  font-weight: bold;
}

.content-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 40rpx;
}

.use-btn {
  background: #ff4f61;
  color: #ffffff;
  border-radius: 6rpx;
  font-size: 24rpx;
  width: 112rpx;
  height: 50rpx;
  text-align: center;
  line-height: 50rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
