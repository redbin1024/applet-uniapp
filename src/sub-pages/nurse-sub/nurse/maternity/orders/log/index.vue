<template>
  <view class="page-shell">
    <view class="page-content form-content">
      <view v-if="orderSummary" class="section-card summary-card">
        <view class="summary-title">订单 {{ orderSummary.orderNo || orderId }}</view>
        <view class="summary-sub">客户：{{ orderSummary.customerName || '--' }}</view>
      </view>

      <view class="section-card">
        <view class="form-row">
          <text class="form-label">服务日期 <text class="req">*</text></text>
          <picker mode="date" :value="date" @change="onDateChange">
            <view class="picker-val">{{ date }} ›</view>
          </picker>
        </view>

        <view class="form-block">
          <text class="form-label">服务内容 <text class="req">*</text></text>
          <textarea
            v-model="content"
            class="form-textarea lg"
            placeholder="请记录今日服务内容，如宝宝日常护理、宝妈调理、今日膳食等..."
          />
        </view>

        <view class="form-block">
          <text class="form-label">服务照片（最多 9 张）</text>
          <view class="photo-grid">
            <view v-for="(url, idx) in photos" :key="url + idx" class="photo-item">
              <image :src="url" mode="aspectFill" class="photo-img" @tap="previewPhotoList(photos, idx)" />
              <view class="photo-del" @tap.stop="removePhoto(idx)">✕</view>
            </view>
            <view v-if="photos.length < 9" class="upload-btn" @tap="addPhoto">
              <text class="upload-plus">+</text>
              <text class="upload-text">上传</text>
            </view>
          </view>
        </view>

        <view class="form-block no-border">
          <text class="form-label">备注</text>
          <textarea
            v-model="remark"
            class="form-textarea sm"
            placeholder="选填，可记录特殊情况或注意事项..."
          />
        </view>
      </view>
    </view>

    <view class="page-bottom-bar">
      <button class="primary-action" @tap="handleSubmit">提交日志</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getRawByEndpoint, keepRawId, postByEndpoint } from '../../../../api.js'
import {
  chooseAndUploadPhotos,
  formatDate,
  previewPhotoList,
} from '../../../../utils/fieldLabels.js'
import { useShare } from '../../../../../../composables/useShare.js'

useShare()

const orderId = ref('')
const orderSummary = ref(null)
const date = ref(formatDate(new Date()))
const content = ref('')
const remark = ref('')
const photos = ref([])
const uploading = ref(false)

/**
 * 加载订单摘要信息（订单号与客户姓名）。
 *
 * @returns {Promise<void>}
 */
async function loadOrderSummary() {
  if (!orderId.value) return
  try {
    const res = await getRawByEndpoint('nannyOrderDetail', {
      orderId: keepRawId(orderId.value),
    })
    const detail = res.data || {}
    orderSummary.value = {
      orderNo: detail.orderNo || '',
      customerName: detail.customerName || '',
    }
  } catch (err) {
    console.error('获取订单摘要失败:', err)
  }
}

/**
 * 更新服务日期选择器值。
 *
 * @param {any} e 日期选择器事件
 * @returns {void}
 */
function onDateChange(e) {
  date.value = e?.detail?.value || date.value
}

/**
 * 选择并上传服务日志照片至 OSS。
 *
 * @returns {Promise<void>}
 */
async function addPhoto() {
  const remain = 9 - photos.value.length
  if (remain <= 0) return
  uploading.value = true
  try {
    const urls = await chooseAndUploadPhotos(remain)
    if (urls.length) {
      photos.value = photos.value.concat(urls)
    }
  } finally {
    uploading.value = false
  }
}

/**
 * 删除指定下标的日志照片。
 *
 * @param {number} idx 照片索引
 * @returns {void}
 */
function removePhoto(idx) {
  photos.value.splice(idx, 1)
}

/**
 * 拉取最新订单详情、追加日志并提交更新。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  const trimContent = content.value.trim()
  if (!trimContent) {
    uni.showToast({ title: '请输入服务内容', icon: 'none' })
    return
  }
  if (uploading.value) {
    uni.showToast({ title: '图片仍在上传中，请稍候', icon: 'none' })
    return
  }

  uni.showLoading({ title: '提交日志中' })
  try {
    const detailRes = await getRawByEndpoint('nannyOrderDetail', {
      orderId: keepRawId(orderId.value),
    })
    const detail = detailRes.data || {}
    const serviceLogs = Array.isArray(detail.serviceLogs) ? detail.serviceLogs.slice() : []
    serviceLogs.push({
      serviceDate: `${date.value}T12:00:00Z`,
      serviceContent: trimContent,
      photos: photos.value,
      notes: remark.value.trim(),
    })
    await postByEndpoint('nannyOrderUpdate', {
      ...detail,
      serviceLogs,
    })
    uni.showToast({ title: '日志提交成功', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 1200)
  } catch (err) {
    uni.showToast({ title: err?.message || '提交日志失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

onLoad((options = {}) => {
  orderId.value = keepRawId(options.id)
  date.value = formatDate(new Date())
  loadOrderSummary()
})
</script>

<style scoped lang="scss">
@import '../../theme.scss';

.form-content {
  padding-bottom: 180rpx;
}

.summary-card {
  padding: 24rpx 28rpx;
}

.summary-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #0f172a;
}

.summary-sub {
  font-size: 24rpx;
  color: #64748b;
  margin-top: 8rpx;
}

.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.form-block {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.form-block.no-border {
  border-bottom: none;
}

.form-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #334155;
}

.req {
  color: #ef4444;
}

.picker-val {
  font-size: 28rpx;
  color: #0f172a;
  font-weight: 500;
}

.form-textarea {
  width: 100%;
  background: #f8fafc;
  border: 1rpx solid #e2e8f0;
  border-radius: 16rpx;
  padding: 20rpx;
  font-size: 26rpx;
  color: #0f172a;
  box-sizing: border-box;
}

.form-textarea.lg {
  height: 220rpx;
}

.form-textarea.sm {
  height: 150rpx;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.photo-item {
  position: relative;
  height: 180rpx;
  border-radius: 14rpx;
  overflow: hidden;
  background: #f1f5f9;
}

.photo-img {
  width: 100%;
  height: 100%;
}

.photo-del {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #ffffff;
  font-size: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-btn {
  height: 180rpx;
  border-radius: 14rpx;
  border: 2rpx dashed #cbd5e1;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
}

.upload-plus {
  font-size: 44rpx;
  line-height: 1;
}

.upload-text {
  font-size: 22rpx;
  margin-top: 6rpx;
}
</style>
