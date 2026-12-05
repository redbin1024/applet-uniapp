<template>
  <view class="page-container">
    <view class="status1">
      <view class="status" @tap="handleQuitFullScreen">
        <image
          src="http://cdn.xiaodingdang1.com/2025/01/15/a53bf792ade94dfb814fa9b5b1648bfb.png"
          style="width: 24rpx; height: 22rpx;"
        />
        <view class="status2">退出横屏</view>
      </view>
      <view class="status">
        <view class="status1_2"></view>
        <view class="status2">保留</view>
      </view>
      <view class="status">
        <view class="status1_3"></view>
        <view class="status2">待入住</view>
      </view>
      <view class="status">
        <view class="status1_4"></view>
        <view class="status2">入住</view>
      </view>
    </view>

    <view class="table-container">
      <scroll-view
        class="scroll-container"
        scroll-x
        scroll-y
        enhanced
        :show-scrollbar="false"
        fast-deceleration
        using-sticky
      >
        <view>
          <view class="grid-container" :style="{ width: totalWidth + 60 + 'rpx' }">
            <view class="fixed-header">房型</view>
            <view
              v-for="item in headerList"
              :key="item.yearMonth"
              class="month-header"
              :style="{ width: item.width + 'rpx' }"
            >
              <text class="month-text">{{ item.text }}</text>
              <text class="days-count">({{ item.daysInMonth }}天)</text>
            </view>
          </view>

          <view class="table-content" :style="{ width: totalWidth + 60 + 'rpx' }">
            <view class="fixed-column">
              <view v-for="(item, index) in tableData" :key="index" class="fixed-cell">
                <view class="room-number">{{ item.roomNumber }}</view>
                <view class="room-type">{{ item.roomName }}</view>
              </view>
            </view>
            <view class="rows-body">
              <view v-for="(row, rowIdx) in tableData" :key="rowIdx" class="table-row">
                <block v-for="(cell, cellIdx) in row.cells" :key="cellIdx">
                  <view
                    v-if="cell.status != 0"
                    class="table-cell"
                    :class="'cell-status-' + cell.status"
                    :style="{ left: cell.offset - 50 + 'rpx', width: cell.width + 'rpx' }"
                    @tap="openOrderDetail(cell)"
                  >
                    <view class="cell-content">
                      <view class="cell-date">{{ cell.startTime }}</view>
                      <view class="cell-name">{{ cell.customerName }}</view>
                      <view class="cell-date">{{ cell.endTime }}</view>
                    </view>
                  </view>
                </block>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
      <view class="baseSty"></view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { fetchOccupationRange } from '../../api.js'

const DAY_WIDTH = 5

const date1 = ref('')
const date2 = ref('')
const suiteId = ref('')
const baseDate = ref('')
const totalWidth = ref(0)
const headerList = ref([])
const tableData = ref([])

/**
 * 两位补零格式化。
 *
 * @param {number} n 数值
 * @returns {string} 补零字符串
 */
function pad2(n) {
  return n < 10 ? `0${n}` : String(n)
}

/**
 * 获取当前日期往后 6 个月的 YYYY-MM 字符串。
 *
 * @returns {string} 年月字符串
 */
function getSixMonthsLaterYm() {
  const d = new Date()
  d.setMonth(d.getMonth() + 6)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`
}

/**
 * 生成横屏月份表头列表并统计总宽。
 *
 * @param {string} startDate 开始年月 YYYY-MM
 * @param {string} endDate 结束年月 YYYY-MM
 * @returns {void}
 */
function generateMonthHeaders(startDate, endDate) {
  const [sy, sm] = String(startDate).split('-').map(Number)
  const [ey, em] = String(endDate).split('-').map(Number)
  const start = new Date(sy, sm - 1, 1)
  const end = new Date(ey, em - 1, 1)
  const headers = []
  let total = 0

  for (let d = new Date(start); d <= end; d.setMonth(d.getMonth() + 1)) {
    const y = d.getFullYear()
    const m = d.getMonth() + 1
    const daysInMonth = new Date(y, m, 0).getDate()
    const width = daysInMonth * DAY_WIDTH
    headers.push({
      text: `${m}月`,
      width,
      daysInMonth,
      yearMonth: `${y}-${pad2(m)}`,
    })
    total += width
  }

  headerList.value = headers
  totalWidth.value = total
  baseDate.value = `${startDate}-01`
}

/**
 * 计算单个占用记录的宽度与左偏移（单位 rpx）。
 *
 * @param {string} startDate 开始日期
 * @param {string} endDate 结束日期
 * @returns {{ width: number, offset: number }} 宽度与偏移量
 */
function calculateCellPosition(startDate, endDate) {
  const start = new Date(String(startDate || '').replace(/-/g, '/'))
  const end = new Date(String(endDate || '').replace(/-/g, '/'))
  const base = new Date(String(baseDate.value || '').replace(/-/g, '/'))
  const days = (end - start) / (1000 * 60 * 60 * 24)
  const offsetDays = (start - base) / (1000 * 60 * 60 * 24)
  return {
    width: Math.max(days * DAY_WIDTH, 0),
    offset: offsetDays * DAY_WIDTH,
  }
}

/**
 * 加载横屏房态占用数据并初始化时间轴表格。
 *
 * @returns {Promise<void>}
 */
async function loadOccupationRange() {
  const params = {}
  if (date1.value && date1.value !== '请选择开始时间') params.start = date1.value
  if (date2.value && date2.value !== '请选择结束时间') params.end = date2.value
  if (suiteId.value) params.suitesId = suiteId.value

  try {
    const rawData = await fetchOccupationRange(params)
    generateMonthHeaders(date1.value, date2.value)
    tableData.value = (Array.isArray(rawData) ? rawData : []).map((row) => ({
      ...row,
      cells: (row.occupations || []).map((cell) => {
        const pos = calculateCellPosition(cell.startTime, cell.endTime)
        return {
          ...cell,
          width: pos.width,
          offset: pos.offset,
          startTime: cell.startTime ? cell.startTime.substring(5) : '',
          endTime: cell.endTime ? cell.endTime.substring(5) : '',
        }
      }),
    }))
  } catch (err) {
    uni.showToast({ title: err?.message || '加载横屏房态失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 退出横屏返回上一页。
 *
 * @returns {void}
 */
function handleQuitFullScreen() {
  uni.navigateBack({ delta: 1 })
}

/**
 * 点击占用色块查看对应订单详情。
 *
 * @param {Record<string, any>} cell 占用单元格数据
 * @returns {void}
 */
function openOrderDetail(cell) {
  if (!cell || !cell.customerId) return
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/newOrderDetil/orderDetil?customerId=${cell.customerId}`,
  })
}

onLoad((options) => {
  const now = new Date()
  const fallbackStart = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`
  date1.value = (options && options.date1) || fallbackStart
  date2.value = (options && options.date2) || getSixMonthsLaterYm()
  suiteId.value = (options && options.suitesId) || ''
})

onShow(() => {
  loadOccupationRange()
})
</script>

<style lang="scss" scoped>
.page-container {
  background: #f3f3f3;
  min-height: 100vh;
}

.status1 {
  display: flex;
  justify-content: space-around;
  padding: 10rpx 100rpx 10rpx 100rpx;
  background: #ffffff;
}

.status {
  display: flex;
  align-items: center;
}

.status2 {
  margin-left: 12rpx;
  color: #000000;
  font-size: 15rpx;
  font-weight: bold;
}

.status1_2 {
  width: 24rpx;
  height: 22rpx;
  background: #5acd74;
  border-radius: 4rpx;
}

.status1_3 {
  width: 24rpx;
  height: 22rpx;
  background: #ffad2f;
  border-radius: 4rpx;
}

.status1_4 {
  width: 24rpx;
  height: 22rpx;
  background: #f84343;
  border-radius: 4rpx;
}

.table-container {
  position: relative;
  width: 100%;
}

.scroll-container {
  width: 100%;
  position: relative;
  height: 315rpx;
}

.grid-container {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  min-width: 100%;
  position: sticky;
  top: -2rpx;
  z-index: 999;
}

.fixed-header {
  height: 30rpx;
  line-height: 30rpx;
  background: #ebebeb;
  text-align: center;
  font-weight: bold;
  position: sticky;
  left: 0;
  top: 0;
  width: 59rpx;
  flex-shrink: 0;
  z-index: 10;
  font-size: 15rpx;
}

.month-header {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30rpx;
  background: #ebebeb;
  border-right: 1rpx solid #000000;
  box-sizing: border-box;
  flex-shrink: 0;
}

.month-text {
  font-size: 15rpx;
  font-weight: bold;
}

.days-count {
  font-size: 13rpx;
  color: #999;
  margin-left: 10rpx;
}

.table-content {
  position: relative;
  background: #fff;
  display: flex;
}

.fixed-column {
  display: inline-block;
  position: sticky;
  left: 0;
  top: 30rpx;
  width: 59rpx;
  flex-shrink: 0;
  z-index: 10;
  background: #fff;
  border-right: 2rpx solid #ebebeb;
  box-shadow: 4rpx 0 8rpx rgba(0, 0, 0, 0.1);
}

.fixed-cell {
  height: 40rpx;
  line-height: 40rpx;
  box-sizing: content-box;
  text-align: center;
  border-bottom: 2rpx solid #ebebeb;
  background: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.room-number {
  font-size: 12rpx;
  font-weight: bold;
  color: #333;
  line-height: 1.2;
}

.room-type {
  font-size: 8rpx;
  color: #666;
  line-height: 1.2;
  margin-top: 4rpx;
}

.rows-body {
  position: relative;
  flex: 1;
}

.table-row {
  position: relative;
  height: 42rpx;
}

.table-cell {
  position: absolute;
  height: 32rpx;
  top: 5rpx;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10rpx;
  box-sizing: border-box;
}

.cell-status-1 {
  background: #f84343;
  color: #fff;
}

.cell-status-2 {
  background: #ffad2f;
  color: #fff;
}

.cell-status-3 {
  background: #5acd74;
  color: #fff;
}

.cell-content {
  display: flex;
  width: 100%;
  justify-content: center;
}

.cell-date {
  font-size: 10rpx;
}

.cell-name {
  font-size: 10rpx;
  text-align: center;
  margin: 0 5px;
  padding: 0 5rpx;
  border-left: 2rpx solid rgba(255, 255, 255, 0.8);
  border-right: 2rpx solid rgba(255, 255, 255, 0.8);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.baseSty {
  background: #fff;
}
</style>
