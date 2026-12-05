<template>
  <view class="main">
    <view class="search-bar">
      <view class="search-input-wrap">
        <input
          v-model="keyword"
          class="search-input"
          type="text"
          placeholder="搜索客户姓名或手机号"
          placeholder-class="search-placeholder"
          @confirm="handleSearchConfirm"
        />
        <view v-if="keyword" class="clear-icon" @tap="handleClearSearch">×</view>
      </view>
      <view class="search-btn" @tap="handleSearchConfirm">搜索</view>
    </view>

    <view class="filter-bar">
      <picker
        class="filter-picker"
        :range="followerList"
        range-key="name"
        :value="followerIndex"
        @change="handleFollowerChange"
      >
        <view class="filter-item">
          <text class="filter-label">负责人：</text>
          <text class="filter-val">{{ followerName }}</text>
          <view class="arrow-down"></view>
        </view>
      </picker>

      <picker class="filter-picker" :range="intentList" :value="intentIndex" @change="handleIntentChange">
        <view class="filter-item">
          <text class="filter-label">意向度：</text>
          <text class="filter-val">{{ intentName }}</text>
          <view class="arrow-down"></view>
        </view>
      </picker>
    </view>

    <view class="list">
      <GuestCard
        v-for="(item, index) in list"
        :key="item.customerId || index"
        :item="item"
        :is-button-action="true"
        @action="openClientDetail(item.customerId)"
      />
    </view>

    <view v-if="!hasMore" class="more">没有更多数据了</view>
    <view v-else-if="loading" class="more">努力加载中....</view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { fetchCustomerTrackPage, fetchSalesOptions } from '../api.js'
import GuestCard from '../components/GuestCard.vue'

useShare()

const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const list = ref([])

const newMonth = ref('')
const year = ref('')
const source = ref('')
const followerId = ref('')
const customerType = ref(0)
const keyword = ref('')

const followerList = ref([{ name: '全部', userId: '' }])
const followerIndex = ref(0)
const followerName = ref('全部')

const intentList = ['全部', '高意向', '中意向', '低意向']
const intentIndex = ref(0)
const intentName = ref('全部')
const intentLevel = ref('')

/**
 * 组装客资跟踪列表的分页与周期查询参数。
 *
 * @returns {Record<string, any>} 接口参数对象
 */
function buildQueryParams() {
  const params = {
    pageSize,
    pageNum: pageNum.value,
    customerType: customerType.value,
  }
  const m = Number(newMonth.value)
  if (newMonth.value !== '' && newMonth.value !== undefined) {
    if (m === -3) params.queryPeriod = 2
    else if (m === -1) params.queryPeriod = 0
    else if (m === -2) params.queryPeriod = 1
    else if (!Number.isNaN(m)) {
      params.queryPeriod = 1
      if (Number(year.value) === 1) {
        params.month = 12
        params.year = Number(year.value) - 1
      } else {
        params.month = m - 1
        params.year = year.value
      }
    }
  }
  if (source.value) params.source = source.value
  if (followerId.value) params.followerId = followerId.value
  if (intentLevel.value && intentLevel.value !== '全部') params.intentLeve = intentLevel.value
  if (keyword.value.trim()) params.keyword = keyword.value.trim()
  return params
}

/**
 * 分页加载毛客列表数据。
 *
 * @param {boolean} [reset=false] 是否重置到第一页
 */
async function loadList(reset = false) {
  if (loading.value) return
  if (reset) {
    pageNum.value = 1
    hasMore.value = true
  }
  loading.value = true
  try {
    const { rows } = await fetchCustomerTrackPage(buildQueryParams())
    list.value = pageNum.value === 1 ? rows : list.value.concat(rows)
    hasMore.value = rows.length >= pageSize
  } catch (error) {
    uni.showToast({ title: error?.message || '获取毛客列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 加载负责人下拉筛选项，若路由带 followerId 则自动高亮对应员工。
 */
async function loadFollowers() {
  try {
    const options = await fetchSalesOptions()
    followerList.value = [{ name: '全部', userId: '' }, ...options]
    if (followerId.value) {
      const idx = followerList.value.findIndex(item => String(item.userId) === String(followerId.value))
      if (idx !== -1) {
        followerIndex.value = idx
        followerName.value = followerList.value[idx].name
      }
    }
  } catch {}
}

/**
 * 切换负责人筛选项并重新查询。
 *
 * @param {{ detail: { value: string | number } }} event 下拉事件
 */
function handleFollowerChange(event) {
  const idx = Number(event.detail.value)
  const target = followerList.value[idx]
  if (!target) return
  followerIndex.value = idx
  followerName.value = target.name
  followerId.value = target.userId
  loadList(true)
}

/**
 * 切换意向度筛选项并重新查询。
 *
 * @param {{ detail: { value: string | number } }} event 下拉事件
 */
function handleIntentChange(event) {
  const idx = Number(event.detail.value)
  const target = intentList[idx]
  if (!target) return
  intentIndex.value = idx
  intentName.value = target
  intentLevel.value = target
  loadList(true)
}

/**
 * 执行关键字搜索查询。
 */
function handleSearchConfirm() {
  loadList(true)
}

/**
 * 清空搜索关键字并重置列表。
 */
function handleClearSearch() {
  keyword.value = ''
  loadList(true)
}

/**
 * 跳转查看客户详情。
 *
 * @param {string} customerId 客户 ID
 */
function openClientDetail(customerId) {
  if (!customerId) return
  uni.navigateTo({ url: `/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=${customerId}` })
}

onLoad(options => {
  newMonth.value = options?.newMonth ?? ''
  year.value = options?.year ?? ''
  source.value = options?.source ? decodeURIComponent(options.source) : ''
  followerId.value = options?.followerId ?? ''
  customerType.value = options?.customerType !== undefined ? Number(options.customerType) : 0
  loadFollowers()
  loadList(true)
})

onReachBottom(() => {
  if (!hasMore.value || loading.value) return
  pageNum.value += 1
  loadList(false)
})
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
  padding: 24rpx 36rpx;
  box-sizing: border-box;
}

.more {
  text-align: center;
  font-size: 24rpx;
  color: #aaaaaa;
  height: 80rpx;
  line-height: 80rpx;
}

.filter-bar {
  display: flex;
  gap: 20rpx;
  margin-bottom: 24rpx;
}

.filter-picker {
  flex: 1;
}

.filter-item {
  background: rgba(255, 255, 255, 0.9);
  border: 2rpx solid rgba(229, 231, 235, 0.7);
  border-radius: 20rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 24rpx;
}

.filter-label {
  font-size: 26rpx;
  color: #64748b;
  font-weight: 500;
}

.filter-val {
  font-size: 26rpx;
  color: #1e293b;
  font-weight: 600;
  max-width: 140rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrow-down {
  width: 0;
  height: 0;
  border-left: 8rpx solid transparent;
  border-right: 8rpx solid transparent;
  border-top: 8rpx solid #64748b;
  margin-left: 10rpx;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.search-input-wrap {
  flex: 1;
  background: rgba(255, 255, 255, 0.9);
  border: 2rpx solid rgba(229, 231, 235, 0.7);
  border-radius: 20rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.search-input {
  flex: 1;
  height: 76rpx;
  line-height: 76rpx;
  font-size: 26rpx;
  color: #1e293b;
}

.search-placeholder {
  color: #94a3b8;
}

.clear-icon {
  font-size: 36rpx;
  color: #94a3b8;
  padding: 0 10rpx;
}

.search-btn {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 600;
  height: 80rpx;
  line-height: 80rpx;
  padding: 0 32rpx;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(59, 130, 246, 0.2);
}
</style>
