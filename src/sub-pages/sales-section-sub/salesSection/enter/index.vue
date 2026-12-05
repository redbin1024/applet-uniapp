<template>
  <PageNavigation :background="bgColor" title="客资跟踪" :back="true" color="black" />
  <view class="main">
    <view class="content">
      <view class="title">XiaoDingDang</view>
      <view class="title1">欢迎来到</view>
      <view class="title1">宝妈小叮当</view>
      <view class="icon">
        <image
          src="http://cdn.xiaodingdang1.com/2024/09/23/86d7054697ed46219151b0bc07ddd509.png"
          style="width: 100rpx; height: 100rpx;"
        />
      </view>
      <view class="title_icon"></view>
      <view class="list_content">
        <view
          v-for="(item, index) in list"
          :key="index"
          class="list"
          @tap="handleEntryClick(index)"
        >
          <view class="list_left">
            <view class="list_title">{{ item.title }}</view>
            <view class="list_tips">{{ item.tips }}</view>
          </view>
          <image :src="item.img" style="width: 164rpx; height: 164rpx;" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onPageScroll } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'

const bgColor = ref('')

const list = [
  {
    title: '客资录入',
    tips: '智能化帮您更好录入',
    img: 'http://cdn.xiaodingdang1.com/2024/09/23/551389f1f33a49e1a4a1b3b56ca257a5.png',
  },
  {
    title: '订单管理',
    tips: '智能化帮您更快管理',
    img: 'http://cdn.xiaodingdang1.com/2024/09/23/4ff43ebf700644e2b166ed5584f8227f.png',
  },
]

/**
 * 点击卡片跳转客资录入或订单管理页面。
 *
 * @param {number} index 卡片索引
 * @returns {void}
 */
function handleEntryClick(index) {
  const url =
    index === 0
      ? '/sub-pages/sales-section-sub/salesSection/addCustom/index'
      : '/sub-pages/sales-section-sub/salesSection/orderManage/index'
  uni.navigateTo({ url })
}

onPageScroll((e) => {
  if (e.scrollTop > 0) {
    bgColor.value = '#ffffff'
  } else if (e.scrollTop < 2) {
    bgColor.value = ''
  }
})
</script>

<style lang="scss" scoped>
.main {
  background: url(http://cdn.xiaodingdang1.com/2024/09/02/5b5630d411c943458715c8477759c045.png) no-repeat;
  background-size: 100% auto;
  min-height: 100vh;
}

.content {
  padding: 180rpx 32rpx 0;
  text-align: center;
}

.title {
  color: #3259ce;
  font-size: 68rpx;
  font-weight: bold;
  text-align: center;
}

.title1 {
  font-size: 56rpx;
  color: #3259ce;
  font-weight: bold;
  text-align: center;
  margin-top: 24rpx;
}

.icon {
  text-align: center;
  margin: 30rpx 0;
}

.title_icon {
  width: 12rpx;
  height: 12rpx;
  background: linear-gradient(134deg, #002188 0%, #1951ff 100%);
  margin: 22rpx auto 30rpx;
  border-radius: 50%;
}

.list_content {
  display: flex;
  flex-wrap: wrap;
  margin-top: 76rpx;
}

.list {
  width: 686rpx;
  height: 244rpx;
  background: linear-gradient(180deg, rgba(1, 116, 255, 0.5) 0%, rgba(77, 184, 255, 0.5) 100%);
  border-radius: 20rpx;
  border: 2rpx solid #ffffff;
  display: flex;
  text-align: left;
  padding: 40rpx 56rpx;
  justify-content: space-between;
  align-items: center;
  box-sizing: border-box;
  margin-bottom: 20rpx;
}

.list_left {
  display: flex;
  flex-wrap: wrap;
}

.list_title,
.list_tips {
  width: 100%;
  font-weight: 500;
  font-size: 44rpx;
  color: #ffffff;
}

.list_tips {
  font-weight: 300;
  font-size: 32rpx;
  margin-top: 28rpx;
}
</style>
