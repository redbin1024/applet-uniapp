<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { batchUpdateLeadTag, updateLeadTag } from '../../../api/tailAfter.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('选择标签')

const commonTags = [{ name: '高意向' }, { name: '中意向' }, { name: '低意向' }]
const invalidTags = [{ name: '非本人' }, { name: '无意愿' }, { name: '联系不上' }]

const submitting = ref(false)
const tagBatch = ref('1')
const customerId = ref('')
const customerIds = ref([])
const selectedTag = ref('')

/**
 * 安全解析批量客户 ID 参数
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
 * 选择目标客户标签
 * @param {string} tagName 标签名称
 */
function handleSelectTag(tagName) {
  selectedTag.value = tagName
}

/** 提交单个或批量标签修改请求 */
async function handleConfirm() {
  if (submitting.value) return
  if (!selectedTag.value) {
    showFeedback('请选择标签')
    return
  }
  submitting.value = true
  try {
    if (tagBatch.value === '1') {
      await updateLeadTag({ customerId: customerId.value, tag: selectedTag.value })
    } else {
      await batchUpdateLeadTag({ customerIds: customerIds.value, tag: selectedTag.value })
    }
    showFeedback('更改标签成功', 'success')
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 1200)
  } catch (error) {
    submitting.value = false
    showFeedback(error?.message || '更改标签失败')
  }
}

onLoad((options = {}) => {
  tagBatch.value = String(options.tagBatch || '1')
  if (tagBatch.value === '1') {
    customerId.value = String(options.customerId || '')
  } else {
    customerIds.value = parseCustomerIds(options.customerIds)
  }
})
</script>

<template>
  <view class="main">
    <view class="tag-title">常用标签（{{ commonTags.length }}）</view>
    <view class="tag-grid">
      <view
        v-for="(item, index) in commonTags"
        :key="item.name"
        :class="selectedTag === item.name ? 'tag-active' : 'tag-list'"
        @tap="handleSelectTag(item.name)"
      >
        <view :class="index === 0 ? 'circle' : index === 1 ? 'circle1' : 'circle2'" />
        <view class="tag-name">{{ item.name }}</view>
      </view>
    </view>

    <view class="tag-title">无效（{{ invalidTags.length }}）</view>
    <view class="tag-grid">
      <view
        v-for="(item, index) in invalidTags"
        :key="item.name"
        :class="selectedTag === item.name ? 'tag-active' : 'tag-list'"
        @tap="handleSelectTag(item.name)"
      >
        <view :class="index === 0 ? 'circle' : index === 1 ? 'circle1' : 'circle2'" />
        <view class="tag-name">{{ item.name }}</view>
      </view>
    </view>

    <view class="btn">
      <view class="btn-config" @tap="handleConfirm">{{ submitting ? '提交中...' : '确定' }}</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #ffffff;
  padding: 12rpx 24rpx 180rpx;
  box-sizing: border-box;
}

.tag-title {
  font-size: 34rpx;
  color: #333333;
  font-weight: bold;
  margin-top: 30rpx;
}

.tag-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 20rpx;
}

.tag-list,
.tag-active {
  width: 48%;
  height: 72rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  box-sizing: border-box;
  border-radius: 10rpx;
  color: #333333;
}

.tag-list {
  border: 2rpx solid #ebebeb;
  background: #ffffff;
}

.tag-active {
  border: 2rpx solid #3f6fff;
  background: #e8eeff;
}

.circle,
.circle1,
.circle2 {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
}

.circle {
  background-color: #3f85ff;
}

.circle1 {
  background-color: #0bbd71;
}

.circle2 {
  background-color: #f84343;
}

.tag-name {
  margin-left: 14rpx;
  font-size: 28rpx;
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
