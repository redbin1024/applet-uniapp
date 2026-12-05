<template>
  <view class="order-edit-page">
    <view class="page-wrapper">
      <!-- 客户基本信息卡 -->
      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-blue"></view>
          <view class="section-title">客户信息</view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>客户姓名</view>
          <view class="form-input-wrap">
            <input v-model="form.name" :disabled="disabledShow" placeholder="请输入客户姓名" class="form-input" />
          </view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>联系方式</view>
          <view class="form-input-wrap">
            <input v-model="form.tel" :disabled="disabledShow" placeholder="请输入手机号" class="form-input" />
          </view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>线索来源</view>
          <view class="form-input-wrap">
            <picker mode="selector" :range="sourceList" range-key="channelName" @change="handleSourceChange">
              <view class="picker-val" :class="{ ph: !form.source }">
                {{ form.source || '选择线索来源' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>

        <view class="form-row">
          <view class="form-label">客资录入时间</view>
          <view class="form-input-wrap">
            <picker mode="date" :value="form.entryTime" :disabled="disabledShow" @change="e => (form.entryTime = e.detail.value)">
              <view class="picker-val" :class="{ ph: !form.entryTime }">
                {{ form.entryTime || '选择客资录入时间' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>到店情况</view>
          <view class="form-input-wrap">
            <picker mode="selector" :range="isArrivedList" range-key="name" @change="handleArrivedChange">
              <view class="picker-val" :class="{ ph: !isArrivedAtStoreName }">
                {{ isArrivedAtStoreName || '选择到店情况' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>

        <view v-if="isArrivedAtStoreName === '是'" class="form-row last">
          <view class="form-label"><text class="required">*</text>到店次数</view>
          <view class="form-input-wrap">
            <picker mode="selector" :range="numberList" range-key="name" @change="handleArrivedCountChange">
              <view class="picker-val" :class="{ ph: !form.arrivedAtStoreNumber }">
                {{ form.arrivedAtStoreNumber || '选择到店次数' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>
      </view>

      <!-- 套餐 & 收款卡 -->
      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-emerald"></view>
          <view class="section-title">套餐 & 收款</view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>选择套餐</view>
          <view class="form-input-wrap">
            <picker
              mode="selector"
              :value="packageIndex"
              :range="pageList"
              range-key="packageName"
              @change="handlePackageChange"
            >
              <view class="picker-val" :class="{ ph: !form.packageName }">
                {{ form.packageName || '选择套餐' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>套餐价格</view>
          <view class="form-input-wrap">
            <input :value="form.packagePrice" disabled placeholder="套餐价格" class="form-input price-val" />
          </view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>收款方式</view>
          <view class="form-input-wrap">
            <radio-group class="radio-group" @change="handlePaymentTypeChange">
              <label class="radio-item" :class="{ 'radio-active': Number(form.actualPaymentType) === 0 }">
                <radio value="0" :checked="Number(form.actualPaymentType) === 0" color="#3b82f6" />
                <text>定金</text>
              </label>
              <label class="radio-item" :class="{ 'radio-active': Number(form.actualPaymentType) === 1 }">
                <radio value="1" :checked="Number(form.actualPaymentType) === 1" color="#3b82f6" />
                <text>合同金</text>
              </label>
            </radio-group>
          </view>
        </view>

        <view class="form-row">
          <view class="form-label">实收</view>
          <view class="form-input-wrap">
            <input
              type="digit"
              :value="form.paymentAmount"
              placeholder="请输入"
              class="form-input"
              @input="handlePaymentInput"
            />
          </view>
        </view>

        <view class="form-row">
          <view class="form-label">未收</view>
          <view class="form-input-wrap">
            <input v-model="form.unpaidAmount" type="digit" placeholder="请输入" class="form-input" />
          </view>
        </view>

        <view class="form-row last">
          <view class="form-label">其他收费</view>
          <view class="form-input-wrap">
            <input v-model="form.otherAmount" type="digit" placeholder="请输入" class="form-input" />
          </view>
        </view>
      </view>

      <!-- 入住信息卡 -->
      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-purple"></view>
          <view class="section-title">入住信息</view>
        </view>

        <view v-if="roomAssignments.length <= 1" class="form-row">
          <view class="form-label"><text class="required">*</text>入住房号</view>
          <view class="form-input-wrap">
            <picker
              mode="selector"
              :value="suiteIndex"
              :range="suitesList"
              range-key="roomNumber"
              @change="handleSuiteChange"
            >
              <view class="picker-val" :class="{ ph: !form.roomNumber }">
                {{ form.roomNumber || '请选择' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/3969c8df6655434ca8abbd5d5ebcdac1.png" />
              </view>
            </picker>
          </view>
        </view>

        <view v-else>
          <view class="form-row">
            <view class="form-label"><text class="required">*</text>入住房号</view>
            <view class="form-input-wrap multi-col">
              <view class="multi-path-text">{{ roomPathText }}</view>
              <view class="multi-tag">拼房</view>
            </view>
          </view>
          <view class="multi-stage-list">
            <view class="multi-stage-title">换房详情</view>
            <view v-for="(stage, index) in roomAssignments" :key="stage.sortOrder || index" class="stage-item">
              <view class="stage-badge-sm">第{{ stage.sortOrder }}段</view>
              <view class="stage-info">
                <view class="stage-room-no">{{ stage.roomNumber || '--' }}号房</view>
                <view class="stage-date">{{ stage.startDate }} — {{ stage.endDate }}</view>
              </view>
            </view>
          </view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>服务开始</view>
          <view class="form-input-wrap">
            <picker mode="date" :value="form.serviceStartDate" @change="e => (form.serviceStartDate = e.detail.value)">
              <view class="picker-val" :class="{ ph: !form.serviceStartDate }">
                {{ form.serviceStartDate || '选择时间' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>

        <view class="form-row">
          <view class="form-label"><text class="required">*</text>服务结束</view>
          <view class="form-input-wrap">
            <picker mode="date" :value="form.serviceEndDate" @change="e => (form.serviceEndDate = e.detail.value)">
              <view class="picker-val" :class="{ ph: !form.serviceEndDate }">
                {{ form.serviceEndDate || '选择时间' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>

        <view class="form-row last">
          <view class="form-label"><text class="required">*</text>签约时间</view>
          <view class="form-input-wrap">
            <picker mode="date" :value="form.contractSignDate" @change="e => (form.contractSignDate = e.detail.value)">
              <view class="picker-val" :class="{ ph: !form.contractSignDate }">
                {{ form.contractSignDate || '选择时间' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>
      </view>

      <!-- 个人信息卡 -->
      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-rose"></view>
          <view class="section-title">个人信息</view>
        </view>

        <view class="form-row">
          <view class="form-label">预产期</view>
          <view class="form-input-wrap">
            <picker mode="date" :value="form.dueDate" @change="e => (form.dueDate = e.detail.value)">
              <view class="picker-val" :class="{ ph: !form.dueDate }">
                {{ form.dueDate || '请选择' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>

        <view class="form-row last">
          <view class="form-label">宝妈生日</view>
          <view class="form-input-wrap">
            <picker mode="date" :value="form.momBirthday" @change="e => (form.momBirthday = e.detail.value)">
              <view class="picker-val" :class="{ ph: !form.momBirthday }">
                {{ form.momBirthday || '请选择' }}
                <image class="arrow-icon" src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png" />
              </view>
            </picker>
          </view>
        </view>
      </view>

      <!-- 备注卡 -->
      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-amber"></view>
          <view class="section-title">签约备注</view>
        </view>
        <textarea v-model="form.contractNotes" placeholder="请输入签约备注" class="notes-textarea" auto-height />
      </view>

      <view class="bottom-spacer"></view>
    </view>

    <view class="btn-area">
      <button class="btn_class" :loading="submitting" @tap="submitOrder">确定保存</button>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import { useAppFlowStore } from '../../../stores/app-flow.js'
import {
  fetchChannelPage,
  fetchOrderDetail,
  fetchPackageList,
  fetchSuitesList,
  updateOrder,
} from '../api.js'

useShare()

const numberList = [
  { name: '一次到店' },
  { name: '二次到店' },
  { name: '三次到店' },
  { name: '四次到店' },
  { name: '五次到店' },
]
const isArrivedList = [
  { name: '是', check: 'true' },
  { name: '否', check: 'false' },
]

const form = reactive({
  id: '',
  name: '',
  tel: '',
  wechat: '',
  source: '',
  isToStore: '',
  arrivedAtStoreNumber: '',
  momBirthday: '',
  dueDate: '',
  contractSignDate: '',
  serviceStartDate: '',
  serviceEndDate: '',
  otherAmount: '',
  paymentAmount: '',
  unpaidAmount: '',
  actualPaymentType: 0,
  contractNotes: '',
  packageName: '',
  packagePrice: '',
  suitesId: '',
  roomNumber: '',
  roomId: '',
  mealId: '',
  entryTime: '',
})

const roomAssignments = ref([])
const isArrivedAtStoreName = ref('')
const disabledShow = ref(false)
const submitting = ref(false)

const sourceList = ref([])
const pageList = ref([])
const suitesList = ref([])
const packageIndex = ref(0)
const suiteIndex = ref(0)

const roomPathText = computed(() => roomAssignments.value.map(s => s.roomNumber || '?').join(' → '))

/**
 * 加载客户线索来源渠道列表。
 */
async function loadChannels() {
  try {
    sourceList.value = await fetchChannelPage({ pageSize: 100, pageNum: 1 })
  } catch {}
}

/**
 * 按当前套餐对应的房型 ID 查询可选房号列表。
 */
async function loadSuites() {
  try {
    const params = form.suitesId ? { suitesId: form.suitesId } : {}
    const rows = await fetchSuitesList(params)
    if (!rows.length) {
      suitesList.value = [{ roomNumber: '暂无数据', roomId: '-1' }]
      suiteIndex.value = 0
      return
    }
    suitesList.value = rows
    const idx = rows.findIndex(item => String(item.roomId) === String(form.roomId))
    suiteIndex.value = idx >= 0 ? idx : 0
    form.roomNumber = idx >= 0 ? rows[idx].roomNumber : form.roomNumber
  } catch {}
}

/**
 * 加载门店套餐列表并回显当前选中的套餐与价格。
 */
async function loadPackages() {
  try {
    const rows = await fetchPackageList({ pageSize: 100, pageNum: 1 })
    pageList.value = rows
    const idx = rows.findIndex(item => String(item.packageId) === String(form.mealId))
    if (idx >= 0) {
      packageIndex.value = idx
      form.packageName = rows[idx].packageName
      form.packagePrice = rows[idx].packagePrice
    }
  } catch {}
}

/**
 * 加载订单详情并回填全部表单字段。
 *
 * @param {string} customerId 客户 ID
 */
async function loadOrderDetail(customerId) {
  if (!customerId) return
  try {
    const item = await fetchOrderDetail(customerId)
    form.id = item.id || ''
    form.name = item.name || ''
    form.tel = item.tel || ''
    form.wechat = item.wechat || ''
    form.source = item.source || ''
    form.isToStore = item.isToStore
    isArrivedAtStoreName.value = item.isToStore ? '是' : '否'
    form.arrivedAtStoreNumber = item.arrivedAtStoreNumber || ''
    form.momBirthday = item.momBirthday || ''
    form.dueDate = item.dueDate || ''
    form.contractSignDate = item.contractSignDate || ''
    form.serviceStartDate = item.serviceStartDate || ''
    form.serviceEndDate = item.serviceEndDate || ''
    form.otherAmount = item.otherAmount ?? ''
    form.paymentAmount = item.paymentAmount ?? ''
    form.unpaidAmount = item.unpaidAmount ?? ''
    form.actualPaymentType = item.actualPaymentType ?? 0
    form.contractNotes = item.contractNotes || ''
    form.packageName = item.packageName || item.mealName || ''
    form.packagePrice = item.mealPrice ?? item.mealAmount ?? ''
    form.suitesId = item.suiteId || ''
    form.roomNumber = item.roomNumber || ''
    form.roomId = item.roomId || ''
    form.mealId = item.mealId || ''
    form.entryTime = item.entryTime
      ? String(item.entryTime).substring(0, 10)
      : item.createTime
        ? String(item.createTime).substring(0, 10)
        : ''
    roomAssignments.value = item.roomAssignments || []
    disabledShow.value = true
    await Promise.all([loadSuites(), loadPackages()])
  } catch (error) {
    uni.showToast({ title: error?.message || '获取订单信息失败', icon: 'none' })
  }
}

/**
 * 切换线索来源。
 *
 * @param {{ detail: { value: string | number } }} event 下拉事件
 */
function handleSourceChange(event) {
  const item = sourceList.value[Number(event.detail.value)]
  if (item) form.source = item.channelName
}

/**
 * 切换是否到店状态。
 *
 * @param {{ detail: { value: string | number } }} event 下拉事件
 */
function handleArrivedChange(event) {
  const item = isArrivedList[Number(event.detail.value)]
  if (!item) return
  form.isToStore = item.check
  isArrivedAtStoreName.value = item.name
}

/**
 * 切换客户到店次数。
 *
 * @param {{ detail: { value: string | number } }} event 下拉事件
 */
function handleArrivedCountChange(event) {
  const item = numberList[Number(event.detail.value)]
  if (item) form.arrivedAtStoreNumber = item.name
}

/**
 * 切换套餐后同步价格并刷新对应套房列表。
 *
 * @param {{ detail: { value: string | number } }} event 下拉事件
 */
function handlePackageChange(event) {
  const idx = Number(event.detail.value)
  const pkg = pageList.value[idx]
  if (!pkg) return
  packageIndex.value = idx
  form.packageName = pkg.packageName
  form.packagePrice = pkg.packagePrice
  form.suitesId = pkg.suiteId
  form.mealId = pkg.packageId
  form.roomNumber = ''
  form.roomId = ''
  loadSuites()
}

/**
 * 切换入住房号。
 *
 * @param {{ detail: { value: string | number } }} event 下拉事件
 */
function handleSuiteChange(event) {
  const idx = Number(event.detail.value)
  const room = suitesList.value[idx]
  if (!room) return
  suiteIndex.value = idx
  form.roomNumber = room.roomNumber
  form.roomId = room.roomId
}

/**
 * 切换定金 / 合同金收款方式。
 *
 * @param {{ detail: { value: string } }} event 单选事件
 */
function handlePaymentTypeChange(event) {
  form.actualPaymentType = Number(event.detail.value)
}

/**
 * 校验实收金额不超过套餐价格。
 *
 * @param {{ detail: { value: string } }} event 输入事件
 */
function handlePaymentInput(event) {
  const raw = event.detail.value
  const val = parseFloat(raw)
  const pkgPrice = parseFloat(pageList.value[packageIndex.value]?.packagePrice ?? form.packagePrice)
  if (!Number.isNaN(val) && !Number.isNaN(pkgPrice) && val >= pkgPrice) {
    uni.showToast({ title: '实收金额不能比套餐价格高', icon: 'none' })
    form.paymentAmount = ''
    return
  }
  form.paymentAmount = raw
}

/**
 * 提交修改后的订单数据并返回上一页。
 */
async function submitOrder() {
  if (submitting.value) return
  submitting.value = true
  try {
    const payload = {
      id: form.id,
      name: form.name,
      tel: form.tel,
      source: form.source,
      isToStore: form.isToStore,
      arrivedAtStoreNumber: form.arrivedAtStoreNumber,
      mealId: form.mealId,
      roomId: form.roomId,
      actualPaymentType: form.actualPaymentType,
      paymentAmount: form.paymentAmount,
      unpaidAmount: form.unpaidAmount,
      otherAmount: form.otherAmount,
      serviceStartDate: form.serviceStartDate,
      serviceEndDate: form.serviceEndDate,
      contractSignDate: form.contractSignDate,
      dueDate: form.dueDate,
      momBirthday: form.momBirthday,
      contractNotes: form.contractNotes,
      followerId: useSessionStore().userId,
      entryTime: form.entryTime || undefined,
    }
    await updateOrder(payload)
    useAppFlowStore().markRoomRefresh()
    uni.showToast({ title: '修改成功', icon: 'success' })
    setTimeout(() => uni.navigateBack({ delta: 1 }), 500)
  } catch (error) {
    uni.showToast({ title: error?.message || '修改失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onLoad(options => {
  loadChannels()
  loadOrderDetail(options?.customerId || '')
})
</script>

<style scoped>
.order-edit-page {
  min-height: 100vh;
  background: linear-gradient(160deg, #f8fafd 0%, #eef3ff 100%);
  color: #1f2937;
}

.page-wrapper {
  padding: 24rpx 24rpx 0;
}

.section-card {
  background: rgba(255, 255, 255, 0.92);
  border-radius: 28rpx;
  margin-bottom: 20rpx;
  padding: 28rpx 32rpx;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, 0.06);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 20rpx;
}

.section-dot {
  width: 10rpx;
  height: 32rpx;
  border-radius: 6rpx;
}

.dot-blue {
  background: linear-gradient(180deg, #60a5fa, #3b82f6);
}

.dot-emerald {
  background: linear-gradient(180deg, #34d399, #10b981);
}

.dot-purple {
  background: linear-gradient(180deg, #a78bfa, #7c3aed);
}

.dot-rose {
  background: linear-gradient(180deg, #fb7185, #f43f5e);
}

.dot-amber {
  background: linear-gradient(180deg, #fbbf24, #f59e0b);
}

.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1f2937;
}

.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 88rpx;
  padding: 12rpx 0;
  border-bottom: 1rpx solid #f3f4f6;
}

.form-row.last {
  border-bottom: none;
}

.form-label {
  font-size: 28rpx;
  color: #374151;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.required {
  color: #ef4444;
  font-size: 24rpx;
}

.form-input-wrap {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-left: 24rpx;
}

.multi-col {
  flex-direction: column;
  align-items: flex-end;
  gap: 6rpx;
}

.form-input {
  width: 100%;
  height: 64rpx;
  line-height: 64rpx;
  text-align: right;
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
}

.form-input.price-val {
  color: #1d4ed8;
}

.picker-val {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
}

.picker-val.ph {
  color: #9ca3af;
  font-weight: 400;
}

.arrow-icon {
  width: 11rpx;
  height: 22rpx;
  flex-shrink: 0;
}

.radio-group {
  display: flex;
  gap: 20rpx;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 26rpx;
  color: #6b7280;
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  border-radius: 100rpx;
  padding: 8rpx 20rpx;
}

.radio-item.radio-active {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1d4ed8;
  font-weight: 600;
}

.multi-path-text {
  font-size: 28rpx;
  font-weight: 700;
  color: #3b82f6;
}

.multi-tag {
  font-size: 20rpx;
  font-weight: 600;
  color: #6366f1;
  background: rgba(99, 102, 241, 0.08);
  border: 1rpx solid rgba(99, 102, 241, 0.25);
  border-radius: 10rpx;
  padding: 2rpx 12rpx;
}

.multi-stage-list {
  background: rgba(239, 246, 255, 0.6);
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  border: 1rpx solid rgba(147, 197, 253, 0.4);
  margin: 8rpx 0 12rpx;
}

.multi-stage-title {
  font-size: 22rpx;
  font-weight: 600;
  color: #3b82f6;
  margin-bottom: 16rpx;
}

.stage-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 12rpx 0;
  border-bottom: 1rpx solid rgba(219, 234, 254, 0.8);
}

.stage-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.stage-badge-sm {
  min-width: 68rpx;
  font-size: 20rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 12rpx;
  text-align: center;
  padding: 4rpx 10rpx;
  font-weight: 600;
}

.stage-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.stage-room-no {
  font-size: 26rpx;
  font-weight: 600;
  color: #1f2937;
}

.stage-date {
  font-size: 22rpx;
  color: #6b7280;
}

.notes-textarea {
  width: 100%;
  min-height: 160rpx;
  font-size: 26rpx;
  color: #374151;
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  box-sizing: border-box;
  line-height: 1.8;
}

.bottom-spacer {
  height: 180rpx;
}

.btn-area {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx calc(36rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.94);
  border-top: 1rpx solid rgba(229, 231, 235, 0.6);
  z-index: 99;
  box-sizing: border-box;
}

.btn_class {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 100rpx;
  font-weight: 600;
  font-size: 30rpx;
  color: #ffffff;
  height: 88rpx;
  line-height: 88rpx;
  width: 100%;
  margin: 0;
  border: none;
  box-shadow: 0 12rpx 28rpx rgba(59, 130, 246, 0.32);
}

.btn_class::after {
  border: 0;
}
</style>
