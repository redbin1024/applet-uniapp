<script setup>
import { reactive, ref } from 'vue'
import { createLeadCustomer } from '../../../api/tailAfter.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('新增线索')

const genderOptions = ['男', '女']
const tagsOptions = ['高意向', '中意向', '低意向']
const submitting = ref(false)

const form = reactive({
  name: '',
  tel: '',
  wechat: '',
  age: '',
  gender: '请选择',
  tags: '请选择',
  source: '',
  dueDate: '请选择',
})

/**
 * 选择客户性别
 * @param {object} event 下拉选择事件
 */
function handleGenderChange(event) {
  form.gender = genderOptions[Number(event.detail.value)] || '男'
}

/**
 * 选择客户意向标签
 * @param {object} event 下拉选择事件
 */
function handleTagsChange(event) {
  form.tags = tagsOptions[Number(event.detail.value)] || '高意向'
}

/**
 * 选择预产期日期
 * @param {object} event 日期选择事件
 */
function handleDueDateChange(event) {
  form.dueDate = event.detail.value || '请选择'
}

/** 校验线索表单必填项并提交创建请求 */
async function handleSubmit() {
  if (submitting.value) return
  if (!form.name.trim()) return showFeedback('请填写客户姓名')
  if (!form.tel.trim()) return showFeedback('请填写电话')
  if (!/^1[3-9]\d{9}$/.test(form.tel.trim())) return showFeedback('请填写正确的手机号')
  if (!form.wechat.trim()) return showFeedback('请填写微信')
  if (!form.age.trim()) return showFeedback('请填写年龄')
  if (form.gender === '请选择') return showFeedback('请选择性别')
  if (form.tags === '请选择') return showFeedback('请选择客户标签')
  if (!form.source.trim()) return showFeedback('请填写线索来源')
  if (form.dueDate === '请选择') return showFeedback('请选择预产期')

  submitting.value = true
  try {
    await createLeadCustomer({ ...form })
    showFeedback('新增成功', 'success')
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 1200)
  } catch (error) {
    submitting.value = false
    showFeedback(error?.message || '新增线索失败')
  }
}
</script>

<template>
  <view class="main">
    <view class="content">
      <view class="row">
        <view class="name">客户姓名</view>
        <input v-model="form.name" type="text" placeholder="请输入" class="field-input" />
      </view>
      <view class="fgx" />
      <view class="row">
        <view class="name">电话</view>
        <input v-model="form.tel" type="number" maxlength="11" placeholder="请输入" class="field-input" />
      </view>
      <view class="fgx" />
      <view class="row">
        <view class="name">微信</view>
        <input v-model="form.wechat" type="text" placeholder="请输入" class="field-input" />
      </view>
      <view class="fgx" />
      <view class="row">
        <view class="name">年龄</view>
        <input v-model="form.age" type="number" placeholder="请输入" class="field-input" />
      </view>
    </view>

    <view class="content">
      <view class="row">
        <view class="name">性别</view>
        <picker :range="genderOptions" class="picker-wrap" @change="handleGenderChange">
          <view class="picker">{{ form.gender }}</view>
        </picker>
      </view>
      <view class="fgx" />
      <view class="row">
        <view class="name">客户标签</view>
        <picker :range="tagsOptions" class="picker-wrap" @change="handleTagsChange">
          <view class="picker">{{ form.tags }}</view>
        </picker>
      </view>
      <view class="fgx" />
      <view class="row">
        <view class="name">线索来源</view>
        <input v-model="form.source" type="text" placeholder="请输入" class="field-input" />
      </view>
      <view class="fgx" />
      <view class="row">
        <view class="name">预产期</view>
        <picker mode="date" :value="form.dueDate === '请选择' ? '' : form.dueDate" class="picker-wrap" @change="handleDueDateChange">
          <view class="picker">{{ form.dueDate }}</view>
        </picker>
      </view>
    </view>

    <view class="btn">
      <view class="btn-config" @tap="handleSubmit">{{ submitting ? '提交中...' : '确定' }}</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  background: #f8f9f9;
  min-height: 100vh;
  padding-top: 20rpx;
  padding-bottom: 180rpx;
  box-sizing: border-box;
}

.content {
  margin-bottom: 20rpx;
  background: #ffffff;
}

.row {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
}

.name {
  width: 30%;
  font-size: 28rpx;
  color: #333333;
}

.field-input {
  flex: 1;
  height: 52rpx;
  line-height: 52rpx;
  font-size: 28rpx;
  color: #1e293b;
}

.picker-wrap {
  flex: 1;
}

.picker {
  height: 52rpx;
  line-height: 52rpx;
  font-size: 28rpx;
  color: #334155;
}

.fgx {
  width: 100%;
  height: 2rpx;
  background: #ebebeb;
}

.btn {
  width: 100%;
  position: fixed;
  bottom: 0;
  left: 0;
  padding: 20rpx 24rpx 52rpx;
  background: #ffffff;
  box-sizing: border-box;
}

.btn-config {
  width: 100%;
  height: 84rpx;
  line-height: 84rpx;
  text-align: center;
  background: #3f6fff;
  border-radius: 12rpx;
  color: #ffffff;
  font-size: 30rpx;
}
</style>
