<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getMaterialRecordPage } from '../../../../api/material.js'
import { usePagination } from '../../../../composables/usePagination.js'
import { useShare } from '../../../../composables/useShare.js'
import { useSessionStore } from '../../../../stores/session.js'
import PageNavigation from '../../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const bizTypeList = [
  { name: '全部类型', value: null },
  { name: '入库（导入）', value: 1 },
  { name: '入库（手工）', value: 2 },
  { name: '出库（房间消耗）', value: 3 },
  { name: '出库（会所消耗）', value: 4 },
  { name: '盘点调整', value: 5 },
  { name: '退库', value: 6 },
]

const timeTab = ref('')
const bizIndex = ref(0)
const refreshing = ref(false)
const selectedBizType = computed(() => bizTypeList[bizIndex.value] || bizTypeList[0])

/** 根据快捷时间标签计算查询起止时间 */
function calculateTimeRange(tab) {
  if (!tab) return {}
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  if (tab === 'today') {
    const day = String(now.getDate()).padStart(2, '0')
    return {
      startTime: `${year}-${month}-${day} 00:00:00`,
      endTime: `${year}-${month}-${day} 23:59:59`,
    }
  }
  if (tab === 'month') {
    const lastDay = String(new Date(year, now.getMonth() + 1, 0).getDate()).padStart(2, '0')
    return {
      startTime: `${year}-${month}-01 00:00:00`,
      endTime: `${year}-${month}-${lastDay} 23:59:59`,
    }
  }
  return {}
}

const { items: recordList, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => {
    const params = { pageNum, pageSize, ...calculateTimeRange(timeTab.value) }
    if (selectedBizType.value.value !== null) params.bizType = selectedBizType.value.value
    return getMaterialRecordPage(params)
  },
  { pageSize: 15, key: 'id' },
)

onShow(refresh)

/** 切换全部/今天/本月时间筛选并刷新流水 */
function onTimeTabChange(tab) {
  if (timeTab.value === tab) return
  timeTab.value = tab
  refresh()
}

/** 切换业务类型筛选并刷新流水 */
function onBizTypeChange(event) {
  bizIndex.value = Number(event.detail.value) || 0
  refresh()
}

/** 下拉刷新出入库流水列表 */
async function onPullRefresh() {
  refreshing.value = true
  try {
    await refresh()
  } finally {
    refreshing.value = false
  }
}
</script>

<template>
  <view class="record-page">
    <PageNavigation title="出入库流水" back />

    <view class="filter-sticky">
      <view class="filter-row">
        <view class="time-tabs">
          <view class="time-tab-item" :class="{ active: timeTab === '' }" @tap="onTimeTabChange('')">全部</view>
          <view class="time-tab-item" :class="{ active: timeTab === 'today' }" @tap="onTimeTabChange('today')">今天</view>
          <view class="time-tab-item" :class="{ active: timeTab === 'month' }" @tap="onTimeTabChange('month')">本月</view>
        </view>

        <picker :value="bizIndex" :range="bizTypeList" range-key="name" @change="onBizTypeChange">
          <view class="biz-picker">
            <text>{{ selectedBizType.name }}</text>
            <view class="arrow-down-icon" />
          </view>
        </picker>
      </view>
    </view>

    <scroll-view
      class="record-list-scroll"
      scroll-y
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onPullRefresh"
      @scrolltolower="loadMore"
    >
      <view class="record-list">
        <view v-for="item in recordList" :key="item.id" class="record-card">
          <view class="card-top-row">
            <view class="record-no">NO.{{ item.recordNo || '--' }}</view>
            <view class="biz-type-badge" :class="'type-color-' + item.bizType">
              {{ item.bizTypeName || '未知变动' }}
            </view>
          </view>
          <view class="card-mid-row">
            <view class="mat-name-box">
              <view class="mat-name">{{ item.materialName }}</view>
              <view v-if="item.materialCode" class="mat-code">编码: {{ item.materialCode }}</view>
            </view>
            <view class="qty-badge" :class="item.direction === 1 ? 'qty-in' : 'qty-out'">
              {{ item.direction === 1 ? '+' : '-' }}{{ item.quantity }}{{ item.unit || '件' }}
            </view>
          </view>
          <view class="card-bottom-row">
            <view class="info-grid">
              <view v-if="item.roomNumber" class="info-cell">
                <text class="cell-label">出库房号：</text>
                <text class="cell-value room-highlight">{{ item.roomNumber }}房</text>
              </view>
              <view v-if="item.customerName" class="info-cell">
                <text class="cell-label">关联客户：</text>
                <text class="cell-value">{{ item.customerName }}</text>
              </view>
              <view class="info-cell">
                <text class="cell-label">操作人员：</text>
                <text class="cell-value">{{ item.operatorName || '系统' }}</text>
              </view>
              <view class="info-cell full-width">
                <text class="cell-label">发生时间：</text>
                <text class="cell-value">{{ item.occurTime || '--' }}</text>
              </view>
              <view v-if="item.remark" class="info-cell full-width">
                <text class="cell-label">出库备注：</text>
                <text class="cell-value remark-value">“{{ item.remark }}”</text>
              </view>
            </view>
          </view>
        </view>

        <view v-if="error && !loading" class="no-more" @tap="loadMore">
          <text>{{ error.message || '加载失败' }}，点击重试</text>
        </view>
        <view v-else-if="recordList.length === 0 && !loading" class="empty-box">
          <image
            class="empty-img"
            src="http://cdn.xiaodingdang1.com/2024/11/29/51a2818c5f7f43f3b10068cda58d9e90.png"
            mode="aspectFit"
          />
          <text class="empty-text">暂无相关出入库变动流水</text>
        </view>
        <view v-if="loading" class="loading-more">
          <text>加载中...</text>
        </view>
        <view v-if="!hasMore && recordList.length > 0 && !loading" class="no-more">
          <text>已经加载完所有流水 ~</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.record-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f9fc;
}

.filter-sticky {
  background-color: #ffffff;
  padding: 20rpx 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.02);
  box-sizing: border-box;
}

.filter-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20rpx;
}

.time-tabs {
  display: flex;
  background-color: #f1f5f9;
  border-radius: 16rpx;
  padding: 4rpx;
}

.time-tab-item {
  font-size: 24rpx;
  color: #64748b;
  padding: 12rpx 28rpx;
  border-radius: 12rpx;
  font-weight: 600;
}

.time-tab-item.active {
  background-color: #ffffff;
  color: #10b981;
  box-shadow: 0 2rpx 8rpx rgba(16, 185, 129, 0.1);
}

.biz-picker {
  display: flex;
  align-items: center;
  gap: 10rpx;
  background-color: #f8fafc;
  border: 1rpx solid #e2e8f0;
  padding: 12rpx 24rpx;
  border-radius: 16rpx;
  font-size: 24rpx;
  color: #475569;
  font-weight: 600;
}

.arrow-down-icon {
  width: 0;
  height: 0;
  border-left: 8rpx solid transparent;
  border-right: 8rpx solid transparent;
  border-top: 8rpx solid #64748b;
}

.record-list-scroll {
  flex: 1;
  height: 0;
}

.record-list {
  padding: 20rpx 30rpx;
  box-sizing: border-box;
}

.record-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(149, 157, 165, 0.04);
  box-sizing: border-box;
}

.card-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.record-no {
  font-size: 22rpx;
  color: #94a3b8;
  font-family: monospace;
}

.biz-type-badge {
  font-size: 20rpx;
  font-weight: 600;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.type-color-1 { color: #059669; background-color: #d1fae5; }
.type-color-2 { color: #0284c7; background-color: #e0f2fe; }
.type-color-3 { color: #ea580c; background-color: #ffedd5; }
.type-color-4 { color: #7c3aed; background-color: #f3e8ff; }
.type-color-5 { color: #4b5563; background-color: #f3f4f6; }
.type-color-6 { color: #db2777; background-color: #fce7f3; }

.card-mid-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  background-color: #f8fafc;
  padding: 20rpx;
  border-radius: 16rpx;
}

.mat-name-box {
  flex: 1;
  margin-right: 20rpx;
}

.mat-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 6rpx;
}

.mat-code {
  font-size: 20rpx;
  color: #94a3b8;
  font-family: monospace;
}

.qty-badge {
  font-size: 36rpx;
  font-weight: 700;
}

.qty-in { color: #10b981; }
.qty-out { color: #f97316; }

.card-bottom-row {
  border-top: 1rpx dashed #f1f5f9;
  padding-top: 20rpx;
}

.info-grid {
  display: flex;
  flex-wrap: wrap;
  row-gap: 12rpx;
  column-gap: 20rpx;
}

.info-cell {
  flex: 1;
  min-width: 40%;
  display: flex;
  font-size: 22rpx;
  line-height: 1.4;
}

.full-width {
  min-width: 100%;
}

.cell-label { color: #94a3b8; }
.cell-value { color: #475569; font-weight: 500; }
.room-highlight { color: #f97316; font-weight: 700; }
.remark-value { color: #64748b; font-style: italic; }

.empty-box {
  padding: 120rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.empty-img {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 24rpx;
  opacity: 0.6;
}

.empty-text {
  font-size: 26rpx;
  color: #94a3b8;
}

.loading-more,
.no-more {
  text-align: center;
  padding: 30rpx 0;
  font-size: 24rpx;
  color: #94a3b8;
}
</style>
