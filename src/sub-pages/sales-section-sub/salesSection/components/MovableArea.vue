<template>
  <movable-area class="fab-area">
    <movable-view
      class="fab-view"
      direction="all"
      :animation="animation"
      :style="{ width: elementWidth + 'px', height: elementHeight + 'px' }"
      :x="x"
      :y="y"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
    >
      <view class="float-box">
        <slot />
      </view>
    </movable-view>
  </movable-area>
</template>

<script setup>
import { getCurrentInstance, onMounted, ref } from 'vue'

const props = defineProps({
  position: {
    type: Object,
    default: () => ({ left: 0, right: 0, bottom: 0, top: 0 }),
  },
  left: { type: [Number, String], default: 0 },
  right: { type: [Number, String], default: 0 },
  top: { type: [Number, String], default: 0 },
  bottom: { type: [Number, String], default: 0 },
  hMargin: { type: Number, default: 10 },
  vMargin: { type: Number, default: 10 },
})

const instance = getCurrentInstance()
const sysInfo = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
const windowWidth = sysInfo.windowWidth || 375
const windowHeight = sysInfo.windowHeight || 667

const x = ref(windowWidth - 80)
const y = ref(windowHeight - 160)
const elementWidth = ref(64)
const elementHeight = ref(64)
const animation = ref(false)
let isMoved = false

/**
 * 测量悬浮插槽真实尺寸并计算初始贴边坐标。
 *
 * @returns {void}
 */
function measureAndPlace() {
  const query = uni.createSelectorQuery().in(instance?.proxy)
  query
    .select('.float-box')
    .boundingClientRect((rect) => {
      if (!rect) return
      elementWidth.value = rect.width || 64
      elementHeight.value = rect.height || 64
      const leftVal = Number(props.position?.left || props.left || 0)
      const rightVal = Number(props.position?.right || props.right || 0)
      const topVal = Number(props.position?.top || props.top || 0)
      const bottomVal = Number(props.position?.bottom || props.bottom || 0)

      if (leftVal) x.value = leftVal
      if (rightVal || props.right === 0 || props.right === '0') {
        x.value = windowWidth - elementWidth.value - rightVal
      }
      if (topVal) y.value = topVal
      if (bottomVal) y.value = windowHeight - elementHeight.value - bottomVal
    })
    .exec()
}

/**
 * 记录触摸开始并启用后续吸附动画。
 *
 * @returns {void}
 */
function onTouchStart() {
  isMoved = false
  if (!animation.value) animation.value = true
}

/**
 * 标记发生拖动位移。
 *
 * @returns {void}
 */
function onTouchMove() {
  isMoved = true
}

/**
 * 拖动结束后自动吸附到较近的左右屏幕边缘。
 *
 * @param {any} e 触摸结束事件
 * @returns {void}
 */
function onTouchEnd(e) {
  if (!isMoved) return
  const touch = e?.changedTouches?.[0]
  if (!touch) return
  const currentX = touch.clientX
  let currentY = touch.clientY
  if (currentY <= props.vMargin) {
    currentY = props.vMargin + elementHeight.value / 2
  }
  if (currentY >= windowHeight - props.vMargin) {
    currentY = windowHeight - props.vMargin - elementHeight.value / 2
  }
  x.value =
    currentX + elementWidth.value / 2 > windowWidth / 2
      ? windowWidth - props.hMargin - elementWidth.value
      : props.hMargin
  y.value = currentY - elementHeight.value / 2
}

onMounted(() => {
  measureAndPlace()
})
</script>

<style scoped lang="scss">
.fab-area {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 50;
}

.fab-view {
  pointer-events: auto;
}

.float-box {
  display: inline-block;
}
</style>
