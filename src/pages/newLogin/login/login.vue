<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { HOME_PATH } from '../../../stores/session-storage.js'
import { useSessionStore } from '../../../stores/session.js'
import { usePreferenceStore } from '../../../stores/preference.js'
import { useShare } from '../../../composables/useShare.js'
import { useTask, showFeedback } from '../../../composables/useTask.js'
import PageNavigation from '../../../ui/PageNavigation.vue'
import agreements from './agreements.js'

const session = useSessionStore()
const preference = usePreferenceStore()
useShare(session)
const phone = ref('')
const password = ref('')
const visiblePassword = ref(false)
const accepted = ref(false)
const confirmAgreement = ref(false)
const document = ref(null)
const rememberAccount = ref(preference.rememberAccount)
const canOpenPrivacyContract = typeof wx.openPrivacyContract === 'function'

onLoad(() => {
  preference.hydrateLoginPreference()
  rememberAccount.value = preference.rememberAccount
  if (rememberAccount.value) phone.value = preference.savedUserName
})

/** 执行账号密码登录并同步记住账号状态 */
const { pending, run: login } = useTask(async () => {
  await session.login({ phone: phone.value.trim(), password: password.value })
  preference.saveLoginPreference(rememberAccount.value, phone.value.trim())
  password.value = ''
  await uni.reLaunch({ url: HOME_PATH })
})

/** 校验表单输入与协议勾选后发起登录 */
function submit() {
  if (!phone.value.trim()) return showFeedback(null, '请填写账号')
  if (!password.value) return showFeedback(null, '请填写密码')
  if (!accepted.value) {
    confirmAgreement.value = true
    return
  }
  login()
}

/** 在确认弹窗中同意协议并继续登录 */
function agreeAndLogin() {
  confirmAgreement.value = false
  accepted.value = true
  submit()
}

/** 调起微信官方小程序用户隐私保护指引 */
function openPrivacyGuide() {
  wx.openPrivacyContract({ fail: () => showFeedback(null, '暂时无法打开隐私保护指引') })
}

/** 跳转到商家入驻注册页 */
function goRegister() {
  uni.navigateTo({ url: '/pages/newLogin/register/register' })
}
</script>

<template>
  <page-meta :page-style="document || confirmAgreement ? 'overflow: hidden;' : ''" />
  <PageNavigation title="注册登录" />
  <view class="main-container">
    <view class="login-card">
      <view class="header-section">
        <image src="https://cdn.xiaodingdang1.com/2024/09/19/0323badff2c3464a8e091163002d4676.png" class="logo" />
        <view class="title">您好，</view>
        <view class="subtitle">欢迎来到宝妈小叮当客资跟踪系统</view>
      </view>
      <view class="form-section">
        <view class="input-group">
          <input v-model="phone" type="text" placeholder="请输入联系方式" class="custom-input" />
        </view>
        <view class="input-group">
          <input v-model="password" type="text" :password="!visiblePassword" placeholder="请输入登录密码" class="custom-input" />
          <image
            :src="visiblePassword
              ? 'https://cdn.xiaodingdang1.com/2024/12/19/5df8204aefc34236a39067d428a022ca.png'
              : 'https://cdn.xiaodingdang1.com/2024/12/19/8a5bf6251be342409b61a583e511492e.png'"
            :aria-label="visiblePassword ? '隐藏密码' : '显示密码'"
            class="eye-icon"
            @tap.stop="visiblePassword = !visiblePassword"
          />
        </view>
        <view class="options-row">
          <view class="remember-box" @tap="rememberAccount = !rememberAccount">
            <view class="check-icon" :class="{ checked: rememberAccount }">
              <view v-if="rememberAccount" class="check-inner" />
            </view>
            <text>记住账号</text>
          </view>
        </view>
        <view class="agreement-box">
          <view class="check-icon" :class="{ checked: accepted }" @tap="accepted = !accepted">
            <view v-if="accepted" class="check-inner" />
          </view>
          <view class="agreement-content">
            <text class="agreement-text" @tap="accepted = !accepted">我已阅读并同意</text>
            <text class="link" @tap="document = agreements.terms">《用户服务协议》</text>
            <text class="agreement-text">及</text>
            <text class="link" @tap="document = agreements.privacy">《隐私条款》</text>
          </view>
        </view>
      </view>
      <view class="action-section">
        <button class="btn-primary" :disabled="pending" :loading="pending" @tap="submit">登录</button>
        <button class="btn-secondary" @tap="goRegister">商家入驻</button>
      </view>
    </view>
  </view>
  <template v-if="confirmAgreement">
    <view class="popup-box" @tap="confirmAgreement = false" />
    <view class="agreement-dialog">
      <view class="dialog-title">温馨提示</view>
      <view class="dialog-content">
        为了更好地保障您的权益，请阅读并同意
        <text class="dialog-link" @tap="document = agreements.terms">《用户服务协议》</text>
        及
        <text class="dialog-link" @tap="document = agreements.privacy">《隐私条款》</text>
        后再进行登录。
      </view>
      <view class="dialog-btns">
        <view class="dialog-btn dialog-cancel" @tap="confirmAgreement = false">取消</view>
        <view class="dialog-btn dialog-confirm" @tap="agreeAndLogin">同意并登录</view>
      </view>
    </view>
  </template>
  <template v-if="document">
    <view class="popup-box agreement-document-mask" @tap="document = null" />
    <view class="agreement-document">
      <view class="agreement-document-title">{{ document.title }}</view>
      <scroll-view class="agreement-document-scroll" scroll-y>
        <view class="agreement-intro">{{ document.intro }}</view>
        <view v-for="section in document.sections" :key="section.title" class="agreement-section">
          <view class="agreement-section-title">{{ section.title }}</view>
          <view v-for="(paragraph, index) in section.paragraphs" :key="index" class="agreement-paragraph">{{ paragraph }}</view>
        </view>
        <view v-if="document.showPrivacyGuide && canOpenPrivacyContract" class="agreement-guide-link" @tap="openPrivacyGuide">
          查看《小程序用户隐私保护指引》
        </view>
      </scroll-view>
      <view class="agreement-document-footer">
        <button class="jm-button" @tap="document = null">关闭</button>
      </view>
    </view>
  </template>
</template>

<style lang="scss" src="./login.scss"></style>
