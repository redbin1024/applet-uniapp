<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getBossReminders, getBossUserInfo, getBossWorkResult } from '../../../api/boss.js'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const userProfile = ref({})
const workResult = ref({})
const myReminders = ref([])

/** 拉取老板端个人资料、工作成果与提醒事项 */
async function loadProfileData() {
  const [work, user, reminders] = await Promise.allSettled([
    getBossWorkResult(),
    getBossUserInfo(),
    getBossReminders(),
  ])
  if (work.status === 'fulfilled') workResult.value = work.value
  if (user.status === 'fulfilled') userProfile.value = user.value
  if (reminders.status === 'fulfilled') myReminders.value = reminders.value
}

onShow(loadProfileData)

/** 跳转到全部客资线索列表页 */
function goLeadList() {
  uni.navigateTo({ url: '/sub-pages/boss-terminal-sub/list/list' })
}

/** 跳转到房间管理页 */
function goRoomManagement() {
  uni.navigateTo({ url: '/sub-pages/boss-terminal-sub/roomManagement/roomManagement' })
}
</script>

<template>
  <view class="main">
    <view class="head-img">
      <view class="head-title">
        <view class="head-title-info">
          <view class="name">{{ userProfile.nickname || '' }}/普通员工</view>
          <view class="time">{{ userProfile.clubName || '' }}</view>
        </view>
        <image
          v-if="userProfile.avatar"
          :src="userProfile.avatar"
          class="avatar"
          mode="aspectFill"
        />
      </view>

      <view class="instrument">
        <view class="instrument-title">管理工具</view>
        <view class="instrument-grid">
          <view class="instrument-item" @tap="goLeadList">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/27/5fa087445cbc4113a93c135c424cfc03.png"
              class="instrument-icon"
            />
            <view class="instrument-label">全部线索</view>
          </view>
          <view class="instrument-item" @tap="goRoomManagement">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/27/b46b5ae9bdb142719ca7ad91bbbc761e.png"
              class="instrument-icon"
            />
            <view class="instrument-label">房间管理</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  background: #f8f9f9;
  min-height: 100vh;
}

.head-img {
  background: linear-gradient(180deg, #c6d8fa 0%, #f3f3f4 100%);
  padding: 216rpx 24rpx 24rpx;
}

.head-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.head-title-info {
  margin-left: 16rpx;
  color: #3f6fff;
}

.name {
  font-weight: bold;
  font-size: 32rpx;
}

.time {
  font-size: 28rpx;
  margin-top: 26rpx;
}

.avatar {
  width: 110rpx;
  height: 110rpx;
  border-radius: 100rpx;
}

.instrument {
  border-radius: 20rpx;
  background: #ffffff;
  padding: 26rpx;
  margin-top: 38rpx;
}

.instrument-title {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}

.instrument-grid {
  display: flex;
  margin-top: 16rpx;
}

.instrument-item {
  width: 25%;
  text-align: center;
}

.instrument-icon {
  width: 100rpx;
  height: 100rpx;
}

.instrument-label {
  color: #333333;
  font-size: 24rpx;
}
</style>
