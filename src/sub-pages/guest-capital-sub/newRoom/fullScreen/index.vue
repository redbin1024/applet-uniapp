<template>
  <view
    class="page-container"
    :style="{
      paddingLeft: layoutInsets.paddingLeft + 'px',
      paddingRight: layoutInsets.paddingRight + 'px',
      paddingTop: layoutInsets.paddingTop + 'px',
    }"
  >
    <!-- 顶部状态图例与退出横屏栏（右侧自动避让微信胶囊） -->
    <view class="status1" :style="{ marginRight: layoutInsets.headerMarginRight + 'px' }">
      <view class="legend-row">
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
      <view class="status full-action" @tap="handleQuitFullScreen">
        <image
          src="http://cdn.xiaodingdang1.com/2025/01/15/a53bf792ade94dfb814fa9b5b1648bfb.png"
          class="quit-icon"
        />
        <view class="status2">退出横屏</view>
      </view>
    </view>

    <!-- 可滚动时间轴表格 -->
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
          <view class="grid-container" :style="{ width: totalWidth + FIXED_COL_WIDTH + 'rpx' }">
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

          <view class="table-content" :style="{ width: totalWidth + FIXED_COL_WIDTH + 'rpx' }">
            <view class="fixed-column">
              <view v-for="item in tableData" :key="item.key" class="fixed-cell">
                <view class="room-number">{{ item.roomNumber }}</view>
                <view class="room-type">{{ item.roomName }}</view>
              </view>
            </view>
            <view class="scrollable-content">
              <view class="grid-bg-container">
                <view
                  v-for="item in headerList"
                  :key="item.yearMonth"
                  class="grid-bg-line"
                  :style="{ width: item.width + 'rpx' }"
                ></view>
              </view>

              <view class="rows-wrapper">
                <view v-for="row in tableData" :key="row.key" class="table-row">
                  <view
                    v-for="cell in row.cells"
                    :key="cell.key"
                    class="table-cell"
                    :class="'cell-status-' + cell.status"
                    :style="{ left: cell.offset + 'rpx', width: cell.width + 'rpx' }"
                    @tap="openOrderDetail(cell)"
                  >
                    <view class="cell-content">
                      <view class="cell-date">{{ cell.startTime }}</view>
                      <view class="cell-name">
                        {{ cell.customerName }}
                        <view v-if="cell.hasMultiRooms" class="cell-multi-badge">拼</view>
                      </view>
                      <view class="cell-date">{{ cell.endTime }}</view>
                    </view>
                    <view v-if="cell.roomPath" class="cell-room-path">
                      {{ cell.roomPath }}
                    </view>
                  </view>
                </view>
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
import { ref, shallowRef } from 'vue'
import { onLoad, onResize, onShow } from '@dcloudio/uni-app'
import { fetchOccupationRange } from '../../api.js'
import {
  buildTimelineHeaders,
  buildTimelineRows,
  formatYearMonth,
  getMonthsLaterYm,
} from '../room-utils.js'

const DAY_WIDTH = 6
const FIXED_COL_WIDTH = 76
const MIN_PATH_WIDTH = 55

const startMonth = ref('')
const endMonth = ref('')
const suiteId = ref('')
const totalWidth = ref(0)
const headerList = shallowRef([])
const tableData = shallowRef([])
const layoutInsets = ref({
  paddingTop: 8,
  paddingLeft: 12,
  paddingRight: 12,
  headerMarginRight: 104,
})

let requestSeq = 0

/**
 * 计算横屏模式下的安全区与右上角微信胶囊避让边距（单位 px）。
 *
 * @returns {void}
 */
function updateLayoutInsets() {
  try {
    const win = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    const menu = uni.getMenuButtonBoundingClientRect ? uni.getMenuButtonBoundingClientRect() : null
    const windowWidth = win?.windowWidth || 0
    const safeLeft = win?.safeArea?.left || 0
    const safeRight =
      windowWidth && win?.safeArea?.right ? Math.max(windowWidth - win.safeArea.right, 0) : 0

    const paddingLeft = Math.max(safeLeft, 12)
    const paddingRight = Math.max(safeRight, 12)
    const paddingTop = menu?.top ? Math.max(menu.top - 2, 6) : 8

    const capsuleRightSpan =
      menu && windowWidth && menu.left > 0
        ? Math.max(windowWidth - menu.left + 12, 108)
        : 108

    layoutInsets.value = {
      paddingTop,
      paddingLeft,
      paddingRight,
      headerMarginRight: Math.max(capsuleRightSpan - paddingRight, 0),
    }
  } catch (e) {
    layoutInsets.value = {
      paddingTop: 8,
      paddingLeft: 12,
      paddingRight: 12,
      headerMarginRight: 104,
    }
  }
}

/**
 * 加载横屏房态占用数据并初始化时间轴表格。
 *
 * @returns {Promise<void>}
 */
async function loadOccupationRange() {
  const seq = ++requestSeq
  const params = {}
  if (startMonth.value && startMonth.value !== '请选择开始时间') params.start = startMonth.value
  if (endMonth.value && endMonth.value !== '请选择结束时间') params.end = endMonth.value
  if (suiteId.value) params.suitesId = suiteId.value

  try {
    const rawData = await fetchOccupationRange(params)
    if (seq !== requestSeq) return
    const { headers, totalWidth: nextWidth, baseTimestamp } = buildTimelineHeaders(
      startMonth.value,
      endMonth.value,
      DAY_WIDTH,
    )
    headerList.value = headers
    totalWidth.value = nextWidth
    tableData.value = buildTimelineRows(rawData, baseTimestamp, DAY_WIDTH, MIN_PATH_WIDTH)
  } catch (err) {
    if (seq === requestSeq) {
      uni.showToast({ title: err?.message || '加载横屏房态失败', icon: 'none', duration: 2000 })
    }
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
  startMonth.value = (options && options.date1) || formatYearMonth(now)
  endMonth.value = (options && options.date2) || getMonthsLaterYm(6, now)
  suiteId.value = (options && options.suitesId) || ''
  updateLayoutInsets()
})

onShow(() => {
  updateLayoutInsets()
  loadOccupationRange()
})

onResize(() => {
  updateLayoutInsets()
})
</script>

<style lang="scss" scoped>
.page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(160deg, #f8fafd 0%, #eef3ff 100%);
  color: #1f2937;
  padding-bottom: calc(10rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  overflow: hidden;
}

.status1 {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
  padding: 8rpx 14rpx;
  background: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 8rpx 20rpx rgba(15, 23, 42, 0.08);
}

.legend-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.status {
  display: flex;
  align-items: center;
  gap: 6rpx;
}

.status2 {
  color: #6b7280;
  font-size: 13rpx;
}

.status1_2 {
  width: 10rpx;
  height: 10rpx;
  background: #14b8a6;
  border-radius: 50%;
}

.status1_3 {
  width: 10rpx;
  height: 10rpx;
  background: #fb923c;
  border-radius: 50%;
}

.status1_4 {
  width: 10rpx;
  height: 10rpx;
  background: #f43f5e;
  border-radius: 50%;
}

.full-action {
  padding: 5rpx 12rpx;
  background: #f1f5ff;
  border-radius: 10rpx;
  border: 1rpx solid #e3e9ff;
}

.full-action .status2 {
  color: #475569;
  font-weight: 600;
}

.quit-icon {
  width: 16rpx;
  height: 15rpx;
}

/* 时间轴表格 */
.table-container {
  flex: 1;
  height: 0;
  position: relative;
  width: 100%;
  background: #ffffff;
  border-radius: 14rpx;
  box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.scroll-container {
  width: 100%;
  position: relative;
  height: 100%;
}

.grid-container {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  min-width: 100%;
  position: sticky;
  top: 0;
  z-index: 999;
  background: #f1f5f9;
}

.fixed-header {
  height: 40rpx;
  line-height: 40rpx;
  background: #f1f5f9;
  text-align: center;
  font-weight: 600;
  position: sticky;
  left: 0;
  top: 0;
  width: 76rpx;
  flex-shrink: 0;
  z-index: 10;
  color: #475569;
  font-size: 13rpx;
}

.month-header {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40rpx;
  background: #f1f5f9;
  border-right: 1rpx solid #e2e8f0;
  box-sizing: border-box;
  flex-shrink: 0;
}

.month-text {
  font-size: 14rpx;
  font-weight: 600;
  color: #1f2937;
}

.days-count {
  font-size: 11rpx;
  color: #94a3b8;
  margin-left: 6rpx;
}

.table-content {
  position: relative;
  background: #ffffff;
  display: flex;
}

.fixed-column {
  display: inline-block;
  position: sticky;
  left: 0;
  top: 40rpx;
  width: 76rpx;
  flex-shrink: 0;
  z-index: 10;
  background: #ffffff;
  border-right: 1rpx solid #eef2f7;
  box-shadow: 6rpx 0 14rpx rgba(15, 23, 42, 0.08);
}

.scrollable-content {
  position: relative;
  flex: 1;
}

.grid-bg-container {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  display: flex;
  pointer-events: none;
  z-index: 0;
}

.grid-bg-line {
  box-sizing: border-box;
  flex-shrink: 0;
  border-right: 1rpx solid #e2e8f0;
  height: 100%;
}

.rows-wrapper {
  position: relative;
  z-index: 1;
}

.fixed-cell {
  height: 46rpx;
  box-sizing: content-box;
  text-align: center;
  border-bottom: 1rpx solid #eef2f7;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.room-number {
  font-size: 14rpx;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}

.room-type {
  font-size: 10rpx;
  color: #94a3b8;
  line-height: 1.2;
  margin-top: 2rpx;
  max-width: 68rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-row {
  position: relative;
  height: 46rpx;
  border-bottom: 1rpx solid #e2e8f0;
  box-sizing: content-box;
}

.table-cell {
  position: absolute;
  height: 40rpx;
  top: 3rpx;
  border-radius: 9rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 10rpx;
  box-sizing: border-box;
  box-shadow: 0 5rpx 12rpx rgba(15, 23, 42, 0.16);
}

.cell-status-1 {
  background: linear-gradient(90deg, #fb7185, #f43f5e);
  color: #ffffff;
}

.cell-status-2 {
  background: linear-gradient(90deg, #fb923c, #f97316);
  color: #ffffff;
}

.cell-status-3 {
  background: linear-gradient(90deg, #2dd4bf, #14b8a6);
  color: #ffffff;
}

.cell-content {
  display: flex;
  justify-content: space-between;
  width: 100%;
  align-items: center;
}

.cell-date {
  font-size: 11rpx;
  flex: 0 0 auto;
  opacity: 0.85;
}

.cell-name {
  font-size: 12rpx;
  flex: 1;
  text-align: center;
  margin: 0 6rpx;
  padding: 0 6rpx;
  border-left: 1rpx solid rgba(255, 255, 255, 0.6);
  border-right: 1rpx solid rgba(255, 255, 255, 0.6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 600;
}

.cell-multi-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 9rpx;
  font-weight: 700;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.3);
  border: 1rpx solid rgba(255, 255, 255, 0.6);
  border-radius: 5rpx;
  padding: 1rpx 4rpx;
  margin-left: 4rpx;
  vertical-align: middle;
  line-height: 1.3;
}

.cell-room-path {
  font-size: 9rpx;
  color: rgba(255, 255, 255, 0.78);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  padding: 0 6rpx;
  box-sizing: border-box;
  margin-top: -1rpx;
  letter-spacing: 0.5rpx;
}

.baseSty {
  background: #ffffff;
}
</style>
