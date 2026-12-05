<template>
  <view class="min-h-screen bg-gradient-wrapper">
    <view class="form-card">
      <view class="form_group">
        <view class="form_con">
          <view class="form_label">姓名</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.customerName || ''" />
        </view>
      </view>

      <view v-if="detail.tel" class="form_group">
        <view class="form_con">
          <view class="form_label">联系方式</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.tel" />
        </view>
      </view>

      <view v-if="detail.wechat" class="form_group">
        <view class="form_con">
          <view class="form_label">微信号</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.wechat" />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">已购套餐</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.packageName || ''" />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">套餐价格</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.mealPrice ?? ''" />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">收款方式</view>
        </view>
        <view class="form_input">
          <input
            class="weui-input"
            disabled
            :value="detail.actualPaymentType == 1 ? '交合同金' : '交定金'"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">实收</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.paymentAmount ?? ''" placeholder="请输入" />
        </view>
      </view>

      <!-- 入住房号：单房间 -->
      <view v-if="!hasMultiRooms" class="form_group">
        <view class="form_con">
          <view class="form_label">入住房号</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.roomNumber || ''" />
        </view>
      </view>

      <!-- 入住房号：拼房模式 -->
      <view v-else>
        <view class="form_group">
          <view class="form_con">
            <view class="form_label">入住房号</view>
          </view>
          <view class="form_input multi-col">
            <view class="multi-path-text">{{ multiRoomPath }}</view>
            <view class="multi-tag">拼房</view>
          </view>
        </view>
        <view class="multi-stage-list">
          <view class="multi-stage-title">换房详情</view>
          <view
            v-for="item in detail.roomAssignments"
            :key="item.sortOrder"
            class="stage-item"
          >
            <view class="stage-badge-sm">第{{ item.sortOrder }}段</view>
            <view class="stage-info">
              <view class="stage-room-no">{{ item.roomNumber || '--' }}号房</view>
              <view class="stage-date">{{ item.startDate }} — {{ item.endDate }}</view>
            </view>
          </view>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">服务开始时间</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.serviceStartDate || ''" />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">服务结束时间</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.serviceEndDate || ''" />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">签约时间</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.contractSignDate || ''" />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">宝妈生日</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.momBirthday || ''" />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">宝妈身份证</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.idCard || ''" />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">备注</view>
        </view>
        <view class="form_input">
          <input class="weui-input" disabled :value="detail.contractNotes || ''" />
        </view>
      </view>
    </view>

    <view v-if="tapId !== 3" class="btn-area">
      <button class="btn_class" @tap="handleAction">
        {{ actionButtonText }}
      </button>
    </view>

    <view v-if="visibility" class="pop_model">
      <view class="pop_main">
        <view class="pop_header">
          <text class="pop_title">{{ tapId === 0 ? '收取合同金' : '确认到店' }}</text>
        </view>
        <view class="pop_content_area" :class="tapId === 0 ? 'mt-3' : 'mt-6 text-center'">
          <text class="pop_desc">
            {{ tapId === 0 ? '请输入合同金金额' : '确认客户已到店吗？' }}
          </text>
        </view>

        <view v-if="tapId === 0" class="input_wrapper">
          <input
            v-model="amount"
            placeholder="请输入合同金金额"
            class="input_pop"
            type="digit"
          />
          <view v-if="amount" class="clear-input-btn" @tap="clearAmount">
            <view class="icon-svg icon-x-circle"></view>
          </view>
        </view>

        <view class="pop_footer_btns">
          <button class="pop-btn btn-cancel" @tap="closePopup">取消</button>
          <button class="pop-btn btn-confirm" @tap="handlePopSubmit">确认</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  collectContractPayment,
  confirmArrivedAtStore,
  fetchContractDetail,
  fetchPackageList,
  fetchSuitesList,
  submitContract,
} from '../../api.js'

const customerId = ref('')
const contractId = ref('')
const tapId = ref('')
const actualPaymentType = ref(0)
const visibility = ref(false)
const amount = ref('')
const detail = ref({
  mealId: '',
  roomIndex: '',
  suiteIndex: '',
})
const pageList = ref([])
const suitesList = ref([])

const hasMultiRooms = computed(
  () => Array.isArray(detail.value.roomAssignments) && detail.value.roomAssignments.length > 1,
)

const multiRoomPath = computed(() =>
  (detail.value.roomAssignments || []).map((a) => a.roomNumber || '?').join(' → '),
)

const actionButtonText = computed(() => {
  if (tapId.value === '') return '确认签约'
  if (tapId.value === 0) return '收取合同金'
  return '确认到店'
})

/**
 * 加载单笔签约合同详情数据。
 *
 * @param {string} id 合同 ID
 */
async function loadContractDetail(id) {
  try {
    const data = await fetchContractDetail(id)
    detail.value = { ...detail.value, ...data }
  } catch (err) {
    uni.showToast({ title: err.message || '加载签约详情失败', icon: 'none' })
  }
}

/**
 * 加载月子套餐列表并同步匹配当前套餐的套房列表。
 */
async function loadPackageAndSuites() {
  try {
    const list = await fetchPackageList({ pageSize: 100, pageNum: 1 })
    pageList.value = list
    const mealIdx = list.findIndex((item) => String(item.packageId) === String(detail.value.mealId))
    detail.value = { ...detail.value, mealId: mealIdx }
    if (mealIdx !== -1 && list[mealIdx]?.suiteId) {
      const rooms = await fetchSuitesList({ suitesId: list[mealIdx].suiteId })
      if (!rooms.length) {
        suitesList.value = [{ roomNumber: '暂无数据', roomId: '-1' }]
      } else {
        suitesList.value = rooms
        detail.value.suiteIndex = rooms.findIndex(
          (item) => String(item.roomId) === String(detail.value.roomId),
        )
      }
    }
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 点击底部主按钮：无 tapId 时直接提交签约，否则弹出收款或确认到店弹窗。
 */
async function handleAction() {
  if (tapId.value === '') {
    const mealIdx = detail.value.mealId
    const suiteIdx = detail.value.suiteIndex
    const param = {
      name: detail.value.customerName || '',
      tel: detail.value.tel || '',
      source: detail.value.packageName || '',
      dueDate: detail.value.mealPrice ?? '',
      isValid: detail.value.actualPaymentType == 1 ? '交合同金' : '交定金',
      isArrivedAtStore: detail.value.paymentAmount ?? '',
      roomNumber: detail.value.roomNumber || '',
      serviceStartDate: detail.value.serviceStartDate || '',
      serviceEndDate: detail.value.serviceEndDate || '',
      contractSignDate: detail.value.contractSignDate || '',
      momBirthday: detail.value.momBirthday || '',
      contractNotes: detail.value.contractNotes || '',
      actualPaymentType: actualPaymentType.value,
      contractDays: detail.value.contractDays,
      customerId: customerId.value,
      mealId: mealIdx !== '' && mealIdx >= 0 && pageList.value[mealIdx] ? pageList.value[mealIdx].packageId : '',
      roomId:
        suiteIdx !== '' && suiteIdx >= 0 && suitesList.value[suiteIdx]
          ? suitesList.value[suiteIdx].roomId
          : '',
    }
    try {
      await submitContract(param)
      uni.showToast({ title: '签约成功', icon: 'success', duration: 2000 })
      setTimeout(() => {
        uni.navigateBack({ delta: 1 })
      }, 500)
    } catch (err) {
      uni.showToast({ title: err.message || '签约失败', icon: 'none', duration: 2000 })
    }
    return
  }
  visibility.value = true
}

/**
 * 清空弹窗输入的合同金金额。
 */
function clearAmount() {
  amount.value = ''
}

/**
 * 关闭弹窗。
 */
function closePopup() {
  visibility.value = false
}

/**
 * 提交弹窗操作：确认客户到店或收取合同金。
 */
async function handlePopSubmit() {
  try {
    if (tapId.value === 1) {
      await confirmArrivedAtStore({ customerId: customerId.value })
    } else {
      await collectContractPayment({
        customerContractId: contractId.value,
        amount: amount.value,
      })
    }
    closePopup()
    uni.showToast({ title: '操作成功', icon: 'success', duration: 2000 })
    uni.navigateBack({ delta: 1 })
  } catch (err) {
    closePopup()
    uni.showToast({ title: err.message || '操作失败', icon: 'none', duration: 2000 })
  }
}

onLoad(async (options) => {
  customerId.value = options?.customerId ? String(options.customerId) : ''
  contractId.value = options?.id ? String(options.id) : ''
  tapId.value = options?.tapId !== undefined && options.tapId !== '' ? Number(options.tapId) : ''

  if (contractId.value) {
    await loadContractDetail(contractId.value)
  }
  await loadPackageAndSuites()
})
</script>

<style scoped lang="scss">
page {
  background: #f8f9f9;
  font-family: PingFang SC, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
.icon-svg {
  background-color: currentColor;
  -webkit-mask-size: cover;
  mask-size: cover;
}
.icon-x-circle {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cline x1='15' x2='9' y1='9' y2='15'/%3E%3Cline x1='9' x2='15' y1='9' y2='15'/%3E%3C/svg%3E");
}
.min-h-screen {
  min-height: 100vh;
}
.bg-gradient-wrapper {
  background: linear-gradient(
    to bottom right,
    #f8fafc,
    rgba(239, 246, 255, 0.3),
    rgba(238, 242, 255, 0.4)
  );
  padding-bottom: 200rpx;
  padding-top: 24rpx;
}
.form-card {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(4px);
  border-radius: 32rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin: 0 32rpx;
  padding: 0 32rpx;
}
.form_group {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 0;
  border-bottom: 2rpx solid #f3f4f6;
}
.form_group:last-child {
  border-bottom: none;
}
.form_con {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.form_label {
  font-size: 28rpx;
  font-weight: 500;
  color: #374151;
}
.form_input {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  margin-left: 32rpx;
}
.multi-col {
  flex-direction: column;
  align-items: flex-end;
  gap: 6rpx;
}
.weui-input {
  width: 100%;
  height: 44rpx;
  line-height: 44rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #6b7280;
  text-align: right;
}
.btn-area {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx 68rpx;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-top: 2rpx solid #f3f4f6;
  z-index: 90;
}
.btn_class {
  background: linear-gradient(to right, #3b82f6, #2563eb);
  color: #fff;
  border-radius: 9999px;
  font-size: 32rpx;
  font-weight: 600;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 16rpx rgba(59, 130, 246, 0.25);
  border: none;
  width: 100%;
  margin: 0;
}
.btn_class::after {
  display: none;
}
.pop_model {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pop_main {
  background: #fff;
  border-radius: 40rpx;
  width: 600rpx;
  padding: 48rpx 48rpx 32rpx;
  box-shadow: 0 40rpx 80rpx rgba(0, 0, 0, 0.1);
}
.pop_header {
  text-align: center;
  margin-bottom: 32rpx;
}
.pop_title {
  font-size: 36rpx;
  font-weight: 700;
  color: #111827;
}
.pop_desc {
  font-size: 28rpx;
  color: #6b7280;
  text-align: center;
}
.mt-3 {
  margin-top: 24rpx;
}
.mt-6 {
  margin-top: 48rpx;
  margin-bottom: 24rpx;
}
.text-center {
  text-align: center;
}
.input_wrapper {
  background: #f9fafb;
  border: 2rpx solid #e5e7eb;
  border-radius: 24rpx;
  padding: 20rpx 32rpx;
  display: flex;
  align-items: center;
  margin: 32rpx 0 48rpx;
}
.input_pop {
  flex: 1;
  height: 48rpx;
  line-height: 48rpx;
  font-size: 32rpx;
  color: #111827;
}
.clear-input-btn {
  padding: 8rpx;
  margin-left: 16rpx;
}
.clear-input-btn .icon-svg {
  width: 36rpx;
  height: 36rpx;
  color: #9ca3af;
}
.pop_footer_btns {
  display: flex;
  gap: 24rpx;
  margin-top: 16rpx;
}
.pop-btn {
  flex: 1;
  padding: 24rpx 0;
  border-radius: 9999px;
  font-size: 32rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
}
.pop-btn::after {
  display: none;
}
.btn-cancel {
  background: #f3f4f6;
  color: #4b5563;
}
.btn-confirm {
  background: linear-gradient(to right, #3b82f6, #2563eb);
  color: #fff;
}
.multi-path-text {
  font-size: 28rpx;
  font-weight: 700;
  color: #3b82f6;
  letter-spacing: 1rpx;
  text-align: right;
}
.multi-tag {
  font-size: 20rpx;
  font-weight: 600;
  color: #6366f1;
  background: rgba(99, 102, 241, 0.08);
  border: 1rpx solid rgba(99, 102, 241, 0.25);
  border-radius: 10rpx;
  padding: 2rpx 12rpx;
  line-height: 1.6;
}
.multi-stage-list {
  margin: 0 0 8rpx;
  background: rgba(239, 246, 255, 0.55);
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  border: 1rpx solid rgba(147, 197, 253, 0.4);
}
.multi-stage-title {
  font-size: 22rpx;
  font-weight: 600;
  color: #3b82f6;
  letter-spacing: 2rpx;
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
  white-space: nowrap;
  flex-shrink: 0;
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
  line-height: 1.3;
}
.stage-date {
  font-size: 22rpx;
  color: #6b7280;
  line-height: 1.3;
}
</style>
