<template>
  <view class="dd-page">
    <view class="informIf1">
      <view class="informIf">
        <view class="informIf_1">筛选:</view>
        <view class="informIf_2">
          <picker mode="selector" :value="staffIndex" :range="userPage" range-key="name" @change="handleStaffChange">
            <view class="picker">{{ nickname }}</view>
          </picker>
        </view>
        <image
          src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
          class="arrow-icon"
        />
      </view>
    </view>

    <view class="main">
      <view class="list">
        <GuestCard
          v-for="(item, index) in list"
          :key="item.customerId || index"
          :item="item"
          :is-button-action="false"
          @action="openClientDetail(item.customerId)"
        />
      </view>
      <view v-if="!hasMore" class="more">没有更多数据了</view>
      <view v-else-if="loading" class="more">努力加载中....</view>
    </view>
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
const userId = ref('')
const nickname = ref('负责人')
const staffIndex = ref(0)
const userPage = ref([])

/**
 * 分页查询到店客资列表（customerType=3）。
 *
 * @param {boolean} [reset=false] 是否从第一页重新加载
 */
async function loadList(reset = false) {
  if (loading.value) return
  if (reset) {
    pageNum.value = 1
    hasMore.value = true
  }
  loading.value = true
  try {
    const params = { pageSize, pageNum: pageNum.value, customerType: 3 }
    if (source.value) params.source = source.value
    if (followerId.value) params.followerId = followerId.value
    if (userId.value) params.userId = userId.value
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
    const { rows } = await fetchCustomerTrackPage(params)
    list.value = pageNum.value === 1 ? rows : list.value.concat(rows)
    hasMore.value = rows.length >= pageSize
  } catch (error) {
    uni.showToast({ title: error?.message || '获取到店客资失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 加载负责人下拉筛选项。
 */
async function loadStaffOptions() {
  try {
    userPage.value = await fetchSalesOptions()
  } catch {}
}

/**
 * 切换负责人筛选项并重新查询列表。
 *
 * @param {{ detail: { value: string | number } }} event 下拉事件
 */
function handleStaffChange(event) {
  const idx = Number(event.detail.value)
  const target = userPage.value[idx]
  if (!target) return
  staffIndex.value = idx
  userId.value = target.userId
  nickname.value = target.name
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
  loadStaffOptions()
  loadList(true)
})

onReachBottom(() => {
  if (!hasMore.value || loading.value) return
  pageNum.value += 1
  loadList(false)
})
</script>

<style scoped>
.dd-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
}

.informIf1 {
  display: flex;
  padding: 20rpx 36rpx 0;
}

.informIf {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(15, 23, 42, 0.04);
}

.informIf_1 {
  color: #64748b;
  font-size: 26rpx;
}

.informIf_2 {
  color: #1e293b;
  font-size: 26rpx;
  font-weight: 600;
  margin: 0 20rpx 0 12rpx;
}

.arrow-icon {
  width: 20rpx;
  height: 13rpx;
}

.main {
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
</style>
