<template>
  <view class="my-page">
    <PageNavigation title="我的" />
    <view class="main">
      <view class="headImg">
        <view class="headTitle">
          <view class="headTitle1">
            <view class="name">{{ userList.nickname || '' }}/{{ roleLabel }}</view>
            <view class="time">{{ userList.clubName || '' }}</view>
          </view>
          <image v-if="userList.avatar" :src="userList.avatar" mode="aspectFill" class="avatar" />
        </view>

        <view class="status">
          <view class="status1">
            <view class="figure">{{ myStats.highIntent || 0 }}</view>
            <view class="statusName">高意向</view>
          </view>
          <view class="status1">
            <view class="figure">{{ myStats.mediumIntent || 0 }}</view>
            <view class="statusName">中意向</view>
          </view>
          <view class="status1">
            <view class="figure">{{ myStats.lowIntent || 0 }}</view>
            <view class="statusName">低意向</view>
          </view>
        </view>

        <view class="instrument">
          <view class="instrumentTitle">管理工具</view>
          <view class="instrument1">
            <view class="instrument1_1" @tap="openSignContract">
              <image
                src="http://cdn.xiaodingdang1.com/2024/09/05/498955003dbb4064b2f43eef68fa73ec.png"
                class="tool-icon"
              />
              <view class="instrument1_2">签约管理</view>
            </view>
            <view class="instrument1_1" @tap="openNotifications">
              <image
                src="http://cdn.xiaodingdang1.com/2024/09/05/cfb7919977344323a98a1aa660df828b.png"
                class="tool-icon"
              />
              <view class="instrument1_2">消息通知</view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <BottomTab variant="guestCapital" :selected="1" />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import BottomTab from '../../../ui/BottomTab.vue'
import { useShare } from '../../../composables/useShare.js'
import { fetchCurrentUserInfo, fetchMyCustomerStats, fetchMyReminders } from '../api.js'

useShare()

const userList = ref({})
const myStats = ref({})
const myReminders = ref([])

const roleLabel = computed(() => {
  const perms = userList.value.rolePermission || []
  if (perms.includes('SALES_MANAGER')) return '管理者'
  if (perms.includes('SALES')) return '普通销售'
  if (perms.includes('BOSS')) return '老板'
  return ''
})

/**
 * 加载当前登录用户的个人信息。
 */
async function loadUserInfo() {
  try {
    userList.value = await fetchCurrentUserInfo()
  } catch (error) {
    uni.showToast({ title: error?.message || '获取用户信息失败', icon: 'none' })
  }
}

/**
 * 加载我的客户高中低意向统计。
 */
async function loadMyStats() {
  try {
    myStats.value = await fetchMyCustomerStats()
  } catch (error) {
    uni.showToast({ title: error?.message || '获取意向统计失败', icon: 'none' })
  }
}

/**
 * 加载我的提醒事项列表。
 */
async function loadMyReminders() {
  try {
    myReminders.value = await fetchMyReminders()
  } catch (error) {
    uni.showToast({ title: error?.message || '获取提醒事项失败', icon: 'none' })
  }
}

/**
 * 跳转至签约订单管理页。
 */
function openSignContract() {
  uni.navigateTo({ url: '/sub-pages/guest-capital-sub/signContract/signContract' })
}

/**
 * 跳转至系统消息通知页。
 */
function openNotifications() {
  uni.navigateTo({ url: '/sub-pages/guest-capital-sub/inform/inform' })
}

onLoad(() => {
  loadMyStats()
})

onShow(() => {
  loadUserInfo()
  loadMyReminders()
})
</script>

<style scoped>
.main {
  background: #f8f9f9;
  min-height: 100vh;
  padding-bottom: 140rpx;
  box-sizing: border-box;
}

.headImg {
  background: url('http://cdn.xiaodingdang1.com/2024/09/05/47e6ecf35ed943f59a4e4fdc17a9d574.png') no-repeat;
  background-size: 100% auto;
  padding: 36rpx 24rpx 24rpx;
}

.headTitle {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.headTitle1 {
  margin-left: 16rpx;
  color: #3f6fff;
}

.name {
  font-weight: bold;
  font-size: 32rpx;
}

.time {
  font-size: 28rpx;
  margin-top: 20rpx;
}

.avatar {
  width: 110rpx;
  height: 110rpx;
  border-radius: 100rpx;
}

.status {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 50rpx 60rpx 40rpx;
  margin-top: 36rpx;
  display: flex;
  justify-content: space-between;
  text-align: center;
}

.status1 {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.figure {
  font-size: 56rpx;
  color: #000000;
  font-weight: bold;
}

.statusName {
  margin-top: 10rpx;
  color: #777777;
  font-size: 32rpx;
  font-weight: bold;
}

.instrument {
  border-radius: 20rpx;
  background: #ffffff;
  padding: 26rpx;
  margin-top: 36rpx;
}

.instrumentTitle {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}

.instrument1 {
  display: flex;
  margin-top: 32rpx;
}

.instrument1_1 {
  width: 25%;
  text-align: center;
}

.tool-icon {
  width: 64rpx;
  height: 64rpx;
}

.instrument1_2 {
  color: #333333;
  font-size: 24rpx;
  margin-top: 8rpx;
}
</style>
