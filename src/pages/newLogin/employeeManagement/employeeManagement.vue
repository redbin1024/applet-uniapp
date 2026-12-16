<script setup>
import { computed, ref } from 'vue'
import { onLoad, onReachBottom, onShow } from '@dcloudio/uni-app'
import {
  deleteEmployee,
  getEmployeePage,
  resetPassword,
  toggleEmployeeDisable,
} from '../../../api/employee.js'
import { getGuideRecord } from '../../../api/excellentMom.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import { formatRoleCode } from '../../../utils/formatters.js'

const session = useSessionStore()
useShare(session)

const ROOM_SYSTEM_EMPLOYEE_ROLES = ['ADMIN', 'SALES_MANAGER', 'SALES']
const hintList = [
  'http://cdn.xiaodingdang1.com/2025/03/04/324373cd0ed4415ca9fabe2e9192e9c3.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/137f9b04b164489fa762d2119783c509.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/0e0ae9401b584876ad9d68227740f5cf.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/0eb82bbb452740d6a19dcbf627c7b928.png',
]
const baseTabs = [
  { name: '管理员录入', type: 'ADMIN' },
  { name: '销售主管录入', type: 'SALES_MANAGER' },
  { name: '销售录入', type: 'SALES' },
  { name: '护理录入', type: 'NURSE' },
  { name: '产康录入', type: 'POSTPARTUM' },
  { name: '员工审核', isAudit: true },
  { name: '厨师录入', type: 'CHEF' },
]

const isRoomSystem = ref(false)
const currentIndex = ref(0)
const roleCode = ref('ADMIN')
const isAuditTab = ref(false)
const keyword = ref('')
const hintShow = ref(false)

const passwordModalVisible = ref(false)
const targetEmployeeId = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const passwordFocus = ref('')
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const tabList = computed(() => baseTabs.filter(tab => !session.internal || tab.isAudit || ROOM_SYSTEM_EMPLOYEE_ROLES.includes(tab.type)).map(tab => ({
  ...tab,
  disabled: isRoomSystem.value && !ROOM_SYSTEM_EMPLOYEE_ROLES.includes(tab.type),
})))

const { items: employeeList, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => {
    const params = { pageSize, pageNum }
    if (keyword.value.trim()) params.keyword = keyword.value.trim()
    if (isAuditTab.value) {
      params.auditStatus = 0
    } else if (roleCode.value) {
      params.roleCode = roleCode.value
    }
    return getEmployeePage(params)
  },
  { pageSize: 10, key: 'employeeId' },
)

const disableTask = useTask(async (item) => {
  await toggleEmployeeDisable({
    employeeId: item.employeeId,
    disable: !item.disable,
  })
  showFeedback('操作成功')
  await refresh()
})

const deleteTask = useTask(async (employeeId) => {
  await deleteEmployee(employeeId)
  showFeedback('删除成功')
  await refresh()
})

const passwordTask = useTask(async () => {
  await resetPassword({
    newPassword: confirmPassword.value.trim(),
    employeeId: targetEmployeeId.value,
  })
  showFeedback('修改成功')
  closePasswordModal()
})

/** 检查是否需要展示员工管理新手引导图 */
async function checkGuideRecord() {
  try {
    hintShow.value = await getGuideRecord('员工管理')
  } catch (err) {
    console.error('[EmployeeManagement] 获取引导状态失败:', err)
  }
}

onLoad(() => {
  isRoomSystem.value = session.isRoomSystem
  roleCode.value = 'ADMIN'
  if (!session.internal) checkGuideRecord()
})

onShow(() => {
  refresh()
})

onReachBottom(loadMore)

/** 切换顶部角色或审核标签页 */
function handleTabClick(index) {
  const tab = tabList.value[index]
  if (!tab) return
  if (tab.disabled) {
    showFeedback('当前系统仅开放管理员、销售主管和销售录入')
    return
  }
  currentIndex.value = index
  isAuditTab.value = tab.isAudit === true
  roleCode.value = tab.type || ''
  refresh()
}

/** 按输入姓名关键词搜索员工列表 */
function handleSearch() {
  refresh()
}

/** 跳转到新增或修改员工页面 */
function goAddOrEditEmployee(type, employeeId = '') {
  uni.navigateTo({
    url: `/pages/newLogin/addEmployee/addEmployee?type=${type}&employeeId=${employeeId}&roleCode=${roleCode.value}&currentindex=${currentIndex.value}`,
  })
}

/** 跳转到员工档案详情页面 */
function goEmployeeDetails(employeeId) {
  uni.navigateTo({
    url: `/pages/newLogin/employeDetails/employeDetails?employeeId=${employeeId}`,
  })
}

/** 跳转到员工注册审核页面 */
function goEmployeeExamine(employeeId) {
  uni.navigateTo({
    url: `/pages/newLogin/employeExamine/employeExamine?employeeId=${employeeId}`,
  })
}

/** 打开修改员工密码弹窗 */
function openPasswordModal(employeeId) {
  targetEmployeeId.value = employeeId
  newPassword.value = ''
  confirmPassword.value = ''
  passwordFocus.value = ''
  showNewPassword.value = false
  showConfirmPassword.value = false
  passwordModalVisible.value = true
}

/** 关闭修改员工密码弹窗并清理输入态 */
function closePasswordModal() {
  passwordModalVisible.value = false
  targetEmployeeId.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  passwordFocus.value = ''
  showNewPassword.value = false
  showConfirmPassword.value = false
}

/** 校验两次密码并提交重置员工密码 */
function submitResetPassword() {
  if (!newPassword.value.trim()) {
    showFeedback('请填写新密码')
    return
  }
  if (!confirmPassword.value.trim()) {
    showFeedback('请填写确认密码')
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    showFeedback('填写的两次密码不一致')
    return
  }
  passwordTask.run()
}

/** 二次确认并删除指定员工 */
function confirmDeleteEmployee(employeeId) {
  uni.showModal({
    title: '提示',
    content: '确定删除该员工吗?',
    success: ({ confirm }) => {
      if (confirm) deleteTask.run(employeeId)
    },
  })
}

/** 关闭新手操作引导全屏浮层 */
function dismissHintOverlay() {
  hintShow.value = false
}
</script>

<template>
  <page-meta :page-style="passwordModalVisible || hintShow ? 'overflow: hidden;' : ''" />
  <view class="page-container">
    <!-- 顶部吸附式角色导航 -->
    <view class="top-bar">
      <scroll-view scroll-x class="tabs-scroll">
        <view class="tabs-inner">
          <view
            v-for="(item, idx) in tabList"
            :key="item.name"
            class="tab-item"
            :class="{
              'tab-item-active': currentIndex === idx,
              'tab-item-disabled': item.disabled,
            }"
            @tap="handleTabClick(idx)"
          >
            <text class="tab-label">{{ item.name }}</text>
            <view v-if="item.disabled" class="tab-lock-icon icon-svg icon-lock" />
          </view>
        </view>
      </scroll-view>

      <view v-if="currentIndex === 0 && !session.internal" class="hint-bar">
        <view class="icon-svg icon-info hint-icon" />
        <text class="hint-text">管理员创建完成后都可以进行创建角色与房间</text>
      </view>
      <view v-if="roleCode === 'SALES_MANAGER' || roleCode === 'SALES'" class="hint-bar">
        <view class="icon-svg icon-info hint-icon" />
        <text class="hint-text">销售录入完成后可以登录系统录入订单</text>
      </view>
    </view>

    <!-- 主内容区 -->
    <view class="main-content">
      <view v-if="!isAuditTab" class="search-bar">
        <view class="icon-svg icon-search search-icon" />
        <input
          v-model="keyword"
          class="search-input"
          type="text"
          placeholder="请输入员工姓名"
          placeholder-class="search-placeholder"
          confirm-type="search"
          @confirm="handleSearch"
        />
        <view class="search-btn" @tap="handleSearch">搜索</view>
      </view>

      <view v-if="error && !employeeList.length" class="empty-state">
        <text class="empty-title">{{ error.message || '加载失败' }}</text>
        <view class="search-btn" @tap="refresh">重新加载</view>
      </view>

      <view v-else-if="!loading && !employeeList.length" class="empty-state">
        <view class="empty-icon-wrap">
          <view class="icon-svg icon-user empty-icon" />
        </view>
        <text class="empty-title">{{ isAuditTab ? '暂无待审核员工' : '暂无员工记录' }}</text>
        <text v-if="!isAuditTab" class="empty-description">可调整搜索条件，或点击底部按钮新增员工</text>
      </view>

      <view v-else class="emp-list">
        <!-- 普通员工卡片 -->
        <template v-if="!isAuditTab">
          <view v-for="item in employeeList" :key="item.employeeId" class="emp-card">
            <view class="emp-header">
              <view class="emp-avatar">
                <view class="icon-svg icon-user emp-avatar-icon" />
              </view>
              <view class="emp-info">
                <view class="emp-name-row">
                  <text class="emp-name">{{ item.name }}</text>
                  <text v-if="item.disable" class="status-badge">已禁用</text>
                </view>
                <view class="emp-meta">
                  <view class="meta-item">
                    <view class="icon-svg icon-badge meta-icon" />
                    <text class="meta-label">角色：</text>
                    <text class="meta-value role-value">{{ formatRoleCode(item.roleCode) }}</text>
                  </view>
                  <view class="meta-item">
                    <view class="icon-svg icon-phone meta-icon" />
                    <text class="meta-label">联系方式：</text>
                    <text class="meta-value">{{ item.phone }}</text>
                  </view>
                </view>
              </view>
            </view>

            <view class="card-divider" />

            <view class="emp-actions">
              <view class="action-row">
                <view class="action-btn btn-primary" @tap="goAddOrEditEmployee(1, item.employeeId)">
                  <view class="icon-svg icon-edit action-icon" />
                  <text>修改</text>
                </view>
                <view class="action-btn btn-outline" @tap="goEmployeeDetails(item.employeeId)">
                  <view class="icon-svg icon-eye action-icon" />
                  <text>查看</text>
                </view>
                <view class="action-btn btn-ghost" @tap="openPasswordModal(item.employeeId)">
                  <view class="icon-svg icon-key action-icon" />
                  <text>改密码</text>
                </view>
              </view>
              <view class="action-row-right">
                <view
                  v-if="roleCode !== 'NURSE'"
                  class="action-btn"
                  :class="item.disable ? 'btn-enable' : 'btn-disable'"
                  @tap="disableTask.run(item)"
                >
                  <view class="icon-svg action-icon" :class="item.disable ? 'icon-toggle-on' : 'icon-toggle-off'" />
                  <text>{{ item.disable ? '启用' : '禁用' }}</text>
                </view>
                <view class="action-btn btn-danger" @tap="confirmDeleteEmployee(item.employeeId)">
                  <view class="icon-svg icon-trash action-icon" />
                  <text>删除</text>
                </view>
              </view>
            </view>
          </view>
        </template>

        <!-- 待审核员工卡片 -->
        <template v-else>
          <view v-for="item in employeeList" :key="item.employeeId" class="emp-card">
            <view class="emp-header">
              <view class="emp-avatar emp-avatar-pending">
                <view class="icon-svg icon-user-clock emp-avatar-icon" />
              </view>
              <view class="emp-info">
                <view class="emp-name-row">
                  <text class="emp-name">{{ item.name }}</text>
                  <text class="status-badge status-badge-pending">待审核</text>
                </view>
                <view class="emp-meta">
                  <view class="meta-item">
                    <view class="icon-svg icon-badge meta-icon" />
                    <text class="meta-label">角色：</text>
                    <text class="meta-value">{{ formatRoleCode(item.roleCode) }}</text>
                  </view>
                  <view class="meta-item">
                    <view class="icon-svg icon-phone meta-icon" />
                    <text class="meta-label">联系方式：</text>
                    <text class="meta-value">{{ item.phone }}</text>
                  </view>
                </view>
              </view>
            </view>
            <view class="card-divider" />
            <view class="emp-actions">
              <view class="action-row-right">
                <view class="action-btn btn-primary" @tap="goEmployeeExamine(item.employeeId)">
                  <view class="icon-svg icon-check-circle action-icon" />
                  <text>审核</text>
                </view>
              </view>
            </view>
          </view>
        </template>

        <view class="list-footer">
          <text v-if="loading">加载中...</text>
          <text v-else-if="!hasMore">已加载全部数据</text>
        </view>
      </view>

      <view v-if="!isAuditTab" class="bottom-placeholder" />
    </view>

    <!-- 底部新增按钮 -->
    <view v-if="!isAuditTab" class="bottom-bar">
      <view class="add-btn" @tap="goAddOrEditEmployee(2)">
        <view class="icon-svg icon-plus add-btn-icon" />
        <text>新增员工</text>
      </view>
    </view>

    <!-- 修改密码弹窗 -->
    <view v-if="passwordModalVisible" class="popup-mask" @tap="closePasswordModal" />
    <view v-if="passwordModalVisible" class="popup-card password-dialog">
      <view class="popup-header password-header">
        <view class="password-icon-wrap">
          <view class="icon-svg icon-key password-icon" />
        </view>
        <view class="password-heading">
          <text class="popup-title">修改密码</text>
          <text class="password-description">为该员工设置新密码</text>
        </view>
      </view>
      <view class="popup-body password-body">
        <view class="password-field">
          <text class="password-label">新密码</text>
          <view class="password-input-wrap" :class="{ 'password-input-focused': passwordFocus === 'new' }">
            <input
              v-model="newPassword"
              class="password-input"
              type="text"
              :password="!showNewPassword"
              placeholder="请输入新密码"
              placeholder-class="password-placeholder"
              cursor-spacing="20"
              @focus="passwordFocus = 'new'"
              @blur="passwordFocus === 'new' && (passwordFocus = '')"
            />
            <view class="password-visibility" @tap="showNewPassword = !showNewPassword">
              {{ showNewPassword ? '隐藏' : '显示' }}
            </view>
          </view>
        </view>
        <view class="password-field">
          <text class="password-label">确认密码</text>
          <view class="password-input-wrap" :class="{ 'password-input-focused': passwordFocus === 'confirm' }">
            <input
              v-model="confirmPassword"
              class="password-input"
              type="text"
              :password="!showConfirmPassword"
              placeholder="请再次输入新密码"
              placeholder-class="password-placeholder"
              cursor-spacing="20"
              @focus="passwordFocus = 'confirm'"
              @blur="passwordFocus === 'confirm' && (passwordFocus = '')"
            />
            <view class="password-visibility" @tap="showConfirmPassword = !showConfirmPassword">
              {{ showConfirmPassword ? '隐藏' : '显示' }}
            </view>
          </view>
        </view>
      </view>
      <view class="popup-footer password-footer">
        <view class="popup-btn popup-btn-cancel" @tap="closePasswordModal">取消</view>
        <view class="popup-btn popup-btn-confirm" @tap="submitResetPassword">
          {{ passwordTask.pending.value ? '保存中...' : '保存密码' }}
        </view>
      </view>
    </view>

    <!-- 操作引导提示图 -->
    <view v-if="hintShow" class="hint-swiper-wrap">
      <swiper class="hint-swiper" :duration="500">
        <swiper-item v-for="img in hintList" :key="img" @tap="dismissHintOverlay">
          <image :src="img" class="hint-slide-img" />
        </swiper-item>
      </swiper>
    </view>
  </view>
</template>

<style lang="scss">
.page-container {
  min-height: 100vh;
  background: #eff6ff;
  color: #1e3a8a;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.top-bar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: #ffffff;
  border-bottom: 1rpx solid #e1e9ee;
}

.tabs-scroll {
  width: 100%;
  white-space: nowrap;
}

.tabs-inner {
  display: inline-flex;
  gap: 12rpx;
  padding: 20rpx 24rpx;
}

.tab-item {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  min-height: 64rpx;
  padding: 0 24rpx;
  border-radius: 16rpx;
  background: #f1f5f7;
  font-size: 26rpx;
  color: #475569;
  font-weight: 500;
  white-space: nowrap;
}

.tab-item-active {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  font-weight: 600;
}

.tab-item-disabled {
  background: #f8fafb;
  color: #64748b;
}

.tab-lock-icon {
  width: 22rpx;
  height: 22rpx;
  background-color: #64748b;
}

.hint-bar {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin: 0 24rpx 16rpx;
  padding: 14rpx 18rpx;
  border-radius: 14rpx;
  background: #eff6ff;
}

.hint-icon {
  width: 28rpx;
  height: 28rpx;
  background-color: #2563eb;
}

.hint-text {
  font-size: 24rpx;
  line-height: 1.5;
  color: #1e40af;
}

.main-content {
  padding: 24rpx 24rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12rpx;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 10rpx 10rpx 10rpx 20rpx;
  border: 1rpx solid #dce7ed;
}

.search-icon {
  width: 32rpx;
  height: 32rpx;
  background-color: #64748b;
}

.search-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: #1e293b;
}

.search-placeholder {
  color: #64748b;
  font-size: 26rpx;
}

.search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 64rpx;
  padding: 0 26rpx;
  border-radius: 14rpx;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 26rpx;
  font-weight: 600;
  flex-shrink: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 80rpx 28rpx;
  border: 1rpx dashed #cbdbe4;
  border-radius: 24rpx;
  background: #ffffff;
  text-align: center;
}

.empty-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  margin-bottom: 8rpx;
  border-radius: 28rpx;
  background: #e0e7ff;
}

.empty-icon {
  width: 44rpx;
  height: 44rpx;
  background-color: #4f46e5;
}

.empty-title {
  font-size: 30rpx;
  font-weight: 600;
}

.empty-description {
  color: #475569;
  font-size: 24rpx;
  line-height: 1.6;
}

.emp-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.emp-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  border: 1rpx solid #e1e9ee;
  box-shadow: 0 4rpx 12rpx rgba(15, 42, 60, 0.04);
}

.emp-header {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.emp-avatar {
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  background: #e0e7ff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.emp-avatar-pending {
  background: #fff4df;
}

.emp-avatar-icon {
  width: 38rpx;
  height: 38rpx;
  background-color: #4f46e5;
}

.emp-avatar-pending .emp-avatar-icon {
  background-color: #d97706;
}

.emp-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  min-width: 0;
}

.emp-name-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.emp-name {
  min-width: 0;
  word-break: break-all;
  font-size: 32rpx;
  font-weight: 700;
  color: #0f2736;
}

.emp-meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.meta-icon {
  width: 26rpx;
  height: 26rpx;
  background-color: #64748b;
}

.meta-label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #64748b;
}

.meta-value {
  font-size: 26rpx;
  color: #374151;
  font-weight: 500;
}

.role-value {
  color: #2563eb;
}

.status-badge {
  flex-shrink: 0;
  background: #eef2f6;
  color: #475569;
  font-size: 22rpx;
  padding: 6rpx 14rpx;
  border-radius: 100rpx;
}

.status-badge-pending {
  background: #fff4df;
  color: #92400e;
}

.card-divider {
  height: 1rpx;
  background: #e8eff3;
  margin: 20rpx 0 16rpx;
}

.emp-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12rpx;
}

.action-row,
.action-row-right {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.action-row-right {
  margin-left: auto;
  justify-content: flex-end;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6rpx;
  min-height: 64rpx;
  padding: 0 14rpx;
  box-sizing: border-box;
  border-radius: 12rpx;
  font-size: 24rpx;
  font-weight: 500;
  white-space: nowrap;
}

.btn-primary {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
}

.btn-outline {
  background: #eff6ff;
  color: #1d4ed8;
}

.btn-ghost {
  background: #f3f4f6;
  color: #6b7280;
}

.btn-enable {
  background: #ecfdf5;
  color: #047857;
}

.btn-disable {
  background: #fff4df;
  color: #92400e;
}

.btn-danger {
  background: #fff1f2;
  color: #be123c;
}

.action-icon {
  width: 24rpx;
  height: 24rpx;
  background-color: currentColor;
}

.list-footer {
  padding: 16rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: #94a3b8;
}

.bottom-placeholder {
  height: calc(102rpx + env(safe-area-inset-bottom));
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 40;
  padding: 14rpx 24rpx calc(14rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #e1e9ee;
  box-shadow: 0 -4rpx 20rpx rgba(15, 42, 60, 0.05);
}

.add-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  height: 88rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  border-radius: 20rpx;
}

.add-btn-icon {
  width: 36rpx;
  height: 36rpx;
  background-color: #ffffff;
}

.popup-mask {
  position: fixed;
  z-index: 99;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.45);
}

.popup-card {
  position: fixed;
  z-index: 999;
  background: #ffffff;
  border-radius: 32rpx;
  overflow: hidden;
  box-shadow: 0 24rpx 64rpx rgba(0, 0, 0, 0.15);
}

.password-dialog {
  top: 50%;
  left: 50%;
  width: calc(100% - 56rpx);
  max-width: 640rpx;
  transform: translate(-50%, -50%);
}

.popup-header {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.password-header {
  justify-content: flex-start;
  padding: 32rpx 32rpx 24rpx;
}

.password-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  flex-shrink: 0;
  border-radius: 20rpx;
  background: #e0e7ff;
}

.password-icon {
  width: 34rpx;
  height: 34rpx;
  background-color: #4f46e5;
}

.password-heading,
.password-field {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
}

.password-description,
.password-placeholder {
  color: #64748b;
  font-size: 26rpx;
}

.popup-body {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.password-body {
  padding: 0 32rpx 30rpx;
}

.password-label {
  color: #1f2937;
  font-size: 26rpx;
  font-weight: 600;
}

.password-input-wrap {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 0 8rpx 0 20rpx;
  border: 1rpx solid #cbd5e1;
  border-radius: 16rpx;
  background: #f8fafc;
}

.password-input-focused {
  border-color: #3b82f6;
  background: #ffffff;
  box-shadow: 0 0 0 4rpx #dbeafe;
}

.password-input {
  flex: 1;
  min-width: 0;
  height: 88rpx;
  color: #111827;
  font-size: 30rpx;
}

.password-visibility {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 80rpx;
  flex-shrink: 0;
  color: #1d4ed8;
  font-size: 26rpx;
  font-weight: 500;
}

.popup-footer {
  display: flex;
  gap: 16rpx;
}

.password-footer {
  padding: 0 32rpx 32rpx;
}

.popup-btn {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  border-radius: 16rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.popup-btn-cancel {
  color: #475569;
  background: #eef2f6;
}

.popup-btn-confirm {
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
}

.hint-swiper-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
}

.hint-swiper,
.hint-slide-img {
  width: 100%;
  height: 100vh;
}

.icon-svg {
  -webkit-mask-size: cover;
  mask-size: cover;
  display: inline-block;
  flex-shrink: 0;
}

.icon-search {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cline x1='21' y1='21' x2='16.65' y2='16.65'/%3E%3C/svg%3E");
}

.icon-info {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cline x1='12' y1='16' x2='12' y2='12'/%3E%3Cline x1='12' y1='8' x2='12.01' y2='8'/%3E%3C/svg%3E");
}

.icon-lock {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='11' width='18' height='11' rx='2' ry='2'/%3E%3Cpath d='M7 11V7a5 5 0 0 1 10 0v4'/%3E%3C/svg%3E");
}

.icon-user {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E");
}

.icon-user-clock {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 12v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpolyline points='17 10 17 14 19 14'/%3E%3Ccircle cx='17' cy='14' r='4'/%3E%3C/svg%3E");
}

.icon-badge {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='2' y='7' width='20' height='14' rx='2' ry='2'/%3E%3Cpath d='M16 3H8a1 1 0 0 0-1 1v3h10V4a1 1 0 0 0-1-1z'/%3E%3C/svg%3E");
}

.icon-phone {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.99 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.92 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z'/%3E%3C/svg%3E");
}

.icon-edit {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/%3E%3Cpath d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'/%3E%3C/svg%3E");
}

.icon-eye {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'/%3E%3Ccircle cx='12' cy='12' r='3'/%3E%3C/svg%3E");
}

.icon-key {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4'/%3E%3C/svg%3E");
}

.icon-toggle-on {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='1' y='5' width='22' height='14' rx='7' ry='7'/%3E%3Ccircle cx='16' cy='12' r='3'/%3E%3C/svg%3E");
}

.icon-toggle-off {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='1' y='5' width='22' height='14' rx='7' ry='7'/%3E%3Ccircle cx='8' cy='12' r='3'/%3E%3C/svg%3E");
}

.icon-trash {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='3 6 5 6 21 6'/%3E%3Cpath d='M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6'/%3E%3Cpath d='M10 11v6'/%3E%3Cpath d='M14 11v6'/%3E%3Cpath d='M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2'/%3E%3C/svg%3E");
}

.icon-check-circle {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 11.08V12a10 10 0 1 1-5.93-9.14'/%3E%3Cpolyline points='22 4 12 14.01 9 11.01'/%3E%3C/svg%3E");
}

.icon-plus {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='12' y1='5' x2='12' y2='19'/%3E%3Cline x1='5' y1='12' x2='19' y2='12'/%3E%3C/svg%3E");
}
</style>
