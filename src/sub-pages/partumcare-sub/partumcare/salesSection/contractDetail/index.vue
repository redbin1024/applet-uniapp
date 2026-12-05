<template>
  <view class="page-root">
    <view class="main">
      <view class="form-item">
        <view class="label">
          <text class="required">*</text>
          <text class="title">联系方式</text>
        </view>
        <view class="content">
          <input
            v-model="contact"
            class="field-input"
            type="text"
            placeholder="请输入联系方式"
            placeholder-class="placeholder"
          />
        </view>
      </view>

      <view class="form-item">
        <view class="label">
          <text class="required">*</text>
          <text class="title">产康套餐</text>
        </view>
        <view class="content" @tap="goPackageList">
          <view class="picker-inner">
            <view v-if="!packageName" class="placeholder">请选择套餐</view>
            <view v-else>{{ packageName }}</view>
          </view>
        </view>
      </view>

      <view class="form-item">
        <view class="label">
          <text class="title pad-left">套餐价格</text>
        </view>
        <view class="content">
          <view class="picker-inner">{{ price || '-' }}</view>
        </view>
      </view>

      <view class="form-item">
        <view class="label">
          <text class="required">*</text>
          <text class="title">签约时间</text>
        </view>
        <view class="content">
          <picker
            mode="multiSelector"
            :value="multiIndex"
            :range="multiArray"
            @change="handleMultiPickerChange"
            @columnchange="handleMultiPickerColumnChange"
          >
            <view class="picker-inner">
              <view v-if="!signDate" class="placeholder">请选择签约时间</view>
              <view v-else>{{ signDate }}</view>
            </view>
          </picker>
        </view>
      </view>

      <view class="form-item-block">
        <view class="label">
          <text class="title pad-left">备注</text>
        </view>
        <view class="textarea-wrap">
          <textarea
            v-model="notes"
            class="notes-textarea"
            placeholder="请输入备注信息"
            placeholder-class="placeholder"
          />
        </view>
      </view>
    </view>

    <view class="btn-placeholder"></view>
    <view class="btn-wrap">
      <view class="btn" @tap="handleSubmit">保存</view>
    </view>
  </view>
</template>

<script setup>
import { getCurrentInstance, ref } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import { createCkOrderFromCustomer, fetchCardPage } from '../../../api.js'

const nowInit = new Date()
const years = Array.from({ length: nowInit.getFullYear() + 10 - 2020 + 1 }, (_, i) => String(2020 + i))
const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'))
const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))
const seconds = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

const customerId = ref('')
const mobileObj = ref({})
const contact = ref('')
const packageName = ref('')
const price = ref('')
const signDate = ref('')
const notes = ref('')
const selectedItems = ref([])
const packageList = ref([])

const multiArray = ref([years, months, days, hours, minutes, seconds])
const multiIndex = ref([0, 0, 0, 0, 0, 0])

const instance = getCurrentInstance()

/**
 * 接收从产康赠送/选择页回传的套餐与项目明细。
 *
 * @param {{ packageName: string, price: string, selectedItems: Array<any> }} payload 选中数据
 */
function handlePresenterSelected(payload) {
  if (!payload) return
  packageName.value = payload.packageName || ''
  price.value = payload.price || ''
  selectedItems.value = payload.selectedItems || []
}

/**
 * 按指定年月动态计算当月日期列数组。
 *
 * @param {string} year 年份
 * @param {string} month 月份
 */
function updateDaysColumn(year, month) {
  const daysNum = new Date(Number(year), Number(month), 0).getDate()
  const tempDays = Array.from({ length: daysNum }, (_, i) => String(i + 1).padStart(2, '0'))
  multiArray.value[2] = tempDays
  if (multiIndex.value[2] >= tempDays.length) {
    multiIndex.value[2] = tempDays.length - 1
  }
}

/**
 * 初始化 6 列日期时间选择器的默认选中下标为当前时间。
 */
function initDateTimePicker() {
  const now = new Date()
  const y = String(now.getFullYear())
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const h = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  const s = String(now.getSeconds()).padStart(2, '0')
  updateDaysColumn(y, m)
  multiIndex.value = [
    Math.max(0, years.indexOf(y)),
    Math.max(0, months.indexOf(m)),
    Math.max(0, multiArray.value[2].indexOf(d)),
    Math.max(0, hours.indexOf(h)),
    Math.max(0, minutes.indexOf(min)),
    Math.max(0, seconds.indexOf(s)),
  ]
}

/**
 * 确认选择签约日期时间。
 *
 * @param {any} e multiSelector change 事件
 */
function handleMultiPickerChange(e) {
  const idx = e.detail.value
  multiIndex.value = idx
  const arr = multiArray.value
  signDate.value = `${arr[0][idx[0]]}-${arr[1][idx[1]]}-${arr[2][idx[2]]} ${arr[3][idx[3]]}:${arr[4][idx[4]]}:${arr[5][idx[5]]}`
}

/**
 * 监听年月列滚动并联动更新当月天数。
 *
 * @param {any} e multiSelector columnchange 事件
 */
function handleMultiPickerColumnChange(e) {
  const { column, value } = e.detail
  multiIndex.value[column] = value
  if (column === 0 || column === 1) {
    updateDaysColumn(multiArray.value[0][multiIndex.value[0]], multiArray.value[1][multiIndex.value[1]])
  }
}

/**
 * 跳转至产康套餐与项目选择页。
 */
function goPackageList() {
  uni.navigateTo({
    url: '/sub-pages/partumcare-sub/partumcare/careprogramPresenter/index',
    events: {
      selectedItemsFromPresenter: handlePresenterSelected,
    },
    success: (res) => {
      res.eventChannel?.emit('acceptDataFromOpenerPage', { data: selectedItems.value || [] })
    },
  })
}

/**
 * 预加载卡类套餐分页列表。
 */
async function loadPackageList() {
  try {
    const res = await fetchCardPage({ pageSize: 100, pageNum: 1 })
    packageList.value = (res.rows || []).map((item) => ({
      name: item.name,
      id: item.id,
      price: item.price,
    }))
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 校验并提交客户签约订单。
 */
async function handleSubmit() {
  if (!contact.value) {
    uni.showToast({ title: '请输入联系方式', icon: 'none' })
    return
  }
  if (!packageName.value) {
    uni.showToast({ title: '请选择产康套餐', icon: 'none' })
    return
  }
  if (!signDate.value) {
    uni.showToast({ title: '请选择签约时间', icon: 'none' })
    return
  }

  const details = (selectedItems.value || []).map((item) => {
    const unitPrice = item.packageAmount || item.unitPrice || 0
    const quantity = item.quantity || 0
    return {
      ...item,
      unitPrice,
      quantity,
      totalPrice: (Number(unitPrice) * Number(quantity)).toFixed(2),
    }
  })

  try {
    await createCkOrderFromCustomer({
      customerId: customerId.value,
      payTime: signDate.value,
      notes: notes.value,
      totalAmount: price.value,
      items: details,
      customerTel: contact.value,
      actualAmount: price.value,
      customerName: mobileObj.value.name || '',
    })
    uni.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    uni.showToast({ title: err.message || '保存失败', icon: 'none' })
  }
}

onLoad((options) => {
  if (options?.id) {
    customerId.value = String(options.id)
  }
  if (options?.mobile) {
    try {
      const parsed = JSON.parse(decodeURIComponent(options.mobile))
      mobileObj.value = parsed || {}
      contact.value = parsed?.tel || ''
    } catch {
      try {
        const parsed = JSON.parse(options.mobile)
        mobileObj.value = parsed || {}
        contact.value = parsed?.tel || ''
      } catch {
        mobileObj.value = {}
      }
    }
  }
  const eventChannel = instance?.proxy?.getOpenerEventChannel?.()
  if (eventChannel && typeof eventChannel.on === 'function') {
    eventChannel.on('acceptDataFromOpenerPage', (data) => {
      const d = data?.data || {}
      if (d.mobile || d.phone) contact.value = d.mobile || d.phone
      if (d.remark || d.notes) notes.value = d.remark || d.notes
    })
  }
  uni.$on('partumcare-presenter-selected', handlePresenterSelected)
  loadPackageList()
  initDateTimePicker()
})

onUnload(() => {
  uni.$off('partumcare-presenter-selected', handlePresenterSelected)
})
</script>

<style scoped lang="scss">
page {
  background-color: #fff;
}
.page-root {
  min-height: 100vh;
  background-color: #fff;
}
.main {
  padding: 0 32rpx;
}
.form-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 110rpx;
  border-bottom: 1rpx solid #f5f5f5;
}
.label {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.required {
  color: #ff4d4f;
  margin-right: 4rpx;
  font-size: 28rpx;
}
.title {
  color: #333;
  font-size: 28rpx;
  font-weight: 500;
}
.pad-left {
  margin-left: 18rpx;
}
.content {
  flex: 1;
  text-align: right;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-left: 20rpx;
}
.field-input {
  width: 100%;
  height: 48rpx;
  line-height: 48rpx;
  text-align: right;
  font-size: 28rpx;
  color: #333;
}
.placeholder {
  color: #cccccc;
  font-size: 28rpx;
}
.picker-inner {
  font-size: 28rpx;
  color: #333;
}
.form-item-block {
  margin-top: 32rpx;
}
.textarea-wrap {
  margin-top: 24rpx;
  background: #f9f9f9;
  border-radius: 8rpx;
  padding: 24rpx;
}
.notes-textarea {
  width: 100%;
  height: 200rpx;
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
}
.btn-placeholder {
  height: 180rpx;
}
.btn-wrap {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  z-index: 100;
}
.btn {
  height: 88rpx;
  background: #4074ff;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
}
</style>
