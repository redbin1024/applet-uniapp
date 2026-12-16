<template>
  <view class="screen">
    <view v-if="caption" class="panel title">{{ caption }}</view>
    <FilterBar
      orders
      :filter="filter"
      :locked="!!caption"
      :personal="session.role === 'SALES'"
      :sales="options.sales"
      :today="options.today"
      @set="set"
      @date="selectDate"
      @sales="selectSales"
      @clear="clear"
    >
      <picker :range="['全部状态', '有效', '已取消']" @change="set('canceled', statuses[$event.detail.value])">
        <view class="chip">
          {{ filter.canceled == null ? '全部状态' : Number(filter.canceled) ? '已取消' : '有效' }}
        </view>
      </picker>
    </FilterBar>
    <view class="row field">
      <text>共 {{ total }} 单</text>
      <view class="wrap">
        <text v-if="total" class="link" @tap="download('orders', filter)">导出</text>
        <text v-if="!caption" class="btn" @tap="openInternal('order')">＋ 新增订单</text>
      </view>
    </view>
    <view v-for="row in rows" :key="row.id" class="panel" @tap="openInternal('order', { id: row.id })">
      <view class="row">
        <text class="title">{{ row.centerName }}</text>
        <text class="chip" :class="{ danger: Number(row.canceled) }">
          {{ Number(row.canceled) ? '已取消' : '有效' }}
        </text>
      </view>
      <view>{{ row.name }} · {{ row.product }}</view>
      <view class="row line">
        <text class="price">{{ money(row.amount) }}</text>
        <text>{{ row.signed }}</text>
      </view>
      <view class="small">{{ row.salesName }} · {{ row.source }} · {{ row.orderNo }}</view>
    </view>
    <view class="empty" @tap="load(!!rows.length)">
      {{
        error
          ? error + ' · 重试'
          : busy
            ? '加载中…'
            : !total
              ? '暂无订单'
              : rows.length >= total
                ? '已加载全部'
                : '加载更多'
      }}
    </view>
  </view>
</template>
<script setup>
import FilterBar from './FilterBar.vue'
import { useList } from './list.js'
import { money, download } from '../../api/internal.js'
const statuses = [undefined, 0, 1]
const {
  session,
  rows,
  total,
  busy,
  error,
  caption,
  filter,
  options,
  load,
  set,
  selectSales,
  selectDate,
  clear,
  openInternal,
} = useList('orders')
</script>
<style scoped src="../../styles/internal.css"></style>
