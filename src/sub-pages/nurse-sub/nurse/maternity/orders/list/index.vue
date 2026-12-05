<template>
  <view class="page-shell">
    <view class="page-content">
      <view class="toolbar-card">
        <view class="search-bar">
          <text class="search-icon">🔍</text>
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="搜索客户姓名、手机号或订单号"
          />
          <text v-if="searchQuery" class="search-clear" @tap="searchQuery = ''">✕</text>
        </view>
        <view class="filter-tabs">
          <view
            v-for="tab in statusTabs"
            :key="tab.value"
            class="filter-tab"
            :class="{ active: statusFilter === tab.value }"
            @tap="changeTab(tab.value)"
          >
            {{ tab.label }}
          </view>
        </view>
      </view>

      <view class="section-heading">
        <view class="section-heading-title">月嫂订单</view>
        <view class="section-heading-desc">共 {{ total }} 笔</view>
      </view>

      <view v-if="filteredOrders.length === 0 && !loading" class="empty-box">暂无符合条件的订单</view>

      <view
        v-for="order in filteredOrders"
        :key="order.id"
        class="order-card"
        @tap="goToDetail(order.id)"
      >
        <view class="order-top">
          <text class="order-no">订单号：{{ order.orderNo || order.id }}</text>
          <text class="status-pill" :class="'st-' + order.status">
            {{ ORDER_STATUS_TEXT[order.status] || order.status }}
          </text>
        </view>

        <view class="order-body">
          <view class="info-row">
            <text class="info-label">客户信息</text>
            <text class="info-val" @tap.stop="callPhone(order.customerPhone)">
              {{ order.customerName }} {{ order.customerPhone ? '· ' + order.customerPhone : '' }}
            </text>
          </view>
          <view class="info-row">
            <text class="info-label">指派月嫂</text>
            <text class="info-val">{{ order.nurseName || '待指派' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">服务套餐</text>
            <text class="info-val">{{ order.packageName || '--' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">服务周期</text>
            <text class="info-val">{{ order.startDate }} ~ {{ order.endDate }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">订单金额</text>
            <text class="info-val amount">¥{{ order.amount }}</text>
          </view>
        </view>

        <view class="order-actions" @tap.stop>
          <view
            v-if="order.status === 'pending'"
            class="act-btn btn-danger"
            @tap="updateStatus(order.id, 'cancelled')"
          >
            取消订单
          </view>
          <view
            v-if="order.status === 'pending'"
            class="act-btn btn-primary"
            @tap="updateStatus(order.id, 'confirmed')"
          >
            确认接单
          </view>
          <view
            v-if="order.status === 'confirmed'"
            class="act-btn btn-primary"
            @tap="updateStatus(order.id, 'in-service')"
          >
            开始服务
          </view>
          <view
            v-if="order.status === 'in-service'"
            class="act-btn btn-ok"
            @tap="updateStatus(order.id, 'completed')"
          >
            完成服务
          </view>
          <view class="act-btn" @tap="goToDetail(order.id)">查看详情</view>
        </view>
      </view>

      <view v-if="loadingMore" class="load-more-tip">加载更多中...</view>
      <view v-else-if="!hasMore && orders.length > 0" class="load-more-tip">没有更多了</view>
    </view>

    <view class="floating-add-btn" @tap="goToAdd">+</view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { getRawByEndpoint, keepRawId } from '../../../../api.js'
import {
  buildOrderPageQuery,
  getPageMeta,
  mapOrderFromBackend,
  mergePageRows,
  ORDER_STATUS_TEXT,
} from '../../shared.js'
import { useShare } from '../../../../../../composables/useShare.js'

useShare()

const statusTabs = [
  { label: '全部', value: 'all' },
  { label: '待确认', value: 'pending' },
  { label: '待服务', value: 'confirmed' },
  { label: '服务中', value: 'in-service' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
]

const searchQuery = ref('')
const statusFilter = ref('all')
const orders = ref([])
const pageNum = ref(1)
const pageSize = 10
const total = ref(0)
const hasMore = ref(true)
const loading = ref(false)
const loadingMore = ref(false)

const filteredOrders = computed(() => {
  const keyword = searchQuery.value.trim()
  return orders.value.filter(
    (order) =>
      !keyword ||
      (order.customerName && order.customerName.includes(keyword)) ||
      (order.customerPhone && order.customerPhone.includes(keyword)) ||
      (order.orderNo && order.orderNo.includes(keyword)),
  )
})

/**
 * 分页加载上门月嫂订单列表。
 *
 * @param {boolean} reset 是否重置分页从第一页加载
 * @returns {Promise<void>}
 */
async function loadOrders(reset) {
  if (loading.value || (!reset && !hasMore.value)) return
  const targetPage = reset ? 1 : pageNum.value
  loading.value = true
  loadingMore.value = !reset
  if (reset) uni.showLoading({ title: '加载中' })
  try {
    const payload = await getRawByEndpoint(
      'nannyOrderPage',
      buildOrderPageQuery(targetPage, pageSize, statusFilter.value),
    )
    const meta = getPageMeta(payload)
    const incoming = meta.rows.map(mapOrderFromBackend)
    orders.value = reset ? incoming : mergePageRows(orders.value, incoming, 'id')
    total.value = meta.total
    pageNum.value = targetPage + 1
    hasMore.value = meta.hasMore(pageSize, targetPage)
  } catch (err) {
    uni.showToast({ title: err?.message || '获取订单列表失败', icon: 'none' })
  } finally {
    if (reset) uni.hideLoading()
    loading.value = false
    loadingMore.value = false
  }
}

/**
 * 重置分页状态并刷新订单列表。
 *
 * @returns {void}
 */
function resetAndLoad() {
  orders.value = []
  pageNum.value = 1
  total.value = 0
  hasMore.value = true
  loadOrders(true)
}

/**
 * 切换订单状态筛选标签。
 *
 * @param {string} value 筛选状态值
 * @returns {void}
 */
function changeTab(value) {
  statusFilter.value = value
  resetAndLoad()
}

/**
 * 执行订单状态流转（确认、取消、开始服务、完成服务）。
 *
 * @param {string} orderId 订单 ID
 * @param {string} status 目标状态
 * @returns {Promise<void>}
 */
async function updateStatus(orderId, status) {
  const endpointMap = {
    confirmed: 'nannyOrderConfirm',
    cancelled: 'nannyOrderCancel',
    'in-service': 'nannyOrderStartService',
    completed: 'nannyOrderComplete',
  }
  const toastMap = {
    confirmed: '订单已确认',
    cancelled: '订单已取消',
    'in-service': '已开始服务',
    completed: '服务已完成',
  }
  const key = endpointMap[status]
  if (!key) return
  uni.showLoading({ title: '处理中' })
  try {
    await getRawByEndpoint(key, { orderId: keepRawId(orderId) })
    uni.showToast({ title: toastMap[status] || '操作成功', icon: 'success' })
    resetAndLoad()
  } catch (err) {
    uni.showToast({ title: err?.message || '操作失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 跳转到订单详情页。
 *
 * @param {string} id 订单 ID
 * @returns {void}
 */
function goToDetail(id) {
  uni.navigateTo({
    url: `/sub-pages/nurse-sub/nurse/maternity/orders/detail/index?id=${keepRawId(id)}`,
  })
}

/**
 * 跳转到新增订单页。
 *
 * @returns {void}
 */
function goToAdd() {
  uni.navigateTo({
    url: '/sub-pages/nurse-sub/nurse/maternity/orders/new/index',
  })
}

/**
 * 拨打客户联系电话。
 *
 * @param {string} phoneNumber 手机号
 * @returns {void}
 */
function callPhone(phoneNumber) {
  if (!phoneNumber) return
  uni.makePhoneCall({ phoneNumber })
}

onShow(() => {
  resetAndLoad()
})

onReachBottom(() => {
  loadOrders(false)
})
</script>

<style scoped lang="scss">
@import '../../theme.scss';

.search-icon {
  font-size: 28rpx;
}

.order-card {
  background: #ffffff;
  border-radius: 28rpx;
  padding: 26rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.05);
  border: 1rpx solid rgba(226, 232, 240, 0.9);
}

.order-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f1f5f9;
}

.order-no {
  font-size: 24rpx;
  color: #64748b;
}

.status-pill {
  font-size: 22rpx;
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  font-weight: 600;
}

.st-pending {
  background: #fffbeb;
  color: #d97706;
}

.st-confirmed {
  background: #eff6ff;
  color: #2563eb;
}

.st-in-service {
  background: #ecfeff;
  color: #0891b2;
}

.st-completed {
  background: #ecfdf5;
  color: #059669;
}

.st-cancelled {
  background: #f1f5f9;
  color: #64748b;
}

.order-body {
  padding: 16rpx 0;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: 26rpx;
}

.info-label {
  color: #64748b;
}

.info-val {
  color: #0f172a;
  font-weight: 500;
}

.info-val.amount {
  color: #ef4444;
  font-weight: 700;
}

.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 14rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f1f5f9;
}

.act-btn {
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 600;
  background: #f1f5f9;
  color: #334155;
}

.btn-primary {
  background: #eff6ff;
  color: #2563eb;
}

.btn-ok {
  background: #ecfdf5;
  color: #059669;
}

.btn-danger {
  background: #fef2f2;
  color: #ef4444;
}
</style>
