<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../composables/useShare.js'
import { useSessionStore } from '../../stores/session.js'
import PageNavigation from '../../ui/PageNavigation.vue'

const session = useSessionStore()
useShare(session)

const LOGO_URL = 'http://cdn.xiaodingdang1.com/2024/09/23/e1ad5bb682cd4b2bbfc9c9a6ddb6af3c.png'
const STAFF_ICON = 'http://cdn.xiaodingdang1.com/2025/07/01/aba9e8a676ef4fda85b901d517ebef32.png'
const ROOM_ICON = 'http://cdn.xiaodingdang1.com/2025/07/01/8ccfa63f42e44005964388651b95d19a.png'
const NURSE_ICON = 'http://cdn.xiaodingdang1.com/2025/07/25/7b962ad91ab747d4a491adcc74149015.png'

const moreEntries = [
  {
    title: '产康配置',
    desc: '产康项目配置',
    icon: 'http://cdn.xiaodingdang1.com/2026/01/20/332fc31396dd46a2805cf4930a8893c2.png',
    bgClass: 'list-icon-green',
    url: '/sub-pages/partumcare-sub/partumcare/index/index',
  },
  {
    title: '提醒记录',
    desc: '生日提醒记录',
    icon: 'http://cdn.xiaodingdang1.com/2025/07/01/ff2742a1aedc4d1eafef433bdf9e77db.png',
    bgClass: 'list-icon-orange',
    url: '/sub-pages/guest-capital-sub/birthdayReminder/index',
  },
  {
    title: '客户标签',
    desc: '跟进客户标签',
    icon: 'http://cdn.xiaodingdang1.com/2025/07/01/7f4f556fc8c343c2bb8b8a043bbb984a.png',
    bgClass: 'list-icon-pink',
    url: '/pages/tagConfiguration/tagList/tagList',
  },
  {
    title: '渠道录入',
    desc: '自定义创建渠道',
    icon: 'http://cdn.xiaodingdang1.com/2025/07/02/4638259e00bf49f099f2cb0987c73e55.png',
    bgClass: 'list-icon-cyan',
    url: '/pages/newsRoom/channel/channel',
  },
  {
    title: '产康请假',
    desc: '请假记录管理',
    icon: 'http://cdn.xiaodingdang1.com/2026/01/21/8f422b1b8ae5482d84b4cf94e8b78444.png',
    bgClass: 'list-icon-blue',
    url: '/sub-pages/partumcare-sub/partumcare/therapistLeave/index',
  },
  {
    title: '服务记录',
    desc: '服务记录查询',
    icon: 'http://cdn.xiaodingdang1.com/2026/01/21/cf3f5883670949529191a35da8c2f6f3.png',
    bgClass: 'list-icon-purple',
    url: '/sub-pages/partumcare-sub/partumcare/adminServiceList/index',
  },
]

const tenantId = ref('')

onLoad(() => {
  tenantId.value = session.tenantId
})

/** 跳转到指定的后台配置功能页面 */
function navigateToPage(url) {
  uni.navigateTo({ url })
}
</script>

<template>
  <view class="page-wrap">
    <PageNavigation title="后台配置" back />
    <view class="page-container">
      <!-- 企业信息卡 -->
      <view class="info-card">
        <view class="info-card-left">
          <image :src="LOGO_URL" mode="aspectFill" class="info-logo" />
          <view class="info-text">
            <text class="info-brand">宝妈小叮当</text>
            <text class="info-sub">后台管理中心</text>
          </view>
        </view>
        <view class="tenant-badge">
          <text class="tenant-label">企业ID</text>
          <text class="tenant-id">{{ tenantId || '--' }}</text>
        </view>
      </view>

      <!-- 核心功能 -->
      <view class="section-title-row">
        <text class="section-title">核心功能</text>
      </view>

      <view class="main-cards">
        <view class="card-primary" @tap="navigateToPage('/pages/newLogin/employeeManagement/employeeManagement')">
          <image class="card-primary-icon" :src="STAFF_ICON" mode="aspectFit" />
          <view class="card-primary-info">
            <view class="card-primary-title">员工配置</view>
            <view class="card-primary-desc">录入与管理企业员工</view>
          </view>
          <view class="card-primary-arrow">›</view>
        </view>

        <view class="cards-row">
          <view class="card-secondary card-secondary-blue" @tap="navigateToPage('/pages/newsRoom/index/index')">
            <image class="card-secondary-icon" :src="ROOM_ICON" mode="aspectFit" />
            <view class="card-secondary-title">房间管理</view>
            <view class="card-secondary-desc">智能化业务管理</view>
          </view>
          <view class="card-secondary card-secondary-purple" @tap="navigateToPage('/sub-pages/nurse-sub/nurse/formConfiguration/index')">
            <image class="card-secondary-icon" :src="NURSE_ICON" mode="aspectFit" />
            <view class="card-secondary-title">护理配置</view>
            <view class="card-secondary-desc">护理项目管理</view>
          </view>
        </view>
      </view>

      <!-- 更多配置 -->
      <view class="section-title-row">
        <text class="section-title">更多配置</text>
      </view>

      <view class="list-section">
        <view
          v-for="item in moreEntries"
          :key="item.title"
          class="list-item"
          @tap="navigateToPage(item.url)"
        >
          <view class="list-icon-wrap" :class="item.bgClass">
            <image class="list-icon" :src="item.icon" mode="aspectFit" />
          </view>
          <view class="list-content">
            <view class="list-title">{{ item.title }}</view>
            <view class="list-desc">{{ item.desc }}</view>
          </view>
          <view class="list-arrow">›</view>
        </view>
      </view>

      <view class="footer">
        <view class="footer-copyright">Copyright 2026 宝妈业务管理系统</view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.page-wrap {
  min-height: 100vh;
  background: #f0f4ff;
}

.page-container {
  padding: 28rpx 28rpx 68rpx;
  box-sizing: border-box;
}

.info-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx 28rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.info-card-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.info-logo {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  border: 2rpx solid #e5e7eb;
  flex-shrink: 0;
}

.info-text {
  display: flex;
  flex-direction: column;
}

.info-brand {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
  line-height: 1.3;
}

.info-sub {
  font-size: 22rpx;
  color: #9ca3af;
  margin-top: 2rpx;
}

.tenant-badge {
  background: #eff6ff;
  border: 1rpx solid #bfdbfe;
  border-radius: 16rpx;
  padding: 8rpx 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.tenant-label {
  font-size: 20rpx;
  color: #6b7280;
}

.tenant-id {
  font-size: 24rpx;
  color: #2563eb;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.section-title-row {
  padding: 28rpx 0 16rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.section-title-row::before {
  content: '';
  display: block;
  width: 6rpx;
  height: 30rpx;
  background: #2563eb;
  border-radius: 100rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
}

.main-cards {
  margin-bottom: 8rpx;
}

.card-primary {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 32rpx 28rpx;
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.card-primary-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 20rpx;
  background: #eff6ff;
  padding: 16rpx;
  flex-shrink: 0;
  box-sizing: border-box;
}

.card-primary-info {
  flex: 1;
  margin-left: 24rpx;
}

.card-primary-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 6rpx;
}

.card-primary-desc {
  font-size: 24rpx;
  color: #9ca3af;
}

.card-primary-arrow {
  font-size: 44rpx;
  color: #d1d5db;
  font-weight: 300;
}

.cards-row {
  display: flex;
  gap: 16rpx;
}

.card-secondary {
  flex: 1;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  position: relative;
  overflow: hidden;
}

.card-secondary::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4rpx;
}

.card-secondary-blue::before {
  background: #2563eb;
}

.card-secondary-purple::before {
  background: #7c3aed;
}

.card-secondary-icon {
  width: 72rpx;
  height: 72rpx;
  margin-bottom: 14rpx;
}

.card-secondary-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4rpx;
}

.card-secondary-desc {
  font-size: 22rpx;
  color: #9ca3af;
  text-align: center;
}

.list-section {
  background: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.list-item {
  display: flex;
  align-items: center;
  padding: 26rpx 28rpx;
  position: relative;
}

.list-item::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 108rpx;
  right: 28rpx;
  height: 1rpx;
  background: #f3f4f6;
}

.list-item:last-child::after {
  display: none;
}

.list-icon-wrap {
  width: 76rpx;
  height: 76rpx;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.list-icon-green { background: #d1fae5; }
.list-icon-orange { background: #fef3c7; }
.list-icon-pink { background: #fce7f3; }
.list-icon-cyan { background: #cffafe; }
.list-icon-blue { background: #e0f2fe; }
.list-icon-purple { background: #ede9fe; }

.list-icon {
  width: 44rpx;
  height: 44rpx;
}

.list-content {
  flex: 1;
  margin-left: 20rpx;
}

.list-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4rpx;
}

.list-desc {
  font-size: 24rpx;
  color: #9ca3af;
}

.list-arrow {
  font-size: 40rpx;
  color: #d1d5db;
  font-weight: 300;
  flex-shrink: 0;
}

.footer {
  text-align: center;
  padding: 40rpx 0 20rpx;
}

.footer-copyright {
  font-size: 22rpx;
  color: #d1d5db;
}
</style>
