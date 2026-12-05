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

/** 跳转到对应后台配置模块 */
function goPage(url) {
  uni.navigateTo({ url })
}
</script>

<template>
  <view class="main">
    <PageNavigation title="后台配置" back />
    <view class="content">
      <view class="title">XiaoDingDang</view>
      <view class="title1">欢迎来到</view>
      <view class="title1">宝妈小叮当</view>
      <view class="icon">
        <image src="http://cdn.xiaodingdang1.com/2024/09/23/e1ad5bb682cd4b2bbfc9c9a6ddb6af3c.png" class="brand-icon" />
      </view>
      <view class="dot" />
      <view class="number">
        <view class="number1">企业编号</view>
        <view class="number1">{{ tenantId }}</view>
      </view>

      <view class="next3">
        <view class="module" @tap="goPage('/pages/newLogin/employeeManagement/employeeManagement')">
          <view class="next1-1">员工配置</view>
          <view class="next1-2">录入企业员工</view>
          <view class="next4">
            <image src="http://cdn.xiaodingdang1.com/2024/09/23/090e0ddcdc704614a5ba48aff2244e1b.png" class="badge-img" />
            <image src="http://cdn.xiaodingdang1.com/2024/10/19/a8b86a0c2e0144faa88604b277ec48d5.png" class="module-img" />
          </view>
        </view>

        <view class="module" @tap="goPage('/pages/newsRoom/index/index')">
          <view class="next1-1">房间管理</view>
          <view class="next1-2">智能化帮您更好排房</view>
          <view class="next4">
            <image src="http://cdn.xiaodingdang1.com/2024/09/23/6cba7c5ea7b0456382d083631733d082.png" class="badge-img" />
            <image src="http://cdn.xiaodingdang1.com/2024/11/04/4c4ca9def66546fd94e5cbd03193588c.png" class="module-img" />
          </view>
        </view>
      </view>

      <view class="module-btn-row">
        <view class="module-btn" @tap="goPage('/pages/newsRoom/channel/channel')">
          <view class="module-btn-title">渠道录入</view>
          <view class="module-btn-desc">自定义标签配置</view>
          <image src="http://cdn.xiaodingdang1.com/2024/09/23/e613fa134616435091177f3715f0a40e.png" class="mini-badge" />
          <view class="mini-img-wrap">
            <image src="http://cdn.xiaodingdang1.com/2024/10/19/44787c07323848fd884e2999ed59fb73.png" class="mini-img" />
          </view>
        </view>

        <view class="module-btn" @tap="goPage('/pages/clientTab/tagList/tagList')">
          <view class="module-btn-title">客户标签</view>
          <view class="module-btn-desc">员工跟进客户标签</view>
          <image src="http://cdn.xiaodingdang1.com/2024/09/23/e613fa134616435091177f3715f0a40e.png" class="mini-badge" />
          <view class="mini-img-wrap">
            <image src="http://cdn.xiaodingdang1.com/2024/10/19/44787c07323848fd884e2999ed59fb73.png" class="mini-img" />
          </view>
        </view>

        <view class="module-btn" @tap="goPage('/pages/tagConfiguration/tagList/tagList')">
          <view class="module-btn-title">标签配置</view>
          <view class="module-btn-desc">自定义标签配置</view>
          <image src="http://cdn.xiaodingdang1.com/2024/09/23/5d256b64e54240369178cee17bb026b2.png" class="mini-badge" />
          <view class="mini-img-wrap">
            <image src="http://cdn.xiaodingdang1.com/2024/11/18/77a9d4518f654b4eaf102e6c94b25202.png" class="mini-img" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: url('http://cdn.xiaodingdang1.com/2024/09/02/5b5630d411c943458715c8477759c045.png') center / cover no-repeat;
  padding-bottom: 40rpx;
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

.dot {
  background: #002188;
  width: 20rpx;
  height: 20rpx;
  border-radius: 100rpx;
  margin: 30rpx auto;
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

.next3 {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
}

.module {
  flex: 1;
  background-image: linear-gradient(to right, #0174ff, #4db8ff);
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  opacity: 0.72;
  padding: 24rpx;
  box-sizing: border-box;
}

.next1-1 {
  font-size: 36rpx;
  color: #ffffff;
  font-weight: bold;
}

.next1-2 {
  font-size: 28rpx;
  color: #ffffff;
  margin-top: 16rpx;
}

.next4 {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
  align-items: center;
}

.badge-img {
  width: 90rpx;
  height: 44rpx;
}

.module-img {
  width: 120rpx;
  height: 120rpx;
}

.module-btn-row {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
}

.module-btn {
  flex: 1;
  background-image: linear-gradient(to right, #0174ff, #4db8ff);
  border-radius: 20rpx;
  opacity: 0.72;
  padding: 20rpx;
  box-sizing: border-box;
}

.module-btn-title {
  font-size: 30rpx;
  color: #ffffff;
  font-weight: bold;
}

.module-btn-desc {
  font-size: 22rpx;
  color: #ffffff;
  margin-top: 10rpx;
}

.mini-badge {
  width: 85rpx;
  height: 38rpx;
  margin-top: 10rpx;
}

.mini-img-wrap {
  display: flex;
  justify-content: flex-end;
}

.mini-img {
  width: 90rpx;
  height: 90rpx;
}
</style>
