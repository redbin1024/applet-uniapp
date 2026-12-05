<template>
  <page-meta :page-style="cluEpullDownShow ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="page-container">
    <!-- 置顶 Tab 头部 -->
    <view class="tab-header">
      <view class="headTab">
        <view
          v-for="(item, index) in tabList"
          :key="index"
          :class="tabIndex === index ? 'tabActive' : 'tab'"
          @tap="handleSwitchTab(index)"
        >
          {{ item.name }}
        </view>
      </view>
    </view>

    <!-- ===== 入住查询 Tab ===== -->
    <view v-if="tabIndex === 0" class="tab-panel-wrapper">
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
                @change="handleDateChange"
              >
                <view>{{ selectedYearMonth || '请选择月份' }}</view>
              </picker>
            </view>
            <image
              src="http://cdn.xiaodingdang1.com/2024/10/14/962e91dff8554847ba90309936857eba.png"
              style="width: 24rpx; height: 24rpx; opacity: 0.5;"
            />
          </view>

          <view class="filter-btn" @tap="openRoomTypePopup('1')">
            <view
              class="filter-btn-text"
              :class="typeName && typeName !== '全部' && typeName !== '选择房型' ? 'picker-blue' : 'picker-gray'"
            >
              {{ typeName || '选择房型' }}
            </view>
            <image
              src="http://cdn.xiaodingdang1.com/2024/10/14/962e91dff8554847ba90309936857eba.png"
              style="width: 24rpx; height: 24rpx; opacity: 0.5;"
            />
          </view>
        </view>

        <!-- 月份导航 + 图例合并卡片 -->
        <view class="month-legend-card">
          <view class="month-nav-row">
            <view class="nav-arrow" @tap="handlePrevMonth">
              <image
                src="http://cdn.xiaodingdang1.com/2024/10/14/4b9b8c1ccc944ac4b4e6c7170b779787.png"
                style="width: 40rpx; height: 40rpx;"
              />
            </view>
            <view class="month-nav-title">{{ selectedYearMonth }}</view>
            <view class="nav-arrow" @tap="handleNextMonth">
              <image
                src="http://cdn.xiaodingdang1.com/2024/10/14/0d14e7c8d0a0497cb2c7f7f082ac25ca.png"
                style="width: 40rpx; height: 40rpx;"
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
          @change="handleSwiperChange"
          @animationfinish="handleSwiperFinish"
        >
          <swiper-item v-for="(pane, paneIdx) in monthPanes" :key="paneIdx">
            <scroll-view class="day-box" scroll-y>
              <view v-if="pane.loading" class="pane-empty">加载中...</view>
              <view v-else-if="!pane.rooms.length" class="pane-empty">暂无房态数据</view>
              <view v-else class="rooms">
                <view v-for="(room, idx) in pane.rooms" :key="room.roomId || idx" class="room">
                  <!-- 空房 status==0 -->
                  <view v-if="room.status == 0" class="room-card card-sky">
                    <view class="card-header header-sky">
                      <text class="card-number">{{ room.roomNumber }}</text>
                    </view>
                    <view class="card-body">
                      <view class="card-guest text-sky">空房</view>
                      <view class="card-date text-sky"></view>
                    </view>
                  </view>

                  <!-- 入住 status==1 或 已退房 status==4 -->
                  <view
                    v-else-if="room.status == 1 || room.status == 4"
                    class="room-card card-rose"
                    @tap="openOrderDetail(room)"
                  >
                    <view class="card-header header-rose">
                      <text class="card-number">{{ room.roomNumber }}</text>
                    </view>
                    <view class="card-body">
                      <view class="card-guest text-rose">
                        {{ room.status == 1 ? room.customerName : '已退房' }}
                      </view>
                      <view class="card-date text-rose">
                        {{ room.checkInDate }}~{{ room.checkOutDate }}
                      </view>
                    </view>
                  </view>

                  <!-- 待入住 status==2 -->
                  <view
                    v-else-if="room.status == 2"
                    class="room-card card-orange"
                    @tap="openOrderDetail(room)"
                  >
                    <view class="card-header header-orange">
                      <text class="card-number">{{ room.roomNumber }}</text>
                    </view>
                    <view class="card-body">
                      <view class="card-guest text-orange">{{ room.customerName }}</view>
                      <view class="card-date text-orange">
                        {{ room.reservationStart }}~{{ room.reservationEnd }}
                      </view>
                    </view>
                  </view>

                  <!-- 保留 status==3 -->
                  <view
                    v-else-if="room.status == 3"
                    class="room-card card-teal"
                    @tap="openOrderDetail(room)"
                  >
                    <view class="card-header header-teal">
                      <text class="card-number">{{ room.roomNumber }}</text>
                    </view>
                    <view class="card-body">
                      <view class="card-guest text-teal">保留</view>
                      <view class="card-date text-teal">
                        {{ room.reservationStart }}~{{ room.reservationEnd }}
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
            <view v-for="(item, index) in suiteStatusList" :key="index" class="roomScroll">
              <image
                src="http://cdn.xiaodingdang1.com/2025/06/13/89941783d7394530b972e7961d45a7c5.png"
                style="width: 20rpx; height: 20rpx;"
              />
              <view class="roomScrollTitle">
                {{ item.roomName || '--' }}({{ item.occupiedTotal || 0 }}/{{ item.sumTotal || 0 }})
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- ===== 房态管理 Tab ===== -->
    <view v-if="tabIndex === 1" class="tab-panel-wrapper">
      <view class="fixed-section">
        <view class="filter-card">
          <view class="newInquire">
            <view class="inquire_2">
              <picker mode="date" fields="month" :value="date1" class="date1" @change="handleStartDateChange">
                <view class="picker" style="text-align: center;">{{ date1 || '请选择时间' }}</view>
              </picker>
              <view class="date3">--</view>
              <picker mode="date" fields="month" :value="date2" class="date2" @change="handleEndDateChange">
                <view class="picker" style="text-align: center;">{{ date2 || '请选择时间' }}</view>
              </picker>
            </view>
            <view class="inquires2_1" @tap="openRoomTypePopup('2')">
              <view class="inquires4">
                <view class="inquires4_1">{{ typeName }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/10/14/1f406838ff8344a8bb4bdf7a8cd5c64c.png"
                  style="width: 11rpx; height: 22rpx;"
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
          <view class="status full-action" @tap="openFullScreen">
            <image
              src="http://cdn.xiaodingdang1.com/2025/06/24/351c81d57cd54109be6484c51c81d9a7.png"
              style="width: 44rpx; height: 44rpx;"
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
                <view v-for="(item, index) in tableData" :key="index" class="fixed-cell">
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
                  <view v-for="(row, rowIdx) in tableData" :key="rowIdx" class="table-row">
                    <block v-for="(cell, cellIdx) in row.cells" :key="cellIdx">
                      <view
                        v-if="cell.status != 0"
                        class="table-cell"
                        :class="'cell-status-' + cell.status"
                        :style="{ left: cell.offset + 'rpx', width: cell.width + 'rpx' }"
                        @tap="openOrderDetail(cell)"
                      >
                        <view class="cell-content">
                          <view class="cell-date">{{ cell.startTime }}</view>
                          <view class="cell-name">
                            {{ cell.customerName }}
                            <view
                              v-if="cell.roomAssignments && cell.roomAssignments.length > 1"
                              class="cell-multi-badge"
                            >
                              拼
                            </view>
                          </view>
                          <view class="cell-date">{{ cell.endTime }}</view>
                        </view>
                        <view
                          v-if="cell.roomAssignments && cell.roomAssignments.length > 1 && cell.width > 120"
                          class="cell-room-path"
                        >
                          {{ formatRoomPath(cell.roomAssignments, '→') }}
                        </view>
                      </view>
                    </block>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </scroll-view>
        <view class="baseSty"></view>
      </view>
    </view>
  </view>

  <!-- 客户信息弹窗 -->
  <view v-if="popUpShow" class="popUp" @tap="popUpShow = false">
    <view class="popUpContent" @tap.stop>
      <view class="popTitle">客户信息</view>
      <view class="popList">
        <view class="popList1">客户姓名:</view>
        <view class="popList2">{{ roomXX.customerName }}</view>
      </view>
      <view v-if="!roomXX.roomAssignments || roomXX.roomAssignments.length <= 1" class="popList">
        <view class="popList1">入住房号:</view>
        <view class="popList2">{{ roomXX.roomNumber }}</view>
      </view>
      <view v-else>
        <view class="popList">
          <view class="popList1">入住房号:</view>
          <view class="popList2 multi-room-path">{{ formatRoomPath(roomXX.roomAssignments, ' → ') }}</view>
        </view>
        <view class="popList multi-stage-header">
          <view class="popList1">拼房详情:</view>
          <view class="popList2"></view>
        </view>
        <view
          v-for="stage in roomXX.roomAssignments"
          :key="stage.sortOrder"
          class="popList stage-row"
        >
          <view class="stage-badge-sm">第{{ stage.sortOrder }}段</view>
          <view class="stage-info">
            <view class="stage-room-no">{{ stage.roomNumber || '--' }}号房</view>
            <view class="stage-date">{{ stage.startDate }} — {{ stage.endDate }}</view>
          </view>
        </view>
      </view>
      <view v-if="roomXX.status == 1" class="popList">
        <view class="popList1">入住时间:</view>
        <view class="popList2">{{ roomXX.checkInDate }}</view>
      </view>
      <view v-if="roomXX.status == 1" class="popList">
        <view class="popList1">结束时间:</view>
        <view class="popList2">{{ roomXX.checkOutDate }}</view>
      </view>
      <view v-if="roomXX.status == 3 || roomXX.status == 2" class="popList">
        <view class="popList1">预定开始时间:</view>
        <view class="popList2">{{ roomXX.reservationStart }}</view>
      </view>
      <view v-if="roomXX.status == 3 || roomXX.status == 2" class="popList">
        <view class="popList1">预定结束时间:</view>
        <view class="popList2">{{ roomXX.reservationEnd }}</view>
      </view>
      <view class="confirmBtn" @tap="popUpShow = false">确定</view>
    </view>
  </view>

  <!-- 底部房型选择弹窗 -->
  <view v-if="cluEpullDownShow" class="pull-down" @tap="cancelRoomTypePopup">
    <view class="pull-down1" @tap.stop>
      <view class="downBtn">
        <view class="downBtn1" @tap.stop="cancelRoomTypePopup">取消</view>
        <view class="downBtn2" @tap.stop="confirmRoomTypePopup">确定</view>
      </view>
      <view class="downfgx"></view>
      <view class="listContent">
        <view class="downfgx"></view>
        <view
          v-for="(item, index) in houseTypeList"
          :key="index"
          @tap.stop="selectRoomType(index, item)"
        >
          <view :class="choiceIndex === index ? 'activeChoice' : 'downName'">
            {{ item.roomName }}
          </view>
          <view class="downfgx"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { useAppFlowStore } from '../../../stores/app-flow.js'
import {
  fetchHouseTypeList,
  fetchCheckinStatus,
  fetchOccupationRange,
  fetchSuiteStatus,
} from '../api.js'

const DAY_WIDTH = 13
const tabList = [{ name: '入住查询' }, { name: '房态管理' }]
const tabIndex = ref(0)

const now = new Date()
const currentYear = ref(now.getFullYear())
/** 0-11，与后端 checkinStatus / suiteStatus 接口保持一致 */
const currentMonth = ref(now.getMonth())
const selectedYearMonth = ref(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)

const suiteId = ref('')
const typeName = ref('选择房型')
const choiceIndex = ref(-1)
const houseTypeList = ref([])
const cluEpullDownShow = ref(false)
const dateType = ref('')

const suiteStatusList = ref([])

/** 三屏滑块数据：[上月, 当月, 下月] */
const monthPanes = ref([
  { key: '', rooms: [], loading: true },
  { key: '', rooms: [], loading: true },
  { key: '', rooms: [], loading: true },
])
const swiperCurrent = ref(1)
const swiperDuration = ref(250)
let pendingSwipeDelta = 0
let isResettingSwiper = false

/** 按 `${suiteId}|${year}|${month0}` 缓存单月房态 Promise */
const monthCache = new Map()

/** 房态管理时间轴相关状态 */
const date1 = ref('')
const date2 = ref('')
const headerList = ref([])
const tableData = ref([])
const totalWidth = ref(0)
const baseDate = ref('')
const scrollLeft = ref(230)

const popUpShow = ref(false)
const roomXX = ref({})

/**
 * 两位补零格式化。
 *
 * @param {number} n 数值
 * @returns {string} 补零后的两位字符串
 */
function pad2(n) {
  return n < 10 ? `0${n}` : String(n)
}

/**
 * 计算相对于指定年月偏移 delta 个月后的年份和 0-11 月份。
 *
 * @param {number} y 年份
 * @param {number} m0 月份（0-11）
 * @param {number} delta 偏移月数
 * @returns {{ year: number, month0: number, ym: string }} 偏移后的年月对象
 */
function shiftMonth(y, m0, delta) {
  const d = new Date(y, m0 + delta, 1)
  const ny = d.getFullYear()
  const nm0 = d.getMonth()
  return {
    year: ny,
    month0: nm0,
    ym: `${ny}-${pad2(nm0 + 1)}`,
  }
}

/**
 * 获取当前月份往后推 6 个月的 YYYY-MM 字符串。
 *
 * @returns {string} 推后 6 个月的年月字符串
 */
function getSixMonthsLaterYm() {
  const shifted = shiftMonth(new Date().getFullYear(), new Date().getMonth(), 6)
  return shifted.ym
}

/**
 * 格式化拼房路径字符串。
 *
 * @param {Array<{ roomNumber?: string }>} assignments 拼房分配列表
 * @param {string} sep 分隔符
 * @returns {string} 拼接后的房号路径
 */
function formatRoomPath(assignments, sep) {
  if (!Array.isArray(assignments)) return ''
  return assignments.map((a) => a.roomNumber || '?').join(sep)
}

/**
 * 拉取并缓存指定年月的入住状态列表。
 *
 * @param {number} y 年份
 * @param {number} m0 月份（0-11）
 * @returns {Promise<Array<Record<string, any>>>} 房间状态列表
 */
function fetchMonthRooms(y, m0) {
  const sid = suiteId.value || ''
  const cacheKey = `${sid}|${y}|${m0}`
  if (monthCache.has(cacheKey)) {
    return monthCache.get(cacheKey)
  }
  const query = {
    year: y,
    month: pad2(m0),
  }
  if (sid) query.suitesId = sid

  const promise = fetchCheckinStatus(query)
    .then((data) => (Array.isArray(data) ? data : []))
    .catch((err) => {
      monthCache.delete(cacheKey)
      uni.showToast({ title: err?.message || '加载房态失败', icon: 'none', duration: 2000 })
      return []
    })
  monthCache.set(cacheKey, promise)
  return promise
}

/**
 * 刷新当前月及前后相邻月三屏房间数据。
 *
 * @param {boolean} [showLoading=false] 是否展示全局 loading
 * @returns {Promise<void>}
 */
async function syncThreeMonthPanes(showLoading = false) {
  const prev = shiftMonth(currentYear.value, currentMonth.value, -1)
  const curr = shiftMonth(currentYear.value, currentMonth.value, 0)
  const next = shiftMonth(currentYear.value, currentMonth.value, 1)
  const targets = [prev, curr, next]
  const sid = suiteId.value || ''

  selectedYearMonth.value = curr.ym

  if (showLoading) {
    uni.showLoading({ title: '加载中' })
  }

  monthPanes.value = targets.map((t, idx) => {
    const k = `${sid}|${t.year}|${t.month0}`
    const existing = monthPanes.value[idx]
    if (existing && existing.key === k && !existing.loading) {
      return existing
    }
    return { key: k, rooms: existing?.key === k ? existing.rooms : [], loading: true }
  })

  try {
    const [prevRooms, currRooms, nextRooms] = await Promise.all(
      targets.map((t) => fetchMonthRooms(t.year, t.month0)),
    )
    const activeCurr = shiftMonth(currentYear.value, currentMonth.value, 0)
    if (activeCurr.ym !== curr.ym || (suiteId.value || '') !== sid) return
    monthPanes.value = [
      { key: `${sid}|${prev.year}|${prev.month0}`, rooms: prevRooms, loading: false },
      { key: `${sid}|${curr.year}|${curr.month0}`, rooms: currRooms, loading: false },
      { key: `${sid}|${next.year}|${next.month0}`, rooms: nextRooms, loading: false },
    ]
  } finally {
    if (showLoading) {
      uni.hideLoading()
    }
  }
}

/**
 * 查询当前年月的房型占用统计（底部横向滚动栏）。
 *
 * @returns {Promise<void>}
 */
async function loadSuiteStatus() {
  const params = {
    year: currentYear.value,
    month: currentMonth.value,
  }
  if (suiteId.value) params.suitesId = suiteId.value
  try {
    const data = await fetchSuiteStatus(params)
    suiteStatusList.value = Array.isArray(data) ? data : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取房型统计失败', icon: 'none', duration: 2000 })
  }
}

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
 * 切换指定偏移月数并同步三屏卡片和底部统计。
 *
 * @param {number} delta 月份偏移量（-1 上月，+1 下月）
 * @returns {void}
 */
function stepMonth(delta) {
  const target = shiftMonth(currentYear.value, currentMonth.value, delta)
  currentYear.value = target.year
  currentMonth.value = target.month0
  selectedYearMonth.value = target.ym
  loadSuiteStatus()
  syncThreeMonthPanes(false)
}

/**
 * 点击左箭头切换到上一个月。
 *
 * @returns {void}
 */
function handlePrevMonth() {
  stepMonth(-1)
}

/**
 * 点击右箭头切换到下一个月。
 *
 * @returns {void}
 */
function handleNextMonth() {
  stepMonth(1)
}

/**
 * 记录 swiper 滑动目标索引以确定方向。
 *
 * @param {{ detail: { current: number } }} e swiper 变更事件
 * @returns {void}
 */
function handleSwiperChange(e) {
  if (isResettingSwiper) return
  const target = e.detail.current
  if (target === 0) {
    pendingSwipeDelta = -1
  } else if (target === 2) {
    pendingSwipeDelta = 1
  } else {
    pendingSwipeDelta = 0
  }
  swiperCurrent.value = target
}

/**
 * swiper 滑屏动画结束后切换月份并将滑块瞬切回中间屏。
 *
 * @returns {void}
 */
function handleSwiperFinish() {
  if (isResettingSwiper || pendingSwipeDelta === 0) return
  const delta = pendingSwipeDelta
  pendingSwipeDelta = 0
  isResettingSwiper = true
  swiperDuration.value = 0

  const target = shiftMonth(currentYear.value, currentMonth.value, delta)
  currentYear.value = target.year
  currentMonth.value = target.month0
  selectedYearMonth.value = target.ym

  nextTick(() => {
    swiperCurrent.value = 1
    setTimeout(() => {
      swiperDuration.value = 250
      isResettingSwiper = false
    }, 30)
  })

  loadSuiteStatus()
  syncThreeMonthPanes(false)
}

/**
 * 顶部月份选择器变更时跳转对应月份并重置缓存。
 *
 * @param {{ detail: { value: string } }} e 日期选择事件
 * @returns {void}
 */
function handleDateChange(e) {
  const val = e.detail.value
  if (!val) return
  const [yStr, mStr] = val.split('-')
  currentYear.value = parseInt(yStr, 10)
  currentMonth.value = parseInt(mStr, 10) - 1
  selectedYearMonth.value = val
  monthCache.clear()
  loadSuiteStatus()
  syncThreeMonthPanes(true)
}

/**
 * 生成房态管理时间轴的月份表头并计算总宽度。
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
 * 计算时间轴单个占用条目的宽度和左偏移量（单位 rpx）。
 *
 * @param {string} startDate 开始日期 YYYY-MM-DD
 * @param {string} endDate 结束日期 YYYY-MM-DD
 * @returns {{ width: number, offset: number }} 宽度与左偏移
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
 * 加载房态管理时间轴数据并构建表头与行数据。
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
    uni.showToast({ title: err?.message || '获取房态管理数据失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 切换顶部“入住查询 / 房态管理”Tab。
 *
 * @param {number} index 目标索引
 * @returns {void}
 */
function handleSwitchTab(index) {
  tabIndex.value = index
  suiteId.value = ''
  choiceIndex.value = -1
  typeName.value = '选择房型'
  if (index === 0) {
    monthCache.clear()
    loadSuiteStatus()
    syncThreeMonthPanes(false)
  } else {
    loadOccupationRange()
  }
}

/**
 * 处理房态管理开始月份变更。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleStartDateChange(e) {
  date1.value = e.detail.value
  loadOccupationRange()
}

/**
 * 处理房态管理结束月份变更。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleEndDateChange(e) {
  date2.value = e.detail.value
  loadOccupationRange()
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
    url: `/sub-pages/guest-capital-sub/newRoom/fullScreen/index?date1=${date1.value}&date2=${date2.value}&suitesId=${suiteId.value}`,
  })
}

/**
 * 打开底部房型选择弹窗。
 *
 * @param {string} type 触发 Tab 来源（'1' 入住查询，'2' 房态管理）
 * @returns {void}
 */
function openRoomTypePopup(type) {
  dateType.value = type
  cluEpullDownShow.value = true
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
 * 取消房型筛选并重置为默认状态。
 *
 * @returns {void}
 */
function cancelRoomTypePopup() {
  cluEpullDownShow.value = false
  typeName.value = '选择房型'
  suiteId.value = ''
  choiceIndex.value = -1
  monthCache.clear()
  loadSuiteStatus()
  if (tabIndex.value === 0) {
    syncThreeMonthPanes(false)
  } else {
    loadOccupationRange()
  }
}

/**
 * 确认房型筛选并重新加载当前 Tab 数据。
 *
 * @returns {void}
 */
function confirmRoomTypePopup() {
  cluEpullDownShow.value = false
  if (dateType.value === '1') {
    monthCache.clear()
    loadSuiteStatus()
    syncThreeMonthPanes(true)
  } else if (dateType.value === '2') {
    loadOccupationRange()
  }
}

onLoad((options) => {
  if (options && options.tab) {
    tabIndex.value = 0
  }
  const cur = new Date()
  date1.value = `${cur.getFullYear()}-${pad2(cur.getMonth() + 1)}`
  date2.value = getSixMonthsLaterYm()
  loadHouseTypeList()
  syncThreeMonthPanes(true)
})

onShow(() => {
  if (useAppFlowStore().consumeRoomRefresh()) {
    monthCache.clear()
    syncThreeMonthPanes(false)
  }
  loadSuiteStatus()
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

.tab-panel-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 0;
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

/* 房间卡片 4 列网格 */
.rooms {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.room {
  width: calc(25% - 12rpx);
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
}

.card-body {
  flex: 1;
  padding: 12rpx 14rpx 14rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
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

.roomScrollTitle {
  color: #1f2937;
  font-size: 26rpx;
  margin-left: 10rpx;
  font-weight: 600;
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

/* 客户信息弹窗 */
.popUp {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(6rpx);
  z-index: 1000;
}

.popUpContent {
  position: absolute;
  left: 50%;
  top: 50%;
  padding: 26rpx 40rpx;
  width: 580rpx;
  border-radius: 24rpx;
  box-sizing: border-box;
  transform: translate(-50%, -50%);
  overflow: hidden;
  background: #fff;
  box-shadow: 0 30rpx 60rpx rgba(15, 23, 42, 0.25);
}

.popTitle {
  color: #1f2937;
  font-size: 34rpx;
  text-align: center;
  font-weight: 700;
  margin-bottom: 40rpx;
}

.popList {
  display: flex;
  margin-bottom: 20rpx;
}

.popList1 {
  width: 40%;
  text-align: right;
  color: #6b7280;
}

.popList2 {
  margin-left: 10rpx;
  color: #1f2937;
  font-weight: 500;
}

.multi-room-path {
  color: #3b82f6 !important;
  font-weight: 700 !important;
  letter-spacing: 1rpx;
}

.multi-stage-header {
  margin-top: 8rpx;
  margin-bottom: 0;
}

.stage-row {
  align-items: center;
  gap: 16rpx;
  margin-bottom: 12rpx;
}

.stage-badge-sm {
  min-width: 68rpx;
  font-size: 20rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 12rpx;
  text-align: center;
  padding: 4rpx 10rpx;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
}

.stage-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.stage-room-no {
  font-size: 26rpx;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.3;
}

.stage-date {
  font-size: 22rpx;
  color: #6b7280;
  line-height: 1.3;
}

.confirmBtn {
  width: 100%;
  height: 88rpx;
  text-align: center;
  line-height: 88rpx;
  border-radius: 100rpx;
  background: linear-gradient(90deg, #60a5fa, #3f6fff);
  color: #ffffff;
  margin: 24rpx auto 0;
  font-size: 30rpx;
  font-weight: 600;
  box-shadow: 0 12rpx 24rpx rgba(63, 111, 255, 0.35);
}

/* 底部房型选择弹窗 */
.pull-down {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 1999;
}

.pull-down1 {
  position: absolute;
  width: 100%;
  height: 600rpx;
  background: #fff;
  bottom: 0;
  border-top-left-radius: 28rpx;
  border-top-right-radius: 28rpx;
  box-shadow: 0 -20rpx 40rpx rgba(15, 23, 42, 0.12);
}

.downBtn {
  display: flex;
  justify-content: space-between;
  height: 88rpx;
  align-items: center;
  padding: 0 32rpx;
  background: #ffffff;
  border-top-left-radius: 28rpx;
  border-top-right-radius: 28rpx;
}

.downBtn1 {
  color: #94a3b8;
  font-size: 32rpx;
}

.downBtn2 {
  color: #3f6fff;
  font-size: 32rpx;
  font-weight: 600;
}

.downfgx {
  width: 100%;
  height: 1rpx;
  background: #f1f5f9;
}

.downName {
  text-align: center;
  padding: 24rpx 0;
  color: #374151;
  font-size: 30rpx;
}

.activeChoice {
  text-align: center;
  padding: 24rpx 0;
  color: #3f6fff;
  font-weight: 600;
  font-size: 30rpx;
}

.listContent {
  height: 500rpx;
  overflow-y: auto;
}
</style>
