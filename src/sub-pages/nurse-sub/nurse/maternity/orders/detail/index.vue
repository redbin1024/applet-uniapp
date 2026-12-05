<template>
  <view class="page-shell">
    <view v-if="order" class="page-content detail-content">
      <!-- 状态进度条 -->
      <view class="page-hero">
        <view class="hero-eyebrow">{{ ORDER_STATUS_TEXT[order.status] || order.status }}</view>
        <view class="hero-title">订单号 {{ order.orderNo || order.id }}</view>
        <view v-if="order.status !== 'cancelled'" class="steps-row">
          <view
            v-for="(step, idx) in steps"
            :key="step"
            class="step-item"
            :class="{ done: idx <= activeStep }"
          >
            <view class="step-dot">{{ idx <= activeStep ? '✓' : idx + 1 }}</view>
            <text class="step-text">{{ step }}</text>
          </view>
        </view>
      </view>

      <!-- 客户与订单信息 -->
      <view class="section-card">
        <view class="card-title">订单信息</view>
        <view class="kv-row">
          <text class="kv-label">客户姓名</text>
          <text class="kv-val">{{ order.customerName }}</text>
        </view>
        <view class="kv-row" @tap="callPhone(order.customerPhone)">
          <text class="kv-label">联系电话</text>
          <text class="kv-val link">{{ order.customerPhone || '--' }}</text>
        </view>
        <view class="kv-row">
          <text class="kv-label">上门地址</text>
          <text class="kv-val">{{ order.address || '--' }}</text>
        </view>
        <view class="kv-row">
          <text class="kv-label">服务套餐</text>
          <text class="kv-val">{{ order.packageName || '--' }}</text>
        </view>
        <view class="kv-row">
          <text class="kv-label">服务时间</text>
          <text class="kv-val">{{ order.startDate }} ~ {{ order.endDate }}</text>
        </view>
        <view class="kv-row">
          <text class="kv-label">订单金额</text>
          <text class="kv-val amount">¥{{ order.amount }}</text>
        </view>
        <view class="kv-row">
          <text class="kv-label">下单时间</text>
          <text class="kv-val">{{ order.createdAt || '--' }}</text>
        </view>
        <view v-if="order.remark" class="kv-row no-border">
          <text class="kv-label">备注信息</text>
          <text class="kv-val">{{ order.remark }}</text>
        </view>
      </view>

      <!-- 指派月嫂卡片 -->
      <view v-if="nurse" class="section-card">
        <view class="card-title">指派月嫂</view>
        <view class="nurse-row">
          <image v-if="nurse.avatar" :src="nurse.avatar" mode="aspectFill" class="nurse-avatar" />
          <view class="nurse-info">
            <view class="nurse-name">{{ nurse.name }} · ⭐{{ nurse.rating }}星</view>
            <view class="nurse-sub" @tap="callPhone(nurse.phone)">
              📞 {{ nurse.phone || '--' }} · {{ nurse.area }}
            </view>
          </view>
        </view>
      </view>

      <!-- 服务日志 -->
      <view class="section-card">
        <view class="card-title-row">
          <text class="card-title">服务日志（{{ logs.length }}）</text>
          <view v-if="order.status === 'in-service'" class="mini-btn" @tap="goToAddLog">
            + 添加日志
          </view>
        </view>
        <view v-if="logs.length === 0" class="empty-sub">暂无服务日志记录</view>
        <view v-for="log in logs" :key="log.id" class="log-item">
          <view class="log-head">
            <text class="log-date">{{ log.date }}</text>
            <text class="log-time">{{ log.createdAt }}</text>
          </view>
          <view class="log-content">{{ log.content }}</view>
          <view v-if="log.photos.length" class="photo-grid">
            <image
              v-for="(img, idx) in log.photos"
              :key="img + idx"
              :src="img"
              mode="aspectFill"
              class="log-photo"
              @tap="previewPhotoList(log.photos, idx)"
            />
          </view>
          <view v-if="log.remark" class="log-remark">备注：{{ log.remark }}</view>
        </view>
      </view>

      <!-- 客户评价（仅已完成展示） -->
      <view v-if="order.status === 'completed'" class="section-card">
        <view class="card-title">月嫂服务评价</view>
        <view v-if="reviews.length === 0" class="empty-sub">暂无评价</view>
        <view v-for="rev in reviews" :key="rev.id" class="review-item">
          <view class="rev-head">
            <text class="rev-user">{{ rev.nickname }}</text>
            <text class="rev-star">⭐ {{ rev.rating }}分</text>
          </view>
          <view class="rev-content">{{ rev.content }}</view>
          <view v-if="rev.photos.length" class="photo-grid">
            <image
              v-for="(img, idx) in rev.photos"
              :key="img + idx"
              :src="img"
              mode="aspectFill"
              class="log-photo"
              @tap="previewPhotoList(rev.photos, idx)"
            />
          </view>
          <view v-if="rev.reply" class="rev-reply">回复：{{ rev.reply }}</view>
          <view class="rev-time">{{ rev.createdAt }}</view>
        </view>
      </view>
    </view>

    <!-- 底部状态操作栏 -->
    <view v-if="order && showBottomActions" class="page-bottom-bar action-bar">
      <button
        v-if="order.status === 'pending'"
        class="bar-btn btn-danger"
        @tap="updateStatus('cancelled')"
      >
        取消订单
      </button>
      <button
        v-if="order.status === 'pending'"
        class="bar-btn btn-primary"
        @tap="updateStatus('confirmed')"
      >
        确认接单
      </button>
      <button
        v-if="order.status === 'confirmed'"
        class="bar-btn btn-primary"
        @tap="updateStatus('in-service')"
      >
        开始服务
      </button>
      <button
        v-if="order.status === 'in-service'"
        class="bar-btn btn-sub"
        @tap="goToAddLog"
      >
        写服务日志
      </button>
      <button
        v-if="order.status === 'in-service'"
        class="bar-btn btn-ok"
        @tap="updateStatus('completed')"
      >
        完成服务
      </button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onReachBottom, onShow } from '@dcloudio/uni-app'
import { getRawByEndpoint, keepRawId } from '../../../../api.js'
import { previewPhotoList } from '../../../../utils/fieldLabels.js'
import {
  getPageMeta,
  mapMobileNannyItem,
  mapNannyReviewItem,
  mapOrderFromBackend,
  mergePageRows,
  ORDER_STATUS_TEXT,
} from '../../shared.js'
import { useShare } from '../../../../../../composables/useShare.js'

useShare()

const steps = ['待确认', '待服务', '服务中', '已完成']

const orderId = ref('')
const order = ref(null)
const nurse = ref(null)
const logs = ref([])
const reviews = ref([])
const reviewPageNum = ref(1)
const reviewPageSize = 10
const reviewHasMore = ref(true)
const reviewLoading = ref(false)
const activeStep = ref(0)

const showBottomActions = computed(() =>
  ['pending', 'confirmed', 'in-service'].includes(order.value?.status),
)

/**
 * 加载订单详情、服务日志，并联动拉取月嫂档案与评价。
 *
 * @returns {Promise<void>}
 */
async function loadOrderDetail() {
  if (!orderId.value) return
  uni.showLoading({ title: '加载中' })
  try {
    const res = await getRawByEndpoint('nannyOrderDetail', {
      orderId: keepRawId(orderId.value),
    })
    const detail = res.data || {}
    const mapped = mapOrderFromBackend(detail)
    order.value = mapped

    const rawLogs = detail.serviceLogs || []
    logs.value = rawLogs.map((log, idx) => ({
      id: String(log.logId || idx),
      date: log.serviceDate ? String(log.serviceDate).slice(0, 10) : '',
      createdAt: log.createTime
        ? String(log.createTime).replace('T', ' ').slice(11, 16)
        : log.serviceDate
          ? String(log.serviceDate).slice(11, 16)
          : '12:00',
      content: log.serviceContent || '',
      photos: Array.isArray(log.photos) ? log.photos : [],
      remark: log.notes || '',
    }))

    const stepMap = { pending: 0, confirmed: 1, 'in-service': 2, completed: 3 }
    activeStep.value = stepMap[mapped.status] ?? 0
    reviews.value = []
    reviewPageNum.value = 1
    reviewHasMore.value = true

    if (mapped.nurseId) {
      loadNurseDetail(mapped.nurseId)
      if (mapped.status === 'completed') {
        loadReviews(true)
      }
    } else {
      nurse.value = null
    }
  } catch (err) {
    uni.showToast({ title: err?.message || '获取订单详情失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 加载指派月嫂基础档案。
 *
 * @param {string} nurseId 月嫂 ID
 * @returns {Promise<void>}
 */
async function loadNurseDetail(nurseId) {
  try {
    const res = await getRawByEndpoint('mobileNannyInfo', {
      nurseId: keepRawId(nurseId),
    })
    nurse.value = mapMobileNannyItem(res.data || {})
  } catch (err) {
    console.error('获取月嫂详情失败:', err)
  }
}

/**
 * 分页加载该月嫂的客户评价列表。
 *
 * @param {boolean} reset 是否从第一页加载
 * @returns {Promise<void>}
 */
async function loadReviews(reset) {
  if (!order.value?.nurseId || reviewLoading.value || (!reset && !reviewHasMore.value)) return
  const targetPage = reset ? 1 : reviewPageNum.value
  reviewLoading.value = true
  try {
    const payload = await getRawByEndpoint('mobileNannyReviews', {
      nurseId: keepRawId(order.value.nurseId),
      pageNum: targetPage,
      pageSize: reviewPageSize,
    })
    const meta = getPageMeta(payload)
    const incoming = meta.rows.map(mapNannyReviewItem)
    reviews.value = reset ? incoming : mergePageRows(reviews.value, incoming, 'id')
    reviewPageNum.value = targetPage + 1
    reviewHasMore.value = meta.hasMore(reviewPageSize, targetPage)
  } catch (err) {
    console.error('获取月嫂评价失败:', err)
  } finally {
    reviewLoading.value = false
  }
}

/**
 * 流转当前订单状态并重新拉取详情。
 *
 * @param {string} status 目标状态
 * @returns {Promise<void>}
 */
async function updateStatus(status) {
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
    await getRawByEndpoint(key, { orderId: keepRawId(orderId.value) })
    uni.showToast({ title: toastMap[status] || '操作成功', icon: 'success' })
    loadOrderDetail()
  } catch (err) {
    uni.showToast({ title: err?.message || '操作失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 跳转到填写服务日志页面。
 *
 * @returns {void}
 */
function goToAddLog() {
  uni.navigateTo({
    url: `/sub-pages/nurse-sub/nurse/maternity/orders/log/index?id=${keepRawId(orderId.value)}`,
  })
}

/**
 * 拨打联系电话。
 *
 * @param {string} phoneNumber 手机号
 * @returns {void}
 */
function callPhone(phoneNumber) {
  if (!phoneNumber) return
  uni.makePhoneCall({ phoneNumber })
}

onLoad((options = {}) => {
  orderId.value = keepRawId(options.id)
})

onShow(() => {
  loadOrderDetail()
})

onReachBottom(() => {
  if (order.value?.status === 'completed') {
    loadReviews(false)
  }
})
</script>

<style scoped lang="scss">
@import '../../theme.scss';

.detail-content {
  padding-bottom: 180rpx;
}

.steps-row {
  display: flex;
  justify-content: space-between;
  margin-top: 24rpx;
  position: relative;
  z-index: 1;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  flex: 1;
  opacity: 0.6;
}

.step-item.done {
  opacity: 1;
}

.step-dot {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-item.done .step-dot {
  background: #ffffff;
  color: #3f6fff;
}

.step-text {
  color: #ffffff;
  font-size: 22rpx;
}

.card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 16rpx;
}

.card-title-row .card-title {
  margin-bottom: 0;
}

.mini-btn {
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  background: #eff6ff;
  color: #3f6fff;
  font-size: 24rpx;
  font-weight: 600;
}

.kv-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
  font-size: 26rpx;
}

.kv-row.no-border {
  border-bottom: none;
}

.kv-label {
  color: #64748b;
  flex-shrink: 0;
  margin-right: 20rpx;
}

.kv-val {
  color: #0f172a;
  text-align: right;
  word-break: break-all;
}

.kv-val.link {
  color: #3f6fff;
}

.kv-val.amount {
  color: #ef4444;
  font-weight: 700;
}

.nurse-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.nurse-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 20rpx;
  background: #eff6ff;
}

.nurse-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #0f172a;
}

.nurse-sub {
  font-size: 24rpx;
  color: #64748b;
  margin-top: 8rpx;
}

.empty-sub {
  text-align: center;
  color: #94a3b8;
  font-size: 24rpx;
  padding: 28rpx 0;
}

.log-item,
.review-item {
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.log-item:last-child,
.review-item:last-child {
  border-bottom: none;
}

.log-head,
.rev-head {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #64748b;
  margin-bottom: 10rpx;
}

.log-date,
.rev-user {
  font-weight: 600;
  color: #0f172a;
}

.rev-star {
  color: #f59e0b;
  font-weight: 600;
}

.log-content,
.rev-content {
  font-size: 26rpx;
  color: #334155;
  line-height: 1.6;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12rpx;
  margin-top: 14rpx;
}

.log-photo {
  width: 100%;
  height: 160rpx;
  border-radius: 12rpx;
  background: #f1f5f9;
}

.log-remark,
.rev-reply {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #64748b;
  background: #f8fafc;
  padding: 12rpx 16rpx;
  border-radius: 12rpx;
}

.rev-time {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #94a3b8;
}

.action-bar {
  display: flex;
  gap: 16rpx;
}

.bar-btn {
  flex: 1;
  height: 84rpx;
  line-height: 84rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 700;
  border: none;
}

.bar-btn::after {
  border: none;
}

.btn-primary {
  background: linear-gradient(135deg, #3f6fff 0%, #5b88ff 100%);
  color: #ffffff;
}

.btn-ok {
  background: #10b981;
  color: #ffffff;
}

.btn-danger {
  background: #fef2f2;
  color: #ef4444;
}

.btn-sub {
  background: #eff6ff;
  color: #3f6fff;
}
</style>
