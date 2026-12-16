<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { registerEmployee } from '../../../api/employee.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const ARROW_ICON = 'http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png'
const PHONE_REGEX = /^1[3-9]\d{9}$/

const roleOptions = reactive([
  { name: '销售', type: 'SALES' },
  { name: '护理', type: 'NURSE' },
  { name: '产康', type: 'POSTPARTUM' },
  { name: '厨师', type: 'CHEF' },
  { name: '月嫂', type: 'MATERNITY_NANNY' },
])

const roleIndex = ref(-1)
const form = reactive({
  tenantId: '',
  roleCode: '',
  name: '',
  phone: '',
  password: '',
  confirmPassword: '',
})

const submitTask = useTask(async (payload) => {
  await registerEmployee(payload)
  showFeedback('提交成功')
  setTimeout(() => {
    uni.navigateBack({ delta: 2 })
  }, 1500)
})

onLoad((options = {}) => {
  if (options.businessType === 'INTERNAL_SALES') roleOptions.splice(1)
  form.tenantId = options.tenantId || ''
})

/** 选择注册员工所属角色 */
function onRoleChange(event) {
  const index = Number(event.detail.value)
  const item = roleOptions[index]
  if (!item) return
  roleIndex.value = index
  form.roleCode = item.type
}

/** 失焦校验注册手机号格式 */
function validatePhoneOnBlur() {
  const phone = form.phone.trim()
  if (phone && !PHONE_REGEX.test(phone)) {
    showFeedback('手机号格式不正确')
    form.phone = ''
  }
}

/** 校验注册表单并提交员工自助注册申请 */
function handleSubmit() {
  if (!form.roleCode) {
    showFeedback('请选择角色')
    return
  }
  if (!form.name.trim()) {
    showFeedback('请填写姓名')
    return
  }
  if (!form.phone.trim()) {
    showFeedback('请填写联系方式')
    return
  }
  if (!PHONE_REGEX.test(form.phone.trim())) {
    showFeedback('手机号格式不正确')
    return
  }
  if (!form.password.trim()) {
    showFeedback('请填写密码')
    return
  }
  if (!form.confirmPassword.trim()) {
    showFeedback('请填写确认密码')
    return
  }
  if (form.confirmPassword !== form.password) {
    showFeedback('两个密码不一致')
    return
  }
  submitTask.run({
    tenantId: form.tenantId,
    roleCode: form.roleCode,
    name: form.name.trim(),
    phone: form.phone.trim(),
    password: form.password.trim(),
    confirmPassword: form.confirmPassword.trim(),
  })
}

/** 取消注册并返回上一步 */
function handleCancel() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="main">
    <PageNavigation title="注册" back />
    <view class="mainss">
      <view class="title">员工注册</view>
      <view class="inputContent1">
        <view class="inputContent">
          <view class="titleName">*角色</view>
          <view class="inputContent2">
            <picker mode="selector" :value="Math.max(roleIndex, 0)" :range="roleOptions" range-key="name" @change="onRoleChange">
              <view class="pickers">
                <view class="picker" :class="{ filled: roleIndex >= 0 }">
                  {{ roleIndex === -1 ? '请选择角色' : roleOptions[roleIndex].name }}
                </view>
                <image :src="ARROW_ICON" class="picker-arrow" />
              </view>
            </picker>
          </view>
        </view>

        <view class="inputContent">
          <view class="titleName">*姓名</view>
          <view class="inputContent2">
            <input
              v-model="form.name"
              type="text"
              class="inputContent2_1"
              placeholder="请输入姓名"
              placeholder-class="b-palceholder"
            />
          </view>
        </view>

        <view class="inputContent">
          <view class="titleName">*联系方式</view>
          <view class="inputContent2">
            <input
              v-model="form.phone"
              type="number"
              class="inputContent2_1"
              placeholder="请输入联系电话"
              placeholder-class="b-palceholder"
              @blur="validatePhoneOnBlur"
            />
          </view>
        </view>

        <view class="inputContent">
          <view class="titleName">*密码</view>
          <view class="inputContent2">
            <input
              v-model="form.password"
              type="text"
              password
              class="inputContent2_1"
              placeholder="请输入密码"
              placeholder-class="b-palceholder"
            />
          </view>
        </view>

        <view class="inputContent">
          <view class="titleName">*确认密码</view>
          <view class="inputContent2">
            <input
              v-model="form.confirmPassword"
              type="text"
              password
              class="inputContent2_1"
              placeholder="请输入确认密码"
              placeholder-class="b-palceholder"
            />
          </view>
        </view>
      </view>

      <view class="logBtn" @tap="handleSubmit">
        {{ submitTask.pending.value ? '提交中...' : '提交' }}
      </view>
      <view class="cancel" @tap="handleCancel">取消</view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  background: url(http://cdn.xiaodingdang1.com/2024/09/19/0cca984030ab4859acf3f11cdd8f1330.png) no-repeat;
  background-size: 100% 100%;
  min-height: 100vh;
}

.mainss {
  padding: 64rpx 80rpx 80rpx;
}

.title {
  font-size: 64rpx;
  color: #ffffff;
  font-weight: bold;
  margin-top: 12rpx;
}

.inputContent1 {
  margin-top: 48rpx;
}

.inputContent {
  margin-top: 28rpx;
}

.titleName {
  color: #ffffff;
  font-size: 28rpx;
}

.inputContent2 {
  padding: 20rpx;
  background: #f8f8f8;
  border-radius: 12rpx;
  margin-top: 16rpx;
}

.inputContent2_1 {
  width: 100%;
  color: #1e293b;
}

.b-palceholder {
  color: #aaaaaa;
}

.pickers {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.picker {
  color: #aaaaaa;
}

.picker.filled {
  color: #1e293b;
}

.picker-arrow {
  width: 18rpx;
  height: 12rpx;
  margin-left: 10rpx;
}

.logBtn {
  width: 100%;
  height: 104rpx;
  background: #ffffff;
  color: #16a0f8;
  font-size: 32rpx;
  font-weight: 600;
  text-align: center;
  line-height: 104rpx;
  border-radius: 200rpx;
  margin-top: 48rpx;
}

.cancel {
  width: 100%;
  height: 104rpx;
  color: #ffffff;
  font-size: 32rpx;
  text-align: center;
  line-height: 104rpx;
  border-radius: 200rpx;
  border: 2rpx solid #ffffff;
  margin-top: 20rpx;
  box-sizing: border-box;
}
</style>
