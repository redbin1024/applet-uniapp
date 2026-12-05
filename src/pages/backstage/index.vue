<script setup>
import { useShare } from '../../composables/useShare.js'
import { useSessionStore } from '../../stores/session.js'
import PageNavigation from '../../ui/PageNavigation.vue'

useShare(useSessionStore())

const LOGO_URL = 'http://cdn.xiaodingdang1.com/2024/09/23/e1ad5bb682cd4b2bbfc9c9a6ddb6af3c.png'
const entries = [
  {
    title: '标签配置',
    desc: '宝妈小叮当客户端服务内容标签配置',
    icon: 'http://cdn.xiaodingdang1.com/2025/07/02/d943b9f80c3b4031bea4cc81b00ea397.png',
    url: '/pages/tagConfiguration/tagList/tagList',
  },
  {
    title: '宝妈创建',
    desc: '宝妈小叮当客户端服务笔记宝妈创建',
    icon: 'http://cdn.xiaodingdang1.com/2025/07/02/269f7f5d6e424d50877b12024be1b663.png',
    url: '/pages/excellentMom/list/index',
  },
]

/** 跳转到对应后台管理模块页面 */
function goEntry(url) {
  uni.navigateTo({ url })
}
</script>

<template>
  <view class="main">
    <PageNavigation title="后台配置" back />
    <view class="content">
      <view class="headImg">
        <image :src="LOGO_URL" class="brand-logo" />
      </view>
      <view class="title">宝妈小叮当</view>
      <view class="title3">
        <text class="title1">助力宝妈</text>
        <text class="title2">轻松安居，</text>
        <text class="title1">打造贴心</text>
        <text class="title2">服务</text>
      </view>

      <view class="img">
        <view
          v-for="item in entries"
          :key="item.title"
          class="employeeAnalysis"
          @tap="goEntry(item.url)"
        >
          <view class="employeeAnalysis1">
            <image :src="item.icon" class="entry-icon" />
          </view>
          <view class="employeeAnalysis2">
            <view class="employeeAnalysis2_1">{{ item.title }}</view>
            <view class="employeeAnalysis2_2">{{ item.desc }}</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  background: url(http://cdn.xiaodingdang1.com/2024/12/30/d46cbbc6007340fcb2fa0d4407fd5545.jpg) no-repeat center;
  background-size: cover;
  min-height: 100vh;
}

.content {
  padding: 64rpx 32rpx 48rpx;
}

.brand-logo {
  width: 120rpx;
  height: 120rpx;
}

.title {
  font-size: 64rpx;
  font-weight: bold;
  margin-top: 28rpx;
  color: #111827;
}

.title1 {
  color: #2f6cf4;
  font-size: 34rpx;
  font-weight: bold;
}

.title2 {
  color: #000000;
  font-size: 34rpx;
  font-weight: bold;
}

.title3 {
  margin: 18rpx 0;
}

.img {
  margin-top: 56rpx;
}

.employeeAnalysis {
  display: flex;
  align-items: center;
  background: linear-gradient(to bottom, #e9f6fe, #ffffff);
  padding: 52rpx 48rpx;
  border-radius: 24rpx;
  border: 3rpx solid #ffffff;
  margin-bottom: 30rpx;
}

.employeeAnalysis1 {
  width: 120rpx;
  flex-shrink: 0;
}

.entry-icon {
  width: 100rpx;
  height: 100rpx;
}

.employeeAnalysis2_1 {
  font-size: 36rpx;
  color: #333333;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.employeeAnalysis2_2 {
  font-size: 26rpx;
  color: #9ca3af;
}
</style>
