<template>
  <view class="main">
    <image
      src="http://cdn.xiaodingdang1.com/2024/09/09/919bf6597eea46ccb6c7eebbf912faed.png"
      mode="aspectFit"
      class="placeholder-img"
    />
    <view class="title">即将上线，敬请期待</view>
  </view>
</template>

<script setup>
import { useShare } from '../../../composables/useShare.js'

useShare()
</script>

<style scoped>
.main {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #ffffff;
}

.placeholder-img {
  width: 288rpx;
  height: 310rpx;
}

.title {
  margin-top: 28rpx;
  color: #64748b;
  font-size: 30rpx;
}
</style>
