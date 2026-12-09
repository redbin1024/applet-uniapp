<script setup>
import { ref } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import {
  fetchPostpartumRecoveryPage,
  fetchRecoveryRecommendation,
  reportEventEnd,
  reportEventStart,
} from '../../api/clientSide.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'
import { useSessionStore } from '../../stores/session.js'
import { useAppFlowStore } from '../../stores/app-flow.js'

const session = useSessionStore()
const appFlow = useAppFlowStore()

const suiteList = ref([])
const pageList = ref([])
const sessionFrom = ref('')

/**
 * 将价格脱敏隐藏第二位字符用于热门推荐展示
 * @param {string|number} price 原始价格
 * @returns {string} 脱敏后的价格文本
 */
function maskRecommendPrice(price) {
  const str = String(price || '')
  if (str.length <= 1) return str
  return `${str.slice(0, 1)}*${str.slice(2, 10)}`
}

/** 加载产后康复项目列表 */
async function loadRecoveryList() {
  try {
    const res = await fetchPostpartumRecoveryPage({ pageSize: 1000, pageNum: 1 })
    pageList.value = Array.isArray(res?.rows) ? res.rows : []
  } catch (error) {
    showFeedback(error?.message || '获取产康列表失败')
  }
}

/** 加载产后康复热门推荐列表 */
async function loadRecommendations() {
  try {
    const res = await fetchRecoveryRecommendation()
    const list = Array.isArray(res?.data) ? res.data : []
    suiteList.value = list.map(item => ({
      ...item,
      prices: maskRecommendPrice(item.price),
    }))
  } catch (error) {
    showFeedback(error?.message || '获取推荐列表失败')
  }
}

onLoad(() => {
  const tenantId = session.tenantId
  const userInfo = session.userInfo
  sessionFrom.value = `${tenantId},${userInfo.nickname || ''},产后康复`
})

onShow(() => {
  loadRecommendations()
  loadRecoveryList()
  reportEventStart({
    eventType: 'PAGE_VIEW',
    pageUrl: 'pages/newPostpartum/newPostpartum',
    module: 'recovery',
    eventTime: Date.now(),
    pageTitle: '产后康复',
  })
})

onUnload(() => {
  const eventId = appFlow.consumeActiveEventId()
  if (eventId) {
    reportEventEnd({ eventId, leaveTime: Date.now() })
  }
})

/** 配置产后康复页面分享参数（自动合并全局封面图） */
useShare({
  title: '产后康复',
  path: '/pages/newPostpartum/newPostpartum',
})
</script>

<template>
  <view class="main">
    <view class="new-room-list">
      <view class="section-title">为您推荐</view>

      <view v-if="suiteList.length > 0" class="recommend-wrap">
        <view class="recommend-header">
          <image
            src="http://cdn.xiaodingdang1.com/2024/07/03/2a129af8ede54964aeac658d6a46ded8.png"
            class="recommend-logo"
          />
          <view class="recommend-title">最热产康推荐</view>
        </view>
        <view class="recommend-body">
          <image
            :src="suiteList[0].displayPhotos && suiteList[0].displayPhotos[0]"
            mode="aspectFill"
            class="recommend-thumb"
          />
          <view class="recommend-info">
            <view class="project-name">{{ suiteList[0].projectName }}</view>
            <view class="tag-row">
              <view v-for="(tag, idx) in suiteList[0].tag || []" :key="idx" class="tag-chip">
                {{ tag }}
              </view>
            </view>
            <view class="recommend-footer">
              <view class="price-box">
                <text class="price-currency">￥</text>
                <text class="price-val">{{ suiteList[0].prices }}</text>
              </view>
              <view class="contact-wrap">
                <image
                  src="http://cdn.xiaodingdang1.com/2024/07/03/9b9320a2b76644d49c7d2826f0287c1a.png"
                  class="floor-tag"
                />
                <button
                  show-message-card="true"
                  open-type="contact"
                  :send-message-title="suiteList[0].projectName"
                  :session-from="sessionFrom"
                  class="floor-btn"
                >
                  获取底价
                </button>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="section-title">产后康复</view>
      <view v-for="(item, index) in pageList" :key="item.projectId || index" class="project-card">
        <image
          :src="item.displayPhotos && item.displayPhotos[0]"
          mode="aspectFill"
          class="project-bg"
        />
        <view class="project-mask">
          <view class="mask-top">
            <view class="mask-title">{{ item.projectName }}</view>
            <view class="mask-en">Confinement Suite</view>
          </view>
          <view class="mask-bottom">
            <view class="mask-tags">
              <text v-for="(tag, idx) in item.tag || []" :key="idx">
                {{ tag }}<text v-if="idx < (item.tag || []).length - 1"> - </text>
              </text>
            </view>
            <view>立即查看</view>
          </view>
        </view>
      </view>

      <view v-if="pageList.length === 0" class="empty-tip">暂无产后康复项目</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f6f6f6;
  padding-bottom: 40rpx;
}

.new-room-list {
  padding: 24rpx;
}

.section-title {
  color: #333333;
  font-size: 34rpx;
  font-weight: bold;
}

.recommend-wrap {
  margin: 20rpx 0 40rpx;
}

.recommend-header {
  padding: 14rpx 34rpx 12rpx;
  background: linear-gradient(180deg, #ffea96 0%, #ffe063 100%);
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.recommend-logo {
  width: 180rpx;
  height: 60rpx;
}

.recommend-title {
  font-size: 24rpx;
  color: #333333;
  font-weight: bold;
}

.recommend-body {
  padding: 24rpx;
  background: #ffffff;
  display: flex;
  border-bottom-left-radius: 20rpx;
  border-bottom-right-radius: 20rpx;
}

.recommend-thumb {
  width: 200rpx;
  height: 200rpx;
  border-radius: 10rpx;
  flex-shrink: 0;
}

.recommend-info {
  margin-left: 24rpx;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.project-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 12rpx;
}

.tag-chip {
  background: #f2f2f2;
  font-size: 22rpx;
  color: #333333;
  padding: 6rpx 12rpx;
  border-radius: 6rpx;
}

.recommend-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 16rpx;
}

.price-currency {
  color: #333333;
  font-size: 24rpx;
  font-weight: bold;
}

.price-val {
  color: #333333;
  font-size: 36rpx;
  font-weight: bold;
}

.contact-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.floor-tag {
  width: 128rpx;
  height: 32rpx;
}

.floor-btn {
  background: #28170c;
  color: #ffe88b;
  font-size: 24rpx;
  border-radius: 6rpx;
  padding: 8rpx 16rpx;
  line-height: 1.4;
  margin: -6rpx 0 0;
}

.project-card {
  margin-top: 20rpx;
  position: relative;
  width: 100%;
  height: 250rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.project-bg {
  width: 100%;
  height: 100%;
  display: block;
}

.project-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 28rpx 36rpx;
  box-sizing: border-box;
}

.mask-title {
  font-size: 32rpx;
  font-weight: 600;
}

.mask-en {
  font-size: 18rpx;
  opacity: 0.85;
  margin-top: 4rpx;
}

.mask-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 24rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
