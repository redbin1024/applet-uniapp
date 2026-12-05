<template>
  <view class="main">
    <!-- 基本信息 -->
    <view class="section-card">
      <view class="section-title">基本信息</view>
      <view class="form-row">
        <view class="form-label"><text class="required-star">*</text>客户姓名</view>
        <view class="form-input">
          <input
            v-model="form.name"
            class="weui-input"
            placeholder="请输入客户姓名"
            placeholder-class="picker-placeholder"
          />
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">联系方式</view>
        <view class="form-input">
          <input
            v-model="form.tel"
            class="weui-input"
            placeholder="请输入手机号"
            placeholder-class="picker-placeholder"
          />
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">客户微信</view>
        <view class="form-input">
          <input
            v-model="form.wechat"
            class="weui-input"
            placeholder="请输入微信号"
            placeholder-class="picker-placeholder"
          />
        </view>
      </view>
    </view>

    <!-- 客户状态 -->
    <view class="section-card">
      <view class="section-title">客户状态</view>
      <view class="form-row">
        <view class="form-label"><text class="required-star">*</text>线索来源</view>
        <view class="form-input">
          <picker
            :value="sourceIndex !== '' ? Number(sourceIndex) : 0"
            :range="sourceList"
            range-key="channelName"
            @change="handleSourceChange"
          >
            <view class="picker">
              <text :class="selectedSourceName ? '' : 'picker-placeholder'">
                {{ selectedSourceName || '请选择' }}
              </text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">预产期</view>
        <view class="form-input">
          <picker mode="date" :value="form.dueDate" @change="(e) => (form.dueDate = e.detail.value)">
            <view class="picker">
              <text :class="form.dueDate ? '' : 'picker-placeholder'">{{ form.dueDate || '请选择' }}</text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form-row">
        <view class="form-label"><text class="required-star">*</text>是否为有效客户</view>
        <view class="form-input">
          <picker
            :value="customIndex !== '' ? Number(customIndex) : 0"
            :range="customOptions"
            @change="handleCustomValidChange"
          >
            <view class="picker">
              <text :class="customIndex !== '' ? '' : 'picker-placeholder'">
                {{ customIndex !== '' ? customOptions[Number(customIndex)] : '请选择' }}
              </text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form-row">
        <view class="form-label"><text class="required-star">*</text>意向度</view>
        <view class="form-input">
          <picker
            :disabled="intentionDisabled"
            :value="intentionIndex !== '' ? Number(intentionIndex) : 0"
            :range="intentionList"
            @change="(e) => (intentionIndex = String(e.detail.value))"
          >
            <view class="picker">
              <text :class="intentionIndex !== '' ? '' : 'picker-placeholder'">
                {{ intentionIndex !== '' ? intentionList[Number(intentionIndex)] : '请选择' }}
              </text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">是否付费客资</view>
        <view class="form-input">
          <picker :value="isPaidIndex" :range="isPaidLeadList" @change="(e) => (isPaidIndex = Number(e.detail.value))">
            <view class="picker">
              <text>{{ isPaidLeadList[isPaidIndex] }}</text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">跟进人</view>
        <view class="form-input">
          <picker
            :value="salesIndex !== '' ? Number(salesIndex) : 0"
            :range="salesList"
            range-key="name"
            @change="(e) => (salesIndex = Number(e.detail.value))"
          >
            <view class="picker">
              <text :class="selectedSalesName ? '' : 'picker-placeholder'">
                {{ selectedSalesName || '请选择跟进人' }}
              </text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 到店信息 -->
    <view class="section-card">
      <view class="section-title">到店信息</view>
      <view class="form-row">
        <view class="form-label"><text class="required-star">*</text>到店情况</view>
        <view class="form-input">
          <picker
            mode="selector"
            :value="isArrivedIndex !== '' ? Number(isArrivedIndex) : 0"
            range-key="name"
            :range="isArrivedList"
            @change="handleArrivedChange"
          >
            <view class="picker">
              <text :class="isToStore === 1 || isToStore === 0 ? '' : 'picker-placeholder'">
                {{ isToStore === 1 ? '是' : isToStore === 0 ? '否' : '请选择' }}
              </text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view v-if="isToStore === 1" class="form-row">
        <view class="form-label"><text class="required-star">*</text>到店次数</view>
        <view class="form-input">
          <picker
            mode="selector"
            :value="numberIndex !== '' ? Number(numberIndex) : 0"
            range-key="name"
            :range="numberList"
            @change="handleArrivedNumberChange"
          >
            <view class="picker">
              <text :class="arrivedAtStoreNumber ? '' : 'picker-placeholder'">
                {{ arrivedAtStoreNumber || '请选择' }}
              </text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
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
          <input v-model="form.age" class="weui-input" placeholder="请输入年龄" placeholder-class="picker-placeholder" />
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">宝妈身份证</view>
        <view class="form-input">
          <input v-model="form.idCard" class="weui-input" placeholder="请输入身份证号" placeholder-class="picker-placeholder" />
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">宝妈生日</view>
        <view class="form-input">
          <picker mode="date" :value="form.birthday" @change="(e) => (form.birthday = e.detail.value)">
            <view class="picker">
              <text :class="form.birthday ? '' : 'picker-placeholder'">{{ form.birthday || '请选择' }}</text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">地址</view>
        <view class="form-input">
          <input v-model="form.address" class="weui-input" placeholder="请输入地址" placeholder-class="picker-placeholder" />
        </view>
      </view>
      <view class="form-row">
        <view class="form-label">
          录入时间<text style="color: red; margin-left: 10rpx;">(可修改)</text>
        </view>
        <view class="form-input">
          <picker mode="date" :value="entryTime" @change="(e) => (entryTime = e.detail.value)">
            <view class="picker">
              <text :class="entryTime ? '' : 'picker-placeholder'">{{ entryTime || '请选择' }}</text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 跟进与备注 -->
    <view class="section-card">
      <view class="section-title">跟进与备注</view>
      <view class="textarea-wrap">
        <view class="form-label" style="margin-bottom: 16rpx;">写跟进</view>
        <textarea
          v-model="form.followUpLog"
          maxlength="1000"
          class="form-textarea"
          placeholder="请填写跟进..."
          placeholder-class="picker-placeholder"
        />
        <FollowUpSummary
          id="follow-up-summary-editor"
          :content="form.followUpLog"
          :value="followIssueSummary"
          :ai-enabled="followUpAiEnabled"
          @change="handleFollowSummaryChange"
        />
      </view>

      <!-- 客户标签 -->
      <view class="tag-row">
        <view class="tag-section-label">客户标签</view>
        <view v-if="labelList.length > 0" class="tag-content-wrapper">
          <view class="label_content">
            <view
              v-for="item in labelList"
              :key="item.id"
              class="label_tips"
              :class="{ active_label: activeLabel == item.id }"
              @tap="activeLabel = item.id"
            >
              {{ item.tagName }}
            </view>
          </view>
          <view class="addTag">
            <view v-if="addTagVisible" class="addTag_2">
              <input v-model="newTagName" type="text" placeholder="请填写标签" style="text-align: left;" />
            </view>
            <view v-if="!addTagVisible" class="addTag_1" @tap="addTagVisible = true">+ 新增标签</view>
            <view v-else class="addTag_1" @tap="handleConfirmAddTag">确 定</view>
          </view>
          <view v-if="recoverList.length > 5" class="expand" @tap="toggleExpandTags">
            <text>{{ isExpant ? '展开' : '收回' }}</text>
            <image
              src="http://cdn.xiaodingdang1.com/2024/09/04/7f6802ec5f9f440a913049c0fe180941.png"
              style="width: 18rpx; height: 14rpx; margin-left: 8rpx;"
            />
          </view>
        </view>
      </view>

      <view class="textarea-wrap" style="padding-top: 0;">
        <view class="form-label" style="margin-bottom: 16rpx;">备注</view>
        <textarea
          v-model="form.notes"
          class="form-textarea"
          maxlength="550"
          placeholder="请填写备注..."
          placeholder-class="picker-placeholder"
        />
      </view>
    </view>

    <view class="black"></view>

    <!-- 底部提交按钮 -->
    <view class="btn-area">
      <button class="btn_class" :disabled="submitting" @tap="handleSubmit">
        {{ submitting ? '提交中...' : '确 定' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed, getCurrentInstance } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { canUseFollowUpAi, followUpSaveFields } from '../../../../composables/useFollowUpAiAdvice.js'
import FollowUpSummary from '../../../../ui/FollowUpSummary.vue'
import { useSessionStore } from '../../../../stores/session.js'
import {
  createCustomerSale,
  fetchTagsList,
  fetchChannelPage,
  saveCustomerTag,
  fetchSalesOptions,
} from '../../api.js'

const instance = getCurrentInstance()

const customOptions = ['是', '否', '待定']
const intentionList = ['高意向', '中意向', '低意向']
const isPaidLeadList = ['是', '否']
const isArrivedList = [
  { name: '是', index: 1 },
  { name: '否', index: 0 },
]
const numberList = [
  { name: '第一次到店' },
  { name: '第二次到店' },
  { name: '第三次到店' },
  { name: '第四次到店' },
  { name: '第五次到店' },
]

const form = reactive({
  name: '',
  tel: '',
  wechat: '',
  dueDate: '',
  age: '',
  idCard: '',
  birthday: '',
  address: '',
  followUpLog: '',
  notes: '',
})

const followIssueSummary = ref('')
const followUpAiEnabled = ref(canUseFollowUpAi())

const sourceList = ref([])
const sourceIndex = ref('')
const customIndex = ref('')
const intentionIndex = ref('')
const intentionDisabled = ref(true)
const isPaidIndex = ref(1)
const salesList = ref([])
const salesIndex = ref(0)
const isToStore = ref(-1)
const isArrivedIndex = ref('')
const numberIndex = ref('')
const arrivedAtStoreNumber = ref('')
const entryTime = ref('')

const labelList = ref([])
const followList = ref([])
const recoverList = ref([])
const isExpant = ref(true)
const activeLabel = ref(0)
const addTagVisible = ref(false)
const newTagName = ref('')
const submitting = ref(false)

const selectedSourceName = computed(() => {
  if (sourceIndex.value === '') return ''
  const item = sourceList.value[Number(sourceIndex.value)]
  return item ? item.channelName : ''
})

const selectedSalesName = computed(() => {
  const item = salesList.value[Number(salesIndex.value)]
  return item ? item.name : ''
})

/**
 * 响应核心问题总结组件的变更事件。
 *
 * @param {{ detail: { value: string } }} e 自定义组件事件
 * @returns {void}
 */
function handleFollowSummaryChange(e) {
  followIssueSummary.value = e?.detail?.value ?? ''
}

/**
 * 选择线索来源渠道。
 *
 * @param {{ detail: { value: string } }} e picker 变更事件
 * @returns {void}
 */
function handleSourceChange(e) {
  sourceIndex.value = String(e.detail.value)
}

/**
 * 选择是否为有效客户（选“否”时禁用并清空意向度）。
 *
 * @param {{ detail: { value: string } }} e picker 变更事件
 * @returns {void}
 */
function handleCustomValidChange(e) {
  const val = String(e.detail.value)
  customIndex.value = val
  intentionDisabled.value = val === '1'
}

/**
 * 选择到店情况。
 *
 * @param {{ detail: { value: string } }} e picker 变更事件
 * @returns {void}
 */
function handleArrivedChange(e) {
  const idx = Number(e.detail.value)
  isArrivedIndex.value = String(idx)
  isToStore.value = isArrivedList[idx]?.index ?? -1
}

/**
 * 选择到店次数。
 *
 * @param {{ detail: { value: string } }} e picker 变更事件
 * @returns {void}
 */
function handleArrivedNumberChange(e) {
  const idx = Number(e.detail.value)
  numberIndex.value = String(idx)
  arrivedAtStoreNumber.value = numberList[idx]?.name || ''
}

/**
 * 切换标签列表的展开/收起状态。
 *
 * @returns {void}
 */
function toggleExpandTags() {
  const expand = isExpant.value
  isExpant.value = !expand
  labelList.value = expand ? recoverList.value : followList.value
}

/**
 * 加载客户标签列表。
 *
 * @returns {Promise<void>}
 */
async function loadTags() {
  try {
    const data = await fetchTagsList()
    recoverList.value = data
    followList.value = data.slice(0, 5)
    labelList.value = isExpant.value ? followList.value : recoverList.value
  } catch (err) {
    // 忽略次要加载错误
  }
}

/**
 * 加载渠道来源列表。
 *
 * @returns {Promise<void>}
 */
async function loadChannelList() {
  try {
    sourceList.value = await fetchChannelPage({ pageSize: 100, pageNum: 1 })
  } catch (err) {
    uni.showToast({ title: err?.message || '获取线索来源失败', icon: 'none' })
  }
}

/**
 * 加载跟进销售员列表并为销售角色默认选中本人。
 *
 * @returns {Promise<void>}
 */
async function loadSalesList() {
  try {
    const list = await fetchSalesOptions()
    const options = [{ name: '暂无', userId: '' }, ...list]
    let defaultIdx = 0
    const session = useSessionStore()
    const roleCode = session.role
    if (roleCode === 'SALES' || roleCode === 'SALES_MANAGER') {
      const currentUserId = session.userId
      const myIdx = options.findIndex((item) => item.userId === currentUserId)
      if (myIdx !== -1) defaultIdx = myIdx
    }
    salesList.value = options
    salesIndex.value = defaultIdx
  } catch (err) {
    uni.showToast({ title: err?.message || '获取销售列表失败', icon: 'none' })
  }
}

/**
 * 提交新增自定义客户标签并刷新标签列表。
 *
 * @returns {Promise<void>}
 */
async function handleConfirmAddTag() {
  if (!newTagName.value.trim()) {
    uni.showToast({ title: '请填写标签', icon: 'none' })
    return
  }
  try {
    await saveCustomerTag({ tagName: newTagName.value.trim() })
    uni.showToast({ title: '新增成功', icon: 'none' })
    newTagName.value = ''
    addTagVisible.value = false
    loadTags()
  } catch (err) {
    uni.showToast({ title: err?.message || '新增标签失败', icon: 'none' })
  }
}

/**
 * 校验表单并提交新增客资，成功后通过 EventChannel 通知上级刷新。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  if (submitting.value) return
  if (!form.name.trim()) {
    uni.showToast({ title: '请输入客户姓名', icon: 'none' })
    return
  }
  if (sourceIndex.value === '') {
    uni.showToast({ title: '请选择线索来源', icon: 'none' })
    return
  }
  if (customIndex.value === '') {
    uni.showToast({ title: '请选择是否为有效客户', icon: 'none' })
    return
  }
  if (intentionIndex.value === '' && customIndex.value !== '1') {
    uni.showToast({ title: '请选择意向度', icon: 'none' })
    return
  }
  if (isToStore.value === -1) {
    uni.showToast({ title: '请选择到店情况', icon: 'none' })
    return
  }
  if (isToStore.value === 1 && !arrivedAtStoreNumber.value) {
    uni.showToast({ title: '请选择到店次数', icon: 'none' })
    return
  }

  const checked = followUpSaveFields(form.followUpLog, followIssueSummary.value, true)
  if (!checked.ok) {
    uni.showToast({ title: checked.message, icon: 'none' })
    return
  }

  const now = new Date()
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  const entryTimeFull = entryTime.value ? `${entryTime.value} ${timeStr}` : undefined
  const selectedSale = salesList.value[Number(salesIndex.value)]
  const followerId = selectedSale && selectedSale.userId ? selectedSale.userId : undefined

  const payload = {
    name: form.name.trim(),
    birthday: form.birthday,
    tel: form.tel,
    source: sourceList.value[Number(sourceIndex.value)]?.channelName || '',
    dueDate: form.dueDate,
    age: form.age,
    idCard: form.idCard,
    wechat: form.wechat,
    notes: form.notes,
    entryTime: entryTimeFull,
    isPaidLead: isPaidIndex.value === 0,
    followerId,
    customerOperateBO: {
      ...checked.body,
      customerTagId: activeLabel.value,
      intentLeve: intentionIndex.value !== '' ? intentionList[Number(intentionIndex.value)] : undefined,
    },
    address: form.address,
    isValid: customIndex.value === '0' ? true : customIndex.value === '1' ? false : '',
    isToStore: isToStore.value,
  }
  if (isToStore.value === 1) {
    payload.arrivedAtStoreNumber = arrivedAtStoreNumber.value
  }

  submitting.value = true
  try {
    await createCustomerSale(payload)
    uni.showToast({ title: '录入成功', icon: 'success', duration: 1500 })
    const eventChannel = instance?.proxy?.getOpenerEventChannel?.()
    if (eventChannel && eventChannel.emit) {
      eventChannel.emit('refresh')
    }
    uni.navigateBack({ delta: 1 })
  } catch (err) {
    uni.showToast({ title: err?.message || '录入失败', icon: 'none', duration: 2000 })
  } finally {
    submitting.value = false
  }
}

onLoad(() => {
  followUpAiEnabled.value = canUseFollowUpAi()
  const today = new Date()
  entryTime.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  loadTags()
  loadChannelList()
  loadSalesList()
})
</script>

<style lang="scss" scoped>
.main {
  padding: 24rpx 32rpx 200rpx;
  min-height: 100vh;
  background: #eff6ff;
  box-sizing: border-box;
}

.section-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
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

.weui-input {
  width: 100%;
  height: 44rpx;
  line-height: 44rpx;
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

.tag-content-wrapper {
  width: 100%;
}

.label_content {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 10rpx;
}

.label_tips {
  background: #e9f2fb;
  border-radius: 100rpx;
  font-size: 26rpx;
  color: #6b7280;
  padding: 10rpx 24rpx;
  margin: 10rpx 12rpx 10rpx 0;
  font-weight: 500;
}

.active_label {
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
}

.expand {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3b82f6;
  font-size: 26rpx;
  font-weight: 500;
  margin-top: 16rpx;
  padding-bottom: 8rpx;
  width: 100%;
}

.addTag {
  display: flex;
  margin-top: 16rpx;
  width: 100%;
  align-items: center;
}

.addTag_2 {
  width: 60%;
  background: #e9f2fb;
  border-radius: 16rpx;
}

.addTag_2 input {
  height: 64rpx;
  line-height: 64rpx;
  padding: 0 20rpx;
  font-size: 26rpx;
  color: #374151;
}

.addTag_1 {
  width: 40%;
  height: 64rpx;
  line-height: 64rpx;
  text-align: center;
  background: #e9f2fb;
  border-radius: 100rpx;
  font-size: 26rpx;
  color: #3b82f6;
  margin-left: 20rpx;
  font-weight: 500;
}

.textarea-wrap {
  padding: 16rpx 0 24rpx;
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

.btn-area {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-top: 1rpx solid rgba(243, 244, 246, 0.8);
  box-shadow: 0 -4rpx 24rpx rgba(0, 87, 189, 0.06);
  z-index: 99;
  box-sizing: border-box;
}

.btn_class {
  width: 100% !important;
  height: 88rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  text-align: center;
  line-height: 88rpx;
  border-radius: 100rpx;
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.35);
  border: none;
  padding: 0;
}

.btn_class::after {
  border: none;
}
</style>
