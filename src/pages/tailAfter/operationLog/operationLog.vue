<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { fetchOperationLogs } from '../../../api/tailAfter.js'
import { formatOperationType } from '../../../utils/formatters.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('操作日志')

const customerId = ref('')
const operationLogsList = ref([])
const pageNum = ref(1)
const hasMore = ref(false)

/**
 * 分页加载指定客户的操作日志列表
 * @param {boolean} reset 是否从第一页重新加载
 */
async function loadOperationLogs(reset = false) {
  if (!customerId.value) return
  if (reset) {
    pageNum.value = 1
    operationLogsList.value = []
  }
  try {
    const res = await fetchOperationLogs({
      pageSize: 10,
      pageNum: pageNum.value,
      customerId: customerId.value,
    })
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === 10
    operationLogsList.value = pageNum.value === 1 ? rows : operationLogsList.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取操作日志失败')
  }
}

onLoad((options = {}) => {
  customerId.value = String(options.customerId || '')
  loadOperationLogs(true)
})

onReachBottom(() => {
  if (hasMore.value) {
    pageNum.value += 1
    loadOperationLogs(false)
  }
})
</script>

<template>
  <view class="main">
    <view v-for="(item, index) in operationLogsList" :key="item.id || index" class="list">
      <view class="list1">
        <view class="fgx" />
        <view class="title">{{ item.operationDate || '--' }}</view>
      </view>
      <view class="list2">
        <view class="title2">操作类型：</view>
        <view class="title3">{{ formatOperationType(item.operationType) || '--' }}</view>
      </view>
      <view class="list2">
        <view class="title2">操作人员：</view>
        <view class="title3">{{ item.nickname || '--' }}</view>
      </view>
      <view class="list2">
        <view class="title2">日志内容：</view>
        <view class="title3">{{ item.notes || '--' }}</view>
      </view>
    </view>
    <view v-if="operationLogsList.length === 0" class="empty-tip">暂无操作日志</view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  padding: 24rpx 24rpx 60rpx;
  background: #f8f9f9;
  box-sizing: border-box;
}

.list {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx 24rpx;
  margin-bottom: 20rpx;
}

.list1 {
  display: flex;
  align-items: center;
}

.fgx {
  width: 12rpx;
  height: 36rpx;
  border-radius: 14rpx;
  background: #3f6fff;
}

.title {
  color: #333333;
  font-size: 32rpx;
  font-weight: 600;
  margin-left: 12rpx;
}

.list2 {
  display: flex;
  margin-top: 22rpx;
  font-size: 28rpx;
}

.title2 {
  color: #777777;
  width: 160rpx;
  flex-shrink: 0;
}

.title3 {
  flex: 1;
  color: #333333;
  line-height: 1.5;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
