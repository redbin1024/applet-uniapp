<template>
  <view class="screen">
    <view v-if="!session.canViewTrajectory" class="empty">仅管理人员可查看销售轨迹</view>
    <template v-else>
      <view class="panel">
        <view class="row">
          <picker
            class="grow"
            :range="sales"
            range-key="name"
            :value="selected"
            @change="set('salesId', sales[$event.detail.value].id)"
          >
            <view class="picker">{{ sales[selected].name }} <text class="link">⌄</text></view>
          </picker>
          <text v-if="filter.customerId" class="link" @tap="set('customerId')">查看全部客资 ›</text>
        </view>
        <input
          :value="filter.keyword || ''"
          placeholder="搜索销售、客户或月子中心"
          confirm-type="search"
          @input="search($event)"
          @confirm="search($event, true)"
        />
        <view v-if="filter.customerId" class="small">
          {{ latest ? latest.centerName + ' · ' + latest.name : '当前客资' }}
        </view>
      </view>
      <view v-if="latest" class="panel">
        <view class="row">
          <text class="title">最近操作时间</text>
          <text class="small">共 {{ total }} 条</text>
        </view>
        <view class="latest-time">{{ latest.eventTime }}</view>
        <view v-for="item in rows" :key="item.id" class="event">
          <view class="row">
            <text class="actor">{{ item.actor || '员工 ' + item.actorId }}</text>
            <text class="small">{{ item.eventTime }}</text>
          </view>
          <view class="action">{{ item.action }}</view>
          <view v-if="item.detail" class="detail">{{ item.detail }}</view>
          <view v-if="!filter.customerId" class="row customer">
            <text class="grow" @tap="openInternal('lead', { id: item.customerId })">{{ item.centerName }} · {{ item.name }} ›</text>
            <text class="chip" @tap="set('customerId', item.customerId)">仅看此客资</text>
          </view>
        </view>
      </view>
      <view class="empty" @tap="load(!!rows.length)">
        {{ error ? error + ' · 点击重试' : busy ? '正在加载…' : !total ? '暂无操作记录' : rows.length < total ? '加载更多' : '已显示全部记录' }}
      </view>
    </template>
  </view>
</template>
<script setup>
import { computed } from 'vue'
import { useList } from './list.js'

const { session, filter, options, rows, total, busy, error, set, search, load, openInternal } = useList('trajectory')
const sales = computed(() => [{ name: '全部销售', id: '' }, ...options.value.sales])
const selected = computed(() => Math.max(0, sales.value.findIndex((s) => s.id == filter.salesId)))
const latest = computed(() => rows.value[0])
</script>
<style scoped src="../../styles/internal.css"></style>
<style scoped>
.picker {
  font-size: 30rpx;
  padding-bottom: 12rpx;
  font-weight: 600;
}
.latest-time {
  color: #1d5ed7;
  font-weight: 600;
  font-size: 36rpx;
  margin: 8rpx 0 36rpx;
  font-variant-numeric: tabular-nums;
}
.event {
  position: relative;
  margin-left: 10rpx;
  border-left: 2rpx solid #dbe7fa;
  padding: 0 0 36rpx 32rpx;
}
.event:last-child {
  border-color: transparent;
  padding-bottom: 0;
}
.event::before {
  content: '';
  position: absolute;
  width: 14rpx;
  height: 14rpx;
  top: 16rpx;
  left: -8rpx;
  background: #80a5e7;
  box-shadow: 0 0 0 7rpx #edf4ff;
  border-radius: 50%;
}
.event:nth-child(3)::before {
  background: #2563eb;
}
.actor {
  font-weight: 600;
  font-size: 29rpx;
  min-width: 0;
}
.small {
  flex-shrink: 0;
}
.action {
  color: #334b6b;
  margin-top: 6rpx;
}
.detail {
  background: #f5f8fc;
  color: #52637a;
  border-radius: 14rpx;
  padding: 14rpx 18rpx;
  margin-top: 10rpx;
  white-space: pre-wrap;
  font-size: 26rpx;
}
.customer .chip {
  flex-shrink: 0;
}
.customer {
  margin-top: 12rpx;
  color: #2262c9;
}
</style>
