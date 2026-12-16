<template>
  <view class="analysis-page">
    <PageNavigation :title="pageTitle" back />
    <view class="main" :class="{ company }">
      <view v-if="company && !today" class="hint" @tap="initCompany">{{ initError || '加载中…' }}</view>
      <view v-else class="mains">
        <scroll-view v-if="showTabs" class="tab-bar-container" scroll-x>
          <view class="tab-bar">
            <view
              v-for="(item, index) in tabList"
              :key="index"
              :class="index === tabIndex ? 'activeTabs' : 'tabss'"
              class="tab-item-btn"
              @tap="selectTab(index)"
            >
              <view>{{ !company && mode === 'channel' ? item : item.name }}</view>
              <view v-if="index === tabIndex" class="underline"></view>
            </view>
          </view>
        </scroll-view>

        <view class="headImg">
          <image src="http://cdn.xiaodingdang1.com/2025/01/10/6ac95815461e495cbaa8e35118b0c144.png" mode="aspectFill" />
        </view>

        <!-- 线索数据 -->
        <view class="threadData">
          <view class="threadData_1">
            <view class="threadData_2">线索数据</view>
            <view class="threadTab">
              <view class="dateSel">
                <picker
                  mode="selector"
                  :value="leadPeriodIndex"
                  :range="leadPeriodList"
                  range-key="name"
                  @change="handleLeadPeriodChange"
                >
                  <view class="picker">
                    <view class="pickerTitle">{{ leadPeriodLabel }}</view>
                    <image
                      src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                      class="picker-arrow"
                    />
                  </view>
                </picker>
              </view>
            </view>
          </view>

          <view v-if="company && !statsReady" class="hint" @tap="loadCompanyStats">{{ statsError || '加载中…' }}</view>
          <view v-else class="threadData1_5">
            <view class="threadData1" @tap="openGuestList('mkList/mkList')">
              <image
                src="http://cdn.xiaodingdang1.com/2025/01/13/354d3aa08f9a4e299a025e76e19c5645.png"
                class="metric-icon"
              />
              <view class="threadData1_4">
                <view class="threadData1_2">{{ customerStats.leads ?? 0 }}</view>
                <view class="threadData1_1">
                  <view class="threadData1_3">{{ company ? '新增客资' : '毛客' }}</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                    class="metric-chevron"
                  />
                </view>
              </view>
            </view>

            <view class="threadData1" @tap="openGuestList('effective/effective')">
              <image
                src="http://cdn.xiaodingdang1.com/2025/01/13/d72dbd32921a4c539fca2ede53098bd2.png"
                class="metric-icon"
              />
              <view class="threadData1_4">
                <view class="threadData1_2">{{ customerStats.validLeads ?? 0 }}</view>
                <view class="threadData1_1">
                  <view class="threadData1_3">{{ company ? '有效客资' : '有效' }}</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                    class="metric-chevron"
                  />
                </view>
              </view>
            </view>

            <view class="threadData1" @tap="openGuestList('ddList/ddList')">
              <image
                src="http://cdn.xiaodingdang1.com/2025/01/13/f260b13aabe7487bba7077cfacecae1c.png"
                class="metric-icon"
              />
              <view class="threadData1_4">
                <view class="threadData1_2">{{ customerStats.arrivals ?? 0 }}</view>
                <view class="threadData1_1">
                  <view class="threadData1_3">{{ company ? '已跟进' : '到店' }}</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                    class="metric-chevron"
                  />
                </view>
              </view>
            </view>

            <view class="threadData1" @tap="openGuestList('transaction/transaction')">
              <image
                src="http://cdn.xiaodingdang1.com/2025/01/13/1b514d21af2c47778734b9f4fffa1bf3.png"
                class="metric-icon"
              />
              <view class="threadData1_4">
                <view class="threadData1_2">{{ customerStats.deals ?? 0 }}</view>
                <view class="threadData1_1">
                  <view class="threadData1_3">{{ company ? '成交客户' : '成交' }}</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2025/01/13/d2c389aa792047a08ae99d21d5e73312.png"
                    class="metric-chevron"
                  />
                </view>
              </view>
            </view>

            <view class="threadData1" @tap="company && openMetric('amount')">
              <image
                src="http://cdn.xiaodingdang1.com/2025/01/13/7f1882ed4db842999dd0175e4ae46e94.png"
                class="metric-icon"
              />
              <view class="threadData1_4">
                <view class="threadData1_2">{{ customerStats.amount ?? 0 }}</view>
                <view class="threadData1_1">
                  <view class="threadData1_3">{{ company ? '签约金额' : '金额' }}</view>
                </view>
              </view>
            </view>
          </view>
          <view v-if="company && statsReady">
            <view class="rates">
              <text @tap="openMetric('followed')">跟进率 {{ rate(customerStats.arrivals, customerStats.leads) }} ›</text>
              <text @tap="openMetric('converted')">新客签约率 {{ rate(customerStats.converted, customerStats.leads) }} ›</text>
            </view>
            <view class="hint">前三项按本期新增统计，成交按签约客户去重，金额含续签与增购。</view>
          </view>
        </view>

        <!-- 渠道收入 -->
        <view class="threadData">
          <view class="threadData_2">{{ company ? '签约金额构成' : '渠道收入' }}</view>
          <view v-if="company && !incomeOption" class="hint">{{ statsReady ? '本期暂无签约产品' : statsError || '加载中…' }}</view>
          <view v-else class="chart-wrap">
            <slot name="income-chart" :option="incomeOption" />
          </view>
          <view class="legend">
            <view
              v-for="(item, index) in customerStatsIncome"
              :key="index"
              class="legend_1"
              :style="{ color: item.itemStyle.color }"
            >
              <view class="legend-dot" :style="{ background: item.itemStyle.color }"></view>
              <view class="legend-name">{{ item.name }}</view>
              <view>{{ item.value }}元</view>
            </view>
          </view>
        </view>

        <!-- 标签分类（仅渠道分析展示） -->
        <view v-if="!company && mode === 'channel'" class="threadData">
          <view class="threadData_2">标签分类</view>
          <view class="tag">
            <view
              v-for="(item, index) in visibleTagGroup"
              :key="item.customerTagId || index"
              class="tag1"
              @tap="openTagClassify(item)"
            >
              {{ item.tagName }}{{ item.num }}
            </view>
            <view v-if="tagGroup.length > 5" class="tag3" @tap="toggleTagExpand">
              <view class="tag2">{{ showTag ? '收起' : '展开' }}</view>
              <image
                :src="
                  showTag
                    ? 'http://cdn.xiaodingdang1.com/2025/01/13/0cc2575b5ec6437899ba663c3c96d854.png'
                    : 'http://cdn.xiaodingdang1.com/2025/01/13/bea7e86d30384f589aa70a8b5348b557.png'
                "
                :class="showTag ? 'tag-arrow-up' : 'tag-arrow-down'"
              />
            </view>
          </view>
        </view>

        <!-- 套餐统计 -->
        <view class="threadData">
          <view class="threadData_2">{{ company ? '产品签约单数' : '套餐统计' }}</view>
          <view v-if="company && !packageList.length" class="hint">{{ statsReady ? '本期暂无签约产品' : statsError || '加载中…' }}</view>
          <view v-for="(item, index) in packageList" :key="index" class="statistics">
            <view class="tcstatistics">
              <view>{{ item.packageName }}</view>
              <view>{{ item.num }}</view>
            </view>
            <progress
              :percent="item.percent ?? (Number(item.num) || 0)"
              background-color="rgba(37,99,235,0.10)"
              :active-color="packageBarColor(index)"
              stroke-width="10"
              active
            />
          </view>
        </view>

        <!-- 员工 / 渠道对比 -->
        <view class="threadData">
          <view class="threadData_1">
            <view class="threadData_2">{{ compareTitle }}</view>
            <view class="threadTab">
              <view class="functionTab">
                <view
                  v-for="(label, index) in viewTabs"
                  :key="index"
                  :class="tabsIndex === index ? 'functionTab_1' : 'functionTab_2'"
                  @tap="switchViewTab(index)"
                >
                  {{ label }}
                </view>
              </view>
              <view class="dateSel">
                <picker
                  mode="selector"
                  :value="comparisonPeriodIndex"
                  :range="periodList"
                  range-key="name"
                  @change="handleComparePeriodChange"
                >
                  <view class="picker">
                    <view class="pickerTitle">{{ comparePeriodLabel }}</view>
                    <image
                      src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                      class="picker-arrow"
                    />
                  </view>
                </picker>
              </view>
            </view>
          </view>

          <view class="timeSel">
            <view class="dateSel1">
              <picker mode="date" :end="company ? today : undefined" :value="date1" @change="handleStartDateChange">
                <view class="picker">
                  <view class="pickerTitle">{{ date1 || '请选择时间' }}</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                    class="picker-arrow"
                  />
                </view>
              </picker>
            </view>
            <view class="zjx">---</view>
            <view class="dateSel1">
              <picker mode="date" :end="company ? today : undefined" :value="date2" @change="handleEndDateChange">
                <view class="picker">
                  <view class="pickerTitle">{{ date2 || '请选择时间' }}</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                    class="picker-arrow"
                  />
                </view>
              </picker>
            </view>
            <view class="sel" @tap="handleDateRangeQuery">查询</view>
          </view>

          <view v-if="company && !tableList.length" class="hint" @tap="loadCompanyComparison">
            {{ compareError || '加载中…' }}
          </view>
          <view v-else-if="tabsIndex === 0" class="table">
            <view class="table-row">
              <view class="table-cell table-head">{{ firstColumnTitle }}</view>
              <view class="table-cell table-head">{{ company ? '新增人数' : '客资人数' }}</view>
              <view class="table-cell table-head">{{ company ? '已跟进人数' : '到店人数' }}</view>
              <view class="table-cell table-head">成交人数</view>
              <view class="table-cell table-head">{{ company ? '签约金额(元)' : '金额(元)' }}</view>
              <view class="table-cell table-head">{{ company ? '跟进率(%)' : '到店率(%)' }}</view>
              <view class="table-cell table-head">{{ company ? '新客签约率(%)' : '签单率(%)' }}</view>
            </view>
            <view v-for="(row, index) in displayedTableList" :key="index" class="table-row">
              <view class="table-cell">{{ row.salesperson ?? row.source ?? '' }}</view>
              <view class="table-cell">{{ row.dispatched ?? 0 }}</view>
              <view class="table-cell">{{ row.arrived ?? 0 }}</view>
              <view class="table-cell">{{ row.completed ?? 0 }}</view>
              <view class="table-cell">{{ row.transactionAmount ?? 0 }}</view>
              <view class="table-cell">{{ row.storeRate ?? 0 }}</view>
              <view class="table-cell">{{ row.orderRate ?? 0 }}</view>
            </view>
          </view>

          <view v-else-if="company && !compareLabels.length" class="hint">本期暂无数据</view>
          <view v-else class="compare-charts">
            <view class="chart-wrap">
              <slot name="amount-chart" :option="amountOption" />
            </view>
            <view class="chart-wrap">
              <slot name="bar-chart" :option="barOption" />
            </view>
          </view>
          <view v-if="company && tableList.length" class="rates">
            <text>全部{{ firstColumnTitle }}对比，汇总按客户去重</text>
            <text v-if="compareLabels.length" @tap="exportComparison">导出表格</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import PageNavigation from '../../../ui/PageNavigation.vue'
import {
  fetchCustomerSalesTable,
  fetchCustomerSourceList,
  fetchCustomerSourceTable,
  fetchCustomerStatsIncome,
  fetchCustomerStatsLead,
  fetchCustomerStatsPackage,
  fetchSalesBarStats,
  fetchSalesOptions,
  fetchSourceBarStats,
  fetchTagGroup,
} from '../api.js'

import { internalApi, drill, rate, download, feedback } from '../../../api/internal.js'
import { dashboardPeriods, reportScope, comparisonParams, comparisonRows } from './internalReport.js'
import { useSessionStore } from '../../../stores/session.js'
const company = useSessionStore().internal
const props = defineProps({
  month: String,
  mode: {
    type: String,
    required: true,
    validator: value => ['sales', 'employee', 'channel'].includes(value),
  },
})

const navBg = ref('#ffffff')
const tabList = ref([])
const tabIndex = ref(0)
const selectedFollowerId = ref('')
const selectedSource = ref('')

const periodList = ref([])
const leadPeriodList = ref([])
const leadPeriodIndex = ref(0)
const comparisonPeriodIndex = ref(0)
const leadPeriod = ref({ name: '本月', month: -1, year: '' })
const comparePeriod = ref({ name: '本月', month: -1, year: '' })
const date1 = ref('')
const date2 = ref('')

const customerStats = ref({})
const customerStatsIncome = ref([])
const tagGroup = ref([])
const showTag = ref(false)
const packageList = ref([])
const tableList = ref([])

const viewTabs = ['表格', '统计图']
const tabsIndex = ref(0)

const compareLabels = ref([])
const compareAmounts = ref([])
const compareDispatched = ref([])
const compareArrived = ref([])
const compareCompleted = ref([])

const showTabs = computed(() => props.mode !== 'sales')
const pageTitle = computed(() => {
  if (props.mode === 'channel') return '渠道分析'
  if (props.mode === 'employee') return '员工分析'
  return '数据分析'
})
const compareTitle = computed(() => (props.mode === 'channel' ? '渠道对比' : '员工对比'))
const firstColumnTitle = computed(() => (props.mode === 'channel' ? '渠道' : '员工名字'))
const leadPeriodLabel = computed(() => leadPeriod.value.name)
const comparePeriodLabel = computed(() => comparePeriod.value.name)

const visibleTagGroup = computed(() => (showTag.value ? tagGroup.value : tagGroup.value.slice(0, 5)))
const displayedTableList = computed(() =>
  !company && props.mode === 'sales' ? tableList.value.slice(0, 5) : tableList.value,
)

const incomeOption = computed(() => {
  if (!customerStatsIncome.value.length) return null
  return {
    animation: false,
    tooltip: { trigger: 'none' },
    legend: { show: false },
    series: [
      {
        name: company ? '签约金额构成' : '渠道收入',
        type: 'pie',
        radius: ['60%', '95%'],
        avoidLabelOverlap: false,
        label: { show: false, position: 'center' },
        emphasis: { label: { show: true, fontSize: 18, fontWeight: 'bold', color: '#1e293b' } },
        labelLine: { show: false },
        data: customerStatsIncome.value,
      },
    ],
  }
})

const amountOption = computed(() => {
  if (!compareLabels.value.length) return null
  return {
    animation: false,
    textStyle: { color: '#64748b' },
    ...(company ? { tooltip: { trigger: 'axis' } } : {}),
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: compareLabels.value,
      axisLabel: { color: '#64748b', interval: 0, rotate: -15 },
      axisLine: { lineStyle: { color: '#cbd5e1' } },
    },
    yAxis: [
      {
        type: 'value',
        name: company ? '签约金额（万元）' : '单位:万/元',
        nameTextStyle: { color: '#64748b' },
        axisLabel: { formatter: '{value}', color: '#64748b', interval: 0, rotate: -30 },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        splitLine: { lineStyle: { color: 'rgba(37,99,235,0.10)' } },
      },
    ],
    series: [
      {
        data: compareAmounts.value,
        type: 'line',
        areaStyle: { color: 'rgba(6,182,212,0.14)' },
        itemStyle: { color: '#06b6d4' },
      },
    ],
  }
})

const leadLabel = company ? '新增人数' : '客资人数'
const contactLabel = company ? '已跟进人数' : '到店人数'
const barOption = computed(() => {
  if (!compareLabels.value.length) return null
  return {
    animation: false,
    textStyle: { color: '#64748b' },
    tooltip: { trigger: 'none' },
    legend: {
      data: [leadLabel, contactLabel, '成交人数'],
      orient: 'horizontal',
      x: 'right',
      y: 'top',
      left: 60,
      textStyle: { color: '#64748b' },
    },
    xAxis: [
      {
        type: 'category',
        data: compareLabels.value,
        axisPointer: { type: 'shadow' },
        axisLabel: { color: '#64748b', interval: 0, rotate: -15 },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
      },
    ],
    yAxis: [
      {
        type: 'value',
        name: '单位:人',
        nameTextStyle: { color: '#64748b' },
        axisLabel: { formatter: '{value}', color: '#64748b', interval: 0, rotate: -30 },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        splitLine: { lineStyle: { color: 'rgba(37,99,235,0.10)' } },
      },
    ],
    series: [
      { name: leadLabel, type: 'bar', data: compareDispatched.value, itemStyle: { color: '#3b82f6', borderRadius: [2, 2, 2, 2] } },
      { name: contactLabel, type: 'bar', data: compareArrived.value, itemStyle: { color: '#06b6d4', borderRadius: [2, 2, 2, 2] } },
      { name: '成交人数', type: 'bar', data: compareCompleted.value, itemStyle: { color: '#8b5cf6', borderRadius: [2, 2, 2, 2] } },
    ],
  }
})

/**
 * 构建最近 6 个月及历史的统计周期下拉选项列表。
 */
function initPeriodOptions() {
  const now = new Date()
  const baseOptions = []
  for (let offset = 0; offset < 6; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const name = `${year}-${String(month).padStart(2, '0')}`
    baseOptions.push({ name, year, month: offset === 0 ? -1 : month })
  }
  baseOptions.push({ name: '历史', month: -2, year: '' })
  periodList.value = baseOptions
  if (props.mode === 'sales') {
    leadPeriodList.value = [
      { name: '本月', month: -1, year: '' },
      { name: '当天', month: -3, year: '' },
      ...baseOptions.slice(1),
    ]
  } else {
    leadPeriodList.value = baseOptions
  }
  leadPeriodIndex.value = 0
  comparisonPeriodIndex.value = 0
  leadPeriod.value = { ...leadPeriodList.value[0] }
  comparePeriod.value = { ...periodList.value[0] }
}

/**
 * 按周期选项与自定义起止日期构造后端查询参数。
 *
 * @param {{ month: number, year: number | string }} period 周期选项
 * @param {boolean} [allowDateRange=false] 是否允许叠加自定义起止日期
 * @returns {Record<string, any>} 请求参数对象
 */
function buildPeriodParams(period, allowDateRange = false) {
  const params = {}
  if (allowDateRange && date1.value && date2.value) {
    params.queryPeriod = 5
    params.startDate = date1.value
    params.endDate = date2.value
  } else if (period.month === -1) {
    params.queryPeriod = 0
  } else if (period.month === -2) {
    params.queryPeriod = 1
  } else if (period.month === -3) {
    params.queryPeriod = 2
  } else {
    params.queryPeriod = 1
    if (Number(period.month) === 1) {
      params.month = 12
      params.year = Number(period.year) - 1
    } else {
      params.month = Number(period.month) - 1
      params.year = Number(period.year)
    }
  }
  if (props.mode === 'channel') {
    if (selectedSource.value) params.source = selectedSource.value
  } else if (selectedFollowerId.value) {
    params.followerId = selectedFollowerId.value
  }
  return params
}

/**
 * 返回套餐统计进度条对应序号的主题色。
 *
 * @param {number} index 列表索引
 * @returns {string} 十六进制颜色值
 */
function packageBarColor(index) {
  const palette = ['#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899']
  return palette[index % palette.length]
}

/**
 * 加载线索漏斗数据。
 */
async function loadLeadStats() {
  try {
    customerStats.value = await fetchCustomerStatsLead(buildPeriodParams(leadPeriod.value))
  } catch (error) {
    uni.showToast({ title: error?.message || '获取线索统计失败', icon: 'none' })
  }
}

/**
 * 加载渠道收入占比环形图数据。
 */
async function loadIncomeStats() {
  try {
    const data = await fetchCustomerStatsIncome(buildPeriodParams(leadPeriod.value))
    customerStatsIncome.value = [
      { value: data.depositAmount ?? 0, name: '定金收入', itemStyle: { color: '#06b6d4' } },
      { value: data.contractAmount ?? 0, name: '合同金收入', itemStyle: { color: '#3b82f6' } },
      { value: data.otherAmount ?? 0, name: '其他', itemStyle: { color: '#8b5cf6' } },
    ]
  } catch (error) {
    uni.showToast({ title: error?.message || '获取收入统计失败', icon: 'none' })
  }
}

/**
 * 加载套餐销量分布数据。
 */
async function loadPackageStats() {
  const params = {}
  if (props.mode === 'channel' && selectedSource.value) params.source = selectedSource.value
  if (props.mode !== 'channel' && selectedFollowerId.value) params.followerId = selectedFollowerId.value
  try {
    const list = await fetchCustomerStatsPackage(params)
    packageList.value = list.map(item => ({ packageName: item.packageName, num: item.num }))
  } catch (error) {
    uni.showToast({ title: error?.message || '获取套餐统计失败', icon: 'none' })
  }
}

/**
 * 加载标签分类统计数据（渠道分析页展示）。
 */
async function loadTagGroupStats() {
  if (props.mode !== 'channel') return
  try {
    tagGroup.value = await fetchTagGroup({ queryPeriod: 1 })
  } catch (error) {
    uni.showToast({ title: error?.message || '获取标签统计失败', icon: 'none' })
  }
}

/**
 * 加载对比表格数据。
 */
async function loadCompareTable() {
  const params = buildPeriodParams(comparePeriod.value, true)
  try {
    tableList.value =
      props.mode === 'channel' ? await fetchCustomerSourceTable(params) : await fetchCustomerSalesTable(params)
  } catch (error) {
    uni.showToast({ title: error?.message || '获取对比表格失败', icon: 'none' })
  }
}

/**
 * 加载对比柱状图与折线图数据。
 */
async function loadCompareBars() {
  const params = buildPeriodParams(comparePeriod.value, true)
  try {
    const list = props.mode === 'channel' ? await fetchSourceBarStats(params) : await fetchSalesBarStats(params)
    compareLabels.value = list.map(item => (props.mode === 'channel' ? item.source : item.salesperson))
    compareAmounts.value = list.map(item => (Number(item.transactionAmount) || 0) / 10000)
    compareDispatched.value = list.map(item => item.dispatched ?? 0)
    compareArrived.value = list.map(item => item.arrived ?? 0)
    compareCompleted.value = list.map(item => item.completed ?? 0)
  } catch (error) {
    uni.showToast({ title: error?.message || '获取统计图数据失败', icon: 'none' })
  }
}

/**
 * 并行刷新当前筛选条件下的所有统计卡片与图表数据。
 */
function refreshAllStats() {
  loadLeadStats()
  loadIncomeStats()
  loadPackageStats()
  loadTagGroupStats()
  loadCompareTable()
  loadCompareBars()
}

/**
 * 初始化顶部筛选选项卡并触发首屏数据请求。
 */
async function bootstrapDashboard() {
  initPeriodOptions()
  try {
    if (props.mode === 'channel') {
      const sources = await fetchCustomerSourceList()
      tabList.value = sources
      selectedSource.value = sources[0] || ''
    } else {
      const sales = await fetchSalesOptions()
      tabList.value = sales
      selectedFollowerId.value = sales[0]?.userId ?? ''
    }
    refreshAllStats()
  } catch (error) {
    uni.showToast({ title: error?.message || '加载筛选维度失败', icon: 'none' })
  }
}

/**
 * 切换顶部员工或渠道选项卡，重置对比周期并刷新全量统计。
 *
 * @param {number} index 选中的选项卡下标
 */
function selectTab(index) {
  tabIndex.value = index
  if (company) return loadCompanyStats()
  if (props.mode === 'channel') {
    selectedSource.value = tabList.value[index] || ''
  } else {
    selectedFollowerId.value = tabList.value[index]?.userId ?? ''
  }
  comparisonPeriodIndex.value = 0
  comparePeriod.value = { ...periodList.value[0] }
  date1.value = ''
  date2.value = ''
  refreshAllStats()
}

/**
 * 切换线索数据与渠道收入的统计周期。
 *
 * @param {{ detail: { value: string | number } }} event 下拉选择事件
 */
function handleLeadPeriodChange(event) {
  const index = Number(event.detail.value)
  const item = leadPeriodList.value[index]
  if (!item) return
  leadPeriodIndex.value = index
  leadPeriod.value = { ...item }
  if (company) return loadCompanyStats()
  loadLeadStats()
  loadIncomeStats()
}

/**
 * 切换对比区域的统计周期并清空自定义日期区间。
 *
 * @param {{ detail: { value: string | number } }} event 下拉选择事件
 */
function handleComparePeriodChange(event) {
  const index = Number(event.detail.value)
  const item = periodList.value[index]
  if (!item) return
  comparisonPeriodIndex.value = index
  comparePeriod.value = { ...item }
  date1.value = ''
  date2.value = ''
  if (company) return loadCompanyComparison()
  loadCompareTable()
  loadCompareBars()
}

/**
 * 更新自定义查询开始日期。
 *
 * @param {{ detail: { value: string } }} event 日期选择器事件
 */
function handleStartDateChange(event) {
  date1.value = event.detail.value
}

/**
 * 更新自定义查询结束日期。
 *
 * @param {{ detail: { value: string } }} event 日期选择器事件
 */
function handleEndDateChange(event) {
  date2.value = event.detail.value
}

/**
 * 按自定义日期区间重新查询对比表格与对比图表。
 */
function handleDateRangeQuery() {
  if (company) {
    if (!date1.value || !date2.value || date1.value > date2.value) return feedback('请选择有效起止日期')
    comparePeriod.value = { name: '自定义' }
    return loadCompanyComparison()
  }
  loadCompareTable()
  loadCompareBars()
}

/**
 * 切换对比区域展示模式（表格 / 统计图）。
 *
 * @param {number} index 视图下标（0 表格，1 统计图）
 */
function switchViewTab(index) {
  tabsIndex.value = index
  if (!company && index === 1) {
    loadCompareBars()
  }
}

/**
 * 展开或收起渠道标签分类列表。
 */
function toggleTagExpand() {
  showTag.value = !showTag.value
}

/**
 * 跳转至对应的毛客、有效、到店或成交客资明细列表页。
 *
 * @param {string} targetPath 相对 `guest-capital-sub` 的目标路径
 */
function openGuestList(targetPath) {
  if (company) return openMetric({
    'mkList/mkList': 'new', 'effective/effective': 'valid',
    'ddList/ddList': 'followed', 'transaction/transaction': 'deal',
  }[targetPath])
  const query = [
    `newMonth=${encodeURIComponent(String(leadPeriod.value.month))}`,
    `year=${encodeURIComponent(String(leadPeriod.value.year || ''))}`,
  ]
  if (props.mode === 'channel') {
    query.push(`source=${encodeURIComponent(selectedSource.value || '')}`)
  } else {
    query.push(`followerId=${encodeURIComponent(String(selectedFollowerId.value || ''))}`)
  }
  uni.navigateTo({ url: `/sub-pages/guest-capital-sub/${targetPath}?${query.join('&')}` })
}

/**
 * 跳转至标签分类客资列表页。
 *
 * @param {Record<string, any>} tag 标签项
 */
function openTagClassify(tag) {
  uni.navigateTo({
    url: `/pages/classifyTag/index?name=${encodeURIComponent(tag.tagName || '')}&num=${encodeURIComponent(String(tag.num ?? ''))}&id=${encodeURIComponent(String(tag.customerTagId || ''))}`,
  })
}

// 自营沿用同一个模板和图表，只转换数据和明细入口。
const today = ref('')
const initError = ref('')
const statsError = ref('')
const compareError = ref('')
const statsReady = ref(false)
const appliedComparison = ref(null)
let statsVersion = 0
let compareVersion = 0
async function initCompany() {
  initError.value = ''
  try {
    const opts = await internalApi('options')
    tabList.value = [{ name: '全部' }, ...(props.mode === 'channel'
      ? opts.sources.map(s => ({ name: s.name, source: s.name }))
      : opts.sales)]
    const { periods, leads, upper, lower } = dashboardPeriods(opts.today, props.month, props.mode)
    periodList.value = periods
    leadPeriodList.value = leads
    leadPeriodIndex.value = upper
    comparisonPeriodIndex.value = lower
    leadPeriod.value = leads[upper]
    comparePeriod.value = periods[lower]
    today.value = opts.today
    loadCompanyStats()
    loadCompanyComparison()
  } catch (e) {
    initError.value = e.message + ' · 点击重试'
  }
}

const scope = computed(() => reportScope(leadPeriodLabel.value, props.mode, tabList.value[tabIndex.value]))
function openMetric(metric) {
  if (statsReady.value) drill(metric, scope.value, leadPeriodLabel.value + ' · ' + tabList.value[tabIndex.value].name)
}
async function loadCompanyStats() {
  const version = ++statsVersion
  statsReady.value = false
  statsError.value = ''
  customerStatsIncome.value = []
  packageList.value = []
  try {
    const data = await internalApi('stats', scope.value)
    if (version !== statsVersion) return
    customerStats.value = {
      leads: data.newLeads, validLeads: data.validLeads, arrivals: data.followedNewLeads,
      deals: data.dealCustomers, amount: data.signedAmount, converted: data.convertedNewLeads,
    }
    customerStatsIncome.value = data.products.map((p, i) => ({
      name: p.productName, value: Number(p.signedAmount), itemStyle: { color: packageBarColor(i) },
    }))
    packageList.value = data.products.map(p => ({
      packageName: p.productName, num: p.orders, percent: data.signedOrders ? 100 * p.orders / data.signedOrders : 0,
    }))
    statsReady.value = true
  } catch (e) {
    if (version === statsVersion) statsError.value = e.message + ' · 点击重试'
  }
}

async function loadCompanyComparison() {
  const version = ++compareVersion
  compareError.value = ''
  tableList.value = []
  const params = comparisonParams(props.mode, comparePeriodLabel.value, date1.value, date2.value)
  try {
    const data = await internalApi('stats', params)
    if (version !== compareVersion) return
    appliedComparison.value = params
    tableList.value = comparisonRows(data)
    const rows = tableList.value.slice(0, -1)
    compareLabels.value = rows.map(r => r.salesperson)
    compareAmounts.value = rows.map(r => Number(r.transactionAmount) / 10000)
    compareDispatched.value = rows.map(r => r.dispatched)
    compareArrived.value = rows.map(r => r.arrived)
    compareCompleted.value = rows.map(r => r.completed)
  } catch (e) {
    if (version === compareVersion) compareError.value = e.message + ' · 点击重试'
  }
}
function exportComparison() {
  download('stats', appliedComparison.value)
}

onMounted(() => company ? initCompany() : bootstrapDashboard())
</script>

<style scoped>
.main {
  min-height: 100vh;
  background-color: #f4f8ff;
  background-image:
    radial-gradient(circle at 12% 0%, rgba(59, 130, 246, 0.16), transparent 50%),
    radial-gradient(circle at 90% 8%, rgba(6, 182, 212, 0.12), transparent 45%),
    linear-gradient(rgba(59, 130, 246, 0.05) 1rpx, transparent 1rpx),
    linear-gradient(90deg, rgba(59, 130, 246, 0.05) 1rpx, transparent 1rpx);
  background-size: 100% 100%, 100% 100%, 48rpx 48rpx, 48rpx 48rpx;
  box-sizing: border-box;
}

.mains {
  padding: 28rpx 28rpx calc(68rpx + env(safe-area-inset-bottom));
}

.tab-bar-container {
  white-space: nowrap;
  width: 100%;
  height: 92rpx;
  margin-bottom: 20rpx;
}

.tab-bar {
  display: inline-flex;
  white-space: nowrap;
  padding: 0 10rpx;
}

.tab-item-btn {
  margin-right: 48rpx;
}

.activeTabs {
  color: #2563eb;
  font-size: 34rpx;
  font-weight: bold;
  height: 50rpx;
  line-height: 50rpx;
}

.tabss {
  color: #64748b;
  font-size: 30rpx;
  height: 50rpx;
  line-height: 50rpx;
}

.underline {
  background: linear-gradient(90deg, #06b6d4, #2563eb);
  height: 6rpx;
  border-radius: 24rpx;
  margin-top: 10rpx;
  box-shadow: 0 2rpx 8rpx rgba(37, 99, 235, 0.35);
}

.headImg {
  position: relative;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 30rpx;
  border: 1rpx solid rgba(59, 130, 246, 0.2);
  box-shadow: 0 8rpx 24rpx rgba(37, 99, 235, 0.1);
}

.headImg image {
  width: 100%;
  height: 180rpx;
  display: block;
}

.threadData {
  position: relative;
  padding: 36rpx 28rpx;
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.97), rgba(244, 249, 255, 0.94));
  border: 1rpx solid rgba(59, 130, 246, 0.16);
  border-radius: 28rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 12rpx 32rpx rgba(37, 99, 235, 0.08);
  overflow: hidden;
}

.threadData_1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12rpx;
}

.threadData_2 {
  display: flex;
  align-items: center;
  font-size: 30rpx;
  color: #0f172a;
  font-weight: bold;
  letter-spacing: 2rpx;
  flex-shrink: 0;
}

.threadData_2::before {
  content: '';
  width: 6rpx;
  height: 28rpx;
  margin-right: 14rpx;
  border-radius: 4rpx;
  background: linear-gradient(180deg, #06b6d4, #2563eb);
  box-shadow: 0 2rpx 8rpx rgba(6, 182, 212, 0.45);
}

.threadTab {
  display: flex;
  align-items: center;
}

.dateSel {
  width: 163rpx;
  height: 60rpx;
  line-height: 60rpx;
  background: #f8fafc;
  border: 1rpx solid rgba(59, 130, 246, 0.12);
  color: #334155;
  padding: 0 10rpx;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60rpx;
}

.pickerTitle {
  flex: 1;
  font-size: 24rpx;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #475569;
}

.picker-arrow {
  width: 22rpx;
  height: 18rpx;
  flex-shrink: 0;
}

.threadData1_5 {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 16rpx;
  margin-top: 30rpx;
}

.threadData1 {
  display: flex;
  align-items: center;
  width: calc((100% - 32rpx) / 3);
  padding: 16rpx 8rpx;
  box-sizing: border-box;
  background: linear-gradient(135deg, rgba(239, 246, 255, 0.95), rgba(255, 255, 255, 0.95));
  border: 1rpx solid rgba(59, 130, 246, 0.14);
  border-radius: 18rpx;
  box-shadow: 0 4rpx 12rpx rgba(37, 99, 235, 0.05);
}

.metric-icon {
  width: 64rpx;
  height: 64rpx;
  flex-shrink: 0;
}

.metric-chevron {
  width: 23rpx;
  height: 23rpx;
  margin-left: 6rpx;
}

.threadData1_1 {
  display: flex;
  align-items: center;
}

.threadData1_2 {
  color: #0f172a;
  font-size: 36rpx;
  font-weight: bold;
  word-break: break-all;
}

.threadData1_3 {
  font-size: 24rpx;
  color: #64748b;
}

.threadData1_4 {
  margin-left: 10rpx;
  min-width: 0;
}

.chart-wrap {
  margin-top: 20rpx;
}

.legend {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-top: 28rpx;
  flex-wrap: wrap;
}

.legend_1 {
  display: flex;
  align-items: center;
  font-size: 22rpx;
  margin-bottom: 12rpx;
}

.legend-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 100rpx;
}

.legend-name {
  margin: 0 8rpx 0 10rpx;
}

.tag {
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  margin-top: 24rpx;
}

.tag1 {
  width: 32%;
  padding: 16rpx 8rpx;
  box-sizing: border-box;
  background: #eff6ff;
  border: 1rpx solid rgba(59, 130, 246, 0.18);
  border-radius: 16rpx;
  color: #2563eb;
  font-size: 26rpx;
  text-align: center;
  margin-bottom: 20rpx;
  margin-right: 1%;
}

.tag3 {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 0;
  width: 32%;
  margin-bottom: 20rpx;
}

.tag2 {
  font-size: 26rpx;
  color: #2563eb;
}

.tag-arrow-down {
  width: 20rpx;
  height: 10rpx;
  margin-left: 6rpx;
}

.tag-arrow-up {
  width: 24rpx;
  height: 24rpx;
  margin-left: 6rpx;
}

.statistics {
  margin-top: 32rpx;
}

.tcstatistics {
  display: flex;
  justify-content: space-between;
  color: #475569;
  font-size: 26rpx;
  margin-bottom: 16rpx;
}

.timeSel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 30rpx;
}

.dateSel1 {
  width: 200rpx;
  height: 60rpx;
  line-height: 60rpx;
  background: #f8fafc;
  border: 1rpx solid rgba(59, 130, 246, 0.12);
  padding: 0 16rpx;
  border-radius: 12rpx;
  color: #334155;
  box-sizing: border-box;
}

.sel {
  width: 108rpx;
  height: 60rpx;
  text-align: center;
  line-height: 60rpx;
  border-radius: 12rpx;
  background: linear-gradient(135deg, #22d3ee, #2563eb);
  color: #ffffff;
  font-size: 26rpx;
  box-shadow: 0 4rpx 14rpx rgba(37, 99, 235, 0.28);
}

.zjx {
  color: #94a3b8;
}

.functionTab {
  display: flex;
  justify-content: space-around;
  align-items: center;
  width: 240rpx;
  height: 60rpx;
  background: #f1f5f9;
  border: 1rpx solid rgba(59, 130, 246, 0.1);
  border-radius: 12rpx;
  margin-right: 16rpx;
  padding: 4rpx;
  box-sizing: border-box;
}

.functionTab_1 {
  width: 116rpx;
  height: 52rpx;
  background: linear-gradient(135deg, #22d3ee, #6366f1);
  text-align: center;
  line-height: 52rpx;
  border-radius: 10rpx;
  color: #ffffff;
  font-size: 26rpx;
  font-weight: bold;
  box-shadow: 0 4rpx 12rpx rgba(37, 99, 235, 0.25);
}

.functionTab_2 {
  width: 116rpx;
  height: 52rpx;
  text-align: center;
  line-height: 52rpx;
  color: #64748b;
  font-size: 26rpx;
}

.table {
  display: flex;
  flex-direction: column;
  border: 1rpx solid rgba(59, 130, 246, 0.2);
  border-radius: 16rpx;
  overflow: hidden;
  margin-top: 30rpx;
  background: #ffffff;
}

.table-row {
  display: flex;
  border-bottom: 1rpx solid rgba(59, 130, 246, 0.12);
}

.table-row:last-child {
  border-bottom: none;
}

.table-row:nth-child(even) {
  background: rgba(239, 246, 255, 0.55);
}

.table-cell {
  width: 14.28%;
  text-align: center;
  border-right: 1rpx solid rgba(59, 130, 246, 0.1);
  padding: 24rpx 8rpx;
  font-size: 22rpx;
  color: #334155;
  word-wrap: break-word;
  font-variant-numeric: tabular-nums;
  box-sizing: border-box;
}

.table-cell:last-child {
  border-right: none;
}

.table-head {
  background: linear-gradient(180deg, #eff6ff, #e8f1ff);
  color: #2563eb;
  font-weight: bold;
}

.compare-charts {
  margin-top: 20rpx;
}

.company .threadData1:last-child { width: calc((200% - 16rpx) / 3); }
.company .threadData1_2 { font-size: 30rpx; }
.company .metric-icon { width: 48rpx; height: 48rpx; }
.company .threadData1_3 { font-size: 22rpx; white-space: nowrap; }
.company .metric-chevron { width: 16rpx; margin-left: 0; }
.company .legend_1, .company .table-cell { overflow-wrap: anywhere; min-width: 0; }
.company .table-row:last-child { font-weight: bold; }
.rates, .hint { margin-top: 24rpx; color: #64748b; font-size: 23rpx; line-height: 1.6; }
.rates { display: flex; justify-content: space-between; color: #2563eb; }
</style>
