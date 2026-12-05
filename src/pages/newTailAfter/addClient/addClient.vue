<script setup>
import { reactive, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { createLeadCustomer } from '../../../api/tailAfter.js'
import { canUseFollowUpAi, followUpSaveFields } from '../../../utils/followUp.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import FollowUpSummary from '../../../ui/FollowUpSummary.vue'
import { useAppFlowStore } from '../../../stores/app-flow.js'

useShare('新增客户')
const appFlow = useAppFlowStore()

const followUpAiEnabled = ref(false)
const moreShow = ref(false)
const submitting = ref(false)

const form = reactive({
  name: '',
  tel: '',
  age: '',
  source: '',
  dueDate: '请选择',
  momBirthday: '请选择',
  customerOperateBO: {
    customerId: '',
    followUpLog: '',
    issueSummary: '',
    customerTagId: '',
    intentLeve: '',
    customerTag: '',
  },
})

/**
 * 接收核心问题总结组件回传的输入值
 * @param {object} event 自定义组件 change 事件
 */
function handleSummaryChange(event) {
  form.customerOperateBO.issueSummary = event?.detail?.value ?? ''
}

/**
 * 选择客户预产期
 * @param {object} event 日期选择事件
 */
function handleDueDateChange(event) {
  form.dueDate = event.detail.value || '请选择'
}

/**
 * 选择宝妈生日
 * @param {object} event 日期选择事件
 */
function handleBirthdayChange(event) {
  form.momBirthday = event.detail.value || '请选择'
}

/** 展开更多选填信息区域 */
function handleToggleMore() {
  moreShow.value = !moreShow.value
}

/** 将当前跟进草稿写入 Pinia 并跳转客户标签选择页 */
function handleSelectTag() {
  appFlow.setCustomerOperateDraft({ ...form.customerOperateBO })
  uni.navigateTo({ url: '/pages/newTailAfter/tag/tag' })
}

/** 校验表单并提交新增客户请求 */
async function handleSubmit() {
  if (submitting.value) return
  if (!form.tel.trim()) return showFeedback('请填写电话')
  if (!/^1[3-9]\d{9}$/.test(form.tel.trim())) return showFeedback('请填写正确的手机号')
  if (!form.source.trim()) return showFeedback('请填写线索来源')
  if (!form.customerOperateBO.customerTagId) return showFeedback('请选择客户标签')
  if (form.dueDate === '请选择') return showFeedback('请选择预产期')

  const { followUpLog, issueSummary, ...attributes } = form.customerOperateBO
  const checked = followUpSaveFields(followUpLog, issueSummary, true)
  if (!checked.ok) {
    showFeedback(checked.message)
    return
  }

  const payload = {
    name: form.name,
    tel: form.tel,
    age: form.age,
    source: form.source,
    dueDate: form.dueDate,
    momBirthday: form.momBirthday,
    customerOperateBO: { ...attributes, ...checked.body },
  }

  submitting.value = true
  try {
    await createLeadCustomer(payload)
    appFlow.clearCustomerOperateDraft()
    showFeedback('新增成功', 'success')
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 1200)
  } catch (error) {
    submitting.value = false
    showFeedback(error?.message || '新增客户失败')
  }
}

onLoad(() => {
  followUpAiEnabled.value = canUseFollowUpAi()
})

onShow(() => {
  const cached = appFlow.customerOperateDraft
  if (cached && typeof cached === 'object') {
    Object.assign(form.customerOperateBO, cached)
  }
})
</script>

<template>
  <view class="main">
    <view class="title">客户姓名</view>
    <view class="import">
      <input v-model="form.name" type="text" class="inp" placeholder="请输入客户姓名" />
    </view>

    <view class="title"><text class="required">*</text> 联系方式</view>
    <view class="import">
      <input v-model="form.tel" type="number" maxlength="11" class="inp" placeholder="请输入联系方式" />
    </view>

    <view class="title"><text class="required">*</text> 线索来源</view>
    <view class="import">
      <input v-model="form.source" type="text" class="inp" placeholder="请输入线索来源" />
    </view>

    <view class="title1">
      <view><text class="required">*</text> 客户标签</view>
      <view class="title1-sub">{{ form.customerOperateBO.intentLeve }}</view>
    </view>
    <view class="import" @tap="handleSelectTag">
      <view class="picker-text">
        {{ form.customerOperateBO.customerTag || '请选择客户标签' }}
      </view>
      <image
        src="http://cdn.xiaodingdang1.com/2024/08/14/eec3b3d9c4cf41caa8ba35574fd1354c.png"
        class="arrow-icon"
      />
    </view>

    <view class="title1">
      <view><text class="required">*</text> 预产期</view>
      <view class="title1-sub">解决方案</view>
    </view>
    <view class="import">
      <picker
        mode="date"
        :value="form.dueDate === '请选择' ? '' : form.dueDate"
        class="picker-full"
        @change="handleDueDateChange"
      >
        <view class="picker-text">{{ form.dueDate }}</view>
      </picker>
      <image
        src="http://cdn.xiaodingdang1.com/2024/08/14/eec3b3d9c4cf41caa8ba35574fd1354c.png"
        class="arrow-icon"
      />
    </view>

    <view class="title">写跟进</view>
    <view class="import-column">
      <textarea
        v-model="form.customerOperateBO.followUpLog"
        maxlength="1000"
        placeholder="请填写跟进..."
        class="follow-textarea"
      />
      <FollowUpSummary
        :content="form.customerOperateBO.followUpLog"
        :value="form.customerOperateBO.issueSummary"
        :ai-enabled="followUpAiEnabled"
        @change="handleSummaryChange"
      />
    </view>

    <view v-if="!moreShow" class="more" @tap="handleToggleMore">
      <view>填写更多信息</view>
      <image
        src="http://cdn.xiaodingdang1.com/2024/08/19/a6c37893ecf743e69fc6e7888195225c.png"
        class="more-icon"
      />
    </view>

    <view v-if="moreShow">
      <view class="title">年龄</view>
      <view class="import">
        <input v-model="form.age" type="number" class="inp" placeholder="请输入宝妈年龄" />
      </view>

      <view class="title">宝妈生日</view>
      <view class="import">
        <picker
          mode="date"
          :value="form.momBirthday === '请选择' ? '' : form.momBirthday"
          class="picker-full"
          @change="handleBirthdayChange"
        >
          <view class="picker-text">{{ form.momBirthday }}</view>
        </picker>
        <image
          src="http://cdn.xiaodingdang1.com/2024/08/14/eec3b3d9c4cf41caa8ba35574fd1354c.png"
          class="arrow-icon"
        />
      </view>
    </view>

    <view class="blank" />

    <view class="btn">
      <view class="btn-config" @tap="handleSubmit">{{ submitting ? '提交中...' : '确定' }}</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  padding: 20rpx 32rpx 40rpx;
  background: #f1f3f4;
  box-sizing: border-box;
}

.required {
  color: #ff0000;
}

.title {
  color: #333333;
  font-weight: bold;
  font-size: 30rpx;
  margin-top: 24rpx;
}

.title1 {
  color: #333333;
  font-weight: bold;
  font-size: 30rpx;
  margin-top: 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title1-sub {
  color: #3f6fff;
  font-size: 28rpx;
}

.import {
  background: #ffffff;
  margin-top: 16rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 24rpx;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.import-column {
  background: #ffffff;
  margin-top: 16rpx;
  padding: 20rpx 24rpx;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.inp {
  width: 100%;
  height: 56rpx;
  line-height: 56rpx;
  font-size: 28rpx;
  color: #1e293b;
}

.picker-full {
  flex: 1;
}

.picker-text {
  height: 56rpx;
  line-height: 56rpx;
  font-size: 28rpx;
  color: #334155;
}

.arrow-icon {
  width: 14rpx;
  height: 22rpx;
  flex-shrink: 0;
}

.follow-textarea {
  width: 100%;
  height: 180rpx;
  font-size: 28rpx;
  color: #1e293b;
}

.more {
  color: #3f6fff;
  text-align: center;
  margin-top: 24rpx;
  font-size: 28rpx;
}

.more-icon {
  width: 58rpx;
  height: 48rpx;
  margin-top: 8rpx;
}

.blank {
  height: 170rpx;
}

.btn {
  width: 100%;
  position: fixed;
  bottom: 0;
  left: 0;
  padding: 20rpx 24rpx 52rpx;
  background: #ffffff;
  box-sizing: border-box;
  z-index: 99;
}

.btn-config {
  width: 100%;
  height: 84rpx;
  line-height: 84rpx;
  text-align: center;
  background: #3f6fff;
  border-radius: 100rpx;
  color: #ffffff;
  font-size: 30rpx;
}
</style>
