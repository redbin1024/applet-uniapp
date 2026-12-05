<template>
  <view class="sign">
    <view class="title">请在虚线部分签字</view>

    <canvas
      canvas-id="signatureCanvas"
      class="sign-canvas"
      :disable-scroll="true"
      :style="{ height: canvasHeight + 'px' }"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
    ></canvas>

    <view class="buttons">
      <button class="btn-clear" @tap="clearSignature">清除</button>
      <button class="btn-submit" @tap="saveSignature">提交签字</button>
    </view>
  </view>
</template>

<script setup>
import { ref, getCurrentInstance } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchNurseRecordDetail, postNurseRecordByEndpoint } from '../../api.js'

const UPDATE_ENDPOINT_MAP = {
  babyFeedingGetDetail: 'babyFeedingUpdate',
  babyCareDetail: 'babyCareUpdate',
  babyMedicationGetDetail: 'babyMedicationUpdate',
  babyDiaperDetail: 'babyDiaperUpdate',
  babyRoutineDetail: 'babyRoutineUpdate',
  babyBathDetail: 'babyBathUpdate',
  bamaCareDetail: 'bamaCareUpdate',
  bamaRoundsDetail: 'bamaRoundsUpdate',
}

const instance = getCurrentInstance()
const canvasWidth = ref(340)
const canvasHeight = ref(340)
const detailEndpointKey = ref('')
const recordForm = ref({})

let ctx = null
let isDrawing = false
let points = []

/**
 * 在画布上回显网络或本地已有的签名图片。
 *
 * @param {string} imagePath 签名图片 URL 或本地路径
 * @returns {void}
 */
function drawImageToCanvas(imagePath) {
  if (!ctx || !imagePath) return
  if (imagePath.startsWith('http')) {
    uni.downloadFile({
      url: imagePath,
      success: (res) => {
        ctx.drawImage(res.tempFilePath, 0, 0, canvasWidth.value, canvasHeight.value)
        ctx.draw(false)
      },
      fail: () => {
        uni.showToast({ title: '签名下载失败', icon: 'none' })
      },
    })
    return
  }

  uni.getFileInfo({
    filePath: imagePath,
    success: () => {
      ctx.drawImage(imagePath, 0, 0, canvasWidth.value, canvasHeight.value)
      ctx.draw(false)
    },
    fail: () => {
      uni.showToast({ title: '签名文件已失效', icon: 'none' })
    },
  })
}

/**
 * 加载护理记录详情并回显已有签名。
 *
 * @param {string} id 记录 ID
 * @returns {Promise<void>}
 */
async function loadRecordDetail(id) {
  if (!detailEndpointKey.value || !UPDATE_ENDPOINT_MAP[detailEndpointKey.value]) return
  try {
    const data = await fetchNurseRecordDetail(detailEndpointKey.value, { id })
    recordForm.value = data
    if (data.signature) {
      drawImageToCanvas(data.signature)
    }
  } catch (err) {
    uni.showToast({ title: err?.message || '获取记录详情失败', icon: 'none' })
  }
}

/**
 * 在画布上连续绘制笔迹。
 *
 * @returns {void}
 */
function drawLine() {
  if (!ctx) return
  ctx.beginPath()
  for (let i = 1; i < points.length; i++) {
    ctx.moveTo(points[i - 1].x, points[i - 1].y)
    ctx.lineTo(points[i].x, points[i].y)
  }
  ctx.setStrokeStyle('#000')
  ctx.setLineWidth(2)
  ctx.stroke()
  ctx.draw(true)
}

/**
 * 触摸开始记录起点。
 *
 * @param {TouchEvent} e 触摸事件
 * @returns {void}
 */
function handleTouchStart(e) {
  if (!e.touches || !e.touches[0]) return
  isDrawing = true
  points = [{ x: e.touches[0].x, y: e.touches[0].y }]
}

/**
 * 触摸移动实时连线。
 *
 * @param {TouchEvent} e 触摸事件
 * @returns {void}
 */
function handleTouchMove(e) {
  if (!isDrawing || !e.touches || !e.touches[0]) return
  points.push({ x: e.touches[0].x, y: e.touches[0].y })
  drawLine()
}

/**
 * 触摸结束清空点集。
 *
 * @returns {void}
 */
function handleTouchEnd() {
  isDrawing = false
  points = []
}

/**
 * 清空当前画布签名。
 *
 * @returns {void}
 */
function clearSignature() {
  if (!ctx) return
  ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
  ctx.draw()
}

/**
 * 导出画布签名图片并更新对应护理记录。
 *
 * @returns {void}
 */
function saveSignature() {
  const updateKey = UPDATE_ENDPOINT_MAP[detailEndpointKey.value]
  if (!updateKey) {
    uni.showToast({ title: '缺少更新接口标识', icon: 'none' })
    return
  }
  uni.canvasToTempFilePath(
    {
      canvasId: 'signatureCanvas',
      success: async (res) => {
        recordForm.value = { ...recordForm.value, signature: res.tempFilePath }
        uni.showToast({ title: '签名保存成功', icon: 'none' })
        try {
          await postNurseRecordByEndpoint(updateKey, recordForm.value)
          uni.showToast({ title: '提交成功', icon: 'none', duration: 2000 })
          setTimeout(() => {
            uni.navigateBack({ delta: 1 })
          }, 2000)
        } catch (err) {
          uni.showToast({ title: err?.message || '提交失败', icon: 'none' })
        }
      },
      fail: () => {
        uni.showToast({ title: '保存签名失败', icon: 'none' })
      },
    },
    instance?.proxy,
  )
}

onLoad((options = {}) => {
  detailEndpointKey.value = options.Interface || ''
  try {
    const info = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    canvasWidth.value = info.windowWidth * 0.9
    canvasHeight.value = info.windowHeight * 0.5
  } catch (e) {
    canvasWidth.value = 340
    canvasHeight.value = 340
  }
  ctx = uni.createCanvasContext('signatureCanvas', instance?.proxy)
  if (options.id) {
    loadRecordDetail(options.id)
  }
})
</script>

<style lang="scss" scoped>
.sign {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
  padding: 32rpx 28rpx 180rpx;
  box-sizing: border-box;
}

.title {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 24rpx;
}

.title::before {
  content: '';
  display: block;
  width: 6rpx;
  height: 32rpx;
  background: linear-gradient(180deg, #3f6fff, #6690ff);
  border-radius: 3rpx;
  flex-shrink: 0;
}

.sign-canvas {
  display: block;
  width: 100%;
  border: 2rpx dashed #97b1ff;
  border-radius: 24rpx;
  background: #ffffff;
  box-shadow: 0 4rpx 20rpx rgba(63, 111, 255, 0.06);
  margin-top: 8rpx;
}

.buttons {
  display: flex;
  align-items: center;
  gap: 20rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 20rpx 32rpx calc(30rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(12px);
  box-shadow: 0 -4rpx 20rpx rgba(63, 111, 255, 0.08);
  z-index: 999;
}

.btn-clear {
  flex: 0 0 180rpx;
  height: 88rpx;
  line-height: 88rpx;
  background: #ffffff;
  color: #475569;
  border: 1rpx solid #e2e8f0;
  border-radius: 44rpx;
  font-size: 28rpx;
  font-weight: 500;
  margin: 0;
}

.btn-submit {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  background: linear-gradient(135deg, #3f6fff, #6690ff);
  color: #ffffff;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
  box-shadow: 0 8rpx 24rpx rgba(63, 111, 255, 0.3);
  border: none;
  margin: 0;
}
</style>
