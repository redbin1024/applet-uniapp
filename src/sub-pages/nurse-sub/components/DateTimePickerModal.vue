<template>
  <view v-if="show" class="dt-mask" @tap="handleCancel">
    <view class="dt-sheet" @tap.stop>
      <view class="dt-header">
        <text class="dt-btn dt-cancel" @tap="handleCancel">取消</text>
        <text class="dt-title">{{ title }}</text>
        <text class="dt-btn dt-confirm" @tap="handleConfirm">确定</text>
      </view>
      <picker-view class="dt-picker" :value="pickerValue" @change="handleChange">
        <picker-view-column>
          <view v-for="y in years" :key="y" class="dt-item">{{ y }}年</view>
        </picker-view-column>
        <picker-view-column>
          <view v-for="m in months" :key="m" class="dt-item">{{ m }}月</view>
        </picker-view-column>
        <picker-view-column>
          <view v-for="d in days" :key="d" class="dt-item">{{ d }}日</view>
        </picker-view-column>
        <picker-view-column>
          <view v-for="h in hours" :key="h" class="dt-item">{{ h }}时</view>
        </picker-view-column>
        <picker-view-column>
          <view v-for="mi in minutes" :key="mi" class="dt-item">{{ mi }}分</view>
        </picker-view-column>
      </picker-view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '选择时间',
  },
  value: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['close', 'confirm'])

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 40 }, (_, i) => currentYear - 20 + i)
const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

const pickerValue = ref([20, 0, 0, 0, 0])

const days = computed(() => {
  const y = years[pickerValue.value[0]] || currentYear
  const m = Number(months[pickerValue.value[1]] || 1)
  const count = new Date(y, m, 0).getDate()
  return Array.from({ length: count }, (_, i) => String(i + 1).padStart(2, '0'))
})

/**
 * 将日期时间字符串或当前时间同步到滚轮索引。
 *
 * @param {string} val 初始时间字符串 YYYY-MM-DD HH:mm
 * @returns {void}
 */
function syncFromValue(val) {
  let d = new Date()
  if (val && typeof val === 'string') {
    const normalized = val.replace(/-/g, '/')
    const parsed = new Date(normalized)
    if (!Number.isNaN(parsed.getTime())) {
      d = parsed
    }
  }
  const yIdx = Math.max(years.indexOf(d.getFullYear()), 0)
  const mIdx = d.getMonth()
  const dIdx = Math.max(d.getDate() - 1, 0)
  const hIdx = d.getHours()
  const miIdx = d.getMinutes()
  pickerValue.value = [yIdx, mIdx, dIdx, hIdx, miIdx]
}

watch(
  () => props.show,
  (visible) => {
    if (visible) {
      syncFromValue(props.value)
    }
  },
)

/**
 * 处理滚轮变更并修正越界日期索引。
 *
 * @param {any} e picker-view 变更事件
 * @returns {void}
 */
function handleChange(e) {
  const next = Array.isArray(e?.detail?.value) ? e.detail.value.slice() : [20, 0, 0, 0, 0]
  const y = years[next[0]] || currentYear
  const m = Number(months[next[1]] || 1)
  const maxDay = new Date(y, m, 0).getDate()
  if (next[2] >= maxDay) {
    next[2] = maxDay - 1
  }
  pickerValue.value = next
}

/**
 * 取消选择并通知父组件关闭弹窗。
 *
 * @returns {void}
 */
function handleCancel() {
  emit('close')
}

/**
 * 确认选择并派发格式化后的 YYYY-MM-DD HH:mm 时间字符串。
 *
 * @returns {void}
 */
function handleConfirm() {
  const [yIdx, mIdx, dIdx, hIdx, miIdx] = pickerValue.value
  const y = years[yIdx] || currentYear
  const m = months[mIdx] || '01'
  const d = days.value[dIdx] || '01'
  const h = hours[hIdx] || '00'
  const mi = minutes[miIdx] || '00'
  emit('confirm', `${y}-${m}-${d} ${h}:${mi}`)
  emit('close')
}
</script>

<style scoped lang="scss">
.dt-mask {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 999;
  display: flex;
  align-items: flex-end;
}

.dt-sheet {
  width: 100%;
  background: #ffffff;
  border-radius: 28rpx 28rpx 0 0;
  padding-bottom: env(safe-area-inset-bottom);
}

.dt-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  border-bottom: 1rpx solid #f1f5f9;
}

.dt-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1e293b;
}

.dt-btn {
  font-size: 28rpx;
  padding: 6rpx 12rpx;
}

.dt-cancel {
  color: #64748b;
}

.dt-confirm {
  color: #3f6fff;
  font-weight: 600;
}

.dt-picker {
  width: 100%;
  height: 440rpx;
}

.dt-item {
  line-height: 76rpx;
  text-align: center;
  font-size: 28rpx;
  color: #1e293b;
}
</style>
