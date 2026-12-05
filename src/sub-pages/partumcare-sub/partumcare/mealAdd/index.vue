<template>
  <view class="main">
    <view class="coment">
      <view class="coment1">
        <view class="tilte"><text class="req">*</text>套餐名称</view>
        <input v-model="mealName" type="text" placeholder="请输入" class="inp" />
      </view>
      <view class="coment1 row-top">
        <view class="tilte"><text class="req">*</text>套餐价格</view>
        <input v-model="mealPrice" type="digit" placeholder="请输入" class="inp" />
      </view>
      <view class="coment1 row-top">
        <view class="tilte"><text class="req">*</text>套餐房型</view>
        <input v-model="roomType" type="text" placeholder="请输入" class="inp" />
      </view>
    </view>

    <view class="headline">服务项目</view>
    <view v-for="idx in 5" :key="idx" class="combo">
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
      <view class="comboNum">
        <view class="comboNumMinus" @tap="decreaseQty">-</view>
        <input type="number" :value="quantity" class="comboNumInp" />
        <view class="comboNumPlus" @tap="increaseQty">+</view>
      </view>
    </view>

    <view class="bottom-spacer"></view>
    <view class="addbtn">
      <view class="add-btn" @tap="handleSubmit">提交</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const mealName = ref('')
const mealPrice = ref('')
const roomType = ref('')
const quantity = ref(1)

/**
 * 增加服务项目数量。
 */
function increaseQty() {
  quantity.value += 1
}

/**
 * 减少服务项目数量（最低为 1）。
 */
function decreaseQty() {
  if (quantity.value > 1) {
    quantity.value -= 1
  }
}

/**
 * 提交套餐新增表单。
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
.coment {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx 24rpx;
}
.coment1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.row-top {
  margin-top: 24rpx;
}
.tilte {
  font-size: 28rpx;
  color: #333333;
  flex-shrink: 0;
}
.req {
  color: #ff0000;
}
.inp {
  flex: 1;
  height: 48rpx;
  line-height: 48rpx;
  font-size: 28rpx;
  text-align: right;
  margin-left: 20rpx;
}
.headline {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
  margin: 40rpx 0 20rpx 0;
}
.combo {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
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
.comboNumMinus {
  border: 1rpx solid #eaeaea;
  border-top-left-radius: 100rpx;
  border-bottom-left-radius: 100rpx;
  width: 50rpx;
  height: 44rpx;
  text-align: center;
  line-height: 44rpx;
}
.comboNumInp {
  width: 70rpx;
  height: 44rpx;
  border-top: 1rpx solid #eaeaea;
  border-bottom: 1rpx solid #eaeaea;
  text-align: center;
  line-height: 44rpx;
  color: #999999;
  font-size: 22rpx;
}
.comboNumPlus {
  border: 1rpx solid #eaeaea;
  border-top-right-radius: 100rpx;
  border-bottom-right-radius: 100rpx;
  width: 50rpx;
  height: 44rpx;
  text-align: center;
  line-height: 44rpx;
}
.bottom-spacer {
  height: 150rpx;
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
