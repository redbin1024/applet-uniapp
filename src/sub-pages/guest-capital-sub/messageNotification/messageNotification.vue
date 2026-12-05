<template>
  <view class="page-wrap">
    <view class="main">
      <view v-for="field in displayFields" :key="field.label">
        <view class="listTitle">
          <view class="listTitle1">{{ field.label }}</view>
          <view class="listTitle2">{{ field.value }}</view>
        </view>
        <view class="fgx"></view>
      </view>
      <view class="blank"></view>
    </view>
    <view v-if="showCancelBtn" class="btn" @tap="confirmCancelOrder">取消订单</view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { cancelContractOrder, fetchContractDetail } from '../api.js'

useShare()

const contractDetail = ref({})
const showCancelBtn = ref(false)

const displayFields = computed(() => {
  const d = contractDetail.value || {}
  return [
    { label: '姓名', value: d.customerName || '--' },
    { label: '联系方式', value: d.tel || '--' },
    { label: '已购套餐', value: d.packageName || '--' },
    { label: '套餐价格', value: d.mealPrice ?? '--' },
    { label: '收款方式', value: Number(d.actualPaymentType) === 0 ? '交定金' : '交合同金' },
    { label: '实收', value: d.paymentAmount ?? '--' },
    { label: '入住房号', value: d.roomNumber || '--' },
    { label: '服务开始时间', value: d.serviceStartDate || '--' },
    { label: '服务结束时间', value: d.serviceEndDate || '--' },
    { label: '签约时间', value: d.contractSignDate || '--' },
    { label: '宝妈生日', value: d.momBirthday || '--' },
    { label: '宝妈身份证', value: d.idCard || '--' },
    { label: '签约备注', value: d.contractNotes || '--' },
  ]
})

/**
 * 加载签约详情并判断是否展示取消订单按钮。
 *
 * @param {string} id 合同 ID
 */
async function loadContractDetail(id) {
  if (!id) return
  try {
    const data = await fetchContractDetail(id)
    contractDetail.value = data
    showCancelBtn.value = Number(data.actualPaymentType) !== 3
  } catch (error) {
    uni.showToast({ title: error?.message || '获取签约详情失败', icon: 'none' })
  }
}

/**
 * 弹窗确认并执行取消订单操作。
 */
function confirmCancelOrder() {
  const orderId = contractDetail.value.id
  if (!orderId) return
  uni.showModal({
    title: '提示',
    content: '确定取消该订单吗?',
    async success(res) {
      if (!res.confirm) return
      try {
        await cancelContractOrder(orderId)
        uni.showToast({ title: '取消成功', icon: 'none' })
        setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
      } catch (error) {
        uni.showToast({ title: error?.message || '取消订单失败', icon: 'none' })
      }
    },
  })
}

onLoad(options => {
  loadContractDetail(options?.id || '')
})
</script>

<style scoped>
.main {
  padding: 0 32rpx;
  min-height: 100vh;
  background: #ffffff;
}

.listTitle {
  display: flex;
  justify-content: space-between;
  padding: 24rpx 0;
  color: #333333;
  font-size: 30rpx;
  gap: 20rpx;
}

.listTitle1 {
  flex-shrink: 0;
  color: #64748b;
}

.listTitle2 {
  text-align: right;
  word-break: break-all;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
}

.btn {
  position: fixed;
  bottom: calc(30rpx + env(safe-area-inset-bottom));
  left: 5%;
  width: 90%;
  height: 80rpx;
  text-align: center;
  line-height: 80rpx;
  border-radius: 80rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 28rpx;
}

.blank {
  height: 180rpx;
}
</style>
