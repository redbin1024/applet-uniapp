<template>
  <view class="order-detail-page">
    <view class="page-wrapper">
      <view class="hero-card">
        <view class="hero-avatar">{{ orderDetail.name ? orderDetail.name[0] : '?' }}</view>
        <view class="hero-info">
          <view class="hero-name">{{ orderDetail.name || '--' }}</view>
          <view class="hero-tel">{{ orderDetail.tel || '--' }}</view>
        </view>
        <view class="hero-badge" :class="orderDetail.isToStore ? 'badge-green' : 'badge-gray'">
          {{ orderDetail.isToStore ? '已到店' : '未到店' }}
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-blue"></view>
          <view class="section-title">套餐信息</view>
        </view>
        <view class="row-group">
          <view class="info-row">
            <view class="info-label">已购套餐</view>
            <view class="info-value primary">{{ orderDetail.mealName || '--' }}</view>
          </view>
          <view class="info-row">
            <view class="info-label">套餐价格</view>
            <view class="info-value money">¥ {{ orderDetail.mealAmount || '--' }}</view>
          </view>
          <view class="info-row">
            <view class="info-label">线索来源</view>
            <view class="info-value">{{ orderDetail.source || '--' }}</view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-emerald"></view>
          <view class="section-title">收款信息</view>
        </view>
        <view class="row-group">
          <view class="info-row">
            <view class="info-label">收款方式</view>
            <view class="info-value tag-text">{{ Number(orderDetail.actualPaymentType) === 0 ? '交定金' : '交合同金' }}</view>
          </view>
          <view class="info-row">
            <view class="info-label">实收金额</view>
            <view class="info-value money-green">¥ {{ orderDetail.paymentAmount || '--' }}</view>
          </view>
          <view class="info-row">
            <view class="info-label">未收金额</view>
            <view class="info-value money-red">¥ {{ orderDetail.unpaidAmount || '--' }}</view>
          </view>
          <view v-if="orderDetail.otherAmount" class="info-row">
            <view class="info-label">其他收费</view>
            <view class="info-value">¥ {{ orderDetail.otherAmount }}</view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-purple"></view>
          <view class="section-title">入住信息</view>
        </view>
        <view class="row-group">
          <view v-if="roomAssignments.length <= 1" class="info-row">
            <view class="info-label">入住房号</view>
            <view class="info-value room-no">{{ orderDetail.roomNumber || '--' }}</view>
          </view>

          <view v-else>
            <view class="info-row">
              <view class="info-label">入住房号</view>
              <view class="info-value multi-col">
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

          <view class="divider-thin"></view>
          <view class="date-block">
            <view class="date-col">
              <view class="date-label">服务开始</view>
              <view class="date-value">{{ orderDetail.serviceStartDate || '--' }}</view>
            </view>
            <view class="date-arrow-icon">→</view>
            <view class="date-col">
              <view class="date-label">服务结束</view>
              <view class="date-value">{{ orderDetail.serviceEndDate || '--' }}</view>
            </view>
          </view>
          <view class="info-row">
            <view class="info-label">签约时间</view>
            <view class="info-value">{{ orderDetail.contractSignDate || '--' }}</view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <view class="section-dot dot-rose"></view>
          <view class="section-title">个人信息</view>
        </view>
        <view class="row-group">
          <view class="info-row">
            <view class="info-label">宝妈生日</view>
            <view class="info-value">{{ orderDetail.momBirthday || '--' }}</view>
          </view>
          <view class="info-row">
            <view class="info-label">预产期</view>
            <view class="info-value">{{ orderDetail.dueDate || '--' }}</view>
          </view>
          <view class="info-row">
            <view class="info-label">客资录入时间</view>
            <view class="info-value">{{ entryTimeShow || '--' }}</view>
          </view>
        </view>
      </view>

      <view v-if="orderDetail.contractNotes" class="section-card">
        <view class="section-header">
          <view class="section-dot dot-amber"></view>
          <view class="section-title">签约备注</view>
        </view>
        <view class="notes-box">{{ orderDetail.contractNotes }}</view>
      </view>

      <view v-if="roomId && materialConsumeList.length" class="section-card">
        <view class="section-header">
          <view class="section-dot dot-orange"></view>
          <view class="section-title">房间物料消耗</view>
        </view>
        <view class="row-group">
          <view class="consume-table-header">
            <view class="col-name">物料名称</view>
            <view class="col-qty">消耗数量</view>
            <view class="col-amt">消耗金额</view>
          </view>
          <view v-for="(item, index) in materialConsumeList" :key="item.materialId || index" class="consume-item">
            <view class="col-name consume-name">{{ item.materialName }}</view>
            <view class="col-qty consume-qty">{{ item.totalQuantity }} {{ item.unit }}</view>
            <view class="col-amt consume-amt">¥{{ item.totalAmount }}</view>
          </view>
        </view>
      </view>

      <view class="bottom-spacer"></view>
    </view>

    <view class="btn-area">
      <button class="btn_class" @tap="openEditOrder">修改信息</button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { fetchMaterialStatsRoom, fetchOrderDetail } from '../api.js'

useShare()

const customerId = ref('')
const orderDetail = ref({})
const roomId = ref('')
const materialConsumeList = ref([])

const roomAssignments = computed(() => orderDetail.value.roomAssignments || [])
const roomPathText = computed(() => roomAssignments.value.map(s => s.roomNumber || '?').join(' → '))
const entryTimeShow = computed(() => {
  const raw = orderDetail.value.entryTime || orderDetail.value.createTime || ''
  return raw ? String(raw).substring(0, 10) : ''
})

/**
 * 加载订单详情并在存在房间 ID 时同步拉取房间物料消耗统计。
 *
 * @param {string} id 客户 ID
 */
async function loadOrderDetail(id) {
  if (!id) return
  try {
    const detail = await fetchOrderDetail(id)
    orderDetail.value = detail
    roomId.value = detail.roomId || ''
    if (detail.roomId) {
      loadMaterialConsume(detail.roomId)
    }
  } catch (error) {
    uni.showToast({ title: error?.message || '获取订单详情失败', icon: 'none' })
  }
}

/**
 * 加载指定房间的物料消耗列表。
 *
 * @param {string | number} targetRoomId 房间 ID
 */
async function loadMaterialConsume(targetRoomId) {
  try {
    const data = await fetchMaterialStatsRoom(targetRoomId)
    const rows = Array.isArray(data) ? data : []
    materialConsumeList.value = rows.map(item => ({
      ...item,
      totalAmount: parseFloat(item.totalAmount || 0).toFixed(2),
    }))
  } catch {}
}

/**
 * 跳转至订单信息编辑页。
 */
function openEditOrder() {
  uni.navigateTo({ url: `/sub-pages/guest-capital-sub/orderDetil/orderDetil?customerId=${customerId.value}` })
}

onLoad(options => {
  customerId.value = options?.customerId || ''
  loadOrderDetail(customerId.value)
})
</script>

<style scoped>
.order-detail-page {
  min-height: 100vh;
  background: linear-gradient(160deg, #f8fafd 0%, #eef3ff 100%);
  color: #1f2937;
}

.page-wrapper {
  padding: 24rpx 24rpx 0;
}

.hero-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  border-radius: 28rpx;
  padding: 32rpx 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 16rpx 40rpx rgba(59, 130, 246, 0.28);
}

.hero-avatar {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  border: 3rpx solid rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  flex-shrink: 0;
}

.hero-info {
  flex: 1;
}

.hero-name {
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 6rpx;
}

.hero-tel {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.78);
}

.hero-badge {
  font-size: 22rpx;
  font-weight: 600;
  border-radius: 100rpx;
  padding: 8rpx 20rpx;
  flex-shrink: 0;
}

.badge-green {
  background: rgba(52, 211, 153, 0.2);
  color: #a7f3d0;
  border: 1rpx solid rgba(52, 211, 153, 0.4);
}

.badge-gray {
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.75);
  border: 1rpx solid rgba(255, 255, 255, 0.2);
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
  margin-bottom: 24rpx;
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

.dot-orange {
  background: #f97316;
}

.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1f2937;
}

.row-group {
  display: flex;
  flex-direction: column;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f3f4f6;
}

.info-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.info-label {
  font-size: 27rpx;
  color: #6b7280;
  font-weight: 500;
  flex-shrink: 0;
}

.info-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
  text-align: right;
  flex: 1;
  margin-left: 24rpx;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8rpx;
}

.multi-col {
  flex-direction: column;
  align-items: flex-end;
}

.info-value.primary {
  color: #3b82f6;
}

.info-value.money {
  color: #1d4ed8;
}

.info-value.money-green {
  color: #059669;
}

.info-value.money-red {
  color: #dc2626;
}

.info-value.room-no {
  flex: none;
  background: linear-gradient(135deg, #eff6ff, #eef2ff);
  padding: 6rpx 20rpx;
  border-radius: 100rpx;
  border: 1rpx solid #c7d2fe;
  color: #4338ca;
  font-weight: 700;
}

.info-value.tag-text {
  flex: none;
  background: #f0fdf4;
  border: 1rpx solid #bbf7d0;
  color: #15803d;
  padding: 4rpx 16rpx;
  border-radius: 100rpx;
  font-size: 24rpx;
}

.divider-thin {
  height: 1rpx;
  background: #f3f4f6;
  margin: 4rpx 0;
}

.date-block {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f3f4f6;
}

.date-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.date-label {
  font-size: 22rpx;
  color: #9ca3af;
}

.date-value {
  font-size: 26rpx;
  font-weight: 700;
  color: #1f2937;
}

.date-arrow-icon {
  font-size: 28rpx;
  color: #94a3b8;
  padding: 0 16rpx;
}

.notes-box {
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  font-size: 26rpx;
  color: #4b5563;
  line-height: 1.8;
  min-height: 120rpx;
  white-space: pre-wrap;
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

.consume-table-header {
  display: flex;
  font-size: 24rpx;
  color: #94a3b8;
  padding-bottom: 12rpx;
  border-bottom: 1rpx solid #f1f5f9;
  margin-bottom: 12rpx;
}

.consume-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  font-size: 26rpx;
  border-bottom: 1rpx dashed #f8fafc;
}

.col-name {
  flex: 2;
}

.col-qty {
  flex: 1;
  text-align: center;
}

.col-amt {
  flex: 1;
  text-align: right;
}

.consume-name {
  color: #1e293b;
  font-weight: 500;
}

.consume-qty {
  color: #475569;
}

.consume-amt {
  color: #ef4444;
  font-weight: 600;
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
