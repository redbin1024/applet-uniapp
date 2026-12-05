<template>
  <view class="main">
    <view class="content_wrapper">
      <!-- 搜索栏 -->
      <view class="search-wrap">
        <view class="search-box">
          <text class="search-icon">🔍</text>
          <input
            v-model="searchValue"
            class="search-input"
            placeholder="请输入客户姓名或手机号"
            confirm-type="search"
            @confirm="loadRecordList"
            @blur="loadRecordList"
          />
          <text v-if="searchValue" class="clear-btn" @tap="clearSearch">×</text>
        </view>
      </view>

      <!-- 日期筛选卡片 -->
      <view class="date-filter-section">
        <view class="filter-tabs">
          <view
            v-for="tab in filterTabs"
            :key="tab.value"
            class="filter-tab"
            :class="{ 'active-tab': filterType === tab.value }"
            @tap="selectFilterType(tab.value)"
          >
            {{ tab.label }}
          </view>
        </view>

        <view class="date-pickers">
          <picker
            class="date-picker"
            mode="date"
            :value="startDateOnly"
            @change="handleStartDateChange"
          >
            <view class="picker-row">
              <text class="picker-label">开始时间</text>
              <view class="picker-content">
                <text class="picker-text" :class="{ 'placeholder-text': !startDate }">
                  {{ startDate || '请选择' }}
                </text>
                <text v-if="startDate" class="clear-date" @tap.stop="clearStartDate">×</text>
                <text v-else class="arrow-down">⌄</text>
              </view>
            </view>
          </picker>

          <picker
            class="date-picker"
            mode="date"
            :value="endDateOnly"
            @change="handleEndDateChange"
          >
            <view class="picker-row">
              <text class="picker-label">结束时间</text>
              <view class="picker-content">
                <text class="picker-text" :class="{ 'placeholder-text': !endDate }">
                  {{ endDate || '请选择' }}
                </text>
                <text v-if="endDate" class="clear-date" @tap.stop="clearEndDate">×</text>
                <text v-else class="arrow-down">⌄</text>
              </view>
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 服务记录卡片列表 -->
    <view v-for="item in recordList" :key="item.id" class="record-card">
      <view class="card-header">
        <text class="service-name">{{ item.projectName || '--' }}</text>
      </view>
      <view class="card-info">
        <view class="info-item">
          <text class="label">客户姓名</text>
          <text class="value">{{ item.customerName || '--' }}</text>
        </view>
        <view class="info-item">
          <text class="label">手工费</text>
          <text class="value amount-text">¥ {{ item.laborCost || '--' }}</text>
        </view>
        <view class="info-item">
          <text class="label">产康师</text>
          <text class="value">{{ item.therapistName || '--' }}</text>
        </view>
        <view class="info-item">
          <text class="label">完成时间</text>
          <text class="value">{{ item.endTime || '--' }}</text>
        </view>
      </view>
      <view class="fgx"></view>
      <view class="card-action">
        <view
          v-if="item.signature"
          class="sign-tag signed"
          @tap.stop="openSignaturePreview(item.signature)"
        >
          查看签名
        </view>
        <view v-else class="sign-tag unsigned" @tap.stop="openSignPad(item.id)">去签名</view>
      </view>
    </view>

    <view v-if="recordList.length === 0" class="empty-state">
      <text>暂无服务记录</text>
    </view>

    <view class="black"></view>

    <!-- 底部合计手工费 -->
    <view class="footer-bar">
      <view class="total-badge">合计手工费：{{ totalLaborCost || '0' }}</view>
    </view>

    <!-- 查看签名弹窗 -->
    <view v-if="showSignature" class="modal-mask center-mask" @tap="closeSignaturePreview">
      <view class="signature-wrapper" @tap.stop>
        <image class="signature-img" :src="currentSignature" mode="aspectFit" />
        <view class="close-icon" @tap="closeSignaturePreview">×</view>
      </view>
    </view>

    <!-- 手写签名画板弹窗 -->
    <view v-if="showSignPad" class="modal-mask bottom-mask" @tap="closeSignPad">
      <view class="sign-pad-container" @tap.stop>
        <view class="sign-pad-header">
          <text class="sign-pad-title">客户手写签名</text>
          <text class="sign-pad-hint">请在下方区域手写签名</text>
        </view>
        <view class="sign-canvas-wrap">
          <canvas
            class="sign-canvas"
            canvas-id="signatureCanvas"
            :disable-scroll="true"
            @touchstart="handleSignStart"
            @touchmove.stop.prevent="handleSignMove"
            @touchend="handleSignEnd"
          ></canvas>
          <view v-if="!hasSigned" class="sign-guide-text">请在此处签名</view>
        </view>
        <view class="sign-pad-actions">
          <view class="sign-action-btn clear-btn" @tap="clearSignaturePad">重新签名</view>
          <view class="sign-action-btn confirm-btn" @tap="submitSignature">确认提交</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchCkMyServiceList, saveCkSignature } from '../../api.js'

const filterTabs = [
  { label: '全部', value: 'all' },
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
]

const searchValue = ref('')
const startDate = ref('')
const endDate = ref('')
const filterType = ref('')
const recordList = ref([])
const totalLaborCost = ref('0.00')

const showSignature = ref(false)
const currentSignature = ref('')

const showSignPad = ref(false)
const currentSignId = ref('')
const hasSigned = ref(false)

const instance = getCurrentInstance()
let signCtx = null
let lastX = 0
let lastY = 0

const startDateOnly = computed(() => (startDate.value ? startDate.value.split(' ')[0] : ''))
const endDateOnly = computed(() => (endDate.value ? endDate.value.split(' ')[0] : ''))

/**
 * 格式化日期为完整起止时间字符串。
 *
 * @param {Date} date 日期对象
 * @param {boolean} isEnd true 表示 23:59:59，false 表示 00:00:00
 * @returns {string} 完整日期时间字符串
 */
function formatDateTime(date, isEnd) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d} ${isEnd ? '23:59:59' : '00:00:00'}`
}

/**
 * 加载产康师个人服务记录与合计手工费。
 */
async function loadRecordList() {
  const params = {}
  if (startDate.value && endDate.value) {
    params.startTime = startDate.value
    params.endTime = endDate.value
  }
  if (searchValue.value) {
    params.keyword = searchValue.value
  }

  try {
    const res = await fetchCkMyServiceList(params)
    recordList.value = res.list || []
    totalLaborCost.value = res.totalLaborCost || '0.00'
  } catch (err) {
    uni.showToast({ title: err.message || '获取记录失败', icon: 'none' })
  }
}

/**
 * 清空搜索关键字并刷新列表。
 */
function clearSearch() {
  searchValue.value = ''
  loadRecordList()
}

/**
 * 切换快捷时间筛选标签（全部 / 今日 / 本周 / 本月）。
 *
 * @param {'all' | 'today' | 'week' | 'month'} type 快捷时间类型
 */
function selectFilterType(type) {
  filterType.value = type
  const now = new Date()
  if (type === 'today') {
    startDate.value = formatDateTime(now, false)
    endDate.value = formatDateTime(now, true)
  } else if (type === 'week') {
    const day = now.getDay() || 7
    const monday = new Date(now)
    monday.setDate(now.getDate() - day + 1)
    const sunday = new Date(now)
    sunday.setDate(now.getDate() + (7 - day))
    startDate.value = formatDateTime(monday, false)
    endDate.value = formatDateTime(sunday, true)
  } else if (type === 'month') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    startDate.value = formatDateTime(firstDay, false)
    endDate.value = formatDateTime(lastDay, true)
  } else {
    startDate.value = ''
    endDate.value = ''
  }
  loadRecordList()
}

/**
 * 选择自定义开始日期。
 *
 * @param {any} e picker change 事件
 */
function handleStartDateChange(e) {
  startDate.value = e.detail.value
  filterType.value = ''
  loadRecordList()
}

/**
 * 选择自定义结束日期。
 *
 * @param {any} e picker change 事件
 */
function handleEndDateChange(e) {
  endDate.value = e.detail.value
  filterType.value = ''
  loadRecordList()
}

/**
 * 清除开始日期筛选。
 */
function clearStartDate() {
  startDate.value = ''
  filterType.value = ''
  loadRecordList()
}

/**
 * 清除结束日期筛选。
 */
function clearEndDate() {
  endDate.value = ''
  filterType.value = ''
  loadRecordList()
}

/**
 * 预览已签署的客户签名图片。
 *
 * @param {string} url 签名图片地址或 base64
 */
function openSignaturePreview(url) {
  if (!url) return
  currentSignature.value = url
  showSignature.value = true
}

/**
 * 关闭签名预览弹窗。
 */
function closeSignaturePreview() {
  showSignature.value = false
}

/**
 * 初始化手写签名画布背景。
 */
function initCanvas() {
  const ctx = uni.createCanvasContext('signatureCanvas', instance?.proxy)
  ctx.setFillStyle('#f7f9ff')
  ctx.fillRect(0, 0, 9999, 9999)
  ctx.draw()
  signCtx = ctx
}

/**
 * 打开客户手写签名弹窗并初始化画布。
 *
 * @param {string | number} id 服务记录 ID
 */
function openSignPad(id) {
  currentSignId.value = id
  hasSigned.value = false
  showSignPad.value = true
  setTimeout(() => {
    initCanvas()
  }, 200)
}

/**
 * 关闭手写签名画板弹窗。
 */
function closeSignPad() {
  showSignPad.value = false
  hasSigned.value = false
}

/**
 * 画布触摸开始，设置笔迹样式并记录起点。
 *
 * @param {any} e 触摸事件
 */
function handleSignStart(e) {
  const touch = e.touches?.[0]
  if (!touch) return
  if (!signCtx) {
    signCtx = uni.createCanvasContext('signatureCanvas', instance?.proxy)
  }
  signCtx.setStrokeStyle('#1a1a2e')
  signCtx.setLineWidth(4)
  signCtx.setLineCap('round')
  signCtx.setLineJoin('round')
  signCtx.beginPath()
  signCtx.moveTo(touch.x, touch.y)
  lastX = touch.x
  lastY = touch.y
}

/**
 * 画布触摸移动，实时绘制连线笔迹。
 *
 * @param {any} e 触摸事件
 */
function handleSignMove(e) {
  const touch = e.touches?.[0]
  if (!touch || !signCtx) return
  signCtx.moveTo(lastX, lastY)
  signCtx.lineTo(touch.x, touch.y)
  signCtx.stroke()
  signCtx.draw(true)
  lastX = touch.x
  lastY = touch.y
  if (!hasSigned.value) {
    hasSigned.value = true
  }
}

/**
 * 画布触摸结束。
 */
function handleSignEnd() {}

/**
 * 清除当前签名画板内容。
 */
function clearSignaturePad() {
  initCanvas()
  hasSigned.value = false
}

/**
 * 导出画布签名图片为 base64 并提交保存。
 */
function submitSignature() {
  if (!hasSigned.value) {
    uni.showToast({ title: '请先完成签名', icon: 'none' })
    return
  }
  uni.showLoading({ title: '提交中...' })
  uni.canvasToTempFilePath(
    {
      canvasId: 'signatureCanvas',
      fileType: 'png',
      quality: 0.9,
      success: (res) => {
        const fs = uni.getFileSystemManager()
        fs.readFile({
          filePath: res.tempFilePath,
          encoding: 'base64',
          success: async (fileRes) => {
            try {
              const base64 = `data:image/png;base64,${fileRes.data}`
              await saveCkSignature({ id: currentSignId.value, signature: base64 })
              uni.hideLoading()
              uni.showToast({ title: '签名成功', icon: 'success' })
              showSignPad.value = false
              hasSigned.value = false
              loadRecordList()
            } catch (err) {
              uni.hideLoading()
              uni.showToast({ title: err.message || '保存失败', icon: 'none' })
            }
          },
          fail: () => {
            uni.hideLoading()
            uni.showToast({ title: '读取签名失败', icon: 'none' })
          },
        })
      },
      fail: () => {
        uni.hideLoading()
        uni.showToast({ title: '获取签名失败', icon: 'none' })
      },
    },
    instance?.proxy,
  )
}

onLoad(() => {
  loadRecordList()
})
</script>

<style scoped lang="scss">
page {
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
  min-height: 100vh;
}
.main {
  min-height: 100vh;
  padding-bottom: 160rpx;
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
}
.content_wrapper {
  padding: 24rpx 24rpx 0;
}
.search-wrap {
  background: #fff;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  padding: 12rpx 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}
.search-box {
  display: flex;
  align-items: center;
  background: #f7f8fa;
  border-radius: 999rpx;
  padding: 10rpx 20rpx;
}
.search-icon {
  font-size: 26rpx;
  margin-right: 12rpx;
}
.search-input {
  flex: 1;
  height: 44rpx;
  line-height: 44rpx;
  font-size: 28rpx;
  color: #333;
}
.clear-btn {
  font-size: 34rpx;
  color: #999;
  padding: 0 8rpx;
}
.date-filter-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}
.filter-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.filter-tab {
  padding: 10rpx 28rpx;
  background: #f5f6f8;
  border: 1rpx solid transparent;
  border-radius: 30rpx;
  color: #666;
  font-size: 26rpx;
}
.active-tab {
  background: #eef2ff;
  border-color: #3f6fff;
  color: #3f6fff;
  font-weight: 600;
}
.date-pickers {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.date-picker {
  width: 100%;
}
.picker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f7f8fa;
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
}
.picker-label {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
  flex-shrink: 0;
}
.picker-content {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
}
.picker-text {
  font-size: 26rpx;
  color: #333;
}
.placeholder-text {
  color: #b0b0b0;
}
.clear-date {
  font-size: 32rpx;
  color: #999;
  padding: 0 6rpx;
}
.arrow-down {
  font-size: 24rpx;
  color: #c0c4cc;
}
.record-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  margin: 0 24rpx 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}
.card-header {
  margin-bottom: 20rpx;
}
.service-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #1a1a2e;
}
.card-info {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}
.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 26rpx;
}
.label {
  color: #94a3b8;
}
.value {
  color: #334155;
  font-weight: 500;
}
.amount-text {
  color: #ef4444;
  font-weight: 700;
}
.fgx {
  width: 100%;
  height: 1rpx;
  background: #f1f5f9;
  margin: 20rpx 0 16rpx;
}
.card-action {
  display: flex;
  justify-content: flex-end;
}
.sign-tag {
  min-width: 120rpx;
  height: 60rpx;
  line-height: 60rpx;
  text-align: center;
  border-radius: 30rpx;
  font-size: 26rpx;
  padding: 0 28rpx;
}
.sign-tag.signed {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  box-shadow: 0 4rpx 12rpx rgba(63, 111, 255, 0.25);
}
.sign-tag.unsigned {
  background: linear-gradient(135deg, #ff8c42 0%, #f97316 100%);
  color: #fff;
  box-shadow: 0 4rpx 12rpx rgba(249, 115, 22, 0.25);
}
.empty-state {
  display: flex;
  justify-content: center;
  padding-top: 120rpx;
  font-size: 30rpx;
  color: #94a3b8;
}
.black {
  height: 120rpx;
}
.footer-bar {
  position: fixed;
  bottom: calc(32rpx + env(safe-area-inset-bottom));
  right: 32rpx;
  z-index: 20;
}
.total-badge {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  padding: 20rpx 40rpx;
  border-radius: 60rpx;
  font-size: 28rpx;
  box-shadow: 0 8rpx 20rpx rgba(63, 111, 255, 0.3);
}
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 200;
  display: flex;
}
.center-mask {
  align-items: center;
  justify-content: center;
}
.bottom-mask {
  align-items: flex-end;
}
.signature-wrapper {
  width: 600rpx;
  height: 400rpx;
  background: #fff;
  border-radius: 16rpx;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}
.signature-img {
  width: 100%;
  height: 100%;
}
.close-icon {
  position: absolute;
  bottom: -96rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 64rpx;
  height: 64rpx;
  line-height: 60rpx;
  text-align: center;
  color: #fff;
  font-size: 40rpx;
  border: 2rpx solid #fff;
  border-radius: 50%;
}
.sign-pad-container {
  width: 100%;
  padding: 40rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  box-sizing: border-box;
}
.sign-pad-header {
  text-align: center;
  margin-bottom: 32rpx;
}
.sign-pad-title {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 8rpx;
}
.sign-pad-hint {
  font-size: 26rpx;
  color: #94a3b8;
}
.sign-canvas-wrap {
  position: relative;
  width: 100%;
  height: 400rpx;
  background: #f7f9ff;
  border-radius: 16rpx;
  border: 2rpx dashed #c7d4ff;
  overflow: hidden;
  margin-bottom: 32rpx;
}
.sign-canvas {
  width: 100%;
  height: 400rpx;
  display: block;
}
.sign-guide-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 30rpx;
  color: #d0d7f0;
  pointer-events: none;
}
.sign-pad-actions {
  display: flex;
  gap: 24rpx;
}
.sign-action-btn {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 500;
}
.clear-btn {
  background: #f1f5f9;
  color: #64748b;
}
.confirm-btn {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  box-shadow: 0 8rpx 24rpx rgba(63, 111, 255, 0.25);
}
</style>
