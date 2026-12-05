<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { useShare } from '../../../composables/useShare.js'

useShare('专家咨询')

const listData = ref([])

/**
 * 安全解析路由参数中的专家列表数组
 * @param {string} raw 路由序列化字符串
 * @returns {Array<object>} 专家信息数组
 */
function parseExpertList(raw) {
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
  listData.value = parseExpertList(options.listData)
})
</script>

<template>
  <view class="expert-page">
    <PageNavigation title="专家咨询" :back="true" />
    <view class="main">
      <view class="consult">
        <view v-for="(item, index) in listData" :key="index" class="consult1">
          <image :src="item.expertImg" mode="aspectFit" class="expert-img" />
          <view class="consult1-name">{{ item.expertName || '--' }}</view>
        </view>
        <view v-if="listData.length === 0" class="empty-tip">暂无专家咨询信息</view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.expert-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #c6d8fa 0%, #f3f3f4 100%);
}

.main {
  padding: 28rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.consult {
  background: rgba(249, 249, 249, 0.88);
  padding: 42rpx 24rpx;
  border-radius: 20rpx;
}

.consult1 {
  text-align: center;
  font-size: 28rpx;
  color: #333333;
  font-weight: bold;
  margin-bottom: 36rpx;
}

.consult1:last-child {
  margin-bottom: 0;
}

.expert-img {
  width: 270rpx;
  height: 262rpx;
}

.consult1-name {
  margin-top: 12rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 40rpx 0;
}
</style>
