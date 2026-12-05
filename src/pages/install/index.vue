<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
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
  { key: 'name', label: '姓名' },
  { key: 'phone', label: '联系方式' },
  { key: 'postDescription', label: '职位' },
]

async function loadProfile() {
  const employee = await getEmployee()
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
  await resetPassword({ employeeId: profile.employeeId, newPassword: password.value })
  showPassword.value = false
  password.value = ''
  confirmation.value = ''
  uni.showToast({ title: '修改成功' })
})
</script>

<template>
  <view class="settings">
    <view class="panel">
      <view v-for="field in fields" :key="field.key" class="row">
        <text>{{ field.label }}</text>
        <input v-model="profile[field.key]" :placeholder="'请填写' + field.label" :disabled="loading || profile.employeeId == null" />
      </view>
      <view v-if="profile.employeeId != null" class="row password-link" @tap="showPassword = true">
        <text>密码</text>
        <text>去修改 ›</text>
      </view>
    </view>
    <button v-if="!loading && profile.employeeId == null" class="jm-button" @tap="load">重新加载</button>
    <button v-else class="jm-button" :loading="saving" :disabled="loading || saving" @tap="save">保存</button>
  </view>
  <view v-if="showPassword" class="overlay" @tap.self="closePassword">
    <view class="dialog" @tap.stop>
      <view class="dialog-title">重置密码</view>
      <input v-model="password" password class="jm-input" placeholder="请输入新密码" />
      <input v-model="confirmation" password class="jm-input" placeholder="请再次输入新密码" />
      <view class="actions">
        <button :disabled="resetting" @tap="closePassword">取消</button>
        <button class="jm-button" :disabled="resetting" :loading="resetting" @tap="changePassword">确认</button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.settings { padding: 32rpx; }
.panel {
  background: var(--jm-surface);
  border-radius: var(--jm-radius);
  padding: 0 24rpx;
  margin-bottom: 32rpx;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 104rpx;
  gap: 16rpx;
  border-bottom: 1rpx solid var(--jm-border);
}
.row:last-child { border-bottom: 0; }
.row input { flex: 1; text-align: right; }
.password-link text:last-child { color: var(--jm-muted); }
.overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.5);
}
.dialog {
  box-sizing: border-box;
  width: 86%;
  padding: 36rpx;
  border-radius: var(--jm-radius);
  background: var(--jm-surface);
}
.dialog-title {
  margin-bottom: 24rpx;
  text-align: center;
  font-weight: 600;
}
.dialog input { margin-bottom: 20rpx; }
.actions { display: flex; gap: 16rpx; margin-top: 28rpx; }
.actions button { flex: 1; font-size: 30rpx; }
</style>
