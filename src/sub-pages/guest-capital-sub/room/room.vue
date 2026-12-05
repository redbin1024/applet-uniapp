<template>
  <page-meta :page-style="cluEpullDownShow ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view :style="rool ? 'position: fixed; width: 100%;' : ''">
    <scroll-view class="main" scroll-y :style="{ height: windowHeight + 'px' }">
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

      <!-- 房态管理 Tab -->
      <view v-if="tabIndex === 1">
        <view class="inquires">
          <view class="inquires1">快速筛选</view>
          <view class="inquire_1">日期</view>
          <view class="inquire_2">
            <picker mode="date" fields="month" :value="date1" class="date1" @change="handleStartDateChange">
              <view class="picker">{{ date1 || '请选择时间' }}</view>
            </picker>
            <view class="date3">--</view>
            <picker mode="date" fields="month" :value="date2" class="date2" @change="handleEndDateChange">
              <view class="picker">{{ date2 || '请选择时间' }}</view>
            </picker>
          </view>
          <view class="fgx"></view>
          <view class="inquires2">
            <view class="inquires2_1" @tap="openRoomTypePopup('2')">
              <view class="inquire_1">房型</view>
              <view class="inquires4">
                <view>{{ typeName }}</view>
                <view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2024/10/14/1f406838ff8344a8bb4bdf7a8cd5c64c.png"
                    style="width: 11rpx; height: 22rpx;"
                  />
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="status1">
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

        <view class="table">
          <!-- 左侧固定列 -->
          <view class="table_left_column">
            <view class="left_col_item roomTitle" style="min-height: 64rpx; padding: 14rpx 0; box-sizing: border-box;">
              房型
            </view>
            <view v-for="(item, index) in occupationRangeList" :key="index" class="left_col_item">
              <view class="tr_th tr_td">
                <view class="fh">{{ item.roomNumber }}</view>
                <view class="fm roomTitle">{{ item.roomName }}</view>
              </view>
            </view>
          </view>

          <!-- 右侧横向滚动表格 -->
          <scroll-view class="table_right_scroll_box" scroll-x>
            <view class="headDate1">
              <view
                v-for="(item, index) in datess"
                :key="index"
                class="headDate"
                :style="{ width: item.width, paddingLeft: '40rpx' }"
              >
                {{ item.name }}
              </view>
            </view>
            <view v-for="(item, index) in occupationRangeList" :key="index" class="roomContentss">
              <block v-for="(res, i) in item.occupations" :key="i">
                <view
                  v-if="res.status != 0"
                  :class="res.status == 1 ? 'bjs1' : res.status == 2 ? 'bjs2' : res.status == 3 ? 'bjs3' : ''"
                  :style="{
                    width: res.distance + 'rpx',
                    transform: 'translate(' + res.marginLeft + 'rpx, 0)',
                  }"
                >
                  <view
                    :class="res.status == 1 ? 'titleComent2' : res.status == 2 ? 'titleComent2_1' : res.status == 3 ? 'titleComent2_2' : ''"
                  >
                    <view class="coment_top">
                      <text>{{ res.startTimes }}</text>
                      <text>{{ res.customerName }}</text>
                    </view>
                    <text class="titleName"></text>
                    <view class="coment_top">
                      <text>{{ res.endTimes }}</text>
                      <text>{{ res.customerName }}</text>
                    </view>
                  </view>
                </view>
              </block>
            </view>
          </scroll-view>
        </view>
      </view>

      <!-- 入住查询 Tab -->
      <view v-if="tabIndex === 0">
        <view class="inquire">
          <view class="inquire2">
            <view class="inquire2_1">
              <view class="inquire2_3">
                <picker mode="date" fields="month" :value="date3" class="date4" @change="handleQueryMonthChange">
                  <view class="picker">{{ date3 || '请选择时间' }}</view>
                </picker>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/10/14/962e91dff8554847ba90309936857eba.png"
                  style="width: 24rpx; height: 24rpx;"
                />
              </view>
            </view>
            <view class="inquire2_1" @tap="openRoomTypePopup('1')">
              <view class="inquire2_3">
                <view class="inquire2_4">{{ typeName }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/10/14/962e91dff8554847ba90309936857eba.png"
                  style="width: 24rpx; height: 24rpx;"
                />
              </view>
            </view>
          </view>
        </view>

        <view class="monthSel">
          <view class="leftArrows" @tap="handlePrevMonth">
            <image
              src="http://cdn.xiaodingdang1.com/2024/10/14/4b9b8c1ccc944ac4b4e6c7170b779787.png"
              style="width: 48rpx; height: 48rpx;"
            />
          </view>
          <view>{{ year }}-{{ month }}</view>
          <view class="rightArrows" @tap="handleNextMonth">
            <image
              src="http://cdn.xiaodingdang1.com/2024/10/14/0d14e7c8d0a0497cb2c7f7f082ac25ca.png"
              style="width: 48rpx; height: 48rpx;"
            />
          </view>
        </view>

        <view class="status1">
          <view class="status">
            <view class="status1_1"></view>
            <view class="status2">空房</view>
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

        <view class="containers">
          <view
            class="rooms"
            :class="slideOne || slideTwo"
            @touchstart="handleTouchStart"
            @touchend="handleTouchEnd"
          >
            <view v-for="(item, index) in checkinStatusList" :key="index" class="room">
              <!-- 拼房：同一房间多个住客 -->
              <view v-if="item.status === 'shared'" class="roomShared_1">
                <view class="roomShared_head">
                  <text class="roomShared_room">{{ item.roomNumber }}</text>
                  <text class="roomShared_tag">拼房</text>
                </view>
                <view class="roomShared_body">
                  <view
                    v-for="c in item.customers"
                    :key="c.customerId || c.checkInDate || c.reservationStart"
                    class="roomShared_item"
                    :class="'roomShared_status_' + c.status"
                    @tap.stop="openRoomOrderDetail(c)"
                  >
                    <view class="roomShared_name">{{ c.customerName }}</view>
                    <view class="roomShared_date">
                      {{ c.status == 1 ? c.checkOutDates : c.reservationStarts + '/' + c.reservationEnds }}
                    </view>
                  </view>
                </view>
              </view>

              <!-- 空房 -->
              <view v-else-if="item.status == 0" class="roomList3_1">
                <view class="roomList3_2">
                  <view class="roomList3_6">{{ item.roomNumber }}</view>
                </view>
                <view class="roomList3_3">空房</view>
              </view>

              <!-- 入住 -->
              <view v-else-if="item.status == 1" class="roomList4_1" @tap="openRoomOrderDetail(item)">
                <view class="roomList4_2">{{ item.roomNumber }}</view>
                <view class="roomList4_3">
                  <view class="roomList4_4">{{ item.customerName }}</view>
                  <view class="roomList4_5">{{ item.checkOutDates }}</view>
                </view>
              </view>

              <!-- 保留 -->
              <view v-else-if="item.status == 3" class="roomList5_1" @tap="openRoomOrderDetail(item)">
                <view class="roomList5_2">{{ item.roomNumber }}</view>
                <view class="roomList5_3">
                  <view class="roomList5_4">保留</view>
                  <view class="roomList5_5">{{ item.reservationStarts }}/{{ item.reservationEnds }}</view>
                </view>
              </view>

              <!-- 待入住 -->
              <view v-else-if="item.status == 2" class="roomList6_1" @tap="openRoomOrderDetail(item)">
                <view class="roomList6_2">{{ item.roomNumber }}</view>
                <view class="roomList6_3">
                  <view class="roomList4_4">{{ item.customerName }}</view>
                  <view class="roomList6_5">{{ item.reservationStarts }}/{{ item.reservationEnds }}</view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>

  <!-- 客户信息弹窗（保留兼容结构） -->
  <view v-if="popUpShow" class="popUp" @tap="popUpShow = false">
    <view class="popUpContent" @tap.stop>
      <view class="popTitle">客户信息</view>
      <view class="popList">
        <view class="popList1">客户姓名:</view>
        <view class="popList2">{{ roomXX.customerName }}</view>
      </view>
      <view class="popList">
        <view class="popList1">入住房号:</view>
        <view class="popList2">{{ roomXX.roomNumber }}</view>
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
        <view class="kb"></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  fetchHouseTypeList,
  fetchCheckinStatus,
  fetchOccupationRange,
} from '../api.js'

const tabList = [{ name: '入住查询' }, { name: '房态管理' }]
const tabIndex = ref(0)
const windowHeight = ref(667)
const rool = ref(false)
const dateType = ref('')

const year = ref('')
const month = ref(0)
const date1 = ref('')
const date2 = ref('')
const date3 = ref('')
const datess = ref([])

const suiteId = ref('')
const typeName = ref('全部')
const choiceIndex = ref(-1)
const houseTypeList = ref([])
const cluEpullDownShow = ref(false)

const checkinStatusList = ref([])
const occupationRangeList = ref([])
const popUpShow = ref(false)
const roomXX = ref({})

const slideOne = ref('')
const slideTwo = ref('')
const slideFlag = ref(false)
const startX = ref(0)

/** 7 个月入住查询内存缓存，按 suitesId|year|month 存储 Promise */
let checkinCache = {}
let checkinLastSuiteId = undefined

/**
 * 格式化补零两位数字。
 *
 * @param {number} num 数值
 * @returns {string} 两位补零字符串
 */
function pad2(num) {
  return num < 10 ? `0${num}` : String(num)
}

/**
 * 解析 YYYY-MM 格式日期字符串为 Date 对象（当月 1 日）。
 *
 * @param {string} ym 年月字符串
 * @returns {Date} 对应日期对象
 */
function parseYearMonth(ym) {
  const [y, m] = String(ym || '').split('-').map(Number)
  return new Date(y || new Date().getFullYear(), (m || 1) - 1, 1)
}

/**
 * 计算当前日期往后推 6 个月的 YYYY-MM 字符串。
 *
 * @returns {string} 推后 6 个月的年月字符串
 */
function getSixMonthsLaterYm() {
  const currentDate = new Date()
  let targetMonth = currentDate.getMonth() + 1 + 6
  if (targetMonth > 12) {
    currentDate.setFullYear(currentDate.getFullYear() + 1)
    targetMonth -= 12
  }
  currentDate.setMonth(targetMonth - 1)
  return `${currentDate.getFullYear()}-${pad2(currentDate.getMonth() + 1)}`
}

/**
 * 计算起止日期之间的所有月份区间数组。
 *
 * @param {Date} start 开始日期
 * @param {Date} end 结束日期
 * @returns {Array<{ start: Date, end: Date }>} 月份首末日列表
 */
function calculateMonthsDifference(start, end) {
  const totalMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
  const months = []
  for (let i = 0; i <= totalMonths; i++) {
    let y = start.getFullYear()
    let m = start.getMonth() + i
    while (m > 11) {
      m -= 12
      y++
    }
    months.push({
      start: new Date(y, m, 1),
      end: new Date(y, m + 1, 0),
    })
  }
  return months
}

/**
 * 根据起止年月生成房态管理表头月份列表及宽度。
 *
 * @param {string} start 开始年月
 * @param {string} end 结束年月
 * @returns {Array<{ width: string, name: string }>} 月份表头配置列表
 */
function buildMonthHeaderStyles(start, end) {
  const startDate = parseYearMonth(start)
  const endDate = parseYearMonth(end)
  const months = calculateMonthsDifference(startDate, endDate)
  return months.map((item) => {
    const dayLength = (item.end - item.start) / (1000 * 60 * 60 * 24)
    return {
      width: `${dayLength * 13}rpx`,
      name: `${item.start.getMonth() + 1}月`,
    }
  })
}

/**
 * 计算单条占用记录在时间轴中的宽度与左偏移（单位 rpx）。
 *
 * @param {{ startTime?: string, endTime?: string }} occupation 占用记录
 * @returns {{ width: number, marginLeft: number }} 宽度与左偏移
 */
function calcOccupationStyle(occupation) {
  const startDate = new Date(String(occupation.startTime || '').replace(/-/g, '/'))
  const baseDate = parseYearMonth(date1.value)
  const endDate = new Date(String(occupation.endTime || '').replace(/-/g, '/'))
  const dayLength = (endDate - startDate) / (1000 * 60 * 60 * 24)
  const leftOffset = ((startDate - baseDate) / (1000 * 60 * 60 * 24)) * 13
  return {
    width: Math.max(dayLength * 13, 0),
    marginLeft: leftOffset,
  }
}

/**
 * 判断起止时间跨度是否超过一年（365 天）。
 *
 * @param {string} beginDate 开始年月
 * @param {string} endDate 结束年月
 * @returns {boolean} 是否超出一年
 */
function isOverOneYear(beginDate, endDate) {
  const begin = parseYearMonth(beginDate).getTime()
  const end = parseYearMonth(endDate).getTime()
  const day = (end - begin) / (24 * 60 * 60 * 1000)
  return day > 365
}

/**
 * 初始化默认年月及时间范围。
 *
 * @returns {void}
 */
function initDates() {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth() + 1
  year.value = y
  month.value = m
  date3.value = `${y}-${pad2(m)}`

  const prevMonthDate = new Date(y, now.getMonth() - 1, 1)
  const startYm = `${prevMonthDate.getFullYear()}-${pad2(prevMonthDate.getMonth() + 1)}`
  const endYm = getSixMonthsLaterYm()
  date1.value = startYm
  date2.value = endYm
  datess.value = buildMonthHeaderStyles(startYm, endYm)
}

/**
 * 加载月子套房房型列表并在首项追加“全部”。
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
    uni.showToast({ title: err?.message || '获取房型列表失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 查询当前月及前后各 3 个月（共 7 个月）的入住状态并合并去重、分组拼房。
 *
 * @returns {Promise<void>}
 */
async function loadCheckinStatus() {
  let baseYear = Number(year.value)
  let baseMonth0 = Number(month.value) - 1
  if (date3.value && date3.value.includes('-')) {
    const parts = date3.value.split('-')
    baseYear = Number(parts[0])
    baseMonth0 = Number(parts[1]) - 1
  }
  const currentSuiteId = suiteId.value || ''
  if (checkinLastSuiteId !== currentSuiteId) {
    checkinCache = {}
    checkinLastSuiteId = currentSuiteId
  }

  const targets = []
  for (let offset = -3; offset <= 3; offset++) {
    let y = baseYear
    let m = baseMonth0 + offset
    while (m < 0) {
      m += 12
      y -= 1
    }
    while (m > 11) {
      m -= 12
      y += 1
    }
    targets.push({ year: y, month: m })
  }

  const fetchOne = (t) => {
    const key = `${currentSuiteId}|${t.year}|${t.month}`
    if (checkinCache[key]) return checkinCache[key]
    const params = { year: t.year, month: t.month }
    if (currentSuiteId) params.suitesId = currentSuiteId
    const promise = fetchCheckinStatus(params)
      .then((data) => (Array.isArray(data) ? data : []))
      .catch((err) => {
        delete checkinCache[key]
        uni.showToast({ title: err?.message || '加载房态失败', icon: 'none', duration: 2000 })
        return []
      })
    checkinCache[key] = promise
    return promise
  }

  const results = await Promise.all(targets.map(fetchOne))
  const seen = {}
  const merged = []
  results.forEach((arr) => {
    arr.forEach((it) => {
      const dedupKey = `${it.roomId}|${it.customerId || ''}|${it.checkInDate || it.reservationStart || ''}`
      if (seen[dedupKey]) return
      seen[dedupKey] = true
      merged.push({
        ...it,
        checkOutDates: it.checkOutDate ? it.checkOutDate.slice(5) : '',
        reservationStarts: it.reservationStart ? it.reservationStart.slice(5) : '',
        reservationEnds: it.reservationEnd ? it.reservationEnd.slice(5) : '',
      })
    })
  })

  const groupMap = {}
  const order = []
  merged.forEach((it) => {
    const key = it.roomNumber != null ? String(it.roomNumber) : `rid_${it.roomId}`
    if (!groupMap[key]) {
      groupMap[key] = { roomNumber: it.roomNumber, roomId: it.roomId, _items: [] }
      order.push(key)
    }
    groupMap[key]._items.push(it)
  })

  checkinStatusList.value = order.map((k) => {
    const g = groupMap[k]
    const occupied = g._items.filter((x) => x.customerName)
    if (occupied.length >= 2) {
      return {
        roomNumber: g.roomNumber,
        roomId: g.roomId,
        status: 'shared',
        customers: occupied,
      }
    }
    return occupied[0] || g._items[0]
  })
}

/**
 * 查询房态管理时间轴占用数据并计算每个占用块的坐标样式。
 *
 * @returns {Promise<void>}
 */
async function loadOccupationRange() {
  const params = {}
  if (date1.value && date1.value !== '请选择开始时间') params.start = date1.value
  if (date2.value && date2.value !== '请选择结束时间') params.end = date2.value
  if (suiteId.value) params.suitesId = suiteId.value

  try {
    const listData = await fetchOccupationRange(params)
    const rows = (Array.isArray(listData) ? listData : []).map((row) => ({
      ...row,
      occupations: (row.occupations || []).map((occ) => {
        const pos = calcOccupationStyle(occ)
        return {
          ...occ,
          startTimes: occ.startTime ? occ.startTime.slice(5, 10) : '',
          endTimes: occ.endTime ? occ.endTime.slice(5, 10) : '',
          distance: pos.width,
          marginLeft: pos.marginLeft,
        }
      }),
    }))
    occupationRangeList.value = rows
  } catch (err) {
    uni.showToast({ title: err?.message || '获取房态区间失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 切换顶部“入住查询 / 房态管理”Tab。
 *
 * @param {number} index 目标 Tab 索引
 * @returns {void}
 */
function handleSwitchTab(index) {
  tabIndex.value = index
  suiteId.value = ''
  choiceIndex.value = -1
  typeName.value = '全部'
  if (index === 0) {
    loadCheckinStatus()
  } else if (index === 1) {
    datess.value = buildMonthHeaderStyles(date1.value, date2.value)
    loadOccupationRange()
  }
}

/**
 * 触发房态管理日期范围校验并重新查询。
 *
 * @returns {void}
 */
function refreshOccupationByRange() {
  datess.value = buildMonthHeaderStyles(date1.value, date2.value)
  if (isOverOneYear(date1.value, date2.value)) {
    uni.showToast({ title: '时间查询只能在一年范围之内', icon: 'none', duration: 2000 })
    return
  }
  loadOccupationRange()
}

/**
 * 处理房态管理开始月份变更。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleStartDateChange(e) {
  date1.value = e.detail.value
  refreshOccupationByRange()
}

/**
 * 处理房态管理结束月份变更。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleEndDateChange(e) {
  date2.value = e.detail.value
  refreshOccupationByRange()
}

/**
 * 处理入住查询顶部月份选择器变更。
 *
 * @param {{ detail: { value: string } }} e 选择器事件
 * @returns {void}
 */
function handleQueryMonthChange(e) {
  const val = e.detail.value
  const parts = val.split('-')
  date3.value = val
  year.value = Number(parts[0])
  month.value = Number(parts[1])
  loadCheckinStatus()
}

/**
 * 点击非空房卡片跳转对应客户的订单详情页。
 *
 * @param {Record<string, any>} item 房间入住记录
 * @returns {void}
 */
function openRoomOrderDetail(item) {
  if (!item || !item.customerId) return
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/orderDetil/orderDetil?customerId=${item.customerId}`,
  })
}

/**
 * 打开底部房型选择弹窗。
 *
 * @param {string} type 来源标识（'1' 入住查询，'2' 房态管理）
 * @returns {void}
 */
function openRoomTypePopup(type) {
  dateType.value = type
  cluEpullDownShow.value = !cluEpullDownShow.value
  rool.value = !rool.value
}

/**
 * 选中某个房型选项。
 *
 * @param {number} index 选项索引
 * @param {{ roomName: string, suiteId: string }} item 房型对象
 * @returns {void}
 */
function selectRoomType(index, item) {
  choiceIndex.value = index
  typeName.value = item.roomName
  suiteId.value = item.suiteId
}

/**
 * 取消房型筛选并恢复“全部”。
 *
 * @returns {void}
 */
function cancelRoomTypePopup() {
  cluEpullDownShow.value = false
  rool.value = false
  typeName.value = '全部'
  suiteId.value = ''
  choiceIndex.value = -1
}

/**
 * 确认房型筛选并按当前 Tab 刷新数据。
 *
 * @returns {void}
 */
function confirmRoomTypePopup() {
  cluEpullDownShow.value = false
  rool.value = false
  if (dateType.value === '1') {
    loadCheckinStatus()
  } else if (dateType.value === '2') {
    loadOccupationRange()
  }
}

/**
 * 切换到下一个月并刷新入住查询。
 *
 * @returns {void}
 */
function handleNextMonth() {
  let y = Number(year.value)
  let m = Number(month.value)
  if (m === 12) {
    y += 1
    m = 1
  } else {
    m += 1
  }
  year.value = y
  month.value = m
  date3.value = `${y}-${pad2(m)}`
  loadCheckinStatus()
}

/**
 * 切换到上一个月并刷新入住查询。
 *
 * @returns {void}
 */
function handlePrevMonth() {
  let y = Number(year.value)
  let m = Number(month.value) - 1
  if (m === 0) {
    y -= 1
    m = 12
  }
  year.value = y
  month.value = m
  date3.value = `${y}-${pad2(m)}`
  loadCheckinStatus()
}

/**
 * 记录房间网格触摸起始横坐标。
 *
 * @param {TouchEvent} e 触摸事件
 * @returns {void}
 */
function handleTouchStart(e) {
  if (e.touches && e.touches[0]) {
    startX.value = e.touches[0].clientX
  }
}

/**
 * 触摸结束时根据水平位移触发左滑下月/右滑上月切换。
 *
 * @param {TouchEvent} e 触摸结束事件
 * @returns {void}
 */
function handleTouchEnd(e) {
  if (slideFlag.value || !e.changedTouches || !e.changedTouches[0]) return
  slideFlag.value = true
  const disX = e.changedTouches[0].pageX - startX.value
  if (disX < -60) {
    slideOne.value = 'animated fadeOutLeft'
    slideTwo.value = 'animated fadeInRight'
    setTimeout(() => {
      slideFlag.value = false
      slideOne.value = ''
      slideTwo.value = ''
    }, 500)
    handleNextMonth()
  } else if (disX > 60) {
    slideOne.value = 'animated fadeOutRight'
    slideTwo.value = 'animated fadeInLeft'
    setTimeout(() => {
      slideFlag.value = false
      slideOne.value = ''
      slideTwo.value = ''
    }, 500)
    handlePrevMonth()
  } else {
    slideFlag.value = false
  }
}

onLoad((options) => {
  try {
    const info = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    windowHeight.value = info.windowHeight || 667
  } catch (e) {
    windowHeight.value = 667
  }
  if (options && options.tab) {
    tabIndex.value = 0
  }
  initDates()
  loadHouseTypeList()
  loadCheckinStatus()
  loadOccupationRange()
})
</script>

<style lang="scss" scoped>
.main {
  background: #f8f9f9;
  z-index: 9;
}

.headTab {
  padding: 18rpx 0;
  background: #ffffff;
  display: flex;
  justify-content: space-around;
  width: 100%;
}

.tabActive {
  color: #3f6fff;
  font-size: 36rpx;
  font-weight: bold;
}

.tab {
  color: #aaaaaa;
  font-size: 36rpx;
  font-weight: bold;
}

.inquires {
  background: #ffffff;
  margin: 20rpx 32rpx;
  padding: 26rpx 26rpx;
  border-radius: 20rpx;
}

.inquires4 {
  width: 90%;
  height: 92rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f9f9f9;
  padding: 0 24rpx;
  margin-top: 20rpx;
  border-radius: 6rpx;
  color: #777777;
  font-size: 28rpx;
}

.inquire {
  margin: 20rpx 32rpx;
  border-radius: 20rpx;
}

.inquires1 {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

.inquire_1 {
  color: #777777;
  font-size: 28rpx;
}

.inquire_2 {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
  color: #333333;
  font-size: 28rpx;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
  margin-top: 20rpx;
}

.inquires2 {
  width: 100%;
}

.inquire2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}

.inquires2_1 {
  width: 100%;
}

.inquire2_1 {
  width: 40%;
  height: 76rpx;
  background: #fff;
  padding: 0 30rpx;
}

.inquire2_3 {
  width: 100%;
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.inquire2_3 picker {
  width: 90%;
}

.picker {
  color: #3f6fff;
}

.inquire2_4 {
  color: #3f6fff;
  font-size: 28rpx;
  width: 90%;
}

.status1 {
  display: flex;
  justify-content: space-between;
  padding: 40rpx 20rpx 0;
}

.status {
  display: flex;
  align-items: center;
}

.status1_1 {
  width: 44rpx;
  height: 42rpx;
  background: #4c8cf0;
  border-radius: 4rpx;
}

.status2 {
  margin-left: 12rpx;
  color: #000000;
  font-size: 28rpx;
}

.status1_2 {
  width: 44rpx;
  height: 42rpx;
  background: #5acd74;
  border-radius: 4rpx;
}

.status1_3 {
  width: 44rpx;
  height: 42rpx;
  background: #ffad2f;
  border-radius: 4rpx;
}

.status1_4 {
  width: 44rpx;
  height: 42rpx;
  background: #f84343;
  border-radius: 4rpx;
}

.rooms {
  display: flex;
  flex-wrap: wrap;
  padding: 0 30rpx 40rpx;
  min-height: 70vh;
  align-content: flex-start;
}

.room {
  margin-top: 20rpx;
}

.roomList3_1 {
  width: 160rpx;
  height: 160rpx;
  text-align: center;
  border: 2rpx solid #4c8cf0;
  border-radius: 4rpx;
  margin-top: 20rpx;
  margin-right: 8rpx;
}

.roomList3_2 {
  width: 100%;
  overflow: hidden;
}

.roomList3_6 {
  height: 48rpx;
  background: #4c8cf0;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: bold;
  text-align: center;
}

.roomList3_3 {
  height: 112rpx;
  line-height: 112rpx;
  background: #e8eff9;
  color: #4c8cf0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.roomList4_1 {
  width: 160rpx;
  height: 160rpx;
  text-align: center;
  border: 2rpx solid #f84343;
  border-radius: 4rpx;
  margin-top: 20rpx;
  margin-right: 8rpx;
}

.roomList4_2 {
  height: 48rpx;
  background: #f84343;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: bold;
  text-align: center;
  overflow: hidden;
}

.roomList4_3 {
  height: 112rpx;
  background: #f9e8e8;
  color: #f84343;
}

.roomList4_4 {
  padding-top: 10rpx;
  font-size: 28rpx;
  width: 70%;
  margin: 0 auto;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.roomList4_5 {
  padding-top: 10rpx;
  font-size: 24rpx;
}

.roomList5_1 {
  width: 160rpx;
  height: 160rpx;
  text-align: center;
  border: 2rpx solid #5acd74;
  border-radius: 4rpx;
  margin-top: 20rpx;
  margin-right: 8rpx;
}

.roomList5_2 {
  height: 48rpx;
  background: #5acd74;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: bold;
  text-align: center;
  overflow: hidden;
}

.roomList5_3 {
  height: 112rpx;
  background: #e9f5ed;
  color: #5acd74;
}

.roomList5_4 {
  padding-top: 10rpx;
  font-size: 28rpx;
}

.roomList5_5 {
  padding-top: 10rpx;
  font-size: 24rpx;
}

.roomList6_1 {
  width: 160rpx;
  height: 160rpx;
  text-align: center;
  border: 2rpx solid #ffad2f;
  border-radius: 4rpx;
  margin-top: 20rpx;
  margin-right: 8rpx;
}

.roomList6_2 {
  height: 48rpx;
  background: #ffad2f;
  color: #000000;
  font-size: 32rpx;
  font-weight: bold;
  text-align: center;
  overflow: hidden;
}

.roomList6_3 {
  height: 112rpx;
  background: #f9f2e6;
  color: #ffad2f;
}

.roomList6_5 {
  padding-top: 10rpx;
  font-size: 24rpx;
}

/* 拼房卡片 */
.roomShared_1 {
  width: 160rpx;
  min-height: 160rpx;
  border: 2rpx solid #6c5bff;
  border-radius: 4rpx;
  margin-top: 20rpx;
  margin-right: 8rpx;
  background: #ffffff;
  overflow: hidden;
  box-sizing: border-box;
}

.roomShared_head {
  height: 48rpx;
  background: #6c5bff;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10rpx;
}

.roomShared_room {
  font-size: 28rpx;
  font-weight: bold;
}

.roomShared_tag {
  font-size: 18rpx;
  padding: 2rpx 10rpx;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 999rpx;
  line-height: 1.4;
}

.roomShared_body {
  background: #f4f2ff;
}

.roomShared_item {
  padding: 8rpx 10rpx;
  border-top: 1rpx dashed rgba(108, 91, 255, 0.25);
  text-align: left;
}

.roomShared_item:first-child {
  border-top: none;
}

.roomShared_name {
  font-size: 22rpx;
  font-weight: 600;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.roomShared_date {
  font-size: 18rpx;
  color: #666;
  margin-top: 2rpx;
}

.roomShared_status_1 {
  border-left: 4rpx solid #f84343;
  background: rgba(248, 67, 67, 0.06);
}
.roomShared_status_1 .roomShared_name {
  color: #f84343;
}

.roomShared_status_2 {
  border-left: 4rpx solid #ffad2f;
  background: rgba(255, 173, 47, 0.08);
}
.roomShared_status_2 .roomShared_name {
  color: #b07219;
}

.roomShared_status_3 {
  border-left: 4rpx solid #5acd74;
  background: rgba(90, 205, 116, 0.08);
}
.roomShared_status_3 .roomShared_name {
  color: #2e8c44;
}

.popUp {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
}

.popUpContent {
  position: absolute;
  left: 50%;
  top: 50%;
  padding: 26rpx 40rpx;
  width: 558rpx;
  border-radius: 20rpx;
  box-sizing: border-box;
  transform: translate(-50%, -50%);
  overflow: hidden;
  background: #fff;
  z-index: 99;
}

.popTitle {
  color: #333333;
  font-size: 34rpx;
  text-align: center;
  font-weight: bold;
  margin-bottom: 40rpx;
}

.popList {
  display: flex;
  margin-bottom: 20rpx;
}

.popList1 {
  width: 40%;
  text-align: right;
}

.popList2 {
  margin-left: 10rpx;
}

.confirmBtn {
  width: 478rpx;
  height: 80rpx;
  text-align: center;
  line-height: 80rpx;
  border-radius: 100rpx;
  background: #3f6fff;
  color: #ffffff;
  margin: 20rpx auto;
  font-size: 28rpx;
}

.date1,
.date2 {
  width: 40%;
}

.date3 {
  width: 20%;
}

.date4 {
  font-size: 28rpx;
  color: #333333;
}

.pull-down {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1999;
}

.pull-down1 {
  position: absolute;
  width: 100%;
  height: 600rpx;
  background: #fff;
  bottom: 0;
}

.downName {
  text-align: center;
  padding: 20rpx 0;
}

.activeChoice {
  text-align: center;
  padding: 20rpx 0;
  color: #0bbd71;
}

.downfgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
}

.downBtn {
  display: flex;
  justify-content: space-between;
  position: absolute;
  top: 0;
  left: 0;
  height: 80rpx;
  width: 100%;
  background: #fff;
}

.downBtn1 {
  padding: 15rpx 40rpx;
  color: #a5a2a2;
  font-size: 32rpx;
}

.downBtn2 {
  padding: 15rpx 40rpx;
  color: #3f6fff;
  font-size: 32rpx;
}

.listContent {
  height: 500rpx;
  overflow-y: auto;
  margin-top: 80rpx;
}

.kb {
  width: 100%;
  height: 80rpx;
}

.table {
  display: flex;
  background: white;
  border-bottom: 0;
  margin-top: 20rpx;
  align-items: flex-start;
  position: relative;
}

.table_left_column {
  width: 200rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}

.table_right_scroll_box {
  flex: 1;
  width: 0;
  overflow-x: auto;
}

.left_col_item {
  width: 200rpx;
  min-height: 90rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  border-bottom: 1rpx solid #e5e5e5;
  color: #000;
  font-weight: bolder;
}

.tr_td {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  min-height: 90rpx;
  border: 1rpx solid #ebebeb;
  border-top: 0;
  border-left: 0;
  width: 200rpx;
}

.fh {
  font-weight: 500;
  font-size: 28rpx;
  color: #333333;
  width: 200rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fm {
  color: #777777;
  font-size: 22rpx;
  width: 200rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.roomTitle {
  font-weight: 400;
  font-size: 24rpx;
  color: #777777;
}

.headDate1 {
  display: flex;
  height: 64rpx;
  background: #ebebeb;
  align-items: center;
  min-width: 5000rpx;
  width: 100%;
  position: relative;
  top: 0;
  padding: 14rpx 0;
  box-sizing: border-box;
}

.headDate {
  color: #000000;
  font-size: 28rpx;
  font-weight: bold;
  border-right: #000000 solid 1rpx;
  height: 64rpx;
  line-height: 64rpx;
  flex-shrink: 0;
}

.roomContentss {
  position: relative;
  height: 90rpx;
  padding-left: 40rpx;
  border: 1rpx solid #fff;
  line-height: 90rpx;
  width: 5000rpx;
}

.bjs1 {
  background: #f84343;
  height: 80rpx;
  position: absolute;
  top: 7rpx;
  line-height: 80rpx;
  border-radius: 20rpx;
}

.bjs2 {
  background: #ffad2f;
  height: 80rpx;
  position: absolute;
  top: 6rpx;
  line-height: 80rpx;
  border-radius: 20rpx;
}

.bjs3 {
  background: #5acd74;
  height: 80rpx;
  position: absolute;
  top: 7rpx;
  line-height: 80rpx;
  border-radius: 20rpx;
}

.titleComent2,
.titleComent2_1,
.titleComent2_2 {
  padding: 0 24rpx;
  text-align: center;
  border-top-right-radius: 20rpx;
  border-bottom-right-radius: 20rpx;
  color: #fff;
  height: 100%;
  display: flex;
}

.coment_top {
  font-size: 24rpx;
  display: flex;
  flex-wrap: wrap;
  max-width: 132rpx;
  min-width: 40rpx;
  justify-content: center;
}

.coment_top text {
  font-weight: 400;
  font-size: 24rpx;
  height: 40rpx;
  line-height: 40rpx;
  text-align: center;
  width: 100%;
}

.titleName {
  margin-left: 10rpx;
  margin-right: 10rpx;
  height: 100%;
  border-left: 1px solid;
  border-right: 1px solid;
  padding: 0 10rpx;
  flex: 1;
}

.monthSel {
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 100rpx;
  color: #000000;
  font-size: 36rpx;
  font-weight: bold;
}

.leftArrows {
  width: 20%;
}

.rightArrows {
  width: 20%;
  text-align: right;
}

.containers {
  font-size: 28rpx;
  background: #f8f8f9;
  overflow: hidden;
}

.animated {
  animation-duration: 0.5s;
  animation-fill-mode: both;
}

@keyframes fadeOutLeft {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translate3d(-100%, 0, 0);
  }
}

@keyframes fadeOutRight {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translate3d(100%, 0, 0);
  }
}

.fadeOutLeft {
  animation-name: fadeOutLeft;
}

.fadeOutRight {
  animation-name: fadeOutRight;
}
</style>
