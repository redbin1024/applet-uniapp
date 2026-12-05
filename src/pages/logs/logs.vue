<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../ui/PageNavigation.vue'
import { useShare } from '../../composables/useShare.js'
import { usePreferenceStore } from '../../stores/preference.js'

useShare('查看启动日志')
const preference = usePreferenceStore()

const logs = ref([])

/**
 * 将时间戳格式化为 YYYY/MM/DD HH:mm:ss 字符串
 * @param {number} timestamp 毫秒时间戳
 * @returns {string} 格式化后的日期时间文本
 */
function formatLogDate(timestamp) {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return String(timestamp || '')
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** 从 Pinia 偏好 Store 读取启动日志并格式化展示 */
function loadStartupLogs() {
  const rawLogs = preference.refreshLaunchLogs()
  logs.value = Array.isArray(rawLogs)
    ? rawLogs.map(log => ({ date: formatLogDate(log), timeStamp: log }))
    : []
}

onLoad(() => {
  loadStartupLogs()
})
</script>

<template>
  <view class="logs-page">
    <PageNavigation title="查看启动日志" :back="true" />
    <scroll-view class="scrollarea" scroll-y>
      <view v-for="(log, index) in logs" :key="log.timeStamp || index" class="log-item">
        {{ index + 1 }}. {{ log.date }}
      </view>
      <view v-if="logs.length === 0" class="empty-tip">暂无启动日志</view>
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.logs-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #ffffff;
}

.scrollarea {
  flex: 1;
  overflow-y: hidden;
}

.log-item {
  margin-top: 20rpx;
  text-align: center;
  font-size: 28rpx;
  color: #334155;
}

.log-item:last-child {
  padding-bottom: env(safe-area-inset-bottom);
}

.empty-tip {
  margin-top: 80rpx;
  text-align: center;
  font-size: 28rpx;
  color: #94a3b8;
}
</style>
