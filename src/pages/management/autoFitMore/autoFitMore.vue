<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { fetchLastVisitorList, fetchModuleVisitorList } from '../../../api/management.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('数据分析')

const DEFAULT_AVATAR = 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'

const loading = ref(false)
const pageNum = ref(1)
const hasMore = ref(false)
const userStatsList = ref([])
const ifType = ref('')
const title = ref('数据分析')
const moduleName = ref('')

/**
 * 分页查询访客列表（支持最近访问、访问时长最长、浏览次数最多三种模式）
 * @param {boolean} reset 是否重置分页从第一页重新加载
 */
async function loadUserStatsList(reset = false) {
  if (reset) {
    pageNum.value = 1
    userStatsList.value = []
  }
  loading.value = true
  try {
    const isLastMode = String(ifType.value) === '1'
    const params = { pageSize: 10, pageNum: pageNum.value }
    if (!isLastMode) {
      params.orderBy = String(ifType.value) === '2' ? 'viewTime' : 'viewNum'
      params.module = moduleName.value
    }
    const res = isLastMode
      ? await fetchLastVisitorList(params)
      : await fetchModuleVisitorList(params)
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === 10
    userStatsList.value = pageNum.value === 1 ? rows : userStatsList.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取访客列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 点击访客卡片跳转至用户行为轨迹详情页
 * @param {object} item 访客记录
 */
function handleOpenVisitorDetail(item) {
  uni.navigateTo({
    url: `/sub-pages/analysis-sub/newDataAnalysis/newDataAnalysis?userId=${item.userId}&item=${encodeURIComponent(JSON.stringify(item))}`,
  })
}

/**
 * 拨打访客联系电话
 * @param {string} tel 手机号
 */
function handlePhoneCall(tel) {
  if (!tel) {
    showFeedback('该访客暂未留电')
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

onLoad((options = {}) => {
  title.value = options.title ? decodeURIComponent(options.title) : '数据分析'
  ifType.value = options.type || '1'
  moduleName.value = options.module || ''
  loadUserStatsList(true)
})

onReachBottom(() => {
  if (hasMore.value && !loading.value) {
    pageNum.value += 1
    loadUserStatsList(false)
  }
})
</script>

<template>
  <view class="auto-fit-page">
    <PageNavigation :title="title" :back="true" />
    <view class="page-container">
      <view class="recent-section">
        <view class="section-header">
          <text class="section-title">{{ title }}</text>
        </view>

        <view class="user-list">
          <view v-for="(item, index) in userStatsList" :key="item.userId || index" class="user-item">
            <view class="user-info" @tap="handleOpenVisitorDetail(item)">
              <image :src="item.avatar || DEFAULT_AVATAR" mode="aspectFill" class="user-avatar" />
              <view class="user-detail">
                <view class="user-name">{{ item.nickname || '微信用户' }}</view>
                <view class="user-meta">
                  <text class="user-location">{{ item.ipLocation || '--' }}</text>
                  <text v-if="item.tel" class="user-phone">{{ item.tel }}</text>
                </view>
                <view class="user-time">
                  <text class="user-time-label">
                    {{ String(ifType) === '2' ? '访问时长：' : String(ifType) === '3' ? '访问次数：' : '最近访问：' }}
                  </text>
                  <text v-if="String(ifType) === '2'" class="user-time-value">{{ item.viewTimeStr || '--' }}</text>
                  <text v-else-if="String(ifType) === '3'" class="user-time-value">{{ item.viewNum ?? '--' }}</text>
                  <text v-else class="user-time-value">{{ item.lastLoginTime || '--' }}</text>
                </view>
              </view>
            </view>
            <view class="contact-btn" @tap="handlePhoneCall(item.tel)">
              <text>联系客户</text>
            </view>
          </view>
        </view>

        <view v-if="!hasMore && userStatsList.length > 0" class="load-tip">没有更多数据了</view>
        <view v-if="loading" class="load-tip">努力加载中....</view>
        <view v-if="!loading && userStatsList.length === 0" class="load-tip">暂无访问数据</view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.auto-fit-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
}

.page-container {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 30rpx 36rpx;
}

.recent-section {
  margin-bottom: 40rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #1e293b;
}

.user-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.user-item {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.user-info {
  display: flex;
  align-items: center;
  flex: 1;
  overflow: hidden;
}

.user-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  flex-shrink: 0;
  margin-right: 20rpx;
}

.user-detail {
  flex: 1;
  overflow: hidden;
}

.user-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #1e293b;
  margin-bottom: 6rpx;
}

.user-meta {
  display: flex;
  align-items: center;
  margin-bottom: 6rpx;
}

.user-location {
  font-size: 24rpx;
  color: #94a3b8;
}

.user-phone {
  font-size: 24rpx;
  color: #3b82f6;
  margin-left: 12rpx;
}

.user-time {
  display: flex;
  align-items: center;
}

.user-time-label {
  font-size: 22rpx;
  color: #94a3b8;
}

.user-time-value {
  font-size: 22rpx;
  color: #64748b;
}

.contact-btn {
  flex-shrink: 0;
  background: #eff6ff;
  color: #3b82f6;
  font-size: 26rpx;
  font-weight: bold;
  padding: 14rpx 24rpx;
  border-radius: 16rpx;
  margin-left: 16rpx;
}

.load-tip {
  text-align: center;
  font-size: 24rpx;
  color: #94a3b8;
  height: 80rpx;
  line-height: 80rpx;
  margin-top: 10rpx;
}
</style>
