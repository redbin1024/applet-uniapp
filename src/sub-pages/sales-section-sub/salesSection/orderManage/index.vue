<template>
  <page-meta :page-style="visibility ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="min-h-screen bg-gradient-wrapper">
    <!-- 顶部吸顶状态豆腐块 Tab -->
    <view class="tabs-container">
      <view class="tab-grid">
        <view
          v-for="(tab, index) in TAB_OPTIONS"
          :key="tab.key"
          class="tab-tile"
          :class="activeTab === index ? ['tab-active', tab.activeClass] : 'tab-inactive'"
          @tap="handleTabChange(index)"
        >
          <view
            class="tab-icon-box"
            :class="activeTab === index ? 'tab-icon-box-active' : tab.iconBgClass"
          >
            <view class="icon-svg tab-icon" :class="tab.iconClass"></view>
          </view>
          <text class="tab-label">{{ tab.label }}</text>
        </view>
      </view>
    </view>

    <!-- Search & Filter Bar -->
    <view class="search-bar-container">
      <view class="search-bar-inner">
        <view class="search-input-wrapper">
          <view class="icon-svg icon-search search-icon"></view>
          <input
            type="text"
            placeholder="请输入客户姓名或手机号"
            :value="keyword"
            class="search-input"
            @input="handleKeywordInput"
          />
        </view>
        <view class="month-filter" :class="{ 'month-filter-selected': !!date }">
          <picker
            class="month-filter-picker"
            mode="date"
            fields="month"
            :value="date"
            @change="handleMonthChange"
          >
            <view class="filter-btn">
              <text>{{ monthLabel || '时间筛选' }}</text>
            </view>
          </picker>
          <button v-if="date" class="month-filter-clear" @tap.stop="clearDateFilter">清除</button>
        </view>
      </view>
    </view>

    <!-- 订单列表 -->
    <view class="order-list">
      <view v-for="(item, index) in list" :key="item.id || index" class="order-card">
        <view class="card-header" :class="getHeaderClass(item)">
          <view class="header-left">
            <view class="avatar" :class="getAvatarClass(item)">
              <text class="avatar-text">{{ item.customerName ? item.customerName[0] : '' }}</text>
            </view>
            <view class="customer-info">
              <text class="customer-name">{{ item.customerName }}</text>
              <text class="customer-phone">{{ item.tel }}</text>
            </view>
          </view>
          <view class="status-badge" :class="getBadgeClass(item)">
            {{ getStatusLabel(item) }}
          </view>
        </view>

        <view class="card-body">
          <view class="amount-cards-container">
            <view class="amount-card-box bg-discount full-width-card">
              <view class="amount-card-header">
                <view class="amount-card-icon bg-discount-icon">
                  <view class="icon-svg icon-wallet max-icon"></view>
                </view>
                <text class="amount-card-title">优惠后金额</text>
              </view>
              <view class="amount-card-body">
                <text class="amount-card-val text-discount">¥{{ item.discountedAmount || '0.00' }}</text>
                <text v-if="item.stayDays" class="stay-days-chip">已住 {{ item.stayDays }} 天</text>
              </view>
            </view>

            <view class="amount-cards-row">
              <view class="amount-card-box bg-collect">
                <view class="amount-card-header">
                  <view class="amount-card-icon bg-collect-icon">
                    <view class="icon-svg icon-coins max-icon"></view>
                  </view>
                  <text class="amount-card-title">实收金额</text>
                </view>
                <view class="amount-card-body">
                  <text class="amount-card-val text-collect">¥{{ item.paymentAmount || '0.00' }}</text>
                </view>
              </view>

              <view class="amount-card-box bg-unpaid">
                <view class="amount-card-header">
                  <view class="amount-card-icon bg-unpaid-icon">
                    <view class="icon-svg icon-receipt max-icon"></view>
                  </view>
                  <text class="amount-card-title">未收金额</text>
                </view>
                <view class="amount-card-body">
                  <text class="amount-card-val text-unpaid">¥{{ item.unpaidAmount || '0.00' }}</text>
                </view>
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
                <text class="info-title">签约套餐</text>
                <text class="info-val">{{ item.packageName || '-' }}</text>
              </view>
            </view>
            <view class="info-item">
              <view class="info-icon-wrapper bg-amber-100">
                <view class="icon-svg icon-calendar max-icon text-amber-600"></view>
              </view>
              <view class="info-content">
                <text class="info-title">预产期</text>
                <text class="info-val">{{ item.dueDate || '-' }}</text>
              </view>
            </view>
            <view class="info-item">
              <view class="info-icon-wrapper bg-teal-100">
                <view class="icon-svg icon-clock max-icon text-teal-600"></view>
              </view>
              <view class="info-content">
                <text class="info-title">录入时间</text>
                <text class="info-val">{{ item.entryTime || item.createTime || '-' }}</text>
              </view>
            </view>
            <view class="info-item">
              <view class="info-icon-wrapper bg-emerald-100">
                <view class="icon-svg icon-calendar max-icon text-emerald-600"></view>
              </view>
              <view class="info-content">
                <text class="info-title">签约时间</text>
                <text class="info-val">{{ item.contractSignDate || '-' }}</text>
              </view>
            </view>
            <view class="info-item">
              <view class="info-icon-wrapper bg-rose-100">
                <view class="icon-svg icon-clock max-icon text-rose-600"></view>
              </view>
              <view class="info-content">
                <text class="info-title">服务开始</text>
                <text class="info-val">{{ item.serviceStartDate || '-' }}</text>
              </view>
            </view>
          </view>
        </view>

        <view class="card-footer">
          <view class="action-btn-group">
            <view
              v-if="!item.isArrivedAtStore && item.actualPaymentType == 1"
              class="action-btn confirm-btn"
              @tap.stop="openActionModal(item, 1)"
            >
              <view class="icon-svg icon-check-circle footer-icon"></view>
              <text>确认入住</text>
            </view>

            <view
              v-if="item.actualPaymentType == 0 && !item.isArrivedAtStore"
              class="action-btn contract-btn"
              @tap.stop="openActionModal(item, 0)"
            >
              <view class="icon-svg icon-file-signature footer-icon"></view>
              <text>交合同金</text>
            </view>

            <view
              v-if="item.actualPaymentType != 3"
              class="action-btn modify-btn"
              @tap.stop="openEditOrder(item)"
            >
              <view class="icon-svg icon-edit footer-icon"></view>
              <text>修改</text>
            </view>
          </view>

          <view class="view-detail-btn" @tap.stop="openItemDetail(item)">
            <view class="icon-svg icon-eye detail-icon"></view>
            <text>查看详情</text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="types === 2" class="more-data-hint"><text>没有更多数据了</text></view>
    <view v-if="types === 1 && toLoad" class="more-data-hint"><text>努力加载中....</text></view>

    <!-- 悬浮球体：新增订单录入 -->
    <view
      class="add-order-fab"
      hover-class="add-order-fab-pressed"
      aria-label="新增订单录入"
      @tap="openOrderAdd"
    >
      <view class="fab-shine"></view>
      <view class="icon-svg icon-plus fab-plus-icon"></view>
      <text class="fab-label">新增</text>
    </view>

    <!-- 交合同金 / 确认到店弹窗 -->
    <view v-if="visibility" class="pop_model" @tap="visibility = false">
      <view class="pop_main" @tap.stop>
        <view class="pop_header">
          <text class="pop_title">{{ tapId === 0 ? '收取合同金' : '确认到店' }}</text>
        </view>
        <view class="pop_content_area" :class="tapId === 0 ? 'mt-3' : 'mt-6 text-center'">
          <text class="pop_desc">{{ tapId === 0 ? '请输入合同金金额' : '确认客户已到店吗？' }}</text>
        </view>

        <view v-if="tapId === 0" class="input_wrapper">
          <input
            v-model="amount"
            placeholder="请输入合同金金额"
            class="input_pop"
            type="digit"
          />
          <view v-if="amount" class="clear-input-btn" @tap="amount = ''">
            <view class="icon-svg icon-x-circle"></view>
          </view>
        </view>

        <view class="pop_footer_btns">
          <button class="pop-btn btn-cancel" @tap="visibility = false">取消</button>
          <button class="pop-btn btn-confirm" @tap="handleModalConfirm">确认</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow, onReachBottom } from '@dcloudio/uni-app'
import {
  fetchContractPage,
  confirmArrivedAtStore,
  collectContractPayment,
} from '../../api.js'

const TAB_OPTIONS = [
  {
    key: 'all',
    label: '全部',
    activeClass: 'tab-active-all',
    iconClass: 'icon-receipt',
    iconBgClass: 'tab-icon-all',
  },
  {
    key: 'deposit',
    label: '已交定金',
    activeClass: 'tab-active-deposit',
    iconClass: 'icon-coins',
    iconBgClass: 'tab-icon-deposit',
  },
  {
    key: 'contract',
    label: '已交合同金',
    activeClass: 'tab-active-contract',
    iconClass: 'icon-file-signature',
    iconBgClass: 'tab-icon-contract',
  },
]

const activeTab = ref(0)
const keyword = ref('')
const date = ref('')
const monthLabel = ref('')
const pageSize = 10
const pageNum = ref(1)
const types = ref(0)
const toLoad = ref(false)
const list = ref([])

const visibility = ref(false)
const tapId = ref(0)
const activeCustomerId = ref('')
const activeContractId = ref('')
const amount = ref('')

let listRequestId = 0

/**
 * 获取订单卡片头部状态样式类。
 *
 * @param {Record<string, any>} item 订单项
 * @returns {string} 样式类名
 */
function getHeaderClass(item) {
  if (item.actualPaymentType == 0) return 'bg-deposit border-deposit'
  if (item.actualPaymentType == 1 && item.isArrivedAtStore) return 'bg-arrive border-arrive'
  if (item.actualPaymentType == 1) return 'bg-contract border-contract'
  return 'bg-cancel border-cancel'
}

/**
 * 获取头像渐变样式类。
 *
 * @param {Record<string, any>} item 订单项
 * @returns {string} 样式类名
 */
function getAvatarClass(item) {
  if (item.actualPaymentType == 0) return 'avatar-deposit'
  if (item.actualPaymentType == 1 && item.isArrivedAtStore) return 'avatar-arrive'
  if (item.actualPaymentType == 1) return 'avatar-contract'
  return 'avatar-cancel'
}

/**
 * 获取状态徽章样式类。
 *
 * @param {Record<string, any>} item 订单项
 * @returns {string} 样式类名
 */
function getBadgeClass(item) {
  if (item.actualPaymentType == 0) return 'badge-deposit border-deposit-light'
  if (item.actualPaymentType == 1 && item.isArrivedAtStore) return 'badge-arrive border-arrive-light'
  if (item.actualPaymentType == 1) return 'badge-contract border-contract-light'
  return 'badge-cancel border-cancel-light'
}

/**
 * 获取订单状态中文标签。
 *
 * @param {Record<string, any>} item 订单项
 * @returns {string} 状态标签
 */
function getStatusLabel(item) {
  if (item.actualPaymentType == 0) return '已交定金'
  if (item.actualPaymentType == 1 && item.isArrivedAtStore) return '已入住'
  if (item.actualPaymentType == 1) return '已交合同金'
  if (item.actualPaymentType == 3) return '已取消'
  return ''
}

/**
 * 分页拉取订单管理列表（带请求代际隔离）。
 *
 * @returns {Promise<void>}
 */
async function loadOrderList() {
  listRequestId += 1
  const currentReqId = listRequestId
  toLoad.value = true

  const params = {
    actualPaymentType: activeTab.value === 0 ? '' : activeTab.value === 1 ? 0 : 1,
    pageSize,
    pageNum: pageNum.value,
  }
  if (keyword.value) params.keyword = keyword.value
  if (date.value) params.monthDate = date.value

  try {
    const { rows } = await fetchContractPage(params)
    if (currentReqId !== listRequestId) return
    list.value = pageNum.value === 1 ? rows : list.value.concat(rows)
    types.value = rows.length === pageSize ? 1 : 2
  } catch (err) {
    if (currentReqId === listRequestId && err?.message) {
      uni.showToast({ title: err.message, icon: 'none' })
    }
  } finally {
    if (currentReqId === listRequestId) {
      toLoad.value = false
    }
  }
}

/**
 * 切换顶部状态 Tab。
 *
 * @param {number} idx 目标索引
 * @returns {void}
 */
function handleTabChange(idx) {
  activeTab.value = idx
  pageNum.value = 1
  loadOrderList()
}

/**
 * 关键字输入实时筛选订单。
 *
 * @param {{ detail: { value: string } }} e 输入事件
 * @returns {void}
 */
function handleKeywordInput(e) {
  keyword.value = e.detail.value
  pageNum.value = 1
  loadOrderList()
}

/**
 * 月份筛选变更回调。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleMonthChange(e) {
  const val = e.detail.value
  if (!val || val === date.value) return
  const [y, m] = val.split('-')
  date.value = val
  monthLabel.value = `${y}年${Number(m)}月`
  pageNum.value = 1
  loadOrderList()
}

/**
 * 清除月份筛选。
 *
 * @returns {void}
 */
function clearDateFilter() {
  date.value = ''
  monthLabel.value = ''
  pageNum.value = 1
  loadOrderList()
}

/**
 * 跳转新增订单录入页。
 *
 * @returns {void}
 */
function openOrderAdd() {
  uni.navigateTo({
    url: '/sub-pages/sales-section-sub/salesSection/orderAdd/index?typeIf=2',
  })
}

/**
 * 跳转订单修改页。
 *
 * @param {Record<string, any>} item 订单项
 * @returns {void}
 */
function openEditOrder(item) {
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/orderAdd/index?item=${encodeURIComponent(JSON.stringify(item))}&typeIf=1`,
  })
}

/**
 * 跳转签约详情页。
 *
 * @param {Record<string, any>} item 订单项
 * @returns {void}
 */
function openItemDetail(item) {
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/signing/index?id=${item.id}&person=false&tapId=3&customerId=${item.customerId}`,
  })
}

/**
 * 打开交合同金或确认入住弹窗。
 *
 * @param {Record<string, any>} item 订单项
 * @param {number} actionType 操作类型（0 交合同金，1 确认入住）
 * @returns {void}
 */
function openActionModal(item, actionType) {
  activeCustomerId.value = String(item.customerId || '')
  activeContractId.value = String(item.id || '')
  tapId.value = actionType
  amount.value = ''
  visibility.value = true
}

/**
 * 确认弹窗操作：提交确认到店或收取合同金并刷新列表。
 *
 * @returns {Promise<void>}
 */
async function handleModalConfirm() {
  visibility.value = false
  try {
    if (tapId.value === 1) {
      await confirmArrivedAtStore({ customerId: activeCustomerId.value })
    } else {
      await collectContractPayment({
        customerContractId: activeContractId.value,
        amount: amount.value,
      })
    }
    uni.showToast({ title: '操作成功', icon: 'success', duration: 2000 })
    pageNum.value = 1
    loadOrderList()
  } catch (err) {
    uni.showToast({ title: err?.message || '操作失败', icon: 'none', duration: 2000 })
  }
}

onShow(() => {
  pageNum.value = 1
  loadOrderList()
})

onReachBottom(() => {
  if (types.value === 1 && !toLoad.value) {
    pageNum.value += 1
    loadOrderList()
  }
})
</script>

<style lang="scss" scoped>
.icon-svg {
  background-color: currentColor;
  -webkit-mask-size: cover;
  mask-size: cover;
}
.icon-search {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cline x1='21' x2='16.65' y1='21' y2='16.65'/%3E%3C/svg%3E");
}
.icon-calendar {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='18' x='3' y='4' rx='2' ry='2'/%3E%3Cline x1='16' x2='16' y1='2' y2='6'/%3E%3Cline x1='8' x2='8' y1='2' y2='6'/%3E%3Cline x1='3' x2='21' y1='10' y2='10'/%3E%3C/svg%3E");
}
.icon-plus {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='12' x2='12' y1='5' y2='19'/%3E%3Cline x1='5' x2='19' y1='12' y2='12'/%3E%3C/svg%3E");
}
.icon-wallet {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4'/%3E%3Crect width='16' height='14' x='4' y='6' rx='2'/%3E%3Cpath d='M16 13h.01'/%3E%3C/svg%3E");
}
.icon-coins {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='8' cy='8' r='6'/%3E%3Cpath d='M18 8a6 6 0 0 0-6 6'/%3E%3Ccircle cx='16' cy='16' r='6'/%3E%3Cpath d='M12 8a6 6 0 0 1 6 6'/%3E%3C/svg%3E");
}
.icon-receipt {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z'/%3E%3Cpath d='M16 8H8'/%3E%3Cpath d='M16 12H8'/%3E%3Cpath d='M12 16H8'/%3E%3C/svg%3E");
}
.icon-user {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E");
}
.icon-clock {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpolyline points='12 6 12 12 16 14'/%3E%3C/svg%3E");
}
.icon-package {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='16.5' x2='7.5' y1='9.4' y2='4.21'/%3E%3Cpath d='M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z'/%3E%3Cpolyline points='3.27 6.96 12 12.01 20.73 6.96'/%3E%3Cline x1='12' x2='12' y1='22.08' y2='12'/%3E%3C/svg%3E");
}
.icon-eye {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z'/%3E%3Ccircle cx='12' cy='12' r='3'/%3E%3C/svg%3E");
}
.icon-check-circle {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 11.08V12a10 10 0 1 1-5.93-9.14'/%3E%3Cpolyline points='22 4 12 14.01 9 11.01'/%3E%3C/svg%3E");
}
.icon-file-signature {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z'/%3E%3Cpolyline points='14 2 14 8 20 8'/%3E%3Cpath d='M8 13h8'/%3E%3Cpath d='M8 17h8'/%3E%3Cpath d='M10 9H8'/%3E%3C/svg%3E");
}
.icon-edit {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/%3E%3Cpath d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'/%3E%3C/svg%3E");
}
.icon-x-circle {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cline x1='15' x2='9' y1='9' y2='15'/%3E%3Cline x1='9' x2='15' y1='9' y2='15'/%3E%3C/svg%3E");
}

.min-h-screen {
  min-height: 100vh;
}

.bg-gradient-wrapper {
  background: linear-gradient(to bottom right, #f8fafc, rgba(239, 246, 255, 0.35), rgba(238, 242, 255, 0.45));
  padding-bottom: calc(160rpx + env(safe-area-inset-bottom));
}

.tabs-container {
  position: sticky;
  top: 0;
  z-index: 30;
  padding: 18rpx 24rpx 20rpx;
  background: rgba(255, 255, 255, 0.96);
  border-bottom: 1rpx solid #e2e8f0;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, 0.05);
}

.tab-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.tab-tile {
  position: relative;
  min-width: 0;
  padding: 20rpx 12rpx 18rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  border-radius: 22rpx;
  border: 2rpx solid transparent;
  transition: transform 0.16s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.tab-tile:active {
  transform: scale(0.96);
}

.tab-icon-box {
  width: 52rpx;
  height: 52rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-icon {
  width: 30rpx;
  height: 30rpx;
}

.tab-icon-all {
  background: #dbeafe;
  color: #2563eb;
}

.tab-icon-deposit {
  background: #d1fae5;
  color: #059669;
}

.tab-icon-contract {
  background: #e0e7ff;
  color: #4f46e5;
}

.tab-icon-box-active {
  background: rgba(255, 255, 255, 0.24);
  color: #ffffff;
}

.tab-label {
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}

.tab-inactive {
  background: #f8fafc;
  border-color: #e2e8f0;
  color: #334155;
  box-shadow: 0 4rpx 12rpx rgba(15, 23, 42, 0.03);
}

.tab-active {
  color: #ffffff;
  border-color: transparent;
}

.tab-active .tab-label {
  font-weight: 700;
}

.tab-active-all {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  box-shadow: 0 10rpx 22rpx rgba(37, 99, 235, 0.32);
}

.tab-active-deposit {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 10rpx 22rpx rgba(5, 150, 105, 0.3);
}

.tab-active-contract {
  background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
  box-shadow: 0 10rpx 22rpx rgba(79, 70, 229, 0.3);
}

.search-bar-container {
  padding: 24rpx 32rpx;
}

.search-bar-inner {
  display: flex;
  gap: 16rpx;
}

.search-input-wrapper {
  flex: 1;
  min-width: 0;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 24rpx;
  border: 2rpx solid rgba(229, 231, 235, 0.8);
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  height: 80rpx;
}

.search-icon {
  width: 28rpx;
  height: 28rpx;
  color: #9ca3af;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  min-width: 0;
  height: 80rpx;
  line-height: 80rpx;
  font-size: 26rpx;
  color: #374151;
}

.month-filter {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  background: #eff6ff;
  border: 2rpx solid #bfdbfe;
  border-radius: 24rpx;
  color: #1d4ed8;
  overflow: hidden;
}

.month-filter-selected {
  background: #dbeafe;
  border-color: #93c5fd;
}

.filter-btn {
  height: 80rpx;
  padding: 0 22rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 26rpx;
  font-weight: 600;
  white-space: nowrap;
}

.filter-btn::after {
  content: '';
  width: 10rpx;
  height: 10rpx;
  border-right: 2rpx solid currentColor;
  border-bottom: 2rpx solid currentColor;
  transform: translateY(-3rpx) rotate(45deg);
}

.month-filter-clear {
  margin: 0;
  padding: 0 14rpx;
  height: 80rpx;
  line-height: 80rpx;
  border: 0;
  border-left: 2rpx solid #bfdbfe;
  border-radius: 0;
  background: transparent;
  color: #1d4ed8;
  font-size: 22rpx;
}

.month-filter-clear::after {
  border: 0;
}

.add-order-fab {
  position: fixed;
  right: 32rpx;
  bottom: calc(52rpx + env(safe-area-inset-bottom));
  z-index: 40;
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 26%, #60a5fa 0%, #2563eb 54%, #1e40af 100%);
  box-shadow:
    0 16rpx 30rpx rgba(37, 99, 235, 0.42),
    0 6rpx 14rpx rgba(30, 64, 175, 0.25),
    inset 0 3rpx 6rpx rgba(255, 255, 255, 0.42);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rpx;
  overflow: hidden;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.add-order-fab-pressed {
  transform: scale(0.92);
  box-shadow: 0 8rpx 18rpx rgba(37, 99, 235, 0.35);
}

.fab-shine {
  position: absolute;
  top: 10rpx;
  left: 18rpx;
  width: 44rpx;
  height: 22rpx;
  border-radius: 50%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 100%);
  transform: rotate(-22deg);
  pointer-events: none;
}

.fab-plus-icon {
  width: 38rpx;
  height: 38rpx;
  color: #ffffff;
}

.fab-label {
  font-size: 20rpx;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.1;
  letter-spacing: 1rpx;
}

.order-list {
  padding: 0 32rpx 64rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.order-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 36rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 8rpx 32rpx rgba(0, 87, 189, 0.04);
  overflow: hidden;
}

.card-header {
  padding: 20rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2rpx solid;
}

.bg-deposit {
  background: linear-gradient(to right, #ecfdf5, #f0fdfa);
}
.border-deposit {
  border-bottom-color: #a7f3d0;
}
.bg-arrive {
  background: linear-gradient(to right, #eef2ff, #f5f3ff);
}
.border-arrive {
  border-bottom-color: #c7d2fe;
}
.bg-contract {
  background: linear-gradient(to right, #eff6ff, #eef2ff);
}
.border-contract {
  border-bottom-color: #bfdbfe;
}
.bg-cancel {
  background: linear-gradient(to right, #f9fafb, #f3f4f6);
}
.border-cancel {
  border-bottom-color: #e5e7eb;
}

.status-badge {
  padding: 6rpx 16rpx;
  border-radius: 9999px;
  font-size: 20rpx;
  font-weight: 600;
  border: 2rpx solid;
}

.badge-deposit {
  background: #d1fae5;
  color: #059669;
}
.border-deposit-light {
  border-color: #6ee7b7;
}
.badge-arrive {
  background: #e0e7ff;
  color: #4f46e5;
}
.border-arrive-light {
  border-color: #a5b4fc;
}
.badge-contract {
  background: #dbeafe;
  color: #2563eb;
}
.border-contract-light {
  border-color: #93c5fd;
}
.badge-cancel {
  background: #e5e7eb;
  color: #4b5563;
}
.border-cancel-light {
  border-color: #d1d5db;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.avatar {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-deposit {
  background: linear-gradient(135deg, #34d399, #059669);
}
.avatar-arrive {
  background: linear-gradient(135deg, #818cf8, #4f46e5);
}
.avatar-contract {
  background: linear-gradient(135deg, #60a5fa, #2563eb);
}
.avatar-cancel {
  background: linear-gradient(135deg, #9ca3af, #4b5563);
}

.avatar-text {
  color: #ffffff;
  font-weight: 700;
  font-size: 24rpx;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.customer-name {
  font-weight: 700;
  font-size: 28rpx;
  color: #111827;
}

.customer-phone {
  font-size: 24rpx;
  color: #6b7280;
}

.card-body {
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.amount-cards-container {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-bottom: 8rpx;
}

.amount-cards-row {
  display: flex;
  gap: 16rpx;
}

.amount-card-box {
  flex: 1;
  padding: 16rpx 20rpx;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  box-sizing: border-box;
}

.full-width-card {
  width: 100%;
}

.bg-discount {
  background: linear-gradient(to right bottom, #f0fdf4, #ecfdf5);
  border: 2rpx solid #a7f3d0;
}
.bg-discount-icon {
  background: linear-gradient(135deg, #34d399, #059669);
}
.text-discount {
  color: #059669;
}

.bg-collect {
  background: linear-gradient(to right bottom, #fffbeb, #fff7ed);
  border: 2rpx solid #fcd34d;
}
.bg-collect-icon {
  background: linear-gradient(135deg, #fbbf24, #f97316);
}
.text-collect {
  color: #d97706;
}

.bg-unpaid {
  background: linear-gradient(to right bottom, #fef2f2, #fff5f5);
  border: 2rpx solid #fca5a5;
}
.bg-unpaid-icon {
  background: linear-gradient(135deg, #f87171, #ef4444);
}
.text-unpaid {
  color: #dc2626;
}

.amount-card-header {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.amount-card-icon {
  width: 36rpx;
  height: 36rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.max-icon {
  width: 24rpx;
  height: 24rpx;
  color: #ffffff;
}

.amount-card-title {
  font-size: 22rpx;
  color: #6b7280;
  font-weight: 500;
}

.amount-card-body {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8rpx;
}

.amount-card-val {
  font-size: 32rpx;
  font-weight: 700;
}

.stay-days-chip {
  font-size: 18rpx;
  font-weight: 500;
  color: #d97706;
  background: #fef3c7;
  border: 1rpx solid #fcd34d;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 18rpx 20rpx;
  background: rgba(255, 255, 255, 0.7);
  border: 1rpx solid rgba(243, 244, 246, 0.9);
  border-radius: 24rpx;
}

.info-icon-wrapper {
  width: 40rpx;
  height: 40rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.bg-blue-100 {
  background: #dbeafe;
}
.text-blue-600 {
  color: #2563eb;
  width: 20rpx;
  height: 20rpx;
}
.bg-emerald-100 {
  background: #d1fae5;
}
.text-emerald-600 {
  color: #059669;
  width: 20rpx;
  height: 20rpx;
}
.bg-rose-100 {
  background: #ffe4e6;
}
.text-rose-600 {
  color: #e11d48;
  width: 20rpx;
  height: 20rpx;
}
.bg-purple-100 {
  background: #f3e8ff;
}
.text-purple-600 {
  color: #9333ea;
  width: 20rpx;
  height: 20rpx;
}
.bg-amber-100 {
  background: #fef3c7;
}
.text-amber-600 {
  color: #d97706;
  width: 20rpx;
  height: 20rpx;
}
.bg-teal-100 {
  background: #e0f2fe;
}
.text-teal-600 {
  color: #0284c7;
  width: 20rpx;
  height: 20rpx;
}

.info-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.info-title {
  font-size: 20rpx;
  color: #6b7280;
  margin-bottom: 4rpx;
}

.info-val {
  font-size: 22rpx;
  font-weight: 600;
  color: #111827;
  word-break: break-all;
}

.card-footer {
  padding: 20rpx 24rpx;
  border-top: 2rpx solid #f3f4f6;
  background: rgba(249, 250, 251, 0.5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.action-btn-group {
  display: flex;
  gap: 12rpx;
  flex: 1;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 0;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.confirm-btn {
  background: #eff6ff;
  color: #3b82f6;
  border: 2rpx solid #bfdbfe;
}

.contract-btn {
  background: #ecfdf5;
  color: #059669;
  border: 2rpx solid #a7f3d0;
}

.modify-btn {
  background: #f3f4f6;
  color: #4b5563;
  border: 2rpx solid #d1d5db;
}

.view-detail-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 0;
  border-radius: 20rpx;
  background: linear-gradient(to right, #3b82f6, #2563eb);
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 500;
  box-shadow: 0 8rpx 16rpx rgba(59, 130, 246, 0.2);
}

.footer-icon,
.detail-icon {
  width: 28rpx;
  height: 28rpx;
}

.detail-icon {
  color: #ffffff;
}

.more-data-hint {
  text-align: center;
  padding: 32rpx;
  font-size: 24rpx;
  color: #9ca3af;
}

.pop_model {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pop_main {
  background: #ffffff;
  border-radius: 40rpx;
  width: 600rpx;
  padding: 48rpx 48rpx 32rpx;
  box-shadow: 0 40rpx 80rpx rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
}

.pop_header {
  text-align: center;
  margin-bottom: 32rpx;
}

.pop_title {
  font-size: 36rpx;
  font-weight: 700;
  color: #111827;
}

.pop_desc {
  font-size: 28rpx;
  color: #6b7280;
  text-align: center;
}

.mt-3 {
  margin-top: 24rpx;
}

.mt-6 {
  margin-top: 48rpx;
  margin-bottom: 24rpx;
}

.text-center {
  text-align: center;
}

.input_wrapper {
  background: #f9fafb;
  border: 2rpx solid #e5e7eb;
  border-radius: 24rpx;
  padding: 20rpx 32rpx;
  display: flex;
  align-items: center;
  margin: 32rpx 0 48rpx;
}

.input_pop {
  flex: 1;
  height: 48rpx;
  line-height: 48rpx;
  font-size: 32rpx;
  color: #111827;
}

.clear-input-btn {
  padding: 8rpx;
  margin-left: 16rpx;
}

.clear-input-btn .icon-svg {
  width: 36rpx;
  height: 36rpx;
  color: #9ca3af;
}

.pop_footer_btns {
  display: flex;
  gap: 24rpx;
  margin-top: 16rpx;
}

.pop-btn {
  flex: 1;
  height: 84rpx;
  line-height: 84rpx;
  border-radius: 9999px;
  font-size: 32rpx;
  font-weight: 500;
  margin: 0 !important;
}

.pop-btn::after {
  display: none;
}

.btn-cancel {
  background: #f3f4f6;
  color: #4b5563;
}

.btn-confirm {
  background: linear-gradient(to right, #3b82f6, #2563eb);
  color: #ffffff;
}
</style>
