<script setup>
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

/** 跳转到对应配置子模块页面 */
function onNav(url) {
  if (url) uni.navigateTo({ url })
}
</script>

<template>
  <view class="page-container">
    <view class="hero-section">
      <view class="hero-card">
        <view class="hero-content">
          <view class="hero-title">搭建配置</view>
          <view class="hero-subtitle">
            <text class="text-highlight">房间</text>与<text class="text-highlight">员工</text>基础配置，一次搭建高效管理
          </view>
        </view>
        <view class="decor-1" />
        <view class="decor-2" />
        <view class="decor-3" />
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-header">
        <text class="menu-title">配置模块</text>
      </view>

      <view class="tenant-grid">
        <view class="tenant-card" @tap="onNav('/pages/newsRoom/index/index')">
          <view class="icon-wrapper grad-indigo">
            <view class="icon-svg icon-home" />
          </view>
          <view class="card-title">房间配置</view>
          <view class="card-desc">房型、房间与套餐搭建</view>
        </view>

        <view class="tenant-card" @tap="onNav('/pages/newLogin/employeeManagement/employeeManagement')">
          <view class="icon-wrapper grad-indigo">
            <view class="icon-svg icon-usercheck" />
          </view>
          <view class="card-title">员工配置</view>
          <view class="card-desc">员工账号与权限管理</view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.page-container {
  min-height: 100vh;
  background: #f8faff;
}

.hero-section {
  padding: 24rpx 32rpx 0;
}

.hero-card {
  position: relative;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 32rpx;
  padding: 48rpx 40rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 48rpx rgba(102, 126, 234, 0.3);
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-title {
  font-size: 48rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 16rpx;
  letter-spacing: 2rpx;
}

.hero-subtitle {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.6;
}

.text-highlight {
  color: #fde68a;
  font-weight: 600;
}

.decor-1,
.decor-2,
.decor-3 {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
}

.decor-1 {
  width: 200rpx;
  height: 200rpx;
  top: -60rpx;
  right: -40rpx;
}

.decor-2 {
  width: 140rpx;
  height: 140rpx;
  bottom: -50rpx;
  right: 80rpx;
  background: rgba(255, 255, 255, 0.05);
}

.decor-3 {
  width: 80rpx;
  height: 80rpx;
  top: 40rpx;
  right: 120rpx;
  background: rgba(255, 255, 255, 0.12);
}

.menu-section {
  padding: 40rpx 32rpx 60rpx;
}

.menu-header {
  margin-bottom: 24rpx;
}

.menu-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1e293b;
}

.tenant-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  padding: 10rpx 0;
}

.tenant-card {
  position: relative;
  background: rgba(255, 255, 255, 0.8);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  border-radius: 30rpx;
  padding: 40rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
}

.tenant-card:active {
  transform: scale(0.95);
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.icon-wrapper {
  position: relative;
  width: 100rpx;
  height: 100rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
}

.grad-indigo {
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  box-shadow: 0 8rpx 20rpx rgba(99, 102, 241, 0.25);
}

.icon-svg {
  width: 56rpx;
  height: 56rpx;
  background-color: white;
  -webkit-mask-size: cover;
  mask-size: cover;
}

.icon-home {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/%3E%3Cpolyline points='9 22 9 12 15 12 15 22'/%3E%3C/svg%3E");
}

.icon-usercheck {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpolyline points='16 11 18 13 22 9'/%3E%3C/svg%3E");
}

.card-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 8rpx;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-desc {
  font-size: 20rpx;
  color: #94a3b8;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 52rpx;
}
</style>
