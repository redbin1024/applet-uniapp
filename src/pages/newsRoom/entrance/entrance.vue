<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

const session = useSessionStore()
useShare(session)

const tenantId = ref('')

onLoad(() => {
  tenantId.value = session.tenantId
})

/** 跳转到对应基础配置子页面 */
function goPage(url) {
  uni.navigateTo({ url })
}
</script>

<template>
  <view class="main">
    <PageNavigation title="基础配置" back />
    <view class="content">
      <view class="title">XiaoDingDang</view>
      <view class="title1">欢迎来到</view>
      <view class="title1">宝妈小叮当</view>
      <view class="icon">
        <image src="http://cdn.xiaodingdang1.com/2024/09/23/e1ad5bb682cd4b2bbfc9c9a6ddb6af3c.png" class="brand-icon" />
      </view>
      <view class="number">
        <view class="number1">企业编号</view>
        <view class="number1">{{ tenantId }}</view>
      </view>

      <view class="next" @tap="goPage('/pages/newLogin/employeeManagement/employeeManagement')">
        <view class="next1">
          <view class="next1-1">员工配置</view>
          <view class="next1-2">录入企业员工</view>
        </view>
        <image src="http://cdn.xiaodingdang1.com/2024/10/19/a8b86a0c2e0144faa88604b277ec48d5.png" class="card-img" />
      </view>

      <view class="next" @tap="goPage('/pages/newsRoom/index/index')">
        <view class="next1">
          <view class="next1-1">房间管理</view>
          <view class="next1-2">智能化帮您更好排房</view>
        </view>
        <image src="http://cdn.xiaodingdang1.com/2024/11/04/4c4ca9def66546fd94e5cbd03193588c.png" class="card-img" />
      </view>

      <view class="next" @tap="goPage('/pages/newsRoom/channel/channel')">
        <view class="next1">
          <view class="next1-1">渠道录入</view>
          <view class="next1-2">自定义创建渠道来源</view>
        </view>
        <image src="http://cdn.xiaodingdang1.com/2024/10/19/44787c07323848fd884e2999ed59fb73.png" class="card-img" />
      </view>
      <view class="blank" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: url('http://cdn.xiaodingdang1.com/2024/09/02/5b5630d411c943458715c8477759c045.png') center / cover no-repeat;
}

.content {
  padding: 40rpx 32rpx 0;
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

.brand-icon {
  width: 100rpx;
  height: 100rpx;
}

.number {
  text-align: center;
  margin-bottom: 40rpx;
}

.number1 {
  color: #000000;
  font-size: 32rpx;
  font-weight: bold;
}

.next {
  display: flex;
  background-image: linear-gradient(to right, #0174ff, #4db8ff);
  border-radius: 20rpx;
  height: 244rpx;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
  opacity: 0.7;
  padding: 0 30rpx 0 40rpx;
}

.next1-1 {
  font-size: 44rpx;
  color: #ffffff;
  font-weight: bold;
}

.next1-2 {
  font-size: 36rpx;
  color: #ffffff;
  margin-top: 28rpx;
}

.card-img {
  width: 164rpx;
  height: 164rpx;
}

.blank {
  height: 120rpx;
}
</style>
