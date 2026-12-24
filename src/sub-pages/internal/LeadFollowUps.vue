<template>
  <view class="history">
    <view
      class="history-toggle"
      :class="{ expanded }"
      role="button"
      :aria-expanded="expanded"
      hover-class="pressed"
      @tap.stop="toggle"
    >
      <text>{{ expanded ? '收起跟进记录' : '展开跟进记录' }}</text>
      <text v-if="!!page" class="count">({{ page.total }})</text>
      <view class="chevron"></view>
    </view>
    <view v-if="expanded" class="history-body">
      <slot />
      <template v-if="!!page">
        <view v-for="(record, index) in page.rows" :key="record.id || index" class="record">
          <view class="record-head">
            <text class="record-index">{{ index + 1 }}</text>
            <text>{{ historyTime(record.displayDate) || '历史跟进' }}</text>
            <text class="author">{{ record.author }}</text>
          </view>
          <view v-if="record.displayNotes || !record.issueSummary" class="notes">
            {{ record.displayNotes || '未填写跟进内容' }}
          </view>
          <view v-if="record.issueSummary" class="summary">
            <text class="summary-label">核心问题</text>{{ record.issueSummary }}
          </view>
        </view>
      </template>
      <view v-if="loading" class="status">正在加载跟进记录…</view>
      <view v-else-if="error" class="status retry" @tap.stop="retry">
        {{ error }} · 点击重试
      </view>
      <view v-else-if="!page?.rows.length" class="status">暂无跟进记录</view>
      <view v-else-if="remaining > 0" class="status more" @tap.stop="loadMore">
        加载更多跟进（剩余 {{ remaining }} 条）
      </view>
      <view v-if="page?.rows.length > 1" class="close" @tap.stop="toggle">收起跟进记录 <view class="chevron" /></view>
    </view>
  </view>
</template>
<script setup>
import { computed } from 'vue'
import { useLeadHistory } from './useLeadHistory.js'

const props = defineProps({
  customerId: { type: [String, Number], required: true },
  lastFollow: String,
  revision: Number,
})
const { expanded, page, loading, error, toggle, loadMore, retry } = useLeadHistory(props)
const remaining = computed(() => page.value ? page.value.total - page.value.rows.length : 0)
function historyTime(value) {
  return value?.replace(/[ T]00:00:00(?:\.0+)?$/, '')
}
</script>

<style scoped>
.history {
  border-top: 1rpx solid #e7edf7;
  background: #f7faff;
}
.history-toggle, .close {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  height: 82rpx;
  color: #2458bf;
  font-size: 26rpx;
  font-weight: 600;
}
.pressed, .expanded {
  background: #eef4ff;
}
.count {
  font-size: 24rpx;
}
.chevron {
  width: 13rpx;
  height: 13rpx;
  border: solid currentColor;
  border-width: 0 3rpx 3rpx 0;
  margin: -6rpx 0 0 3rpx;
  transform: rotate(45deg);
}
.expanded .chevron, .close .chevron {
  margin-top: 7rpx;
  transform: rotate(225deg);
}
.history-body {
  padding: 20rpx 24rpx;
}
.record {
  padding: 22rpx;
  margin-top: 16rpx;
  background: #fff;
  border: 1rpx solid #e2eaf6;
  border-radius: 20rpx;
  overflow-wrap: anywhere;
}
.record-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #344563;
}
.record-index {
  min-width: 36rpx;
  line-height: 36rpx;
  text-align: center;
  border-radius: 18rpx;
  font-size: 21rpx;
  color: #2458bf;
  background: #eaf1ff;
}
.author {
  margin-left: auto;
  font-weight: 500;
  color: #64748b;
}
.notes, .summary {
  margin-top: 14rpx;
  color: #1f2e45;
  font-size: 26rpx;
  line-height: 1.65;
  white-space: pre-wrap;
}
.summary {
  background: #f3f7ff;
  border-radius: 12rpx;
  padding: 14rpx 18rpx;
  color: #425576;
  font-size: 24rpx;
}
.summary-label {
  color: #2458bf;
  font-weight: 600;
  margin-right: 16rpx;
}
.status {
  text-align: center;
  color: #64748b;
  padding: 30rpx 0 14rpx;
  font-size: 25rpx;
}
.more {
  color: #2458bf;
}
.retry {
  color: #b45309;
}
.close {
  height: 60rpx;
  margin-top: 14rpx;
  font-size: 24rpx;
}
</style>
