<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { fetchModuleVisitorList } from '../../../api/management.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('模块数据分析')

const DEFAULT_AVATAR = 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'

const navTitle = ref('数据分析')
const moduleName = ref('')
const longestList = ref([])
const maxList = ref([])

/** 加载当前模块访问时间最长的前五名访客 */
async function loadLongestList() {
  try {
    const res = await fetchModuleVisitorList({
      pageSize: 5,
      pageNum: 1,
      orderBy: 'viewTime',
      module: moduleName.value,
    })
    longestList.value = Array.isArray(res?.rows) ? res.rows.slice(0, 5) : []
  } catch (error) {
    showFeedback(error?.message || '获取访问时长排行失败')
  }
}

/** 加载当前模块浏览次数最多的前五名访客 */
async function loadMaxList() {
  try {
    const res = await fetchModuleVisitorList({
      pageSize: 5,
      pageNum: 1,
      orderBy: 'viewNum',
      module: moduleName.value,
    })
    maxList.value = Array.isArray(res?.rows) ? res.rows.slice(0, 5) : []
  } catch (error) {
    showFeedback(error?.message || '获取浏览次数排行失败')
  }
}

/**
 * 跳转至访客完整列表页
 * @param {string} title 目标页标题
 * @param {number} type 模式：2 访问时长，3 访问次数
 */
function handleOpenMore(title, type) {
  uni.navigateTo({
    url: `/pages/management/autoFitMore/autoFitMore?title=${encodeURIComponent(title)}&type=${type}&module=${moduleName.value}`,
  })
}

/**
 * 点击访客卡片跳转用户详情分析页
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
  navTitle.value = options.name ? decodeURIComponent(options.name) : '数据分析'
  moduleName.value = options.module || ''
  loadLongestList()
  loadMaxList()
})
</script>

<template>
  <view class="analysis-details-page">
    <PageNavigation :title="navTitle" :back="true" />
    <view class="page-container">
      <view v-if="longestList.length > 0" class="recent-section">
        <view class="section-header">
          <text class="section-title">访问时间最长</text>
          <view class="section-more" @tap="handleOpenMore('访问时间最长', 2)">
            <text class="section-more-text">更多</text>
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/11/7b199e7614964ca8b9f2fc1170cfd70f.png"
              class="more-arrow"
            />
          </view>
        </view>
        <view class="user-list">
          <view v-for="(item, index) in longestList" :key="'l-' + index" class="user-item">
            <view class="user-info" @tap="handleOpenVisitorDetail(item)">
              <image :src="item.avatar || DEFAULT_AVATAR" mode="aspectFill" class="user-avatar" />
              <view class="user-detail">
                <view class="user-name">{{ item.nickname || '微信用户' }}</view>
                <view class="user-meta">
                  <text class="user-location">{{ item.ipLocation || '--' }}</text>
                  <text v-if="item.tel" class="user-phone">{{ item.tel }}</text>
                </view>
                <view class="user-time">
                  <text class="user-time-label">访问时长：</text>
                  <text class="user-time-value">{{ item.viewTimeStr || '--' }}</text>
                </view>
              </view>
            </view>
            <view class="contact-btn" @tap="handlePhoneCall(item.tel)">
              <text>联系客户</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="maxList.length > 0" class="recent-section">
        <view class="section-header">
          <text class="section-title">浏览次数最多</text>
          <view class="section-more" @tap="handleOpenMore('浏览次数最多', 3)">
            <text class="section-more-text">更多</text>
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/11/7b199e7614964ca8b9f2fc1170cfd70f.png"
              class="more-arrow"
            />
          </view>
        </view>
        <view class="user-list">
          <view v-for="(item, index) in maxList" :key="'m-' + index" class="user-item">
            <view class="user-info" @tap="handleOpenVisitorDetail(item)">
              <image :src="item.avatar || DEFAULT_AVATAR" mode="aspectFill" class="user-avatar" />
              <view class="user-detail">
                <view class="user-name">{{ item.nickname || '微信用户' }}</view>
                <view class="user-meta">
                  <text class="user-location">{{ item.ipLocation || '--' }}</text>
                  <text v-if="item.tel" class="user-phone">{{ item.tel }}</text>
                </view>
                <view class="user-time">
                  <text class="user-time-label">访问次数：</text>
                  <text class="user-time-value">{{ item.viewNum || '--' }}</text>
                </view>
              </view>
            </view>
            <view class="contact-btn" @tap="handlePhoneCall(item.tel)">
              <text>联系客户</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="longestList.length === 0 && maxList.length === 0" class="empty-tip">
        暂无模块访问数据
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.analysis-details-page {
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

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
