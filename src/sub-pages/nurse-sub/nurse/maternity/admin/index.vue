<template>
  <view class="maternity-container page-shell">
    <view class="page-content">
      <view class="page-hero">
        <view class="hero-eyebrow">居家服务管理台</view>
        <view class="hero-title">上门月嫂模块</view>
        <view class="hero-desc">
          统一处理月嫂档案、套餐配置与预约订单，保持管理链路清晰高效。
        </view>
      </view>

      <view class="section-heading">
        <view class="section-heading-title">管理模块</view>
        <view class="section-heading-desc">点击进入对应管理页</view>
      </view>

      <view class="module-list">
        <view
          v-for="mod in modules"
          :key="mod.url"
          class="module-item"
          @tap="navigateTo(mod.url)"
        >
          <view class="icon-box" :class="mod.bgClass">
            <text class="icon-text">{{ mod.icon }}</text>
          </view>
          <view class="module-info">
            <view class="module-title">{{ mod.title }}</view>
            <view class="module-desc">{{ mod.desc }}</view>
          </view>
          <text class="arrow-char">›</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const modules = [
  {
    title: '月嫂管理',
    desc: '管理月嫂信息、上下线状态',
    icon: '👩',
    bgClass: 'bg-blue',
    url: '/sub-pages/nurse-sub/nurse/maternity/nurses/list/index',
  },
  {
    title: '套餐管理',
    desc: '管理服务套餐、价格配置',
    icon: '📦',
    bgClass: 'bg-green',
    url: '/sub-pages/nurse-sub/nurse/maternity/packages/list/index',
  },
  {
    title: '订单管理',
    desc: '订单处理、服务进度跟进',
    icon: '📋',
    bgClass: 'bg-orange',
    url: '/sub-pages/nurse-sub/nurse/maternity/orders/list/index',
  },
]

/**
 * 跳转至对应的上门月嫂管理子模块页面。
 *
 * @param {string} url 目标页面路径
 * @returns {void}
 */
function navigateTo(url) {
  uni.navigateTo({ url })
}
</script>

<style scoped lang="scss">
@import '../theme.scss';

.module-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.module-item {
  background: #ffffff;
  border-radius: 28rpx;
  padding: 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 12rpx 28rpx rgba(15, 23, 42, 0.05);
  border: 1rpx solid rgba(226, 232, 240, 0.9);
}

.icon-box {
  width: 88rpx;
  height: 88rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 22rpx;
  flex-shrink: 0;
}

.icon-text {
  font-size: 40rpx;
}

.bg-blue {
  background-color: #eff6ff;
}

.bg-green {
  background-color: #ecfdf5;
}

.bg-orange {
  background-color: #fffbeb;
}

.module-info {
  flex: 1;
  min-width: 0;
}

.module-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #0f172a;
}

.module-desc {
  font-size: 24rpx;
  color: #64748b;
  margin-top: 8rpx;
  line-height: 1.5;
}

.arrow-char {
  font-size: 38rpx;
  color: #94a3b8;
  margin-left: 12rpx;
}
</style>
