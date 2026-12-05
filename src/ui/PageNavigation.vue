<script setup>
import { useNavigationMetrics } from '../composables/useNavigationMetrics.js'

defineProps({ title: String, back: Boolean })
const goBack = () => uni.navigateBack()
const { statusBarHeight, navBarHeight } = useNavigationMetrics()
</script>

<template>
  <view class="navigation" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="bar" :style="{ height: navBarHeight + 'px' }">
      <view v-if="back" class="back" aria-label="返回" @tap="goBack">‹</view>
      <text>{{ title }}</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.navigation {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  color: var(--jm-text);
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
