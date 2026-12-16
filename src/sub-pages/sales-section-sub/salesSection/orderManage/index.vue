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
@import '../../../../styles/order-manage.scss';
</style>
