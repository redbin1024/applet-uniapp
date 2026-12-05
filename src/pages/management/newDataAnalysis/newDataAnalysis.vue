<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { fetchLastVisitorList } from '../../../api/management.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

const session = useSessionStore()
useShare('数据分析')

const DEFAULT_AVATAR = 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'

const moduleCards = [
  { name: '月子套房', module: 'room', desc: '套房数据分析', grad: 'grad-amber', icon: 'icon-home' },
  { name: '宝妈社区', module: 'community', desc: '社区数据分析', grad: 'grad-blue', icon: 'icon-users' },
  { name: '产后康复', module: 'recovery', desc: '康复数据', grad: 'grad-pink', icon: 'icon-heart' },
  { name: '月子膳食', module: 'meal', desc: '膳食数据', grad: 'grad-orange', icon: 'icon-clipboard' },
  { name: '护理团队', module: 'staff', desc: '团队数据', grad: 'grad-cyan', icon: 'icon-stethoscope' },
]

const companyName = ref('')
const loading = ref(false)
const pageNum = ref(1)
const hasMore = ref(false)
const userStatsList = ref([])

/**
 * 分页加载最近访问的微信用户列表
 * @param {boolean} reset 是否重置分页从第一页加载
 */
async function loadVisitors(reset = false) {
  if (reset) {
    pageNum.value = 1
    userStatsList.value = []
  }
  loading.value = true
  try {
    const res = await fetchLastVisitorList({ pageSize: 10, pageNum: pageNum.value })
    const rows = Array.isArray(res?.rows) ? res.rows : []
    const formatted = rows.map(item => ({
      ...item,
      lastLoginTime: item.lastLoginTime ? String(item.lastLoginTime).slice(5) : '',
    }))
    hasMore.value = rows.length === 10
    userStatsList.value = pageNum.value === 1 ? formatted : userStatsList.value.concat(formatted)
  } catch (error) {
    showFeedback(error?.message || '获取访问列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 点击模块卡片跳转至对应模块的数据分析明细页
 * @param {{ name: string, module: string }} mod 模块配置
 */
function handleOpenModule(mod) {
  uni.navigateTo({
    url: `/pages/management/analysisDetails/analysisDetails?name=${encodeURIComponent(mod.name)}&module=${mod.module}`,
  })
}

/** 跳转至更多最近访问访客页 */
function handleOpenMore() {
  uni.navigateTo({
    url: '/pages/management/autoFitMore/autoFitMore?title=最近访问&type=1',
  })
}

/**
 * 点击访客跳转至访客轨迹分析详情页
 * @param {object} item 访客记录
 */
function handleOpenVisitor(item) {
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

onLoad(() => {
  companyName.value = session.companyName
  loadVisitors(true)
})

onReachBottom(() => {
  if (hasMore.value && !loading.value) {
    pageNum.value += 1
    loadVisitors(false)
  }
})
</script>

<template>
  <view class="analysis-hub">
    <PageNavigation title="数据分析" :back="true" />
    <view class="page-container">
      <!-- Hero Section -->
      <view class="hero-section">
        <view class="hero-card">
          <view class="hero-content">
            <view class="hero-title">{{ companyName || '数据分析' }}</view>
            <view class="hero-subtitle">
              <text class="text-highlight">实时掌握</text>经营数据，<text class="text-highlight">精准决策</text>助力增长
            </view>
            <view class="hero-badge">
              <view class="badge-dot" />
              <text class="badge-text">账号正常运行中</text>
            </view>
          </view>
          <view class="decor-1" />
          <view class="decor-2" />
          <view class="decor-3" />
        </view>
      </view>

      <!-- 数据模块入口 -->
      <view class="module-section">
        <view class="section-header">
          <text class="section-title">数据模块</text>
        </view>

        <view class="tenant-grid">
          <view
            v-for="mod in moduleCards"
            :key="mod.module"
            class="tenant-card"
            @tap="handleOpenModule(mod)"
          >
            <view :class="['icon-wrapper', mod.grad]">
              <view :class="['icon-svg', mod.icon]" />
            </view>
            <view class="card-title">{{ mod.name }}</view>
            <view class="card-desc">{{ mod.desc }}</view>
          </view>
        </view>
      </view>

      <!-- 最近访问 -->
      <view class="recent-section">
        <view class="section-header">
          <text class="section-title">最近访问</text>
          <view class="section-more" @tap="handleOpenMore">
            <text class="section-more-text">更多</text>
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/11/7b199e7614964ca8b9f2fc1170cfd70f.png"
              class="more-arrow"
            />
          </view>
        </view>

        <view class="user-list">
          <view v-for="(item, index) in userStatsList" :key="item.userId || index" class="user-item">
            <view class="user-info" @tap="handleOpenVisitor(item)">
              <image :src="item.avatar || DEFAULT_AVATAR" mode="aspectFill" class="user-avatar" />
              <view class="user-detail">
                <view class="user-name">{{ item.nickname || '微信用户' }}</view>
                <view class="user-meta">
                  <text class="user-location">{{ item.ipLocation || '---' }}</text>
                  <text v-if="item.tel" class="user-phone">{{ item.tel }}</text>
                </view>
                <view class="user-time">
                  <text class="user-time-label">最近访问：</text>
                  <text class="user-time-value">{{ item.lastLoginTime || '--' }}</text>
                </view>
              </view>
            </view>
            <view class="contact-btn" @tap="handlePhoneCall(item.tel)">
              <text>联系</text>
            </view>
          </view>
        </view>

        <view v-if="!hasMore && userStatsList.length > 0" class="load-tip">没有更多数据了</view>
        <view v-if="loading" class="load-tip">努力加载中...</view>
        <view v-if="!loading && userStatsList.length === 0" class="load-tip">暂无访问记录</view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.analysis-hub {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
}

.page-container {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.hero-section {
  padding: 28rpx 36rpx 24rpx;
}

.hero-card {
  position: relative;
  background: linear-gradient(135deg, #1e3a8a, #3b82f6);
  border-radius: 40rpx;
  padding: 46rpx 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(37, 99, 235, 0.25);
  overflow: hidden;
}

.hero-content {
  position: relative;
  z-index: 10;
}

.hero-title {
  font-size: 46rpx;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 14rpx;
}

.hero-subtitle {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
  margin-bottom: 26rpx;
}

.text-highlight {
  color: #fbd38d;
  font-weight: bold;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 100rpx;
  padding: 10rpx 24rpx;
}

.badge-dot {
  width: 16rpx;
  height: 16rpx;
  background: #10b981;
  border-radius: 50%;
  margin-right: 12rpx;
}

.badge-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.95);
}

.decor-1 {
  position: absolute;
  top: -40rpx;
  right: -40rpx;
  width: 200rpx;
  height: 200rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  filter: blur(20px);
}

.decor-2 {
  position: absolute;
  bottom: -60rpx;
  left: 20rpx;
  width: 150rpx;
  height: 150rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  filter: blur(15px);
}

.decor-3 {
  position: absolute;
  top: 50%;
  right: 80rpx;
  width: 100rpx;
  height: 100rpx;
  background: rgba(251, 211, 141, 0.15);
  border-radius: 50%;
}

.module-section,
.recent-section {
  padding: 0 36rpx 30rpx;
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

.section-more {
  display: flex;
  align-items: center;
}

.section-more-text {
  font-size: 24rpx;
  color: #94a3b8;
  margin-right: 6rpx;
}

.more-arrow {
  width: 10rpx;
  height: 18rpx;
}

.tenant-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  padding: 10rpx 0;
}

.tenant-card {
  position: relative;
  background: rgba(255, 255, 255, 0.85);
  border: 1rpx solid rgba(255, 255, 255, 0.6);
  border-radius: 30rpx;
  padding: 28rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
}

.icon-wrapper {
  width: 96rpx;
  height: 96rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.grad-blue {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.25);
}

.grad-amber {
  background: linear-gradient(135deg, #fbbf24, #f97316);
  box-shadow: 0 8rpx 20rpx rgba(245, 158, 11, 0.25);
}

.grad-pink {
  background: linear-gradient(135deg, #ec4899, #f43f5e);
  box-shadow: 0 8rpx 20rpx rgba(236, 72, 153, 0.25);
}

.grad-cyan {
  background: linear-gradient(135deg, #06b6d4, #3b82f6);
  box-shadow: 0 8rpx 20rpx rgba(6, 182, 212, 0.25);
}

.grad-orange {
  background: linear-gradient(135deg, #f97316, #ef4444);
  box-shadow: 0 8rpx 20rpx rgba(249, 115, 22, 0.25);
}

.icon-svg {
  width: 52rpx;
  height: 52rpx;
  background-color: #ffffff;
  -webkit-mask-size: cover;
  mask-size: cover;
}

.icon-users {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpath d='M22 21v-2a4 4 0 0 0-3-3.87'/%3E%3Cpath d='M16 3.13a4 4 0 0 1 0 7.75'/%3E%3C/svg%3E");
}

.icon-clipboard {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='8' height='4' x='8' y='2' rx='1' ry='1'/%3E%3Cpath d='M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'/%3E%3Cpath d='M12 11h4'/%3E%3Cpath d='M12 16h4'/%3E%3Cpath d='M8 11h.01'/%3E%3Cpath d='M8 16h.01'/%3E%3C/svg%3E");
}

.icon-home {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/%3E%3Cpolyline points='9 22 9 12 15 12 15 22'/%3E%3C/svg%3E");
}

.icon-heart {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'/%3E%3C/svg%3E");
}

.icon-stethoscope {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3'/%3E%3Cpath d='M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4'/%3E%3Ccircle cx='20' cy='10' r='2'/%3E%3C/svg%3E");
}

.card-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 8rpx;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-desc {
  font-size: 20rpx;
  color: #94a3b8;
  line-height: 1.3;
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
