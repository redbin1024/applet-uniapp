<template>
  <page-meta :page-style="drawer ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="min-h-screen bg-gradient-wrapper">
    <!-- 顶部吸顶状态豆腐块 Tab -->
    <view v-if="!caption" class="tabs-container">
      <view class="tab-grid">
        <view
          v-for="(tab, index) in TAB_OPTIONS"
          :key="tab.label"
          class="tab-tile"
          :class="activeTab === index ? ['tab-active', tab.activeClass] : 'tab-inactive'"
          @tap="handleTabChange(index)"
        >
          <view class="tab-icon-box" :class="activeTab === index ? 'tab-icon-box-active' : tab.iconBgClass">
            <view class="icon-svg tab-icon" :class="tab.iconClass"></view>
          </view>
          <text class="tab-label">{{ tab.label }}</text>
        </view>
      </view>
    </view>

    <view v-if="caption" class="caption">{{ caption }}</view>
    <view class="search-bar-container">
      <view class="search-bar-inner">
        <view class="search-input-wrapper">
          <view class="icon-svg icon-search search-icon"></view>
          <input
            type="text"
            placeholder="中心、客户姓名或订单号"
            :value="filter.keyword || ''"
            class="search-input"
            confirm-type="search"
            @input="search($event)"
            @confirm="search($event, true)"
          />
        </view>
        <view v-if="!caption" class="month-filter" :class="{ 'month-filter-selected': !!date }">
          <picker
            class="month-filter-picker"
            mode="date"
            fields="month"
            :value="date"
            @change="replace(withMonth(filter, $event.detail.value))"
          >
            <view class="filter-btn">
              <text>{{ date || '时间筛选' }}</text>
            </view>
          </picker>
          <button v-if="date" class="month-filter-clear" @tap.stop="replace(withMonth(filter))">清除</button>
        </view>
      </view>
      <view class="order-tools">
        <text>共 {{ total }} 单</text>
        <text v-if="!caption" class="tool" @tap="drawer = true">{{ moreLabel }} ›</text>
        <text v-if="total" class="tool" @tap="download('orders', filter)">导出订单</text>
      </view>
    </view>

    <!-- 订单列表 -->
    <view class="order-list">
      <view v-for="(item, index) in rows" :key="item.id || index" class="order-card" @tap="detail(item)">
        <view
          class="card-header"
          :class="Number(item.canceled) ? 'bg-cancel border-cancel' : 'bg-contract border-contract'"
        >
          <view class="header-left">
            <view class="avatar" :class="Number(item.canceled) ? 'avatar-cancel' : 'avatar-contract'">
              <text class="avatar-text">{{ item.name ? item.name[0] : '' }}</text>
            </view>
            <view class="customer-info">
              <text class="customer-name">{{ item.name }}</text>
              <text class="customer-phone">{{ item.centerName }}</text>
            </view>
          </view>
          <view
            class="status-badge"
            :class="
              Number(item.canceled)
                ? 'badge-cancel border-cancel-light'
                : 'badge-contract border-contract-light'
            "
          >
            {{ Number(item.canceled) ? '已取消' : '有效签约' }}
          </view>
        </view>

        <view class="card-body">
          <view class="amount-cards-container">
            <view class="amount-card-box bg-discount full-width-card">
              <view class="amount-card-header">
                <view class="amount-card-icon bg-discount-icon">
                  <view class="icon-svg icon-wallet max-icon"></view>
                </view>
                <text class="amount-card-title">签约金额</text>
              </view>
              <view class="amount-card-body">
                <text class="amount-card-val text-discount">{{ money(item.amount) }}</text>
                <text class="stay-days-chip">{{ item.signed }}</text>
              </view>
            </view>
          </view>
          <view class="info-grid">
            <view class="info-item">
              <view class="info-icon-wrapper bg-purple-100">
                <view class="icon-svg icon-user max-icon text-purple-600"></view>
              </view>
              <view class="info-content">
                <text class="info-title">签约人</text>
                <text class="info-val">{{ item.salesName || '-' }}</text>
              </view>
            </view>
            <view class="info-item">
              <view class="info-icon-wrapper bg-blue-100">
                <view class="icon-svg icon-package text-blue-600"></view>
              </view>
              <view class="info-content">
                <text class="info-title">签约产品</text>
                <text class="info-val">{{ item.product || '-' }}</text>
              </view>
            </view>
            <view class="info-item">
              <view class="info-icon-wrapper bg-amber-100">
                <view class="icon-svg icon-user max-icon text-amber-600"></view>
              </view>
              <view class="info-content">
                <text class="info-title">签约来源</text>
                <text class="info-val">{{ item.source || '-' }}</text>
              </view>
            </view>
            <view class="info-item">
              <view class="info-icon-wrapper bg-teal-100">
                <view class="icon-svg icon-receipt max-icon text-teal-600"></view>
              </view>
              <view class="info-content">
                <text class="info-title">订单号</text>
                <text class="info-val">{{ item.orderNo || '-' }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="card-footer">
          <view class="action-btn-group">
            <view
              v-if="!session.isInternalAdmin && Number(item.canEdit) && !Number(item.canceled)"
              class="action-btn modify-btn"
              @tap.stop="detail(item, true)"
            >
              <view class="icon-svg icon-edit footer-icon"></view>
              <text>修改</text>
            </view>
          </view>
          <view class="view-detail-btn" @tap.stop="detail(item)">
            <view class="icon-svg icon-eye detail-icon"></view>
            <text>查看详情</text>
          </view>
        </view>
      </view>
    </view>

    <view class="more-data-hint" @tap="load(!!rows.length)">
      {{
        error
          ? error + ' · 点击重试'
          : busy
            ? '努力加载中....'
            : !total
              ? '暂无订单'
              : rows.length >= total
                ? '没有更多数据了'
                : '加载更多'
      }}
    </view>

    <!-- 悬浮球体：新增订单录入 -->
    <view
      v-if="!caption && !session.isInternalAdmin"
      class="add-order-fab"
      hover-class="add-order-fab-pressed"
      aria-label="新增订单录入"
      @tap="openInternal('order')"
    >
      <view class="fab-shine"></view>
      <view class="icon-svg icon-plus fab-plus-icon"></view>
      <text class="fab-label">新增</text>
    </view>

    <FilterBar
      v-if="drawer"
      orders
      :filter="filter"
      :options="options"
      :personal="session.role === 'SALES'"
      @close="drawer = false"
      @apply="replace"
    />
  </view>
</template>
<script setup>
import { computed, ref } from 'vue'
import { useList } from './list.js'
import FilterBar from './FilterBar.vue'
import { withMonth } from './filters.js'
import { money, download } from '../../api/internal.js'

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
  replace,
  search,
  openInternal,
} = useList('orders')
const drawer = ref(false)
const date = computed(() =>
  filter.year ? filter.year + '-' + String(Number(filter.month) + 1).padStart(2, '0') : '',
)
const salesName = computed(() => options.value.sales.find((s) => s.id == filter.salesId)?.name)
const moreLabel = computed(
  () =>
    [
      salesName.value,
      filter.start && filter.start + ' 至 ' + filter.end,
      filter.queryPeriod === 0 && '本月',
      filter.queryPeriod === 2 && '当日',
    ]
      .filter(Boolean)
      .join(' · ') || '更多筛选',
)
const TAB_OPTIONS = [
  {
    key: undefined,
    label: '全部',
    activeClass: 'tab-active-all',
    iconClass: 'icon-receipt',
    iconBgClass: 'tab-icon-all',
  },
  {
    key: 0,
    label: '有效签约',
    activeClass: 'tab-active-deposit',
    iconClass: 'icon-check-circle',
    iconBgClass: 'tab-icon-deposit',
  },
  {
    key: 1,
    label: '已取消',
    activeClass: 'tab-active-contract',
    iconClass: 'icon-x-circle',
    iconBgClass: 'tab-icon-contract',
  },
]
const activeTab = computed(() => (filter.canceled == null ? 0 : Number(filter.canceled) + 1))
function handleTabChange(index) {
  set('canceled', TAB_OPTIONS[index].key)
}
function detail(item, edit = false) {
  openInternal('order', { id: item.id, edit: edit ? 1 : undefined })
}
</script>
<style lang="scss" scoped>
@import '../../styles/order-manage.scss';
.order-tools,
.caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 20rpx;
  color: #64748b;
  font-size: 24rpx;
}
.caption {
  padding: 28rpx 32rpx 0;
  font-size: 30rpx;
  font-weight: bold;
  color: #1e293b;
}
.tool {
  color: #2563eb;
  max-width: 60%;
}
.header-left,
.customer-info,
.info-item,
.info-content {
  min-width: 0;
}
.customer-info {
  flex-wrap: wrap;
  gap: 6rpx 16rpx;
}
.avatar,
.status-badge {
  flex-shrink: 0;
}
.customer-name,
.customer-phone,
.info-val,
.amount-card-val {
  overflow-wrap: anywhere;
  white-space: normal;
}
.amount-card-body {
  flex-wrap: wrap;
}
.info-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
</style>
