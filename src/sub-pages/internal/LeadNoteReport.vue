<template>
  <page-container
    :show="!!analysis"
    position="bottom"
    :round="true"
    :duration="200"
    :close-on-slide-down="false"
    @beforeleave="emit('close')"
  >
    <view v-if="analysis" class="report">
      <view class="header">
        <text>备注 AI 分析</text>
        <text class="close" role="button" @tap="emit('close')">关闭</text>
      </view>
      <scroll-view scroll-y class="content">
        <view class="source">
          <view class="label">客资备注</view>
          <text selectable>{{ analysis.notes }}</text>
        </view>
        <view v-if="analysis.loading" class="loading">
          <view class="spinner"></view>正在分析备注，请稍候…
        </view>
        <view v-else-if="analysis.error" class="error">{{ analysis.error }}</view>
        <template v-else-if="analysis.result">
          <view v-for="field in fields" :key="field.key">
            <view v-if="analysis.result[field.key]" class="section">
              <view class="label">{{ field.label }}</view>
              <text selectable>{{ analysis.result[field.key] }}</text>
            </view>
          </view>
          <view class="notice">内容由 AI 生成，仅供参考</view>
        </template>
      </scroll-view>
      <view v-if="!analysis.loading" class="retry" role="button" @tap="emit('retry')">
        {{ analysis.error ? '重试' : '重新分析' }}
      </view>
    </view>
  </page-container>
</template>

<script setup>
defineProps({ analysis: Object })
const emit = defineEmits(['close', 'retry'])
const fields = [
  { key: 'progress', label: '客户现状' },
  { key: 'nextStep', label: '下一步建议' },
  { key: 'caution', label: '注意事项' },
  { key: 'reply', label: '推荐话术' },
]
</script>

<style scoped>
.report {
  padding: 0 32rpx calc(28rpx + env(safe-area-inset-bottom));
  color: #24314a;
  background: #fff;
  font-size: 28rpx;
  line-height: 1.65;
}
.header, .loading {
  display: flex;
  align-items: center;
}
.header {
  justify-content: space-between;
  font-size: 32rpx;
  font-weight: 600;
}
.close {
  font-size: 26rpx;
  padding: 24rpx 0 24rpx 24rpx;
  color: #2563eb;
}
.content {
  max-height: 60vh;
  overflow-wrap: anywhere;
}
.source {
  border-radius: 20rpx;
  background: #f2f6ff;
  padding: 20rpx 24rpx;
}
.content text {
  white-space: pre-wrap;
}
.section {
  margin-top: 24rpx;
}
.label {
  margin-bottom: 6rpx;
  color: #2458bf;
  font-weight: 600;
}
.loading, .error, .notice {
  margin-top: 24rpx;
  text-align: center;
}
.loading {
  justify-content: center;
  color: #2458bf;
  padding: 32rpx 0;
}
.spinner {
  width: 30rpx;
  height: 30rpx;
  margin-right: 16rpx;
  border-radius: 50%;
  border: 4rpx solid #dbeafe;
  border-top-color: #2563eb;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.error {
  color: #a84608;
}
.notice {
  color: #64748b;
  font-size: 22rpx;
}
.retry {
  margin-top: 24rpx;
  text-align: center;
  padding: 16rpx;
  background: #eff5ff;
  color: #2458bf;
  border-radius: 18rpx;
}
</style>
