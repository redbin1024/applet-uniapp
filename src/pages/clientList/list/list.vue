<script setup>
import { computed, ref, shallowRef } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import {
  allocateCustomers,
  deleteCustomerTrack,
  getSalesOptions,
  getSeasCustomerPage,
  getSeasTotal,
} from '../../../api/clientList.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const assignList = [
  { name: '全部', val: -1 },
  { name: '已分配', val: 2 },
  { name: '未分配', val: 1 },
]

const searchName = ref('')
const salesList = shallowRef([])
const filterFollowerIndex = ref(0)
const followerId = ref('')
const followerName = ref('负责人')
const assignIndex = ref(2)
const assignName = ref('未分配')
const isAllocation = ref(1)
const filterDate = ref('')

const seasSummary = ref({ unTotal: 0, stTotal: 0, sumTotal: 0 })
const checkboxMode = ref(false)
const selectedCustomerIds = ref([])

const allocationModalVisible = ref(false)
const allocationMode = ref('')
const modalSalesIndex = ref(0)
const selectedStaffId = ref('')
const selectedStaffName = ref('')

const filterFollowerList = computed(() => [
  { name: '全部负责人', userId: '' },
  ...salesList.value,
])

const { items: customerList, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => {
    const params = { pageSize, pageNum }
    if (isAllocation.value !== -1) params.isAllocation = isAllocation.value
    if (searchName.value.trim()) params.name = searchName.value.trim()
    if (filterDate.value) params.createTime = filterDate.value
    if (followerId.value) params.followerId = followerId.value
    return getSeasCustomerPage(params)
  },
  { pageSize: 10, key: 'customerId' },
)

const allocateTask = useTask(async () => {
  await allocateCustomers({
    customerIds: selectedCustomerIds.value,
    userId: selectedStaffId.value,
  })
  showFeedback('分配成功')
  const isSingle = allocationMode.value === 'single'
  closeAllocationModal()
  selectedCustomerIds.value = []
  checkboxMode.value = isSingle ? false : !checkboxMode.value
  await Promise.all([refresh(), loadSeasTotal()])
})

const deleteTask = useTask(async (customerId) => {
  await deleteCustomerTrack(customerId)
  showFeedback('删除成功', { icon: 'success' })
  await Promise.all([refresh(), loadSeasTotal()])
})

/** 加载可分配的销售员工下拉列表 */
async function loadSalesOptions() {
  try {
    salesList.value = await getSalesOptions()
  } catch (err) {
    showFeedback(err?.message || '获取销售列表失败')
  }
}

/** 加载公海客户分配状态统计数量 */
async function loadSeasTotal() {
  try {
    const data = await getSeasTotal()
    seasSummary.value = {
      unTotal: data.unTotal || 0,
      stTotal: data.stTotal || 0,
      sumTotal: data.sumTotal || 0,
    }
  } catch (err) {
    console.error('[ClientList] 获取公海统计失败:', err)
  }
}

onShow(() => {
  refresh()
  loadSalesOptions()
  loadSeasTotal()
})
onReachBottom(loadMore)

/** 输入搜索关键字并刷新客户列表 */
function onSearchInput(event) {
  searchName.value = event.detail.value
  refresh()
}

/** 切换负责人筛选条件并刷新列表 */
function onFollowerFilterChange(event) {
  const index = Number(event.detail.value)
  const item = filterFollowerList.value[index]
  if (!item) return
  filterFollowerIndex.value = index
  followerId.value = item.userId || ''
  followerName.value = item.userId ? item.name : '负责人'
  refresh()
}

/** 切换分配状态筛选条件并刷新列表 */
function onAssignFilterChange(event) {
  const index = Number(event.detail.value)
  const item = assignList[index]
  if (!item) return
  assignIndex.value = index
  assignName.value = item.name
  isAllocation.value = item.val
  refresh()
}

/** 选择创建月份筛选条件并刷新列表 */
function onDateFilterChange(event) {
  filterDate.value = event.detail.value
  refresh()
}

/** 清空创建月份筛选条件并刷新列表 */
function clearDateFilter() {
  filterDate.value = ''
  refresh()
}

/** 切换批量分配勾选模式 */
function toggleBatchMode() {
  checkboxMode.value = !checkboxMode.value
  if (!checkboxMode.value) {
    selectedCustomerIds.value = []
  }
}

/** 切换单个客户在批量分配中的选中状态 */
function toggleCustomerSelect(customerId) {
  const next = [...selectedCustomerIds.value]
  const idx = next.indexOf(customerId)
  if (idx > -1) {
    next.splice(idx, 1)
  } else {
    next.push(customerId)
  }
  selectedCustomerIds.value = next
}

/** 打开批量分配弹窗前的勾选校验 */
function openBatchAllocationModal() {
  if (!selectedCustomerIds.value.length) {
    showFeedback('请选择需要分配的客户')
    return
  }
  allocationMode.value = 'batch'
  allocationModalVisible.value = true
}

/** 打开单个客户的分配弹窗 */
function openSingleAllocationModal(customerId) {
  selectedCustomerIds.value = [customerId]
  allocationMode.value = 'single'
  allocationModalVisible.value = true
}

/** 关闭分配客户弹窗并重置已选员工 */
function closeAllocationModal() {
  allocationModalVisible.value = false
  selectedStaffName.value = ''
  selectedStaffId.value = ''
  modalSalesIndex.value = 0
  allocationMode.value = ''
}

/** 在分配弹窗中选择目标跟进销售员 */
function onModalStaffChange(event) {
  const index = Number(event.detail.value)
  const staff = salesList.value[index]
  if (!staff) return
  modalSalesIndex.value = index
  selectedStaffName.value = staff.name
  selectedStaffId.value = staff.userId
}

/** 提交分配客户请求 */
function confirmAllocation() {
  if (!selectedStaffId.value) {
    showFeedback('请选择需要分配的员工')
    return
  }
  allocateTask.run()
}

/** 获取客户意向度徽章样式类名 */
function getIntentBadgeClass(intentLevel) {
  if (intentLevel === '高意向') return 'intent-high'
  if (intentLevel === '中意向') return 'intent-medium'
  return 'intent-low'
}

/** 跳转到新增客户页面 */
function goAddCustomer() {
  uni.navigateTo({ url: '/pages/clientList/add/index' })
}

/** 跳转到客户详情页面 */
function goCustomerDetail(customerId) {
  uni.navigateTo({ url: `/pages/clientList/details/details?customerId=${customerId}` })
}

/** 跳转到销售端编辑客户页面 */
function goEditCustomer(customerId) {
  uni.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/editCustom/index?id=${customerId}` })
}

/** 跳转到客户行为轨迹详情页面 */
function goTrajectoryDetail(customerId) {
  uni.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/trajectoryDetail/index?customerId=${customerId}` })
}

/** 弹出二次确认并删除指定客户 */
function confirmDeleteCustomer(customerId) {
  uni.showModal({
    title: '提示',
    content: '确定删除这个客户吗？',
    success: ({ confirm }) => {
      if (confirm) deleteTask.run(customerId)
    },
  })
}
</script>

<template>
  <page-meta :page-style="allocationModalVisible ? 'overflow: hidden;' : ''" />
  <view class="page-container">
    <!-- 顶部搜索与筛选区 -->
    <view class="filter-section">
      <view class="search-bar">
        <view class="icon-svg icon-search" />
        <input
          class="search-input"
          type="text"
          :value="searchName"
          placeholder="搜索客户姓名或手机号"
          placeholder-class="search-placeholder"
          @input="onSearchInput"
        />
      </view>

      <view class="filter-row">
        <picker
          mode="selector"
          :value="filterFollowerIndex"
          :range="filterFollowerList"
          range-key="name"
          class="filter-picker-btn"
          @change="onFollowerFilterChange"
        >
          <view class="filter-picker-inner">
            <view class="icon-svg icon-user-small filter-icon" />
            <text class="filter-value">{{ followerName || '负责人' }}</text>
            <view class="icon-svg icon-chevron-down" />
          </view>
        </picker>

        <picker
          mode="selector"
          :value="assignIndex"
          :range="assignList"
          range-key="name"
          class="filter-picker-btn"
          @change="onAssignFilterChange"
        >
          <view class="filter-picker-inner">
            <view class="icon-svg icon-check-square filter-icon" />
            <text class="filter-value">{{ assignName || '分配' }}</text>
            <view class="icon-svg icon-chevron-down" />
          </view>
        </picker>

        <view class="filter-picker-btn date-filter-btn">
          <picker
            mode="date"
            fields="month"
            :value="filterDate"
            class="date-picker-full"
            @change="onDateFilterChange"
          >
            <view class="filter-picker-inner">
              <view class="icon-svg icon-calendar filter-icon" />
              <text class="filter-value">{{ filterDate || '月份' }}</text>
              <view class="icon-svg icon-chevron-down" />
            </view>
          </picker>
          <view v-if="filterDate" class="date-clear" @tap="clearDateFilter">
            <view class="icon-svg icon-x-circle" />
          </view>
        </view>
      </view>
    </view>

    <!-- 客户列表 -->
    <view class="list-section">
      <view v-if="error && !customerList.length" class="state-box">
        <text class="state-text">{{ error.message || '加载失败' }}</text>
        <view class="retry-btn" @tap="refresh">重新加载</view>
      </view>

      <view v-else-if="!loading && !customerList.length" class="state-box">
        <text class="state-text">暂无符合条件的客户数据</text>
      </view>

      <view v-else class="customer-list">
        <view
          v-for="item in customerList"
          :key="item.customerId"
          class="customer-item"
          @tap="goCustomerDetail(item.customerId)"
        >
          <!-- 批量分配复选框 -->
          <view v-if="checkboxMode" class="item-checkbox" @tap.stop="toggleCustomerSelect(item.customerId)">
            <checkbox :checked="selectedCustomerIds.includes(item.customerId)" />
          </view>

          <!-- 意向度标签 -->
          <view
            v-if="item.intentLeve"
            class="intent-badge"
            :class="getIntentBadgeClass(item.intentLeve)"
          >
            {{ item.intentLeve }}
          </view>

          <!-- 头部头像与姓名电话 -->
          <view class="item-header" :class="{ 'with-checkbox': checkboxMode }">
            <view class="avatar-bg">
              <view class="icon-svg icon-user text-blue-600" />
            </view>
            <view class="user-details">
              <view class="user-name-row">
                <text class="user-name">{{ item.name || '--' }}</text>
                <view class="user-phone-wrap">
                  <view class="icon-svg icon-phone" />
                  <text class="user-phone">{{ item.tel || '--' }}</text>
                </view>
              </view>
              <view class="allocation-tag" :class="item.followerId ? 'allocated' : 'unallocated'">
                {{ item.followerId ? '已分配' : '未分配' }}
              </view>
            </view>
          </view>

          <view class="item-divider" />

          <!-- 详情信息网格 -->
          <view class="item-info-grid">
            <view class="info-cell">
              <text class="info-label">渠道</text>
              <text class="info-value">{{ item.source || '--' }}</text>
            </view>
            <view class="info-cell">
              <text class="info-label">客户归属</text>
              <text class="info-value highlight">{{ item.followerName || '--' }}</text>
            </view>
            <view class="info-cell">
              <text class="info-label">是否有效</text>
              <text class="info-value" :class="item.isValid ? 'valid-yes' : 'valid-no'">
                {{ item.isValid ? '是' : '否' }}
              </text>
            </view>
            <view class="info-cell">
              <text class="info-label">创建人</text>
              <text class="info-value">{{ item.createUserName || '--' }}</text>
            </view>
            <view class="info-cell info-cell-wide">
              <view class="icon-svg icon-clock info-clock" />
              <text class="info-label">创建日期：</text>
              <text class="info-value">{{ item.createTime || '--' }}</text>
            </view>
          </view>

          <!-- 卡片操作按钮 -->
          <view class="item-actions">
            <view
              v-if="item.hasTrack"
              class="action-btn-trajectory"
              @tap.stop="goTrajectoryDetail(item.customerId)"
            >
              <view class="icon-svg icon-activity action-icon" />
              <text>轨迹</text>
            </view>
            <view
              v-if="!item.followerId"
              class="action-btn-secondary"
              @tap.stop="openSingleAllocationModal(item.customerId)"
            >
              <view class="icon-svg icon-user-plus action-icon" />
              <text>分配</text>
            </view>
            <view class="action-btn-danger" @tap.stop="confirmDeleteCustomer(item.customerId)">
              <view class="icon-svg icon-x-circle action-icon" />
              <text>删除</text>
            </view>
            <view class="action-btn-primary" @tap.stop="goEditCustomer(item.customerId)">
              <view class="icon-svg icon-edit action-icon" />
              <text>修改</text>
            </view>
          </view>
        </view>

        <view class="list-footer">
          <text v-if="loading">加载中...</text>
          <text v-else-if="!hasMore">已加载全部数据</text>
        </view>
      </view>
    </view>

    <view class="bottom-placeholder" />

    <!-- 底部操作栏 -->
    <view v-if="!checkboxMode" class="bottom-bar">
      <view class="bottom-btn btn-outline" @tap="toggleBatchMode">
        <view class="icon-svg icon-check-square btn-icon" />
        <text>分配客户</text>
      </view>
      <view class="bottom-btn btn-primary" @tap="goAddCustomer">
        <view class="icon-svg icon-plus btn-icon" />
        <text>新增客户</text>
      </view>
    </view>
    <view v-else class="bottom-bar">
      <view class="bottom-btn btn-outline" @tap="toggleBatchMode">
        <text>取消分配</text>
      </view>
      <view class="bottom-btn btn-primary" @tap="openBatchAllocationModal">
        <view class="icon-svg icon-check btn-icon" />
        <text>确认分配{{ selectedCustomerIds.length ? `(${selectedCustomerIds.length})` : '' }}</text>
      </view>
    </view>

    <!-- 分配弹窗 -->
    <view v-if="allocationModalVisible" class="popup-mask" @tap="closeAllocationModal" />
    <view v-if="allocationModalVisible" class="popup-card">
      <view class="popup-header">
        <text class="popup-title">分配客户</text>
      </view>
      <view class="popup-body">
        <view class="popup-field">
          <text class="popup-field-label">员工姓名</text>
          <picker
            mode="selector"
            :value="modalSalesIndex"
            :range="salesList"
            range-key="name"
            class="popup-picker"
            @change="onModalStaffChange"
          >
            <view class="popup-picker-inner">
              <text class="popup-picker-value">{{ selectedStaffName || '请选择员工' }}</text>
              <view class="icon-svg icon-chevron-down popup-chevron" />
            </view>
          </picker>
        </view>
      </view>
      <view class="popup-footer">
        <view class="popup-btn popup-btn-cancel" @tap="closeAllocationModal">取消</view>
        <view class="popup-btn popup-btn-confirm" @tap="confirmAllocation">
          {{ allocateTask.pending.value ? '提交中...' : '确定' }}
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.page-container {
  min-height: 100vh;
  background: var(--color-background, #ecfeff);
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  padding-top: 20rpx;
}

.filter-section {
  padding: 0 32rpx 24rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  background: #ffffff;
  border-radius: 100rpx;
  padding: 20rpx 28rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid rgba(243, 244, 246, 0.8);
}

.search-bar .icon-svg {
  background-color: #9ca3af;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  color: #374151;
}

.search-placeholder {
  color: #d1d5db;
  font-size: 28rpx;
}

.filter-row {
  display: flex;
  gap: 20rpx;
}

.filter-picker-btn {
  flex: 1;
  background: #ffffff;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid rgba(243, 244, 246, 0.8);
  overflow: hidden;
}

.date-filter-btn {
  display: flex;
  align-items: center;
}

.date-picker-full {
  flex: 1;
}

.filter-picker-inner {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 20rpx 12rpx;
}

.filter-icon {
  background-color: #9ca3af;
  flex-shrink: 0;
}

.filter-value {
  flex: 1;
  font-size: 26rpx;
  color: #374151;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.filter-picker-btn .icon-chevron-down {
  width: 28rpx;
  height: 28rpx;
  background-color: #9ca3af;
  flex-shrink: 0;
}

.date-clear {
  padding: 20rpx 20rpx 20rpx 0;
  display: flex;
  align-items: center;
}

.date-clear .icon-svg {
  background-color: #d1d5db;
  width: 36rpx;
  height: 36rpx;
}

.list-section {
  padding: 0 32rpx;
}

.state-box {
  padding: 96rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.state-text {
  font-size: 28rpx;
  color: #6b7280;
}

.retry-btn {
  padding: 16rpx 40rpx;
  border-radius: 100rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 500;
}

.customer-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.customer-item {
  position: relative;
  background: var(--glass-bg, rgba(255, 255, 255, 0.75));
  backdrop-filter: var(--glass-blur, blur(20rpx));
  -webkit-backdrop-filter: var(--glass-blur, blur(20rpx));
  border: 1rpx solid var(--glass-border, rgba(255, 255, 255, 0.6));
  border-radius: var(--radius-lg, 28rpx);
  padding: 32rpx;
  box-shadow: var(--shadow-md, 0 8rpx 16rpx rgba(22, 78, 99, 0.06));
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.customer-item:active {
  transform: translateY(2rpx);
  box-shadow: var(--shadow-sm, 0 2rpx 4rpx rgba(22, 78, 99, 0.03));
  background: rgba(255, 255, 255, 0.85);
}

.item-checkbox {
  position: absolute;
  top: 28rpx;
  left: 24rpx;
  z-index: 10;
}

.intent-badge {
  position: absolute;
  top: 0;
  right: 0;
  padding: 10rpx 24rpx;
  border-radius: 0 24rpx 0 16rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.intent-high {
  background: linear-gradient(135deg, #fca5a5, #ef4444);
  color: #ffffff;
}

.intent-medium {
  background: linear-gradient(135deg, #fcd34d, #f59e0b);
  color: #ffffff;
}

.intent-low {
  background: linear-gradient(135deg, #86efac, #22c55e);
  color: #ffffff;
}

.item-header {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 24rpx;
  padding-right: 100rpx;
}

.item-header.with-checkbox {
  padding-left: 56rpx;
}

.avatar-bg {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-bg .icon-svg {
  width: 40rpx;
  height: 40rpx;
  background-color: #4f46e5;
}

.user-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.user-name-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-wrap: wrap;
}

.user-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
}

.user-phone-wrap {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.user-phone-wrap .icon-svg {
  width: 28rpx;
  height: 28rpx;
  background-color: #9ca3af;
}

.user-phone {
  font-size: 28rpx;
  color: #6b7280;
}

.allocation-tag {
  display: inline-flex;
  align-items: center;
  padding: 6rpx 20rpx;
  border-radius: 100rpx;
  font-size: 24rpx;
  font-weight: 500;
  width: fit-content;
}

.allocated {
  background: #ecfdf5;
  color: #059669;
}

.unallocated {
  background: #eff6ff;
  color: #2563eb;
}

.item-divider {
  height: 1rpx;
  background: #f3f4f6;
  margin-bottom: 24rpx;
}

.item-info-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx 0;
  margin-bottom: 24rpx;
}

.info-cell {
  width: 50%;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.info-cell-wide {
  width: 100%;
}

.info-label {
  font-size: 24rpx;
  color: #9ca3af;
}

.info-value {
  font-size: 26rpx;
  color: #374151;
  font-weight: 500;
}

.info-value.highlight {
  color: #2563eb;
}

.info-value.valid-yes {
  color: #059669;
}

.info-value.valid-no {
  color: #ef4444;
}

.info-clock {
  width: 26rpx;
  height: 26rpx;
  background-color: #9ca3af;
}

.item-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  flex-wrap: wrap;
}

.action-btn-secondary,
.action-btn-primary,
.action-btn-danger,
.action-btn-trajectory {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 14rpx 28rpx;
  border-radius: 16rpx;
  font-size: 26rpx;
  font-weight: 500;
  transition: all 150ms ease;
}

.action-btn-trajectory {
  background: rgba(8, 145, 178, 0.08);
  color: var(--color-primary, #0891b2);
  border: 1rpx solid rgba(8, 145, 178, 0.2);
}

.action-btn-trajectory .action-icon {
  background-color: var(--color-primary, #0891b2);
}

.action-btn-secondary {
  background: #f0f9ff;
  color: #0369a1;
  border: 1rpx solid #bae6fd;
}

.action-btn-primary {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  box-shadow: 0 4rpx 12rpx rgba(59, 130, 246, 0.25);
}

.action-btn-danger {
  background: #fef2f2;
  color: #ef4444;
  border: 1rpx solid #fee2e2;
}

.action-icon {
  width: 28rpx;
  height: 28rpx;
}

.action-btn-secondary .action-icon {
  background-color: #0369a1;
}

.action-btn-primary .action-icon {
  background-color: #ffffff;
}

.action-btn-danger .action-icon {
  background-color: #ef4444;
}

.list-footer {
  padding: 24rpx 0 16rpx;
  text-align: center;
  font-size: 24rpx;
  color: #9ca3af;
}

.bottom-placeholder {
  height: 160rpx;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 24rpx;
  padding: 20rpx 32rpx calc(28rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-top: 1rpx solid rgba(243, 244, 246, 0.8);
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  z-index: 50;
}

.bottom-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  height: 88rpx;
  border-radius: 100rpx;
  font-size: 30rpx;
  font-weight: 600;
}

.btn-outline {
  background: transparent;
  border: 2rpx solid #d1d5db;
  color: #6b7280;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.35);
}

.btn-icon {
  width: 32rpx;
  height: 32rpx;
}

.btn-outline .btn-icon {
  background-color: #6b7280;
}

.btn-primary .btn-icon {
  background-color: #ffffff;
}

.popup-mask {
  position: fixed;
  z-index: 99;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.45);
}

.popup-card {
  position: fixed;
  z-index: 999;
  left: 5%;
  width: 90%;
  top: 28%;
  background: #ffffff;
  border-radius: 32rpx;
  overflow: hidden;
  box-shadow: 0 24rpx 64rpx rgba(0, 0, 0, 0.15);
}

.popup-header {
  padding: 40rpx 40rpx 24rpx;
  border-bottom: 1rpx solid #f3f4f6;
}

.popup-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #111827;
}

.popup-body {
  padding: 32rpx 40rpx;
}

.popup-field {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.popup-field-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #374151;
}

.popup-picker {
  width: 100%;
}

.popup-picker-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  border-radius: 16rpx;
  padding: 24rpx 28rpx;
}

.popup-picker-value {
  font-size: 30rpx;
  color: #374151;
  flex: 1;
}

.popup-chevron {
  width: 32rpx;
  height: 32rpx;
  background-color: #9ca3af;
}

.popup-footer {
  display: flex;
  border-top: 1rpx solid #f3f4f6;
}

.popup-btn {
  flex: 1;
  text-align: center;
  padding: 32rpx 0;
  font-size: 32rpx;
  font-weight: 500;
}

.popup-btn-cancel {
  color: #6b7280;
  border-right: 1rpx solid #f3f4f6;
}

.popup-btn-confirm {
  color: #2563eb;
  font-weight: 600;
}

.icon-svg {
  width: 32rpx;
  height: 32rpx;
  background-color: currentColor;
  -webkit-mask-size: cover;
  mask-size: cover;
  display: inline-block;
  flex-shrink: 0;
}

.icon-search {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cline x1='21' y1='21' x2='16.65' y2='16.65'/%3E%3C/svg%3E");
}

.icon-user,
.icon-user-small {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E");
}

.icon-user-plus {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cline x1='19' y1='8' x2='19' y2='14'/%3E%3Cline x1='22' y1='11' x2='16' y2='11'/%3E%3C/svg%3E");
}

.icon-phone {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.99 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.92 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z'/%3E%3C/svg%3E");
}

.icon-calendar {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='18' x='3' y='4' rx='2' ry='2'/%3E%3Cline x1='16' x2='16' y1='2' y2='6'/%3E%3Cline x1='8' x2='8' y1='2' y2='6'/%3E%3Cline x1='3' x2='21' y1='10' y2='10'/%3E%3C/svg%3E");
}

.icon-clock {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpolyline points='12 6 12 12 16 14'/%3E%3C/svg%3E");
}

.icon-edit {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/%3E%3Cpath d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'/%3E%3C/svg%3E");
}

.icon-chevron-down {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
}

.icon-x-circle {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cline x1='15' y1='9' x2='9' y2='15'/%3E%3Cline x1='9' y1='9' x2='15' y2='15'/%3E%3C/svg%3E");
}

.icon-plus {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='12' y1='5' x2='12' y2='19'/%3E%3Cline x1='5' y1='12' x2='19' y2='12'/%3E%3C/svg%3E");
}

.icon-check {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'/%3E%3C/svg%3E");
}

.icon-check-square {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='9 11 12 14 22 4'/%3E%3Cpath d='M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'/%3E%3C/svg%3E");
}

.icon-activity {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='22 12 18 12 15 21 9 3 6 12 2 12'/%3E%3C/svg%3E");
}

.text-blue-600 {
  background-color: #2563eb;
}
</style>
