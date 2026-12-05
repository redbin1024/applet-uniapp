<script setup>
import PageNavigation from '../../ui/PageNavigation.vue'
import { useShare } from '../../composables/useShare.js'

useShare('录入订单')

/**
 * 点击入口卡片，按序号跳转到新增客资或订单管理页面
 * @param {number} index 入口序号：0 新增客资，1 订单管理
 */
function handleNavigate(index) {
  const url = index === 0
    ? '/sub-pages/sales-section-sub/salesSection/addCustom/index'
    : '/sub-pages/sales-section-sub/salesSection/orderManage/index'
  uni.navigateTo({ url })
}
</script>

<template>
  <view class="guest-capital-page">
    <PageNavigation title="录入订单" :back="true" />
    <view class="content">
      <view class="head-img">
        <image
          src="http://cdn.xiaodingdang1.com/2024/09/23/e1ad5bb682cd4b2bbfc9c9a6ddb6af3c.png"
          mode="aspectFit"
          class="logo"
        />
      </view>
      <view class="title">宝妈小叮当</view>
      <view class="subtitle">
        <text class="subtitle-blue">助力宝妈</text>
        <text class="subtitle-dark">轻松安居，</text>
        <text class="subtitle-blue">打造贴心</text>
        <text class="subtitle-dark">服务</text>
      </view>
      <view class="entry-list">
        <view class="entry-card" @tap="handleNavigate(0)">
          <image
            src="http://cdn.xiaodingdang1.com/2024/12/27/2df4056fcd2d41d9b5c79af006ce45f1.png"
            mode="scaleToFill"
            class="entry-image"
          />
        </view>
        <view class="entry-card" @tap="handleNavigate(1)">
          <image
            src="http://cdn.xiaodingdang1.com/2024/12/27/4f567a8a8bd84558a3e7d36f46075446.png"
            mode="scaleToFill"
            class="entry-image"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.guest-capital-page {
  min-height: 100vh;
  background: url('http://cdn.xiaodingdang1.com/2024/12/30/d46cbbc6007340fcb2fa0d4407fd5545.jpg') no-repeat center / cover;
}

.content {
  padding: 48rpx 32rpx 60rpx;
  box-sizing: border-box;
}

.head-img {
  display: flex;
  justify-content: space-between;
}

.logo {
  width: 120rpx;
  height: 120rpx;
}

.title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 68rpx;
  font-weight: bold;
  margin-top: 30rpx;
  color: #111827;
}

.subtitle {
  margin: 18rpx 0;
}

.subtitle-blue {
  color: #2f6cf4;
  font-size: 34rpx;
  font-weight: bold;
}

.subtitle-dark {
  color: #000000;
  font-size: 34rpx;
  font-weight: bold;
}

.entry-list {
  margin-top: 60rpx;
}

.entry-card {
  margin-bottom: 24rpx;
}

.entry-image {
  width: 100%;
  height: 218rpx;
  display: block;
}
</style>
