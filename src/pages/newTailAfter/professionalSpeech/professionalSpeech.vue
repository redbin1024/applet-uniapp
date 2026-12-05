<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { useShare } from '../../../composables/useShare.js'

useShare('专业话术')

const listData = ref([])

/**
 * 安全解析路由参数中的专业话术数组
 * @param {string} raw 路由序列化字符串
 * @returns {Array<object>} 话术列表
 */
function parseSpeechList(raw) {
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
  listData.value = parseSpeechList(options.listData)
})
</script>

<template>
  <view class="speech-page">
    <PageNavigation title="专业话术" :back="true" />
    <view class="main">
      <view class="consult">
        <view v-for="(item, index) in listData" :key="index" class="consult1">
          <view class="consult1-title">
            {{ item.speechTitle || item.title || item.name || '专业话术' }}
          </view>
          <view class="consult1-body">
            {{ item.speechContent || item.content || item.desc || item.text || '' }}
          </view>
        </view>
        <view v-if="listData.length === 0" class="empty-tip">暂无专业话术</view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.speech-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #c6d8fa 0%, #f3f3f4 100%);
}

.main {
  padding: 28rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.consult {
  background: rgba(249, 249, 249, 0.92);
  padding: 32rpx 28rpx;
  border-radius: 20rpx;
}

.consult1 {
  padding: 24rpx 0;
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);
}

.consult1:last-child {
  border-bottom: none;
}

.consult1-title {
  font-size: 30rpx;
  color: #333333;
  font-weight: bold;
}

.consult1-body {
  margin-top: 14rpx;
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 40rpx 0;
}
</style>
