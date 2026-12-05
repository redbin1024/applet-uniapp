<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../ui/PageNavigation.vue'
import { fetchCustomerSeedingPage } from '../../api/clientSide.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'

useShare('宝妈种草')

const customerPage = ref([])
const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(false)

/**
 * 分页加载宝妈种草列表数据
 * @param {boolean} reset 是否从第一页重新加载
 */
async function loadSeedingList(reset = false) {
  if (reset) {
    pageNum.value = 1
    customerPage.value = []
  }
  try {
    const res = await fetchCustomerSeedingPage({
      pageSize,
      pageNum: pageNum.value,
      type: 'USER',
    })
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === pageSize
    customerPage.value = pageNum.value === 1 ? rows : customerPage.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取种草列表失败')
  }
}

/**
 * 跳转至宝妈种草动态详情页
 * @param {object} item 种草动态记录
 */
function handleOpenSeeding(item) {
  uni.navigateTo({
    url: `/pages/seeding/seeding?userId=${item.userId || ''}&postId=${item.postId || ''}`,
  })
}

onLoad(() => {
  loadSeedingList(true)
})

onReachBottom(() => {
  if (hasMore.value) {
    pageNum.value += 1
    loadSeedingList(false)
  }
})
</script>

<template>
  <view class="main">
    <PageNavigation title="宝妈种草" :back="true" />
    <view class="mains">
      <view
        v-for="(item, index) in customerPage"
        :key="item.postId || index"
        class="list"
        @tap="handleOpenSeeding(item)"
      >
        <view class="list-thumb">
          <image :src="item.avatar" mode="aspectFill" class="thumb-img" />
        </view>
        <view class="list1">
          <view class="list-title-row">
            <image
              src="http://cdn.xiaodingdang1.com/2024/09/10/452e1bedcfda405b9211fa234ebb7387.png"
              class="quote-icon"
            />
            <view class="list-title">{{ item.content }}</view>
          </view>
          <view class="list-desc">{{ item.content }}</view>
          <view class="list-author">
            <image :src="item.avatar" mode="aspectFill" class="author-avatar" />
            <view class="author-name">{{ item.nickname || '宝妈' }}</view>
          </view>
        </view>
      </view>
      <view v-if="customerPage.length === 0" class="empty-tip">暂无宝妈种草内容</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
}

.mains {
  padding: 24rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.list {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  margin-bottom: 20rpx;
}

.list-thumb {
  width: 140rpx;
  flex-shrink: 0;
}

.thumb-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 10rpx;
}

.list1 {
  margin-left: 20rpx;
  flex: 1;
  min-width: 0;
}

.list-title-row {
  display: flex;
  align-items: center;
}

.quote-icon {
  width: 28rpx;
  height: 24rpx;
  flex-shrink: 0;
}

.list-title {
  margin-left: 10rpx;
  color: #333333;
  font-size: 28rpx;
  font-weight: bold;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.list-desc {
  font-size: 24rpx;
  color: #777777;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 16rpx 0;
}

.list-author {
  display: flex;
  align-items: center;
}

.author-avatar {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
}

.author-name {
  margin-left: 10rpx;
  color: #aaaaaa;
  font-size: 24rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
