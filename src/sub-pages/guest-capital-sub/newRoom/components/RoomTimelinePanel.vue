<template>
  <view class="tab-panel-wrapper">
    <view class="fixed-section">
      <view class="filter-card">
        <view class="newInquire">
          <view class="inquire_2">
            <picker mode="date" fields="month" :value="startMonth" class="date1" @change="onStartDateChange">
              <view class="picker picker-center">{{ startMonth || '请选择时间' }}</view>
            </picker>
            <view class="date3">--</view>
            <picker mode="date" fields="month" :value="endMonth" class="date2" @change="onEndDateChange">
              <view class="picker picker-center">{{ endMonth || '请选择时间' }}</view>
            </picker>
          </view>
          <view class="inquires2_1" @tap="$emit('open-room-type')">
            <view class="inquires4">
              <view class="inquires4_1">{{ typeName }}</view>
              <image
                src="http://cdn.xiaodingdang1.com/2024/10/14/1f406838ff8344a8bb4bdf7a8cd5c64c.png"
                class="type-arrow"
              />
            </view>
          </view>
        </view>
      </view>

      <view class="status1">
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
        <view class="status full-action" @tap="$emit('open-full-screen')">
          <image
            src="http://cdn.xiaodingdang1.com/2025/06/24/351c81d57cd54109be6484c51c81d9a7.png"
            class="full-icon"
          />
          <view class="status2">横屏</view>
        </view>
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
        :scroll-left="scrollLeft"
      >
        <view>
          <view class="grid-container" :style="{ width: totalWidth + 200 + 'rpx' }">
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

          <view class="table-content" :style="{ width: totalWidth + 200 + 'rpx' }">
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
                    @tap="$emit('select-cell', cell)"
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
defineProps({
  startMonth: { type: String, default: '' },
  endMonth: { type: String, default: '' },
  typeName: { type: String, default: '选择房型' },
  headerList: { type: Array, default: () => [] },
  tableData: { type: Array, default: () => [] },
  totalWidth: { type: Number, default: 0 },
  scrollLeft: { type: Number, default: 230 },
})

const emit = defineEmits([
  'start-date-change',
  'end-date-change',
  'open-room-type',
  'open-full-screen',
  'select-cell',
])

function onStartDateChange(e) {
  emit('start-date-change', e?.detail?.value || '')
}

function onEndDateChange(e) {
  emit('end-date-change', e?.detail?.value || '')
}
</script>

<style lang="scss">
:host {
  flex: 1;
  height: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>

<style lang="scss" scoped>
.tab-panel-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.fixed-section {
  flex-shrink: 0;
}

/* 房态管理筛选区 */
.filter-card {
  margin: 24rpx 24rpx 0;
  padding: 20rpx;
  background: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 16rpx 36rpx rgba(15, 23, 42, 0.08);
}

.newInquire {
  width: 100%;
  display: flex;
  gap: 16rpx;
}

.inquire_2 {
  width: 60%;
  height: 92rpx;
  line-height: 92rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #1f2937;
  font-size: 28rpx;
  background: #f8fafd;
  border-radius: 18rpx;
  border: 2rpx solid #eef2f7;
  padding: 0 20rpx;
  box-sizing: border-box;
}

.inquires2_1 {
  flex: 1;
  height: 92rpx;
  background: #f8fafd;
  padding: 0 20rpx;
  border-radius: 18rpx;
  border: 2rpx solid #eef2f7;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

.inquires4 {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.inquires4_1 {
  color: #3f6fff;
  font-weight: 600;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.type-arrow {
  width: 11rpx;
  height: 22rpx;
  flex-shrink: 0;
}

.date1,
.date2 {
  width: 40%;
}

.date3 {
  width: 20%;
  text-align: center;
  color: #94a3b8;
}

.picker {
  color: #3f6fff;
  font-weight: 600;
}

.picker-center {
  text-align: center;
}

.status1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 20rpx 24rpx;
  padding: 16rpx 20rpx;
  background: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 16rpx 36rpx rgba(15, 23, 42, 0.08);
}

.legend-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.status {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.status2 {
  color: #6b7280;
  font-size: 24rpx;
}

.status1_2 {
  width: 18rpx;
  height: 18rpx;
  background: #14b8a6;
  border-radius: 50%;
}
.status1_3 {
  width: 18rpx;
  height: 18rpx;
  background: #fb923c;
  border-radius: 50%;
}
.status1_4 {
  width: 18rpx;
  height: 18rpx;
  background: #f43f5e;
  border-radius: 50%;
}

.full-action {
  padding: 8rpx 16rpx;
  background: #f1f5ff;
  border-radius: 16rpx;
  border: 2rpx solid #e3e9ff;
}

.full-action .status2 {
  color: #475569;
  font-weight: 600;
}

.full-icon {
  width: 44rpx;
  height: 44rpx;
}

/* 时间轴表格 */
.table-container {
  flex: 1;
  height: 0;
  position: relative;
  width: calc(100% - 48rpx);
  margin: 0 24rpx 24rpx;
  background: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 18rpx 40rpx rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.scroll-container {
  width: 100%;
  position: relative;
  height: 100%;
  padding-bottom: 40rpx;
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
  height: 80rpx;
  line-height: 80rpx;
  background: #f1f5f9;
  text-align: center;
  font-weight: 600;
  position: sticky;
  left: 0;
  top: 0;
  width: 140rpx;
  z-index: 10;
  color: #475569;
  font-size: 26rpx;
  flex-shrink: 0;
}

.month-header {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 80rpx;
  background: #f1f5f9;
  border-right: 1rpx solid #e2e8f0;
  box-sizing: border-box;
  flex-shrink: 0;
}

.month-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #1f2937;
}

.days-count {
  font-size: 22rpx;
  color: #94a3b8;
  margin-left: 10rpx;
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
  top: 80rpx;
  width: 140rpx;
  flex-shrink: 0;
  z-index: 10;
  background: #ffffff;
  border-right: 2rpx solid #eef2f7;
  box-shadow: 10rpx 0 24rpx rgba(15, 23, 42, 0.08);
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
  border-right: 2rpx solid #e2e8f0;
  height: 100%;
}

.rows-wrapper {
  position: relative;
  z-index: 1;
}

.fixed-cell {
  height: 88rpx;
  box-sizing: content-box;
  text-align: center;
  border-bottom: 2rpx solid #eef2f7;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.room-number {
  font-size: 28rpx;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}

.room-type {
  font-size: 20rpx;
  color: #94a3b8;
  line-height: 1.2;
  margin-top: 4rpx;
}

.table-row {
  position: relative;
  height: 88rpx;
  border-bottom: 2rpx solid #e2e8f0;
  box-sizing: content-box;
}

.table-cell {
  position: absolute;
  height: 80rpx;
  top: 5rpx;
  border-radius: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 20rpx;
  box-sizing: border-box;
  box-shadow: 0 10rpx 22rpx rgba(15, 23, 42, 0.18);
}

.cell-status-1 {
  background: linear-gradient(90deg, #fb7185, #f43f5e);
  color: #fff;
}

.cell-status-2 {
  background: linear-gradient(90deg, #fb923c, #f97316);
  color: #fff;
}

.cell-status-3 {
  background: linear-gradient(90deg, #2dd4bf, #14b8a6);
  color: #fff;
}

.cell-content {
  display: flex;
  justify-content: space-between;
  width: 100%;
  align-items: center;
}

.cell-date {
  font-size: 22rpx;
  flex: 0 0 auto;
  opacity: 0.85;
}

.cell-name {
  font-size: 24rpx;
  flex: 1;
  text-align: center;
  margin: 0 10rpx;
  padding: 0 10rpx;
  border-left: 2rpx solid rgba(255, 255, 255, 0.6);
  border-right: 2rpx solid rgba(255, 255, 255, 0.6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 600;
}

.cell-multi-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18rpx;
  font-weight: 700;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.3);
  border: 1rpx solid rgba(255, 255, 255, 0.6);
  border-radius: 8rpx;
  padding: 2rpx 8rpx;
  margin-left: 8rpx;
  vertical-align: middle;
  line-height: 1.4;
}

.cell-room-path {
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.75);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  padding: 0 12rpx;
  box-sizing: border-box;
  margin-top: -4rpx;
  letter-spacing: 1rpx;
}

.baseSty {
  background: #fff;
}
</style>
