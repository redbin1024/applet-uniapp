<template>
  <PageNavigation background="#ffffff" title="消息通知" :back="true" />
  <view class="main">
    <view v-for="(item, index) in list" :key="index">
      <view class="dates">
        <view class="date">{{ item.reminderDate }}</view>
      </view>
      <view class="content">
        <view class="content_1">
          <view class="content_2">
            <image
              :src="
                item.isRead
                  ? 'http://cdn.xiaodingdang1.com/2024/09/06/165127c0884241838d453e840f736c93.png'
                  : 'http://cdn.xiaodingdang1.com/2024/09/03/246c8abf42324f1db52f5b4e3dc68714.png'
              "
              style="width: 52rpx; height: 52rpx;"
            />
            <view class="content_3">操作延期</view>
          </view>
          <view class="content_4">{{ item.note }}</view>
        </view>
        <view class="content_5" @tap="openCustomerDetail(item.customerId)">查看</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import { fetchNotifications } from '../../api.js'

const list = ref([])

/**
 * 加载操作延期类型的消息通知列表。
 *
 * @returns {Promise<void>}
 */
async function loadNotificationList() {
  try {
    list.value = await fetchNotifications({ type: 'DELAYED' })
  } catch (err) {
    uni.showToast({ title: err?.message || '获取消息通知失败', icon: 'none' })
  }
}

/**
 * 点击查看跳转对应客户详情页。
 *
 * @param {string} id 客户 ID
 * @returns {void}
 */
function openCustomerDetail(id) {
  if (!id) return
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=${id}`,
  })
}

onLoad(() => {
  loadNotificationList()
})
</script>

<style lang="scss" scoped>
.main {
  padding: 0 32rpx 40rpx;
  min-height: 100vh;
  background: #f8f9f9;
}

.dates {
  display: flex;
  justify-content: center;
  padding-top: 24rpx;
}

.date {
  color: #6c91ff;
  font-size: 28rpx;
  padding: 6rpx 14rpx;
  background: rgba(63, 111, 255, 0.1);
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
}

.content_1 {
  flex: 1;
  min-width: 0;
  padding-right: 16rpx;
}

.content_2 {
  display: flex;
  align-items: center;
}

.content_3 {
  color: #000000;
  font-size: 32rpx;
  margin-left: 18rpx;
}

.content_4 {
  color: #777777;
  font-size: 28rpx;
  margin-top: 24rpx;
}

.content_5 {
  width: 104rpx;
  height: 64rpx;
  text-align: center;
  line-height: 64rpx;
  color: #ffffff;
  border-radius: 8rpx;
  background: #3f6fff;
  font-size: 28rpx;
  flex-shrink: 0;
}
</style>
