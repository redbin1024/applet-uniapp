<template>
  <view class="export-mask visible" @tap="emit('close')"></view>
  <view class="export-panel slide-up">
    <view class="export-panel-header">
      <text class="export-panel-title">{{ exporting ? '导出客资' : orders ? '订单筛选' : '客资筛选' }}</text>
      <view class="icon-svg icon-x export-close" @tap="emit('close')"></view>
    </view>
    <scroll-view scroll-y class="filters">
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
      <view class="export-section">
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
        <view class="export-date-row">
          <picker
            mode="date"
            :value="start"
            :end="options.today"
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
import { intentLevels } from './leadForm.js'
import { computed, ref } from 'vue'
import { dateRange, withDates } from './filters.js'
import { feedback } from '../../api/internal.js'
const props = defineProps({
  filter: Object,
  options: Object,
  personal: Boolean,
  orders: Boolean,
  exporting: Boolean,
})
const emit = defineEmits(['apply', 'close'])
const draft = ref({ ...props.filter })
const start = ref(props.filter.start || '')
const end = ref(props.filter.end || '')
const shortcut = ref(
  props.filter.year
    ? '所选月份'
    : props.filter.queryPeriod === 0
      ? '本月'
      : props.filter.queryPeriod === 2
        ? '当日'
        : '',
)
if (shortcut.value && !props.filter.year && props.options.today) {
  const range = dateRange(props.options.today, shortcut.value)
  start.value = range.start
  end.value = range.end
}
const shortcuts = ['不限', '当日', '本周', '本月']
if (props.filter.year) shortcuts.unshift('所选月份')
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
  shortcut.value = ''
  if (key === 'start') start.value = value
  else end.value = value
}
function selectDate(label) {
  if (!props.options.today) return feedback('日期加载中，请稍后再试')
  shortcut.value = label
  const range = label === '不限' || label === '所选月份' ? {} : dateRange(props.options.today, label)
  start.value = range.start || ''
  end.value = range.end || ''
}
function reset() {
  for (const key of ['salesId', 'valid', 'contracted', 'intent']) delete draft.value[key]
  selectDate('不限')
}
function apply() {
  try {
    let params = withDates(draft.value, start.value, end.value)
    if (shortcut.value === '所选月份') params = draft.value
    if (shortcut.value === '本月' || shortcut.value === '当日') {
      params = { ...withDates(draft.value), queryPeriod: shortcut.value === '本月' ? 0 : 2 }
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
</style>
