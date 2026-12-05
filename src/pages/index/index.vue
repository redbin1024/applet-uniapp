<script setup>
import { reactive, ref } from 'vue'
import PageNavigation from '../../ui/PageNavigation.vue'
import { useShare } from '../../composables/useShare.js'

useShare('Weixin')

const DEFAULT_AVATAR =
  'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

const motto = ref('Hello World')
const hasUserInfo = ref(false)
const userInfo = reactive({
  avatarUrl: DEFAULT_AVATAR,
  nickName: '',
})

/** 点击头像跳转至启动日志页 */
function handleViewLogs() {
  uni.navigateTo({ url: '/pages/logs/logs' })
}

/**
 * 处理微信头像选择回调并更新完善状态
 * @param {object} event 选择头像事件
 */
function handleChooseAvatar(event) {
  const avatarUrl = event?.detail?.avatarUrl || DEFAULT_AVATAR
  userInfo.avatarUrl = avatarUrl
  hasUserInfo.value = Boolean(userInfo.nickName && avatarUrl && avatarUrl !== DEFAULT_AVATAR)
}

/**
 * 处理微信昵称输入回调并更新完善状态
 * @param {object} event 输入变更事件
 */
function handleNicknameChange(event) {
  const nickName = event?.detail?.value || ''
  userInfo.nickName = nickName
  hasUserInfo.value = Boolean(nickName && userInfo.avatarUrl && userInfo.avatarUrl !== DEFAULT_AVATAR)
}
</script>

<template>
  <view class="index-page">
    <PageNavigation title="Weixin" :back="false" />
    <scroll-view class="scrollarea" scroll-y>
      <view class="container">
        <view class="userinfo">
          <template v-if="!hasUserInfo">
            <button
              class="avatar-wrapper"
              open-type="chooseAvatar"
              @chooseavatar="handleChooseAvatar"
            >
              <image class="avatar" :src="userInfo.avatarUrl" />
            </button>
            <view class="nickname-wrapper">
              <text class="nickname-label">昵称</text>
              <input
                type="nickname"
                class="nickname-input"
                placeholder="请输入昵称"
                @change="handleNicknameChange"
              />
            </view>
          </template>
          <template v-else>
            <image
              class="userinfo-avatar"
              :src="userInfo.avatarUrl"
              mode="aspectFill"
              @tap="handleViewLogs"
            />
            <text class="userinfo-nickname">{{ userInfo.nickName }}</text>
          </template>
        </view>
        <view class="usermotto">
          <text class="user-motto">{{ motto }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.index-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #ffffff;
}

.scrollarea {
  flex: 1;
  overflow-y: hidden;
}

.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 0;
}

.userinfo {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #aaaaaa;
  width: 80%;
}

.userinfo-avatar {
  overflow: hidden;
  width: 128rpx;
  height: 128rpx;
  margin: 20rpx;
  border-radius: 50%;
}

.userinfo-nickname {
  font-size: 32rpx;
  color: #333333;
}

.usermotto {
  margin-top: 240rpx;
}

.avatar-wrapper {
  padding: 0;
  width: 112rpx;
  height: 112rpx;
  border-radius: 16rpx;
  margin: 60rpx 0;
}

.avatar {
  display: block;
  width: 112rpx;
  height: 112rpx;
}

.nickname-wrapper {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 24rpx;
  box-sizing: border-box;
  border-top: 1rpx solid rgba(0, 0, 0, 0.1);
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.1);
  color: #000000;
}

.nickname-label {
  width: 180rpx;
  font-size: 28rpx;
}

.nickname-input {
  flex: 1;
  height: 56rpx;
  line-height: 56rpx;
  font-size: 28rpx;
}
</style>
