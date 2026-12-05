<template>
  <view class="min-h-screen bg-gradient-wrapper">
    <view class="form-card">
      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">客户姓名</view>
        </view>
        <view class="form_input">
          <input
            v-model="form.name"
            class="weui-input"
            :disabled="disabledShow"
            placeholder="请输入客户姓名"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">联系方式</view>
        </view>
        <view class="form_input">
          <input
            v-model="form.tel"
            class="weui-input"
            :disabled="disabledShow"
            placeholder="请输入手机号"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">线索来源</view>
        </view>
        <view class="form_input">
          <picker
            mode="selector"
            :range="sourceList"
            range-key="channelName"
            :value="indexSel2"
            class="picker-wrapper"
            @change="handleSourceChange"
          >
            <view class="picker">
              <text>{{ source || '选择线索来源' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon"></text>
          <view class="form_label">跟进人</view>
        </view>
        <view class="form_input">
          <picker
            mode="selector"
            :range="salesList"
            range-key="name"
            :value="salesIndex >= 0 ? salesIndex : 0"
            class="picker-wrapper"
            @change="handleSalesChange"
          >
            <view class="picker">
              <text>{{ selectedSalesName || '选择跟进人' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon"></text>
          <view class="form_label">客资录入时间</view>
        </view>
        <view class="form_input">
          <picker
            mode="date"
            :value="entryTime"
            class="picker-wrapper"
            @change="handleEntryTimeChange"
          >
            <view class="picker">
              <text>{{ entryTime || '选择客资录入时间' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">到店情况</view>
        </view>
        <view class="form_input">
          <picker
            mode="selector"
            :range="isArrivedList"
            range-key="name"
            :value="indexSel3"
            class="picker-wrapper"
            @change="handleArrivedChange"
          >
            <view class="picker">
              <text>{{ isArrivedAtStoreName || '选择到店情况' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view v-if="isArrivedAtStoreName === '是'" class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">到店次数</view>
        </view>
        <view class="form_input">
          <picker
            mode="selector"
            :range="numberList"
            range-key="name"
            :value="indexSel4"
            class="picker-wrapper"
            @change="handleArrivedNumberChange"
          >
            <view class="picker">
              <text>{{ arrivedAtStoreNumber || '选择到店次数' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">选择套餐</view>
        </view>
        <view class="form_input">
          <picker
            mode="selector"
            :range="pageList"
            range-key="packageName"
            :value="mealIndex >= 0 ? mealIndex : 0"
            class="picker-wrapper"
            @change="handlePackageChange"
          >
            <view class="picker">
              <text>{{ packageName || '选择套餐' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">套餐价格</view>
        </view>
        <view class="form_input">
          <input
            :value="packagePrice"
            class="weui-input"
            placeholder="套餐价格"
            disabled
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">优惠后金额</view>
        </view>
        <view class="form_input">
          <input
            :value="discountedAmount"
            class="weui-input"
            type="digit"
            placeholder="请输入优惠后金额"
            @input="handleDiscountedInput"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">收款方式</view>
        </view>
        <view class="form_input">
          <radio-group class="radio-group-modern" @change="handlePaymentTypeChange">
            <label class="radio-label">
              <radio value="0" :checked="String(form.actualPaymentType) === '0'" color="#3b82f6" />
              <text>定金</text>
            </label>
            <label class="radio-label">
              <radio value="1" :checked="String(form.actualPaymentType) === '1'" color="#3b82f6" />
              <text>合同金</text>
            </label>
          </radio-group>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon"></text>
          <view class="form_label">实收</view>
        </view>
        <view class="form_input">
          <input
            :value="paymentAmount"
            class="weui-input"
            type="digit"
            placeholder="请输入"
            @input="handlePaymentInput"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon"></text>
          <view class="form_label">未收</view>
        </view>
        <view class="form_input">
          <input
            :value="unpaidAmount"
            class="weui-input"
            type="digit"
            disabled
            placeholder="自动计算"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon"></text>
          <view class="form_label">其他收费</view>
        </view>
        <view class="form_input">
          <input
            v-model="form.otherAmount"
            class="weui-input"
            type="digit"
            placeholder="请输入"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">服务开始时间</view>
        </view>
        <view class="form_input">
          <picker
            mode="date"
            :value="serviceStartDate"
            class="picker-wrapper"
            @change="handleServiceStartChange"
          >
            <view class="picker">
              <text>{{ serviceStartDate || '选择时间' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">服务结束时间</view>
        </view>
        <view class="form_input">
          <picker
            mode="date"
            :value="serviceEndDate"
            class="picker-wrapper"
            @change="handleServiceEndChange"
          >
            <view class="picker">
              <text>{{ serviceEndDate || '选择时间' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 入住房间模块（独立卡片，支持单房间 / 拼房模式切换） -->
    <view class="room-card">
      <view class="room-mode-tabs">
        <view
          class="room-mode-tab"
          :class="{ active: roomMode === 'single' }"
          @tap="switchRoomMode('single')"
        >
          单房间
        </view>
        <view
          class="room-mode-tab"
          :class="{ active: roomMode === 'multi' }"
          @tap="switchRoomMode('multi')"
        >
          拼房模式
        </view>
      </view>

      <view v-if="roomMode === 'single'">
        <view class="room-card-row">
          <view class="form_con">
            <text class="icon">*</text>
            <view class="form_label">入住房号</view>
          </view>
          <view class="form_input">
            <picker
              mode="selector"
              :range="suitesList"
              range-key="roomNumber"
              :value="suiteIndex >= 0 ? suiteIndex : 0"
              class="picker-wrapper"
              @change="handleSuiteChange"
            >
              <view class="picker">
                <text>{{ roomNumber || '请选择' }}</text>
                <image class="right-icon" :src="arrowIcon" />
              </view>
            </picker>
          </view>
        </view>
      </view>

      <view v-if="roomMode === 'multi'">
        <view class="multi-room-header">
          <view class="mh-room">房间号</view>
          <view class="mh-date">开始时间</view>
          <view class="mh-date">结束时间</view>
          <view class="mh-del"></view>
        </view>

        <view
          v-for="(item, index) in roomAssignments"
          :key="item.sortOrder"
          class="multi-room-row"
          :class="{ 'row-alt': index % 2 === 1 }"
        >
          <view class="stage-badge">第{{ item.sortOrder }}段</view>
          <view class="multi-room-row-body">
            <picker
              mode="selector"
              :range="suitesList"
              range-key="roomNumber"
              :value="assignmentSuiteIndexes[index] >= 0 ? assignmentSuiteIndexes[index] : 0"
              class="picker-wrapper"
              @change="(e) => handleAssignmentRoomChange(index, e)"
            >
              <view class="multi-picker" :class="{ placeholder: !item.roomId }">
                <text>{{ item.roomNumber || '选择房间' }}</text>
                <image class="right-icon" :src="arrowIcon" />
              </view>
            </picker>

            <view class="date-row">
              <picker
                mode="date"
                :value="item.startDate"
                class="date-picker-wrapper"
                @change="(e) => handleAssignmentStartChange(index, e)"
              >
                <view class="date-picker-view" :class="{ placeholder: !item.startDate }">
                  <text class="date-picker-label">入住</text>
                  <text class="date-picker-val">{{ item.startDate || '选择' }}</text>
                </view>
              </picker>

              <view class="date-arrow">→</view>

              <picker
                mode="date"
                :value="item.endDate"
                class="date-picker-wrapper"
                @change="(e) => handleAssignmentEndChange(index, e)"
              >
                <view class="date-picker-view" :class="{ placeholder: !item.endDate }">
                  <text class="date-picker-label">离开</text>
                  <text class="date-picker-val">{{ item.endDate || '选择' }}</text>
                </view>
              </picker>
            </view>
          </view>

          <view class="del-btn" @tap="removeRoomAssignment(index)">
            <view class="del-icon">×</view>
          </view>
        </view>

        <view class="add-stage-btn" @tap="addRoomAssignment">
          <view class="add-icon">＋</view>
          <view class="add-text">添加房间阶段</view>
        </view>

        <view v-if="roomAssignments.length > 0" class="room-preview">
          <text class="preview-label">房间路径：</text>
          <text class="preview-content">{{ roomPathPreview }}</text>
        </view>
      </view>
    </view>

    <!-- 其余字段卡片 -->
    <view class="form-card mt-card">
      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">签约时间</view>
        </view>
        <view class="form_input">
          <picker
            mode="date"
            :value="contractSignDate"
            class="picker-wrapper"
            @change="handleSignDateChange"
          >
            <view class="picker">
              <text>{{ contractSignDate || '选择时间' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon"></text>
          <view class="form_label">预产期</view>
        </view>
        <view class="form_input">
          <picker
            mode="date"
            :value="dueDate"
            class="picker-wrapper"
            @change="handleDueDateChange"
          >
            <view class="picker">
              <text>{{ dueDate || '请选择' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">宝妈身份证</view>
        </view>
        <view class="form_input">
          <input
            v-model="form.idCard"
            class="weui-input"
            :disabled="disabledShow"
            placeholder="请输入身份证号"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon"></text>
          <view class="form_label">宝妈生日</view>
        </view>
        <view class="form_input">
          <picker
            mode="date"
            :value="birthday"
            class="picker-wrapper"
            @change="handleBirthdayChange"
          >
            <view class="picker">
              <text>{{ birthday || '请选择' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group flex-col">
        <view class="form_con full-width">
          <text class="icon"></text>
          <view class="form_label">备注</view>
        </view>
        <view class="form_input full-width mt-2">
          <textarea
            v-model="form.contractNotes"
            class="weui-textarea"
            maxlength="1000"
            placeholder="请输入签约备注"
          />
        </view>
      </view>
    </view>

    <view class="btn-area">
      <button class="btn_class" @tap="handleSubmit">确定</button>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useSessionStore } from '../../../../stores/session.js'
import {
  fetchChannelPage,
  fetchContractDetail,
  fetchPackageList,
  fetchSalesOptions,
  fetchSuitesList,
  submitOrderEntry,
  updateOrder,
} from '../../api.js'

const arrowIcon = 'http://cdn.xiaodingdang1.com/2024/09/04/ee87229d50f747f8adb589cec3c0a335.png'

const numberList = [
  { name: '一次到店' },
  { name: '二次到店' },
  { name: '三次到店' },
  { name: '四次到店' },
  { name: '五次到店' },
]

const isArrivedList = [
  { name: '是', check: 'true' },
  { name: '否', check: 'false' },
]

const form = reactive({
  name: '',
  idCard: '',
  tel: '',
  wechat: '',
  otherAmount: '',
  actualPaymentType: '',
  contractNotes: '',
})

const sourceList = ref([])
const indexSel2 = ref(0)
const source = ref('')

const indexSel3 = ref(0)
const isToStore = ref('')
const isArrivedAtStoreName = ref('')

const indexSel4 = ref(0)
const arrivedAtStoreNumber = ref('')

const salesList = ref([])
const salesIndex = ref(-1)
const followerId = ref('')
const entryTime = ref('')

const pageList = ref([])
const mealIndex = ref(-1)
const packageName = ref('')
const packagePrice = ref('')
const suitesId = ref('')

const suitesList = ref([])
const suiteIndex = ref(-1)
const roomId = ref('')
const roomNumber = ref('')

const discountedAmount = ref('')
const paymentAmount = ref('')
const unpaidAmount = ref('')

const serviceStartDate = ref('')
const serviceEndDate = ref('')
const contractSignDate = ref('')
const dueDate = ref('')
const birthday = ref('')

const typeIf = ref('')
const updateId = ref('')
const disabledShow = ref(false)

const roomMode = ref('single')
const roomAssignments = ref([])
const assignmentSuiteIndexes = ref([])

const selectedSalesName = computed(() => {
  if (salesIndex.value < 0 || !salesList.value[salesIndex.value]) return ''
  return salesList.value[salesIndex.value].name || ''
})

const roomPathPreview = computed(() =>
  roomAssignments.value.map((a) => a.roomNumber || '?').join(' → '),
)

/**
 * 安全解析路由传入的订单 JSON 字符串。
 *
 * @param {string} raw 路由参数中的 item 字符串
 * @returns {Record<string, any> | null} 解析后的对象，失败返回 null
 */
function parseRouteItem(raw) {
  if (!raw) return null
  try {
    return JSON.parse(decodeURIComponent(raw))
  } catch {
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }
}

/**
 * 将合同/订单数据回填至当前表单状态。
 *
 * @param {Record<string, any>} item 订单或合同详情对象
 * @param {string} modeFlag 编辑模式标记（1 为修改，其余为新增）
 */
function fillFromItem(item, modeFlag) {
  if (!item) return
  const hasMulti = Array.isArray(item.roomAssignments) && item.roomAssignments.length > 1
  form.name = item.customerName || item.name || ''
  form.idCard = item.idCard || ''
  form.tel = item.tel || ''
  form.wechat = item.wechat || ''
  form.otherAmount = item.otherAmount ?? ''
  form.actualPaymentType = item.actualPaymentType ?? ''
  form.contractNotes = item.contractNotes || ''

  source.value = item.source || ''
  isToStore.value = item.isToStore ?? ''
  isArrivedAtStoreName.value = item.isToStore ? '是' : '否'
  arrivedAtStoreNumber.value = item.arrivedAtStoreNumber || ''
  birthday.value = item.birthday || ''
  dueDate.value = item.dueDate || ''
  contractSignDate.value = item.contractSignDate || ''
  serviceEndDate.value = item.serviceEndDate || ''
  serviceStartDate.value = item.serviceStartDate || ''
  paymentAmount.value = item.paymentAmount ?? ''
  packageName.value = item.packageName || ''
  packagePrice.value = item.mealPrice ?? item.packagePrice ?? ''
  suitesId.value = item.suiteId || item.suitesId || ''
  roomNumber.value = item.roomNumber || ''
  typeIf.value = modeFlag || ''
  updateId.value = item.id || ''
  roomId.value = item.roomId || ''
  disabledShow.value = true
  unpaidAmount.value = item.unpaidAmount ?? ''
  discountedAmount.value = item.discountedAmount ?? ''
  roomMode.value = hasMulti ? 'multi' : 'single'
  roomAssignments.value = hasMulti ? item.roomAssignments.map((a) => ({ ...a })) : []
  assignmentSuiteIndexes.value = hasMulti ? item.roomAssignments.map(() => -1) : []
  followerId.value = item.followerId || ''
  entryTime.value = item.entryTime ? String(item.entryTime).substring(0, 10) : ''

  updateSalesIndex()
}

/**
 * 自动计算未收金额（优惠后金额 - 实收金额）。
 */
function calculateUnpaid() {
  const discounted = parseFloat(discountedAmount.value)
  const payment = parseFloat(paymentAmount.value)
  if (!Number.isNaN(discounted) && !Number.isNaN(payment)) {
    unpaidAmount.value = (discounted - payment).toFixed(2)
  } else if (!Number.isNaN(discounted)) {
    unpaidAmount.value = discounted.toFixed(2)
  } else {
    unpaidAmount.value = ''
  }
}

/**
 * 根据当前 followerId 或登录用户身份匹配销售跟进人下标。
 */
function updateSalesIndex() {
  if (!salesList.value.length) return
  const session = useSessionStore()
  const targetFollowerId = followerId.value || session.userId
  const idx = salesList.value.findIndex((item) => item.userId === targetFollowerId)
  if (idx !== -1) {
    salesIndex.value = idx
    return
  }
  const roleCode = session.role
  if (roleCode === 'SALES' || roleCode === 'SALES_MANAGER') {
    const currentUserId = session.userId
    const roleIndex = salesList.value.findIndex((item) => item.userId === currentUserId)
    if (roleIndex !== -1) {
      salesIndex.value = roleIndex
    }
  }
}

/**
 * 加载线索来源渠道列表。
 */
async function loadChannelList() {
  try {
    sourceList.value = await fetchChannelPage({ pageSize: 100, pageNum: 1 })
  } catch (err) {
    uni.showToast({ title: err.message || '获取渠道失败', icon: 'none' })
  }
}

/**
 * 加载销售跟进人选项列表。
 */
async function loadSalesList() {
  try {
    const list = await fetchSalesOptions()
    salesList.value = [{ name: '暂无', userId: '' }, ...list]
    updateSalesIndex()
  } catch (err) {
    uni.showToast({ title: err.message || '获取销售列表失败', icon: 'none' })
  }
}

/**
 * 加载月子套餐下拉列表。
 */
async function loadPackageList() {
  try {
    pageList.value = await fetchPackageList({ pageSize: 100, pageNum: 1 })
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 根据当前 suitesId 加载可选房号列表，并回填单房间或拼房阶段下标。
 */
async function loadSuitesList() {
  if (!suitesId.value) return
  try {
    const data = await fetchSuitesList({ suitesId: suitesId.value })
    if (!data.length) {
      suitesList.value = [{ roomNumber: '暂无数据', roomId: '-1' }]
      return
    }
    suitesList.value = data
    suiteIndex.value = data.findIndex((item) => String(item.roomId) === String(roomId.value))
    if (roomMode.value === 'multi' && roomAssignments.value.length > 0) {
      roomAssignments.value = roomAssignments.value.map((a) => {
        const idx = data.findIndex((s) => String(s.roomId) === String(a.roomId))
        return {
          ...a,
          roomNumber: idx >= 0 ? data[idx].roomNumber : a.roomNumber || '',
        }
      })
      assignmentSuiteIndexes.value = roomAssignments.value.map((a) =>
        data.findIndex((s) => String(s.roomId) === String(a.roomId)),
      )
    }
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 切换单房间模式与拼房模式。
 *
 * @param {'single' | 'multi'} mode 目标模式
 */
function switchRoomMode(mode) {
  if (mode === roomMode.value) return
  if (mode === 'multi') {
    const firstAssignment = {
      roomId: roomId.value || '',
      roomNumber: roomNumber.value || '',
      startDate: serviceStartDate.value || '',
      endDate: '',
      sortOrder: 1,
    }
    roomMode.value = 'multi'
    roomAssignments.value = roomId.value ? [firstAssignment] : []
    assignmentSuiteIndexes.value = roomId.value ? [suiteIndex.value] : []
  } else {
    roomMode.value = 'single'
    roomAssignments.value = []
    assignmentSuiteIndexes.value = []
  }
}

/**
 * 添加一个新的拼房阶段，默认承接上一阶段结束时间。
 */
function addRoomAssignment() {
  const last = roomAssignments.value[roomAssignments.value.length - 1]
  roomAssignments.value.push({
    roomId: '',
    roomNumber: '',
    startDate: last ? last.endDate : serviceStartDate.value || '',
    endDate: '',
    sortOrder: roomAssignments.value.length + 1,
  })
  assignmentSuiteIndexes.value.push(-1)
}

/**
 * 删除指定下标的拼房阶段并重排序号。
 *
 * @param {number} idx 阶段下标
 */
function removeRoomAssignment(idx) {
  roomAssignments.value.splice(idx, 1)
  assignmentSuiteIndexes.value.splice(idx, 1)
  roomAssignments.value.forEach((item, i) => {
    item.sortOrder = i + 1
  })
}

/**
 * 选择某拼房阶段的房间。
 *
 * @param {number} idx 阶段下标
 * @param {any} e picker change 事件
 */
function handleAssignmentRoomChange(idx, e) {
  const val = Number(e.detail.value)
  const suite = suitesList.value[val]
  if (!suite) return
  roomAssignments.value[idx].roomId = suite.roomId
  roomAssignments.value[idx].roomNumber = suite.roomNumber
  assignmentSuiteIndexes.value[idx] = val
}

/**
 * 选择某拼房阶段的入住开始日期，首段同步合同服务开始时间。
 *
 * @param {number} idx 阶段下标
 * @param {any} e picker change 事件
 */
function handleAssignmentStartChange(idx, e) {
  const val = e.detail.value
  roomAssignments.value[idx].startDate = val
  if (idx === 0) {
    serviceStartDate.value = val
  }
}

/**
 * 选择某拼房阶段的离开日期，自动衔接下一阶段开始日期并同步合同结束时间。
 *
 * @param {number} idx 阶段下标
 * @param {any} e picker change 事件
 */
function handleAssignmentEndChange(idx, e) {
  const val = e.detail.value
  roomAssignments.value[idx].endDate = val
  if (idx < roomAssignments.value.length - 1) {
    roomAssignments.value[idx + 1].startDate = val
  }
  if (idx === roomAssignments.value.length - 1) {
    serviceEndDate.value = val
  }
}

/**
 * 处理服务开始时间选择并联动拼房首段。
 *
 * @param {any} e picker change 事件
 */
function handleServiceStartChange(e) {
  serviceStartDate.value = e.detail.value
  if (roomMode.value === 'multi' && roomAssignments.value.length > 0) {
    roomAssignments.value[0].startDate = e.detail.value
  }
}

/**
 * 处理服务结束时间选择并联动拼房末段。
 *
 * @param {any} e picker change 事件
 */
function handleServiceEndChange(e) {
  serviceEndDate.value = e.detail.value
  if (roomMode.value === 'multi' && roomAssignments.value.length > 0) {
    roomAssignments.value[roomAssignments.value.length - 1].endDate = e.detail.value
  }
}

/**
 * 处理实收金额输入并重算未收金额。
 *
 * @param {any} e input 事件
 */
function handlePaymentInput(e) {
  paymentAmount.value = e.detail.value
  calculateUnpaid()
}

/**
 * 处理优惠后金额输入并重算未收金额。
 *
 * @param {any} e input 事件
 */
function handleDiscountedInput(e) {
  discountedAmount.value = e.detail.value
  calculateUnpaid()
}

/**
 * 处理收款方式单选变更。
 *
 * @param {any} e radio-group change 事件
 */
function handlePaymentTypeChange(e) {
  form.actualPaymentType = e.detail.value
}

/**
 * 处理客资录入时间选择。
 *
 * @param {any} e picker change 事件
 */
function handleEntryTimeChange(e) {
  entryTime.value = e.detail.value
}

/**
 * 处理宝妈生日选择。
 *
 * @param {any} e picker change 事件
 */
function handleBirthdayChange(e) {
  birthday.value = e.detail.value
}

/**
 * 处理预产期选择。
 *
 * @param {any} e picker change 事件
 */
function handleDueDateChange(e) {
  dueDate.value = e.detail.value
}

/**
 * 处理签约时间选择。
 *
 * @param {any} e picker change 事件
 */
function handleSignDateChange(e) {
  contractSignDate.value = e.detail.value
}

/**
 * 处理单房间模式下房号选择。
 *
 * @param {any} e picker change 事件
 */
function handleSuiteChange(e) {
  const val = Number(e.detail.value)
  const target = suitesList.value[val]
  if (!target) return
  suiteIndex.value = val
  roomNumber.value = target.roomNumber
  roomId.value = target.roomId
}

/**
 * 处理套餐选择，同步套餐价格、优惠后金额并拉取对应房型房间列表。
 *
 * @param {any} e picker change 事件
 */
function handlePackageChange(e) {
  const val = Number(e.detail.value)
  const pkg = pageList.value[val]
  if (!pkg) return
  mealIndex.value = val
  suiteIndex.value = -1
  packageName.value = pkg.packageName
  packagePrice.value = pkg.packagePrice
  suitesId.value = pkg.suiteId
  discountedAmount.value = pkg.packagePrice
  calculateUnpaid()
  loadSuitesList()
}

/**
 * 处理线索来源渠道选择。
 *
 * @param {any} e picker change 事件
 */
function handleSourceChange(e) {
  const val = Number(e.detail.value)
  indexSel2.value = val
  if (sourceList.value[val]) {
    source.value = sourceList.value[val].channelName
  }
}

/**
 * 处理到店情况选择。
 *
 * @param {any} e picker change 事件
 */
function handleArrivedChange(e) {
  const val = Number(e.detail.value)
  indexSel3.value = val
  if (isArrivedList[val]) {
    isToStore.value = isArrivedList[val].check
    isArrivedAtStoreName.value = isArrivedList[val].name
  }
}

/**
 * 处理到店次数选择。
 *
 * @param {any} e picker change 事件
 */
function handleArrivedNumberChange(e) {
  const val = Number(e.detail.value)
  indexSel4.value = val
  if (numberList[val]) {
    arrivedAtStoreNumber.value = numberList[val].name
  }
}

/**
 * 处理跟进人选择。
 *
 * @param {any} e picker change 事件
 */
function handleSalesChange(e) {
  const val = Number(e.detail.value)
  salesIndex.value = val
  const selectedSale = salesList.value[val]
  followerId.value = selectedSale && selectedSale.userId ? selectedSale.userId : ''
}

/**
 * 校验拼房模式下各阶段房间、日期完整性和连续性。
 *
 * @returns {boolean} 校验是否通过
 */
function validateMultiRoom() {
  const assignments = roomAssignments.value
  if (assignments.length < 2) {
    uni.showToast({ title: '拼房模式至少需要两个房间阶段', icon: 'none', duration: 2000 })
    return false
  }
  for (let i = 0; i < assignments.length; i += 1) {
    const a = assignments[i]
    if (!a.roomId) {
      uni.showToast({ title: `第${i + 1}阶段请选择房间`, icon: 'none', duration: 2000 })
      return false
    }
    if (!a.startDate || !a.endDate) {
      uni.showToast({ title: `第${i + 1}阶段请完善时间`, icon: 'none', duration: 2000 })
      return false
    }
    if (a.startDate >= a.endDate) {
      uni.showToast({ title: `第${i + 1}阶段结束时间须晚于开始时间`, icon: 'none', duration: 2000 })
      return false
    }
    if (i < assignments.length - 1 && a.endDate !== assignments[i + 1].startDate) {
      uni.showToast({
        title: `第${i + 1}阶段结束时间须与第${i + 2}阶段开始时间衔接`,
        icon: 'none',
        duration: 2500,
      })
      return false
    }
  }
  const totalStart = assignments[0].startDate
  const totalEnd = assignments[assignments.length - 1].endDate
  if (serviceStartDate.value && totalStart !== serviceStartDate.value) {
    uni.showToast({ title: '房间第一阶段开始时间须与服务开始时间一致', icon: 'none', duration: 2500 })
    return false
  }
  if (serviceEndDate.value && totalEnd !== serviceEndDate.value) {
    uni.showToast({ title: '房间最后阶段结束时间须与服务结束时间一致', icon: 'none', duration: 2500 })
    return false
  }
  return true
}

/**
 * 提交订单录入或订单修改请求。
 */
async function handleSubmit() {
  const isMulti = roomMode.value === 'multi'
  if (isMulti) {
    if (!validateMultiRoom()) return
  } else if (!roomId.value) {
    uni.showToast({ title: '请选择入住房号', icon: 'none', duration: 2000 })
    return
  }

  const selectedSale = salesIndex.value >= 0 ? salesList.value[salesIndex.value] : null
  const finalFollowerId = selectedSale && selectedSale.userId ? selectedSale.userId : undefined
  const selectedPkg = mealIndex.value >= 0 ? pageList.value[mealIndex.value] : null

  const param = {
    name: form.name,
    tel: form.tel,
    idCard: form.idCard,
    discountedAmount: discountedAmount.value,
    actualPaymentType: form.actualPaymentType,
    paymentAmount: paymentAmount.value,
    unpaidAmount: unpaidAmount.value,
    otherAmount: form.otherAmount,
    serviceStartDate: serviceStartDate.value,
    serviceEndDate: serviceEndDate.value,
    contractSignDate: contractSignDate.value,
    dueDate: dueDate.value,
    birthday: birthday.value,
    contractNotes: form.contractNotes,
    mealId: selectedPkg ? selectedPkg.packageId : '',
    followerId: finalFollowerId,
    source: source.value,
    isToStore: isToStore.value,
    arrivedAtStoreNumber: arrivedAtStoreNumber.value,
    entryTime: entryTime.value || undefined,
  }

  if (isMulti) {
    param.roomAssignments = roomAssignments.value.map((a, i) => ({
      roomId: a.roomId,
      startDate: a.startDate,
      endDate: a.endDate,
      sortOrder: i + 1,
    }))
    param.roomId = roomAssignments.value[0].roomId
  } else {
    param.roomId = roomId.value
  }

  if (String(typeIf.value) === '1') {
    param.id = updateId.value
  }

  try {
    if (String(typeIf.value) === '1') {
      await updateOrder(param)
    } else {
      await submitOrderEntry(param)
    }
    uni.showToast({ title: '录入成功', icon: 'success', duration: 2000 })
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 500)
  } catch (err) {
    uni.showToast({ title: err.message || '提交失败', icon: 'none', duration: 2000 })
  }
}

onLoad(async (options) => {
  loadChannelList()
  loadSalesList()
  if (options?.item) {
    const itemRaw = parseRouteItem(options.item)
    if (itemRaw) {
      fillFromItem(itemRaw, options.typeIf || '')
      if (itemRaw.id) {
        try {
          const fullItem = await fetchContractDetail(itemRaw.id)
          if (fullItem && Object.keys(fullItem).length) {
            fillFromItem(fullItem, options.typeIf || '')
          }
        } catch {
          // 接口失败时降级使用传入的 item
        }
      }
      loadSuitesList()
    }
  }
})

onShow(() => {
  loadPackageList()
})
</script>

<style scoped lang="scss">
page {
  background: #f8f9f9;
  font-family: PingFang SC, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
.icon {
  color: #ef4444;
  margin-right: 8rpx;
  font-size: 28rpx;
}
.right-icon {
  width: 14rpx;
  height: 24rpx;
  margin-left: 12rpx;
}
.min-h-screen {
  min-height: 100vh;
}
.bg-gradient-wrapper {
  background: linear-gradient(
    to bottom right,
    #f8fafc,
    rgba(239, 246, 255, 0.3),
    rgba(238, 242, 255, 0.4)
  );
  padding-bottom: 200rpx;
  padding-top: 24rpx;
}
.form-card {
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(4px);
  border-radius: 32rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin: 0 32rpx;
  padding: 0 32rpx;
}
.mt-card {
  margin-top: 24rpx;
}
.form_group {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 0;
  border-bottom: 2rpx solid #f3f4f6;
  min-height: 48rpx;
}
.form_group:last-child {
  border-bottom: none;
}
.flex-col {
  flex-direction: column;
  align-items: flex-start;
}
.full-width {
  width: 100%;
}
.mt-2 {
  margin-top: 16rpx;
}
.form_con {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.form_label {
  font-size: 28rpx;
  font-weight: 500;
  color: #374151;
}
.form_input {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  margin-left: 16rpx;
}
.weui-input {
  width: 100%;
  height: 48rpx;
  line-height: 48rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
  text-align: right;
}
.weui-textarea {
  width: 100%;
  font-size: 28rpx;
  color: #111827;
  height: 160rpx;
  background: #f9fafb;
  border-radius: 16rpx;
  padding: 24rpx;
  border: 2rpx solid #e5e7eb;
  box-sizing: border-box;
}
.picker-wrapper {
  width: 100%;
  text-align: right;
}
.picker {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  width: 100%;
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
}
.radio-group-modern {
  display: flex;
  gap: 32rpx;
  justify-content: flex-end;
}
.radio-label {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #374151;
}
.room-card {
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(4px);
  border-radius: 32rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin: 24rpx 32rpx 0;
  padding: 0 32rpx 32rpx;
  overflow: hidden;
}
.room-mode-tabs {
  display: flex;
  border-radius: 20rpx;
  background: #f1f5f9;
  padding: 6rpx;
  gap: 4rpx;
  margin: 24rpx 0 0;
}
.room-mode-tab {
  flex: 1;
  text-align: center;
  font-size: 26rpx;
  font-weight: 500;
  color: #6b7280;
  padding: 14rpx 0;
  border-radius: 16rpx;
}
.room-mode-tab.active {
  background: #ffffff;
  color: #3b82f6;
  font-weight: 700;
  box-shadow: 0 2rpx 8rpx rgba(59, 130, 246, 0.15);
}
.room-card-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 0 0;
}
.multi-room-header {
  display: flex;
  align-items: center;
  padding: 20rpx 0 12rpx;
  border-bottom: 2rpx solid #e5e7eb;
}
.mh-room {
  flex: 1;
  font-size: 22rpx;
  color: #9ca3af;
  font-weight: 500;
}
.mh-date {
  width: 180rpx;
  font-size: 22rpx;
  color: #9ca3af;
  font-weight: 500;
  text-align: center;
}
.mh-del {
  width: 48rpx;
}
.multi-room-row {
  position: relative;
  padding: 24rpx 0 20rpx;
  border-bottom: 2rpx solid #f3f4f6;
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
}
.multi-room-row.row-alt {
  background: rgba(248, 250, 252, 0.6);
  margin: 0 -32rpx;
  padding: 24rpx 32rpx 20rpx;
}
.multi-room-row-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.stage-badge {
  min-width: 72rpx;
  font-size: 20rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 12rpx;
  text-align: center;
  padding: 6rpx 10rpx;
  font-weight: 600;
  white-space: nowrap;
  margin-top: 8rpx;
  flex-shrink: 0;
}
.multi-picker {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
  background: #f8fafc;
  border: 2rpx solid #e5e7eb;
  border-radius: 16rpx;
  padding: 16rpx 20rpx;
}
.multi-picker.placeholder {
  color: #9ca3af;
  font-weight: 400;
}
.date-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.date-picker-wrapper {
  flex: 1;
}
.date-picker-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f0f9ff;
  border: 2rpx solid #bae6fd;
  border-radius: 16rpx;
  padding: 12rpx 10rpx;
  gap: 4rpx;
}
.date-picker-view.placeholder {
  background: #f9fafb;
  border-color: #e5e7eb;
}
.date-picker-label {
  font-size: 20rpx;
  color: #60a5fa;
  font-weight: 600;
}
.date-picker-val {
  font-size: 24rpx;
  font-weight: 600;
  color: #1e40af;
}
.date-picker-view.placeholder .date-picker-val {
  color: #9ca3af;
  font-weight: 400;
}
.date-arrow {
  font-size: 28rpx;
  color: #94a3b8;
  flex-shrink: 0;
}
.del-btn {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fef2f2;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 6rpx;
}
.del-icon {
  font-size: 36rpx;
  color: #ef4444;
  line-height: 1;
}
.add-stage-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  margin-top: 24rpx;
  padding: 22rpx 0;
  border: 2rpx dashed #93c5fd;
  border-radius: 20rpx;
  background: rgba(239, 246, 255, 0.5);
}
.add-icon {
  font-size: 36rpx;
  color: #3b82f6;
  line-height: 1;
}
.add-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #3b82f6;
}
.room-preview {
  margin-top: 24rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.06), rgba(99, 102, 241, 0.08));
  border-radius: 16rpx;
  padding: 16rpx 24rpx;
}
.preview-label {
  font-size: 24rpx;
  color: #6b7280;
}
.preview-content {
  font-size: 28rpx;
  font-weight: 700;
  color: #3b82f6;
  letter-spacing: 1rpx;
}
.btn-area {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx 68rpx;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-top: 2rpx solid #f3f4f6;
  z-index: 90;
}
.btn_class {
  background: linear-gradient(to right, #3b82f6, #2563eb);
  color: #fff;
  border-radius: 9999px;
  font-size: 32rpx;
  font-weight: 600;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 16rpx rgba(59, 130, 246, 0.25);
  border: none;
  width: 100%;
  margin: 0;
}
.btn_class::after {
  display: none;
}
</style>
