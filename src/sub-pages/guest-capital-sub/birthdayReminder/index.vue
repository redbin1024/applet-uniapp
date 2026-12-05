<template>
  <view class="main">
    <view v-for="(item, index) in list" :key="index" class="content">
      <view class="content1">
        <view class="fgx"></view>
        <view class="content2">
          <view class="content2_1">{{ item.userName }}{{ item.userTel }}</view>
          <view class="content2_2">推送时间:{{ item.reminderDate }}</view>
        </view>
      </view>
      <view class="black"></view>
    </view>
    <view v-if="!loading && !list.length" class="empty-tip">暂无提醒记录</view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { fetchReminderPage } from '../api.js'

useShare()

const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const list = ref([])

/**
 * 分页加载生日/存档提醒推送记录。
 *
 * @param {boolean} [reset=false] 是否重置回第一页
 */
async function loadReminders(reset = false) {
  if (loading.value) return
  if (reset) {
    pageNum.value = 1
    hasMore.value = true
  }
  loading.value = true
  try {
    const rows = await fetchReminderPage({ pageSize, pageNum: pageNum.value })
    list.value = pageNum.value === 1 ? rows : list.value.concat(rows)
    hasMore.value = rows.length >= pageSize
  } catch (error) {
    uni.showToast({ title: error?.message || '获取提醒记录失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

onLoad(() => {
  loadReminders(true)
})

onReachBottom(() => {
  if (!hasMore.value || loading.value) return
  pageNum.value += 1
  loadReminders(false)
})
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: #f1f3f5;
  padding-top: 10rpx;
  box-sizing: border-box;
}

.content {
  padding: 24rpx 26rpx 0;
  background: #ffffff;
}

.fgx {
  width: 6rpx;
  height: 20rpx;
  background: #3c7cfc;
  margin-top: 10rpx;
  flex-shrink: 0;
}

.content1 {
  display: flex;
  margin-bottom: 24rpx;
}

.content2 {
  margin-left: 12rpx;
}

.content2_1 {
  color: #3c464f;
  font-size: 28rpx;
  font-weight: bold;
}

.content2_2 {
  font-size: 24rpx;
  color: #94999e;
  margin-top: 10rpx;
}

.black {
  width: 100%;
  height: 2rpx;
  background: #f2f2f5;
}

.empty-tip {
  padding: 120rpx 0;
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
}
</style>
