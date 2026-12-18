<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getBirthdayTemplate } from '../../api/workbench.js'
import { useNavigationMetrics } from '../../composables/useNavigationMetrics.js'
import { useNursingDashboard } from '../../composables/useNursingDashboard.js'
import { useShare } from '../../composables/useShare.js'
import { useTask } from '../../composables/useTask.js'
import { useSessionStore } from '../../stores/session.js'
import { expireSession, LOGIN_PATH } from '../../stores/session-storage.js'
import CustomMenu from '../../ui/CustomMenu.vue'
import TenantMenu from '../../ui/TenantMenu.vue'

const session = useSessionStore()
const { statusBarHeight } = useNavigationMetrics()
const { customers: nurseList, stats: nurseStats, keyword, search, refresh } = useNursingDashboard()
const selectedCustomer = ref(null)
const profileError = ref(false)
const loadingProfile = ref(false)
const ready = computed(() => !!session.token && !!session.profile.businessType)
const pageTitle = computed(() => {
  if (session.role === 'NURSE') return '护理中心'
  if (session.role === 'CHEF') return '厨师工作台'
  return session.isRoomSystem ? '业务管理系统' : (session.profile.companyName || '宝妈小叮当')
})
useShare(session, () => pageTitle.value)

let birthdayTemplateToken = ''
onShow(initHome)
async function initHome() {
  if (loadingProfile.value) return
  session.restore()
  if (!session.token) {
    expireSession()
    return
  }
  if (!session.profile.businessType) {
    profileError.value = false
    loadingProfile.value = true
    try {
      await session.refreshEmployee()
    } catch {
      profileError.value = Boolean(session.token)
      return
    } finally {
      loadingProfile.value = false
    }
    if (!ready.value) {
      profileError.value = Boolean(session.token)
      return
    }
  }
  if (session.internal) {
    uni.hideShareMenu?.({ menus: ['shareAppMessage', 'shareTimeline'] })
    return
  }
  if (session.role === 'NURSE') refresh()
  const token = session.token
  if (birthdayTemplateToken === token || session.birthdayTemplateId) return
  birthdayTemplateToken = token
  getBirthdayTemplate().then(templateId => {
    if (token === session.token) session.setBirthdayTemplateId(templateId)
  }).catch(() => {
    if (birthdayTemplateToken === token) birthdayTemplateToken = ''
  })
}

function onCardTap({ customerId, customerName, startDate, endDate }) {
  selectedCustomer.value = { customerId, customerName, startDate, endDate }
}

function onAddBtnTap({ customerId, customerName }) {
  const query = 'customerId=' + encodeURIComponent(customerId) + '&customerName=' + encodeURIComponent(customerName)
  uni.navigateTo({ url: '/sub-pages/nurse-sub/nurse/baby/babyMessage/index?' + query })
}

function onInstallTap() {
  uni.navigateTo({ url: '/pages/install/index' })
}

function onGoMaterial() {
  uni.navigateTo({ url: '/sub-pages/material-sub/material/index/index' })
}

const { run: onQuitTap } = useTask(async () => {
  const { confirm } = await uni.showModal({ title: '提示', content: '确定要退出当前账号吗？' })
  if (!confirm) return
  session.logout()
  await uni.reLaunch({ url: LOGIN_PATH })
})
</script>

<template>
  <view v-if="!ready" class="page-container home-startup">
    <template v-if="!session.token">
      <text>正在前往登录页…</text>
      <button class="startup-action" @tap="initHome">前往登录</button>
    </template>
    <template v-else-if="profileError">
      <text>员工资料加载失败</text>
      <button class="startup-action" @tap="initHome">重新加载</button>
      <button @tap="onQuitTap">退出登录</button>
    </template>
    <text v-else>正在加载员工资料…</text>
  </view>
  <view v-if="ready" class="fresh-root">
  <view class="header" :style="{ paddingTop: (statusBarHeight + 40) + 'px' }">
    <view class="header-left">
      <view class="logo-wrapper">
        <image src="https://cdn.xiaodingdang1.com/2024/09/23/e1ad5bb682cd4b2bbfc9c9a6ddb6af3c.png" mode="aspectFill" class="logo-img" />
        <view class="logo-dot" />
      </view>
      <text class="header-title">{{ pageTitle }}</text>
    </view>
    <view class="header-right">
      <button v-if="!session.internal" open-type="share" class="header-btn share-btn-reset">
        <text class="header-btn-text">分享</text>
      </button>
      <view v-if="session.isBusinessRole" class="header-btn" @tap="onInstallTap">
        <text class="header-btn-text">设置</text>
      </view>
      <view class="header-btn-icon" aria-label="退出登录" @tap="onQuitTap">
        <image src="https://cdn.xiaodingdang1.com/2024/12/19/4c18e5ec07244b7a9e291727e41f97fe.png" mode="aspectFit" class="logout-icon" />
      </view>
    </view>
  </view>

  <view class="page-container" v-if="ready && session.isBusinessRole">

    <view class="hero-section">
      <view class="hero-card">
        <view class="hero-content">
          <view class="hero-title">{{ session.internal ? '公司销售管理' : session.isRoomSystem ? '业务管理系统' : '宝妈小叮当' }}</view>
          <view class="hero-subtitle" v-if="session.internal">跟进客户，管理签约</view>
          <view class="hero-subtitle" v-else-if="!session.isRoomSystem">
            <text class="text-highlight">助力宝妈</text>轻松安居，<text class="text-highlight">打造贴心</text>服务
          </view>
          <view class="hero-subtitle" v-else>
            <text class="text-highlight">高效排房</text>智能管理，<text class="text-highlight">提升效率</text>服务
          </view>
        </view>
        <view class="decor-1"></view>
        <view class="decor-2"></view>
        <view class="decor-3"></view>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-header">
        <text class="menu-title">功能模块</text>
      </view>
      <TenantMenu id="staff-tenant-menu" />
    </view>

    <view v-if="!session.internal" class="footer">
      <view class="footer-text">有任何问题，随时联系我们</view>
      <button show-message-card="true" open-type="contact" class="contact-btn">
        <text>联系我们</text>
      </button>
      <view class="footer-copyright">Copyright 2026 宝妈业务管理系统</view>
    </view>

  </view>

  <view v-if="ready && session.role === 'NURSE'" class="nurse-page">

    <view class="nurse-search-bar">
      <view class="nurse-search-inner">
        <image
          src="https://cdn.xiaodingdang1.com/2025/02/13/3c0f1227b93d45bf883579f8c5f8925d.png"
          mode="aspectFit"
          class="nurse-search-icon"
        />
        <input
          type="text"
          placeholder="请输入客户姓名"
          placeholder-class="nurse-search-placeholder"
          :value="keyword" @input="search($event.detail.value)"
        />
      </view>
    </view>

    <view class="nurse-stats-section">
      <view class="nurse-stats-card">
        <view class="nurse-stat-item">
          <image src="https://cdn.xiaodingdang1.com/2025/06/23/454e8c53feed4b84a38a5639efb04408.png" mode="aspectFit" class="nurse-stat-icon" />
          <view class="nurse-stat-num">{{ nurseStats?.momNumber || 0 }}</view>
          <view class="nurse-stat-label">宝妈人数</view>
        </view>
        <view class="nurse-stat-divider"></view>
        <view class="nurse-stat-item">
          <image src="https://cdn.xiaodingdang1.com/2025/06/23/6c6479dd405448818d10a0549f7ea262.png" mode="aspectFit" class="nurse-stat-icon" />
          <view class="nurse-stat-num">{{ nurseStats?.babyNumber || 0 }}</view>
          <view class="nurse-stat-label">宝宝人数</view>
        </view>
        <view class="nurse-stat-divider"></view>
        <view class="nurse-stat-item">
          <image src="https://cdn.xiaodingdang1.com/2025/06/23/ceaa09c459884bc6871319d99e21cafd.png" mode="aspectFit" class="nurse-stat-icon" />
          <view class="nurse-stat-num nurse-stat-warn">{{ nurseStats?.exceptionNumber || 0 }}</view>
          <view class="nurse-stat-label">异常</view>
        </view>
        <view class="nurse-stat-divider"></view>
        <view class="nurse-stat-item">
          <image src="https://cdn.xiaodingdang1.com/2025/06/23/8085e59777324fe9ae22b488f1352bb8.png" mode="aspectFit" class="nurse-stat-icon" />
          <view class="nurse-stat-num nurse-stat-ok">{{ nurseStats?.normalNumber || 0 }}</view>
          <view class="nurse-stat-label">正常</view>
        </view>
      </view>
    </view>

    <view class="nurse-material-quick-bar" @tap="onGoMaterial">
      <view class="quick-bar-left">
        <view class="quick-bar-icon-wrapper">📦</view>
        <view class="quick-bar-text">
          <view class="quick-bar-title">物料库存与现场出库</view>
          <view class="quick-bar-desc">查看可用物料，快速登记消耗出库</view>
        </view>
      </view>
      <view class="quick-bar-right">
        <text class="quick-bar-link">立即前往</text>
        <text class="quick-bar-arrow">→</text>
      </view>
    </view>

    <view class="nurse-list-section">
      <view class="menu-header">
        <text class="menu-title">在院客户</text>
      </view>
      <view class="nurse-grid">
        <view
          class="nurse-card" :class="index % 2 === 0 ? 'nurse-card-green' : 'nurse-card-blue'"
          v-for="(item, index) in nurseList"
          :key="item.customerId"
          @tap="onCardTap(item)"
        >

          <view class="nurse-card-room">{{ item.roomNumber }}</view>

          <view class="nurse-card-info">
            <view class="nurse-card-name">入住: {{ item.customerName }}</view>
            <view class="nurse-card-date">{{ item.startDate }}~{{ item.endDate }}</view>
          </view>

          <view class="nurse-card-actions">
            <view class="nurse-card-icons">
              <image src="https://cdn.xiaodingdang1.com/2025/06/23/a75df4c06fb34ea0ada2826e85143c9d.png" mode="aspectFit" class="nurse-icon-img" />
              <image src="https://cdn.xiaodingdang1.com/2025/03/10/2a6b038fa446456d9b8138a6d6b3158f.png" mode="aspectFit" class="nurse-icon-img" v-if="item.babyCount > 0" />
            </view>

            <view class="nurse-add-btn" @tap.stop="onAddBtnTap(item)">
              <text class="nurse-add-plus">＋</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <CustomMenu
      :show="!!selectedCustomer"
      :customer-info="selectedCustomer || {}"
      port-type="1"
      @close="selectedCustomer = null"
    />

  </view>

  <view v-if="session.role === 'CHEF'" class="chef-page">

    <view class="menu-section" style="margin-top: 20rpx;">
      <view class="menu-header">
        <text class="menu-title">功能模块</text>
      </view>
      <TenantMenu />
    </view>

  </view>
  </view>
</template>

<style lang="scss" src="./index.scss"></style>
