<template>
  <view class="generated-label">
    <text class="generated-label-icon" aria-hidden="true">✦</text>
    <text>内容由 AI 生成</text>
  </view>
</template>

<script setup>
/**
 * AI 生成内容合规标识组件。
 */
</script>

<style scoped lang="scss">
.generated-label {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 14rpx;
  border: 1rpx solid #c7d2fe;
  border-radius: 14rpx;
  background: #eef2ff;
  color: #3730a3;
  font-size: 24rpx;
  font-weight: 700;
  line-height: 1.35;
  white-space: nowrap;
}

.generated-label-icon {
  color: #4338ca;
  font-size: 25rpx;
  line-height: 1;
}
</style>
