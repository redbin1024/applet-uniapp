<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import {
  assignBatchLeads,
  assignSingleLead,
  fetchSalesUserPage,
} from '../../../api/tailAfter.js'
import { formatRolePermission } from '../../../utils/formatters.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('分配线索')

const DEFAULT_AVATAR = 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'

const submitting = ref(false)
const tagbatch = ref('1')
const customerId = ref('')
const customerIds = ref([])
const pageNum = ref(1)
const hasMore = ref(false)
const userPageList = ref([])
const followerId = ref('')
const circleIndex = ref(-1)

/**
 * 安全解析批量分配路由参数中的客户 ID 数组
 * @param {string} raw 路由序列化字符串
 * @returns {Array<string>} 客户 ID 数组
 */
function parseCustomerIds(raw) {
  if (!raw) return []
  try {
    const parsed = JSON.parse(decodeURIComponent(raw))
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.map(String) : []
    } catch {
      return []
    }
  }
}

/**
 * 分页加载可分配的销售人员列表
 * @param {boolean} reset 是否从第一页重新加载
 */
async function loadSalesUsers(reset = false) {
  if (reset) {
    pageNum.value = 1
    userPageList.value = []
  }
  try {
    const res = await fetchSalesUserPage({ pageSize: 10, pageNum: pageNum.value })
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === 10
    userPageList.value = pageNum.value === 1 ? rows : userPageList.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取销售人员列表失败')
  }
}

/**
 * 选中目标销售负责人
 * @param {number} index 列表索引
 * @param {string|number} userId 销售员 ID
 */
function handleSelectSales(index, userId) {
  circleIndex.value = index
  followerId.value = String(userId || '')
}

/** 提交单个或批量线索分配请求 */
async function handleConfirm() {
  if (submitting.value) return
  if (circleIndex.value === -1 || !followerId.value) {
    showFeedback('请选择需要分配的人')
    return
  }
  submitting.value = true
  try {
    if (tagbatch.value === '1') {
      await assignSingleLead({
        followerId: followerId.value,
        customerId: customerId.value,
      })
    } else {
      await assignBatchLeads({
        followerId: followerId.value,
        customerIds: customerIds.value,
      })
    }
    showFeedback('分配成功', 'success')
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 1200)
  } catch (error) {
    submitting.value = false
    showFeedback(error?.message || '分配失败')
  }
}

onLoad((options = {}) => {
  tagbatch.value = String(options.tagbatch || '1')
  if (tagbatch.value === '1') {
    customerId.value = String(options.customerId || '')
  } else {
    customerIds.value = parseCustomerIds(options.customerIds)
  }
  loadSalesUsers(true)
})

onReachBottom(() => {
  if (hasMore.value) {
    pageNum.value += 1
    loadSalesUsers(false)
  }
})
</script>

<template>
  <view class="main">
    <view
      v-for="(item, index) in userPageList"
      :key="item.userId || index"
      class="list"
      @tap="handleSelectSales(index, item.userId)"
    >
      <view class="list1">
        <image :src="item.avatar || DEFAULT_AVATAR" mode="aspectFill" class="avatar" />
        <view class="list3">
          <view class="list3-title">
            {{ item.clubName || '' }}{{ formatRolePermission(item.rolePermission) }}{{ item.nickname || '' }}
          </view>
          <view class="list2">
            <view>{{ item.staffPost || '--' }}</view>
            <view class="list2-count">已有客资：{{ item.followUpNum ?? 0 }}条</view>
          </view>
        </view>
      </view>
      <view :class="circleIndex === index ? 'active-circle' : 'circle'" />
    </view>

    <view v-if="userPageList.length === 0" class="empty-tip">暂无可分配人员</view>

    <view class="btn">
      <view class="btn-config" @tap="handleConfirm">{{ submitting ? '提交中...' : '确定' }}</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
  padding: 20rpx 24rpx 180rpx;
  box-sizing: border-box;
}

.list {
  padding: 26rpx 28rpx;
  background: #ffffff;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.list1 {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  border: 2rpx solid #e2e8f0;
  flex-shrink: 0;
}

.list3 {
  margin-left: 20rpx;
  flex: 1;
  min-width: 0;
}

.list3-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: 500;
}

.list2 {
  display: flex;
  font-size: 24rpx;
  color: #999999;
  margin-top: 10rpx;
}

.list2-count {
  margin-left: 20rpx;
}

.circle {
  border-radius: 50%;
  border: 2rpx solid #cbd5e1;
  width: 32rpx;
  height: 32rpx;
  flex-shrink: 0;
}

.active-circle {
  border-radius: 50%;
  width: 32rpx;
  height: 32rpx;
  background: #3f6fff;
  flex-shrink: 0;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}

.btn {
  width: 100%;
  position: fixed;
  bottom: 0;
  left: 0;
  padding: 20rpx 24rpx 52rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.btn-config {
  width: 100%;
  height: 84rpx;
  line-height: 84rpx;
  text-align: center;
  background: #3f6fff;
  border-radius: 12rpx;
  color: #ffffff;
  font-size: 30rpx;
}
</style>
