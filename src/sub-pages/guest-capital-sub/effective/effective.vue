<template>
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
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { fetchCustomerTrackPage } from '../api.js'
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

/**
 * 分页查询有效客资列表（customerType=2）。
 *
 * @param {boolean} [reset=false] 是否重置回第一页
 */
async function loadList(reset = false) {
  if (loading.value) return
  if (reset) {
    pageNum.value = 1
    hasMore.value = true
  }
  loading.value = true
  try {
    const params = { pageSize, pageNum: pageNum.value, customerType: 2 }
    if (source.value) params.source = source.value
    if (followerId.value) params.followerId = followerId.value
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
    uni.showToast({ title: error?.message || '获取有效客资失败', icon: 'none' })
  } finally {
    loading.value = false
  }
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
</style>
