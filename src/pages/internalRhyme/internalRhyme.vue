<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../ui/PageNavigation.vue'
import { submitSalesLogin } from '../../api/clientSide.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'
import { useSessionStore } from '../../stores/session.js'

const session = useSessionStore()

useShare('注册登录')

const userName = ref('')
const passWord = ref('')
const loginCode = ref('')
const submitting = ref(false)

/** 获取微信临时登录凭证 code */
function fetchWxLoginCode() {
  uni.login({
    success: res => {
      loginCode.value = res?.code || ''
    },
  })
}

/** 跳转至商家入驻注册页面 */
function handleRegister() {
  uni.navigateTo({ url: '/pages/register/register' })
}

/** 校验账号密码并执行销售端登录 */
async function handleLogin() {
  if (submitting.value) return
  if (!userName.value.trim()) return showFeedback('请填写账号')
  if (!passWord.value) return showFeedback('请填写密码')

  submitting.value = true
  try {
    const appId = uni.getAccountInfoSync?.()?.miniProgram?.appId || ''
    const res = await submitSalesLogin({
      phone: userName.value.trim(),
      password: passWord.value,
      clientId: '428a8310cd442757ae699df5d894f051',
      grantType: 'sales',
      code: loginCode.value,
      appid: appId,
    })
    const accessToken = res?.data?.access_token
    if (accessToken) {
      session.setToken(accessToken)
    }
    showFeedback('登录成功', 'success')
    uni.redirectTo({ url: '/pages/freshIndex/index' })
  } catch (error) {
    showFeedback(error?.message || '登录失败')
  } finally {
    submitting.value = false
  }
}

onLoad(() => {
  fetchWxLoginCode()
})
</script>

<template>
  <view class="main">
    <PageNavigation title="注册登录" :back="false" />
    <view class="mainss">
      <image
        src="http://cdn.xiaodingdang1.com/2024/09/19/0323badff2c3464a8e091163002d4676.png"
        mode="aspectFit"
        class="brand-logo"
      />
      <view class="title">您好,</view>
      <view class="title1">欢迎来到宝妈小叮当客资跟踪系统</view>

      <view class="input-group">
        <view class="input-row">
          <input
            v-model="userName"
            type="text"
            placeholder="输入账号"
            placeholder-class="b-placeholder"
            class="field-input"
          />
        </view>
        <view class="input-row input-row-gap">
          <input
            v-model="passWord"
            type="text"
            password
            placeholder="输入密码"
            placeholder-class="b-placeholder"
            class="field-input"
          />
        </view>
      </view>

      <view class="log-btn" @tap="handleLogin">{{ submitting ? '登录中...' : '登录' }}</view>
      <view class="zc-btn" @tap="handleRegister">注册</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: url('http://cdn.xiaodingdang1.com/2024/09/19/0cca984030ab4859acf3f11cdd8f1330.png') no-repeat top / 100% auto;
  background-color: #16a0f8;
}

.mainss {
  padding: 64rpx 72rpx 80rpx;
  box-sizing: border-box;
}

.brand-logo {
  width: 96rpx;
  height: 96rpx;
}

.title {
  font-size: 64rpx;
  color: #ffffff;
  font-weight: bold;
  margin-top: 24rpx;
}

.title1 {
  width: 72%;
  font-size: 32rpx;
  color: #ffffff;
  margin-top: 10rpx;
  line-height: 1.4;
}

.input-group {
  margin-top: 120rpx;
}

.input-row {
  border-bottom: 3rpx solid #ffffff;
  color: #ffffff;
}

.input-row-gap {
  margin-top: 52rpx;
}

.field-input {
  height: 68rpx;
  line-height: 68rpx;
  font-size: 30rpx;
  color: #ffffff;
}

.b-placeholder {
  color: rgba(255, 255, 255, 0.85);
}

.log-btn {
  width: 100%;
  height: 100rpx;
  background: #ffffff;
  color: #16a0f8;
  font-size: 32rpx;
  font-weight: 600;
  text-align: center;
  line-height: 100rpx;
  border-radius: 200rpx;
  margin-top: 100rpx;
}

.zc-btn {
  width: 100%;
  height: 100rpx;
  color: #ffffff;
  font-size: 32rpx;
  text-align: center;
  line-height: 100rpx;
  border-radius: 200rpx;
  margin-top: 24rpx;
  border: 3rpx solid #ffffff;
  box-sizing: border-box;
}
</style>
