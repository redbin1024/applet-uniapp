<script setup>
import { computed, ref } from 'vue'
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import { getCustomersByTag } from '../../api/workbench.js'
import { usePagination } from '../../composables/usePagination.js'
import { useShare } from '../../composables/useShare.js'
import { useSessionStore } from '../../stores/session.js'
import PageNavigation from '../../ui/PageNavigation.vue'

useShare(useSessionStore())
const tag = ref('')
const title = ref('客户分类')
const { items, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => getCustomersByTag(tag.value, pageNum, pageSize),
  { key: 'customerId' },
)
const levels = {
  高意向: { text: '高', color: '#3f6fff' },
  中意向: { text: '中', color: '#f84343' },
  低意向: { text: '低', color: '#078b7b' },
}
const customers = computed(() => items.value.map(item => {
  const records = Array.isArray(item.intentLeveRecords) ? item.intentLeveRecords : []
  return { ...item, latest: records.at(-1), trail: records.slice(0, 2).map(record => levels[record.intentLeve]?.text).filter(Boolean) }
}))

onLoad(({ id, name, num }) => {
  tag.value = id || ''
  if (name) title.value = num == null ? name : name + '(' + num + ')'
  loadMore()
})
onReachBottom(loadMore)
onPullDownRefresh(async () => {
  try {
    await refresh()
  } finally {
    uni.stopPullDownRefresh()
  }
})

function openCustomer(id) {
  uni.navigateTo({
    url: '/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=' + encodeURIComponent(id),
  })
}
</script>

<template>
  <PageNavigation :title="title" back />
  <view class="customer-list">
    <view v-for="customer in customers" :key="customer.customerId" class="customer-card" @tap="openCustomer(customer.customerId)">
      <view class="summary">
        <text>{{ customer.name }}　{{ customer.tel }}</text>
        <text v-if="levels[customer.intentLeve]" :style="{ color: levels[customer.intentLeve].color }">
          {{ customer.intentLeve }}
        </text>
      </view>
      <view v-if="customer.latest" class="log">
        <view>操作日志：{{ customer.latest.note }}</view>
        <view>操作时间：{{ customer.latest.createTime }}</view>
        <view v-if="customer.trail.length">{{ customer.trail.join(' → ') }}</view>
      </view>
      <view class="meta">业务负责人：{{ customer.followerName }}</view>
      <view class="meta">创建时间：{{ customer.createTime }}</view>
      <view class="remark">查看客户备注</view>
    </view>
    <view v-if="loading" class="jm-empty">加载中</view>
    <view v-else-if="error" class="jm-empty" @tap="loadMore">{{ error.message }}，点击重试</view>
    <view v-else-if="!items.length" class="jm-empty">暂无客户</view>
    <view v-else-if="!hasMore" class="jm-empty">已显示全部客户</view>
  </view>
</template>

<style scoped lang="scss">
.customer-list { padding: 28rpx 32rpx; }
.customer-card {
  margin-bottom: 20rpx;
  padding: 24rpx;
  border: 1rpx solid var(--jm-border);
  border-radius: var(--jm-radius);
  background: var(--jm-surface);
}
.summary {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
  color: var(--jm-text);
  font-weight: 600;
}
.log {
  margin-top: 20rpx;
  padding: 16rpx;
  border-radius: 16rpx;
  background: #f1f5f9;
  color: var(--jm-muted);
  font-size: 26rpx;
}
.meta { margin-top: 14rpx; color: var(--jm-muted); font-size: 26rpx; }
.remark { margin-top: 20rpx; color: var(--jm-primary); text-align: right; font-size: 26rpx; }
</style>
