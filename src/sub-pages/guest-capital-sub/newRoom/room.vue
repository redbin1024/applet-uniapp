<template>
  <page-meta :page-style="roomTypePopupVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="page-container">
    <!-- 置顶 Tab 头部 -->
    <view class="tab-header">
      <view class="headTab">
        <view
          v-for="(item, index) in TAB_LIST"
          :key="item.name"
          :class="tabIndex === index ? 'tabActive' : 'tab'"
          @tap="handleSwitchTab(index)"
        >
          {{ item.name }}
        </view>
      </view>
    </view>

    <!-- 入住查询 Tab -->
    <CheckinQueryPanel
      v-if="tabIndex === 0"
      :selected-year-month="checkin.selectedYearMonth.value"
      :type-name="typeName"
      :month-panes="checkin.monthPanes.value"
      :suite-status-list="checkin.suiteStatusList.value"
      :swiper-current="checkin.swiperCurrent.value"
      :swiper-duration="checkin.swiperDuration.value"
      @date-change="checkin.selectYearMonth"
      @open-room-type="openRoomTypePopup('1')"
      @prev-month="checkin.stepMonth(-1)"
      @next-month="checkin.stepMonth(1)"
      @swiper-change="checkin.onSwiperChange"
      @swiper-finish="checkin.onSwiperFinish"
      @select-room="openOrderDetail"
    />

    <!-- 房态管理 Tab -->
    <RoomTimelinePanel
      v-else
      :start-month="timeline.startMonth.value"
      :end-month="timeline.endMonth.value"
      :type-name="typeName"
      :header-list="timeline.headerList.value"
      :table-data="timeline.tableData.value"
      :total-width="timeline.totalWidth.value"
      :scroll-left="timeline.scrollLeft.value"
      @start-date-change="timeline.updateStartMonth"
      @end-date-change="timeline.updateEndMonth"
      @open-room-type="openRoomTypePopup('2')"
      @open-full-screen="openFullScreen"
      @select-cell="openOrderDetail"
    />
  </view>

  <!-- 底部房型选择弹窗 -->
  <RoomTypePickerPopup
    :visible="roomTypePopupVisible"
    :options="houseTypeList"
    :selected-index="choiceIndex"
    @select="selectRoomType"
    @cancel="cancelRoomTypePopup"
    @confirm="confirmRoomTypePopup"
  />
</template>

<script setup>
import { ref, shallowRef } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { useAppFlowStore } from '../../../stores/app-flow.js'
import { fetchHouseTypeList } from '../api.js'
import CheckinQueryPanel from './components/CheckinQueryPanel.vue'
import RoomTimelinePanel from './components/RoomTimelinePanel.vue'
import RoomTypePickerPopup from './components/RoomTypePickerPopup.vue'
import { useCheckinQuery } from './composables/useCheckinQuery.js'
import { useRoomTimeline } from './composables/useRoomTimeline.js'

const TAB_LIST = [{ name: '入住查询' }, { name: '房态管理' }]
const tabIndex = ref(0)

const suiteId = ref('')
const typeName = ref('选择房型')
const choiceIndex = ref(-1)
const houseTypeList = shallowRef([])
const roomTypePopupVisible = ref(false)
const popupSourceTab = ref('')

const checkin = useCheckinQuery(suiteId)
const timeline = useRoomTimeline(suiteId)

/**
 * 加载月子套房房型下拉列表。
 *
 * @returns {Promise<void>}
 */
async function loadHouseTypeList() {
  try {
    const list = await fetchHouseTypeList({ pageSize: 100, pageNum: 1 })
    const normalized = Array.isArray(list) ? [...list] : []
    normalized.unshift({ roomName: '全部', suiteId: '' })
    houseTypeList.value = normalized
  } catch (err) {
    uni.showToast({ title: err?.message || '获取房型失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 切换顶部“入住查询 / 房态管理”Tab。
 *
 * @param {number} index 目标索引
 * @returns {void}
 */
function handleSwitchTab(index) {
  if (tabIndex.value === index) return
  tabIndex.value = index
  suiteId.value = ''
  choiceIndex.value = -1
  typeName.value = '选择房型'
  if (index === 0) {
    checkin.loadSuiteStatus()
    checkin.syncThreeMonthPanes(false)
  } else {
    timeline.loadOccupationRange()
  }
}

/**
 * 点击房间卡片或时间轴色块跳转新版订单详情页。
 *
 * @param {Record<string, any>} item 房间或占用记录
 * @returns {void}
 */
function openOrderDetail(item) {
  if (!item || !item.customerId) return
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/newOrderDetil/orderDetil?customerId=${item.customerId}`,
  })
}

/**
 * 打开横屏房态时间轴页面。
 *
 * @returns {void}
 */
function openFullScreen() {
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/newRoom/fullScreen/index?date1=${timeline.startMonth.value}&date2=${timeline.endMonth.value}&suitesId=${suiteId.value}`,
  })
}

/**
 * 打开底部房型选择弹窗。
 *
 * @param {string} source 触发 Tab 来源（'1' 入住查询，'2' 房态管理）
 * @returns {void}
 */
function openRoomTypePopup(source) {
  popupSourceTab.value = source
  roomTypePopupVisible.value = true
}

/**
 * 选中某个房型。
 *
 * @param {number} index 索引
 * @param {{ roomName: string, suiteId: string }} item 房型项
 * @returns {void}
 */
function selectRoomType(index, item) {
  choiceIndex.value = index
  typeName.value = item.roomName
  suiteId.value = item.suiteId
}

/**
 * 取消房型筛选并重置为默认全部状态。
 *
 * @returns {void}
 */
function cancelRoomTypePopup() {
  roomTypePopupVisible.value = false
  typeName.value = '选择房型'
  suiteId.value = ''
  choiceIndex.value = -1
  if (tabIndex.value === 0) {
    checkin.loadSuiteStatus()
    checkin.syncThreeMonthPanes(false)
  } else {
    timeline.loadOccupationRange()
  }
}

/**
 * 确认房型筛选并按当前 Tab 刷新数据。
 *
 * @returns {void}
 */
function confirmRoomTypePopup() {
  roomTypePopupVisible.value = false
  if (popupSourceTab.value === '1') {
    checkin.loadSuiteStatus()
    checkin.syncThreeMonthPanes(true)
  } else if (popupSourceTab.value === '2') {
    timeline.loadOccupationRange()
  }
}

onLoad((options) => {
  if (options && options.tab) {
    tabIndex.value = 0
  }
  loadHouseTypeList()
  checkin.syncThreeMonthPanes(true)
})

onShow(() => {
  if (useAppFlowStore().consumeRoomRefresh()) {
    checkin.invalidateCache()
    if (tabIndex.value === 0) {
      checkin.syncThreeMonthPanes(false)
      checkin.loadSuiteStatus({ force: true })
    } else {
      timeline.loadOccupationRange()
    }
    return
  }
  if (tabIndex.value === 0) {
    checkin.loadSuiteStatus()
  }
})

onUnload(() => {
  checkin.cleanup()
})
</script>

<style lang="scss" scoped>
.page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(160deg, #f8fafd 0%, #eef3ff 100%);
  font-size: 28rpx;
  color: #1f2937;
}

.tab-header {
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(20rpx);
  border-bottom: 1rpx solid rgba(229, 231, 235, 0.6);
  padding-top: env(safe-area-inset-top);
}

.headTab {
  display: flex;
  padding: 16rpx 24rpx 20rpx;
}

.tabActive {
  flex: 1;
  text-align: center;
  padding: 18rpx 0;
  border-radius: 18rpx;
  background: #eff6ff;
  color: #2563eb;
  font-size: 30rpx;
  font-weight: 600;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 18rpx 0;
  border-radius: 18rpx;
  color: #6b7280;
  font-size: 30rpx;
  font-weight: 500;
}
</style>
