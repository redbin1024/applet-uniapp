<template>
  <view class="tab-panel-wrapper">
    <!-- 固定区域：筛选 + 月份导航与图例 -->
    <view class="fixed-section">
      <view class="filter-row">
        <view class="filter-btn">
          <view class="filter-btn-text picker-blue">
            <picker
              mode="date"
              header-text="选择时间"
              fields="month"
              :value="selectedYearMonth"
              @change="onDateChange"
            >
              <view>{{ selectedYearMonth || '请选择月份' }}</view>
            </picker>
          </view>
          <image
            src="http://cdn.xiaodingdang1.com/2024/10/14/962e91dff8554847ba90309936857eba.png"
            class="filter-arrow"
          />
        </view>

        <view class="filter-btn" @tap="$emit('open-room-type')">
          <view
            class="filter-btn-text"
            :class="hasSelectedType ? 'picker-blue' : 'picker-gray'"
          >
            {{ typeName || '选择房型' }}
          </view>
          <image
            src="http://cdn.xiaodingdang1.com/2024/10/14/962e91dff8554847ba90309936857eba.png"
            class="filter-arrow"
          />
        </view>
      </view>

      <!-- 月份导航 + 图例合并卡片 -->
      <view class="month-legend-card">
        <view class="month-nav-row">
          <view class="nav-arrow" @tap="$emit('prev-month')">
            <image
              src="http://cdn.xiaodingdang1.com/2024/10/14/4b9b8c1ccc944ac4b4e6c7170b779787.png"
              class="nav-arrow-icon"
            />
          </view>
          <view class="month-nav-title">{{ selectedYearMonth }}</view>
          <view class="nav-arrow" @tap="$emit('next-month')">
            <image
              src="http://cdn.xiaodingdang1.com/2024/10/14/0d14e7c8d0a0497cb2c7f7f082ac25ca.png"
              class="nav-arrow-icon"
            />
          </view>
        </view>
        <view class="legend-row-inner">
          <view class="legend-item">
            <view class="legend-dot dot-sky"></view>
            <text class="legend-text">空房</text>
          </view>
          <view class="legend-item">
            <view class="legend-dot dot-teal"></view>
            <text class="legend-text">保留</text>
          </view>
          <view class="legend-item">
            <view class="legend-dot dot-orange"></view>
            <text class="legend-text">待入住</text>
          </view>
          <view class="legend-item">
            <view class="legend-dot dot-rose"></view>
            <text class="legend-text">入住</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 三屏滑动房间列表 -->
    <view class="room-list-scroll">
      <swiper
        class="month-swiper"
        :current="swiperCurrent"
        :duration="swiperDuration"
        @change="onSwiperChange"
        @animationfinish="$emit('swiper-finish')"
      >
        <swiper-item v-for="(pane, paneIdx) in monthPanes" :key="paneIdx">
          <scroll-view class="day-box" scroll-y>
            <view v-if="pane.loading" class="pane-empty">加载中...</view>
            <view v-else-if="!pane.rooms.length" class="pane-empty">暂无房态数据</view>
            <view v-else class="rooms">
              <view v-for="room in pane.rooms" :key="room.key" class="room">
                <view
                  class="room-card"
                  :class="'card-' + room.theme"
                  @tap="onRoomTap(room)"
                >
                  <view class="card-header" :class="'header-' + room.theme">
                    <text class="card-number">{{ room.roomNumber }}</text>
                  </view>
                  <view class="card-body">
                    <view class="card-guest" :class="'text-' + room.theme">
                      {{ room.guestText }}
                    </view>
                    <view class="card-date" :class="'text-' + room.theme">
                      {{ room.dateText }}
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </scroll-view>
        </swiper-item>
      </swiper>
    </view>

    <!-- 固定底部：房型统计滚动栏 -->
    <view class="bottom-section">
      <scroll-view scroll-x class="tab-scroll">
        <view class="roomScroll1">
          <view
            v-for="(item, index) in suiteStatusList"
            :key="item.roomName || index"
            class="roomScroll"
          >
            <image
              src="http://cdn.xiaodingdang1.com/2025/06/13/89941783d7394530b972e7961d45a7c5.png"
              class="suite-dot-icon"
            />
            <view class="roomScrollTitle">
              {{ item.roomName || '--' }}({{ item.occupiedTotal || 0 }}/{{ item.sumTotal || 0 }})
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  selectedYearMonth: { type: String, default: '' },
  typeName: { type: String, default: '选择房型' },
  monthPanes: { type: Array, default: () => [] },
  suiteStatusList: { type: Array, default: () => [] },
  swiperCurrent: { type: Number, default: 1 },
  swiperDuration: { type: Number, default: 250 },
})

const emit = defineEmits([
  'date-change',
  'open-room-type',
  'prev-month',
  'next-month',
  'swiper-change',
  'swiper-finish',
  'select-room',
])

const hasSelectedType = computed(
  () => Boolean(props.typeName && props.typeName !== '全部' && props.typeName !== '选择房型'),
)

function onDateChange(e) {
  emit('date-change', e?.detail?.value || '')
}

function onSwiperChange(e) {
  emit('swiper-change', e?.detail?.current ?? 1)
}

function onRoomTap(room) {
  if (!room?.clickable) return
  emit('select-room', room)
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

.room-list-scroll {
  flex: 1;
  height: 0;
  overflow: hidden;
}

.month-swiper {
  width: 100%;
  height: 100%;
}

.day-box {
  height: 100%;
  padding: 20rpx 24rpx 24rpx;
  box-sizing: border-box;
}

.pane-empty {
  text-align: center;
  padding: 120rpx 0;
  color: #94a3b8;
  font-size: 28rpx;
}

.bottom-section {
  flex-shrink: 0;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
}

/* 筛选行 */
.filter-row {
  display: flex;
  gap: 16rpx;
  margin: 24rpx 24rpx 0;
}

.filter-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28rpx;
  height: 92rpx;
  background: #ffffff;
  border-radius: 22rpx;
  border: 2rpx solid #eef2f7;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, 0.06);
  box-sizing: border-box;
}

.filter-btn-text {
  font-size: 28rpx;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filter-arrow {
  width: 24rpx;
  height: 24rpx;
  opacity: 0.5;
  flex-shrink: 0;
}

.picker-blue {
  color: #3f6fff;
  font-weight: 600;
}

.picker-gray {
  color: #94a3b8;
}

/* 月份导航 + 图例卡片 */
.month-legend-card {
  margin: 20rpx 24rpx 0;
  background: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 16rpx 36rpx rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.month-nav-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
}

.month-nav-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #111827;
}

.nav-arrow {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18rpx;
  background: #f3f6fb;
}

.nav-arrow-icon {
  width: 40rpx;
  height: 40rpx;
}

.legend-row-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32rpx;
  padding: 20rpx 20rpx 24rpx;
  border-top: 2rpx solid #f3f4f6;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.legend-dot {
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
}

.legend-text {
  font-size: 24rpx;
  color: #6b7280;
}

.dot-sky {
  background: #38bdf8;
}
.dot-teal {
  background: #14b8a6;
}
.dot-orange {
  background: #fb923c;
}
.dot-rose {
  background: #f43f5e;
}

/* 房间卡片固定 4 列 Grid，避免 flex + calc(25% - 12rpx) 在部分屏幕因亚像素舍入退化为 3 列 */
.rooms {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16rpx;
  width: 100%;
  box-sizing: border-box;
}

.room {
  min-width: 0;
}

.room-card {
  width: 100%;
  height: 172rpx;
  border-radius: 22rpx;
  overflow: hidden;
  border-width: 3rpx;
  border-style: solid;
  box-shadow: 0 14rpx 32rpx rgba(15, 23, 42, 0.1);
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.room-card:active {
  opacity: 0.82;
}

.card-header {
  padding: 12rpx 8rpx 10rpx;
}

.card-number {
  font-size: 38rpx;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.18);
  display: block;
  text-align: left;
  padding-left: 14rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-body {
  flex: 1;
  padding: 12rpx 14rpx 14rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.card-guest {
  font-size: 24rpx;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-date {
  font-size: 20rpx;
  margin-top: 4rpx;
  opacity: 0.7;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-sky {
  border-color: #bae6fd;
}
.header-sky {
  background: linear-gradient(135deg, #38bdf8, #0ea5e9);
}
.card-sky .card-body {
  background: #f0f9ff;
}
.text-sky {
  color: #0284c7;
}

.card-teal {
  border-color: #99f6e4;
}
.header-teal {
  background: linear-gradient(135deg, #2dd4bf, #14b8a6);
}
.card-teal .card-body {
  background: #f0fdfa;
}
.text-teal {
  color: #0d9488;
}

.card-orange {
  border-color: #fed7aa;
}
.header-orange {
  background: linear-gradient(135deg, #fb923c, #f97316);
}
.card-orange .card-body {
  background: #fff7ed;
}
.text-orange {
  color: #ea580c;
}

.card-rose {
  border-color: #fecdd3;
}
.header-rose {
  background: linear-gradient(135deg, #fb7185, #f43f5e);
}
.card-rose .card-body {
  background: #fff1f2;
}
.text-rose {
  color: #e11d48;
}

/* 底部房型统计 */
.tab-scroll {
  box-sizing: border-box;
  white-space: nowrap;
  width: calc(100% - 48rpx);
  margin: 0 24rpx;
  padding: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 16rpx 36rpx rgba(15, 23, 42, 0.08);
}

.roomScroll1 {
  display: flex;
}

.roomScroll {
  display: flex;
  align-items: center;
  margin-right: 50rpx;
  flex-shrink: 0;
}

.suite-dot-icon {
  width: 20rpx;
  height: 20rpx;
}

.roomScrollTitle {
  color: #1f2937;
  font-size: 26rpx;
  margin-left: 10rpx;
  font-weight: 600;
}
</style>
