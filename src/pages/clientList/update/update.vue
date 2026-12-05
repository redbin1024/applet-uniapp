<script setup>
import { computed, reactive, ref, shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  createCustomerLead,
  getCustomerDetail,
  getCustomerTagsList,
} from '../../../api/clientList.js'
import { getChannelPage } from '../../../api/roomSetup.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import { canUseFollowUpAi, followUpSaveFields } from '../../../utils/followUp.js'
import FollowUpSummary from '../../../ui/FollowUpSummary.vue'

useShare(useSessionStore())

const RIGHT_ICON = 'http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png'
const ARROW_DOWN_ICON = 'http://cdn.xiaodingdang1.com/2024/12/16/38b939d5e6074797874e32ff11baadb7.png'
const ARROW_UP_ICON = 'http://cdn.xiaodingdang1.com/2024/12/18/c307aee0e7c04c8a9f1263d3a71f8afd.png'

const isArrivedList = [
  { name: '是', check: 'true', checked: 1 },
  { name: '否', check: 'false', checked: 0 },
]
const intentionalityList = [{ name: '高意向' }, { name: '中意向' }, { name: '低意向' }]
const visitCountList = [
  { name: '一次到店' },
  { name: '二次到店' },
  { name: '三次到店' },
  { name: '四次到店' },
  { name: '五次到店' },
]

const followUpAiEnabled = ref(false)
const sourceList = shallowRef([])
const tagsList = shallowRef([])

const sourceIndex = ref(0)
const validIndex = ref(0)
const validLabel = ref('')
const intentIndex = ref(0)
const intentLabel = ref('')
const arrivedIndex = ref(0)
const arrivedLabel = ref('')
const arrivedFlag = ref(0)
const visitCountIndex = ref(0)
const tagCollapsed = ref(true)

const form = reactive({
  customerId: '',
  name: '',
  tel: '',
  source: '',
  isValid: '',
  isToStore: '',
  arrivedAtStoreNumber: '',
  age: '',
  address: '',
  momBirthday: '',
  dueDate: '',
  customerOperateBO: {
    followUpLog: '',
    issueSummary: '',
    customerTagId: '',
    intentLeve: '',
  },
})

const visibleTags = computed(() => (tagCollapsed.value ? tagsList.value.slice(0, 6) : tagsList.value))

const submitTask = useTask(async (payload) => {
  await createCustomerLead(payload)
  showFeedback('保存成功')
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1500)
})

/** 加载客户来源渠道选项列表 */
async function loadSourceList() {
  try {
    const res = await getChannelPage({ pageSize: 100, pageNum: 1 })
    sourceList.value = res.rows || []
  } catch (err) {
    showFeedback(err?.message || '获取线索来源失败')
  }
}

/** 加载客户标签选项列表 */
async function loadTagsList() {
  try {
    tagsList.value = await getCustomerTagsList({ pageSize: 100, pageNum: 1 })
  } catch (err) {
    showFeedback(err?.message || '获取客户标签失败')
  }
}

/** 回填指定客户的已有档案信息 */
async function loadCustomerDetail(customerId) {
  try {
    const data = await getCustomerDetail(customerId)
    form.customerId = data.customerId || customerId
    form.name = data.name || ''
    form.tel = data.tel || ''
    form.source = data.source || ''
    form.arrivedAtStoreNumber = data.arrivedAtStoreNumber || ''
    form.age = data.age ?? ''
    form.address = data.address || ''
    form.momBirthday = data.momBirthday || data.birthday || ''
    form.dueDate = data.dueDate || ''
    form.isValid = data.isValid === undefined || data.isValid === null ? '' : data.isValid
    validLabel.value = data.isValid ? '是' : '否'
    intentLabel.value = data.intentLeve || ''
    form.customerOperateBO.intentLeve = data.intentLeve || ''
    form.isToStore = data.isToStore === undefined || data.isToStore === null ? '' : data.isToStore
    arrivedLabel.value = data.isToStore ? '是' : '否'
    arrivedFlag.value = data.isToStore ? 1 : 0
    form.customerOperateBO.customerTagId = data.followUpLogs?.[0]?.customerTagId || data.customerTagId || ''
  } catch (err) {
    showFeedback(err?.message || '获取客户详情失败')
  }
}

onLoad((options = {}) => {
  followUpAiEnabled.value = canUseFollowUpAi()
  loadSourceList()
  loadTagsList()
  if (options.customerId) {
    loadCustomerDetail(options.customerId)
  }
})

/** 同步 AI 跟进问题总结组件输出的内容 */
function onFollowSummaryChange(event) {
  form.customerOperateBO.issueSummary = event.detail.value
}

/** 选择线索来源 */
function onSourceChange(event) {
  const index = Number(event.detail.value)
  const item = sourceList.value[index]
  if (!item) return
  sourceIndex.value = index
  form.source = item.channelName
}

/** 选择预产期 */
function onDueDateChange(event) {
  form.dueDate = event.detail.value
}

/** 选择客户是否有效 */
function onValidChange(event) {
  const index = Number(event.detail.value)
  const item = isArrivedList[index]
  if (!item) return
  validIndex.value = index
  validLabel.value = item.name
  form.isValid = item.check
}

/** 选择客户意向度 */
function onIntentChange(event) {
  const index = Number(event.detail.value)
  const item = intentionalityList[index]
  if (!item) return
  intentIndex.value = index
  intentLabel.value = item.name
  form.customerOperateBO.intentLeve = item.name
}

/** 选择客户到店情况 */
function onArrivedChange(event) {
  const index = Number(event.detail.value)
  const item = isArrivedList[index]
  if (!item) return
  arrivedIndex.value = index
  arrivedLabel.value = item.name
  form.isToStore = item.check
  arrivedFlag.value = item.checked
  if (item.checked === 0) {
    visitCountIndex.value = 0
    form.arrivedAtStoreNumber = ''
  }
}

/** 选择客户到店次数 */
function onVisitCountChange(event) {
  const index = Number(event.detail.value)
  const item = visitCountList[index]
  if (!item) return
  visitCountIndex.value = index
  form.arrivedAtStoreNumber = item.name
}

/** 选择宝妈生日 */
function onBirthdayChange(event) {
  form.momBirthday = event.detail.value
}

/** 选中客户标签 */
function selectTag(id) {
  form.customerOperateBO.customerTagId = id
}

/** 切换客户标签列表展开或收起 */
function toggleTagCollapse() {
  tagCollapsed.value = !tagCollapsed.value
}

/** 校验表单并提交修改客户请求 */
function handleSubmit() {
  if (!String(form.tel || '').trim()) {
    showFeedback('请填写联系方式')
    return
  }
  if (!String(form.source || '').trim()) {
    showFeedback('请选择线索来源')
    return
  }
  if (form.isValid === '') {
    showFeedback('请选择是否有效')
    return
  }
  if (form.isToStore === '') {
    showFeedback('请选择是否到店')
    return
  }

  const { followUpLog, issueSummary, ...operateRest } = form.customerOperateBO
  const checked = followUpSaveFields(followUpLog, issueSummary, true)
  if (!checked.ok) {
    showFeedback(checked.message)
    return
  }

  submitTask.run({
    ...form,
    customerOperateBO: { ...operateRest, ...checked.body },
  })
}
</script>

<template>
  <view class="main">
    <view class="title">客户姓名</view>
    <view class="inp">
      <input v-model="form.name" type="text" placeholder="请输入客户姓名" />
    </view>

    <view class="title"><text>*</text>联系方式</view>
    <view class="inp">
      <input v-model="form.tel" type="number" placeholder="请输入手机号" />
    </view>

    <view class="title"><text>*</text>线索来源</view>
    <view class="inp">
      <picker mode="selector" :value="sourceIndex" :range="sourceList" range-key="channelName" @change="onSourceChange">
        <view class="picker">
          <text>{{ form.source || '选择线索来源' }}</text>
          <image class="right-icon" :src="RIGHT_ICON" />
        </view>
      </picker>
    </view>

    <view class="title">预产期</view>
    <view class="inp">
      <picker mode="date" :value="form.dueDate" @change="onDueDateChange">
        <view class="picker">
          <text>{{ form.dueDate || '请选择预产期' }}</text>
          <image class="right-icon" :src="RIGHT_ICON" />
        </view>
      </picker>
    </view>

    <view class="title"><text>*</text>是否有效</view>
    <view class="inp">
      <picker mode="selector" :value="validIndex" :range="isArrivedList" range-key="name" @change="onValidChange">
        <view class="picker">
          <text>{{ validLabel || '选择是否有效' }}</text>
          <image class="right-icon" :src="RIGHT_ICON" />
        </view>
      </picker>
    </view>

    <view class="title">意向度</view>
    <view class="inp">
      <picker mode="selector" :value="intentIndex" :range="intentionalityList" range-key="name" @change="onIntentChange">
        <view class="picker">
          <text>{{ intentLabel || '选择意向度' }}</text>
          <image class="right-icon" :src="RIGHT_ICON" />
        </view>
      </picker>
    </view>

    <view class="title"><text>*</text>到店情况</view>
    <view class="inp">
      <picker mode="selector" :value="arrivedIndex" :range="isArrivedList" range-key="name" @change="onArrivedChange">
        <view class="picker">
          <text>{{ arrivedLabel || '选择到店情况' }}</text>
          <image class="right-icon" :src="RIGHT_ICON" />
        </view>
      </picker>
    </view>

    <template v-if="arrivedFlag === 1">
      <view class="title">到店次数</view>
      <view class="inp">
        <picker mode="selector" :value="visitCountIndex" :range="visitCountList" range-key="name" @change="onVisitCountChange">
          <view class="picker">
            <text>{{ form.arrivedAtStoreNumber || '选择到店次数' }}</text>
            <image class="right-icon" :src="RIGHT_ICON" />
          </view>
        </picker>
      </view>
    </template>

    <view class="title">写跟进</view>
    <view class="inp">
      <textarea
        v-model="form.customerOperateBO.followUpLog"
        maxlength="1000"
        placeholder="请填写跟进..."
      />
      <FollowUpSummary
        :content="form.customerOperateBO.followUpLog"
        :value="form.customerOperateBO.issueSummary"
        :ai-enabled="followUpAiEnabled"
        @change="onFollowSummaryChange"
      />
    </view>

    <view class="title">客户标签</view>
    <view class="tag">
      <view
        v-for="(item, idx) in visibleTags"
        :key="item.id || idx"
        :class="form.customerOperateBO.customerTagId === item.id ? 'tag1' : 'tag2'"
        @tap="selectTag(item.id)"
      >
        {{ item.tagName }}
      </view>
    </view>
    <view v-if="tagsList.length > 6" class="unfold" @tap="toggleTagCollapse">
      <view>{{ tagCollapsed ? '展开' : '收起' }}</view>
      <image :src="tagCollapsed ? ARROW_DOWN_ICON : ARROW_UP_ICON" class="unfold-arrow" />
    </view>

    <view class="title">年龄</view>
    <view class="inp">
      <input v-model="form.age" type="number" placeholder="请输入年龄" />
    </view>

    <view class="title">宝妈生日</view>
    <view class="inp">
      <picker mode="date" :value="form.momBirthday" @change="onBirthdayChange">
        <view class="picker">
          <text>{{ form.momBirthday || '请选择宝妈生日' }}</text>
          <image class="right-icon" :src="RIGHT_ICON" />
        </view>
      </picker>
    </view>

    <view class="title">地址</view>
    <view class="inp">
      <input v-model="form.address" type="text" placeholder="请输入地址" />
    </view>
  </view>

  <view class="black" />
  <view class="btns">
    <view class="btn" @tap="handleSubmit">
      {{ submitTask.pending.value ? '保存中...' : '确定' }}
    </view>
  </view>
</template>

<style lang="scss">
.main {
  background: #f8f9f9;
  padding: 20rpx 32rpx;
  box-sizing: border-box;
}

.title {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.title text {
  color: #ff0000;
}

.inp {
  width: 100%;
  box-sizing: border-box;
  background: #ffffff;
  padding: 26rpx 24rpx;
  margin: 20rpx 0;
  border-radius: 12rpx;
}

.inp input {
  width: 100%;
}

.inp textarea {
  width: 100%;
  height: 180rpx;
  border-radius: 12rpx;
}

.right-icon {
  width: 10.78rpx;
  height: 21.69rpx;
}

.picker {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #8f959e;
}

.btns {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 24rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-sizing: border-box;
  z-index: 999;
}

.btn {
  width: 100%;
  height: 80rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 28rpx;
  text-align: center;
  line-height: 80rpx;
  border-radius: 100rpx;
}

.black {
  height: 160rpx;
}

.tag {
  display: flex;
  flex-wrap: wrap;
  margin-top: 20rpx;
}

.tag1 {
  padding: 10rpx 20rpx;
  background: #3f6fff;
  font-size: 28rpx;
  color: #ffffff;
  border-radius: 8rpx;
  margin-right: 20rpx;
  margin-bottom: 20rpx;
}

.tag2 {
  padding: 10rpx 20rpx;
  background: #ebebeb;
  font-size: 28rpx;
  color: #777777;
  border-radius: 8rpx;
  margin-right: 20rpx;
  margin-bottom: 20rpx;
}

.unfold {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3f6fff;
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

.unfold-arrow {
  width: 20rpx;
  height: 13rpx;
  margin-left: 10rpx;
}
</style>
