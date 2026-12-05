<template>
  <view class="page-container">
    <view class="hero-section">
      <view class="hero-card">
        <view class="hero-content">
          <view class="hero-title">产康管理</view>
          <view class="hero-subtitle">
            <text class="text-highlight">精细化</text>管理产康服务，<text class="text-highlight">提升</text>客户体验
          </view>
        </view>
        <view class="decor-1"></view>
        <view class="decor-2"></view>
        <view class="decor-3"></view>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-header">
        <text class="menu-title">功能模块</text>
      </view>

      <view class="tenant-grid">
        <view
          v-for="card in menuCards"
          :key="card.url"
          class="tenant-card"
          @tap="navigateToModule(card.url)"
        >
          <view class="icon-wrapper" :class="card.gradClass">
            <view class="icon-svg" :class="card.iconClass"></view>
          </view>
          <view class="card-title">{{ card.title }}</view>
          <view class="card-desc">{{ card.desc }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
const menuCards = [
  {
    title: '产康项目',
    desc: '产康项目配置管理',
    gradClass: 'grad-pink',
    iconClass: 'icon-heart',
    url: '/sub-pages/partumcare-sub/partumcare/service/index',
  },
  {
    title: '产康请假',
    desc: '产康师请假申请',
    gradClass: 'grad-violet',
    iconClass: 'icon-calendar',
    url: '/sub-pages/partumcare-sub/partumcare/leaveList/index',
  },
  {
    title: '客资管理',
    desc: '智能化帮您成交',
    gradClass: 'grad-blue',
    iconClass: 'icon-users',
    url: '/sub-pages/partumcare-sub/partumcare/salesSection/index/index',
  },
  {
    title: '服务记录',
    desc: '查看全部服务记录',
    gradClass: 'grad-emerald',
    iconClass: 'icon-clipboard',
    url: '/sub-pages/partumcare-sub/partumcare/serviceRecord/index',
  },
  {
    title: '产康订单',
    desc: '查看管理产康订单',
    gradClass: 'grad-amber',
    iconClass: 'icon-clipboard',
    url: '/sub-pages/partumcare-sub/partumcare/salesSection/order/index',
  },
]

/**
 * 跳转到对应的产康管理子模块页面。
 *
 * @param {string} url 目标页面路径
 */
function navigateToModule(url) {
  if (!url) return
  uni.navigateTo({ url })
}
</script>

<style scoped lang="scss">
.page-container {
  min-height: 100vh;
  background: #f8faff;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', Arial, sans-serif;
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
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  padding: 10rpx 0;
}
.tenant-card {
  position: relative;
  background: rgba(255, 255, 255, 0.8);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  border-radius: 30rpx;
  padding: 30rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
}
.icon-wrapper {
  width: 100rpx;
  height: 100rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
}
.grad-blue {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.25);
}
.grad-emerald {
  background: linear-gradient(135deg, #10b981, #0d9488);
  box-shadow: 0 8rpx 20rpx rgba(16, 185, 129, 0.25);
}
.grad-amber {
  background: linear-gradient(135deg, #fbbf24, #f97316);
  box-shadow: 0 8rpx 20rpx rgba(245, 158, 11, 0.25);
}
.grad-pink {
  background: linear-gradient(135deg, #ec4899, #f43f5e);
  box-shadow: 0 8rpx 20rpx rgba(236, 72, 153, 0.25);
}
.grad-violet {
  background: linear-gradient(135deg, #8b5cf6, #9333ea);
  box-shadow: 0 8rpx 20rpx rgba(139, 92, 246, 0.25);
}
.icon-svg {
  width: 56rpx;
  height: 56rpx;
  background-color: white;
  -webkit-mask-size: cover;
  mask-size: cover;
}
.icon-heart {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'/%3E%3C/svg%3E");
}
.icon-calendar {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='18' x='3' y='4' rx='2' ry='2'/%3E%3Cline x1='16' x2='16' y1='2' y2='6'/%3E%3Cline x1='8' x2='8' y1='2' y2='6'/%3E%3Cline x1='3' x2='21' y1='10' y2='10'/%3E%3C/svg%3E");
}
.icon-users {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpath d='M22 21v-2a4 4 0 0 0-3-3.87'/%3E%3Cpath d='M16 3.13a4 4 0 0 1 0 7.75'/%3E%3C/svg%3E");
}
.icon-clipboard {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='8' height='4' x='8' y='2' rx='1' ry='1'/%3E%3Cpath d='M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'/%3E%3Cpath d='M12 11h4'/%3E%3Cpath d='M12 16h4'/%3E%3Cpath d='M8 11h.01'/%3E%3Cpath d='M8 16h.01'/%3E%3C/svg%3E");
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
  height: 52rpx;
}
</style>
