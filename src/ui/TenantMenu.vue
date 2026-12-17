<template>
  <view v-if="session.internal" class="tenant-grid company-grid">
    <view v-for="item in companyMenu" :key="item.path" class="tenant-card" @tap="goCompany(item.path)">
      <view class="icon-wrapper" :class="item.color"><view class="icon-svg" :class="item.icon" /></view>
      <view class="card-title">{{ item.title }}</view>
      <view class="card-desc">{{ item.desc }}</view>
    </view>
    <navigator v-if="session.canManageChannels" class="tenant-card channel-card" url="/sub-pages/internal/settings">
      <view class="icon-wrapper grad-amber"><view class="icon-svg icon-globe" /></view>
      <view class="channel-info">
        <view class="card-title">渠道配置</view>
        <view class="card-desc">查看和添加客资来源</view>
      </view>
      <view class="channel-arrow" />
    </navigator>
  </view>
  <!-- 「其他功能」页：业务管理系统中暂未开放的菜单 -->
  <view v-else-if="mode === 'others'" class="tenant-grid">
    <view
      v-for="item in othersMenus"
      :key="item.title"
      class="tenant-card is-disabled"
      @tap="onOthersTap"
    >
      <view class="lock-badge"><view class="icon-lock"></view></view>
      <view class="icon-wrapper disabled-bg">
        <view class="icon-svg disabled-icon" :class="item.icon"></view>
      </view>
      <view class="card-title">{{ item.title }}</view>
      <view class="card-desc">{{ item.desc }}</view>
    </view>
  </view>

  <!-- POSTPARTUM 产康专属菜单 -->
  <view v-else-if="roleCode === 'POSTPARTUM'" class="tenant-grid">
    <view class="tenant-card" @tap="onMenuClick('partum')">
      <view class="icon-wrapper grad-pink"><view class="icon-svg icon-heart"></view></view>
      <view class="card-title">产康项目</view>
      <view class="card-desc">产康项目服务</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('postpartum_leave')">
      <view class="icon-wrapper grad-violet"><view class="icon-svg icon-calendar"></view></view>
      <view class="card-title">产康请假</view>
      <view class="card-desc">产康客户预约服务</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('customer')">
      <view class="icon-wrapper grad-blue"><view class="icon-svg icon-users"></view></view>
      <view class="card-title">客资管理</view>
      <view class="card-desc">智能化帮您成交</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('service_record')">
      <view class="icon-wrapper grad-emerald"><view class="icon-svg icon-clipboard"></view></view>
      <view class="card-title">服务记录</view>
      <view class="card-desc">查看全部服务记录</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('postpartum_order')">
      <view class="icon-wrapper grad-amber"><view class="icon-svg icon-clipboard"></view></view>
      <view class="card-title">产康订单</view>
      <view class="card-desc">查看管理产康订单</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('material')">
      <view class="icon-wrapper grad-teal"><view class="icon-svg icon-archive"></view></view>
      <view class="card-title">物料库存</view>
      <view class="card-desc">库存出库与预警查询</view>
    </view>
  </view>

  <!-- SALES_MANAGER 销售主管专属菜单 -->
  <view v-else-if="roleCode === 'SALES_MANAGER'" class="tenant-grid">
    <view v-if="canViewBusinessDashboard" class="tenant-card" @tap="onMenuClick('analytics')">
      <view class="icon-wrapper grad-rose">
        <view class="icon-svg icon-business-dashboard"></view>
        <text class="ai-badge">AI</text>
      </view>
      <view class="card-title">经营数据看板</view>
      <view class="card-desc">多维度数据驾驶舱</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('customer')">
      <view class="icon-wrapper grad-blue"><view class="icon-svg icon-users"></view></view>
      <view class="card-title">客资管理</view>
      <view class="card-desc">智能化帮您更快成交</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('order')">
      <view class="icon-wrapper grad-emerald"><view class="icon-svg icon-clipboard"></view></view>
      <view class="card-title">订单管理</view>
      <view class="card-desc">高效订单处理流程</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('room')">
      <view class="icon-wrapper grad-amber"><view class="icon-svg icon-home"></view></view>
      <view class="card-title">房态管理</view>
      <view class="card-desc">智能化业务管理系统</view>
    </view>
    <view class="tenant-card training-card" @tap="onMenuClick('ai_customer_analysis')">
      <view class="icon-wrapper grad-indigo">
        <view class="icon-svg icon-sparkles"></view>
        <text class="ai-badge">AI</text>
      </view>
      <view class="card-title">私有模型训练</view>
      <view class="card-desc">客资分析与实战训练</view>
    </view>
  </view>

  <!-- CHEF 厨师专属菜单 -->
  <view v-else-if="roleCode === 'CHEF'" class="tenant-grid">
    <view class="tenant-card" @tap="onMenuClick('menu_manage')">
      <view class="icon-wrapper grad-violet"><view class="icon-svg icon-clipboard"></view></view>
      <view class="card-title">餐单管理</view>
      <view class="card-desc">配置标准餐单与客户餐单</view>
    </view>
  </view>

  <!-- 业务管理系统菜单 -->
  <view v-else-if="isRoomSystem" class="tenant-grid">
    <view v-if="canViewBusinessDashboard" class="tenant-card" @tap="onMenuClick('analytics')">
      <view class="icon-wrapper grad-rose">
        <view class="icon-svg icon-business-dashboard"></view>
        <text class="ai-badge">AI</text>
      </view>
      <view class="card-title">经营数据看板</view>
      <view class="card-desc">多维度数据驾驶舱</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('customer')">
      <view class="icon-wrapper grad-blue"><view class="icon-svg icon-users"></view></view>
      <view class="card-title">客资管理</view>
      <view class="card-desc">智能化帮您更快成交</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('order')">
      <view class="icon-wrapper grad-emerald"><view class="icon-svg icon-clipboard"></view></view>
      <view class="card-title">订单管理</view>
      <view class="card-desc">高效订单处理流程</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('room')">
      <view class="icon-wrapper grad-amber"><view class="icon-svg icon-home"></view></view>
      <view class="card-title">房态管理</view>
      <view class="card-desc">智能化业务管理系统</view>
    </view>
    <view class="tenant-card training-card" @tap="onMenuClick('ai_customer_analysis')">
      <view class="icon-wrapper grad-indigo">
        <view class="icon-svg icon-sparkles"></view>
        <text class="ai-badge">AI</text>
      </view>
      <view class="card-title">私有模型训练</view>
      <view class="card-desc">客资分析与实战训练</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('store_system')">
      <view class="icon-wrapper grad-cyan"><view class="icon-svg icon-globe"></view></view>
      <view class="card-title">门店系统</view>
      <view class="card-desc">打开门店小程序</view>
    </view>
    <view
      class="tenant-card"
      :class="{ 'is-disabled': !isAdmin }"
      @tap="onMenuClick('setup_config')"
    >
      <view v-if="!isAdmin" class="lock-badge"><view class="icon-lock"></view></view>
      <view class="icon-wrapper" :class="isAdmin ? 'grad-indigo' : 'disabled-bg'">
        <view class="icon-svg icon-settings" :class="{ 'disabled-icon': !isAdmin }"></view>
      </view>
      <view class="card-title">搭建配置</view>
      <view class="card-desc">{{ isAdmin ? '房间配置与员工配置' : '需要管理员权限' }}</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('other')">
      <view class="icon-wrapper grad-violet"><view class="icon-svg icon-grid"></view></view>
      <view class="card-title">其他功能</view>
      <view class="card-desc">更多功能入口</view>
    </view>
  </view>

  <!-- 其他角色通用菜单网格 -->
  <view v-else class="tenant-grid">
    <view v-if="canViewBusinessDashboard" class="tenant-card" @tap="onMenuClick('analytics')">
      <view class="icon-wrapper grad-rose">
        <view class="icon-svg icon-business-dashboard"></view>
        <text class="ai-badge">AI</text>
      </view>
      <view class="card-title">经营数据看板</view>
      <view class="card-desc">多维度数据驾驶舱</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('customer')">
      <view class="icon-wrapper grad-blue"><view class="icon-svg icon-users"></view></view>
      <view class="card-title">客资管理</view>
      <view class="card-desc">智能化帮您更快成交</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('order')">
      <view class="icon-wrapper grad-emerald"><view class="icon-svg icon-clipboard"></view></view>
      <view class="card-title">订单管理</view>
      <view class="card-desc">高效订单处理流程</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('room')">
      <view class="icon-wrapper grad-amber"><view class="icon-svg icon-home"></view></view>
      <view class="card-title">房态管理</view>
      <view class="card-desc">智能化业务管理系统</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('partum')">
      <view class="icon-wrapper grad-pink"><view class="icon-svg icon-heart"></view></view>
      <view class="card-title">产康管理</view>
      <view class="card-desc">专业产后恢复服务</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('nursing')">
      <view class="icon-wrapper grad-cyan"><view class="icon-svg icon-stethoscope"></view></view>
      <view class="card-title">护理管理</view>
      <view class="card-desc">宝宝宝妈护理服务</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('track')">
      <view class="icon-wrapper grad-orange"><view class="icon-svg icon-mappin"></view></view>
      <view class="card-title">客户轨迹</view>
      <view class="card-desc">客户跟进记录分析</view>
    </view>
    <view v-if="isAdmin" class="tenant-card" @tap="onMenuClick('menu_manage')">
      <view class="icon-wrapper grad-violet"><view class="icon-svg icon-clipboard"></view></view>
      <view class="card-title">餐单管理</view>
      <view class="card-desc">配置标准餐单与客户餐单</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('settings')">
      <view class="icon-wrapper grad-indigo"><view class="icon-svg icon-settings"></view></view>
      <view class="card-title">后台配置</view>
      <view class="card-desc">系统参数基础设置</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('nanny')">
      <view class="icon-wrapper grad-violet"><view class="icon-svg icon-usercheck"></view></view>
      <view class="card-title">上门月嫂</view>
      <view class="card-desc">专业月嫂外派服务</view>
    </view>
    <view class="tenant-card" @tap="onMenuClick('material')">
      <view class="icon-wrapper grad-teal"><view class="icon-svg icon-archive"></view></view>
      <view class="card-title">物料库存</view>
      <view class="card-desc">库存出库与预警查询</view>
    </view>
    <view class="tenant-card training-card" @tap="onMenuClick('ai_customer_analysis')">
      <view class="icon-wrapper grad-indigo">
        <view class="icon-svg icon-sparkles"></view>
        <text class="ai-badge">AI</text>
      </view>
      <view class="card-title">私有模型训练</view>
      <view class="card-desc">客资分析与实战训练</view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useSessionStore } from '../stores/session.js'

const DATA_ANALYSIS_PATH = '/sub-pages/analysis-sub/overview/index'
const REPORT_ROLES = ['BOSS', 'ADMIN', 'SALES_MANAGER', 'APP_SUPER_ADMIN', 'SUPERADMIN']
const STORE_SYSTEM_APPID = 'wx1df89e340decbc7a'
const STORE_SYSTEM_PATH = 'pages/home/index?tenantId=309485'

const props = defineProps({
  mode: {
    type: String,
    default: '',
  },
})

const session = useSessionStore()

const othersMenus = [
  { title: '产康管理', desc: '暂未开放', icon: 'icon-heart' },
  { title: '护理管理', desc: '暂未开放', icon: 'icon-stethoscope' },
  { title: '客户轨迹', desc: '暂未开放', icon: 'icon-mappin' },
  { title: '餐单管理', desc: '暂未开放', icon: 'icon-clipboard' },
  { title: '数据分析', desc: '暂未开放', icon: 'icon-barchart' },
  { title: '上门月嫂', desc: '暂未开放', icon: 'icon-usercheck' },
  { title: '物料库存', desc: '暂未开放', icon: 'icon-archive' },
  { title: '后台配置', desc: '暂未开放', icon: 'icon-settings' },
]

const roleCode = computed(() => session.role || '')
const isRoomSystem = computed(() => session.isRoomSystem)
const isAdmin = computed(() => ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(roleCode.value))
const canViewBusinessDashboard = computed(() => REPORT_ROLES.includes(roleCode.value))
const companyMenu = computed(() => [
  canViewBusinessDashboard.value && { title: '经营数据看板', desc: '查看销售表现', path: 'sub-pages/analysis-sub/overview/index', icon: 'icon-business-dashboard', color: 'grad-rose' },
  { title: '客资管理', desc: '记录沟通和提醒', path: 'sub-pages/internal/leads', icon: 'icon-users', color: 'grad-blue' },
  { title: '订单管理', desc: '管理产品签约', path: 'sub-pages/internal/orders', icon: 'icon-clipboard', color: 'grad-emerald' },
  isAdmin.value && { title: '员工管理', desc: '管理人员和权限', path: 'pages/newLogin/employeeManagement/employeeManagement', icon: 'icon-settings', color: 'grad-indigo' },
].filter(Boolean))
function goCompany(path) { uni.navigateTo({ url: '/' + path }) }
const canAccessSalesKnowledge = computed(() => session.canAccessSalesKnowledge)

/**
 * 同步当前登录会话状态，确保切回页面时菜单权限与 Pinia 保持最新。
 *
 * @returns {void}
 */
function syncJurisdiction() {
  session.restore()
}

/**
 * 点击「其他功能」页内暂未开放菜单时弹出提示。
 *
 * @returns {void}
 */
function onOthersTap() {
  uni.showToast({ title: '该功能暂未开放', icon: 'none' })
}

/**
 * 校验角色权限并跳转至目标功能模块页面或外部门店小程序。
 *
 * @param {string} id 菜单功能标识
 * @returns {void}
 */
function onMenuClick(id) {
  const currentRole = roleCode.value
  const currentIsRoom = isRoomSystem.value

  if (id === 'analytics' && !REPORT_ROLES.includes(currentRole)) {
    uni.showToast({ title: '暂无权限', icon: 'none' })
    return
  }

  if (id === 'sales_knowledge' && !canAccessSalesKnowledge.value) {
    uni.showToast({ title: '暂无权限', icon: 'none' })
    return
  }

  const adminOnlyIds = ['setup_config']
  const currentIsAdmin = ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(currentRole)
  const roomSystemAllowed = [
    'customer',
    'order',
    'room',
    'analytics',
    'ai_customer_analysis',
    'setup_config',
    'store_system',
    'other',
    'material',
    'menu_manage',
    'sales_training',
    'sales_knowledge',
  ]
  const postpartumAllowed = [
    'partum',
    'postpartum_leave',
    'customer',
    'service_record',
    'postpartum_order',
    'material',
  ]
  const salesManagerAllowed = [
    'customer',
    'order',
    'room',
    'analytics',
    'ai_customer_analysis',
    'sales_training',
    'sales_knowledge',
  ]

  if (currentRole === 'SALES_MANAGER' && !salesManagerAllowed.includes(id)) {
    uni.showToast({ title: '暂无权限', icon: 'none' })
    return
  }

  if (adminOnlyIds.includes(id) && (!currentIsRoom || !currentIsAdmin)) {
    uni.showToast({ title: currentIsRoom ? '需要管理员权限' : '暂无权限', icon: 'none' })
    return
  }

  if (id === 'menu_manage' && !currentIsAdmin && currentRole !== 'CHEF') {
    uni.showToast({ title: '需要管理员权限', icon: 'none' })
    return
  }

  if (
    currentIsRoom &&
    currentRole !== 'POSTPARTUM' &&
    currentRole !== 'SALES_MANAGER' &&
    !roomSystemAllowed.includes(id)
  ) {
    uni.showToast({ title: '暂无权限', icon: 'none' })
    return
  }

  if (currentRole === 'POSTPARTUM' && !postpartumAllowed.includes(id)) {
    uni.showToast({ title: '暂无权限', icon: 'none' })
    return
  }

  if (id === 'store_system') {
    uni.navigateToMiniProgram({
      appId: STORE_SYSTEM_APPID,
      path: STORE_SYSTEM_PATH,
      fail() {
        uni.showToast({ title: '打开门店系统失败，请稍后重试', icon: 'none' })
      },
    })
    return
  }

  const routeMap = {
    customer: {
      SALES: '/sub-pages/sales-section-sub/salesSection/index',
      SALES_MANAGER: '/sub-pages/sales-section-sub/salesSection/index',
      POSTPARTUM: '/sub-pages/partumcare-sub/partumcare/salesSection/index/index',
      default: '/sub-pages/sales-section-sub/salesSection/index',
    },
    order: '/sub-pages/sales-section-sub/salesSection/orderManage/index',
    room: '/sub-pages/guest-capital-sub/newRoom/room',
    partum: {
      ADMIN: '/sub-pages/partumcare-sub/partumcare/adminPanel/index',
      APP_SUPER_ADMIN: '/sub-pages/partumcare-sub/partumcare/adminPanel/index',
      BOSS: '/sub-pages/partumcare-sub/partumcare/adminPanel/index',
      default: '/sub-pages/partumcare-sub/partumcare/service/index',
    },
    postpartum_leave: '/sub-pages/partumcare-sub/partumcare/leaveList/index',
    service_record: '/sub-pages/partumcare-sub/partumcare/serviceRecord/index',
    postpartum_order: '/sub-pages/partumcare-sub/partumcare/salesSection/order/index',
    nursing: '/sub-pages/nurse-sub/nurse/index/index',
    nanny: '/sub-pages/nurse-sub/nurse/maternity/admin/index',
    track: '/pages/management/newDataAnalysis/newDataAnalysis',
    settings: {
      SALES: '/pages/backstage/index',
      SALES_MANAGER: '/pages/backstage/index',
      default: '/pages/HTconfiguration/index',
    },
    setup_config: '/sub-pages/boss-terminal-sub/setupConfig/setupConfig',
    ai_customer_analysis: '/sub-pages/sales-section-sub/salesSection/aiAnalysis/index',
    analytics: DATA_ANALYSIS_PATH,
    sales_training: '/sub-pages/sales-training-sub/index/index',
    sales_knowledge: '/sub-pages/sales-section-sub/salesKnowledge/list/index',
    material: '/sub-pages/material-sub/material/index/index',
    menu_manage: '/pages/customerMenu/add/index',
    other: '/sub-pages/guest-capital-sub/otherFunctions/index',
  }

  const route = routeMap[id]
  const url = typeof route === 'string' ? route : route ? route[currentRole] || route.default : ''

  if (id === 'customer' && currentRole === 'SALES') {
    const tmplId = session.birthdayTemplateId
    if (tmplId) {
      uni.requestSubscribeMessage({
        tmplIds: [tmplId],
        success() {},
        fail() {},
      })
    }
  }

  if (url) {
    uni.navigateTo({ url })
  } else if (!currentIsRoom || [...roomSystemAllowed, 'settings'].includes(id)) {
    uni.showToast({ title: '功能建设中，敬请期待', icon: 'none' })
  }
}

onMounted(() => {
  syncJurisdiction()
})

onShow(() => {
  syncJurisdiction()
})
</script>

<style scoped lang="scss">
.tenant-grid.company-grid { grid-template-columns: repeat(2, 1fr); }
.tenant-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  padding: 10rpx 0;
}

/* 经营数据看板按权限显示，训练入口始终占首页第二格。 */
.training-card {
  grid-row: 1;
  grid-column: 2;
}

.tenant-card {
  position: relative;
  background: rgba(255, 255, 255, 0.8);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  border-radius: 30rpx;
  padding: 30rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transition: all 0.3s ease;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
}

.tenant-card:active {
  transform: scale(0.95);
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.tenant-card.channel-card {
  grid-column: 1 / -1;
  flex-direction: row;
  text-align: left;
  padding: 24rpx 32rpx;
}
.channel-card .icon-wrapper {
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  margin: 0 24rpx 0 0;
}
.channel-card .icon-svg {
  width: 44rpx;
  height: 44rpx;
}
.channel-info {
  flex: 1;
}
.channel-info .card-desc {
  height: auto;
  font-size: 23rpx;
  color: #667992;
}
.channel-arrow {
  width: 14rpx;
  height: 14rpx;
  border-right: 3rpx solid #94a3b8;
  border-bottom: 3rpx solid #94a3b8;
  transform: rotate(-45deg);
}

.tenant-card.is-disabled {
  background: rgba(249, 250, 251, 0.8);
  border-color: rgba(229, 231, 235, 0.5);
  opacity: 0.6;
}

.icon-wrapper {
  position: relative;
  width: 100rpx;
  height: 100rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
  transition: transform 0.3s ease;
}

.icon-wrapper.disabled-bg {
  background: #e2e8f0;
}

.grad-blue {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.25);
}
.grad-emerald {
  background: linear-gradient(135deg, #10b981, #0d9488);
  box-shadow: 0 8rpx 20rpx rgba(16, 185, 129, 0.25);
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
.grad-indigo {
  background: linear-gradient(135deg, #6366f1, #9333ea);
  box-shadow: 0 8rpx 20rpx rgba(99, 102, 241, 0.25);
}
.grad-rose {
  background: linear-gradient(135deg, #f43f5e, #db2777);
  box-shadow: 0 8rpx 20rpx rgba(244, 63, 110, 0.25);
}
.grad-violet {
  background: linear-gradient(135deg, #8b5cf6, #9333ea);
  box-shadow: 0 8rpx 20rpx rgba(139, 92, 246, 0.25);
}
.grad-teal {
  background: linear-gradient(135deg, #14b8a6, #0f766e);
  box-shadow: 0 8rpx 20rpx rgba(20, 184, 166, 0.25);
}

.icon-svg {
  width: 56rpx;
  height: 56rpx;
  background-color: white;
  -webkit-mask-size: cover;
  mask-size: cover;
  position: relative;
  z-index: 10;
}

.icon-svg.disabled-icon {
  background-color: #94a3b8;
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
.icon-mappin {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0'/%3E%3Ccircle cx='12' cy='10' r='3'/%3E%3C/svg%3E");
}
.icon-grid {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linejoin='round'%3E%3Cpath d='M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'/%3E%3C/svg%3E");
}
.icon-settings {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z'/%3E%3Ccircle cx='12' cy='12' r='3'/%3E%3C/svg%3E");
}
.icon-barchart {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 3v18h18M18 17V9M13 17V5M8 17v-3'/%3E%3C/svg%3E");
}
.icon-business-dashboard {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 4v16h17M7 16v-2m5 2v-4m5 4V9M6 10l5-4 3 2 5-5m-4 0h4v4'/%3E%3C/svg%3E");
}
.icon-sparkles {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z'/%3E%3Cpath d='M20 3v4'/%3E%3Cpath d='M22 5h-4'/%3E%3C/svg%3E");
}
.icon-usercheck {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpolyline points='16 11 18 13 22 9'/%3E%3C/svg%3E");
}
.icon-globe {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpath d='M2 12h20'/%3E%3Cpath d='M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'/%3E%3C/svg%3E");
}
.icon-calendar {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='18' x='3' y='4' rx='2' ry='2'/%3E%3Cline x1='16' x2='16' y1='2' y2='6'/%3E%3Cline x1='8' x2='8' y1='2' y2='6'/%3E%3Cline x1='3' x2='21' y1='10' y2='10'/%3E%3C/svg%3E");
}
.icon-archive {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='20' height='5' x='2' y='3' rx='1'/%3E%3Cpath d='M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8'/%3E%3Cline x1='10' x2='14' y1='12' y2='12'/%3E%3C/svg%3E");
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

.tenant-card.is-disabled .card-title {
  color: #94a3b8;
}

.card-desc {
  font-size: 20rpx;
  color: #94a3b8;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 52rpx;
}

.tenant-card.is-disabled .card-desc {
  color: #cbd5e1;
}

.ai-badge {
  position: absolute;
  top: -6rpx;
  right: -10rpx;
  z-index: 11;
  padding: 1rpx 8rpx;
  border: 2rpx solid #ffffff;
  border-radius: 999rpx;
  background: #ede9fe;
  color: #6d28d9;
  font-size: 20rpx;
  font-weight: 700;
  line-height: 26rpx;
  pointer-events: none;
}

.lock-badge {
  position: absolute;
  top: 16rpx;
  right: 16rpx;
  width: 40rpx;
  height: 40rpx;
  background: rgba(156, 163, 175, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-lock {
  width: 20rpx;
  height: 20rpx;
  background-color: white;
  -webkit-mask-size: cover;
  mask-size: cover;
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='18' height='11' x='3' y='11' rx='2' ry='2'/%3E%3Cpath d='M7 11V7a5 5 0 0 1 10 0v4'/%3E%3C/svg%3E");
}
</style>
