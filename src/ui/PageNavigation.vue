<script setup>
import { useNavigationMetrics } from '../composables/useNavigationMetrics.js'

defineProps({ title: String, back: Boolean })
const goBack = () => uni.navigateBack()
const { statusBarHeight, navBarHeight, totalHeight } = useNavigationMetrics()
</script>

<template>
  <view class="page-navigation">
    <view class="navigation" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="bar" :style="{ height: navBarHeight + 'px' }">
        <view v-if="back" class="back" aria-label="返回" @tap="goBack">‹</view>
        <text>{{ title }}</text>
      </view>
    </view>
    <view class="placeholder" :style="{ height: totalHeight + 'px' }" />
  </view>
</template>

<style lang="scss">
:host {
  display: block;
  width: 100%;
  flex-shrink: 0;
}
</style>

<style scoped lang="scss">
.page-navigation {
  width: 100%;
  flex-shrink: 0;
}
.navigation {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 150;
  background: rgba(255, 255, 255, 0.95);
  color: var(--jm-text);
  box-sizing: border-box;
}
.placeholder {
  width: 100%;
  flex-shrink: 0;
}
.bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 600;
}
.back {
  position: absolute;
  left: 24rpx;
  padding: 0 16rpx;
  font-size: 54rpx;
}
</style>
