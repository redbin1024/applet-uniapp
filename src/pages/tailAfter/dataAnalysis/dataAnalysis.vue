<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import BottomTab from '../../../ui/BottomTab.vue'
import { fetchLastVisitorList } from '../../../api/management.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('宝妈社区数据分析')

const DEFAULT_AVATAR = 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'

const pageNum = ref(1)
const hasMore = ref(false)
const userStatsList = ref([])

/**
 * 分页加载最近访问的微信用户列表
 * @param {boolean} reset 是否从第一页重新加载
 */
async function loadVisitors(reset = false) {
  if (reset) {
    pageNum.value = 1
    userStatsList.value = []
  }
  try {
    const res = await fetchLastVisitorList({ pageSize: 10, pageNum: pageNum.value })
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === 10
    userStatsList.value = pageNum.value === 1 ? rows : userStatsList.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取访问用户失败')
  }
}

/**
 * 跳转模块数据分析详情页
 * @param {string} name 模块中文名
 * @param {string} moduleKey 模块编码
 */
function openAnalysisModule(name, moduleKey) {
  uni.navigateTo({
    url: `/pages/management/analysisDetails/analysisDetails?name=${encodeURIComponent(name)}&module=${moduleKey}`,
  })
}

/** 跳转更多最近访问访客页 */
function openMoreVisitors() {
  uni.navigateTo({
    url: '/pages/management/autoFitMore/autoFitMore?title=最近访问&type=1',
  })
}

/**
 * 跳转至单个用户访问分析详情页
 * @param {string|number} userId 用户 ID
 */
function openUserDetail(userId) {
  if (!userId) return
  uni.navigateTo({
    url: `/pages/management/dataAnalysisDetails/dataAnalysisDetails?userId=${userId}`,
  })
}

/**
 * 拨打访客电话
 * @param {string} tel 手机号
 */
function handlePhoneCall(tel) {
  if (!tel) {
    showFeedback('该访客暂未留电')
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

onLoad(() => {
  loadVisitors(true)
})

onReachBottom(() => {
  if (hasMore.value) {
    pageNum.value += 1
    loadVisitors(false)
  }
})
</script>

<template>
  <view class="tail-analysis-page">
    <PageNavigation title="宝妈社区" :back="false" />
    <view class="main">
      <view class="title">艾尔高端月子会所</view>
      <view class="normal1">
        <image
          src="http://cdn.xiaodingdang1.com/2024/07/11/8c35be53d1cc40718ad4e27e23ea67ac.png"
          class="normal-icon"
        />
        <view class="normal">账号正常</view>
      </view>

      <view class="content">
        <view class="content1">
          <view class="content1-left" @tap="openAnalysisModule('月子套房', 'room')">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/12/435658352ef54cf88cad361f8f0c8fce.png"
              class="card-room"
            />
          </view>
          <view class="content1-right">
            <view @tap="openAnalysisModule('月子膳食', 'meal')">
              <image
                src="http://cdn.xiaodingdang1.com/2024/07/12/c382e4b46a7d495695df0775a2d0c038.png"
                class="card-meal"
              />
            </view>
            <view @tap="openAnalysisModule('护理团队', 'staff')">
              <image
                src="http://cdn.xiaodingdang1.com/2024/07/12/d1591292371945338ce007e286770a2e.png"
                class="card-staff"
              />
            </view>
          </view>
        </view>
        <view class="content2">
          <view @tap="openAnalysisModule('产后康复', 'recovery')">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/12/e9e873a5a3bc4db2b47f8dc662253f57.png"
              class="card-wide"
            />
          </view>
          <view @tap="openAnalysisModule('宝妈社区', 'community')">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/12/ad776d2982e443fbbee89e70f711c1ec.png"
              class="card-wide"
            />
          </view>
        </view>
      </view>

      <view class="auto-fit">
        <view class="auto-fit-title">最近访问</view>
        <view class="auto-fit-more" @tap="openMoreVisitors">
          <view class="more-text">更多</view>
          <image
            src="http://cdn.xiaodingdang1.com/2024/07/11/7b199e7614964ca8b9f2fc1170cfd70f.png"
            class="more-arrow"
          />
        </view>
      </view>

      <view v-for="(item, index) in userStatsList" :key="item.userId || index" class="list">
        <view class="list1" @tap="openUserDetail(item.userId)">
          <image :src="item.avatar || DEFAULT_AVATAR" mode="aspectFill" class="avatar" />
          <view class="list2">
            <view class="name">{{ item.nickname || '微信用户' }}</view>
            <view class="list3">
              <text class="sitem">{{ item.address || '--' }}</text>
              <text v-if="item.tel" class="phone">{{ item.tel }}</text>
            </view>
          </view>
        </view>
        <view class="phone-call" @tap="handlePhoneCall(item.tel)">联系客户</view>
      </view>
    </view>

    <view class="blank" />
    <BottomTab variant="tailAfter" :selected="1" />
  </view>
</template>

<style scoped lang="scss">
.tail-analysis-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #c6d8fa 0%, #f3f3f4 100%);
}

.main {
  padding: 24rpx 24rpx 20rpx;
  box-sizing: border-box;
}

.title {
  font-size: 36rpx;
  color: #333333;
  font-weight: bold;
}

.normal1 {
  display: flex;
  background: #ffffff;
  border-radius: 100rpx;
  width: 156rpx;
  height: 44rpx;
  align-items: center;
  justify-content: center;
  margin-top: 18rpx;
}

.normal-icon {
  width: 18rpx;
  height: 22rpx;
}

.normal {
  color: #000000;
  font-size: 24rpx;
  margin-left: 8rpx;
}

.content {
  padding: 14rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.65);
  border: 1rpx solid #ffffff;
  margin: 24rpx 0;
}

.content1 {
  display: flex;
  justify-content: space-between;
  gap: 10rpx;
}

.card-room {
  width: 340rpx;
  height: 248rpx;
  display: block;
}

.content1-right {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-meal,
.card-staff {
  width: 320rpx;
  height: 118rpx;
  display: block;
}

.content2 {
  display: flex;
  justify-content: space-between;
  margin-top: 12rpx;
}

.card-wide {
  width: 332rpx;
  height: 132rpx;
  display: block;
}

.auto-fit {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.auto-fit-title {
  font-size: 34rpx;
  color: #333333;
  font-weight: bold;
}

.auto-fit-more {
  display: flex;
  align-items: center;
}

.more-text {
  color: #aaaaaa;
  font-size: 22rpx;
  margin-right: 8rpx;
}

.more-arrow {
  width: 10rpx;
  height: 18rpx;
}

.list {
  border-radius: 20rpx;
  background: #ffffff;
  padding: 24rpx 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.list1 {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.list2 {
  margin-left: 20rpx;
  flex: 1;
  min-width: 0;
}

.name {
  color: #333333;
  font-size: 32rpx;
  font-weight: 500;
}

.list3 {
  color: #777777;
  margin-top: 14rpx;
  font-size: 26rpx;
}

.phone {
  margin-left: 12rpx;
}

.phone-call {
  background: #d9e0f1;
  padding: 12rpx 18rpx;
  border-radius: 8rpx;
  color: #3f6fff;
  font-size: 26rpx;
  font-weight: bold;
  flex-shrink: 0;
  margin-left: 12rpx;
}

.blank {
  height: 150rpx;
}
</style>
