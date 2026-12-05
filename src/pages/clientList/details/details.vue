<script setup>
import { ref, shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  getCustomerDetail,
  getCustomerFollowedLogs,
  getCustomerOrderDetail,
} from '../../../api/clientList.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const tabs = [{ name: '详情信息' }, { name: '跟进记录' }, { name: '订单详情' }]
const intentionTab = ['高意向', '中意向', '低意向']
const statusList = [
  { name: '未到店', check: false },
  { name: '到店', check: true },
]
const numList = ['一次到店', '二次到店', '三次到店', '四次到店', '五次到店']

const tabIndex = ref(0)
const customerDetail = shallowRef({})
const followedLogs = shallowRef([])
const orderDetail = shallowRef(null)

/** 加载客户基本信息详情 */
async function loadCustomerDetail(customerId) {
  try {
    customerDetail.value = await getCustomerDetail(customerId)
  } catch (err) {
    showFeedback(err?.message || '获取客户详情失败')
  }
}

/** 加载客户历史跟进记录列表 */
async function loadFollowedLogs(customerId) {
  try {
    const res = await getCustomerFollowedLogs({
      pageSize: 100,
      pageNum: 1,
      customerId,
    })
    followedLogs.value = res.rows || []
  } catch (err) {
    showFeedback(err?.message || '获取跟进记录失败')
  }
}

/** 加载客户关联的销售订单详情 */
async function loadOrderDetail(customerId) {
  try {
    orderDetail.value = await getCustomerOrderDetail(customerId)
  } catch (err) {
    console.warn('[ClientDetails] 暂无订单详情:', err?.message)
  }
}

onLoad((options = {}) => {
  if (!options.customerId) return
  loadCustomerDetail(options.customerId)
  loadFollowedLogs(options.customerId)
  loadOrderDetail(options.customerId)
})

/** 切换客户详情页顶部标签页 */
function switchTab(index) {
  tabIndex.value = index
}

/** 格式化收款方式文案 */
function formatPaymentType(type) {
  if (type === 0 || type === '0') return '定金'
  if (type === 1 || type === '1') return '合同金'
  return '--'
}
</script>

<template>
  <view class="main">
    <!-- 头部客户概览卡片 -->
    <view class="head">
      <view class="list1">
        <view class="listName">{{ customerDetail.name || '--' }}</view>
        <view class="listPhone">{{ customerDetail.tel || '--' }}</view>
        <view class="listStatus" :class="customerDetail.followerId ? 'allocated' : 'unallocated'">
          {{ customerDetail.followerId ? '已分配' : '未分配' }}
        </view>
      </view>

      <view class="meta-grid">
        <view class="meta-item">
          <text class="meta-label">渠道：</text>
          <text class="meta-value">{{ customerDetail.source || '--' }}</text>
        </view>
        <view class="meta-item">
          <text class="meta-label">客户归属：</text>
          <text class="meta-value highlight">{{ customerDetail.followerName || '--' }}</text>
        </view>
        <view class="meta-item">
          <text class="meta-label">是否有效：</text>
          <text class="meta-value" :class="customerDetail.isValid ? 'valid-yes' : 'valid-no'">
            {{ customerDetail.isValid ? '是' : '否' }}
          </text>
        </view>
        <view class="meta-item">
          <text class="meta-label">创建人：</text>
          <text class="meta-value">{{ customerDetail.createUserName || '--' }}</text>
        </view>
        <view class="meta-item meta-item-wide">
          <text class="meta-label">创建日期：</text>
          <text class="meta-value">{{ customerDetail.createTime || '--' }}</text>
        </view>
      </view>

      <view class="label">
        <view v-if="customerDetail.intentLeve === '高意向'" class="intent-tag tag-high">高意向</view>
        <view v-if="customerDetail.intentLeve === '中意向'" class="intent-tag tag-medium">中意向</view>
        <view v-if="customerDetail.intentLeve === '低意向'" class="intent-tag tag-low">低意向</view>
      </view>
    </view>

    <!-- Tab 切换栏 -->
    <view class="navBar">
      <view
        v-for="(item, idx) in tabs"
        :key="item.name"
        class="navItem"
        :class="{ active: tabIndex === idx }"
        @tap="switchTab(idx)"
      >
        <view class="navItemTitle">{{ item.name }}</view>
      </view>
    </view>

    <!-- Tab 0: 详情信息 -->
    <view v-if="tabIndex === 0" class="details">
      <view class="detailsTitle">
        <view class="detailsTitle1">姓名：</view>
        <view class="detailsTitle2">{{ customerDetail.name || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">联系方式：</view>
        <view class="detailsTitle2">{{ customerDetail.tel || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">宝妈身份证：</view>
        <view class="detailsTitle2">{{ customerDetail.idCard || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">宝妈生日：</view>
        <view class="detailsTitle2">{{ customerDetail.birthday || customerDetail.momBirthday || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">预产期：</view>
        <view class="detailsTitle2">{{ customerDetail.dueDate || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">地址：</view>
        <view class="detailsTitle2">{{ customerDetail.address || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">渠道：</view>
        <view class="detailsTitle2">{{ customerDetail.source || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">是否有效：</view>
        <view class="detailsTitle2">{{ customerDetail.isValid ? '是' : '否' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">意向度：</view>
        <view class="detailsTitle2">{{ customerDetail.intentLeve || '--' }}</view>
      </view>
      <view v-if="customerDetail.arrivedAtStoreNumber" class="detailsTitle">
        <view class="detailsTitle1">到店次数：</view>
        <view class="detailsTitle2">{{ customerDetail.arrivedAtStoreNumber || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">创建时间：</view>
        <view class="detailsTitle2">{{ customerDetail.createTime || '--' }}</view>
      </view>
      <view class="detailsTitle4">备注信息：</view>
      <view class="detailsTitle3">{{ customerDetail.notes || '--' }}</view>
    </view>

    <!-- Tab 1: 跟进记录 -->
    <view v-if="tabIndex === 1" class="record">
      <view class="title">意向度</view>
      <view class="intentionTab">
        <view
          v-for="item in intentionTab"
          :key="item"
          :class="customerDetail.intentLeve === item ? 'intentionTab1' : 'intentionTab2'"
        >
          {{ item }}
        </view>
      </view>

      <view class="title">是否到店</view>
      <view class="intentionTab">
        <view
          v-for="item in statusList"
          :key="item.name"
          :class="customerDetail.isToStore === item.check ? 'intentionTab1' : 'intentionTab2'"
        >
          {{ item.name }}
        </view>
      </view>

      <view class="intentionTab">
        <view
          v-for="item in numList"
          :key="item"
          :class="customerDetail.arrivedAtStoreNumber === item ? 'intentionTab1' : 'intentionTab2'"
        >
          {{ item }}
        </view>
      </view>

      <view class="title">客户标签</view>
      <view v-if="followedLogs.some(item => item.customerTagName)" class="intentionTab">
        <view
          v-for="(item, idx) in followedLogs"
          :key="item.id || idx"
          v-show="item.customerTagName"
          class="intentionTab1"
        >
          {{ item.customerTagName }}
        </view>
      </view>
      <view v-else class="empty-tip">暂无标签记录</view>

      <view class="title">跟进历史</view>
      <view v-if="followedLogs.length" class="timeline">
        <view v-for="(item, idx) in followedLogs" :key="item.id || idx" class="timeline-item">
          <view class="timeline-axis">
            <view class="timeline-dot" :class="{ active: idx === 0 }" />
            <view v-if="idx < followedLogs.length - 1" class="timeline-line" />
          </view>
          <view class="timeline-content">
            <view class="timeline-time">{{ item.updateTime || '--' }}</view>
            <view class="timeline-desc">{{ item.notes || '无跟进内容' }}</view>
          </view>
        </view>
      </view>
      <view v-else class="empty-tip">暂无跟进历史</view>
    </view>

    <!-- Tab 2: 订单详情 -->
    <view v-if="tabIndex === 2" class="details">
      <view class="detailsTitle">
        <view class="detailsTitle1">选择套餐：</view>
        <view class="detailsTitle2">{{ orderDetail?.mealName || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">套餐价格：</view>
        <view class="detailsTitle2">{{ orderDetail?.mealAmount ?? '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">收款方式：</view>
        <view class="detailsTitle2">{{ formatPaymentType(orderDetail?.actualPaymentType) }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">实收：</view>
        <view class="detailsTitle2">{{ orderDetail?.paymentAmount ?? '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">未收：</view>
        <view class="detailsTitle2">{{ orderDetail?.unpaidAmount ?? '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">其他收费：</view>
        <view class="detailsTitle2">{{ orderDetail?.otherAmount ?? '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">服务开始时间：</view>
        <view class="detailsTitle2">{{ orderDetail?.serviceStartDate || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">服务结束时间：</view>
        <view class="detailsTitle2">{{ orderDetail?.serviceEndDate || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">签约房型：</view>
        <view class="detailsTitle2">{{ orderDetail?.suiteName || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">签约房号：</view>
        <view class="detailsTitle2">{{ orderDetail?.roomNumber || '--' }}</view>
      </view>
      <view class="detailsTitle">
        <view class="detailsTitle1">签约时间：</view>
        <view class="detailsTitle2">{{ orderDetail?.contractSignDate || '--' }}</view>
      </view>
      <view class="detailsTitle4">备注信息：</view>
      <view class="detailsTitle3">{{ orderDetail?.contractNotes || '--' }}</view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  min-height: 100vh;
  background: var(--color-background, #ecfeff);
  padding: 24rpx;
  box-sizing: border-box;
}

.head {
  position: relative;
  background: var(--glass-bg, rgba(255, 255, 255, 0.75));
  backdrop-filter: var(--glass-blur, blur(20rpx));
  -webkit-backdrop-filter: var(--glass-blur, blur(20rpx));
  border: 1rpx solid var(--glass-border, rgba(255, 255, 255, 0.6));
  border-radius: var(--radius-lg, 28rpx);
  padding: 36rpx 32rpx;
  box-shadow: var(--shadow-md, 0 8rpx 16rpx rgba(22, 78, 99, 0.06));
  margin-bottom: 24rpx;
  overflow: hidden;
}

.list1 {
  display: flex;
  align-items: center;
  margin-bottom: 28rpx;
  padding-right: 120rpx;
  flex-wrap: wrap;
  gap: 12rpx;
}

.listName {
  color: var(--color-text, #164e63);
  font-size: 36rpx;
  font-weight: bold;
}

.listPhone {
  color: var(--color-gray-600, #475569);
  font-size: 28rpx;
  margin: 0 12rpx;
  font-weight: 500;
}

.listStatus {
  padding: 6rpx 18rpx;
  border-radius: var(--radius-sm, 8rpx);
  font-size: 22rpx;
  font-weight: bold;
  text-align: center;
}

.listStatus.allocated {
  background: rgba(16, 185, 129, 0.1);
  color: var(--color-success, #10b981);
}

.listStatus.unallocated {
  background: rgba(8, 145, 178, 0.1);
  color: var(--color-primary, #0891b2);
}

.meta-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx 0;
}

.meta-item {
  width: 50%;
  display: flex;
  align-items: center;
  font-size: 26rpx;
}

.meta-item-wide {
  width: 100%;
}

.meta-label {
  color: var(--color-gray-600, #475569);
  font-weight: 500;
}

.meta-value {
  color: var(--color-text, #164e63);
  font-weight: 600;
}

.meta-value.highlight {
  color: var(--color-primary, #0891b2);
}

.meta-value.valid-yes {
  color: var(--color-success, #10b981);
}

.meta-value.valid-no {
  color: var(--color-error, #ef4444);
}

.label {
  position: absolute;
  top: 0;
  right: 0;
}

.intent-tag {
  padding: 10rpx 24rpx;
  font-size: 22rpx;
  font-weight: bold;
  color: #ffffff;
  border-radius: 0 var(--radius-lg, 28rpx) 0 var(--radius-md, 16rpx);
}

.tag-high {
  background: linear-gradient(135deg, #f87171, #ef4444);
}

.tag-medium {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
}

.tag-low {
  background: linear-gradient(135deg, #34d399, #10b981);
}

.navBar {
  display: flex;
  justify-content: space-around;
  height: 96rpx;
  background: var(--glass-bg, rgba(255, 255, 255, 0.75));
  backdrop-filter: var(--glass-blur, blur(20rpx));
  -webkit-backdrop-filter: var(--glass-blur, blur(20rpx));
  border: 1rpx solid var(--glass-border, rgba(255, 255, 255, 0.6));
  border-radius: var(--radius-md, 16rpx);
  margin: 24rpx 0;
  box-shadow: var(--shadow-sm, 0 2rpx 4rpx rgba(22, 78, 99, 0.03));
  overflow: hidden;
}

.navItem {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 6rpx solid transparent;
  color: var(--color-gray-600, #475569);
  font-size: 28rpx;
  font-weight: 500;
  transition: all 200ms ease;
}

.navItem.active {
  color: var(--color-primary, #0891b2);
  border-bottom-color: var(--color-primary, #0891b2);
  font-weight: bold;
  background: rgba(8, 145, 178, 0.03);
}

.details {
  background: var(--glass-bg, rgba(255, 255, 255, 0.75));
  backdrop-filter: var(--glass-blur, blur(20rpx));
  -webkit-backdrop-filter: var(--glass-blur, blur(20rpx));
  border: 1rpx solid var(--glass-border, rgba(255, 255, 255, 0.6));
  border-radius: var(--radius-lg, 28rpx);
  padding: 16rpx 32rpx;
  box-shadow: var(--shadow-md, 0 8rpx 16rpx rgba(22, 78, 99, 0.06));
  margin-bottom: 24rpx;
}

.detailsTitle {
  padding: 24rpx 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx dashed rgba(22, 78, 99, 0.08);
  color: var(--color-text, #164e63);
  font-size: 28rpx;
}

.detailsTitle1 {
  color: var(--color-gray-600, #475569);
  font-weight: 500;
}

.detailsTitle2 {
  color: var(--color-text, #164e63);
  font-weight: 600;
  text-align: right;
}

.detailsTitle4 {
  padding: 28rpx 0 12rpx;
  color: var(--color-text, #164e63);
  font-size: 28rpx;
  font-weight: bold;
}

.detailsTitle3 {
  background: rgba(8, 145, 178, 0.03);
  border: 1rpx solid rgba(8, 145, 178, 0.1);
  border-radius: var(--radius-md, 16rpx);
  padding: 24rpx;
  margin: 12rpx 0 24rpx;
  font-size: 26rpx;
  color: var(--color-text, #164e63);
  line-height: 1.5;
  min-height: 120rpx;
  word-break: break-all;
}

.record {
  background: var(--glass-bg, rgba(255, 255, 255, 0.75));
  backdrop-filter: var(--glass-blur, blur(20rpx));
  -webkit-backdrop-filter: var(--glass-blur, blur(20rpx));
  border: 1rpx solid var(--glass-border, rgba(255, 255, 255, 0.6));
  border-radius: var(--radius-lg, 28rpx);
  padding: 32rpx;
  box-shadow: var(--shadow-md, 0 8rpx 16rpx rgba(22, 78, 99, 0.06));
  margin-bottom: 24rpx;
}

.record .title {
  font-size: 30rpx;
  color: var(--color-text, #164e63);
  font-weight: bold;
  margin-top: 16rpx;
  margin-bottom: 8rpx;
}

.intentionTab {
  display: flex;
  flex-wrap: wrap;
  margin: 20rpx 0;
  width: 100%;
  gap: 12rpx;
}

.intentionTab1 {
  background: linear-gradient(135deg, var(--color-primary, #0891b2), var(--color-secondary, #22d3ee));
  border-radius: var(--radius-sm, 8rpx);
  color: #ffffff;
  font-size: 26rpx;
  font-weight: bold;
  height: 68rpx;
  line-height: 68rpx;
  flex: 1;
  min-width: 200rpx;
  text-align: center;
  box-shadow: 0 4rpx 10rpx rgba(8, 145, 178, 0.2);
}

.intentionTab2 {
  background: rgba(255, 255, 255, 0.6);
  border: 1rpx solid var(--color-gray-200, #e2e8f0);
  border-radius: var(--radius-sm, 8rpx);
  color: var(--color-gray-600, #475569);
  font-size: 26rpx;
  height: 68rpx;
  line-height: 68rpx;
  flex: 1;
  min-width: 200rpx;
  text-align: center;
}

.timeline {
  margin-top: 20rpx;
}

.timeline-item {
  display: flex;
  gap: 20rpx;
}

.timeline-axis {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 28rpx;
  flex-shrink: 0;
}

.timeline-dot {
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
  background: #cbd5e1;
  margin-top: 8rpx;
}

.timeline-dot.active {
  background: #1e90ff;
  box-shadow: 0 0 0 6rpx rgba(30, 144, 255, 0.16);
}

.timeline-line {
  width: 2rpx;
  flex: 1;
  min-height: 48rpx;
  background: #e2e8f0;
  margin: 8rpx 0;
}

.timeline-content {
  flex: 1;
  padding-bottom: 28rpx;
}

.timeline-time {
  font-size: 24rpx;
  color: #64748b;
  margin-bottom: 8rpx;
}

.timeline-desc {
  font-size: 28rpx;
  color: var(--color-text, #164e63);
  line-height: 1.5;
  word-break: break-all;
}

.empty-tip {
  padding: 20rpx 0;
  font-size: 26rpx;
  color: #94a3b8;
}
</style>
