<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { fetchLastVisitorList } from '../../../api/management.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('宝宝请帖')

const DEFAULT_AVATAR = 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'

const statCards = [
  { label: '访客数量', value: '41235', unit: '个', icon: 'http://cdn.xiaodingdang1.com/2025/07/29/6e378dc0f54747a79122442189bc01ea.png' },
  { label: '浏览数量', value: '41235', unit: '个', icon: 'http://cdn.xiaodingdang1.com/2025/07/29/d6a32a8d6d0947a6abcd3e2a23ae88d8.png' },
  { label: '访问时长', value: '41235', unit: '个', icon: 'http://cdn.xiaodingdang1.com/2025/07/29/ac00e6fa03dc4de5b96e335163495062.png' },
  { label: '分享数量', value: '41235', unit: '个', icon: 'http://cdn.xiaodingdang1.com/2025/07/29/a22eddaea20148828b1857a44c81e0c2.png' },
  { label: '制作数量', value: '41235', unit: '个', icon: 'http://cdn.xiaodingdang1.com/2025/07/29/c882f4627b854999a5929fb951ef7b91.png' },
  { label: '分发数量', value: '41235', unit: '个', icon: 'http://cdn.xiaodingdang1.com/2025/07/29/34003885c22f4ed887b4a5ec1b1d2418.png' },
  { label: '跳转请帖量', value: '41235', unit: '个', icon: 'http://cdn.xiaodingdang1.com/2025/07/29/1ed79654b9ca4b8a8cc65a64a361014d.png' },
  { label: '跳转内容量', value: '41235', unit: '个', icon: 'http://cdn.xiaodingdang1.com/2025/07/29/122ecb460ebc431388053c52a2737187.png' },
]

const loading = ref(false)
const pageNum = ref(1)
const hasMore = ref(false)
const userStatsList = ref([])

/**
 * 分页加载最近访问用户列表
 * @param {boolean} reset 是否从第一页重新加载
 */
async function loadVisitors(reset = false) {
  if (reset) {
    pageNum.value = 1
    userStatsList.value = []
  }
  loading.value = true
  try {
    const res = await fetchLastVisitorList({ pageSize: 10, pageNum: pageNum.value })
    const rows = Array.isArray(res?.rows) ? res.rows : []
    const formatted = rows.map(item => ({
      ...item,
      lastLoginTime: item.lastLoginTime ? String(item.lastLoginTime).slice(5) : '',
    }))
    hasMore.value = rows.length === 10
    userStatsList.value = pageNum.value === 1 ? formatted : userStatsList.value.concat(formatted)
  } catch (error) {
    showFeedback(error?.message || '获取最近访问列表失败')
  } finally {
    loading.value = false
  }
}

/** 跳转至更多最近访问用户页 */
function handleOpenMore() {
  uni.navigateTo({
    url: '/pages/management/autoFitMore/autoFitMore?title=最近访问&type=1',
  })
}

/**
 * 跳转至访客行为详情页
 * @param {object} item 访客信息
 */
function handleOpenVisitor(item) {
  uni.navigateTo({
    url: `/sub-pages/analysis-sub/newDataAnalysis/newDataAnalysis?userId=${item.userId}&item=${encodeURIComponent(JSON.stringify(item))}`,
  })
}

/**
 * 拨打访客联系电话
 * @param {string} tel 手机号
 */
function handlePhoneCall(tel) {
  if (!tel) {
    showFeedback('该访客暂未留电')
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

onLoad(() => {
  loadVisitors(true)
})

onReachBottom(() => {
  if (hasMore.value && !loading.value) {
    pageNum.value += 1
    loadVisitors(false)
  }
})
</script>

<template>
  <view class="invitation-page">
    <PageNavigation title="宝宝请帖" :back="true" />
    <view class="main">
      <view class="num-show">
        <view v-for="card in statCards" :key="card.label" class="num-card">
          <image :src="card.icon" class="num-icon" />
          <view class="num-info">
            <view class="num-label">{{ card.label }}</view>
            <view class="num-value-row">
              <text class="num-value">{{ card.value }}</text>
              <text class="num-unit">{{ card.unit }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="auto-fit">
        <view class="auto-fit-title">最近访问</view>
        <view class="auto-fit-more" @tap="handleOpenMore">
          <text class="more-text">更多</text>
          <image
            src="http://cdn.xiaodingdang1.com/2024/07/11/7b199e7614964ca8b9f2fc1170cfd70f.png"
            class="more-arrow"
          />
        </view>
      </view>

      <view v-for="(item, index) in userStatsList" :key="item.userId || index" class="list">
        <view class="list1" @tap="handleOpenVisitor(item)">
          <image :src="item.avatar || DEFAULT_AVATAR" mode="aspectFill" class="avatar" />
          <view class="list2">
            <view class="name">{{ item.nickname || '微信用户' }}</view>
            <view class="list3">
              <text class="sitem">{{ item.ipLocation || '---' }}</text>
              <text v-if="item.tel" class="phone">{{ item.tel }}</text>
            </view>
            <view class="list3-sub">
              <text class="sitem">最近访问:</text>
              <text class="phone1">{{ item.lastLoginTime || '--' }}</text>
            </view>
          </view>
        </view>
        <view class="phone-call" @tap="handlePhoneCall(item.tel)">联系客户</view>
      </view>

      <view v-if="!hasMore && userStatsList.length > 0" class="more">没有更多数据了</view>
      <view v-if="loading" class="more">努力加载中....</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.invitation-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #c6d8fa 0%, #f3f3f4 100%);
}

.main {
  padding: 24rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.num-show {
  padding: 24rpx 24rpx 0;
  border-radius: 20rpx;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  background: rgba(249, 249, 249, 0.45);
  border: 2rpx solid #ffffff;
}

.num-card {
  width: 48%;
  background: #ffffff;
  border-radius: 20rpx;
  display: flex;
  align-items: flex-start;
  padding: 20rpx;
  margin-bottom: 24rpx;
  box-sizing: border-box;
}

.num-icon {
  width: 32rpx;
  height: 32rpx;
  margin-top: 6rpx;
  flex-shrink: 0;
}

.num-info {
  margin-left: 10rpx;
}

.num-label {
  color: #575757;
  font-size: 28rpx;
  font-weight: bold;
}

.num-value-row {
  margin-top: 6rpx;
}

.num-value {
  color: #3f6fff;
  font-size: 30rpx;
  font-weight: bold;
}

.num-unit {
  color: #575757;
  font-size: 24rpx;
  margin-left: 4rpx;
}

.auto-fit {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 30rpx 0 20rpx;
}

.auto-fit-title {
  font-size: 34rpx;
  color: #333333;
  font-weight: bold;
}

.auto-fit-more {
  display: flex;
  align-items: center;
}

.more-text {
  color: #888888;
  font-size: 24rpx;
  margin-right: 8rpx;
}

.more-arrow {
  width: 10rpx;
  height: 18rpx;
}

.list {
  border-radius: 20rpx;
  background: #ffffff;
  padding: 24rpx 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.list1 {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.list2 {
  margin-left: 18rpx;
  flex: 1;
  min-width: 0;
}

.name {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.list3 {
  color: #777777;
  margin: 6rpx 0;
  font-size: 26rpx;
}

.phone {
  margin-left: 12rpx;
  color: #3f6fff;
  font-size: 26rpx;
}

.list3-sub {
  font-size: 24rpx;
  color: #777777;
}

.phone1 {
  margin-left: 8rpx;
}

.phone-call {
  background: #e7ecfa;
  padding: 14rpx 20rpx;
  border-radius: 12rpx;
  color: #3f6fff;
  font-size: 26rpx;
  font-weight: bold;
  flex-shrink: 0;
  margin-left: 14rpx;
}

.more {
  text-align: center;
  font-size: 24rpx;
  color: #999999;
  height: 80rpx;
  line-height: 80rpx;
}
</style>
