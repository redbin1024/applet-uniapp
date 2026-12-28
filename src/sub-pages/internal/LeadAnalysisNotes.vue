<template>
  <view class="analysis">
    <view class="toggle" role="button" :aria-expanded="expanded" @tap.stop="expanded = !expanded">
      <text>{{ expanded ? '收起分析备注' : '展开分析备注' }}</text>
      <view class="chevron" :class="{ expanded }"></view>
    </view>
    <view v-if="expanded" class="body">
      <view v-if="basic" class="note">
        <view class="label">基本情况备注</view>
        <text>{{ basic }}</text>
      </view>
      <view v-if="other" class="note">
        <view class="label">其他备注</view>
        <text>{{ other }}</text>
      </view>
      <view v-if="!basic && !other" class="empty">暂无分析备注</view>
    </view>
  </view>
</template>
<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ basicNotes: String, notes: String })
const expanded = ref(false)
const basic = computed(() => props.basicNotes?.trim())
const other = computed(() => props.notes?.trim())
</script>
<style scoped>
.analysis {
  border-top: 1rpx solid #e7edf7;
  background: #f7faff;
}
.toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  height: 82rpx;
  color: #2458bf;
  font-size: 26rpx;
  font-weight: 600;
}
.chevron {
  width: 13rpx;
  height: 13rpx;
  border: solid currentColor;
  border-width: 0 3rpx 3rpx 0;
  margin-bottom: 6rpx;
  transform: rotate(45deg);
}
.chevron.expanded {
  margin: 6rpx 0 0;
  transform: rotate(225deg);
}
.body {
  padding: 0 26rpx 24rpx;
  font-size: 26rpx;
  line-height: 1.65;
  color: #1f2e45;
}
.label {
  font-size: 24rpx;
  font-weight: 600;
  color: #516380;
  margin-bottom: 6rpx;
}
.note + .note {
  margin-top: 18rpx;
}
.note text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.empty {
  text-align: center;
  color: #64748b;
}
</style>
