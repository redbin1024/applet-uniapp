<template>
  <view class="main">
    <!-- 宝宝基础信息卡片 -->
    <view class="content">
      <view class="title">基础信息</view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list-label">宝妈姓名</view>
        <view class="list-value">{{ babyDetail.momName || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list-label">宝宝姓名</view>
        <view class="list-value">
          <picker
            mode="selector"
            :value="babyPickerIndex"
            :range="babyOptions"
            range-key="babyName"
            @change="handleBabyChange"
          >
            <view class="picker-row">
              <view class="picker-title">{{ babyDetail.babyName || '--' }}</view>
              <image
                src="http://cdn.xiaodingdang1.com/2025/02/14/efeadb3b0f6f49abb8b3473bcf0fe8eb.png"
                class="arrow-icon"
              />
            </view>
          </picker>
        </view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list-label">宝宝性别</view>
        <view class="list-value">{{ babyDetail.gender || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list-label">出生身高</view>
        <view class="list-value">{{ babyDetail.birthHeight || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list-label">出生体重</view>
        <view class="list-value">{{ babyDetail.birthWeight || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list-label">出生日期</view>
        <view class="list-value">{{ babyDetail.birthDate || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list-label">分娩医院</view>
        <view class="list-value">{{ babyDetail.deliveryHospital || '--' }}</view>
      </view>
    </view>

    <!-- 月份选择 -->
    <view class="content">
      <view class="title-sub">选择日期</view>
      <view class="time-row">
        <picker mode="date" header-text="选择时间" fields="month" :value="selectedMonth" @change="handleDateChange">
          <view class="picker-left">{{ selectedMonth || '请选择时间' }}</view>
        </picker>
        <image
          src="http://cdn.xiaodingdang1.com/2025/02/18/960b1a3c26dd4c1796d950d30cabded9.png"
          class="date-icon"
        />
      </view>
    </view>

    <!-- 四项成长曲线图表 -->
    <view class="content">
      <view class="title">宝宝体重(kg)</view>
      <view class="chart-wrap">
        <report-chart :option="weightChartOption" canvas-id="nurseWeightChart" height="400rpx" />
      </view>
    </view>

    <view class="content">
      <view class="title">宝宝身高(cm)</view>
      <view class="chart-wrap">
        <report-chart :option="heightChartOption" canvas-id="nurseHeightChart" height="400rpx" />
      </view>
    </view>

    <view class="content">
      <view class="title">宝宝体温(°C)</view>
      <view class="chart-wrap">
        <report-chart :option="tempChartOption" canvas-id="nurseTempChart" height="400rpx" />
      </view>
    </view>

    <view class="content">
      <view class="title">宝宝黄疸(md/dl)</view>
      <view class="chart-wrap">
        <report-chart :option="jaundiceChartOption" canvas-id="nurseJaundiceChart" height="400rpx" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  fetchBabyAnalysis,
  fetchBabyDetailByCustomerId,
  fetchBabyInfoDetail,
  keepRawId,
} from '../../api.js'
import { useShare } from '../../../../composables/useShare.js'

useShare()

const babyOptions = ref([])
const babyPickerIndex = ref(0)
const babyDetail = ref({})
const babyId = ref('')
const selectedMonth = ref('')
const analysisDates = ref([])
const weightSeries = ref([])
const heightSeries = ref([])
const tempSeries = ref([])
const jaundiceSeries = ref([])

/**
 * 构建折线面积图通用 ECharts 配置项。
 *
 * @param {string[]} dates X 轴日期标签数组
 * @param {Array<number | string>} values Y 轴指标数值数组
 * @param {string} unitName Y 轴单位名称
 * @returns {Record<string, any>} ECharts option 对象
 */
function buildLineChartOption(dates, values, unitName) {
  return {
    animation: false,
    grid: { left: 44, right: 16, top: 36, bottom: 36 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
    },
    yAxis: [
      {
        type: 'value',
        name: unitName,
        axisLabel: {
          formatter: '{value}',
          interval: 0,
          rotate: -30,
        },
      },
    ],
    series: [
      {
        data: values,
        type: 'line',
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#D2ECFF' },
              { offset: 1, color: '#ffffff' },
            ],
          },
        },
        itemStyle: {
          color: '#3F6FFF',
        },
      },
    ],
  }
}

const weightChartOption = computed(() =>
  buildLineChartOption(analysisDates.value, weightSeries.value, 'kg'),
)
const heightChartOption = computed(() =>
  buildLineChartOption(analysisDates.value, heightSeries.value, 'cm'),
)
const tempChartOption = computed(() =>
  buildLineChartOption(analysisDates.value, tempSeries.value, '°C'),
)
const jaundiceChartOption = computed(() =>
  buildLineChartOption(analysisDates.value, jaundiceSeries.value, '(md/dl)'),
)

/**
 * 拉取宝宝成长曲线分析数据并刷新四项趋势序列。
 *
 * @param {string} targetBabyId 宝宝 ID
 * @returns {Promise<void>}
 */
async function loadBabyAnalysis(targetBabyId) {
  if (!targetBabyId) return
  try {
    const data = await fetchBabyAnalysis({
      babyId: keepRawId(targetBabyId),
      time: selectedMonth.value,
    })
    const list = Array.isArray(data) ? data : []
    const dates = []
    const weights = []
    const heights = []
    const temps = []
    const jaundices = []
    list.forEach((item) => {
      const dateStr = item.createTime ? String(item.createTime).substring(0, 10) : ''
      dates.push(dateStr)
      jaundices.push(item.jaundiceValue)
      weights.push(item.weight)
      heights.push(item.height)
      temps.push(item.temperature)
    })
    analysisDates.value = dates
    weightSeries.value = weights
    heightSeries.value = heights
    tempSeries.value = temps
    jaundiceSeries.value = jaundices
  } catch (err) {
    uni.showToast({ title: err?.message || '获取成长趋势失败', icon: 'none' })
  }
}

/**
 * 拉取宝宝档案基础信息。
 *
 * @param {string} targetBabyId 宝宝 ID
 * @returns {Promise<void>}
 */
async function loadBabyInfo(targetBabyId) {
  if (!targetBabyId) return
  try {
    const data = await fetchBabyInfoDetail(targetBabyId)
    babyDetail.value = data || {}
  } catch (err) {
    uni.showToast({ title: err?.message || '获取宝宝信息失败', icon: 'none' })
  }
}

/**
 * 按客户 ID 拉取名下宝宝列表并默认展示第一位宝宝。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<void>}
 */
async function loadBabiesByCustomer(customerId) {
  if (!customerId) return
  try {
    const list = await fetchBabyDetailByCustomerId(customerId)
    babyOptions.value = Array.isArray(list) ? list : []
    if (babyOptions.value.length > 0) {
      babyPickerIndex.value = 0
      const firstId = keepRawId(babyOptions.value[0].babyId)
      babyId.value = firstId
      loadBabyInfo(firstId)
      loadBabyAnalysis(firstId)
    }
  } catch (err) {
    uni.showToast({ title: err?.message || '获取宝宝列表失败', icon: 'none' })
  }
}

/**
 * 切换选中的宝宝并刷新基础信息与成长图表。
 *
 * @param {any} e 选择器变更事件
 * @returns {void}
 */
function handleBabyChange(e) {
  const index = Number(e?.detail?.value || 0)
  const target = babyOptions.value[index]
  if (!target) return
  babyPickerIndex.value = index
  babyId.value = keepRawId(target.babyId)
  loadBabyInfo(babyId.value)
  loadBabyAnalysis(babyId.value)
}

/**
 * 切换统计月份并刷新宝宝成长曲线。
 *
 * @param {any} e 日期选择器变更事件
 * @returns {void}
 */
function handleDateChange(e) {
  selectedMonth.value = e?.detail?.value || ''
  loadBabyAnalysis(babyId.value)
}

onLoad((options = {}) => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  selectedMonth.value = `${year}-${month}`
  if (options.customerId) {
    loadBabiesByCustomer(keepRawId(options.customerId))
  }
})
</script>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #eff2f5;
  padding: 24rpx;
  box-sizing: border-box;
}

.content {
  background: #ffffff;
  border-radius: 18rpx;
  padding: 24rpx 28rpx;
  margin-bottom: 24rpx;
}

.title {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}

.fgx {
  background: #ebebeb;
  height: 1rpx;
  width: 100%;
  margin: 26rpx 0;
}

.list {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 28rpx;
}

.list-label {
  color: #828282;
  width: 30%;
}

.list-value {
  color: #333333;
  width: 70%;
  text-align: right;
}

.picker-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.picker-title {
  color: #333333;
}

.arrow-icon {
  width: 30rpx;
  height: 30rpx;
}

.title-sub {
  font-size: 28rpx;
  color: #828282;
  font-weight: bold;
}

.time-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f0f4ff;
  padding: 16rpx 20rpx;
  border-radius: 10rpx;
  color: #3f6fff;
  font-size: 28rpx;
  margin-top: 15rpx;
}

.picker-left {
  display: flex;
  align-items: center;
}

.date-icon {
  width: 26rpx;
  height: 26rpx;
}

.chart-wrap {
  width: 100%;
  margin-top: 16rpx;
}
</style>
