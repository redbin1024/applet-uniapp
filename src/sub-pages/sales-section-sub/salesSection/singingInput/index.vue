<template>
  <view class="main">
    <!-- 基本信息 -->
    <view class="section-card">
      <view class="section-title">基本信息</view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">联系方式</view>
        </view>
        <view class="form_input">
          <input
            v-model="detail.tel"
            class="field-input"
            type="number"
            placeholder="请输入手机号"
          />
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
            :value="detail.mealId >= 0 ? detail.mealId : 0"
            @change="handlePackageChange"
          >
            <view class="picker">
              <text>{{ currentPackage ? currentPackage.packageName : '请选择套餐' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">套餐价格</view>
        </view>
        <view class="form_input">
          <input
            class="field-input"
            placeholder="—"
            disabled
            :value="currentPackage ? currentPackage.packagePrice : ''"
          />
        </view>
      </view>
    </view>

    <!-- 费用信息 -->
    <view class="section-card">
      <view class="section-title">费用信息</view>

      <view v-if="priceShow" class="form_group">
        <view class="form_con">
          <view class="form_label">实收类型</view>
        </view>
        <view class="form_input price-type-wrap">
          <view class="group">
            <view
              v-for="item in priceList"
              :key="item.id"
              class="group_list"
              @tap="selectPaymentType(item.id)"
            >
              <view class="dot" :class="{ active: actualPaymentType === item.id }"></view>
              <text class="group-label">{{ item.title }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">实收金额</view>
        </view>
        <view class="form_input">
          <input
            v-model="detail.paymentAmount"
            class="field-input"
            placeholder="请输入"
            type="digit"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">未收</view>
        </view>
        <view class="form_input">
          <input
            v-model="detail.unpaidAmount"
            class="field-input"
            type="digit"
            placeholder="请输入"
          />
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">其他费用</view>
        </view>
        <view class="form_input">
          <input
            v-model="detail.otherAmount"
            class="field-input"
            placeholder="请输入"
            type="digit"
          />
        </view>
      </view>
    </view>

    <!-- 入住信息 -->
    <view class="section-card">
      <view class="section-title">入住信息</view>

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

      <!-- 单房间模式 -->
      <view v-if="roomMode === 'single'">
        <view class="form_group">
          <view class="form_con">
            <text class="icon">*</text>
            <view class="form_label">签约房号</view>
          </view>
          <view class="form_input">
            <picker
              mode="selector"
              :range="suitesList"
              range-key="roomNumber"
              :value="detail.suiteIndex >= 0 ? detail.suiteIndex : 0"
              @change="handleSuiteChange"
            >
              <view class="picker">
                <text>{{ currentSuite ? currentSuite.roomNumber : '请选择' }}</text>
                <image class="right-icon" :src="arrowIcon" />
              </view>
            </picker>
          </view>
        </view>
      </view>

      <!-- 拼房模式 -->
      <view v-if="roomMode === 'multi'" class="multi-room-wrap">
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
          <text class="preview-label">路径：</text>
          <text class="preview-content">{{ roomPathPreview }}</text>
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
            :value="detail.serviceStartDate"
            @change="handleStartChange"
          >
            <view class="picker">
              <text>{{ detail.serviceStartDate || '选择时间' }}</text>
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
        <view class="form_input end-date-wrap">
          <view class="input_label">
            <text>共</text>
            <input
              :value="detail.contractDays"
              class="days-input"
              placeholder="0"
              type="number"
              @input="handleDaysInput"
            />
            <text>天</text>
          </view>
          <picker
            mode="date"
            :value="detail.serviceEndDate"
            @change="handleEndChange"
          >
            <view class="picker">
              <text>{{ detail.serviceEndDate || '选择时间' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 合同信息 -->
    <view class="section-card">
      <view class="section-title">合同信息</view>

      <view class="form_group">
        <view class="form_con">
          <text class="icon">*</text>
          <view class="form_label">签约时间</view>
        </view>
        <view class="form_input">
          <picker
            mode="date"
            :value="detail.contractSignDate"
            @change="handleSignDateChange"
          >
            <view class="picker">
              <text>{{ detail.contractSignDate || '请选择' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group">
        <view class="form_con">
          <view class="form_label">宝妈生日</view>
        </view>
        <view class="form_input">
          <picker
            mode="date"
            :value="detail.momBirthday"
            @change="handleMomBirthdayChange"
          >
            <view class="picker">
              <text>{{ detail.momBirthday || '请选择' }}</text>
              <image class="right-icon" :src="arrowIcon" />
            </view>
          </picker>
        </view>
      </view>

      <view class="form_group notes-group">
        <view class="form_label notes-label">签约备注</view>
        <view class="text_input">
          <textarea
            v-model="detail.contractNotes"
            class="notes-textarea"
            maxlength="150"
            placeholder="请填写备注..."
          />
        </view>
      </view>
    </view>

    <view class="btn-area">
      <button class="btn_class" @tap="handleSubmit">确认签约</button>
    </view>

    <!-- 收款/到店弹窗 -->
    <view v-if="visibility" class="pop_model" @tap="closePopup">
      <view class="pop_main" @tap.stop>
        <view class="pop_title">收取合同金</view>
        <view class="pop_content">请输入收取金额</view>
        <view class="input_close">
          <input
            v-model="amount"
            class="input_pop"
            placeholder="请输入金额"
            type="digit"
          />
          <view class="imgTap" @tap="clearAmount">
            <image
              class="clear-icon"
              src="http://cdn.xiaodingdang1.com/2024/09/04/daec3c54c66f45a8841ab0d36a6a8a3d.png"
              mode="aspectFit"
            />
          </view>
        </view>
        <view class="pop_footer">
          <view class="pop_btn" @tap="closePopup">取消</view>
          <view class="pop_btn fooyer_submit" @tap="handlePopSubmit">确认</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  collectContractPayment,
  confirmArrivedAtStore,
  fetchPackageList,
  fetchSuitesList,
  submitContract,
} from '../../api.js'

const arrowIcon = 'http://cdn.xiaodingdang1.com/2024/09/04/3969c8df6655434ca8abbd5d5ebcdac1.png'

const priceList = [
  { title: '交定金', id: 0 },
  { title: '交合同金', id: 1 },
]

const priceShow = ref(true)
const customerId = ref('')
const contractId = ref('')
const tapId = ref('')
const actualPaymentType = ref(0)
const visibility = ref(false)
const amount = ref('')

const pageList = ref([])
const suitesList = ref([])

const detail = reactive({
  tel: '',
  mealId: -1,
  suiteIndex: -1,
  roomId: '',
  paymentAmount: '',
  unpaidAmount: '',
  otherAmount: '',
  serviceStartDate: '',
  serviceEndDate: '',
  contractDays: '',
  contractSignDate: '',
  momBirthday: '',
  contractNotes: '',
})

const roomMode = ref('single')
const roomAssignments = ref([])
const assignmentSuiteIndexes = ref([])

const currentPackage = computed(() =>
  detail.mealId >= 0 ? pageList.value[detail.mealId] || null : null,
)

const currentSuite = computed(() =>
  detail.suiteIndex >= 0 ? suitesList.value[detail.suiteIndex] || null : null,
)

const roomPathPreview = computed(() =>
  roomAssignments.value.map((a) => a.roomNumber || '?').join(' → '),
)

/**
 * 格式化日期对象为 YYYY-MM-DD 字符串。
 *
 * @param {Date} date 日期对象
 * @returns {string} 格式化后的日期字符串
 */
function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * 在基准日期上加减指定天数。
 *
 * @param {string} dateStr 基准日期（YYYY-MM-DD）
 * @param {number | string} days 天数
 * @param {boolean} isStart 为 true 时向后推算结束日期，为 false 时向前推算开始日期
 * @returns {string} 计算后的日期字符串
 */
function addDaysToDate(dateStr, days, isStart = true) {
  const result = new Date(dateStr.replace(/-/g, '/'))
  if (Number.isNaN(result.getTime())) return ''
  const delta = Number(days) || 0
  result.setDate(result.getDate() + (isStart ? delta : -delta))
  return formatDate(result)
}

/**
 * 计算两个日期之间的间隔天数；相同日期返回 1，开始日期晚于结束日期提示并返回 0。
 *
 * @param {string} date1 开始日期
 * @param {string} date2 结束日期
 * @returns {number} 间隔天数
 */
function getDaysBetween(date1, date2) {
  if (!date1 || !date2) return 0
  const startMs = Date.parse(date1.replace(/-/g, '/'))
  const endMs = Date.parse(date2.replace(/-/g, '/'))
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 0
  if (startMs > endMs) {
    uni.showToast({ title: '请重新选择，开始日期应小于结束日期', icon: 'none', duration: 2000 })
    return 0
  }
  if (startMs === endMs) return 1
  return Math.round((endMs - startMs) / (24 * 60 * 60 * 1000))
}

/**
 * 根据拼房首尾阶段日期重算合同总天数。
 */
function recalcMultiDays() {
  const first = roomAssignments.value[0]
  const last = roomAssignments.value[roomAssignments.value.length - 1]
  if (first?.startDate && last?.endDate) {
    const days = getDaysBetween(first.startDate, last.endDate)
    if (days > 0) {
      detail.contractDays = days
    }
  }
}

/**
 * 加载月子套餐列表。
 */
async function loadPackageList() {
  try {
    const data = await fetchPackageList({ pageSize: 100, pageNum: 1 })
    pageList.value = data
    if (detail.mealId !== -1) {
      const idx = data.findIndex((item) => String(item.packageId) === String(detail.mealId))
      detail.mealId = idx
      if (idx !== -1) {
        await loadSuitesList()
      }
    }
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 加载当前选中套餐对应房型的房号列表。
 */
async function loadSuitesList() {
  const pkg = currentPackage.value
  if (!pkg?.suiteId) return
  try {
    const data = await fetchSuitesList({ suitesId: pkg.suiteId })
    if (!data.length) {
      suitesList.value = [{ roomNumber: '暂无数据', roomId: '-1' }]
    } else {
      suitesList.value = data
      detail.suiteIndex = data.findIndex((item) => String(item.roomId) === String(detail.roomId))
    }
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 选择实收类型（交定金 / 交合同金）。
 *
 * @param {number} id 类型 ID
 */
function selectPaymentType(id) {
  actualPaymentType.value = id
}

/**
 * 选择月子套餐并刷新可选房号。
 *
 * @param {any} e picker change 事件
 */
function handlePackageChange(e) {
  detail.mealId = Number(e.detail.value)
  detail.suiteIndex = -1
  loadSuitesList()
}

/**
 * 选择单房间模式下的签约房号。
 *
 * @param {any} e picker change 事件
 */
function handleSuiteChange(e) {
  detail.suiteIndex = Number(e.detail.value)
}

/**
 * 切换单房间与拼房模式。
 *
 * @param {'single' | 'multi'} mode 目标模式
 */
function switchRoomMode(mode) {
  if (mode === roomMode.value) return
  if (mode === 'multi') {
    const suite = currentSuite.value
    const firstAssignment = {
      roomId: suite ? suite.roomId : '',
      roomNumber: suite ? suite.roomNumber : '',
      startDate: detail.serviceStartDate || '',
      endDate: '',
      sortOrder: 1,
    }
    roomMode.value = 'multi'
    roomAssignments.value = suite ? [firstAssignment] : []
    assignmentSuiteIndexes.value = suite ? [detail.suiteIndex] : []
  } else {
    roomMode.value = 'single'
    roomAssignments.value = []
    assignmentSuiteIndexes.value = []
  }
}

/**
 * 添加一个拼房阶段。
 */
function addRoomAssignment() {
  const last = roomAssignments.value[roomAssignments.value.length - 1]
  roomAssignments.value.push({
    roomId: '',
    roomNumber: '',
    startDate: last ? last.endDate : detail.serviceStartDate || '',
    endDate: '',
    sortOrder: roomAssignments.value.length + 1,
  })
  assignmentSuiteIndexes.value.push(-1)
}

/**
 * 删除指定下标的拼房阶段。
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
 * 选择拼房阶段房号。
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
 * 选择拼房阶段入住日期并同步首段服务开始时间及总天数。
 *
 * @param {number} idx 阶段下标
 * @param {any} e picker change 事件
 */
function handleAssignmentStartChange(idx, e) {
  const val = e.detail.value
  roomAssignments.value[idx].startDate = val
  if (idx === 0) {
    detail.serviceStartDate = val
  }
  recalcMultiDays()
}

/**
 * 选择拼房阶段离开日期并衔接下一阶段开始日期及总天数。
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
    detail.serviceEndDate = val
  }
  recalcMultiDays()
}

/**
 * 处理服务开始时间变更并重算天数。
 *
 * @param {any} e picker change 事件
 */
function handleStartChange(e) {
  detail.serviceStartDate = e.detail.value
  if (detail.serviceEndDate) {
    detail.contractDays = getDaysBetween(e.detail.value, detail.serviceEndDate)
  }
}

/**
 * 处理服务结束时间变更并重算天数。
 *
 * @param {any} e picker change 事件
 */
function handleEndChange(e) {
  detail.serviceEndDate = e.detail.value
  if (detail.serviceStartDate) {
    detail.contractDays = getDaysBetween(detail.serviceStartDate, e.detail.value)
  }
}

/**
 * 根据输入的服务天数反算服务结束日期或开始日期。
 *
 * @param {any} e input 事件
 */
function handleDaysInput(e) {
  const val = e.detail.value
  detail.contractDays = val
  if (!detail.serviceStartDate && !detail.serviceEndDate) {
    uni.showToast({ title: '请输入服务开始或结束时间', icon: 'none', duration: 2000 })
    detail.contractDays = ''
    return
  }
  if (detail.serviceStartDate) {
    detail.serviceEndDate = addDaysToDate(detail.serviceStartDate, val, true)
  } else if (detail.serviceEndDate) {
    detail.serviceStartDate = addDaysToDate(detail.serviceEndDate, val, false)
  }
}

/**
 * 选择签约日期。
 *
 * @param {any} e picker change 事件
 */
function handleSignDateChange(e) {
  detail.contractSignDate = e.detail.value
}

/**
 * 选择宝妈生日。
 *
 * @param {any} e picker change 事件
 */
function handleMomBirthdayChange(e) {
  detail.momBirthday = e.detail.value
}

/**
 * 校验拼房各阶段的房间与日期连续性。
 *
 * @returns {boolean} 是否通过校验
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
      uni.showToast({ title: `第${i + 1}阶段结束须晚于开始`, icon: 'none', duration: 2000 })
      return false
    }
    if (i < assignments.length - 1 && a.endDate !== assignments[i + 1].startDate) {
      uni.showToast({
        title: `第${i + 1}阶段结束须与第${i + 2}阶段开始衔接`,
        icon: 'none',
        duration: 2500,
      })
      return false
    }
  }
  return true
}

/**
 * 校验并提交签约表单，或在存在 tapId 时唤起收款弹窗。
 */
async function handleSubmit() {
  if (tapId.value !== '') {
    visibility.value = true
    return
  }

  const isMulti = roomMode.value === 'multi'
  if (!detail.tel) {
    uni.showToast({ title: '请填写联系方式', icon: 'none', duration: 2000 })
    return
  }
  if (detail.mealId < 0 || !currentPackage.value) {
    uni.showToast({ title: '请选择套餐', icon: 'none', duration: 2000 })
    return
  }
  if (isMulti) {
    if (!validateMultiRoom()) return
  } else if (detail.suiteIndex < 0 || !currentSuite.value || currentSuite.value.roomId === '-1') {
    uni.showToast({ title: '请选择签约房号，若无数据请退出补充', icon: 'none', duration: 2000 })
    return
  }
  if (!detail.serviceStartDate) {
    uni.showToast({ title: '请选择服务开始时间', icon: 'none', duration: 2000 })
    return
  }
  if (!detail.serviceEndDate) {
    uni.showToast({ title: '请选择服务结束时间', icon: 'none', duration: 2000 })
    return
  }

  const param = {
    tel: detail.tel,
    price: currentPackage.value.packagePrice,
    paymentAmount: detail.paymentAmount,
    unpaidAmount: detail.unpaidAmount,
    otherAmount: detail.otherAmount,
    serviceStartDate: detail.serviceStartDate,
    serviceEndDate: detail.serviceEndDate,
    contractDays: detail.contractDays,
    contractSignDate: detail.contractSignDate,
    momBirthday: detail.momBirthday,
    contractNotes: detail.contractNotes,
    actualPaymentType: actualPaymentType.value,
    customerId: customerId.value,
    mealId: currentPackage.value.packageId,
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
    param.roomId = currentSuite.value.roomId
  }

  try {
    await submitContract(param)
    uni.showToast({ title: '签约成功', icon: 'success', duration: 2000 })
    setTimeout(() => {
      uni.navigateBack({ delta: 1 })
    }, 500)
  } catch (err) {
    uni.showToast({ title: err.message || '签约失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 关闭收款弹窗。
 */
function closePopup() {
  visibility.value = false
}

/**
 * 清空收款金额输入。
 */
function clearAmount() {
  amount.value = ''
}

/**
 * 提交弹窗中的到店确认或合同金收款请求。
 */
async function handlePopSubmit() {
  try {
    if (String(tapId.value) === '1') {
      await confirmArrivedAtStore({ customerId: customerId.value })
    } else {
      await collectContractPayment({
        customerContractId: contractId.value,
        amount: amount.value,
      })
    }
    closePopup()
    uni.showToast({ title: '操作成功', icon: 'success', duration: 2000 })
    uni.navigateBack({ delta: 1 })
  } catch (err) {
    closePopup()
    uni.showToast({ title: err.message || '操作失败', icon: 'none', duration: 2000 })
  }
}

onLoad((options) => {
  priceShow.value = !options?.person
  customerId.value = options?.customerId ? String(options.customerId) : ''
  contractId.value = options?.id ? String(options.id) : ''
  tapId.value = options?.tapId ? String(options.tapId) : ''
  detail.tel = options?.tel || ''
  loadPackageList()
})
</script>

<style scoped lang="scss">
page {
  background: #eff6ff;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', Roboto, sans-serif;
}
.main {
  padding: 24rpx 32rpx 200rpx;
  min-height: 100vh;
  background: #eff6ff;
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
.notes-group {
  flex-direction: column;
  align-items: flex-start;
}
.notes-label {
  padding: 4rpx 0 16rpx;
}
.form_con {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.icon {
  color: #ef4444;
  font-size: 28rpx;
  margin-right: 4rpx;
  line-height: 1;
}
.form_label {
  font-size: 28rpx;
  font-weight: 500;
  color: #374151;
}
.form_input {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex: 1;
  margin-left: 24rpx;
}
.price-type-wrap {
  gap: 16rpx;
}
.end-date-wrap {
  gap: 8rpx;
}
.field-input {
  width: 100%;
  height: 44rpx;
  line-height: 44rpx;
  text-align: right;
  font-size: 28rpx;
  color: #111827;
}
.picker {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10rpx;
  font-size: 28rpx;
  color: #111827;
}
.right-icon {
  width: 20rpx;
  height: 20rpx;
}
.group {
  display: flex;
  align-items: center;
}
.group_list {
  display: flex;
  align-items: center;
  margin-left: 24rpx;
}
.group_list:first-child {
  margin-left: 0;
}
.dot {
  width: 28rpx;
  height: 28rpx;
  border-radius: 50%;
  margin-right: 8rpx;
  background: #dce3eb;
  flex-shrink: 0;
}
.dot.active {
  background: #3b82f6;
}
.group-label {
  font-size: 26rpx;
  color: #374151;
  white-space: nowrap;
}
.input_label {
  display: flex;
  align-items: center;
  color: #6b7280;
  font-size: 26rpx;
  margin-right: 16rpx;
}
.days-input {
  text-align: center;
  width: 72rpx;
  height: 44rpx;
  line-height: 44rpx;
  background: #e9f2fb;
  border-radius: 10rpx;
  padding: 0 8rpx;
  margin: 0 6rpx;
  font-size: 26rpx;
  color: #111827;
}
.text_input {
  width: 100%;
  box-sizing: border-box;
}
.notes-textarea {
  width: 100%;
  min-height: 180rpx;
  background: #e9f2fb;
  border-radius: 16rpx;
  padding: 24rpx;
  font-size: 28rpx;
  color: #374151;
  line-height: 1.6;
  box-sizing: border-box;
}
.btn-area {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-top: 1rpx solid rgba(243, 244, 246, 0.8);
  box-shadow: 0 -4rpx 24rpx rgba(0, 87, 189, 0.06);
  z-index: 99;
}
.btn_class {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 100rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  box-shadow: 0 8rpx 20rpx rgba(59, 130, 246, 0.35);
  border: none;
  margin: 0;
}
.btn_class::after {
  border: none;
}
.pop_model {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.45);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pop_main {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 48rpx 40rpx 40rpx;
  width: 80%;
  box-shadow: 0 24rpx 64rpx rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.pop_title {
  font-size: 34rpx;
  font-weight: 700;
  color: #111827;
  width: 100%;
  text-align: center;
  margin-bottom: 12rpx;
}
.pop_content {
  font-size: 28rpx;
  color: #6b7280;
  width: 100%;
  text-align: center;
  margin-bottom: 40rpx;
}
.input_close {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  background: #f3f4f6;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  box-sizing: border-box;
  margin-bottom: 40rpx;
}
.input_pop {
  flex: 1;
  height: 44rpx;
  line-height: 44rpx;
  background: transparent;
  font-size: 30rpx;
  color: #111827;
  text-align: left;
}
.imgTap {
  padding-left: 16rpx;
}
.clear-icon {
  width: 32rpx;
  height: 32rpx;
}
.pop_footer {
  display: flex;
  width: 100%;
  justify-content: space-between;
  gap: 20rpx;
}
.pop_btn {
  flex: 1;
  height: 80rpx;
  border-radius: 100rpx;
  border: 2rpx solid #d1d5db;
  font-size: 28rpx;
  font-weight: 500;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
}
.fooyer_submit {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border: none;
  color: #ffffff;
  box-shadow: 0 6rpx 16rpx rgba(59, 130, 246, 0.3);
}
.room-mode-tabs {
  display: flex;
  background: #f1f5f9;
  border-radius: 20rpx;
  padding: 6rpx;
  gap: 4rpx;
  margin: 20rpx 0 0;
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
  background: #3b82f6;
  color: #ffffff;
  font-weight: 700;
  box-shadow: 0 4rpx 12rpx rgba(59, 130, 246, 0.3);
}
.multi-room-wrap {
  padding-top: 4rpx;
}
.multi-room-row {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  padding: 20rpx 0 16rpx;
  border-bottom: 1rpx solid #f3f4f6;
}
.multi-room-row.row-alt {
  background: rgba(248, 250, 252, 0.7);
  margin: 0 -32rpx;
  padding: 20rpx 32rpx 16rpx;
}
.stage-badge {
  min-width: 68rpx;
  font-size: 20rpx;
  color: #fff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 12rpx;
  text-align: center;
  padding: 6rpx 8rpx;
  font-weight: 600;
  white-space: nowrap;
  margin-top: 8rpx;
  flex-shrink: 0;
}
.multi-room-row-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14rpx;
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
  padding: 14rpx 18rpx;
}
.multi-picker.placeholder {
  color: #9ca3af;
  font-weight: 400;
}
.date-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
}
.date-picker-wrapper {
  flex: 1;
}
.date-picker-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #f0f9ff;
  border: 2rpx solid #bae6fd;
  border-radius: 16rpx;
  padding: 10rpx 8rpx;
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
  font-size: 22rpx;
  font-weight: 600;
  color: #1e40af;
}
.date-picker-view.placeholder .date-picker-val {
  color: #9ca3af;
  font-weight: 400;
}
.date-arrow {
  font-size: 26rpx;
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
  margin-top: 8rpx;
}
.del-icon {
  font-size: 34rpx;
  color: #ef4444;
  line-height: 1;
}
.add-stage-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  margin: 20rpx 0 8rpx;
  padding: 20rpx 0;
  border: 2rpx dashed #93c5fd;
  border-radius: 20rpx;
  background: rgba(239, 246, 255, 0.5);
}
.add-icon {
  font-size: 34rpx;
  color: #3b82f6;
  line-height: 1;
}
.add-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #3b82f6;
}
.room-preview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6rpx;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.06), rgba(99, 102, 241, 0.08));
  border-radius: 16rpx;
  padding: 14rpx 20rpx;
  margin-bottom: 12rpx;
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
</style>
