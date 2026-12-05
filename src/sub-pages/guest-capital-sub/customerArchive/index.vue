<template>
  <page-meta :page-style="popupOpen ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="main">
    <view class="content_wrapper">
      <view class="screen">
        <view class="screenInp">
          <input
            v-model="selName"
            class="search-input"
            type="text"
            placeholder="请输入客户姓名或手机号"
            @input="handleSearchInput"
          />
        </view>
        <view class="screen1">
          <view class="section">
            <view class="section__title">筛选:</view>
            <view class="section1">
              <picker
                mode="selector"
                :value="followerIndex"
                :range="followerList"
                range-key="name"
                @change="handleFollowerChange"
              >
                <view class="picker">{{ followerName }}</view>
              </picker>
              <view class="icon-svg icon-chevron-down"></view>
            </view>
          </view>

          <view class="section2">
            <view class="section1_1">
              <picker mode="date" fields="month" :value="date" @change="handleDateChange">
                <view class="picker1">{{ date || '请选择时间' }}</view>
              </picker>
              <view class="picker2">
                <view v-if="date" class="picker3" @tap.stop="clearDate">
                  <view class="icon-svg icon-x-circle"></view>
                </view>
                <view class="icon-svg icon-chevron-down"></view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view
        v-for="(item, index) in archiveList"
        :key="item.archiveId || index"
        class="list"
        @tap="openArchiveDetail(item.archiveId)"
      >
        <view class="list1">
          <view class="listName">{{ item.name || '--' }}</view>
          <view class="listPhone">{{ item.tel || '--' }}</view>
        </view>
        <view class="meta-grid">
          <view class="meta-item">
            <text class="meta-label">线索来源：</text>
            <text class="meta-value">{{ item.source || '--' }}</text>
          </view>
          <view class="meta-item">
            <text class="meta-label">创建人：</text>
            <text class="meta-value">{{ item.createByName || '--' }}</text>
          </view>
          <view class="meta-item meta-item-wide">
            <text class="meta-label">创建日期：</text>
            <text class="meta-value">{{ item.archiveTime || '--' }}</text>
          </view>
        </view>
      </view>

      <view v-if="!loading && !archiveList.length" class="empty-tip">暂无客户存档记录</view>
    </view>

    <view v-if="popupOpen" class="popup-box" @tap="closeAllocationPopup"></view>
    <view v-if="popupOpen" class="info-center">
      <view class="row-info1">
        <view class="floorTitle">分配客户</view>
        <view class="floors_1">
          <view class="floors_2">员工姓名</view>
          <view class="floor">
            <picker
              mode="selector"
              :value="assignStaffIndex"
              :range="followerList"
              range-key="name"
              @change="handleAssignStaffChange"
            >
              <view class="pickers">
                <view class="picker">{{ assignStaffName || '请选择' }}</view>
                <view class="icon-svg icon-chevron-down"></view>
              </view>
            </picker>
          </view>
        </view>
        <view class="row-btn">
          <view class="left-btn" @tap="closeAllocationPopup">取消</view>
          <view class="right-btn" @tap="confirmAllocation">确定</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import {
  allocateCustomer,
  fetchCustomerArchivePage,
  fetchSalesOptions,
  fetchSeasTotal,
} from '../api.js'

useShare()

const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const archiveList = ref([])
const selName = ref('')
const date = ref('')
const followerList = ref([])
const followerIndex = ref(0)
const followerName = ref('负责人')
const followerId = ref('')

const popupOpen = ref(false)
const assignStaffIndex = ref(0)
const assignStaffName = ref('')
const assignUserId = ref('')
const selectedCustomerIds = ref([])

/**
 * 分页加载客户存档列表。
 *
 * @param {boolean} [reset=false] 是否从第一页重新加载
 */
async function loadArchiveList(reset = false) {
  if (loading.value) return
  if (reset) {
    pageNum.value = 1
    hasMore.value = true
  }
  loading.value = true
  try {
    const params = { pageSize, pageNum: pageNum.value }
    if (selName.value.trim()) params.name = selName.value.trim()
    if (date.value) params.archiveTime = date.value
    if (followerId.value) params.createBy = followerId.value
    const { rows } = await fetchCustomerArchivePage(params)
    archiveList.value = pageNum.value === 1 ? rows : archiveList.value.concat(rows)
    hasMore.value = rows.length >= pageSize
  } catch (error) {
    uni.showToast({ title: error?.message || '获取客户存档失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 加载销售人员下拉选项和公海汇总数。
 */
async function loadSalesAndTotals() {
  try {
    followerList.value = await fetchSalesOptions()
    await fetchSeasTotal().catch(() => {})
  } catch (error) {
    uni.showToast({ title: error?.message || '获取销售列表失败', icon: 'none' })
  }
}

/**
 * 输入关键字实时检索客户存档。
 */
function handleSearchInput() {
  loadArchiveList(true)
}

/**
 * 选择负责人筛选条件并重新加载存档列表。
 *
 * @param {{ detail: { value: string | number } }} event 下拉选择事件
 */
function handleFollowerChange(event) {
  const index = Number(event.detail.value)
  const target = followerList.value[index]
  if (!target) return
  followerIndex.value = index
  followerName.value = target.name
  followerId.value = target.userId
  loadArchiveList(true)
}

/**
 * 选择存档月份并重新查询。
 *
 * @param {{ detail: { value: string } }} event 日期选择事件
 */
function handleDateChange(event) {
  date.value = event.detail.value
  loadArchiveList(true)
}

/**
 * 清除月份筛选并恢复全量存档列表。
 */
function clearDate() {
  date.value = ''
  loadArchiveList(true)
}

/**
 * 跳转查看客户存档详情页。
 *
 * @param {string} archiveId 存档记录 ID
 */
function openArchiveDetail(archiveId) {
  if (!archiveId) return
  uni.navigateTo({ url: `/sub-pages/guest-capital-sub/customerArchiveDetails/index?archiveId=${archiveId}` })
}

/**
 * 选择待分配的目标员工。
 *
 * @param {{ detail: { value: string | number } }} event 下拉选择事件
 */
function handleAssignStaffChange(event) {
  const index = Number(event.detail.value)
  const target = followerList.value[index]
  if (!target) return
  assignStaffIndex.value = index
  assignStaffName.value = target.name
  assignUserId.value = target.userId
}

/**
 * 关闭分配客户弹窗并重置临时选择。
 */
function closeAllocationPopup() {
  popupOpen.value = false
  assignStaffName.value = ''
  assignUserId.value = ''
}

/**
 * 提交客户分配请求并刷新列表。
 */
async function confirmAllocation() {
  if (!assignUserId.value) {
    uni.showToast({ title: '请选择需要分配的员工', icon: 'none' })
    return
  }
  try {
    await allocateCustomer({ customerIds: selectedCustomerIds.value, userId: assignUserId.value })
    uni.showToast({ title: '分配成功', icon: 'none' })
    selectedCustomerIds.value = []
    closeAllocationPopup()
    loadArchiveList(true)
  } catch (error) {
    uni.showToast({ title: error?.message || '分配失败', icon: 'none' })
  }
}

onShow(() => {
  loadArchiveList(true)
  loadSalesAndTotals()
})

onReachBottom(() => {
  if (!hasMore.value || loading.value) return
  pageNum.value += 1
  loadArchiveList(false)
})
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: #f0f9ff;
}

.content_wrapper {
  padding: 24rpx;
  box-sizing: border-box;
}

.screen {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  margin-bottom: 12rpx;
}

.screenInp {
  background: rgba(255, 255, 255, 0.85);
  border: 1rpx solid rgba(8, 145, 178, 0.15);
  border-radius: 999rpx;
  padding: 0 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(8, 145, 178, 0.06);
}

.search-input {
  height: 76rpx;
  line-height: 76rpx;
  font-size: 28rpx;
  color: #0f172a;
}

.screen1 {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
  width: 100%;
}

.section,
.section2 {
  display: flex;
  flex: 1;
  min-width: 0;
  background: rgba(255, 255, 255, 0.85);
  border: 1rpx solid rgba(8, 145, 178, 0.15);
  height: 80rpx;
  align-items: center;
  border-radius: 16rpx;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.section__title {
  font-size: 26rpx;
  color: #94a3b8;
  margin-right: 8rpx;
  flex-shrink: 0;
}

.section1,
.section1_1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
  min-width: 0;
  height: 100%;
}

.picker,
.picker1 {
  font-size: 26rpx;
  color: #0f172a;
  font-weight: bold;
  height: 80rpx;
  line-height: 80rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.picker2 {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-shrink: 0;
}

.picker3 {
  display: flex;
  align-items: center;
  justify-content: center;
}

.list {
  background: rgba(255, 255, 255, 0.92);
  border: 1rpx solid rgba(8, 145, 178, 0.12);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-top: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(8, 145, 178, 0.08);
}

.list1 {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.listName {
  color: #0f172a;
  font-size: 32rpx;
  font-weight: bold;
}

.listPhone {
  color: #475569;
  font-size: 28rpx;
  margin-left: 24rpx;
  font-weight: 500;
}

.meta-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx 0;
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
  color: #475569;
}

.meta-value {
  color: #0f172a;
  font-weight: 600;
}

.empty-tip {
  padding: 120rpx 0;
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
}

.popup-box {
  position: fixed;
  z-index: 99;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
}

.info-center {
  position: fixed;
  z-index: 999;
  left: 32rpx;
  right: 32rpx;
  top: 28%;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 24rpx 64rpx rgba(15, 23, 42, 0.15);
}

.floorTitle {
  padding: 36rpx 40rpx 24rpx;
  font-size: 34rpx;
  font-weight: bold;
  color: #0f172a;
  text-align: center;
  border-bottom: 1rpx solid rgba(22, 78, 99, 0.06);
}

.floors_1 {
  display: flex;
  align-items: center;
  padding: 40rpx;
  gap: 16rpx;
}

.floors_2 {
  font-size: 28rpx;
  font-weight: bold;
  color: #475569;
  flex-shrink: 0;
}

.floor {
  flex: 1;
  background: rgba(8, 145, 178, 0.04);
  border: 1rpx solid rgba(8, 145, 178, 0.15);
  border-radius: 16rpx;
  padding: 0 24rpx;
}

.pickers {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.row-btn {
  display: flex;
  border-top: 1rpx solid rgba(22, 78, 99, 0.06);
}

.left-btn,
.right-btn {
  flex: 1;
  text-align: center;
  padding: 30rpx 0;
  font-size: 30rpx;
  font-weight: bold;
}

.left-btn {
  color: #475569;
  border-right: 1rpx solid rgba(22, 78, 99, 0.06);
}

.right-btn {
  color: #0891b2;
}

.icon-svg {
  width: 28rpx;
  height: 28rpx;
  background-color: #94a3b8;
  -webkit-mask-size: cover;
  mask-size: cover;
  display: inline-block;
  flex-shrink: 0;
}

.icon-chevron-down {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
}

.icon-x-circle {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cline x1='15' y1='9' x2='9' y2='15'/%3E%3Cline x1='9' y1='9' x2='15' y2='15'/%3E%3C/svg%3E");
}
</style>
