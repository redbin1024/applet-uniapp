<template>
  <view class="main">
    <view class="head">
      <view class="head1">
        <text class="headTitle">韩梅</text>
        <text class="tel">13044251587</text>
      </view>
      <view class="head2">签约时间：2025-01-09</view>
    </view>

    <view v-for="idx in 5" :key="idx" class="list">
      <view class="listTitle">乳腺疏通</view>
      <view class="list1">
        <view>总次数：10次</view>
        <view>剩余8次预约</view>
      </view>
      <view class="progress-track">
        <view class="progress-fill" style="width: 50%"></view>
      </view>
      <view class="presenter">
        <view class="presenter1" @tap="goReservationDetail">预约</view>
      </view>
    </view>
  </view>
</template>

<script setup>
/**
 * 跳转至产康服务预约时间选择详情页。
 */
function goReservationDetail() {
  uni.navigateTo({
    url: '/sub-pages/partumcare-sub/partumcare/ckend/servicereDetails/index',
  })
}
</script>

<style scoped lang="scss">
.main {
  background: #f1f3f5;
  min-height: 100vh;
  padding: 24rpx;
  box-sizing: border-box;
}
.head {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
}
.head1 {
  color: #333333;
}
.headTitle {
  font-size: 32rpx;
  font-weight: bold;
  margin-right: 16rpx;
}
.tel {
  font-size: 28rpx;
}
.head2 {
  color: #646a73;
  font-size: 28rpx;
  margin-top: 20rpx;
}
.list {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}
.listTitle {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
}
.list1 {
  display: flex;
  justify-content: space-between;
  color: #646a73;
  font-size: 28rpx;
  margin: 20rpx 0;
}
.progress-track {
  width: 100%;
  height: 16rpx;
  border-radius: 999rpx;
  background: #e5e7eb;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: #3f6fff;
}
.presenter {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}
.presenter1 {
  width: 158rpx;
  height: 60rpx;
  text-align: center;
  line-height: 60rpx;
  background: #3f6fff;
  color: #fff;
  font-size: 28rpx;
  border-radius: 6rpx;
  margin-left: 24rpx;
}
</style>
