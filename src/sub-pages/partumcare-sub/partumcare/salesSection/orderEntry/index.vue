<template>
  <view class="main">
    <view class="section-title">客户信息</view>
    <view class="form-card">
      <view class="form-row">
        <view class="form-label"><text class="required">*</text>客户姓名</view>
        <input
          v-model="form.name"
          class="form-input"
          type="text"
          placeholder="请输入"
          :disabled="isReadonly"
          placeholder-style="color:#c0c4cc;"
        />
      </view>
      <view class="form-divider"></view>

      <view class="form-row form-row-col">
        <view class="form-label"><text class="required">*</text>联系方式</view>
        <view class="form-contact-row">
          <input
            v-model="form.tel"
            class="form-input contact-input"
            type="text"
            placeholder="手机号"
            :disabled="isReadonly"
            placeholder-style="color:#c0c4cc;"
          />
          <text class="contact-or">或</text>
          <input
            v-model="form.wechat"
            class="form-input contact-input"
            type="text"
            placeholder="微信号"
            :disabled="isReadonly"
            placeholder-style="color:#c0c4cc;"
          />
        </view>
      </view>
      <view class="form-divider"></view>

      <picker
        :value="sourceIndex"
        :range="sourceList"
        range-key="name"
        :disabled="isReadonly"
        @change="handleSourceChange"
      >
        <view class="form-row form-picker-row">
          <view class="form-label"><text class="required">*</text>线索来源</view>
          <view class="form-picker-val">
            <text :class="sourceName ? 'form-val' : 'form-placeholder'">
              {{ sourceName || '请选择' }}
            </text>
            <text class="arrow-right">›</text>
          </view>
        </view>
      </picker>
      <view class="form-divider"></view>

      <picker
        mode="date"
        :value="form.entryTime"
        :disabled="isReadonly"
        @change="handleEntryTimeChange"
      >
        <view class="form-row form-picker-row">
          <view class="form-label">客资录入时间</view>
          <view class="form-picker-val">
            <text :class="form.entryTime ? 'form-val' : 'form-placeholder'">
              {{ form.entryTime || '请选择' }}
            </text>
            <text class="arrow-right">›</text>
          </view>
        </view>
      </picker>
      <view class="form-divider"></view>

      <picker
        mode="date"
        :value="form.birthday"
        :disabled="isReadonly"
        @change="handleBirthdayChange"
      >
        <view class="form-row form-picker-row">
          <view class="form-label">宝妈生日</view>
          <view class="form-picker-val">
            <text :class="form.birthday ? 'form-val' : 'form-placeholder'">
              {{ form.birthday || '请选择' }}
            </text>
            <text class="arrow-right">›</text>
          </view>
        </view>
      </picker>
      <view class="form-divider"></view>

      <picker
        mode="region"
        :value="region"
        :disabled="isReadonly"
        @change="handleAddressChange"
      >
        <view class="form-row form-picker-row">
          <view class="form-label">地址</view>
          <view class="form-picker-val">
            <text :class="form.address ? 'form-val' : 'form-placeholder'">
              {{ form.address || '请选择' }}
            </text>
            <text class="arrow-right">›</text>
          </view>
        </view>
      </picker>
    </view>

    <view class="section-title">订单信息</view>
    <view class="form-card">
      <view class="form-row form-picker-row" @tap="goPackageList">
        <view class="form-label"><text class="required">*</text>产康套餐</view>
        <view class="form-picker-val">
          <text :class="packageName ? 'form-val' : 'form-placeholder'">
            {{ packageName || '请选择套餐' }}
          </text>
          <text class="arrow-right">›</text>
        </view>
      </view>
      <view class="form-divider"></view>

      <view class="form-row">
        <view class="form-label"><text class="required">*</text>套餐价格</view>
        <input
          :value="price"
          class="form-input form-input-right"
          type="text"
          disabled
          placeholder="选择套餐后自动带入"
          placeholder-style="color:#c0c4cc;"
        />
      </view>
      <view class="form-divider"></view>

      <view class="form-row">
        <view class="form-label"><text class="required">*</text>实收金额</view>
        <input
          v-model="form.actualPayment"
          class="form-input form-input-right"
          type="digit"
          placeholder="请输入实收金额"
          :disabled="isReadonly"
          placeholder-style="color:#c0c4cc;"
        />
      </view>
    </view>

    <view class="section-title">备注</view>
    <view class="form-card">
      <textarea
        v-model="form.notes"
        class="form-textarea"
        placeholder="请输入备注内容（选填）"
        placeholder-style="color:#c0c4cc;"
        :disabled="isReadonly"
        auto-height
      />
    </view>

    <view v-if="!isReadonly" class="black"></view>

    <view v-if="!isReadonly" class="btn">
      <view class="btn1" @tap="handleSubmit">保存</view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import {
  addCkOrder,
  fetchChannelPage,
  fetchCkOrderDetail,
  updateCkOrder,
} from '../../../api.js'

const orderId = ref('')
const modeType = ref('')
const isReadonly = computed(() => String(modeType.value) === '2')

const sourceList = ref([])
const sourceIndex = ref(0)
const sourceName = ref('')
const region = ref([])

const packageName = ref('')
const price = ref('')
const selectedItems = ref([])

const form = reactive({
  name: '',
  tel: '',
  wechat: '',
  actualPayment: '',
  birthday: '',
  address: '',
  notes: '',
  entryTime: '',
})

/**
 * 接收套餐选择页回传的套餐明细与金额。
 *
 * @param {{ packageName: string, price: string, selectedItems: Array<any> }} payload 选中套餐数据
 */
function handlePresenterSelected(payload) {
  if (!payload) return
  packageName.value = payload.packageName || ''
  price.value = payload.price || ''
  selectedItems.value = payload.selectedItems || []
}

/**
 * 加载线索来源渠道列表。
 */
async function loadSourceList() {
  try {
    const rows = await fetchChannelPage({ pageSize: 100, pageNum: 1 })
    sourceList.value = rows.map((item) => ({ name: item.channelName, id: item.id }))
  } catch {
    sourceList.value = []
  }
}

/**
 * 加载已有产康订单详情并回显至表单。
 *
 * @param {string} id 订单 ID
 */
async function loadOrderDetail(id) {
  try {
    const data = await fetchCkOrderDetail(id)
    const items = (data.items || []).map((item) => ({
      ...item,
      packageAmount: item.unitPrice,
      quantity: item.quantity,
    }))
    form.name = data.customerName || ''
    form.tel = data.customerTel || ''
    form.wechat = data.customerWechat || ''
    sourceName.value = data.customerSource || ''
    packageName.value = items
      .map((item) => item.packageName || item.projectName)
      .filter(Boolean)
      .join(',')
    price.value = data.totalAmount ?? ''
    form.actualPayment = data.actualAmount ?? ''
    form.birthday = data.birthday || ''
    form.address = data.address || ''
    form.notes = data.notes || ''
    selectedItems.value = items
    form.entryTime = data.entryTime ? String(data.entryTime).substring(0, 10) : ''
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  }
}

/**
 * 选择线索来源。
 *
 * @param {any} e picker change 事件
 */
function handleSourceChange(e) {
  const idx = Number(e.detail.value)
  sourceIndex.value = idx
  const item = sourceList.value[idx]
  if (item) sourceName.value = item.name
}

/**
 * 选择客资录入日期。
 *
 * @param {any} e picker change 事件
 */
function handleEntryTimeChange(e) {
  form.entryTime = e.detail.value
}

/**
 * 选择宝妈生日。
 *
 * @param {any} e picker change 事件
 */
function handleBirthdayChange(e) {
  form.birthday = e.detail.value
}

/**
 * 选择省市区地址。
 *
 * @param {any} e region picker change 事件
 */
function handleAddressChange(e) {
  region.value = e.detail.value
  form.address = (e.detail.value || []).join('')
}

/**
 * 跳转至产康套餐选择页。
 */
function goPackageList() {
  if (isReadonly.value) return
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
 * 校验并提交产康订单新增或修改请求。
 */
async function handleSubmit() {
  if (!form.name) {
    uni.showToast({ title: '请输入客户姓名', icon: 'none' })
    return
  }
  if (!form.tel && !form.wechat) {
    uni.showToast({ title: '请输入联系方式', icon: 'none' })
    return
  }
  if (!sourceName.value) {
    uni.showToast({ title: '请选择线索来源', icon: 'none' })
    return
  }
  if (!packageName.value) {
    uni.showToast({ title: '请选择产康套餐', icon: 'none' })
    return
  }
  if (price.value === '') {
    uni.showToast({ title: '套餐价格不能为空', icon: 'none' })
    return
  }
  if (!form.actualPayment) {
    uni.showToast({ title: '请输入实收金额', icon: 'none' })
    return
  }

  const items = (selectedItems.value || []).map((item) => {
    const uPrice = item.packageAmount !== undefined ? item.packageAmount : item.unitPrice
    const quantity = item.quantity || 0
    return {
      ...item,
      quantity,
      unitPrice: uPrice,
      totalPrice: (Number(uPrice || 0) * quantity).toFixed(2),
    }
  })

  const params = {
    customerName: form.name,
    customerTel: form.tel,
    customerWechat: form.wechat,
    customerSource: sourceName.value,
    items,
    totalAmount: price.value,
    actualAmount: form.actualPayment,
    birthday: form.birthday,
    address: form.address,
    notes: form.notes,
    entryTime: form.entryTime || undefined,
  }

  try {
    if (orderId.value) {
      await updateCkOrder({ ...params, id: orderId.value })
    } else {
      await addCkOrder(params)
    }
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
    orderId.value = String(options.id)
    loadOrderDetail(orderId.value)
  }
  if (options?.type) {
    modeType.value = String(options.type)
  }
  uni.$on('partumcare-presenter-selected', handlePresenterSelected)
  loadSourceList()
})

onUnload(() => {
  uni.$off('partumcare-presenter-selected', handlePresenterSelected)
})
</script>

<style scoped lang="scss">
page {
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
  min-height: 100vh;
}
.main {
  min-height: 100vh;
  padding: 24rpx 24rpx 0;
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
  box-sizing: border-box;
}
.section-title {
  font-size: 24rpx;
  color: #94a3b8;
  font-weight: 500;
  letter-spacing: 1rpx;
  padding: 0 8rpx;
  margin: 8rpx 0 12rpx;
}
.form-card {
  background: #fff;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  padding: 0 32rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
}
.form-divider {
  height: 1rpx;
  background: #f1f5f9;
}
.form-row {
  display: flex;
  align-items: center;
  min-height: 104rpx;
  padding: 20rpx 0;
  box-sizing: border-box;
}
.form-row-col {
  flex-direction: column;
  align-items: flex-start;
  gap: 16rpx;
}
.form-picker-row {
  justify-content: space-between;
}
.form-label {
  font-size: 28rpx;
  color: #334155;
  font-weight: 500;
  flex-shrink: 0;
  min-width: 160rpx;
}
.required {
  color: #f43f5e;
  margin-right: 4rpx;
}
.form-input {
  flex: 1;
  font-size: 28rpx;
  color: #334155;
  text-align: left;
  height: 64rpx;
  line-height: 64rpx;
}
.form-input-right {
  text-align: right;
}
.form-contact-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  width: 100%;
}
.contact-input {
  flex: 1;
  background: #f7f8fa;
  border-radius: 12rpx;
  padding: 0 20rpx;
  height: 72rpx;
  line-height: 72rpx;
  font-size: 26rpx;
}
.contact-or {
  font-size: 26rpx;
  color: #94a3b8;
  flex-shrink: 0;
}
.form-picker-val {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex: 1;
  justify-content: flex-end;
}
.form-placeholder {
  font-size: 28rpx;
  color: #c0c4cc;
}
.form-val {
  font-size: 28rpx;
  color: #334155;
  font-weight: 500;
}
.arrow-right {
  font-size: 32rpx;
  color: #c0c4cc;
}
.form-textarea {
  width: 100%;
  font-size: 28rpx;
  color: #334155;
  min-height: 160rpx;
  padding: 24rpx 0;
  line-height: 1.6;
}
.black {
  height: 160rpx;
}
.btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.06);
  z-index: 100;
}
.btn1 {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
  border-radius: 44rpx;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  box-shadow: 0 8rpx 24rpx rgba(63, 111, 255, 0.25);
}
</style>
