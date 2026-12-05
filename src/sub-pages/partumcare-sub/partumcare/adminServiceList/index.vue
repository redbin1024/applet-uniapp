<template>
  <view class="containerss">
    <view class="list-container">
      <template v-if="list.length > 0">
        <view v-for="item in list" :key="item.id" class="list-item">
          <view class="item-header">
            <text class="project-name">{{ item.projectName || '未知项目' }}</text>
            <text class="status" :class="{ completed: item.status == 2 }">
              {{ item.statusName || '进行中' }}
            </text>
          </view>
          <view class="item-body">
            <view class="info-row">
              <text class="label">产康师：</text>
              <text class="value">{{ item.therapistName || '--' }}</text>
            </view>
            <view class="info-row">
              <text class="label">客户：</text>
              <text class="value">{{ item.customerName || '--' }}</text>
            </view>
            <view class="info-row">
              <text class="label">服务时间：</text>
              <text class="value">{{ item.startTime || '--' }}</text>
            </view>
            <view v-if="item.roomName" class="info-row">
              <text class="label">房间：</text>
              <text class="value">{{ item.roomName }}</text>
            </view>
          </view>
        </view>
      </template>

      <view v-else-if="!loading" class="empty-state">
        <text>暂无服务记录</text>
      </view>

      <view v-if="loading" class="loading-more">加载中...</view>
      <view v-if="!loading && finished && list.length > 0" class="no-more">没有更多了</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import { fetchCkServicePage } from '../../api.js'

const keyword = ref('')
const startDate = ref('')
const endDate = ref('')
const list = ref([])
const pageNum = ref(1)
const pageSize = 10
const loading = ref(false)
const finished = ref(false)

/**
 * 分页加载管理端产康服务记录列表。
 */
async function loadList() {
  if (loading.value) return
  loading.value = true
  try {
    const res = await fetchCkServicePage({
      pageNum: pageNum.value,
      pageSize,
      keyword: keyword.value,
      startTime: startDate.value,
      endTime: endDate.value,
    })
    const rows = res.rows || []
    list.value = pageNum.value === 1 ? rows : list.value.concat(rows)
    finished.value = rows.length < pageSize
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

onLoad(() => {
  loadList()
})

onPullDownRefresh(async () => {
  pageNum.value = 1
  finished.value = false
  await loadList()
  uni.stopPullDownRefresh()
})

onReachBottom(() => {
  if (finished.value || loading.value) return
  pageNum.value += 1
  loadList()
})
</script>

<style scoped lang="scss">
page {
  background-color: #f5f5f5;
  font-size: 28rpx;
  color: #333;
}
.containerss {
  min-height: 100vh;
  width: 100%;
  background-color: #f5f5f5;
}
.list-container {
  padding: 20rpx;
}
.list-item {
  background-color: #fff;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}
.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #f0f0f0;
  padding-bottom: 15rpx;
  margin-bottom: 15rpx;
}
.project-name {
  font-weight: bold;
  font-size: 30rpx;
  color: #333;
}
.status {
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 4rpx;
  background-color: #e3f2fd;
  color: #1976d2;
}
.status.completed {
  background-color: #e8f5e9;
  color: #388e3c;
}
.item-body {
  font-size: 26rpx;
}
.info-row {
  display: flex;
  margin-bottom: 10rpx;
  line-height: 1.5;
}
.label {
  color: #999;
  width: 150rpx;
  flex-shrink: 0;
}
.value {
  color: #333;
  flex: 1;
}
.empty-state {
  text-align: center;
  color: #999;
  margin-top: 100rpx;
}
.loading-more,
.no-more {
  text-align: center;
  padding: 20rpx;
  color: #999;
  font-size: 24rpx;
}
</style>
