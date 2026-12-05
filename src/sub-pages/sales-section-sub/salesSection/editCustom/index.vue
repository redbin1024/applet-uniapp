<template>
  <view class="main">
    <!-- 基本信息 -->
    <view class="section-card">
      <view class="section-title">基本信息</view>
      <view class="form_group">
        <view class="form_label">姓名</view>
        <view class="form_input">
          <input
            v-model="detail.name"
            class="weui-input"
            placeholder="请输入姓名"
            placeholder-class="input-placeholder"
          />
        </view>
      </view>
      <view class="form_group">
        <view class="form_label">联系方式</view>
        <view class="form_input">
          <input
            v-model="detail.tel"
            class="weui-input"
            placeholder="请输入手机号"
            placeholder-class="input-placeholder"
          />
        </view>
      </view>
      <view v-if="detail.wechat" class="form_group">
        <view class="form_label">微信号</view>
        <view class="form_input">
          <input
            v-model="detail.wechat"
            class="weui-input"
            placeholder="请输入微信号"
            placeholder-class="input-placeholder"
          />
        </view>
      </view>
    </view>

    <!-- 客户状态 -->
    <view class="section-card">
      <view class="section-title">客户状态</view>
      <view class="form_group">
        <view class="form_label">线索来源</view>
        <view class="form_input">
          <picker
            :value="sourceIndex >= 0 ? sourceIndex : 0"
            :range="sourceList"
            range-key="channelName"
            @change="handleSourceChange"
          >
            <view class="picker">
              <text :class="detail.source ? '' : 'picker-placeholder'">{{ detail.source || '请选择' }}</text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form_group">
        <view class="form_label">预产期</view>
        <view class="form_input">
          <picker mode="date" :value="detail.dueDate || ''" @change="(e) => (detail.dueDate = e.detail.value)">
            <view class="picker">
              <text :class="detail.dueDate ? '' : 'picker-placeholder'">{{ detail.dueDate || '请选择' }}</text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form_group">
        <view class="form_label">是否有效客户</view>
        <view class="form_input">
          <picker
            :value="customIndex >= 0 ? customIndex : 0"
            :range="customOptions"
            @change="handleCustomChange"
          >
            <view class="picker">
              <text :class="customIndex >= 0 ? '' : 'picker-placeholder'">
                {{ customIndex >= 0 ? customOptions[customIndex] : '请选择' }}
              </text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view v-if="customIndex !== 1" class="form_group">
        <view class="form_label">意向度</view>
        <view class="form_input">
          <picker
            mode="selector"
            :value="intentLeveIndex >= 0 ? intentLeveIndex : 0"
            :range="intentionList"
            @change="handleIntentChange"
          >
            <view class="picker">
              <text :class="intentLeve ? '' : 'picker-placeholder'">{{ intentLeve || '请选择' }}</text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form_group">
        <view class="form_label">是否付费客资</view>
        <view class="form_input">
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
    </view>

    <!-- 到店信息 -->
    <view class="section-card">
      <view class="section-title">到店信息</view>
      <view class="form_group">
        <view class="form_label">是否到店</view>
        <view class="form_input">
          <picker
            :value="isArrivedIndex >= 0 ? isArrivedIndex : 0"
            :range="isArrivedList"
            @change="(e) => (isArrivedIndex = Number(e.detail.value))"
          >
            <view class="picker">
              <text :class="isArrivedIndex >= 0 ? '' : 'picker-placeholder'">
                {{ isArrivedIndex >= 0 ? isArrivedList[isArrivedIndex] : '请选择' }}
              </text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view v-if="isArrivedList[isArrivedIndex] === '是'" class="form_group">
        <view class="form_label">到店次数</view>
        <view class="form_input">
          <picker
            mode="selector"
            :value="arrivedNumIndex >= 0 ? arrivedNumIndex : 0"
            range-key="name"
            :range="numberList"
            @change="handleArrivedNumChange"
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
      <view class="form_group">
        <view class="form_label">年龄</view>
        <view class="form_input">
          <input v-model="detail.age" class="weui-input" placeholder="请输入年龄" placeholder-class="input-placeholder" />
        </view>
      </view>
      <view class="form_group">
        <view class="form_label">宝妈生日</view>
        <view class="form_input">
          <picker mode="date" :value="detail.birthday || ''" @change="(e) => (detail.birthday = e.detail.value)">
            <view class="picker">
              <text :class="detail.birthday ? '' : 'picker-placeholder'">{{ detail.birthday || '请选择' }}</text>
              <image
                class="right-icon"
                src="http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="form_group">
        <view class="form_label">宝妈身份证</view>
        <view class="form_input">
          <input v-model="detail.idCard" class="weui-input" placeholder="请输入身份证号" placeholder-class="input-placeholder" />
        </view>
      </view>
      <view class="form_group">
        <view class="form_label">地址</view>
        <view class="form_input">
          <input v-model="detail.address" class="weui-input" placeholder="请输入地址" placeholder-class="input-placeholder" />
        </view>
      </view>
    </view>

    <!-- 其他信息 -->
    <view class="section-card">
      <view class="section-title">其他信息</view>
      <view class="form_group">
        <view class="form_label">
          录入时间<text style="color: red; margin-left: 10rpx;">(可修改)</text>
        </view>
        <view class="form_input">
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
      <view class="form_group" style="flex-direction: column; align-items: flex-start;">
        <view class="form_label">备注</view>
        <textarea v-model="detail.notes" placeholder="请输入备注" class="notes" />
      </view>
    </view>

    <!-- 跟进记录 -->
    <view class="section-card">
      <view class="record_content">
        <view class="record-title">跟进记录</view>
        <view class="record_list">
          <view v-for="(item, index) in displayedLogs" :key="index">
            <view class="header">
              <view class="date">{{ item.followUpDate }}</view>
              <text v-if="item.customerTagName" class="tips">{{ item.customerTagName }}</text>
            </view>
            <view class="text">{{ item.notes }}</view>
            <view class="summary-line">核心问题总结：{{ item.issueSummary || '未填写' }}</view>
          </view>
        </view>
        <view v-if="followList.length > 1" class="unfold" @tap="isExpant = !isExpant">
          <view class="unfold1">{{ isExpant ? '展开' : '收回' }}</view>
          <image
            src="http://cdn.xiaodingdang1.com/2024/09/04/57905075dca143319f6b2e6dbf3f7b70.png"
            style="width: 22rpx; height: 14rpx;"
          />
        </view>
      </view>
    </view>

    <!-- 底部提交 -->
    <view class="btn-area">
      <button class="btn_class" @tap="handleSubmit">确 定</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { fetchCustomerDetail, updateCustomerDetail, fetchChannelPage } from '../../api.js'

const intentionList = ['高意向', '中意向', '低意向']
const customOptions = ['是', '否', '待定']
const isArrivedList = ['是', '否']
const isPaidLeadList = ['是', '否']
const numberList = [
  { name: '第一次到店' },
  { name: '第二次到店' },
  { name: '第三次到店' },
  { name: '第四次到店' },
  { name: '第五次到店' },
]

const customerId = ref('')
const detail = reactive({
  name: '',
  tel: '',
  wechat: '',
  source: '',
  dueDate: '',
  age: '',
  birthday: '',
  idCard: '',
  address: '',
  notes: '',
  entryTime: '',
  createTime: '',
})

const sourceList = ref([])
const sourceIndex = ref(-1)
const customIndex = ref(-1)
const intentLeveIndex = ref(-1)
const intentLeve = ref('')
const isArrivedIndex = ref(-1)
const arrivedNumIndex = ref(-1)
const arrivedAtStoreNumber = ref('')
const entryTime = ref('')
const isPaidIndex = ref(1)

const followList = ref([])
const isExpant = ref(true)

const displayedLogs = computed(() => (isExpant.value ? followList.value.slice(0, 1) : followList.value))

/**
 * 选择线索来源。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleSourceChange(e) {
  const idx = Number(e.detail.value)
  sourceIndex.value = idx
  detail.source = sourceList.value[idx]?.channelName || ''
}

/**
 * 选择是否有效客户。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleCustomChange(e) {
  const idx = Number(e.detail.value)
  customIndex.value = idx
  if (idx === 1) {
    intentLeve.value = ''
  }
}

/**
 * 选择意向度。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleIntentChange(e) {
  const idx = Number(e.detail.value)
  intentLeveIndex.value = idx
  intentLeve.value = intentionList[idx] || ''
}

/**
 * 选择到店次数。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleArrivedNumChange(e) {
  const idx = Number(e.detail.value)
  arrivedNumIndex.value = idx
  arrivedAtStoreNumber.value = numberList[idx]?.name || ''
}

/**
 * 加载客户详情并初始化各表单项回显。
 *
 * @returns {Promise<void>}
 */
async function loadCustomerDetail() {
  if (!customerId.value) return
  try {
    const data = await fetchCustomerDetail(customerId.value)
    Object.assign(detail, data)
    const timeVal = data.entryTime || data.createTime
    entryTime.value = timeVal ? String(timeVal).substring(0, 10) : ''
    isPaidIndex.value = data.isPaidLead === true ? 0 : 1
    followList.value = Array.isArray(data.followUpLogs) ? data.followUpLogs : []
    customIndex.value = data.isValid == null ? 2 : data.isValid === false ? 1 : 0
    isArrivedIndex.value = data.isToStore === false ? 1 : 0
    arrivedAtStoreNumber.value = data.arrivedAtStoreNumber || ''
    intentLeve.value = data.intentLeve || ''
  } catch (err) {
    uni.showToast({ title: err?.message || '获取客户详情失败', icon: 'none' })
  }
}

/**
 * 加载渠道列表。
 *
 * @returns {Promise<void>}
 */
async function loadChannelList() {
  try {
    sourceList.value = await fetchChannelPage({ pageSize: 100, pageNum: 1 })
  } catch (err) {
    uni.showToast({ title: err?.message || '获取渠道失败', icon: 'none' })
  }
}

/**
 * 提交修改后的客户资料。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  const timeVal = detail.entryTime || detail.createTime
  let originTimeStr = '00:00:00'
  if (timeVal && timeVal.length >= 19) {
    originTimeStr = timeVal.substring(11, 19)
  } else {
    const now = new Date()
    originTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  }
  const entryTimeFull = entryTime.value ? `${entryTime.value} ${originTimeStr}` : undefined

  const payload = {
    name: detail.name,
    tel: detail.tel,
    wechat: detail.wechat,
    dueDate: detail.dueDate,
    age: detail.age,
    birthday: detail.birthday,
    idCard: detail.idCard,
    address: detail.address,
    notes: detail.notes,
    isValid: customIndex.value === 0 ? true : customIndex.value === 1 ? false : '',
    isToStore: isArrivedIndex.value === 0,
    customerId: customerId.value,
    source: detail.source,
    arrivedAtStoreNumber: arrivedAtStoreNumber.value,
    intentLeve: intentLeve.value,
    entryTime: entryTimeFull,
    isPaidLead: isPaidIndex.value === 0,
  }

  try {
    await updateCustomerDetail(payload)
    uni.showToast({ title: '编辑成功', icon: 'success', duration: 2000 })
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 500)
  } catch (err) {
    uni.showToast({ title: err?.message || '编辑失败', icon: 'none', duration: 2000 })
  }
}

onLoad((options) => {
  customerId.value = (options && options.id) || ''
  loadChannelList()
})

onShow(() => {
  loadCustomerDetail()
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
  padding: 28rpx 0 0;
  margin-bottom: 4rpx;
}

.form_group {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 0;
  border-bottom: 1rpx solid #f3f4f6;
}

.form_group:last-child {
  border-bottom: none;
}

.form_label {
  font-size: 28rpx;
  font-weight: 500;
  color: #374151;
  flex-shrink: 0;
  white-space: nowrap;
}

.form_input {
  flex: 1;
  text-align: right;
  margin-left: 24rpx;
}

.weui-input {
  text-align: right;
  font-size: 28rpx;
  color: #111827;
  width: 100%;
  height: 44rpx;
  line-height: 44rpx;
}

.input-placeholder,
.picker-placeholder {
  color: #d1d5db;
}

.picker {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
  font-size: 28rpx;
  color: #111827;
}

.right-icon {
  width: 10rpx;
  height: 20rpx;
  opacity: 0.5;
}

.notes {
  width: 100%;
  box-sizing: border-box;
  min-height: 160rpx;
  margin-top: 16rpx;
  padding: 24rpx;
  background: #e9f2fb;
  border-radius: 16rpx;
  font-size: 28rpx;
  color: #374151;
  line-height: 1.6;
}

.record_content {
  width: 100%;
}

.record-title {
  font-size: 22rpx;
  font-weight: 600;
  color: #3b82f6;
  letter-spacing: 2rpx;
  padding: 28rpx 0 16rpx;
}

.record_list {
  background: #e9f2fb;
  border-radius: 16rpx;
  padding: 16rpx 24rpx;
  margin-bottom: 16rpx;
}

.header {
  display: flex;
  align-items: center;
  margin-top: 16rpx;
  margin-bottom: 10rpx;
}

.date {
  font-size: 26rpx;
  font-weight: 600;
  color: #374151;
}

.tips {
  background: rgba(59, 130, 246, 0.1);
  border-radius: 100rpx;
  font-size: 22rpx;
  color: #3b82f6;
  padding: 4rpx 16rpx;
  margin-left: 14rpx;
  font-weight: 500;
}

.text {
  font-size: 26rpx;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 8rpx;
}

.summary-line {
  font-size: 24rpx;
  color: #4b5563;
  margin-bottom: 12rpx;
}

.unfold {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 0 24rpx;
}

.unfold1 {
  font-size: 26rpx;
  color: #3b82f6;
  font-weight: 500;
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
}

.btn_class {
  width: 100% !important;
  height: 88rpx;
  line-height: 88rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 100rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.35);
  border: none;
}

.btn_class::after {
  border: none;
}
</style>
