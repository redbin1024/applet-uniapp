<template>
  <view class="main">
    <scroll-view class="tab-bar-container" scroll-x>
      <view class="tab-bar">
        <view
          v-for="item in tabList"
          :key="item.index"
          :class="item.index === tabIndex ? 'activeTab' : 'tab'"
          @tap="switchTab(item.index)"
        >
          {{ item.name }}
        </view>
      </view>
    </scroll-view>

    <view class="content">
      <view class="lists">
        <view v-for="(item, index) in list" :key="item.id || index" class="list">
          <view class="listTitle">
            <view>
              <text>{{ item.customerName }}</text>
              <text class="listTitle1">{{ item.tel }}</text>
            </view>
            <view class="status">
              {{ Number(item.actualPaymentType) === 0 ? '已交定金' : Number(item.actualPaymentType) === 1 ? '已交合同金' : '' }}
            </view>
          </view>

          <view class="lists1">
            <view class="list1">
              <view class="list1_1">
                <view :class="Number(item.actualPaymentType) === 0 ? 'list1_2' : 'list1_2_1'">
                  {{ Number(item.actualPaymentType) === 0 ? '定' : Number(item.actualPaymentType) === 1 ? '合' : '' }}
                </view>
                <view class="list1_3">实收：</view>
              </view>
              <view>{{ item.paymentAmount }}元</view>
            </view>
            <view class="list1">签约人：{{ item.salesName }}</view>
          </view>

          <view class="list2">
            <view>签约套餐：</view>
            <view>{{ item.packageName }}</view>
          </view>
          <view class="list2">
            <view>签约时间：</view>
            <view>{{ item.contractSignDate }}</view>
          </view>
          <view class="list2">
            <view>服务开始时间：</view>
            <view>{{ item.serviceStartDate }}</view>
          </view>
          <view class="fgx"></view>

          <view class="list3">
            <view class="list3_1" @tap="makePhoneCall(item.salesTel)">
              <image
                src="http://cdn.xiaodingdang1.com/2024/09/05/2d9b7ed86f7c4972ad38e60ca9f29de9.png"
                class="call-icon"
              />
              <view class="list3_3">联系销售</view>
            </view>
            <view class="list3_2" @tap="openSignDetail(item.id)">
              <image
                src="http://cdn.xiaodingdang1.com/2024/09/05/0671aee3d873476baece6c1dbcb7096e.png"
                class="view-icon"
              />
              <view class="list3_3">查看</view>
            </view>
          </view>
        </view>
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
import { fetchContractPage } from '../api.js'

useShare()

const tabList = [
  { name: '全部', index: -1 },
  { name: '已交定金', index: 0 },
  { name: '已交合同金', index: 1 },
]

const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const list = ref([])
const tabIndex = ref(-1)

const newMonth = ref('')
const year = ref('')
const followerId = ref('')
const source = ref('')

/**
 * 分页查询成交签约订单列表。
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
    const now = new Date()
    const curYear = now.getFullYear()
    const curMon = now.getMonth() + 1
    const curDay = now.getDate()
    const params = { pageSize, pageNum: pageNum.value }
    if (followerId.value) params.userId = followerId.value
    if (source.value) params.source = source.value
    if (tabIndex.value !== -1) params.actualPaymentType = tabIndex.value
    const m = Number(newMonth.value)
    if (newMonth.value !== '' && newMonth.value !== undefined) {
      if (m === -3) params.contractSignDate = `${curYear}-${curMon}-${curDay}`
      else if (m === -1) params.monthDate = `${curYear}-${curMon}`
      else if (m !== -2 && !Number.isNaN(m)) params.monthDate = `${year.value}-${newMonth.value}`
    }
    const { rows } = await fetchContractPage(params)
    list.value = pageNum.value === 1 ? rows : list.value.concat(rows)
    hasMore.value = rows.length >= pageSize
  } catch (error) {
    uni.showToast({ title: error?.message || '获取成交订单失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 切换支付类型选项卡并重新加载列表。
 *
 * @param {number} index 选项卡值（-1 全部，0 定金，1 合同金）
 */
function switchTab(index) {
  tabIndex.value = index
  list.value = []
  loadList(true)
}

/**
 * 拨打签约销售电话。
 *
 * @param {string} tel 销售手机号
 */
function makePhoneCall(tel) {
  if (!tel) return
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

/**
 * 跳转查看签约详情页。
 *
 * @param {string} id 签约订单 ID
 */
function openSignDetail(id) {
  if (!id) return
  uni.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/signDetails/index?id=${id}` })
}

onLoad(options => {
  newMonth.value = options?.newMonth ?? ''
  year.value = options?.year ?? ''
  followerId.value = options?.followerId ?? ''
  source.value = options?.source ? decodeURIComponent(options.source) : ''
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
}

.tab-bar-container {
  white-space: nowrap;
  width: 100%;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 20;
  padding: 24rpx;
  background: #ffffff;
  box-sizing: border-box;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.tab-bar {
  display: inline-flex;
  white-space: nowrap;
}

.activeTab {
  color: #3f6fff;
  font-size: 34rpx;
  font-weight: bold;
  margin-right: 56rpx;
}

.tab {
  color: #aaaaaa;
  font-size: 34rpx;
  margin-right: 56rpx;
}

.content {
  padding: 20rpx 32rpx;
}

.lists {
  margin-top: 96rpx;
}

.list {
  background: #ffffff;
  padding: 30rpx;
  border-radius: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(37, 99, 235, 0.08);
}

.listTitle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 30rpx;
  color: #333333;
  font-weight: bold;
}

.listTitle1 {
  margin-left: 20rpx;
}

.status {
  padding: 8rpx 18rpx;
  border-radius: 10rpx;
  background: #e8eeff;
  color: #1456f0;
  font-size: 26rpx;
}

.lists1 {
  display: flex;
  color: #646a73;
  font-size: 28rpx;
  margin-top: 24rpx;
}

.list1 {
  display: flex;
  align-items: center;
  width: 50%;
}

.list1_1 {
  display: flex;
  align-items: center;
}

.list1_2,
.list1_2_1 {
  width: 36rpx;
  height: 36rpx;
  text-align: center;
  line-height: 36rpx;
  border-radius: 4rpx;
  font-size: 24rpx;
  color: #ffffff;
}

.list1_2 {
  background: #ff6c11;
}

.list1_2_1 {
  background: #3f6fff;
}

.list1_3 {
  margin-left: 10rpx;
}

.list2 {
  display: flex;
  color: #646a73;
  font-size: 28rpx;
  margin-top: 20rpx;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #d0d3d5;
  margin-top: 24rpx;
}

.list3 {
  display: flex;
  justify-content: space-around;
  margin-top: 24rpx;
}

.list3_1,
.list3_2 {
  display: flex;
  align-items: center;
  font-size: 28rpx;
}

.list3_1 {
  color: #3f6fff;
}

.list3_2 {
  color: #333333;
}

.call-icon {
  width: 24rpx;
  height: 24rpx;
}

.view-icon {
  width: 24rpx;
  height: 28rpx;
}

.list3_3 {
  margin-left: 10rpx;
}

.more {
  text-align: center;
  font-size: 24rpx;
  color: #aaaaaa;
  height: 80rpx;
  line-height: 80rpx;
}
</style>
