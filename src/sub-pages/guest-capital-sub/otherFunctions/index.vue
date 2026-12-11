<template>
  <view class="page-container">
    <view class="menu-section">
      <view class="menu-header">
        <text class="menu-title">其他功能</text>
        <text class="menu-tip">灰色功能暂未开放</text>
      </view>
      <TenantMenu mode="others" />
    </view>
  </view>
</template>

<script setup>
import { useShare } from '../../../composables/useShare.js'
import TenantMenu from '../../../ui/TenantMenu.vue'

useShare()
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background: #f8fafc;
  padding: 24rpx;
  box-sizing: border-box;
}

.menu-section {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 28rpx 24rpx;
}

.menu-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.menu-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1e293b;
}

.menu-tip {
  font-size: 24rpx;
  color: #94a3b8;
}
</style>
