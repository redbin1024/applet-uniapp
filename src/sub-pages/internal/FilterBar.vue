<template>
  <view class="export-mask visible" @tap="emit('close')"></view>
  <view class="export-panel slide-up">
    <view class="export-panel-header">
      <text class="export-panel-title">{{ exporting ? '导出客资' : orders ? '订单筛选' : '客资筛选' }}</text>
      <view class="icon-svg icon-x export-close" @tap="emit('close')"></view>
    </view>
    <scroll-view scroll-y class="filters" :scroll-into-view="shortcut === '历史' ? 'lead-dates' : ''">
      <view v-if="!orders" v-for="field in fields" :key="field.key" class="export-section">
        <text class="export-section-label">{{ field.title }}</text>
        <view class="export-chips">
          <view
            v-for="choice in field.choices"
            :key="choice.name"
            class="export-chip"
            :class="{ 'chip-active': draft[field.key] === choice.value }"
            @tap="choose(field.key, choice.value)"
          >
            {{ choice.name }}
          </view>
        </view>
      </view>
      <view v-if="!personal" class="export-section">
        <text class="export-section-label">业务员</text>
        <picker
          :range="people"
          range-key="name"
          :value="salesIndex"
          @change="choose('salesId', people[$event.detail.value].id)"
        >
          <view class="export-picker-btn">
            <text class="export-picker-val">{{ people[salesIndex].name }}</text>
            <view class="icon-svg icon-chevron-down"></view>
          </view>
        </picker>
      </view>
      <view id="lead-dates" class="export-section">
        <text class="export-section-label">{{ orders ? '签约日期' : '创建日期' }}</text>
        <view class="export-chips export-date-shortcuts">
          <view
            v-for="label in shortcuts"
            :key="label"
            class="export-chip"
            :class="{ 'chip-active': shortcut === label }"
            @tap="selectDate(label)"
          >
            {{ label }}
          </view>
        </view>
        <view v-if="shortcut === '历史'" class="history-range">
          <text>{{ start || end ? '按时间段筛选' : '全部日期' }}</text>
          <text v-if="start || end" class="clear-range" @tap="selectDate('历史')">清除日期</text>
        </view>
        <view v-if="orders || shortcut === '自定义' || shortcut === '历史'" class="export-date-row">
          <picker
            mode="date"
            :value="start"
            :end="orders ? options.today : end || options.today"
            @change="changeDate('start', $event.detail.value)"
          >
            <view class="export-date-btn">
              <text class="export-date-val">{{ start || '开始日期' }}</text>
            </view>
          </picker>
          <text class="export-date-sep">—</text>
          <picker
            mode="date"
            :value="end"
            :start="start"
            :end="options.today"
            @change="changeDate('end', $event.detail.value)"
          >
            <view class="export-date-btn">
              <text class="export-date-val">{{ end || '结束日期' }}</text>
            </view>
          </picker>
        </view>
      </view>
    </scroll-view>
    <view class="export-actions">
      <view class="export-reset-btn" @tap="reset">重置</view>
      <view class="export-confirm-btn" @tap="apply">{{ exporting ? '确认导出' : '确定' }}</view>
    </view>
  </view>
</template>
<script setup>
import { directions, intentLevels } from './leadForm.js'
import { computed, ref } from 'vue'
import { dateRange, historyPeriods, leadPeriod, leadPeriodLabel, leadPeriods, withDates, withLeadPeriod } from './filters.js'
import { feedback } from '../../api/internal.js'
const props = defineProps({
  filter: Object,
  options: Object,
  personal: Boolean,
  orders: Boolean,
  historyMode: Boolean,
  exporting: Boolean,
})
const emit = defineEmits(['apply', 'close'])
const draft = ref({ ...props.filter })
const start = ref(props.filter.start || '')
const end = ref(props.filter.end || '')
function initialShortcut() {
  if (!props.orders) return leadPeriodLabel(props.filter, props.historyMode)
  if (props.filter.year) return '所选月份'
  if (props.filter.queryPeriod === 0) return '本月'
  if (props.filter.queryPeriod === 2) return '当日'
  return ''
}
const shortcut = ref(initialShortcut())
if (props.orders && shortcut.value && !props.filter.year && props.options.today) {
  const range = dateRange(props.options.today, shortcut.value)
  start.value = range.start
  end.value = range.end
}
const shortcuts = props.orders ? ['不限', '当日', '本周', '本月'] : props.historyMode ? historyPeriods : leadPeriods
if (props.orders && props.filter.year) shortcuts.unshift('所选月份')
const people = computed(() => [{ name: '不限' }, ...props.options.sales])
const salesIndex = computed(() =>
  Math.max(
    0,
    people.value.findIndex((s) => s.id == draft.value.salesId),
  ),
)
const any = { name: '不限' }
const fields = [
  {
    key: 'direction',
    title: '客户方向',
    choices: [any, ...directions.map((name) => ({ name, value: name }))],
  },
  {
    key: 'valid',
    title: '有效状态',
    choices: [any, { name: '有效', value: true }, { name: '无效', value: false }],
  },
  {
    key: 'contracted',
    title: '签约状态',
    choices: [any, { name: '已签约', value: true }, { name: '未签约', value: false }],
  },
  {
    key: 'intent',
    title: '意向度',
    choices: [any, ...intentLevels.map((name) => ({ name, value: name }))],
  },
]
function choose(key, value) {
  if (value == null) delete draft.value[key]
  else draft.value[key] = value
}
function changeDate(key, value) {
  shortcut.value = props.orders ? '' : props.historyMode ? '历史' : '自定义'
  if (key === 'start') start.value = value
  else end.value = value
}
function selectDate(label) {
  if (!props.orders) {
    shortcut.value = label
    if (props.historyMode) {
      start.value = ''
      end.value = ''
    }
    delete draft.value.metric
    return
  }
  if (!props.options.today) return feedback('日期加载中，请稍后再试')
  shortcut.value = label
  const range = label === '不限' || label === '所选月份' ? {} : dateRange(props.options.today, label)
  start.value = range.start || ''
  end.value = range.end || ''
}
function reset() {
  for (const key of ['salesId', 'valid', 'contracted', 'intent', 'direction']) delete draft.value[key]
  if (!props.orders) {
    delete draft.value.metric
    start.value = ''
    end.value = ''
  }
  selectDate(props.orders ? '不限' : props.historyMode ? '历史' : '全部')
}
function apply() {
  try {
    let params
    if (!props.orders) {
      const period = leadPeriod(shortcut.value, start.value, end.value)
      params = draft.value.metric ? withDates(draft.value) : withLeadPeriod(draft.value, period)
    } else if (shortcut.value === '所选月份') {
      params = draft.value
    } else if (shortcut.value === '本月' || shortcut.value === '当日') {
      params = { ...withDates(draft.value), queryPeriod: shortcut.value === '本月' ? 0 : 2 }
    } else {
      params = withDates(draft.value, start.value, end.value)
    }
    emit('apply', params)
    emit('close')
  } catch (e) {
    feedback(e)
  }
}
</script>
<style lang="scss" scoped>
@import '../sales-section-sub/salesSection/sales-list.scss';
.filters {
  max-height: 66vh;
}
.history-range {
  display: flex;
  justify-content: space-between;
  color: #64748b;
  font-size: 24rpx;
  margin-bottom: 12rpx;
}
.clear-range {
  color: #2563eb;
}
.export-date-row picker {
  flex: 1;
}
</style>
