<template>
  <view class="empty">
    <image
      src="http://cdn.xiaodingdang1.com/2024/11/29/51a2818c5f7f43f3b10068cda58d9e90.png"
      mode="aspectFit"
      class="empty-img"
    />
    <view class="text">{{ text }}</view>
  </view>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: '暂无数据～',
  },
})
</script>

<style scoped lang="scss">
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 220rpx;
}

.empty-img {
  height: 456rpx;
  width: 426rpx;
}

.text {
  font-weight: 500;
  font-size: 32rpx;
  color: #afafaf;
  text-align: center;
  margin-top: -160rpx;
}
</style>
