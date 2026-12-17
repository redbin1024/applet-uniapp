<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { internalApi } from '../../api/internal.js'
import { getEmployee, resetPassword, updateEmployee } from '../../api/employee.js'
import { useSessionStore } from '../../stores/session.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback, useTask } from '../../composables/useTask.js'

const session = useSessionStore()
useShare(session)

const profile = reactive({ name: '', phone: '', postDescription: '', employeeId: null })
const showPassword = ref(false)
const password = ref('')
const confirmation = ref('')

const fields = [
  { key: 'name', label: '姓名', placeholder: '请输入姓名' },
  { key: 'phone', label: '联系方式', placeholder: '请输入联系方式' },
  { key: 'postDescription', label: '职位', placeholder: '请输入职位' },
]

const avatarChar = computed(() => {
  const name = String(profile.name || '').trim()
  return name ? name.slice(0, 1) : '我'
})

const companyName = computed(() => session.profile?.companyName || '')

async function loadProfile() {
  const token = session.token
  const employee = await getEmployee()
  if (session.token !== token) return
  session.setProfile(employee)
  for (const { key } of fields) profile[key] = employee[key] ?? ''
  profile.employeeId = employee.employeeId ?? null
}

const { pending: loading, run: load } = useTask(loadProfile)
onLoad(load)

const { pending: saving, run: save } = useTask(async () => {
  if (profile.employeeId == null) return
  const missing = fields.find(({ key }) => !String(profile[key]).trim())
  if (missing) return showFeedback(null, '请填写' + missing.label)
  await updateEmployee({ ...profile })
  uni.showToast({ title: '修改成功' })
  await load()
})

function closePassword() {
  if (resetting.value) return
  showPassword.value = false
  password.value = ''
  confirmation.value = ''
}

const { pending: resetting, run: changePassword } = useTask(async () => {
  if (!password.value) return showFeedback(null, '请填写新密码')
  if (!confirmation.value) return showFeedback(null, '请填写确认密码')
  if (password.value !== confirmation.value) return showFeedback(null, '两次密码不一致')
  if (session.internal) {
    await internalApi('account', { newPassword: password.value }, 'POST')
  } else await resetPassword({ employeeId: profile.employeeId, newPassword: password.value })
  showPassword.value = false
  password.value = ''
  confirmation.value = ''
  uni.showToast({ title: '修改成功' })
})
</script>

<template>
  <page-meta :page-style="showPassword ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="settings-page">
    <!-- 顶部个人名片卡 -->
    <view class="profile-hero">
      <view class="hero-decor hero-decor-1"></view>
      <view class="hero-decor hero-decor-2"></view>
      <view class="hero-content">
        <view class="avatar-badge">{{ avatarChar }}</view>
        <view class="hero-info">
          <view class="hero-name-row">
            <text class="hero-name">{{ loading ? '加载中...' : (profile.name || '未设置姓名') }}</text>
            <text v-if="profile.postDescription" class="hero-role-tag">{{ profile.postDescription }}</text>
          </view>
          <text class="hero-sub">
            {{ profile.phone || companyName || '管理您的个人资料与账号安全' }}
          </text>
        </view>
      </view>
    </view>

    <!-- 基本信息卡片 -->
    <view class="section-label">基本信息</view>
    <view class="card-panel">
      <view v-for="field in fields" :key="field.key" class="form-row">
        <text class="field-label">{{ field.label }}</text>
        <input
          v-model="profile[field.key]"
          class="field-input"
          placeholder-class="field-placeholder"
          :placeholder="field.placeholder"
          :disabled="session.internal || loading || profile.employeeId == null"
        />
      </view>
    </view>

    <!-- 账号安全卡片 -->
    <template v-if="profile.employeeId != null">
      <view class="section-label">账号安全</view>
      <view class="card-panel">
        <view class="security-row" @tap="showPassword = true">
          <view class="security-left">
            <text class="security-title">登录密码</text>
            <text class="security-desc">修改当前账号的登录密码</text>
          </view>
          <view class="security-action">
            <text class="security-action-text">去修改</text>
            <text class="security-arrow">›</text>
          </view>
        </view>
      </view>
    </template>

    <!-- 加载失败空态提示 -->
    <view v-if="!loading && profile.employeeId == null" class="empty-tip">
      未能获取员工资料，请点击下方按钮重试
    </view>

    <template v-if="session.internal">
      <view class="section-label">客资管理</view>
      <navigator class="card-panel security-row" url="/sub-pages/internal/settings">
        <view class="security-left">
          <text class="security-title">{{ session.canManageChannels ? '渠道配置' : '客资渠道' }}</text>
          <text class="security-desc">录入客资时可选的线索来源</text>
        </view>
        <view class="security-action">
          <text class="security-action-text">{{ session.canManageChannels ? '去配置' : '查看' }}</text>
          <text class="security-arrow">›</text>
        </view>
      </navigator>
    </template>
    <view v-if="!session.internal" class="submit-wrap">
      <button
        v-if="!loading && profile.employeeId == null"
        class="primary-btn"
        @tap="load"
      >
        重新加载
      </button>
      <button
        v-else
        class="primary-btn"
        :class="{ 'primary-btn-disabled': loading || saving }"
        :loading="saving"
        :disabled="loading || saving"
        @tap="save"
      >
        保存修改
      </button>
    </view>
  </view>

  <!-- 重置密码弹窗 -->
  <view v-if="showPassword" class="overlay" @tap.self="closePassword">
    <view class="dialog" @tap.stop>
      <view class="dialog-header">
        <view class="dialog-title">重置登录密码</view>
        <view class="dialog-subtitle">请输入新密码并再次确认</view>
        <view class="dialog-close" aria-label="关闭" @tap="closePassword">×</view>
      </view>

      <view class="dialog-field">
        <text class="dialog-label">新密码</text>
        <input
          v-model="password"
          password
          class="dialog-input"
          placeholder-class="field-placeholder"
          placeholder="请输入新密码"
        />
      </view>

      <view class="dialog-field">
        <text class="dialog-label">确认新密码</text>
        <input
          v-model="confirmation"
          password
          class="dialog-input"
          placeholder-class="field-placeholder"
          placeholder="请再次输入新密码"
        />
      </view>

      <view class="dialog-actions">
        <button class="btn-cancel" :disabled="resetting" @tap="closePassword">取消</button>
        <button
          class="btn-confirm"
          :class="{ 'primary-btn-disabled': resetting }"
          :disabled="resetting"
          :loading="resetting"
          @tap="changePassword"
        >
          确认修改
        </button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.settings-page {
  min-height: 100vh;
  padding: 28rpx 28rpx calc(60rpx + env(safe-area-inset-bottom));
  background: linear-gradient(160deg, #f8fafd 0%, #eef3ff 100%);
  box-sizing: border-box;
}

/* 顶部个人名片卡 */
.profile-hero {
  position: relative;
  overflow: hidden;
  padding: 36rpx 32rpx;
  border-radius: 28rpx;
  background: linear-gradient(135deg, #2563eb 0%, #3b82f6 60%, #60a5fa 100%);
  box-shadow: 0 18rpx 38rpx rgba(37, 99, 235, 0.24);
  margin-bottom: 32rpx;
}

.hero-decor {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  pointer-events: none;
}

.hero-decor-1 {
  width: 220rpx;
  height: 220rpx;
  top: -80rpx;
  right: -50rpx;
}

.hero-decor-2 {
  width: 140rpx;
  height: 140rpx;
  bottom: -60rpx;
  right: 110rpx;
  background: rgba(255, 255, 255, 0.09);
}

.hero-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.avatar-badge {
  width: 104rpx;
  height: 104rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  border: 3rpx solid rgba(255, 255, 255, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 42rpx;
  font-weight: 700;
  flex-shrink: 0;
}

.hero-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.hero-name-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  flex-wrap: wrap;
}

.hero-name {
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}

.hero-role-tag {
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 500;
}

.hero-sub {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.85);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 分组标题 */
.section-label {
  font-size: 26rpx;
  font-weight: 600;
  color: #64748b;
  margin: 0 0 14rpx 12rpx;
}

/* 卡片容器 */
.card-panel {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 0 30rpx;
  margin-bottom: 28rpx;
  border: 2rpx solid rgba(226, 232, 240, 0.7);
  box-shadow: 0 12rpx 30rpx rgba(15, 23, 42, 0.05);
}

.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 108rpx;
  gap: 24rpx;
  border-bottom: 2rpx solid #f1f5f9;
}

.form-row:last-child {
  border-bottom: 0;
}

.field-label {
  width: 150rpx;
  flex-shrink: 0;
  font-size: 29rpx;
  font-weight: 500;
  color: #334155;
}

.field-input {
  flex: 1;
  height: 76rpx;
  text-align: right;
  font-size: 29rpx;
  color: #0f172a;
}

.field-placeholder {
  color: #94a3b8;
  font-size: 28rpx;
}

/* 账号安全行 */
.security-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 0;
  gap: 20rpx;
}

.security-row:active {
  opacity: 0.72;
}

.card-panel.security-row {
  padding: 28rpx 30rpx;
}

.security-left {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.security-title {
  font-size: 29rpx;
  font-weight: 500;
  color: #1e293b;
}

.security-desc {
  font-size: 23rpx;
  color: #94a3b8;
}

.security-action {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  background: #eff6ff;
}

.security-action-text {
  font-size: 25rpx;
  font-weight: 600;
  color: #2563eb;
}

.security-arrow {
  font-size: 32rpx;
  line-height: 1;
  color: #2563eb;
  margin-top: -2rpx;
}

.empty-tip {
  text-align: center;
  font-size: 25rpx;
  color: #64748b;
  margin: 12rpx 0 8rpx;
}

/* 主按钮 */
.submit-wrap {
  margin-top: 40rpx;
}

.primary-btn {
  width: 100%;
  height: 92rpx;
  line-height: 92rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #3b82f6 0%, #2563eb 100%);
  color: #ffffff;
  font-size: 31rpx;
  font-weight: 600;
  letter-spacing: 2rpx;
  box-shadow: 0 14rpx 28rpx rgba(37, 99, 235, 0.28);
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.primary-btn:active {
  transform: scale(0.985);
  opacity: 0.92;
}

.primary-btn-disabled {
  opacity: 0.6;
}

/* 重置密码弹窗 */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 40rpx;
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(8rpx);
  box-sizing: border-box;
}

.dialog {
  width: 100%;
  max-width: 620rpx;
  padding: 40rpx 36rpx 36rpx;
  border-radius: 28rpx;
  background: #ffffff;
  box-shadow: 0 32rpx 64rpx rgba(15, 23, 42, 0.22);
  box-sizing: border-box;
}

.dialog-header {
  position: relative;
  text-align: center;
  margin-bottom: 32rpx;
}

.dialog-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #0f172a;
}

.dialog-subtitle {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #94a3b8;
}

.dialog-close {
  position: absolute;
  top: -8rpx;
  right: -4rpx;
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: #f1f5f9;
  color: #64748b;
  font-size: 36rpx;
  line-height: 54rpx;
  text-align: center;
}

.dialog-field {
  margin-bottom: 24rpx;
}

.dialog-label {
  display: block;
  font-size: 25rpx;
  font-weight: 600;
  color: #475569;
  margin-bottom: 10rpx;
}

.dialog-input {
  width: 100%;
  height: 86rpx;
  padding: 0 24rpx;
  border-radius: 18rpx;
  background: #f8fafc;
  border: 2rpx solid #e2e8f0;
  font-size: 28rpx;
  color: #0f172a;
  box-sizing: border-box;
}

.dialog-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 34rpx;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  height: 84rpx;
  line-height: 84rpx;
  border-radius: 999rpx;
  font-size: 29rpx;
  font-weight: 600;
  text-align: center;
}

.btn-cancel {
  background: #f1f5f9;
  color: #475569;
}

.btn-cancel:active {
  background: #e2e8f0;
}

.btn-confirm {
  background: linear-gradient(90deg, #3b82f6 0%, #2563eb 100%);
  color: #ffffff;
  box-shadow: 0 10rpx 22rpx rgba(37, 99, 235, 0.25);
}

.btn-confirm:active {
  opacity: 0.9;
}
</style>
