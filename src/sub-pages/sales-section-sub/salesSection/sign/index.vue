<template>
  <view class="sign">
    <view class="title">请在虚线部分签字</view>
    <canvas
      canvas-id="signatureCanvas"
      class="sign-canvas"
      :disable-scroll="true"
      :style="{ width: '100%', height: height + 'px' }"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
    ></canvas>
    <view class="buttons">
      <button class="btn-clear" @tap="clearSignature">清除</button>
      <button class="btn-submit" @tap="saveSignature">提交</button>
    </view>
  </view>
</template>

<script setup>
import { ref, getCurrentInstance } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { clientConfig } from '../../../../api/environment.js'
import { postNurseRecordByEndpoint, getUploadOssUrl } from '../../api.js'
import { useSessionStore } from '../../../../stores/session.js'
import { useAppFlowStore } from '../../../../stores/app-flow.js'

const VALID_ENDPOINTS = new Set([
  'babyFeedingInsert',
  'babyCareInsert',
  'babyCareUpdate',
  'babyMedicationinsert',
  'babyDiaperinsert',
  'babyRoutineinsert',
  'babyBathinsert',
  'bamaCareinsert',
  'bamaCareInsert',
  'bamaCareUpdate',
  'bamaRoundsinsert',
])

const instance = getCurrentInstance()
const height = ref(550)
const canvasWidth = ref(350)
const canvasHeight = ref(350)
const signatureImage = ref('')
const endpointKey = ref('')
const formPayload = ref({})

let ctx = null
let isDrawing = false
let points = []

/**
 * 在画布上绘制当前触摸轨迹线段。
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
 * 将本地签名图片回显到画布。
 *
 * @param {string} imagePath 图片本地路径
 * @returns {void}
 */
function drawImageToCanvas(imagePath) {
  if (!ctx || !imagePath) return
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
 * 触摸开始记录起点坐标。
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
 * 触摸移动时连续绘制笔迹。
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
 * 触摸结束停止绘制。
 *
 * @returns {void}
 */
function handleTouchEnd() {
  isDrawing = false
  points = []
}

/**
 * 清空画布签名内容。
 *
 * @returns {void}
 */
function clearSignature() {
  if (!ctx) return
  ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
  ctx.draw()
  signatureImage.value = ''
}

/**
 * 调用对应护理记录新增/更新接口并提交含签名的表单数据。
 *
 * @returns {Promise<void>}
 */
async function submitRecordWithSignature() {
  if (!VALID_ENDPOINTS.has(endpointKey.value)) {
    uni.showToast({ title: '缺少提交接口标识', icon: 'none' })
    return
  }
  try {
    await postNurseRecordByEndpoint(endpointKey.value, formPayload.value)
    uni.showToast({ title: '提交成功', icon: 'none', duration: 2000 })
    setTimeout(() => {
      uni.navigateBack({ delta: 2 })
    }, 2000)
  } catch (err) {
    uni.showToast({ title: err?.message || '提交失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 上传签名图片至 OSS，成功后写入 payload 并提交记录。
 *
 * @param {string} tempFilePath 画布导出的临时文件路径
 * @returns {void}
 */
function uploadSignature(tempFilePath) {
  uni.uploadFile({
    filePath: tempFilePath,
    name: 'file',
    url: getUploadOssUrl(),
    header: {
      Authorization: `Bearer ${useSessionStore().token || ''}`,
      Clientid: clientConfig.clientId,
    },
    success: (res) => {
      try {
        const parsed = JSON.parse(res.data)
        if (parsed.code === 200 && parsed.data && parsed.data.url) {
          uni.hideLoading()
          formPayload.value = { ...formPayload.value, signature: parsed.data.url }
          submitRecordWithSignature()
        } else {
          uni.showToast({ icon: 'none', title: parsed.msg || '签名上传失败' })
        }
      } catch (e) {
        uni.showToast({ icon: 'none', title: '签名响应解析失败' })
      }
    },
    fail: () => {
      uni.showToast({ icon: 'none', title: '签名上传失败' })
    },
  })
}

/**
 * 导出画布签名图片并触发上传提交。
 *
 * @returns {void}
 */
function saveSignature() {
  uni.canvasToTempFilePath(
    {
      canvasId: 'signatureCanvas',
      success: (res) => {
        signatureImage.value = res.tempFilePath
        formPayload.value = { ...formPayload.value, signature: res.tempFilePath }
        uni.showToast({ title: '签名保存成功', icon: 'none' })
        uploadSignature(res.tempFilePath)
      },
      fail: () => {
        uni.showToast({ title: '保存签名失败', icon: 'none' })
      },
    },
    instance?.proxy,
  )
}

onLoad((options = {}) => {
  endpointKey.value = options.Interface || ''
  try {
    formPayload.value = options.from ? JSON.parse(options.from) : {}
  } catch (e) {
    formPayload.value = {}
  }

  try {
    const info = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    canvasWidth.value = info.windowWidth * 0.9
    canvasHeight.value = info.windowHeight * 0.5
  } catch (e) {
    canvasWidth.value = 340
    canvasHeight.value = 340
  }

  ctx = uni.createCanvasContext('signatureCanvas', instance?.proxy)
  const saved = useAppFlowStore().signatureImage || formPayload.value.signature
  if (saved) {
    signatureImage.value = saved
    drawImageToCanvas(saved)
  }
})
</script>

<style lang="scss" scoped>
.sign {
  padding: 32rpx 24rpx;
  background: #fafafa;
  min-height: 95vh;
  box-sizing: border-box;
}

.title {
  color: #333333;
  font-size: 28rpx;
  font-weight: bold;
}

.sign-canvas {
  border: 1px dashed #97b1ff;
  border-radius: 20rpx;
  margin-top: 20rpx;
  background: #ffffff;
}

.buttons {
  display: flex;
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: 50rpx;
  gap: 20rpx;
}

.btn-clear {
  background: #ffffff;
  color: #333333;
  border: 1rpx solid #c7c7c7;
  border-radius: 100rpx;
  width: 200rpx;
  margin: 0;
}

.btn-submit {
  background: #3f6fff;
  color: #ffffff;
  border-radius: 100rpx;
  flex: 1;
  margin: 0;
}
</style>
