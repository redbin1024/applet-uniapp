<template>
  <view class="main">
    <view class="coment">
      <view class="title">婴儿游泳</view>
      <view class="coment1">
        <view>客户姓名：王枕</view>
        <view>签约时间：2024-02-01</view>
      </view>
    </view>

    <view class="headline">请在虚线部分签字</view>

    <canvas
      canvas-id="signatureCanvas"
      disable-scroll="true"
      class="sign-canvas"
      :style="{ height: `${height}px` }"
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
import { getCurrentInstance, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getUploadOssUrl, postCkCareRecord } from '../../../api.js'
import { useSessionStore } from '../../../../../stores/session.js'
import { useAppFlowStore } from '../../../../../stores/app-flow.js'

const VALID_ENDPOINTS = new Set([
  'babyFeedingInsert',
  'babyCareInsert',
  'babyMedicationinsert',
  'babyDiaperinsert',
  'babyRoutineinsert',
  'babyBathinsert',
  'bamaCareinsert',
  'bamaRoundsinsert',
])

const height = ref(250)
const canvasWidth = ref(350)
const canvasHeight = ref(250)
const signatureImage = ref('')
const interfaceKey = ref('')
const formData = ref({})

const instance = getCurrentInstance()
let ctx = null
let isDrawing = false
let points = []

/**
 * 在画布上连接当前路径点并绘制签名笔迹。
 */
function drawLine() {
  if (!ctx) return
  ctx.beginPath()
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]
    const curr = points[i]
    ctx.moveTo(prev.x, prev.y)
    ctx.lineTo(curr.x, curr.y)
  }
  ctx.setStrokeStyle('#000')
  ctx.setLineWidth(2)
  ctx.stroke()
  ctx.draw(true)
}

/**
 * 签名画布触摸开始事件。
 *
 * @param {any} e 触摸事件对象
 */
function handleTouchStart(e) {
  isDrawing = true
  points = []
  const touch = e.touches?.[0]
  if (touch) points.push({ x: touch.x, y: touch.y })
}

/**
 * 签名画布触摸移动事件。
 *
 * @param {any} e 触摸事件对象
 */
function handleTouchMove(e) {
  if (!isDrawing) return
  const touch = e.touches?.[0]
  if (touch) {
    points.push({ x: touch.x, y: touch.y })
    drawLine()
  }
}

/**
 * 签名画布触摸结束事件。
 */
function handleTouchEnd() {
  isDrawing = false
  points = []
}

/**
 * 清空签名画布与已缓存的签名图片路径。
 */
function clearSignature() {
  if (!ctx) return
  ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
  ctx.draw()
  signatureImage.value = ''
}

/**
 * 将已上传签名的表单提交至对应护理记录接口。
 */
async function submitCareRecord() {
  if (!VALID_ENDPOINTS.has(interfaceKey.value)) {
    uni.showToast({ title: '提交成功', icon: 'none', duration: 1500 })
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 1000)
    return
  }
  try {
    await postCkCareRecord(interfaceKey.value, formData.value)
    uni.showToast({ title: '提交成功', icon: 'none', duration: 2000 })
    setTimeout(() => {
      uni.navigateBack({ delta: 2 })
    }, 2000)
  } catch (err) {
    uni.showToast({ title: err.message || '提交失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 上传签名临时图片至 OSS，成功后触发表单提交。
 */
function uploadSignature() {
  if (!signatureImage.value) {
    uni.showToast({ title: '请先保存签名', icon: 'none' })
    return
  }
  uni.uploadFile({
    filePath: signatureImage.value,
    name: 'file',
    url: getUploadOssUrl(),
    header: {
      Authorization: `Bearer ${useSessionStore().token || ''}`,
      Clientid: '428a8310cd442757ae699df5d894f051',
    },
    success: (res) => {
      try {
        const data = JSON.parse(res.data)
        if (data.code === 200) {
          formData.value = { ...formData.value, signature: data.data?.url || '' }
          submitCareRecord()
        } else {
          uni.showToast({ title: data.msg || '上传失败', icon: 'none' })
        }
      } catch {
        uni.showToast({ title: '上传响应解析失败', icon: 'none' })
      }
    },
    fail: () => {
      uni.showToast({ title: '签名上传失败', icon: 'none' })
    },
  })
}

/**
 * 将当前画布导出为临时图片并上传提交。
 */
function saveSignature() {
  uni.canvasToTempFilePath(
    {
      canvasId: 'signatureCanvas',
      success: (res) => {
        signatureImage.value = res.tempFilePath
        formData.value = { ...formData.value, signature: res.tempFilePath }
        uni.showToast({ title: '签名保存成功', icon: 'none' })
        uploadSignature()
      },
      fail: () => {
        uni.showToast({ title: '保存签名失败', icon: 'none' })
      },
    },
    instance?.proxy,
  )
}

/**
 * 回显本地已保存的签名图片到画布上。
 *
 * @param {string} imagePath 签名文件路径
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
      // 忽略已失效缓存
    },
  })
}

onLoad((options) => {
  if (options?.Interface) {
    interfaceKey.value = options.Interface
  }
  if (options?.from) {
    try {
      formData.value = JSON.parse(decodeURIComponent(options.from))
    } catch {
      try {
        formData.value = JSON.parse(options.from)
      } catch {
        formData.value = {}
      }
    }
  }
  const sys = uni.getSystemInfoSync()
  canvasWidth.value = sys.windowWidth * 0.9
  canvasHeight.value = sys.windowHeight * 0.5
  ctx = uni.createCanvasContext('signatureCanvas', instance?.proxy)

  const saved = useAppFlowStore().signatureImage || formData.value.signature
  if (saved) {
    signatureImage.value = saved
    drawImageToCanvas(saved)
  }
})
</script>

<style scoped lang="scss">
.main {
  background: #fafafa;
  min-height: 100vh;
  padding: 24rpx;
  box-sizing: border-box;
}
.coment {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
}
.title {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}
.coment1 {
  display: flex;
  justify-content: space-between;
  color: #646a73;
  font-size: 28rpx;
  margin-top: 20rpx;
}
.headline {
  color: #333333;
  font-size: 28rpx;
  font-weight: bold;
  margin: 48rpx 0 20rpx 0;
}
.sign-canvas {
  width: 100%;
  border: 1px dashed #97b1ff;
  border-radius: 20rpx;
  margin-top: 20rpx;
  background: #fff;
}
.buttons {
  display: flex;
  position: fixed;
  bottom: 50rpx;
  left: 24rpx;
  right: 24rpx;
  gap: 20rpx;
}
.btn-clear {
  background: #fff;
  color: #333333;
  border: 1rpx solid #c7c7c7;
  border-radius: 100rpx;
  width: 200rpx;
  margin: 0;
}
.btn-submit {
  background: #3f6fff;
  color: #fff;
  border-radius: 100rpx;
  flex: 1;
  margin: 0;
}
.btn-clear::after,
.btn-submit::after {
  display: none;
}
</style>
