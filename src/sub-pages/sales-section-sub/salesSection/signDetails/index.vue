<template>
  <PageNavigation :background="bgColor" :color="wzColor" title="签约详情" :back="true" />
  <view class="main">
    <view class="basicInformation">
      <view class="title">基础信息</view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">姓名</view>
        <view class="list_2">{{ contractDetail.customerName || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">宝妈生日</view>
        <view class="list_2">{{ contractDetail.momBirthday || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list" @tap="handlePhoneCall">
        <view class="list_1">联系方式</view>
        <view class="list_2">{{ contractDetail.tel || '--' }}</view>
      </view>
    </view>

    <view class="basicInformation">
      <view class="title">详细信息</view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">线索来源</view>
        <view class="list_2">{{ contractDetail.source || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">是否到店</view>
        <view class="list_2">{{ contractDetail.isArrivedAtStore ? '是' : '否' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">已购套餐</view>
        <view class="list_2">{{ contractDetail.packageName || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">套餐价格</view>
        <view class="list_2">{{ contractDetail.mealPrice ?? '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">收款方式</view>
        <view class="list_2">{{ contractDetail.paymentMethod || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">实收</view>
        <view class="list_2">{{ contractDetail.paymentAmount ?? '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">未收</view>
        <view class="list_2">{{ contractDetail.unpaidAmount ?? '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">其他收费</view>
        <view class="list_2">{{ contractDetail.otherAmount ?? '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">入住房号</view>
        <view class="list_2">{{ contractDetail.roomNumber || '--' }}</view>
      </view>
    </view>

    <view class="basicInformation">
      <view class="title">签约详情</view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">服务开始时间</view>
        <view class="list_2">{{ contractDetail.serviceStartDate || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">服务结束时间</view>
        <view class="list_2">{{ contractDetail.serviceEndDate || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list_1">签约时间</view>
        <view class="list_2">{{ contractDetail.contractSignDate || '--' }}</view>
      </view>
    </view>

    <view class="basicInformation">
      <view class="title">签约备注</view>
      <textarea
        class="notes-textarea"
        :value="contractDetail.contractNotes || ''"
        maxlength="1000"
        disabled
        placeholder="这是一条签约备注"
      />
    </view>

    <view v-if="customerContractId && materialConsumeList.length > 0" class="basicInformation">
      <view class="title">合同物料消耗</view>
      <view class="fgx"></view>
      <view class="material-table">
        <view class="material-header">
          <view class="col-name">物料名称</view>
          <view class="col-qty">消耗数量</view>
          <view class="col-amount">消耗金额</view>
        </view>
        <view v-for="(item, index) in materialConsumeList" :key="item.materialId || index" class="material-row">
          <view class="material-name">{{ item.materialName }}</view>
          <view class="material-qty">{{ item.totalQuantity }} {{ item.unit }}</view>
          <view class="material-amount">¥{{ item.totalAmount }}</view>
        </view>
      </view>
    </view>

    <view class="blank"></view>
  </view>

  <view v-if="showBtn && justsee === 0" class="btn" @tap="handleCancelOrder">取消订单</view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onPageScroll } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import {
  fetchContractDetail,
  fetchMaterialStatsContract,
  cancelContractOrder,
} from '../../api.js'

const bgColor = ref('')
const wzColor = ref('#333333')
const contractDetail = ref({})
const showBtn = ref(false)
const justsee = ref(0)
const customerContractId = ref('')
const materialConsumeList = ref([])

/**
 * 加载合同对应的物料消耗列表。
 *
 * @param {string} contractId 合同 ID
 * @returns {Promise<void>}
 */
async function loadContractMaterialConsume(contractId) {
  try {
    const list = await fetchMaterialStatsContract(contractId)
    materialConsumeList.value = (Array.isArray(list) ? list : []).map((item) => ({
      ...item,
      totalAmount: parseFloat(item.totalAmount || 0).toFixed(2),
    }))
  } catch (err) {
    // 物料消耗非必填项，静默忽略
  }
}

/**
 * 加载合同详情数据。
 *
 * @param {string} id 合同 ID
 * @returns {Promise<void>}
 */
async function loadContractDetail(id) {
  if (!id) return
  try {
    const data = await fetchContractDetail(id)
    contractDetail.value = data
    showBtn.value = data.actualPaymentType !== 3
    customerContractId.value = String(id)
    loadContractMaterialConsume(id)
  } catch (err) {
    uni.showToast({ title: err?.message || '获取合同详情失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 拨打客户电话。
 *
 * @returns {void}
 */
function handlePhoneCall() {
  if (!contractDetail.value.tel) return
  uni.makePhoneCall({ phoneNumber: String(contractDetail.value.tel) })
}

/**
 * 确认并取消当前合同订单。
 *
 * @returns {void}
 */
function handleCancelOrder() {
  const id = contractDetail.value.id || customerContractId.value
  if (!id) return
  uni.showModal({
    title: '提示',
    content: '确定取消该订单吗?',
    success: async (res) => {
      if (!res.confirm) return
      try {
        await cancelContractOrder(id)
        uni.showToast({ title: '取消成功', icon: 'none', duration: 2000 })
        setTimeout(() => {
          uni.navigateBack({ delta: 1 })
        }, 2000)
      } catch (err) {
        uni.showToast({ title: err?.message || '取消失败', icon: 'none', duration: 2000 })
      }
    },
  })
}

onLoad((options = {}) => {
  if (options.justsee !== undefined) {
    justsee.value = Number(options.justsee) || 0
  }
  loadContractDetail(options.id)
})

onPageScroll((e) => {
  if (e.scrollTop > 0) {
    bgColor.value = '#ffffff'
    wzColor.value = '#111827'
  } else if (e.scrollTop < 2) {
    bgColor.value = ''
    wzColor.value = '#333333'
  }
})
</script>

<style lang="scss" scoped>
.main {
  min-height: 100vh;
  background: #f4f7fc;
  padding: 32rpx 24rpx 0;
  box-sizing: border-box;
}

.basicInformation {
  background: rgba(255, 255, 255, 0.92);
  border: 1rpx solid rgba(255, 255, 255, 0.95);
  border-radius: 28rpx;
  padding: 30rpx 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 6rpx 24rpx rgba(15, 23, 42, 0.05);
}

.title {
  color: #1e293b;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 24rpx;
}

.fgx {
  background: rgba(22, 78, 99, 0.06);
  height: 2rpx;
}

.list {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 28rpx;
  margin: 24rpx 0;
}

.list_1 {
  color: #64748b;
  font-weight: 500;
}

.list_2 {
  color: #1e293b;
  font-weight: 600;
}

.notes-textarea {
  padding: 24rpx;
  background: #f8fafc;
  border: 1rpx solid rgba(8, 145, 178, 0.15);
  border-radius: 16rpx;
  width: 100%;
  box-sizing: border-box;
  font-size: 26rpx;
  color: #1e293b;
  min-height: 160rpx;
}

.material-table {
  padding-top: 20rpx;
}

.material-header {
  display: flex;
  font-size: 24rpx;
  color: #94a3b8;
  padding-bottom: 12rpx;
  border-bottom: 2rpx solid rgba(22, 78, 99, 0.06);
  margin-bottom: 12rpx;
}

.material-row {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  font-size: 26rpx;
  border-bottom: 1rpx dashed rgba(22, 78, 99, 0.06);
}

.col-name,
.material-name {
  flex: 2;
}

.col-qty,
.material-qty {
  flex: 1;
  text-align: center;
}

.col-amount,
.material-amount {
  flex: 1;
  text-align: right;
}

.material-name {
  color: #1e293b;
  font-weight: 600;
}

.material-qty {
  color: #64748b;
}

.material-amount {
  color: #ef4444;
  font-weight: bold;
}

.btn {
  position: fixed;
  bottom: calc(32rpx + env(safe-area-inset-bottom));
  left: 32rpx;
  right: 32rpx;
  height: 88rpx;
  text-align: center;
  line-height: 88rpx;
  border-radius: 100rpx;
  background: linear-gradient(135deg, #ef4444, #f87171);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: bold;
  box-shadow: 0 8rpx 20rpx rgba(239, 68, 68, 0.25);
  z-index: 10;
}

.blank {
  height: 180rpx;
}
</style>
