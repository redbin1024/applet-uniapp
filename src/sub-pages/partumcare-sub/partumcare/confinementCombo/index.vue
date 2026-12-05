<template>
  <view class="main">
    <view v-for="idx in 4" :key="idx" class="collapse-container">
      <view class="combo">
        <view class="combo3">
          <radio-group>
            <label><radio :value="String(idx)" /></label>
          </radio-group>
        </view>
        <view class="combo1">
          <view class="combo1_1">泥灸热敷套餐</view>
          <view class="combo2">
            <view class="combo2_1">套餐金额</view>
            <view class="combo2_2">￥9800</view>
          </view>
        </view>
        <view class="comboNum" @tap="toggleCollapse">
          <image class="collapse-icon" :src="collapseIcon" />
        </view>
      </view>

      <template v-if="isCollapse">
        <view v-for="sub in 4" :key="sub" class="collapse-content">
          <view class="item">
            <view class="item1">项目编号</view>
            <view class="item2">0301675065130122</view>
          </view>
          <view class="item item-mid">
            <view class="item1">项目名称</view>
            <view class="item2">腹直肌修复</view>
          </view>
          <view class="item">
            <view class="item1">项目金额</view>
            <view class="item2 item-price">¥9800</view>
          </view>
        </view>
      </template>
    </view>

    <view class="black"></view>
    <view class="addbtn">
      <view class="add-btn" @tap="handleSubmit">提交</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const expandImg = 'http://cdn.xiaodingdang1.com/2025/08/18/61220bd20b614b1eb6e2e504bf2ef525.png'
const collapseImg = 'http://cdn.xiaodingdang1.com/2025/08/18/46c95958de9d4063bd9cd08b1430f111.png'

const isCollapse = ref(true)
const collapseIcon = computed(() => (isCollapse.value ? expandImg : collapseImg))

/**
 * 切换套餐子项目列表的展开与收起状态。
 */
function toggleCollapse() {
  isCollapse.value = !isCollapse.value
}

/**
 * 提交月子套餐选择并返回上一页。
 */
function handleSubmit() {
  uni.navigateBack()
}
</script>

<style scoped lang="scss">
.main {
  background: #f1f3f5;
  min-height: 100vh;
  padding: 24rpx;
  box-sizing: border-box;
}
.collapse-container {
  border-radius: 12rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}
.collapse-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 10rpx;
}
.combo {
  background: #fff;
  padding: 24rpx;
  display: flex;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
}
.combo3 {
  width: 12%;
}
.combo1 {
  flex: 1;
}
.combo1_1 {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}
.combo2 {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  margin-top: 16rpx;
}
.combo2_1 {
  color: #646a73;
}
.combo2_2 {
  color: #ff0000;
  font-weight: bold;
  margin-left: 16rpx;
}
.comboNum {
  display: flex;
  align-items: center;
}
.collapse-content {
  background: #fff;
  padding: 24rpx;
  border-top: 1rpx solid #f1f3f5;
}
.item {
  display: flex;
  width: 100%;
  color: #646a73;
  font-size: 28rpx;
}
.item-mid {
  margin: 24rpx 0;
}
.item1 {
  width: 40%;
  text-align: center;
}
.item2 {
  width: 60%;
  text-align: right;
}
.item-price {
  color: #ff0000;
  font-weight: bold;
}
.black {
  height: 180rpx;
}
.addbtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 22rpx 24rpx 44rpx 24rpx;
  box-sizing: border-box;
}
.add-btn {
  width: 100%;
  height: 80rpx;
  background-color: #3f6fff;
  line-height: 80rpx;
  color: white;
  border-radius: 100rpx;
  text-align: center;
  font-size: 30rpx;
}
</style>
