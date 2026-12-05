<template>
  <view class="main">
    <view v-for="(item, index) in reminders" :key="index" class="mains">
      <view class="dates">
        <view class="date">{{ item.reminderDate }}</view>
      </view>
      <view class="content">
        <view class="content_1">
          <view class="content_2">
            <image
              src="http://cdn.xiaodingdang1.com/2024/09/03/246c8abf42324f1db52f5b4e3dc68714.png"
              class="notice-icon"
            />
            <view class="content_3">{{ item.type === 'NEW_ACTION' ? '新操作' : '已延期' }}</view>
          </view>
          <view class="content_4">{{ item.note }}</view>
        </view>
        <view class="content_5" @tap="openCustomerDetail(item.customerId)">查看</view>
      </view>
    </view>
    <view v-if="!loading && !reminders.length" class="empty-tip">暂无消息通知</view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { fetchNotificationList } from '../api.js'

useShare()

const reminders = ref([])
const loading = ref(false)

/**
 * 加载销售系统通知提醒列表。
 */
async function loadNotifications() {
  loading.value = true
  try {
    reminders.value = await fetchNotificationList()
  } catch (error) {
    uni.showToast({ title: error?.message || '获取消息通知失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 跳转查看对应客户的详情页面。
 *
 * @param {string} customerId 客户 ID
 */
function openCustomerDetail(customerId) {
  if (!customerId) return
  uni.navigateTo({ url: `/sub-pages/guest-capital-sub/customerDetails/customerDetails?id=${customerId}` })
}

onLoad(() => {
  loadNotifications()
})
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: #f8f9f9;
  padding: 26rpx 32rpx;
  box-sizing: border-box;
}

.mains {
  margin-bottom: 20rpx;
}

.dates {
  display: flex;
  justify-content: center;
}

.date {
  color: #6c91ff;
  font-size: 28rpx;
  padding: 6rpx 14rpx;
  background: #c8d1ec;
  border-radius: 6rpx;
}

.content {
  background: #ffffff;
  padding: 32rpx;
  border-radius: 20rpx;
  margin-top: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20rpx;
}

.content_1 {
  flex: 1;
  min-width: 0;
}

.content_2 {
  display: flex;
  align-items: center;
}

.notice-icon {
  width: 52rpx;
  height: 52rpx;
}

.content_3 {
  color: #000000;
  font-size: 32rpx;
  margin-left: 18rpx;
}

.content_4 {
  color: #777777;
  font-size: 28rpx;
  margin-top: 20rpx;
  word-break: break-all;
}

.content_5 {
  flex-shrink: 0;
  width: 104rpx;
  height: 64rpx;
  text-align: center;
  line-height: 64rpx;
  color: #ffffff;
  border-radius: 8rpx;
  background: #3f6fff;
  font-size: 28rpx;
}

.empty-tip {
  padding: 120rpx 0;
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
}
</style>
