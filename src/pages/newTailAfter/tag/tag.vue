<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchCustomerTags } from '../../../api/tailAfter.js'
import { canUseFollowUpAi, followUpSaveFields } from '../../../utils/followUp.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import FollowUpSummary from '../../../ui/FollowUpSummary.vue'
import { useAppFlowStore } from '../../../stores/app-flow.js'

useShare('客户标签')
const appFlow = useAppFlowStore()

const intentOptions = [{ name: '高意向' }, { name: '中意向' }, { name: '低意向' }]
const followUpAiEnabled = ref(false)
const tagIndex = ref(-1)
const tagList1 = ref([])
const signinShow = ref(false)

const customerOperateBO = reactive({
  customerId: '',
  followUpLog: '',
  issueSummary: '',
  customerTagId: '',
  intentLeve: '',
  customerTag: '',
})

/**
 * 接收核心问题总结组件输入变更
 * @param {object} event 自定义组件 change 事件
 */
function handleSummaryChange(event) {
  customerOperateBO.issueSummary = event?.detail?.value ?? ''
}

/** 加载后端配置的客户标签列表 */
async function loadCustomerTags() {
  try {
    const res = await fetchCustomerTags()
    tagList1.value = Array.isArray(res?.data) ? res.data : []
    if (customerOperateBO.customerTagId) {
      tagIndex.value = tagList1.value.findIndex(
        item => String(item.id) === String(customerOperateBO.customerTagId),
      )
    }
  } catch (error) {
    showFeedback(error?.message || '获取客户标签失败')
  }
}

/**
 * 选择客户意向度并刷新客户标签列表
 * @param {string} level 意向度名称
 */
function handleSelectIntent(level) {
  customerOperateBO.intentLeve = level
  loadCustomerTags()
}

/**
 * 选择具体客户标签项
 * @param {number} index 标签索引
 * @param {object} item 标签对象
 */
function handleSelectTag(index, item) {
  tagIndex.value = index
  customerOperateBO.customerTagId = item.id
  customerOperateBO.customerTag = item.tagName
}

/** 切换解决方案选择弹窗 */
function toggleSchemePopup() {
  if (!signinShow.value && tagIndex.value < 0) {
    showFeedback('请先选择客户标签')
    return
  }
  signinShow.value = !signinShow.value
}

/**
 * 跳转系统方案、专家咨询或专业话术详情页
 * @param {number} type 1 系统方案，2 专家咨询，3 专业话术
 */
function handleOpenScheme(type) {
  const currentTag = tagList1.value[tagIndex.value]
  if (!currentTag) {
    showFeedback('请先选择客户标签')
    return
  }
  signinShow.value = false
  if (type === 1) {
    uni.navigateTo({
      url: `/pages/newTailAfter/systemScheme/systemScheme?listData=${encodeURIComponent(JSON.stringify(currentTag.solution || {}))}`,
    })
  } else if (type === 2) {
    uni.navigateTo({
      url: `/pages/newTailAfter/expertConsultation/expertConsultation?listData=${encodeURIComponent(JSON.stringify(currentTag.expertList || []))}`,
    })
  } else {
    uni.navigateTo({
      url: `/pages/newTailAfter/professionalSpeech/professionalSpeech?listData=${encodeURIComponent(JSON.stringify(currentTag.professionalList || []))}`,
    })
  }
}

/** 校验并保存已选标签与跟进内容至本地缓存后返回上一页 */
function handleConfirm() {
  if (!customerOperateBO.intentLeve) {
    showFeedback('请选择意向度标签')
    return
  }
  if (!customerOperateBO.customerTagId) {
    showFeedback('请选择客户标签')
    return
  }
  const { followUpLog, issueSummary, ...attributes } = customerOperateBO
  const checked = followUpSaveFields(followUpLog, issueSummary, true)
  if (!checked.ok) {
    showFeedback(checked.message)
    return
  }
  appFlow.setCustomerOperateDraft({ ...attributes, ...checked.body })
  uni.navigateBack({ delta: 1 })
}

onLoad(() => {
  followUpAiEnabled.value = canUseFollowUpAi()
  const cached = appFlow.customerOperateDraft
  if (cached && typeof cached === 'object') {
    Object.assign(customerOperateBO, cached)
  }
  loadCustomerTags()
})
</script>

<template>
  <page-meta :page-style="signinShow ? 'overflow: hidden;' : ''" />
  <view class="main">
    <view class="tag-title"><text class="required">*</text> 意向度</view>
    <view class="tag-wrap">
      <view
        v-for="item in intentOptions"
        :key="item.name"
        :class="customerOperateBO.intentLeve === item.name ? 'tag-active' : 'tag-list'"
        @tap="handleSelectIntent(item.name)"
      >
        <view class="tag-name">{{ item.name }}</view>
      </view>
    </view>

    <view class="tag-title"><text class="required">*</text> 客户标签</view>
    <view class="tag-wrap">
      <view
        v-for="(item, index) in tagList1"
        :key="item.id || index"
        :class="tagIndex === index ? 'tag-active' : 'tag-list'"
        @tap="handleSelectTag(index, item)"
      >
        <view class="tag-name">{{ item.tagName }}</view>
      </view>
    </view>

    <view class="tip-copy">
      <text class="tip-bold">价格不透明：</text>
      <text>部分月子中心在价格方面可能存在透明度不足的问题，如隐性消费、套餐内容不明确等。这些问题会让客户感到不安和不满，进而影响他们的意向度。</text>
    </view>

    <view class="scheme" @tap="toggleSchemePopup">解决方案</view>

    <view class="tag-title">写跟进</view>
    <view class="follow">
      <textarea
        v-model="customerOperateBO.followUpLog"
        maxlength="1000"
        placeholder="请填写跟进..."
        class="follow-textarea"
      />
      <FollowUpSummary
        :content="customerOperateBO.followUpLog"
        :value="customerOperateBO.issueSummary"
        :ai-enabled="followUpAiEnabled"
        @change="handleSummaryChange"
      />
    </view>

    <view class="btn">
      <view class="btn-config" @tap="handleConfirm">确定</view>
    </view>

    <view v-if="signinShow" class="pop-ups" @tap="toggleSchemePopup">
      <view class="pop-card" @tap.stop>
        <view class="pop-close-row" @tap="toggleSchemePopup">
          <image
            src="http://cdn.xiaodingdang1.com/2024/08/15/561242a7510f40bd8e0a5dc03ec0e791.png"
            class="pop-close-icon"
          />
        </view>
        <view class="pop-title">请选择您喜欢的解决方案</view>
        <view class="pop-option" @tap="handleOpenScheme(1)">
          <image
            src="http://cdn.xiaodingdang1.com/2024/08/15/0f17a1dda9b64e69979faca4156f7364.png"
            class="option-icon"
          />
          <view class="option-text">系统方案</view>
        </view>
        <view class="pop-option" @tap="handleOpenScheme(2)">
          <image
            src="http://cdn.xiaodingdang1.com/2024/08/15/5e7a65a379b5459f961052d648484299.png"
            class="option-icon"
          />
          <view class="option-text">专家咨询</view>
        </view>
        <view class="pop-option" @tap="handleOpenScheme(3)">
          <image
            src="http://cdn.xiaodingdang1.com/2024/08/15/4785e1371eea4057a7756376432e37b1.png"
            class="option-icon"
          />
          <view class="option-text">专业话术</view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #ffffff;
  padding: 12rpx 24rpx 180rpx;
  box-sizing: border-box;
}

.required {
  color: #ff0000;
}

.tag-title {
  font-size: 34rpx;
  color: #333333;
  font-weight: bold;
  margin-top: 28rpx;
}

.tag-wrap {
  display: flex;
  flex-wrap: wrap;
  margin-top: 20rpx;
}

.tag-list,
.tag-active {
  padding: 12rpx 36rpx;
  margin-bottom: 18rpx;
  margin-right: 18rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
}

.tag-list {
  color: #333333;
  background: #f3f4f8;
}

.tag-active {
  color: #ffffff;
  background: #3f6fff;
}

.tag-name {
  font-size: 28rpx;
}

.tip-copy {
  color: #333333;
  font-size: 28rpx;
  line-height: 1.6;
}

.tip-bold {
  font-weight: bold;
}

.scheme {
  background: #d9dff5;
  border-radius: 8rpx;
  color: #3f6fff;
  font-size: 28rpx;
  border: 1rpx solid #3f6fff;
  margin-top: 20rpx;
  width: 160rpx;
  height: 64rpx;
  text-align: center;
  line-height: 64rpx;
}

.follow {
  padding: 24rpx;
  border: 1rpx solid #3f6fff;
  border-radius: 20rpx;
  margin-top: 18rpx;
}

.follow-textarea {
  width: 100%;
  height: 180rpx;
  font-size: 28rpx;
}

.btn {
  width: 100%;
  position: fixed;
  bottom: 0;
  left: 0;
  padding: 20rpx 24rpx 52rpx;
  background: #ffffff;
  box-sizing: border-box;
  z-index: 90;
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

.pop-ups {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.35);
  z-index: 99;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pop-card {
  width: 80%;
  border-radius: 48rpx;
  background: #ffffff;
  padding: 36rpx 32rpx 48rpx;
  box-sizing: border-box;
}

.pop-close-row {
  text-align: right;
}

.pop-close-icon {
  width: 40rpx;
  height: 40rpx;
}

.pop-title {
  text-align: center;
  color: #333333;
  font-size: 34rpx;
  font-weight: bold;
  margin: 16rpx 0 40rpx;
}

.pop-option {
  width: 440rpx;
  height: 78rpx;
  background: #e3eaff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 22rpx auto;
  border-radius: 100rpx;
}

.option-icon {
  width: 32rpx;
  height: 30rpx;
}

.option-text {
  color: #333333;
  font-size: 28rpx;
  margin-left: 10rpx;
}
</style>
