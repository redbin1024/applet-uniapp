<script setup>
import { computed, reactive, ref, shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { createCustomerLead, getCustomerTagsList, getSalesOptions } from '../../../api/clientList.js'
import { getChannelPage } from '../../../api/roomSetup.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import { canUseFollowUpAi, followUpSaveFields } from '../../../utils/followUp.js'
import FollowUpSummary from '../../../ui/FollowUpSummary.vue'

const session = useSessionStore()
useShare(session)

const RIGHT_ICON = 'http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png'
const ARROW_DOWN_ICON = 'http://cdn.xiaodingdang1.com/2024/12/18/1049bba0c24049d395b5adb9141e796d.png'
const ARROW_UP_ICON = 'http://cdn.xiaodingdang1.com/2024/12/18/f45a41ed9ebc46f6b5c4a662a1109a55.png'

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
const isPaidLeadList = ['是', '否']

const followUpAiEnabled = ref(false)
const sourceList = shallowRef([])
const tagsList = shallowRef([])
const salesList = shallowRef([])

const sourceIndex = ref(0)
const validIndex = ref(0)
const validLabel = ref('是')
const intentIndex = ref(2)
const intentLabel = ref('低意向')
const paidIndex = ref(1)
const salesIndex = ref(0)
const arrivedIndex = ref(0)
const arrivedLabel = ref('')
const arrivedFlag = ref(0)
const visitCountIndex = ref(0)
const tagCollapsed = ref(true)
const selectedTagIndex = ref(-1)

const form = reactive({
  notes: '',
  idCard: '',
  name: '',
  tel: '',
  wechat: '',
  source: '',
  isValid: 'true',
  isToStore: '',
  arrivedAtStoreNumber: '',
  age: '',
  address: '',
  momBirthday: '',
  dueDate: '',
  entryTime: '',
  isPaidLead: false,
  followerId: '',
  customerOperateBO: {
    followUpLog: '',
    issueSummary: '',
    customerTagId: '',
    intentLeve: '低意向',
  },
})

const visibleTags = computed(() => (tagCollapsed.value ? tagsList.value.slice(0, 6) : tagsList.value))

const submitTask = useTask(async (payload) => {
  await createCustomerLead(payload)
  showFeedback('新增成功')
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1500)
})

/** 获取今天日期的 YYYY-MM-DD 格式字符串 */
function formatTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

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

/** 加载跟进销售列表并根据当前账号角色设置默认跟进人 */
async function loadSalesList() {
  try {
    const list = await getSalesOptions()
    const options = [{ name: '暂无', userId: '' }, ...list]
    let defaultIndex = 0
    const roleCode = session.role
    if (roleCode === 'SALES' || roleCode === 'SALES_MANAGER') {
      const currentUserId = session.userId
      const myIndex = options.findIndex(item => item.userId === currentUserId)
      if (myIndex !== -1) defaultIndex = myIndex
    }
    salesList.value = options
    salesIndex.value = defaultIndex
    form.followerId = options[defaultIndex]?.userId || ''
  } catch (err) {
    showFeedback(err?.message || '获取销售列表失败')
  }
}

onLoad(() => {
  followUpAiEnabled.value = canUseFollowUpAi()
  form.entryTime = formatTodayDate()
  loadSourceList()
  loadTagsList()
  loadSalesList()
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

/** 选择是否为付费客资 */
function onPaidLeadChange(event) {
  const index = Number(event.detail.value)
  paidIndex.value = index
  form.isPaidLead = index === 0
}

/** 选择客户跟进销售人员 */
function onSalesChange(event) {
  const index = Number(event.detail.value)
  const item = salesList.value[index]
  salesIndex.value = index
  form.followerId = item?.userId || ''
}

/** 选择客户到店情况并在未到店时清空到店次数 */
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

/** 选择客资录入日期 */
function onEntryTimeChange(event) {
  form.entryTime = event.detail.value
}

/** 选中客户标签 */
function selectTag(index, id) {
  selectedTagIndex.value = index
  form.customerOperateBO.customerTagId = id
}

/** 切换客户标签列表展开或收起 */
function toggleTagCollapse() {
  tagCollapsed.value = !tagCollapsed.value
}

/** 校验表单并提交新增客户线索 */
function handleSubmit() {
  if (!form.name.trim()) {
    showFeedback('请填写客户姓名')
    return
  }
  if (!form.tel.trim()) {
    showFeedback('请填写联系方式')
    return
  }
  if (!form.source.trim()) {
    showFeedback('请选择线索来源')
    return
  }

  const { followUpLog, issueSummary, ...operateRest } = form.customerOperateBO
  const checked = followUpSaveFields(followUpLog, issueSummary, true)
  if (!checked.ok) {
    showFeedback(checked.message)
    return
  }

  const now = new Date()
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  const entryTimeFull = form.entryTime ? `${form.entryTime} ${timeStr}` : undefined

  submitTask.run({
    ...form,
    customerOperateBO: { ...operateRest, ...checked.body },
    entryTime: entryTimeFull,
  })
}
</script>

<template>
  <view class="main">
    <!-- 基本信息 -->
    <view class="section-card">
      <view class="section-title">基本信息</view>

      <view class="form-row">
        <view class="form-label">
          <text class="required-star">*</text>姓名
        </view>
        <view class="form-input">
          <input v-model="form.name" type="text" placeholder="请输入客户姓名" />
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">
          <text class="required-star">*</text>联系方式
        </view>
        <view class="form-input">
          <input v-model="form.tel" type="number" placeholder="请输入手机号" />
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">微信号</view>
        <view class="form-input">
          <input v-model="form.wechat" type="text" placeholder="请输入微信号" />
        </view>
      </view>
    </view>

    <!-- 客户状态 -->
    <view class="section-card">
      <view class="section-title">客户状态</view>

      <view class="form-row">
        <view class="form-label">
          <text class="required-star">*</text>线索来源
        </view>
        <view class="form-input">
          <picker mode="selector" :value="sourceIndex" :range="sourceList" range-key="channelName" @change="onSourceChange">
            <view class="picker">
              <text :class="form.source ? '' : 'picker-placeholder'">{{ form.source || '请选择' }}</text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">预产期</view>
        <view class="form-input">
          <picker mode="date" :value="form.dueDate" @change="onDueDateChange">
            <view class="picker">
              <text :class="form.dueDate ? '' : 'picker-placeholder'">{{ form.dueDate || '请选择' }}</text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">是否有效</view>
        <view class="form-input">
          <picker mode="selector" :value="validIndex" :range="isArrivedList" range-key="name" @change="onValidChange">
            <view class="picker">
              <text :class="validLabel ? '' : 'picker-placeholder'">{{ validLabel || '请选择' }}</text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">意向度</view>
        <view class="form-input">
          <picker mode="selector" :value="intentIndex" :range="intentionalityList" range-key="name" @change="onIntentChange">
            <view class="picker">
              <text :class="intentLabel ? '' : 'picker-placeholder'">{{ intentLabel || '请选择' }}</text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">是否付费客资</view>
        <view class="form-input">
          <picker mode="selector" :value="paidIndex" :range="isPaidLeadList" @change="onPaidLeadChange">
            <view class="picker">
              <text :class="isPaidLeadList[paidIndex] ? '' : 'picker-placeholder'">
                {{ isPaidLeadList[paidIndex] || '请选择' }}
              </text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">跟进人</view>
        <view class="form-input">
          <picker mode="selector" :value="salesIndex" :range="salesList" range-key="name" @change="onSalesChange">
            <view class="picker">
              <text :class="salesList[salesIndex]?.name ? '' : 'picker-placeholder'">
                {{ salesList[salesIndex]?.name || '请选择跟进人' }}
              </text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 到店信息 -->
    <view class="section-card">
      <view class="section-title">到店信息</view>

      <view class="form-row">
        <view class="form-label">到店情况</view>
        <view class="form-input">
          <picker mode="selector" :value="arrivedIndex" :range="isArrivedList" range-key="name" @change="onArrivedChange">
            <view class="picker">
              <text :class="arrivedLabel ? '' : 'picker-placeholder'">{{ arrivedLabel || '请选择' }}</text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>

      <view v-if="arrivedFlag === 1" class="form-row">
        <view class="form-label">到店次数</view>
        <view class="form-input">
          <picker mode="selector" :value="visitCountIndex" :range="visitCountList" range-key="name" @change="onVisitCountChange">
            <view class="picker">
              <text :class="form.arrivedAtStoreNumber ? '' : 'picker-placeholder'">
                {{ form.arrivedAtStoreNumber || '请选择' }}
              </text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 个人信息 -->
    <view class="section-card">
      <view class="section-title">个人信息</view>

      <view class="form-row">
        <view class="form-label">年龄</view>
        <view class="form-input">
          <input v-model="form.age" type="number" placeholder="请输入年龄" />
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">宝妈身份证</view>
        <view class="form-input">
          <input v-model="form.idCard" type="idcard" placeholder="请输入身份证号" />
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">宝妈生日</view>
        <view class="form-input">
          <picker mode="date" :value="form.momBirthday" @change="onBirthdayChange">
            <view class="picker">
              <text :class="form.momBirthday ? '' : 'picker-placeholder'">{{ form.momBirthday || '请选择' }}</text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">地址</view>
        <view class="form-input">
          <input v-model="form.address" type="text" placeholder="请输入地址" />
        </view>
      </view>

      <view class="form-row">
        <view class="form-label">
          录入时间<text class="editable-tip">(可修改)</text>
        </view>
        <view class="form-input">
          <picker mode="date" :value="form.entryTime" @change="onEntryTimeChange">
            <view class="picker">
              <text :class="form.entryTime ? '' : 'picker-placeholder'">{{ form.entryTime || '请选择' }}</text>
              <image class="right-icon" :src="RIGHT_ICON" />
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 跟进与备注 -->
    <view class="section-card">
      <view class="section-title">跟进与备注</view>

      <view class="textarea-wrap">
        <view class="form-label textarea-label">写跟进</view>
        <textarea
          v-model="form.customerOperateBO.followUpLog"
          maxlength="1000"
          class="form-textarea"
          placeholder="请填写跟进内容..."
        />
        <FollowUpSummary
          :content="form.customerOperateBO.followUpLog"
          :value="form.customerOperateBO.issueSummary"
          :ai-enabled="followUpAiEnabled"
          @change="onFollowSummaryChange"
        />
      </view>

      <view class="tag-row">
        <view class="tag-section-label">客户标签</view>
        <view class="tag">
          <view
            v-for="(item, idx) in visibleTags"
            :key="item.id || idx"
            :class="selectedTagIndex === idx ? 'tag1' : 'tag2'"
            @tap="selectTag(idx, item.id)"
          >
            {{ item.tagName }}
          </view>
        </view>
        <view v-if="tagsList.length > 6" class="unfold" @tap="toggleTagCollapse">
          <text>{{ tagCollapsed ? '展开' : '收起' }}</text>
          <image :src="tagCollapsed ? ARROW_DOWN_ICON : ARROW_UP_ICON" class="unfold-icon" />
        </view>
      </view>

      <view class="textarea-wrap textarea-wrap-compact">
        <view class="form-label textarea-label">备注</view>
        <textarea v-model="form.notes" class="form-textarea" placeholder="请填写备注..." />
      </view>
    </view>

    <view class="black" />

    <!-- 底部提交按钮 -->
    <view class="btns">
      <view class="btn" @tap="handleSubmit">
        {{ submitTask.pending.value ? '提交中...' : '确 定' }}
      </view>
    </view>
  </view>
</template>

<style lang="scss">
page {
  background: #eff6ff;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', Roboto, sans-serif;
}

.main {
  padding: 24rpx 32rpx 200rpx;
  min-height: 100vh;
  background: #eff6ff;
  box-sizing: border-box;
}

.section-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 28rpx;
  padding: 0 32rpx;
  margin-bottom: 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 4rpx 16rpx rgba(0, 87, 189, 0.06);
}

.section-title {
  font-size: 22rpx;
  font-weight: 600;
  color: #3b82f6;
  letter-spacing: 2rpx;
  padding: 28rpx 0 4rpx;
}

.form-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #f3f4f6;
}

.form-row:last-child {
  border-bottom: none;
}

.form-label {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  font-weight: 500;
  color: #374151;
  flex-shrink: 0;
  white-space: nowrap;
}

.editable-tip {
  color: #ef4444;
  margin-left: 10rpx;
  font-size: 24rpx;
}

.required-star {
  color: #ef4444;
  margin-right: 4rpx;
  font-size: 28rpx;
}

.form-input {
  flex: 1;
  text-align: right;
  margin-left: 24rpx;
}

.form-input input {
  width: 100%;
  text-align: right;
  font-size: 28rpx;
  color: #111827;
}

.picker {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10rpx;
  font-size: 28rpx;
  color: #111827;
}

.picker-placeholder {
  color: #d1d5db;
}

.right-icon {
  width: 10rpx;
  height: 20rpx;
  opacity: 0.45;
  flex-shrink: 0;
}

.tag-row {
  padding: 20rpx 0;
}

.tag-section-label {
  font-size: 28rpx;
  font-weight: 500;
  color: #374151;
  margin-bottom: 20rpx;
}

.tag {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.tag1 {
  padding: 10rpx 24rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  font-size: 26rpx;
  color: #ffffff;
  border-radius: 100rpx;
  font-weight: 500;
}

.tag2 {
  padding: 10rpx 24rpx;
  background: #e9f2fb;
  font-size: 26rpx;
  color: #6b7280;
  border-radius: 100rpx;
}

.unfold {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  color: #3b82f6;
  font-size: 26rpx;
  font-weight: 500;
  margin-top: 16rpx;
  padding-bottom: 8rpx;
}

.unfold-icon {
  width: 28rpx;
  height: 30rpx;
}

.textarea-wrap {
  padding: 16rpx 0 24rpx;
}

.textarea-wrap-compact {
  padding-top: 0;
}

.textarea-label {
  margin-bottom: 16rpx;
}

.form-textarea {
  width: 100%;
  box-sizing: border-box;
  min-height: 160rpx;
  background: #e9f2fb;
  border-radius: 16rpx;
  padding: 24rpx;
  font-size: 28rpx;
  color: #374151;
  line-height: 1.6;
}

.black {
  height: 20rpx;
}

.btns {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-top: 1rpx solid rgba(243, 244, 246, 0.8);
  box-shadow: 0 -4rpx 24rpx rgba(0, 87, 189, 0.06);
  z-index: 99;
}

.btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  text-align: center;
  line-height: 88rpx;
  border-radius: 100rpx;
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.35);
}
</style>
