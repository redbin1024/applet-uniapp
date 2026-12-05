<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../ui/PageNavigation.vue'
import { useShare } from '../../composables/useShare.js'

useShare('访问详情')

const list = ref([])

/**
 * 安全解析路由参数中的访问记录 JSON 列表
 * @param {string} raw 路由传入的序列化字符串
 * @returns {Array<object>} 解析后的访问记录数组
 */
function parseVisitList(raw) {
  if (!raw) return []
  try {
    const parsed = JSON.parse(decodeURIComponent(raw))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
}

onLoad((options = {}) => {
  list.value = parseVisitList(options.list)
})
</script>

<template>
  <view class="visit-page">
    <PageNavigation title="访问详情" :back="true" />
    <view class="main">
      <view v-if="list.length > 0" class="coment">
        <view v-for="(item, index) in list" :key="index" class="coment1">
          <view class="coment1-time">{{ item.lastTime || '--' }}</view>
          <view class="coment1-desc">
            访问了 {{ item.title || '--' }} 浏览 {{ item.durationStrMinute || '--' }}
          </view>
        </view>
      </view>
      <view v-else class="empty-card">暂无访问记录</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.visit-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
}

.main {
  padding: 28rpx 28rpx 68rpx;
  box-sizing: border-box;
}

.coment {
  background: #ffffff;
  padding: 10rpx 30rpx;
  border-radius: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.coment1 {
  display: flex;
  align-items: center;
  font-size: 26rpx;
  padding: 30rpx 0;
  border-bottom: 2rpx dashed #f1f5f9;
}

.coment1:last-child {
  border-bottom: none;
}

.coment1-time {
  width: 35%;
  color: #94a3b8;
  padding-right: 16rpx;
  box-sizing: border-box;
}

.coment1-desc {
  width: 65%;
  color: #334155;
  font-weight: 500;
  line-height: 1.4;
}

.empty-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 80rpx 30rpx;
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}
</style>
