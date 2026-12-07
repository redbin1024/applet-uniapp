<template>
  <view v-if="visible" class="pull-down" @tap="$emit('cancel')">
    <view class="pull-down1" @tap.stop>
      <view class="downBtn">
        <view class="downBtn1" @tap.stop="$emit('cancel')">取消</view>
        <view class="downBtn2" @tap.stop="$emit('confirm')">确定</view>
      </view>
      <view class="downfgx"></view>
      <view class="listContent">
        <view class="downfgx"></view>
        <view
          v-for="(item, index) in options"
          :key="item.suiteId || item.roomName || index"
          @tap.stop="$emit('select', index, item)"
        >
          <view :class="selectedIndex === index ? 'activeChoice' : 'downName'">
            {{ item.roomName }}
          </view>
          <view class="downfgx"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
  options: { type: Array, default: () => [] },
  selectedIndex: { type: Number, default: -1 },
})

defineEmits(['select', 'cancel', 'confirm'])
</script>

<style lang="scss" scoped>
.pull-down {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 1999;
}

.pull-down1 {
  position: absolute;
  width: 100%;
  height: 600rpx;
  background: #fff;
  bottom: 0;
  border-top-left-radius: 28rpx;
  border-top-right-radius: 28rpx;
  box-shadow: 0 -20rpx 40rpx rgba(15, 23, 42, 0.12);
}

.downBtn {
  display: flex;
  justify-content: space-between;
  height: 88rpx;
  align-items: center;
  padding: 0 32rpx;
  background: #ffffff;
  border-top-left-radius: 28rpx;
  border-top-right-radius: 28rpx;
}

.downBtn1 {
  color: #94a3b8;
  font-size: 32rpx;
}

.downBtn2 {
  color: #3f6fff;
  font-size: 32rpx;
  font-weight: 600;
}

.downfgx {
  width: 100%;
  height: 1rpx;
  background: #f1f5f9;
}

.downName {
  text-align: center;
  padding: 24rpx 0;
  color: #374151;
  font-size: 30rpx;
}

.activeChoice {
  text-align: center;
  padding: 24rpx 0;
  color: #3f6fff;
  font-weight: 600;
  font-size: 30rpx;
}

.listContent {
  height: 500rpx;
  overflow-y: auto;
}
</style>
