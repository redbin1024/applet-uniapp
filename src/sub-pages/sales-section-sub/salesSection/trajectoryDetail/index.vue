<template>
  <PageNavigation background="#ffffff" color="black" title="客户轨迹分析" :back="true" />

  <view class="container">
    <!-- Tab 导航栏 -->
    <view class="tab-header" :style="{ top: navTotalHeight + 'px' }">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-item"
        :class="{ active: activeTab === tab.key }"
        @tap="activeTab = tab.key"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <view v-if="activeTab === tab.key" class="active-line"></view>
      </view>
    </view>

    <scroll-view class="content-scroll" scroll-y>
      <!-- Tab 1: 行为总览 -->
      <view v-if="activeTab === 'overview'" class="tab-content overview-tab">
        <view class="metrics-row">
          <view class="metric-card bg-grad-blue">
            <text class="metric-label">累计访问</text>
            <view class="metric-value-wrap">
              <text class="metric-value">{{ ljfw.number || 0 }}</text>
              <text class="metric-unit">次</text>
            </view>
          </view>
          <view class="metric-card bg-grad-purple">
            <text class="metric-label">访问总时长</text>
            <view class="metric-value-wrap">
              <text class="metric-time">{{ ljfw.durationStrMinute || '0秒' }}</text>
            </view>
          </view>
        </view>

        <view class="card last-visit-card">
          <view class="card-title-row">
            <view class="title-decor"></view>
            <text class="card-title">最近一次访问</text>
          </view>
          <view v-if="zhfw.title && zhfw.title !== '暂无'" class="last-visit-body">
            <view class="last-visit-page">
              <view class="icon-svg icon-file-text"></view>
              <text class="page-name">{{ zhfw.title }}</text>
            </view>
            <view class="last-visit-time">
              <view class="icon-svg icon-clock-small"></view>
              <text class="time-text">{{ zhfw.lastTime }}</text>
            </view>
          </view>
          <view v-else class="empty-hint">暂无最近访问记录</view>
        </view>

        <view class="rank-row">
          <view class="rank-card">
            <view class="card-title-row">
              <view class="title-decor"></view>
              <text class="card-title">最常访问页面 (Top 3)</text>
            </view>
            <view v-if="fwzd.length > 0" class="rank-list">
              <view v-for="(item, index) in fwzd.slice(0, 3)" :key="index" class="rank-item">
                <view class="rank-medal" :class="'medal-' + (index + 1)">{{ index + 1 }}</view>
                <view class="rank-info">
                  <text class="page-title">{{ item.title }}</text>
                  <text class="page-val">{{ item.number }} 次</text>
                </view>
              </view>
            </view>
            <view v-else class="empty-hint">暂无排名数据</view>
          </view>

          <view class="rank-card">
            <view class="card-title-row">
              <view class="title-decor"></view>
              <text class="card-title">停留时间最长 (Top 3)</text>
            </view>
            <view v-if="fwsj.length > 0" class="rank-list">
              <view v-for="(item, index) in fwsj.slice(0, 3)" :key="index" class="rank-item">
                <view class="rank-medal" :class="'medal-' + (index + 1)">{{ index + 1 }}</view>
                <view class="rank-info">
                  <text class="page-title">{{ item.title }}</text>
                  <text class="page-val">{{ item.durationStrMinute }}</text>
                </view>
              </view>
            </view>
            <view v-else class="empty-hint">暂无排名数据</view>
          </view>
        </view>

        <view class="card comparison-card">
          <view class="card-title-row">
            <view class="title-decor"></view>
            <text class="card-title">各模块访问次数对比</text>
          </view>
          <view v-if="fwplcs.length > 0" class="comparison-list">
            <view v-for="(item, index) in fwplcs" :key="index" class="comparison-item">
              <view class="module-info-row">
                <text class="module-name">{{ item.title }}</text>
                <text class="module-val">{{ item.number }}次</text>
              </view>
              <view class="progress-track">
                <view class="progress-bar bar-orange" :style="{ width: item.percent + '%' }"></view>
              </view>
            </view>
          </view>
          <view v-else class="empty-hint">暂无统计数据</view>
        </view>

        <view class="card comparison-card">
          <view class="card-title-row">
            <view class="title-decor"></view>
            <text class="card-title">各模块访问停留时长对比</text>
          </view>
          <view v-if="fwplsj.length > 0" class="comparison-list">
            <view v-for="(item, index) in fwplsj" :key="index" class="comparison-item">
              <view class="module-info-row">
                <text class="module-name">{{ item.title }}</text>
                <text class="module-val">{{ item.durationStrMinute }}</text>
              </view>
              <view class="progress-track">
                <view class="progress-bar bar-purple" :style="{ width: item.percent + '%' }"></view>
              </view>
            </view>
          </view>
          <view v-else class="empty-hint">暂无统计数据</view>
        </view>
      </view>

      <!-- Tab 2: 动态与笔记 -->
      <view v-if="activeTab === 'social'" class="tab-content social-tab">
        <view class="card social-section-card">
          <view class="card-title-row">
            <view class="title-decor decor-emerald"></view>
            <text class="card-title">社区动态访问分析</text>
          </view>

          <view class="social-grid">
            <view class="social-stat-box">
              <text class="social-stat-label">社区访问次数</text>
              <text class="social-stat-val text-emerald">
                {{ (fwcsDynamics[0] && fwcsDynamics[0].number) || 0 }}次
              </text>
            </view>
            <view class="social-stat-box">
              <text class="social-stat-label">停留总时长</text>
              <text class="social-stat-val text-emerald">
                {{ (fwsjDynamics[0] && fwsjDynamics[0].durationStrMinute) || '0秒' }}
              </text>
            </view>
          </view>

          <view v-if="zhfwDynamics" class="social-last-visit">
            <text class="social-sub-title">最近访问社区模块</text>
            <view class="social-last-visit-box">
              <view class="icon-svg icon-compass"></view>
              <text class="module-title">
                {{ zhfwDynamics.title === 'community' ? '宝妈社区' : zhfwDynamics.title }}
              </text>
              <text class="last-time">{{ zhfwDynamics.lastTime }}</text>
            </view>
          </view>

          <view v-if="zhfwdtDynamics" class="social-dynamic-detail">
            <text class="social-sub-title">最近访问动态摘要</text>
            <view class="dynamic-paper">
              <view class="paper-header">
                <view class="icon-svg icon-book-open"></view>
                <text class="paper-time">
                  {{ zhfwdtDynamics.lastTime }} (停留{{ zhfwdtDynamics.durationStrMinute }})
                </text>
              </view>
              <text class="paper-desc">“{{ zhfwdtDynamics.description || '暂无文字摘要' }}”</text>
            </view>
          </view>
        </view>

        <view class="card notes-section-card">
          <view class="card-title-row">
            <view class="title-decor decor-rose"></view>
            <text class="card-title">服务笔记访问分析</text>
          </view>

          <view v-if="bjNumber.length > 0" class="notes-grid">
            <view v-for="(item, index) in bjNumber" :key="index" class="note-platform-card">
              <view class="platform-header">
                <view class="platform-logo red-badge">{{ item.title }}</view>
                <text class="platform-count">{{ item.number }} 次访问</text>
              </view>
              <template v-for="(timeItem, tIdx) in getNoteTimesByTitle(item.title)" :key="tIdx">
                <view class="platform-time-row">
                  <text class="time-label">总停留:</text>
                  <text class="time-val">{{ timeItem.durationStrMinute }}</text>
                </view>
                <view class="platform-time-row">
                  <text class="time-label">最近访问:</text>
                  <text class="time-val">{{ timeItem.lastTime }}</text>
                </view>
              </template>
            </view>
          </view>
          <view v-else class="empty-hint">暂无服务笔记访问数据</view>
        </view>
      </view>

      <!-- Tab 3: 访问轨迹 -->
      <view v-if="activeTab === 'timeline'" class="tab-content timeline-tab">
        <view v-if="fwxq.length > 0" class="timeline-container">
          <view v-for="(item, index) in fwxq" :key="index" class="timeline-item">
            <view class="timeline-left">
              <view class="timeline-node"></view>
              <view v-if="index !== fwxq.length - 1" class="timeline-line"></view>
            </view>
            <view class="timeline-right">
              <view class="timeline-card">
                <view class="timeline-card-header">
                  <text class="page-title">{{ item.title }}</text>
                  <view class="duration-badge">{{ item.durationStrMinute }}</view>
                </view>
                <view class="timeline-card-footer">
                  <view class="icon-svg icon-clock-gray"></view>
                  <text class="time-text">{{ item.lastTime }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>
        <view v-else class="empty-state">
          <image
            src="http://cdn.xiaodingdang1.com/2024/11/29/51a2818c5f7f43f3b10068cda58d9e90.png"
            class="empty-img"
          />
          <text class="empty-text">暂无详细访问轨迹</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import { useNavigationMetrics } from '../../../../composables/useNavigationMetrics.js'
import { fetchTrajectoryDetail } from '../../api.js'

const { totalHeight: navTotalHeight } = useNavigationMetrics()

const tabs = [
  { key: 'overview', label: '行为总览' },
  { key: 'social', label: '动态与笔记' },
  { key: 'timeline', label: '访问轨迹' },
]

const customerId = ref('')
const activeTab = ref('overview')

const ljfw = ref({ number: 0, duration: 0, durationStrMinute: '0秒' })
const zhfw = ref({ title: '暂无', lastTime: '-' })
const fwzd = ref([])
const fwsj = ref([])
const fwplcs = ref([])
const fwplsj = ref([])
const fwxq = ref([])

const bjNumber = ref([])
const bjTime = ref([])
const fwcsDynamics = ref([])
const fwsjDynamics = ref([])
const zhfwDynamics = ref(null)
const zhfwdtDynamics = ref(null)

/**
 * 按笔记平台标题筛选对应的停留时长与最近访问记录。
 *
 * @param {string} title 平台标题
 * @returns {Array<Record<string, any>>} 匹配的时长统计项
 */
function getNoteTimesByTitle(title) {
  return bjTime.value.filter((it) => it.title === title)
}

/**
 * 拉取客户轨迹详情并计算模块访问次数与时长百分比。
 *
 * @returns {Promise<void>}
 */
async function loadTrajectoryDetail() {
  if (!customerId.value) return
  try {
    const data = await fetchTrajectoryDetail(customerId.value)
    ljfw.value = (data.LJFW && data.LJFW[0]) || { number: 0, duration: 0, durationStrMinute: '0秒' }
    zhfw.value = (data.ZHFW && data.ZHFW[0]) || { title: '暂无', lastTime: '-' }
    fwzd.value = data.FWZD || []
    fwsj.value = data.FWSJ || []

    const fwplcsRaw = data.FWPLCS || []
    const maxNum = Math.max(...fwplcsRaw.map((i) => i.number || 0), 0)
    fwplcs.value = fwplcsRaw.map((i) => ({
      ...i,
      percent: maxNum > 0 ? Math.round(((i.number || 0) / maxNum) * 100) : 0,
    }))

    const fwplsjRaw = data.FWPLSJ || []
    const maxDur = Math.max(...fwplsjRaw.map((i) => i.duration || 0), 0)
    fwplsj.value = fwplsjRaw.map((i) => ({
      ...i,
      percent: maxDur > 0 ? Math.round(((i.duration || 0) / maxDur) * 100) : 0,
    }))

    fwxq.value = data.FWXQ || []
    bjNumber.value = data.BJNumber || []
    bjTime.value = data.BJTime || []
    fwcsDynamics.value = data.FWCSDynamics || []
    fwsjDynamics.value = data.FWSJDynamics || []
    zhfwDynamics.value = (data.ZHFWDynamics && data.ZHFWDynamics[0]) || null
    zhfwdtDynamics.value = (data.ZHFWDTDynamics && data.ZHFWDTDynamics[0]) || null
  } catch (err) {
    uni.showToast({ title: err?.message || '数据拉取失败', icon: 'none' })
  }
}

onLoad((options) => {
  customerId.value = (options && options.customerId) || ''
  loadTrajectoryDetail()
})
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f5f7fc;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.tab-header {
  background: #ffffff;
  display: flex;
  height: 90rpx;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.015);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.tab-text {
  font-size: 28rpx;
  font-weight: 500;
  color: #6b7280;
}

.tab-item.active .tab-text {
  color: #3f6fff;
  font-weight: bold;
}

.active-line {
  position: absolute;
  bottom: 0;
  width: 56rpx;
  height: 6rpx;
  background: #3f6fff;
  border-radius: 3rpx;
}

.content-scroll {
  flex: 1;
}

.tab-content {
  padding: 32rpx 0 48rpx;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.card {
  background: #ffffff;
  border-radius: 28rpx;
  padding: 32rpx;
  margin: 0 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.01);
  border: 1rpx solid rgba(255, 255, 255, 0.8);
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.title-decor {
  width: 8rpx;
  height: 32rpx;
  background: #3f6fff;
  border-radius: 4rpx;
}

.title-decor.decor-emerald {
  background: #10b981;
}

.title-decor.decor-rose {
  background: #f43f5e;
}

.card-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #1f2937;
}

.empty-hint {
  text-align: center;
  padding: 32rpx 0;
  font-size: 24rpx;
  color: #9ca3af;
}

.metrics-row {
  display: flex;
  gap: 24rpx;
  padding: 0 32rpx;
}

.metric-card {
  flex: 1;
  border-radius: 28rpx;
  padding: 32rpx 24rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  box-shadow: 0 8rpx 20rpx rgba(63, 111, 255, 0.15);
}

.bg-grad-blue {
  background: linear-gradient(135deg, #3b82f6, #60a5fa);
  color: #ffffff;
}

.bg-grad-purple {
  background: linear-gradient(135deg, #7c3aed, #a78bfa);
  color: #ffffff;
}

.metric-label {
  font-size: 24rpx;
  opacity: 0.85;
  font-weight: 500;
}

.metric-value-wrap {
  display: flex;
  align-items: baseline;
  gap: 4rpx;
}

.metric-value {
  font-size: 52rpx;
  font-weight: bold;
  line-height: 1;
}

.metric-unit {
  font-size: 24rpx;
  font-weight: 500;
}

.metric-time {
  font-size: 36rpx;
  font-weight: bold;
  line-height: 1.2;
}

.last-visit-body {
  background: #f8fafc;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.last-visit-page,
.last-visit-time {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.last-visit-page .icon-file-text {
  width: 32rpx;
  height: 32rpx;
  background-color: #3f6fff;
}

.last-visit-time .icon-clock-small {
  width: 32rpx;
  height: 32rpx;
  background-color: #9ca3af;
}

.page-name {
  font-size: 26rpx;
  font-weight: bold;
  color: #374151;
}

.time-text {
  font-size: 24rpx;
  color: #6b7280;
}

.rank-row {
  display: flex;
  gap: 24rpx;
  padding: 0 32rpx;
}

.rank-card {
  flex: 1;
  background: #ffffff;
  border-radius: 28rpx;
  padding: 24rpx;
  min-width: 0;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.rank-medal {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  font-size: 22rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  flex-shrink: 0;
}

.medal-1 {
  background: #fbbf24;
}
.medal-2 {
  background: #cbd5e1;
}
.medal-3 {
  background: #f59e0b;
}

.rank-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2rpx;
}

.rank-info .page-title {
  font-size: 24rpx;
  font-weight: bold;
  color: #374151;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-info .page-val {
  font-size: 22rpx;
  color: #9ca3af;
}

.comparison-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.comparison-item {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.module-info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.module-name {
  font-size: 24rpx;
  font-weight: bold;
  color: #4b5563;
}

.module-val {
  font-size: 24rpx;
  font-weight: bold;
  color: #111827;
}

.progress-track {
  height: 12rpx;
  background: #f1f3f9;
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: 6rpx;
}

.bar-orange {
  background: linear-gradient(90deg, #ff8a00, #ff5e36);
}

.bar-purple {
  background: linear-gradient(90deg, #a78bfa, #7c3aed);
}

.social-grid {
  display: flex;
  gap: 24rpx;
  margin-bottom: 28rpx;
}

.social-stat-box {
  flex: 1;
  background: #f0fdf4;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.social-stat-label {
  font-size: 22rpx;
  color: #6b7280;
}

.social-stat-val {
  font-size: 32rpx;
  font-weight: bold;
}

.text-emerald {
  color: #10b981;
}

.social-sub-title {
  font-size: 24rpx;
  font-weight: bold;
  color: #9ca3af;
  display: block;
  margin-bottom: 12rpx;
}

.social-last-visit {
  margin-bottom: 28rpx;
}

.social-last-visit-box {
  background: #f8fafc;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.social-last-visit-box .icon-compass {
  width: 32rpx;
  height: 32rpx;
  background-color: #10b981;
}

.social-last-visit-box .module-title {
  font-size: 26rpx;
  font-weight: bold;
  color: #374151;
  flex: 1;
}

.social-last-visit-box .last-time {
  font-size: 24rpx;
  color: #9ca3af;
}

.dynamic-paper {
  background: #fffbeb;
  border: 1rpx dashed #fcd34d;
  border-radius: 20rpx;
  padding: 24rpx;
}

.paper-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.paper-header .icon-book-open {
  width: 28rpx;
  height: 28rpx;
  background-color: #d97706;
}

.paper-time {
  font-size: 20rpx;
  color: #d97706;
  font-weight: 500;
}

.paper-desc {
  font-size: 26rpx;
  color: #78350f;
  line-height: 40rpx;
  font-style: italic;
  font-weight: 500;
}

.notes-grid {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.note-platform-card {
  background: #fdf2f8;
  border-radius: 20rpx;
  padding: 24rpx;
  border: 1rpx solid #fbcfe8;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.platform-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}

.platform-logo {
  font-size: 20rpx;
  font-weight: bold;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.red-badge {
  color: #db2777;
  background: #fce7f3;
}

.platform-count {
  font-size: 24rpx;
  font-weight: bold;
  color: #be185d;
}

.platform-time-row {
  display: flex;
  font-size: 24rpx;
  line-height: 36rpx;
}

.platform-time-row .time-label {
  color: #db2777;
  opacity: 0.7;
  width: 130rpx;
}

.platform-time-row .time-val {
  color: #9d174d;
  font-weight: 500;
}

.timeline-container {
  padding: 24rpx 32rpx;
  display: flex;
  flex-direction: column;
}

.timeline-item {
  display: flex;
}

.timeline-left {
  width: 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
}

.timeline-node {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #ffffff;
  border: 6rpx solid #3f6fff;
  box-shadow: 0 0 10rpx rgba(63, 111, 255, 0.4);
  flex-shrink: 0;
  margin-top: 24rpx;
}

.timeline-line {
  flex: 1;
  width: 2rpx;
  border-left: 2rpx dashed #d1d5db;
  margin-top: 10rpx;
  margin-bottom: -10rpx;
}

.timeline-right {
  flex: 1;
  padding-left: 24rpx;
  padding-bottom: 32rpx;
}

.timeline-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.timeline-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16rpx;
}

.timeline-card-header .page-title {
  font-size: 26rpx;
  font-weight: bold;
  color: #111827;
  line-height: 36rpx;
}

.duration-badge {
  background: #eff6ff;
  color: #3f6fff;
  font-size: 20rpx;
  font-weight: bold;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  white-space: nowrap;
}

.timeline-card-footer {
  display: flex;
  align-items: center;
  gap: 12rpx;
  border-top: 1rpx solid #f9fafb;
  padding-top: 12rpx;
}

.timeline-card-footer .icon-clock-gray {
  width: 28rpx;
  height: 28rpx;
  background-color: #9ca3af;
}

.timeline-card-footer .time-text {
  font-size: 22rpx;
  color: #9ca3af;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 160rpx 32rpx;
}

.empty-img {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 24rpx;
}

.empty-text {
  font-size: 26rpx;
  color: #9ca3af;
}

.icon-svg {
  background-color: currentColor;
  -webkit-mask-size: cover;
  mask-size: cover;
}

.icon-file-text {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z'/%3E%3Cpath d='M14 2v4a2 2 0 0 0 2 2h4'/%3E%3Cpath d='M10 9H8'/%3E%3Cpath d='M16 13H8'/%3E%3Cpath d='M16 17H8'/%3E%3C/svg%3E");
}

.icon-clock-small,
.icon-clock-gray {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpolyline points='12 6 12 12 16 14'/%3E%3C/svg%3E");
}

.icon-compass {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpolygon points='16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76'/%3E%3C/svg%3E");
}

.icon-book-open {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z'/%3E%3Cpath d='M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'/%3E%3C/svg%3E");
}
</style>
