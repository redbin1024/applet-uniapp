<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { fetchUserStatsVisits } from '../../../api/management.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('访问分析详情')

const userStatsVisits = ref({})

/**
 * 加载指定微信用户的访问统计详情
 * @param {string|number} userId 用户 ID
 */
async function loadUserVisits(userId) {
  if (!userId) return
  try {
    const res = await fetchUserStatsVisits(userId)
    userStatsVisits.value = res?.data || {}
  } catch (error) {
    showFeedback(error?.message || '获取访问详情失败')
  }
}

/**
 * 拨打访客联系电话
 * @param {string} tel 手机号
 */
function handlePhoneCall(tel) {
  if (!tel) {
    showFeedback('暂无联系电话')
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

onLoad((options = {}) => {
  loadUserVisits(options.userId)
})
</script>

<template>
  <view class="main">
    <PageNavigation title="访问详情" :back="true" />
    <view class="head">
      <view class="list">
        <view class="list1">
          <image
            :src="userStatsVisits.avatar || 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'"
            mode="aspectFill"
            class="avatar"
          />
          <view class="list2">
            <view class="name">{{ userStatsVisits.nickname || '微信用户' }}</view>
            <view class="list3">
              <text class="phone">{{ userStatsVisits.tel || '--' }}</text>
            </view>
          </view>
        </view>
        <image
          src="http://cdn.xiaodingdang1.com/2024/05/17/8277e9f53b7644938357d179fd539f7bpng"
          mode="aspectFit"
          class="call-icon"
          @tap="handlePhoneCall(userStatsVisits.tel)"
        />
      </view>
    </view>

    <view class="section-title">
      <view class="fgx" />
      <view class="title1">小程序记录</view>
      <view class="fgx" />
    </view>

    <view class="content">
      <view class="content1">访问小程序分析</view>
      <view class="content2">
        <view>
          <text class="title2">访问累计</text>
        </view>
        <view class="content2-row">
          <text class="title4">共{{ userStatsVisits.totalCount ?? 0 }}次</text>
          <text class="title5">总用时{{ userStatsVisits.totalDurationStr || '--' }}</text>
        </view>

        <view class="content2-row">
          <text class="title2">访问最多</text>
        </view>
        <view v-for="(item, index) in userStatsVisits.mostModuleStats || []" :key="'m-' + index">
          <view class="content2-row">
            <text class="title4">【{{ item.moduleName }}】</text>
            <text class="title5">{{ item.viewNum }}次</text>
          </view>
          <view v-for="(page, i) in item.pageStats || []" :key="'mp-' + i" class="content2-row">
            <text class="title4">{{ page.pageTitle }}</text>
            <text class="title5">{{ page.pageNum }}次</text>
          </view>
        </view>

        <view class="content2-row">
          <text class="title2">访问最长</text>
        </view>
        <view v-for="(item, index) in userStatsVisits.longestModuleStats || []" :key="'l-' + index">
          <view class="content2-row">
            <text class="title4">【{{ item.moduleName }}】</text>
            <text class="title5">{{ item.viewNum }}次</text>
          </view>
          <view v-for="(page, i) in item.pageStats || []" :key="'lp-' + i" class="content2-row">
            <text class="title4">{{ page.pageTitle }}</text>
            <text class="title5">{{ item.durationStr }}</text>
          </view>
        </view>

        <view class="content2-row">
          <text class="title2">首次访问</text>
        </view>
        <view class="content2-row">
          <text class="title4">【{{ userStatsVisits.firstModule || '--' }}】</text>
        </view>

        <view class="content2-row">
          <text class="title2">最近访问</text>
        </view>
        <view class="content2-row">
          <text class="title4">【{{ userStatsVisits.lastModule || '--' }}】</text>
        </view>
      </view>

      <view class="content3">
        <view v-for="(item, index) in userStatsVisits.lastEventTrackingList || []" :key="index">
          <view class="content3-row">
            <text>{{ item.eventTime }}</text>
            <text class="content3-page">访问了{{ item.pageTitle }}</text>
          </view>
          <view class="fgx1" />
        </view>
        <view v-if="!(userStatsVisits.lastEventTrackingList || []).length" class="empty-tip">
          暂无最近访问明细
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #ffffff;
  padding-bottom: 60rpx;
}

.head {
  background: linear-gradient(180deg, #1751ff 0%, #3f6fff 100%);
  padding: 40rpx 28rpx 44rpx;
}

.list {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #ffffff;
}

.list1 {
  display: flex;
  align-items: center;
}

.avatar {
  width: 110rpx;
  height: 110rpx;
  border-radius: 50%;
}

.list2 {
  margin-left: 24rpx;
}

.name {
  font-size: 34rpx;
  font-weight: 600;
}

.list3 {
  margin-top: 16rpx;
  font-size: 30rpx;
}

.phone {
  color: #ffffff;
}

.call-icon {
  width: 78rpx;
  height: 78rpx;
}

.section-title {
  display: flex;
  align-items: center;
  margin: 24rpx 0;
  justify-content: center;
}

.title1 {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
  margin: 0 22rpx;
}

.fgx {
  width: 32rpx;
  height: 8rpx;
  background: #333333;
  border-radius: 30rpx;
}

.content {
  padding: 0 24rpx;
}

.content1 {
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  background: #eeecef;
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
  padding: 26rpx 24rpx;
}

.content2 {
  padding: 20rpx 24rpx;
  background: #f7f5f8;
  border-bottom-left-radius: 20rpx;
  border-bottom-right-radius: 20rpx;
}

.title2 {
  color: #333333;
  font-weight: bold;
  font-size: 28rpx;
}

.content2-row {
  margin-top: 12rpx;
  color: #777777;
  font-size: 26rpx;
}

.title5 {
  margin-left: 20rpx;
}

.content3 {
  border-radius: 20rpx;
  background: #f5f3f6;
  margin-top: 20rpx;
  padding: 26rpx 24rpx;
}

.content3-row {
  color: #333333;
  font-size: 28rpx;
  padding-top: 16rpx;
}

.content3-page {
  margin-left: 12rpx;
}

.fgx1 {
  width: 100%;
  height: 2rpx;
  background: #ebebeb;
  margin-top: 20rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 26rpx;
  padding: 32rpx 0;
}
</style>
