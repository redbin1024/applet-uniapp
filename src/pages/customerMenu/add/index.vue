<script setup>
import { computed, reactive, ref, shallowRef } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import {
  applyMealTemplate,
  batchCleanMenu,
  batchReplaceMeal,
  cleanCustomerMenu,
  copyMenuByWeekday,
  copyMenuRange,
  createDailyMenu,
  deleteMealTemplate,
  generateMenuFromStandard,
  getMealTemplateList,
  getRoomCustomerList,
  getStandardMenu,
  saveAsMealTemplate,
  updateDailyMenu,
} from '../../../api/customerMenu.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const PREV_ICON = 'http://cdn.xiaodingdang1.com/2025/06/25/75e64c7243c247c9b1edcb23a495f381.png'
const NEXT_ICON = 'http://cdn.xiaodingdang1.com/2025/06/25/edaefae8de0e47faadb5b369ec3c7599.png'
const CLEAN_ICON = 'http://cdn.xiaodingdang1.com/2025/06/26/847b5a77f8d448a5a51dd32da1012772.png'
const CUSTOM_ICON = 'http://cdn.xiaodingdang1.com/2025/06/26/d22457da674b47d4911053210891a325.png'
const STANDARD_ICON = 'http://cdn.xiaodingdang1.com/2025/06/26/15d64f4ecc5149d6a36cb171af9bb528.png'

const listTab = ['全部', '客户餐单']
const weekHeaders = ['日', '一', '二', '三', '四', '五', '六']
const mealFields = [
  { key: 'breakfast', mask: 'BREAKFAST', icon: '🌅', label: '早餐', placeholder: '请输入早餐品名', spacing: 0 },
  { key: 'morningTea', mask: 'MORNING_TEA', icon: '🍵', label: '上午茶', placeholder: '请输入上午茶品名', spacing: 0 },
  { key: 'lunch', mask: 'LUNCH', icon: '☀️', label: '午餐', placeholder: '请输入午餐品名', spacing: 0 },
  { key: 'afternoonTea', mask: 'AFTERNOON_TEA', icon: '🍰', label: '下午茶', placeholder: '请输入下午茶品名', spacing: 0 },
  { key: 'dinner', mask: 'DINNER', icon: '🌙', label: '晚餐', placeholder: '请输入晚餐品名', spacing: 100 },
  { key: 'nightSnack', mask: 'NIGHT_SNACK', icon: '🥛', label: '夜宵', placeholder: '请输入夜宵品名', spacing: 100 },
]
const templateTypeOptions = [
  { value: '', label: '全部' },
  { value: 'DAY', label: '日模板' },
  { value: 'WEEK', label: '周模板' },
  { value: 'MONTH', label: '月模板' },
]

const tabIndex = ref(0)
const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)
const selectedDate = ref('')
const isBatchMode = ref(false)
const selectedDates = ref([])
const myMenuData = shallowRef(null)
const roomList = shallowRef([])

const form = reactive({
  id: '',
  breakfast: '',
  morningTea: '',
  lunch: '',
  afternoonTea: '',
  dinner: '',
  nightSnack: '',
  menuDate: '',
  isStandard: true,
  customerId: '',
  roomNumber: '',
  phone: '',
  customerName: '',
  specialRequirements: '',
})

const modalType = ref('')
const templateList = shallowRef([])
const templateFilterType = ref('')
const templateSearchName = ref('')
const selectedTemplate = shallowRef(null)

const saveTemplateForm = reactive({
  templateName: '',
  templateType: 'WEEK',
  description: '',
  tags: '',
  startDate: '',
  endDate: '',
})

const applyTemplateForm = reactive({
  startDate: '',
  endDate: '',
  overrideMode: 'OVERWRITE',
  targetCustomerIndex: 0,
})

const batchCopyForm = reactive({
  type: 'range',
  sourceStartDate: '',
  sourceEndDate: '',
  targetStartDate: '',
  sourceDate: '',
  targetEndDate: '',
  overrideMode: 'OVERWRITE',
  fieldMask: ['BREAKFAST', 'MORNING_TEA', 'LUNCH', 'AFTERNOON_TEA', 'DINNER', 'NIGHT_SNACK'],
})

const batchReplaceForm = reactive({
  mealType: 'BREAKFAST',
  content: '',
  createIfMissing: true,
})

const generateCustomerForm = reactive({
  targetCustomerId: '',
  startDate: '',
  endDate: '',
  overrideMode: 'OVERWRITE',
})

const applyCustomerOptions = computed(() => [
  { customerName: '全店标准餐单（不指定客户）', customerId: '' },
  ...roomList.value,
])

const daysArray = computed(() => buildCalendarDays(currentYear.value, currentMonth.value))

/** 格式化日期为 YYYY-MM-DD 字符串 */
function formatDateStr(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** 根据年月构建包含上月和下月补齐的 42 格日历数组 */
function buildCalendarDays(year, month) {
  const days = []
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const startWeekDay = firstDay.getDay()
  const totalDays = lastDay.getDate()
  const today = new Date()
  const todayStr = formatDateStr(today.getFullYear(), today.getMonth() + 1, today.getDate())

  const prevMonthDays = new Date(year, month - 1, 0).getDate()
  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  for (let i = startWeekDay - 1; i >= 0; i--) {
    const fullDate = formatDateStr(prevYear, prevMonth, prevMonthDays - i)
    days.push({
      day: prevMonthDays - i,
      isCurrentMonth: false,
      isToday: fullDate === todayStr,
      fullDate,
      isSelected: isBatchMode.value ? selectedDates.value.includes(fullDate) : fullDate === selectedDate.value,
    })
  }

  for (let i = 1; i <= totalDays; i++) {
    const fullDate = formatDateStr(year, month, i)
    days.push({
      day: i,
      isCurrentMonth: true,
      isToday: fullDate === todayStr,
      fullDate,
      isSelected: isBatchMode.value ? selectedDates.value.includes(fullDate) : fullDate === selectedDate.value,
    })
  }

  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear = month === 12 ? year + 1 : year
  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    const fullDate = formatDateStr(nextYear, nextMonth, i)
    days.push({
      day: i,
      isCurrentMonth: false,
      isToday: fullDate === todayStr,
      fullDate,
      isSelected: isBatchMode.value ? selectedDates.value.includes(fullDate) : fullDate === selectedDate.value,
    })
  }
  return days
}

/** 初始化今日日期及各弹窗默认时间范围 */
function initDate() {
  const now = new Date()
  currentYear.value = now.getFullYear()
  currentMonth.value = now.getMonth() + 1
  const dateStr = formatDateStr(currentYear.value, currentMonth.value, now.getDate())
  selectedDate.value = dateStr
  form.menuDate = dateStr
  saveTemplateForm.startDate = dateStr
  saveTemplateForm.endDate = dateStr
  applyTemplateForm.startDate = dateStr
  applyTemplateForm.endDate = dateStr
  batchCopyForm.sourceStartDate = dateStr
  batchCopyForm.sourceEndDate = dateStr
  batchCopyForm.targetStartDate = dateStr
  batchCopyForm.sourceDate = dateStr
  batchCopyForm.targetEndDate = dateStr
  generateCustomerForm.startDate = dateStr
  generateCustomerForm.endDate = dateStr
}

/** 加载指定日期的全店标准餐单 */
async function loadStandardMenu(date) {
  try {
    const menu = await getStandardMenu(date)
    myMenuData.value = menu
    form.id = menu?.id || ''
    form.breakfast = menu?.breakfast || ''
    form.morningTea = menu?.morningTea || ''
    form.lunch = menu?.lunch || ''
    form.afternoonTea = menu?.afternoonTea || ''
    form.dinner = menu?.dinner || ''
    form.nightSnack = menu?.nightSnack || ''
    form.menuDate = date
    form.isStandard = true
  } catch (err) {
    showFeedback(err?.message || '获取标准餐单失败')
  }
}

/** 加载指定日期的入住宝妈及餐单状态列表 */
async function loadRoomCustomer(date) {
  try {
    roomList.value = await getRoomCustomerList(date)
  } catch (err) {
    showFeedback(err?.message || '获取入住客户列表失败')
  }
}

/** 加载餐单模板库列表 */
async function loadTemplateList() {
  try {
    const params = {}
    if (templateFilterType.value) params.templateType = templateFilterType.value
    if (templateSearchName.value.trim()) params.templateName = templateSearchName.value.trim()
    templateList.value = await getMealTemplateList(params)
  } catch (err) {
    showFeedback(err?.message || '获取模板列表失败')
  }
}

const saveMenuTask = useTask(async () => {
  const isUpdate = Boolean(myMenuData.value)
  if (isUpdate) {
    await updateDailyMenu({ ...form })
  } else {
    await createDailyMenu({ ...form })
  }
  showFeedback(isUpdate ? '修改成功' : '新增成功', { icon: 'success' })
  await loadStandardMenu(selectedDate.value)
})

const saveTemplateTask = useTask(async () => {
  if (!saveTemplateForm.templateName.trim()) {
    showFeedback('请输入模板名称')
    return
  }
  const tags = saveTemplateForm.tags
    ? saveTemplateForm.tags.split(/[,，]/).map(item => item.trim()).filter(Boolean)
    : []
  await saveAsMealTemplate({
    templateName: saveTemplateForm.templateName.trim(),
    templateType: saveTemplateForm.templateType,
    description: saveTemplateForm.description,
    tags,
    startDate: saveTemplateForm.startDate,
    endDate: saveTemplateForm.endDate,
    sourceCustomerId: null,
  })
  showFeedback('模板保存成功', { icon: 'success' })
  closeModal()
})

const applyTemplateTask = useTask(async () => {
  if (!applyTemplateForm.startDate || !applyTemplateForm.endDate) {
    showFeedback('请选择日期范围')
    return
  }
  const selectedCustomer = applyCustomerOptions.value[applyTemplateForm.targetCustomerIndex]
  const res = await applyMealTemplate({
    templateId: selectedTemplate.value.templateId,
    startDate: applyTemplateForm.startDate,
    endDate: applyTemplateForm.endDate,
    overrideMode: applyTemplateForm.overrideMode,
    targetCustomerId: selectedCustomer?.customerId || null,
  })
  showFeedback(`套用成功，写入 ${res.data ?? 0} 条餐单`, { icon: 'success' })
  closeModal()
  await loadStandardMenu(selectedDate.value)
})

const batchCopyTask = useTask(async () => {
  if (batchCopyForm.type === 'range') {
    const res = await copyMenuRange({
      sourceStartDate: batchCopyForm.sourceStartDate,
      sourceEndDate: batchCopyForm.sourceEndDate,
      targetStartDate: batchCopyForm.targetStartDate,
      sourceCustomerId: null,
      targetCustomerId: null,
      overrideMode: batchCopyForm.overrideMode,
      fieldMask: batchCopyForm.fieldMask.length === 6 ? null : batchCopyForm.fieldMask,
    })
    showFeedback(`复制成功，写入 ${res.data ?? 0} 条`, { icon: 'success' })
  } else {
    const res = await copyMenuByWeekday({
      sourceDate: batchCopyForm.sourceDate,
      targetStartDate: batchCopyForm.targetStartDate,
      targetEndDate: batchCopyForm.targetEndDate,
      sourceCustomerId: null,
      targetCustomerId: null,
      overrideMode: batchCopyForm.overrideMode,
    })
    showFeedback(`星期复制成功，写入 ${res.data ?? 0} 条`, { icon: 'success' })
  }
  isBatchMode.value = false
  selectedDates.value = []
  closeModal()
  await loadStandardMenu(selectedDate.value)
})

const batchReplaceTask = useTask(async () => {
  if (!selectedDates.value.length) {
    showFeedback('请先选择要替换的日期')
    return
  }
  const res = await batchReplaceMeal({
    dates: selectedDates.value,
    customerId: null,
    mealType: batchReplaceForm.mealType,
    content: batchReplaceForm.content,
    createIfMissing: batchReplaceForm.createIfMissing,
  })
  showFeedback(`替换成功，受影响 ${res.data ?? 0} 条`, { icon: 'success' })
  isBatchMode.value = false
  selectedDates.value = []
  closeModal()
  await loadStandardMenu(selectedDate.value)
})

const generateCustomerTask = useTask(async () => {
  if (!generateCustomerForm.targetCustomerId) {
    showFeedback('客户ID不能为空')
    return
  }
  const res = await generateMenuFromStandard({
    targetCustomerId: generateCustomerForm.targetCustomerId,
    startDate: generateCustomerForm.startDate,
    endDate: generateCustomerForm.endDate,
    overrideMode: generateCustomerForm.overrideMode,
  })
  showFeedback(`生成成功，创建 ${res.data ?? 0} 条定制餐单`, { icon: 'success' })
  closeModal()
  await loadRoomCustomer(selectedDate.value)
})

onLoad(() => {
  initDate()
})

onShow(() => {
  if (tabIndex.value === 0) {
    loadStandardMenu(selectedDate.value)
  } else {
    loadRoomCustomer(selectedDate.value)
  }
})

/** 切换到上一月 */
function prevMonth() {
  if (currentMonth.value === 1) {
    currentYear.value -= 1
    currentMonth.value = 12
  } else {
    currentMonth.value -= 1
  }
}

/** 切换到下一月 */
function nextMonth() {
  if (currentMonth.value === 12) {
    currentYear.value += 1
    currentMonth.value = 1
  } else {
    currentMonth.value += 1
  }
}

/** 处理日历中某一天被点击（单选或批量多选） */
function handleDayTap(fullDate) {
  if (isBatchMode.value) {
    const next = [...selectedDates.value]
    const idx = next.indexOf(fullDate)
    if (idx > -1) {
      next.splice(idx, 1)
    } else {
      next.push(fullDate)
    }
    selectedDates.value = next
    return
  }
  selectedDate.value = fullDate
  form.menuDate = fullDate
  if (tabIndex.value === 0) {
    loadStandardMenu(fullDate)
  } else {
    loadRoomCustomer(fullDate)
  }
}

/** 切换顶部“全部”与“客户餐单”标签页 */
function switchTab(index) {
  tabIndex.value = index
  isBatchMode.value = false
  selectedDates.value = []
  if (index === 0) {
    loadStandardMenu(selectedDate.value)
  } else {
    loadRoomCustomer(selectedDate.value)
  }
}

/** 开启或退出日历批量多选模式 */
function toggleBatchMode() {
  isBatchMode.value = !isBatchMode.value
  selectedDates.value = isBatchMode.value ? [selectedDate.value] : []
}

/** 计算当前已选日期范围的起止日期 */
function getSelectedDateRange() {
  if (selectedDates.value.length) {
    const sorted = [...selectedDates.value].sort((a, b) => a.localeCompare(b))
    return { start: sorted[0], end: sorted[sorted.length - 1] }
  }
  return { start: selectedDate.value, end: selectedDate.value }
}

/** 打开指定类型的毛玻璃业务弹窗 */
function openModal(type) {
  modalType.value = type
  if (type === 'templateList') {
    loadTemplateList()
  } else if (type === 'batchCopy') {
    const { start, end } = getSelectedDateRange()
    batchCopyForm.sourceStartDate = start
    batchCopyForm.sourceEndDate = end
    batchCopyForm.sourceDate = start
  } else if (type === 'saveAsTemplate') {
    const { start, end } = getSelectedDateRange()
    saveTemplateForm.startDate = start
    saveTemplateForm.endDate = end
  }
}

/** 关闭当前业务弹窗 */
function closeModal() {
  modalType.value = ''
}

/** 搜索餐单模板列表 */
function onTemplateSearchInput(event) {
  templateSearchName.value = event.detail.value
  loadTemplateList()
}

/** 按模板周期类型筛选模板列表 */
function filterTemplateType(type) {
  templateFilterType.value = type
  loadTemplateList()
}

/** 二次确认并删除指定自建餐单模板 */
function confirmDeleteTemplate(item) {
  uni.showModal({
    title: '删除模板',
    content: `确定要删除模板《${item.templateName}》吗？`,
    confirmColor: '#FF4D4F',
    success: async ({ confirm }) => {
      if (!confirm) return
      try {
        await deleteMealTemplate(item.templateId)
        showFeedback('删除成功', { icon: 'success' })
        await loadTemplateList()
      } catch (err) {
        showFeedback(err?.message || '删除模板失败')
      }
    },
  })
}

/** 打开套用模板配置弹窗并准备客户选项 */
async function openApplyTemplateModal(item) {
  selectedTemplate.value = item
  const { start, end } = getSelectedDateRange()
  applyTemplateForm.startDate = start
  applyTemplateForm.endDate = end
  applyTemplateForm.targetCustomerIndex = 0
  if (!roomList.value.length) {
    await loadRoomCustomer(selectedDate.value)
  }
  modalType.value = 'applyTemplate'
}

/** 切换批量复制中的餐次掩码选中状态 */
function toggleFieldMask(mask) {
  const next = [...batchCopyForm.fieldMask]
  const idx = next.indexOf(mask)
  if (idx > -1) {
    next.splice(idx, 1)
  } else {
    next.push(mask)
  }
  batchCopyForm.fieldMask = next
}

/** 批量清空所选日期的标准餐单 */
function confirmBatchClean() {
  if (!selectedDates.value.length) {
    showFeedback('请先选择要清空的日期')
    return
  }
  uni.showModal({
    title: '批量清空',
    content: `确定要清空已选择的 ${selectedDates.value.length} 天的餐单吗？`,
    confirmColor: '#FF4D4F',
    success: async ({ confirm }) => {
      if (!confirm) return
      try {
        const res = await batchCleanMenu({
          dates: selectedDates.value,
          customerId: null,
        })
        showFeedback(`清空成功，删除 ${res.data ?? 0} 条`, { icon: 'success' })
        isBatchMode.value = false
        selectedDates.value = []
        await loadStandardMenu(selectedDate.value)
      } catch (err) {
        showFeedback(err?.message || '批量清空失败')
      }
    },
  })
}

/** 跳转到单个客户的个性化餐单编辑页面 */
function goCustomerMenuSave(item) {
  uni.navigateTo({
    url: `/pages/customerMenu/save/index?customerId=${item.customerId}&date=${selectedDate.value}&roomNumber=${item.roomNumber || ''}`,
  })
}

/** 清空单个客户当天的个性化餐单 */
function confirmCleanCustomerMenu(customerId) {
  uni.showModal({
    title: '提示',
    content: '确定要清空该客户这天的餐单吗?',
    confirmColor: '#3F6FFF',
    success: async ({ confirm }) => {
      if (!confirm) return
      try {
        await cleanCustomerMenu(customerId, selectedDate.value)
        showFeedback('清空成功', { icon: 'success' })
        await loadRoomCustomer(selectedDate.value)
      } catch (err) {
        showFeedback(err?.message || '清空失败')
      }
    },
  })
}

/** 打开一键从标准餐单生成客户餐单弹窗 */
function openGenerateCustomerModal(customerId) {
  generateCustomerForm.targetCustomerId = customerId
  generateCustomerForm.startDate = selectedDate.value
  generateCustomerForm.endDate = selectedDate.value
  modalType.value = 'generateCustomer'
}

/** 格式化模板周期标签文本 */
function formatTemplateType(type) {
  if (type === 'DAY') return '日'
  if (type === 'WEEK') return '周'
  return '月'
}

/** 切换另存为模板时的周期类型 */
function onSaveTemplateTypeChange(event) {
  saveTemplateForm.templateType = event.detail.value
}

/** 切换批量替换时是否自动创建空记录 */
function onCreateIfMissingChange(event) {
  batchReplaceForm.createIfMissing = Boolean(event.detail.value?.length)
}
</script>

<template>
  <page-meta :page-style="modalType ? 'overflow: hidden;' : ''" />
  <view class="mainss">
    <!-- 顶部切换与月份导航 -->
    <view class="headss">
      <view class="head-tab">
        <view
          v-for="(item, idx) in listTab"
          :key="item"
          :class="idx === tabIndex ? 'activeTab' : 'head-tab1'"
          @tap="switchTab(idx)"
        >
          {{ item }}
        </view>
      </view>
      <view class="head-time">
        <view class="head-time1" @tap="prevMonth">
          <image :src="PREV_ICON" class="month-arrow" />
        </view>
        <view class="head-time2">
          <text>{{ currentYear }}年{{ currentMonth }}月</text>
        </view>
        <view class="head-time1" @tap="nextMonth">
          <image :src="NEXT_ICON" class="month-arrow" />
        </view>
      </view>
    </view>

    <!-- 标准餐单快捷操作 -->
    <view v-if="tabIndex === 0" class="quick-actions">
      <view class="action-btn-item btn-secondary" @tap="openModal('templateList')">
        <text>模板库</text>
      </view>
      <view class="action-btn-item btn-secondary" @tap="openModal('saveAsTemplate')">
        <text>另存模板</text>
      </view>
      <view
        class="action-btn-item"
        :class="isBatchMode ? 'btn-primary-active' : 'btn-secondary'"
        @tap="toggleBatchMode"
      >
        <text>{{ isBatchMode ? '退出批量' : '批量操作' }}</text>
      </view>
    </view>

    <!-- 日历卡片 -->
    <view class="calendar-container" :class="{ 'calendar-batch-mode': isBatchMode }">
      <view class="week-header">
        <view v-for="dayName in weekHeaders" :key="dayName">{{ dayName }}</view>
      </view>
      <view class="days-grid">
        <view
          v-for="item in daysArray"
          :key="item.fullDate"
          class="day-cell"
          :class="{
            'other-month': !item.isCurrentMonth,
            today: item.isToday,
            selected: item.isSelected,
          }"
          @tap="handleDayTap(item.fullDate)"
        >
          <view class="day-num">{{ item.day }}</view>
          <view v-if="isBatchMode && item.isSelected" class="batch-select-badge">✓</view>
        </view>
      </view>
    </view>

    <!-- 批量模式引导提示 -->
    <view v-if="isBatchMode && tabIndex === 0" class="batch-guide-card">
      <view class="guide-title">💡 批量编辑模式中</view>
      <view class="guide-desc">
        请在上方日历中点击选择多个日期（已选 <text class="highlight">{{ selectedDates.length }}</text> 天），然后使用页面底部的批量操作工具。
      </view>
    </view>

    <!-- 标准餐单 6 餐次编辑 -->
    <view v-if="tabIndex === 0 && !isBatchMode" class="mealTypeList">
      <view v-for="meal in mealFields" :key="meal.key" class="mealType">
        <view class="mealType1">
          <view class="mealType-1">{{ meal.icon }}</view>
          <view class="mealType-2">{{ meal.label }}</view>
        </view>
        <view class="mealType-3">
          <textarea
            v-model="form[meal.key]"
            :auto-height="true"
            :hold-keyboard="true"
            :cursor-spacing="meal.spacing"
            :placeholder="meal.placeholder"
            class="textarea"
          />
        </view>
      </view>
      <view class="black" />
    </view>

    <!-- 客户餐单列表 -->
    <view v-if="tabIndex === 1" class="customer-list">
      <view class="customer-list1">
        <view class="hue2">
          <view class="hue" />
          <view class="huetitle">定制餐单</view>
        </view>
        <view class="hue2">
          <view class="hue1" />
          <view class="huetitle">会所餐单</view>
        </view>
      </view>

      <view v-if="roomList.length" class="customer-list3">
        <view v-for="item in roomList" :key="item.customerId" class="customer-card-wrap">
          <view
            v-if="item.status === 0"
            class="card-quick-gen"
            @tap.stop="openGenerateCustomerModal(item.customerId)"
          >
            一键生成
          </view>
          <view
            :class="item.status === 1 ? 'customer-list2' : 'customer-list2-1'"
            @tap="goCustomerMenuSave(item)"
          >
            <view :class="item.status === 1 ? 'numss' : 'numss-1'">{{ item.roomNumber }}</view>
            <view :class="item.status === 1 ? 'customer-list4' : 'customer-list5'">
              <view class="status-icon-row">
                <view v-if="item.status === 1" class="icon-group">
                  <image
                    :src="CLEAN_ICON"
                    class="status-icon icon-gap"
                    @tap.stop="confirmCleanCustomerMenu(item.customerId)"
                  />
                  <image :src="CUSTOM_ICON" class="status-icon" />
                </view>
                <view v-else>
                  <image :src="STANDARD_ICON" class="status-icon" />
                </view>
              </view>
              <view :class="item.status === 1 ? 'customer-list4-1' : 'customer-list4-1-1'">
                {{ item.customerName || '--' }}
              </view>
              <view :class="item.status === 1 ? 'customer-list4-2' : 'customer-list4-2-2'">
                {{ item.startDate || '--' }}
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="template-empty">当天暂无入住客户</view>
      <view class="black" />
    </view>

    <!-- 底部操作栏 -->
    <view v-if="tabIndex === 0 && !isBatchMode" class="bottomSave" @tap="saveMenuTask.run()">
      <view class="save">{{ saveMenuTask.pending.value ? '保存中...' : '保存当前餐单' }}</view>
    </view>
    <view v-if="isBatchMode" class="bottomSave batch-toolbar">
      <view class="batch-btn btn-action-copy" @tap="openModal('batchCopy')">📦 批量复制</view>
      <view class="batch-btn btn-action-replace" @tap="openModal('batchReplace')">✏️ 批量修改</view>
      <view class="batch-btn btn-action-clean" @tap="confirmBatchClean">🗑 批量清空</view>
    </view>

    <!-- 毛玻璃弹窗系统 -->
    <view v-if="modalType" class="glass-modal-mask" @tap="closeModal">
      <!-- A. 模板库 -->
      <view v-if="modalType === 'templateList'" class="glass-modal-content modal-large" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">餐单模板库</text>
          <view class="modal-close" @tap="closeModal">×</view>
        </view>
        <view class="search-section">
          <input
            type="text"
            class="modal-input"
            placeholder="🔍 搜索模板名称"
            :value="templateSearchName"
            @input="onTemplateSearchInput"
          />
          <view class="type-filters">
            <view
              v-for="opt in templateTypeOptions"
              :key="opt.value"
              class="filter-tag"
              :class="{ 'filter-active': templateFilterType === opt.value }"
              @tap="filterTemplateType(opt.value)"
            >
              {{ opt.label }}
            </view>
          </view>
        </view>
        <scroll-view scroll-y class="modal-list-scroll">
          <view v-if="!templateList.length" class="template-empty">
            <text>📭 暂无相关模板，可点击上方「另存模板」创建</text>
          </view>
          <view v-for="item in templateList" :key="item.templateId" class="template-card">
            <view class="card-top">
              <view class="card-name-row">
                <text class="template-name">{{ item.templateName }}</text>
                <view v-if="item.isPreset" class="preset-tag">平台</view>
                <view v-else class="custom-tag">自建</view>
              </view>
              <text class="template-type-badge">
                {{ formatTemplateType(item.templateType) }}模板 ({{ item.cycleLength }}天)
              </text>
            </view>
            <view v-if="item.description" class="template-desc">{{ item.description }}</view>
            <view v-if="item.tags?.length" class="template-tags-row">
              <text v-for="tag in item.tags" :key="tag" class="tag-item">#{{ tag }}</text>
            </view>
            <view class="card-bottom">
              <text class="use-count">🔥 已使用 {{ item.useCount || 0 }} 次</text>
              <view class="card-actions">
                <view v-if="!item.isPreset" class="action-item delete-action" @tap.stop="confirmDeleteTemplate(item)">
                  删除
                </view>
                <view class="action-item apply-action" @tap.stop="openApplyTemplateModal(item)">
                  套用模板
                </view>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- B. 另存为模板 -->
      <view v-if="modalType === 'saveAsTemplate'" class="glass-modal-content" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">另存当前餐单为模板</text>
          <view class="modal-close" @tap="closeModal">×</view>
        </view>
        <view class="modal-form">
          <view class="form-row">
            <text class="form-label">模板名称 <text class="required">*</text></text>
            <input v-model="saveTemplateForm.templateName" type="text" class="modal-input" placeholder="输入模板名称 (≤100字)" />
          </view>
          <view class="form-row">
            <text class="form-label">模板类型</text>
            <radio-group class="form-radio-group" @change="onSaveTemplateTypeChange">
              <label class="radio-label"><radio value="DAY" :checked="saveTemplateForm.templateType === 'DAY'" /> 日</label>
              <label class="radio-label"><radio value="WEEK" :checked="saveTemplateForm.templateType === 'WEEK'" /> 周</label>
              <label class="radio-label"><radio value="MONTH" :checked="saveTemplateForm.templateType === 'MONTH'" /> 月</label>
            </radio-group>
          </view>
          <view class="form-row">
            <text class="form-label">模板标签</text>
            <input v-model="saveTemplateForm.tags" type="text" class="modal-input" placeholder="输入标签，用逗号分隔，如: 顺产,催乳" />
          </view>
          <view class="form-row">
            <text class="form-label">说明描述</text>
            <textarea v-model="saveTemplateForm.description" class="modal-textarea" placeholder="请输入模板描述 (≤500字)" />
          </view>
          <view class="form-row">
            <text class="form-label">数据来源时间段 <text class="required">*</text></text>
            <view class="range-pickers">
              <picker mode="date" :value="saveTemplateForm.startDate" @change="e => (saveTemplateForm.startDate = e.detail.value)">
                <view class="date-pick-box">{{ saveTemplateForm.startDate }}</view>
              </picker>
              <text class="range-split">至</text>
              <picker mode="date" :value="saveTemplateForm.endDate" @change="e => (saveTemplateForm.endDate = e.detail.value)">
                <view class="date-pick-box">{{ saveTemplateForm.endDate }}</view>
              </picker>
            </view>
          </view>
          <view class="modal-footer-btns">
            <view class="modal-btn btn-cancel" @tap="closeModal">取消</view>
            <view class="modal-btn btn-submit" @tap="saveTemplateTask.run()">
              {{ saveTemplateTask.pending.value ? '保存中...' : '确定保存' }}
            </view>
          </view>
        </view>
      </view>

      <!-- C. 套用模板 -->
      <view v-if="modalType === 'applyTemplate'" class="glass-modal-content" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">套用模板《{{ selectedTemplate?.templateName }}》</text>
          <view class="modal-close" @tap="closeModal">×</view>
        </view>
        <view class="modal-form">
          <view class="form-row">
            <text class="form-label">目标客户</text>
            <picker
              mode="selector"
              :value="applyTemplateForm.targetCustomerIndex"
              :range="applyCustomerOptions"
              range-key="customerName"
              @change="e => (applyTemplateForm.targetCustomerIndex = Number(e.detail.value))"
            >
              <view class="date-pick-box select-picker-box">
                {{ applyCustomerOptions[applyTemplateForm.targetCustomerIndex]?.customerName }}
              </view>
            </picker>
          </view>
          <view class="form-row">
            <text class="form-label">套用日期范围 <text class="required">*</text></text>
            <view class="range-pickers">
              <picker mode="date" :value="applyTemplateForm.startDate" @change="e => (applyTemplateForm.startDate = e.detail.value)">
                <view class="date-pick-box">{{ applyTemplateForm.startDate }}</view>
              </picker>
              <text class="range-split">至</text>
              <picker mode="date" :value="applyTemplateForm.endDate" @change="e => (applyTemplateForm.endDate = e.detail.value)">
                <view class="date-pick-box">{{ applyTemplateForm.endDate }}</view>
              </picker>
            </view>
          </view>
          <view class="modal-footer-btns">
            <view class="modal-btn btn-cancel" @tap="openModal('templateList')">返回</view>
            <view class="modal-btn btn-submit" @tap="applyTemplateTask.run()">
              {{ applyTemplateTask.pending.value ? '套用中...' : '开始套用' }}
            </view>
          </view>
        </view>
      </view>

      <!-- D. 批量复制 -->
      <view v-if="modalType === 'batchCopy'" class="glass-modal-content" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">批量复制餐单</text>
          <view class="modal-close" @tap="closeModal">×</view>
        </view>
        <view class="modal-form">
          <view class="copy-type-tabs">
            <view
              class="copy-tab-btn"
              :class="{ 'copy-tab-active': batchCopyForm.type === 'range' }"
              @tap="batchCopyForm.type = 'range'"
            >
              范围段复制
            </view>
            <view
              class="copy-tab-btn"
              :class="{ 'copy-tab-active': batchCopyForm.type === 'weekday' }"
              @tap="batchCopyForm.type = 'weekday'"
            >
              按星期复制
            </view>
          </view>

          <view v-if="batchCopyForm.type === 'range'" class="modal-form">
            <view class="form-row">
              <text class="form-label">源日期范围 <text class="required">*</text></text>
              <view class="range-pickers">
                <picker mode="date" :value="batchCopyForm.sourceStartDate" @change="e => (batchCopyForm.sourceStartDate = e.detail.value)">
                  <view class="date-pick-box">{{ batchCopyForm.sourceStartDate }}</view>
                </picker>
                <text class="range-split">至</text>
                <picker mode="date" :value="batchCopyForm.sourceEndDate" @change="e => (batchCopyForm.sourceEndDate = e.detail.value)">
                  <view class="date-pick-box">{{ batchCopyForm.sourceEndDate }}</view>
                </picker>
              </view>
            </view>
            <view class="form-row">
              <text class="form-label">目标起始日期 <text class="required">*</text></text>
              <picker mode="date" :value="batchCopyForm.targetStartDate" @change="e => (batchCopyForm.targetStartDate = e.detail.value)">
                <view class="date-pick-box">{{ batchCopyForm.targetStartDate }}</view>
              </picker>
              <text class="tip-msg">后端自动算得结束日期为天数相同区间</text>
            </view>
            <view class="form-row">
              <text class="form-label">复制的餐次 (默认全复制)</text>
              <view class="field-mask-group">
                <view
                  v-for="meal in mealFields"
                  :key="meal.mask"
                  class="mask-chip"
                  :class="{ 'mask-chip-active': batchCopyForm.fieldMask.includes(meal.mask) }"
                  @tap="toggleFieldMask(meal.mask)"
                >
                  {{ meal.label }}
                </view>
              </view>
            </view>
          </view>

          <view v-else class="modal-form">
            <view class="form-row">
              <text class="form-label">源日期 <text class="required">*</text></text>
              <picker mode="date" :value="batchCopyForm.sourceDate" @change="e => (batchCopyForm.sourceDate = e.detail.value)">
                <view class="date-pick-box">{{ batchCopyForm.sourceDate }}</view>
              </picker>
            </view>
            <view class="form-row">
              <text class="form-label">目标范围 <text class="required">*</text></text>
              <view class="range-pickers">
                <picker mode="date" :value="batchCopyForm.targetStartDate" @change="e => (batchCopyForm.targetStartDate = e.detail.value)">
                  <view class="date-pick-box">{{ batchCopyForm.targetStartDate }}</view>
                </picker>
                <text class="range-split">至</text>
                <picker mode="date" :value="batchCopyForm.targetEndDate" @change="e => (batchCopyForm.targetEndDate = e.detail.value)">
                  <view class="date-pick-box">{{ batchCopyForm.targetEndDate }}</view>
                </picker>
              </view>
            </view>
          </view>

          <view class="modal-footer-btns">
            <view class="modal-btn btn-cancel" @tap="closeModal">取消</view>
            <view class="modal-btn btn-submit" @tap="batchCopyTask.run()">
              {{ batchCopyTask.pending.value ? '复制中...' : '确定复制' }}
            </view>
          </view>
        </view>
      </view>

      <!-- E. 批量修改特定餐次 -->
      <view v-if="modalType === 'batchReplace'" class="glass-modal-content" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">批量修改特定餐次 (已选{{ selectedDates.length }}天)</text>
          <view class="modal-close" @tap="closeModal">×</view>
        </view>
        <view class="modal-form">
          <view class="form-row">
            <text class="form-label">选择替换的餐次 <text class="required">*</text></text>
            <view class="field-mask-group">
              <view
                v-for="meal in mealFields"
                :key="meal.mask"
                class="mask-chip"
                :class="{ 'mask-chip-active': batchReplaceForm.mealType === meal.mask }"
                @tap="batchReplaceForm.mealType = meal.mask"
              >
                {{ meal.label }}
              </view>
            </view>
          </view>
          <view class="form-row">
            <text class="form-label">替换内容</text>
            <textarea v-model="batchReplaceForm.content" class="modal-textarea" placeholder="输入新的餐品品名 (留空代表清空该餐)" />
          </view>
          <view class="form-row">
            <checkbox-group @change="onCreateIfMissingChange">
              <label class="checkbox-row-label">
                <checkbox value="true" :checked="batchReplaceForm.createIfMissing" />
                若日期没有餐单记录，则自动先建空记录
              </label>
            </checkbox-group>
          </view>
          <view class="modal-footer-btns">
            <view class="modal-btn btn-cancel" @tap="closeModal">取消</view>
            <view class="modal-btn btn-submit" @tap="batchReplaceTask.run()">
              {{ batchReplaceTask.pending.value ? '修改中...' : '确定修改' }}
            </view>
          </view>
        </view>
      </view>

      <!-- F. 一键生成客户餐单 -->
      <view v-if="modalType === 'generateCustomer'" class="glass-modal-content" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">一键从标准餐单生成客户餐单</text>
          <view class="modal-close" @tap="closeModal">×</view>
        </view>
        <view class="modal-form">
          <view class="form-row">
            <text class="form-label">生成时间范围 <text class="required">*</text></text>
            <view class="range-pickers">
              <picker mode="date" :value="generateCustomerForm.startDate" @change="e => (generateCustomerForm.startDate = e.detail.value)">
                <view class="date-pick-box">{{ generateCustomerForm.startDate }}</view>
              </picker>
              <text class="range-split">至</text>
              <picker mode="date" :value="generateCustomerForm.endDate" @change="e => (generateCustomerForm.endDate = e.detail.value)">
                <view class="date-pick-box">{{ generateCustomerForm.endDate }}</view>
              </picker>
            </view>
          </view>
          <view class="modal-footer-btns">
            <view class="modal-btn btn-cancel" @tap="closeModal">取消</view>
            <view class="modal-btn btn-submit" @tap="generateCustomerTask.run()">
              {{ generateCustomerTask.pending.value ? '生成中...' : '确定生成' }}
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.mainss {
  background: linear-gradient(135deg, #f0f6ff 0%, #fcf5ed 100%);
  padding: 24rpx;
  min-height: 100vh;
  box-sizing: border-box;
}

.headss {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.head-tab {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  padding: 6rpx;
}

.activeTab {
  width: 140rpx;
  height: 64rpx;
  background: linear-gradient(135deg, #4a78ff, #3f6fff);
  color: #ffffff;
  border-radius: 36rpx;
  text-align: center;
  line-height: 64rpx;
  font-weight: bold;
  font-size: 24rpx;
  box-shadow: 0 6rpx 16rpx rgba(63, 111, 255, 0.25);
}

.head-tab1 {
  width: 140rpx;
  height: 64rpx;
  color: #5a647a;
  text-align: center;
  line-height: 64rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.head-time {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  border-radius: 40rpx;
  padding: 6rpx;
}

.head-time1 {
  background: rgba(74, 120, 255, 0.08);
  width: 64rpx;
  height: 64rpx;
  border-radius: 32rpx;
  display: flex;
  justify-content: center;
  align-items: center;
}

.month-arrow {
  width: 20rpx;
  height: 28rpx;
}

.head-time2 {
  color: #2b303a;
  font-size: 26rpx;
  font-weight: bold;
  padding: 0 24rpx;
}

.quick-actions {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.action-btn-item {
  flex: 1;
  height: 76rpx;
  border-radius: 20rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 24rpx;
  font-weight: 600;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.75);
  color: #3f6fff;
  border: 1rpx solid rgba(63, 111, 255, 0.15);
}

.btn-primary-active {
  background: linear-gradient(135deg, #ff6b6b, #ff4d4f);
  color: #ffffff;
  box-shadow: 0 6rpx 16rpx rgba(255, 77, 79, 0.3);
}

.calendar-container {
  width: 100%;
  padding: 24rpx;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-radius: 32rpx;
  box-shadow: 0 10rpx 40rpx rgba(63, 111, 255, 0.04);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  margin-bottom: 24rpx;
}

.calendar-batch-mode {
  border: 1rpx dashed rgba(255, 77, 79, 0.35);
  background: rgba(255, 241, 240, 0.8);
}

.week-header {
  display: flex;
  justify-content: space-around;
  padding: 10rpx 0 20rpx;
  font-size: 24rpx;
  color: #8a94a6;
  font-weight: 600;
}

.days-grid {
  display: flex;
  flex-wrap: wrap;
}

.day-cell {
  width: 14.28%;
  height: 84rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
  border-radius: 20rpx;
}

.day-num {
  font-size: 26rpx;
  color: #2b303a;
  font-weight: 500;
}

.other-month .day-num {
  color: #c0c8d6;
}

.day-cell.today .day-num {
  color: #3f6fff;
  font-weight: 800;
}

.day-cell.selected {
  background: linear-gradient(135deg, #4f7bff, #3f6fff);
  box-shadow: 0 6rpx 16rpx rgba(63, 111, 255, 0.3);
}

.day-cell.selected .day-num {
  color: #ffffff;
  font-weight: bold;
}

.batch-select-badge {
  position: absolute;
  top: 4rpx;
  right: 4rpx;
  background: #ff4d4f;
  color: #ffffff;
  font-size: 16rpx;
  font-weight: bold;
  width: 24rpx;
  height: 24rpx;
  border-radius: 12rpx;
  display: flex;
  justify-content: center;
  align-items: center;
}

.batch-guide-card {
  background: rgba(255, 77, 79, 0.08);
  border: 1rpx solid rgba(255, 77, 79, 0.15);
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.guide-title {
  font-size: 26rpx;
  font-weight: bold;
  color: #d32f2f;
  margin-bottom: 6rpx;
}

.guide-desc {
  font-size: 22rpx;
  color: #5c6270;
  line-height: 36rpx;
}

.guide-desc .highlight {
  color: #d32f2f;
  font-weight: bold;
  font-size: 26rpx;
}

.mealType {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-radius: 28rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.02);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}

.mealType1 {
  display: flex;
  align-items: center;
  margin-bottom: 18rpx;
}

.mealType-1 {
  width: 52rpx;
  height: 52rpx;
  background: rgba(74, 120, 255, 0.08);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 26rpx;
  font-size: 28rpx;
}

.mealType-2 {
  color: #2b303a;
  font-size: 28rpx;
  font-weight: bold;
  margin-left: 16rpx;
}

.mealType-3 {
  background: rgba(246, 248, 255, 0.6);
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  border: 1rpx solid rgba(63, 111, 255, 0.05);
}

.textarea {
  min-height: 100rpx;
  width: 100%;
  font-size: 26rpx;
  color: #2b303a;
  line-height: 38rpx;
}

.black {
  height: 180rpx;
}

.bottomSave {
  width: 100%;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(15px);
  padding: 20rpx 32rpx calc(28rpx + env(safe-area-inset-bottom));
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 99;
  box-sizing: border-box;
  border-top: 1rpx solid rgba(0, 0, 0, 0.05);
}

.save {
  background: linear-gradient(135deg, #4a78ff, #3f6fff);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: bold;
  height: 88rpx;
  border-radius: 44rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 8rpx 20rpx rgba(63, 111, 255, 0.3);
}

.batch-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
}

.batch-btn {
  flex: 1;
  height: 84rpx;
  border-radius: 42rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 24rpx;
  font-weight: bold;
  color: #ffffff;
}

.btn-action-copy {
  background: linear-gradient(135deg, #3f6fff, #5c87ff);
}

.btn-action-replace {
  background: linear-gradient(135deg, #45b69c, #56cd8b);
}

.btn-action-clean {
  background: linear-gradient(135deg, #ff6b6b, #ff4d4f);
}

.customer-list {
  background: rgba(255, 255, 255, 0.85);
  border-radius: 32rpx;
  padding: 28rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  margin-top: 24rpx;
}

.customer-list1 {
  display: flex;
  justify-content: space-around;
  margin-bottom: 28rpx;
}

.hue {
  width: 20rpx;
  height: 20rpx;
  border-radius: 6rpx;
  background: #3f6fff;
}

.hue1 {
  width: 20rpx;
  height: 20rpx;
  border-radius: 6rpx;
  background: #5acd74;
}

.huetitle {
  color: #2b303a;
  font-size: 24rpx;
  font-weight: bold;
  margin-left: 12rpx;
}

.hue2 {
  display: flex;
  align-items: center;
}

.customer-list3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.customer-card-wrap {
  position: relative;
}

.card-quick-gen {
  position: absolute;
  top: -14rpx;
  right: -10rpx;
  background: #ff9f1c;
  color: #ffffff;
  font-size: 16rpx;
  font-weight: bold;
  padding: 4rpx 10rpx;
  border-radius: 12rpx;
  z-index: 10;
}

.customer-list2,
.customer-list2-1 {
  border-radius: 20rpx;
  overflow: hidden;
}

.numss {
  padding: 8rpx 0;
  text-align: center;
  background: #3f6fff;
  color: #ffffff;
  font-size: 24rpx;
  font-weight: bold;
}

.numss-1 {
  padding: 8rpx 0;
  text-align: center;
  background: #5acd74;
  color: #ffffff;
  font-size: 24rpx;
  font-weight: bold;
}

.customer-list4 {
  padding: 16rpx 12rpx;
  background: #ffffff;
  border: 1rpx solid #3f6fff;
  border-top: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 140rpx;
  box-sizing: border-box;
}

.customer-list5 {
  padding: 16rpx 12rpx;
  background: #ffffff;
  border: 1rpx solid #5acd74;
  border-top: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 140rpx;
  box-sizing: border-box;
}

.status-icon-row {
  margin-bottom: 8rpx;
  display: flex;
  justify-content: center;
}

.icon-group {
  display: flex;
}

.status-icon {
  width: 48rpx;
  height: 48rpx;
}

.icon-gap {
  margin-right: 8rpx;
}

.customer-list4-1 {
  color: #3f6fff;
  font-weight: bold;
  font-size: 22rpx;
  margin-bottom: 6rpx;
  text-align: center;
}

.customer-list4-2,
.customer-list4-2-2 {
  color: #8a94a6;
  font-size: 18rpx;
  text-align: center;
}

.customer-list4-1-1 {
  color: #5acd74;
  font-weight: bold;
  font-size: 22rpx;
  margin-bottom: 6rpx;
  text-align: center;
}

.glass-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(43, 48, 58, 0.45);
  backdrop-filter: blur(15px);
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
}

.glass-modal-content {
  width: 86%;
  max-width: 640rpx;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 36rpx;
  padding: 36rpx;
  box-sizing: border-box;
  box-shadow: 0 30rpx 80rpx rgba(0, 0, 0, 0.15);
}

.modal-large {
  width: 90%;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.modal-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #2b303a;
}

.modal-close {
  font-size: 40rpx;
  color: #8a94a6;
  padding: 8rpx;
}

.search-section {
  margin-bottom: 20rpx;
}

.type-filters {
  display: flex;
  margin-top: 16rpx;
  gap: 12rpx;
}

.filter-tag {
  padding: 10rpx 22rpx;
  font-size: 22rpx;
  border-radius: 24rpx;
  background: rgba(0, 0, 0, 0.04);
  color: #5c6270;
}

.filter-active {
  background: #3f6fff;
  color: #ffffff;
  font-weight: bold;
}

.modal-list-scroll {
  flex: 1;
  max-height: 55vh;
}

.template-empty {
  padding: 72rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: #8a94a6;
}

.template-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  border: 1rpx solid rgba(0, 0, 0, 0.05);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.card-name-row {
  display: flex;
  align-items: center;
}

.template-name {
  font-size: 26rpx;
  font-weight: bold;
  color: #2b303a;
}

.preset-tag {
  background: #3f6fff;
  color: #ffffff;
  font-size: 18rpx;
  padding: 2rpx 8rpx;
  border-radius: 6rpx;
  margin-left: 12rpx;
}

.custom-tag {
  background: #e8eeff;
  color: #3f6fff;
  font-size: 18rpx;
  padding: 2rpx 8rpx;
  border-radius: 6rpx;
  margin-left: 12rpx;
}

.template-type-badge {
  font-size: 20rpx;
  color: #8a94a6;
}

.template-desc {
  font-size: 22rpx;
  color: #5c6270;
  line-height: 32rpx;
  margin-bottom: 12rpx;
}

.template-tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-bottom: 14rpx;
}

.tag-item {
  font-size: 20rpx;
  color: #8a94a6;
}

.card-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1rpx solid rgba(0, 0, 0, 0.05);
  padding-top: 14rpx;
}

.use-count {
  font-size: 20rpx;
  color: #8a94a6;
}

.card-actions {
  display: flex;
  gap: 16rpx;
}

.action-item {
  font-size: 22rpx;
  font-weight: bold;
  padding: 8rpx 20rpx;
  border-radius: 12rpx;
}

.delete-action {
  color: #ff4d4f;
  background: rgba(255, 77, 79, 0.08);
}

.apply-action {
  color: #ffffff;
  background: #3f6fff;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.form-row {
  display: flex;
  flex-direction: column;
}

.form-label {
  font-size: 24rpx;
  font-weight: bold;
  color: #2b303a;
  margin-bottom: 10rpx;
}

.required {
  color: #ff4d4f;
}

.modal-input {
  background: #ffffff;
  border: 1rpx solid rgba(63, 111, 255, 0.2);
  border-radius: 16rpx;
  height: 72rpx;
  padding: 0 20rpx;
  font-size: 24rpx;
  color: #2b303a;
}

.modal-textarea {
  background: #ffffff;
  border: 1rpx solid rgba(63, 111, 255, 0.2);
  border-radius: 16rpx;
  height: 120rpx;
  padding: 16rpx 20rpx;
  font-size: 24rpx;
  color: #2b303a;
  width: 100%;
  box-sizing: border-box;
}

.form-radio-group {
  display: flex;
  gap: 24rpx;
}

.radio-label {
  font-size: 24rpx;
  color: #5c6270;
  display: flex;
  align-items: center;
}

.range-pickers {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.date-pick-box {
  background: #ffffff;
  border: 1rpx solid rgba(63, 111, 255, 0.2);
  border-radius: 16rpx;
  height: 72rpx;
  line-height: 72rpx;
  padding: 0 24rpx;
  font-size: 24rpx;
  color: #2b303a;
  text-align: center;
  min-width: 180rpx;
}

.select-picker-box {
  text-align: left;
  width: 100%;
  box-sizing: border-box;
}

.range-split {
  font-size: 24rpx;
  color: #8a94a6;
}

.modal-footer-btns {
  display: flex;
  gap: 20rpx;
  margin-top: 20rpx;
}

.modal-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 26rpx;
  font-weight: bold;
}

.btn-cancel {
  background: rgba(0, 0, 0, 0.05);
  color: #5c6270;
}

.btn-submit {
  background: linear-gradient(135deg, #4a78ff, #3f6fff);
  color: #ffffff;
}

.field-mask-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 8rpx;
}

.mask-chip {
  padding: 10rpx 20rpx;
  font-size: 22rpx;
  border-radius: 12rpx;
  background: rgba(0, 0, 0, 0.04);
  color: #5c6270;
}

.mask-chip-active {
  background: rgba(63, 111, 255, 0.1);
  color: #3f6fff;
  border: 1rpx solid rgba(63, 111, 255, 0.25);
}

.copy-type-tabs {
  display: flex;
  background: rgba(0, 0, 0, 0.04);
  border-radius: 20rpx;
  padding: 6rpx;
}

.copy-tab-btn {
  flex: 1;
  text-align: center;
  height: 60rpx;
  line-height: 60rpx;
  font-size: 24rpx;
  color: #5c6270;
  border-radius: 16rpx;
}

.copy-tab-active {
  background: #ffffff;
  color: #3f6fff;
  font-weight: bold;
}

.checkbox-row-label {
  font-size: 24rpx;
  color: #5c6270;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.tip-msg {
  font-size: 20rpx;
  color: #ff9f1c;
  margin-top: 8rpx;
}
</style>
