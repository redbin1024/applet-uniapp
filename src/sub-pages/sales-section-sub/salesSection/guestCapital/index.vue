<template>
  <view class="guest-page">
    <PageNavigation :background="bgColor" :color="wzColor" title="客资跟踪" :is-sow-arrow="true" />
    <view class="main">
      <view class="mains">
        <view class="header" :style="cluEpullDownShow ? 'position:fixed;width:100%;' : ''">
          <image
            src="http://cdn.xiaodingdang1.com/2024/09/03/5879212826004a0b98932239fc3c7168.png"
            mode="scaleToFill"
            class="header_img"
          />
          <view class="content">
            <view class="intention">
              <view class="list_item">
                <view class="inform2">
                  <view class="problemtitle">线索数据</view>
                  <view class="problemtitle1">
                    <view
                      v-for="(item, index) in timeTabList"
                      :key="item.month"
                      :class="timeTabIndex === index ? 'timeTabActive' : 'problemtitle2'"
                      @tap="handleTimeTab(index, item.month)"
                    >
                      {{ item.name }}
                    </view>
                  </view>
                  <view class="inform2_1" @tap="toggleCluePullDown">
                    <view class="inform2_2">{{ choicename }}</view>
                    <image
                      src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                      class="down-arrow-icon"
                    />
                  </view>
                </view>

                <view v-if="timeTabIndex === 2" class="custom-date-row">
                  <picker mode="date" :value="startDate" @change="handleStartDateChange">
                    <view class="date-picker-box">{{ startDate || '开始日期' }}</view>
                  </picker>
                  <text class="date-sep">至</text>
                  <picker mode="date" :value="endDate" @change="handleEndDateChange">
                    <view class="date-picker-box">{{ endDate || '结束日期' }}</view>
                  </picker>
                </view>

                <view class="inform2_3">
                  <view class="inform2_4" @tap="goStatPage('mkList')">
                    <view class="inform2_5">毛客</view>
                    <view class="inform2_6">
                      <view class="inform2_7">{{ leadStats.leads ?? 0 }}</view>
                      <image class="mini-right" :src="miniArrowIcon" />
                    </view>
                  </view>
                  <view class="inform2_4" @tap="goStatPage('effective')">
                    <view class="inform2_5">有效</view>
                    <view class="inform2_6">
                      <view class="inform2_7">{{ leadStats.validLeads ?? 0 }}</view>
                      <image class="mini-right" :src="miniArrowIcon" />
                    </view>
                  </view>
                  <view class="inform2_4" @tap="goStatPage('ddList')">
                    <view class="inform2_5">到店</view>
                    <view class="inform2_6">
                      <view class="inform2_7">{{ leadStats.arrivals ?? 0 }}</view>
                      <image class="mini-right" :src="miniArrowIcon" />
                    </view>
                  </view>
                </view>

                <view class="inform2_3">
                  <view class="inform2_4" @tap="goStatPage('transaction')">
                    <view class="inform2_5">成交</view>
                    <view class="inform2_6">
                      <view class="inform2_7">{{ leadStats.deals ?? 0 }}</view>
                      <image class="mini-right" :src="miniArrowIcon" />
                    </view>
                  </view>
                  <view class="inform2_4">
                    <view class="guest-double-money">
                      <view class="guest-money-row">
                        <text class="guest-money-label">合同:</text>
                        <text class="guest-money-value">¥{{ formatWan(leadStats.amount) }}</text>
                      </view>
                      <view class="guest-money-row">
                        <text class="guest-money-label">实收:</text>
                        <text class="guest-money-value">¥{{ formatWan(leadStats.receivedAmount) }}</text>
                      </view>
                    </view>
                  </view>
                </view>
              </view>
            </view>

            <view v-if="tipsList.length > 0" class="tips">
              <view class="tips-row" @tap="goMessage">
                <text class="extension">提醒延期</text>
                <text class="tips-note">{{ tipsList[0].note }}</text>
                <image
                  class="tips-arrow"
                  src="http://cdn.xiaodingdang1.com/2024/09/03/0ff8e2fb2c5449c3a6672915242485ac.png"
                />
              </view>
            </view>

            <view class="clue_content">
              <view class="contentTab">
                <view v-for="(item, index) in tabList" :key="item.id">
                  <view
                    :class="intentLeve === index ? 'title-sel-selected' : 'title-sel-selecteds'"
                    :style="{ color: item.activeColor }"
                    @tap="handleIntentTab(item.id)"
                  >
                    <view>{{ item.name }}</view>
                    <view>({{ item.number }})</view>
                    <view
                      v-if="intentLeve === index"
                      class="line-style"
                      :style="{ background: item.activeColor }"
                    ></view>
                  </view>
                </view>
              </view>

              <view class="inputif">
                <input
                  v-model="keyword"
                  class="search-input"
                  type="text"
                  placeholder="请输入"
                  @input="handleKeywordInput"
                />
              </view>

              <view class="screen">
                <view class="left">
                  <picker
                    mode="selector"
                    range-key="title"
                    :value="moonIndex"
                    :range="moonList"
                    @change="handleMoonChange"
                  >
                    <view class="picker">
                      <text>筛选: </text>
                      <text class="picker-val">{{ moonList[moonIndex].title }}</text>
                      <image
                        class="picker-icon"
                        src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                      />
                    </view>
                  </picker>
                </view>
                <view class="right">
                  <picker :value="remindIndex" :range="remindList" @change="handleRemindChange">
                    <view class="picker">
                      <text>提醒状态: </text>
                      <text class="picker-val">{{ remindList[remindIndex] }}</text>
                      <image
                        class="picker-icon right-arrow"
                        src="http://cdn.xiaodingdang1.com/2024/09/04/02355be628434f89a391294d986a8e98.png"
                      />
                    </view>
                  </picker>
                </view>
              </view>

              <view class="clue_content_list">
                <view
                  v-for="item in clueList"
                  :key="item.customerId"
                  class="clue_list"
                  @tap="goDetail(item.customerId)"
                >
                  <view class="clue_header">
                    <text
                      :class="item.leadStatus === 'FOLLOWED_UP' ? 'follow-up' : 'not-followed-up'"
                    >
                      {{ item.leadStatus === 'FOLLOWED_UP' ? '已跟进' : '未跟进' }}
                    </text>
                    <view class="name_con">
                      <view class="clue_name">{{ item.name }}</view>
                      <view>{{ maskPhone(item.tel) }}</view>
                    </view>
                  </view>

                  <view class="clue_itme_content">
                    <view class="clue_item1">
                      <image
                        class="clue_icon"
                        src="http://cdn.xiaodingdang1.com/2024/09/03/f3f0b8dcbaec498a93e4f6fa2046b0da.png"
                      />
                      <view class="info">意向度：</view>
                      <view
                        class="text_info"
                        :style="{
                          color:
                            item.intentLeve === '中意向'
                              ? '#FF6C11'
                              : item.intentLeve === '低意向'
                                ? '#0BBD71'
                                : '#3f6fff',
                        }"
                      >
                        {{ item.intentLeve }}
                      </view>
                    </view>

                    <view class="clue_item1">
                      <image
                        class="clue_icon"
                        src="http://cdn.xiaodingdang1.com/2024/10/10/ef4ad2e3c0724e33909331a01f5e902f.png"
                      />
                      <view class="info">有效客户：</view>
                      <text class="valid-val">{{ item.isValid ? '是' : '否' }}</text>
                    </view>

                    <view class="clue_item">
                      <image
                        class="clue_icon"
                        src="http://cdn.xiaodingdang1.com/2024/09/03/b97eb37975aa40ffa68844d6680000ca.png"
                      />
                      <view class="info">是否到店：</view>
                      <view
                        class="info_text info"
                        :style="{ color: item.isToStore ? '#646A73' : '#3f6fff' }"
                      >
                        {{ item.isToStore ? '是' : '否' }}
                      </view>
                      <view
                        v-if="item.followerId"
                        class="onbtn1"
                        @tap.stop="confirmSendBack(item.customerId)"
                      >
                        退回公海
                      </view>
                    </view>

                    <view class="clue_item">
                      <image
                        class="clue_icon"
                        src="http://cdn.xiaodingdang1.com/2024/09/03/f3f0b8dcbaec498a93e4f6fa2046b0da.png"
                      />
                      <view class="info">预产时间：</view>
                      <view class="info_text info">{{ item.dueDate || '-' }}</view>
                      <view class="onbtn" @tap.stop="goFollowUp(item)">写跟进</view>
                    </view>
                  </view>

                  <view class="segmentation" />

                  <view class="clue_footer">
                    <view class="clue_btn">
                      <view class="btn_list" @tap.stop="handleCall(item.tel)">
                        <image
                          class="clue_icon"
                          src="http://cdn.xiaodingdang1.com/2024/09/03/eb550760ef044972ac1ad62d5cb209d7.png"
                        />
                        <view class="btn_text blue">打电话</view>
                      </view>
                      <view class="btn_list" @tap.stop="goRemind(item)">
                        <image
                          class="clue_icon"
                          src="http://cdn.xiaodingdang1.com/2024/09/03/75be7bd5aaaf4687b42b8f542231e9bb.png"
                        />
                        <view class="btn_text red">
                          {{ item.reminderId ? '修改提醒' : '创建提醒' }}
                        </view>
                      </view>
                      <view class="btn_list" @tap.stop="goDetail(item.customerId)">
                        <image
                          class="clue_icon"
                          src="http://cdn.xiaodingdang1.com/2024/09/03/5a320bad32d4401fad58d8d4acc1c0d9.png"
                        />
                        <view class="btn_text">查看</view>
                      </view>
                    </view>
                  </view>
                </view>

                <view v-if="types === 2" class="more">没有更多数据了</view>
                <view v-if="types === 1 && toLoad" class="more">努力加载中....</view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <MovableArea bottom="150" right="0">
        <view class="suspension" @tap="goAddCustom">
          <view class="text_p">新增客户</view>
        </view>
      </MovableArea>

      <view v-if="cluEpullDownShow" class="pull-down" @tap="toggleCluePullDown">
        <view class="pull-down1" @tap.stop>
          <view class="downBtn">
            <view class="downBtn1" @tap="toggleCluePullDown">取消</view>
            <view class="downBtn2" @tap="confirmCluePeriod">确定</view>
          </view>
          <view class="downfgx down-first"></view>
          <view
            v-for="(item, index) in cloeList"
            :key="item.name"
            @tap="selectCluePeriod(index, item)"
          >
            <view :class="choiceIndex === index ? 'activeChoice' : 'downName'">
              {{ item.name }}
            </view>
            <view class="downfgx"></view>
          </view>
          <view class="down-spacer"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onPageScroll, onReachBottom, onShow } from '@dcloudio/uni-app'
import MovableArea from '../components/MovableArea.vue'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import { formatWan, maskPhone } from '../../../../utils/formatters.js'
import {
  fetchCustomerPageByRole,
  fetchLeadStats,
  fetchMyStats,
  fetchNotifications,
  refundCustomerToSeasGet,
} from '../../api.js'

const miniArrowIcon = 'http://cdn.xiaodingdang1.com/2024/09/02/97a256628cbc4f1c9e8c25150b71f98d.png'

const timeTabList = [
  { month: -3, name: '今日' },
  { month: -1, name: '本月' },
  { month: 5, name: '自定义' },
]

const moonList = [
  { title: '本月', value: 'month' },
  { title: '历史', value: undefined },
]

const remindList = ['全部', '已开启', '未开启']

const tabList = ref([
  { id: 0, name: '高意向', number: 0, activeColor: '#3F6FFF' },
  { id: 1, name: '中意向', number: 0, activeColor: '#FF6C11' },
  { id: 2, name: '低意向', number: 0, activeColor: '#0BBD71' },
  { id: 3, name: '全部', number: 0, activeColor: '#aaaaaa' },
])

const keyword = ref('')
const toLoad = ref(false)
const newMonth = ref(-1)
const year = ref('')
const timeTabIndex = ref(1)
const startDate = ref('')
const endDate = ref('')
const wzColor = ref('#ffffff')
const bgColor = ref('')
const choicename = ref('历史')
const cluEpullDownShow = ref(false)
const choiceIndex = ref(-3)
const cloeList = ref([])

const leadStats = ref({})
const tipsList = ref([])
const clueList = ref([])
const moonIndex = ref(0)
const remindIndex = ref(0)
const intentLeve = ref(0)
const pageSize = 10
const pageNum = ref(1)
const types = ref(0)

let scrolling = false

/**
 * 构建最近 6 个月及“历史”时间下拉选项列表。
 */
function initSixMonthsOptions() {
  const options = []
  const now = new Date()
  let y = now.getFullYear()
  let mon = now.getMonth() + 1
  for (let i = 0; i < 6; i += 1) {
    if (mon <= 0) {
      y -= 1
      mon += 12
    }
    const monStr = mon < 10 ? `0${mon}` : String(mon)
    options.push({ name: `${y}-${monStr}`, year: y, month: monStr })
    mon -= 1
  }
  options.push({ month: -2, name: '历史' })
  cloeList.value = options
}

/**
 * 解析提醒状态下拉下标为接口参数值。
 *
 * @returns {boolean | string} 提醒状态筛选值
 */
function resolveReminderStatus() {
  if (Number(remindIndex.value) === 1) return true
  if (Number(remindIndex.value) === 2) return false
  return ''
}

/**
 * 加载顶部线索漏斗及合同金额统计数据。
 */
async function loadNewLeadStats() {
  const data = {}
  if (timeTabIndex.value === 2) {
    data.queryPeriod = 5
    if (startDate.value) data.startDate = `${startDate.value} 00:00:00`
    if (endDate.value) data.endDate = `${endDate.value} 23:59:59`
  } else if (Number(newMonth.value) === -3) {
    data.queryPeriod = 2
  } else if (Number(newMonth.value) === -1) {
    data.queryPeriod = 0
  } else if (Number(newMonth.value) === -2) {
    data.queryPeriod = 1
  } else {
    data.queryPeriod = 1
    const mNum = Number(newMonth.value)
    if (mNum === 1) {
      data.month = 12
      data.year = Number(year.value) - 1
    } else {
      data.month = mNum - 1
      data.year = year.value
    }
  }

  try {
    leadStats.value = await fetchLeadStats(data)
  } catch (err) {
    uni.showToast({ title: err.message || '加载统计失败', icon: 'none' })
  }
}

/**
 * 加载各意向度标签统计数量。
 */
async function loadMyStats() {
  const params = { reminderStatus: resolveReminderStatus() }
  if (Number(moonIndex.value) === 0) {
    params.timeCycle = moonList[0].value
  }
  try {
    const data = await fetchMyStats(params)
    const high = Number(data.highIntent) || 0
    const medium = Number(data.mediumIntent) || 0
    const low = Number(data.lowIntent) || 0
    tabList.value[0].number = high
    tabList.value[1].number = medium
    tabList.value[2].number = low
    tabList.value[3].number = high + medium + low
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 加载延期提醒消息通知列表。
 */
async function loadNotification() {
  try {
    tipsList.value = await fetchNotifications({ type: 'DELAYED' })
  } catch {
    tipsList.value = []
  }
}

/**
 * 分页加载我的客资线索列表。
 */
async function loadCluePage() {
  toLoad.value = true
  const tab = tabList.value[intentLeve.value]
  const levelName = tab && tab.name !== '全部' ? tab.name : ''
  const params = {
    pageSize,
    pageNum: pageNum.value,
    reminderStatus: resolveReminderStatus(),
    intentLeve: levelName,
  }
  if (keyword.value) params.keyword = keyword.value
  if (Number(moonIndex.value) === 0) params.timeCycle = moonList[0].value

  try {
    const res = await fetchCustomerPageByRole(true, params)
    const rows = res.rows || []
    types.value = rows.length === pageSize ? 1 : 2
    clueList.value = pageNum.value === 1 ? rows : clueList.value.concat(rows)
  } catch (err) {
    uni.showToast({ title: err.message || '加载列表失败', icon: 'none' })
  } finally {
    toLoad.value = false
  }
}

/**
 * 切换顶部线索统计的时间标签（今日 / 本月 / 自定义）。
 *
 * @param {number} index 标签下标
 * @param {number} month 对应月份标识
 */
function handleTimeTab(index, month) {
  timeTabIndex.value = index
  newMonth.value = month
  choicename.value = '历史'
  if (month === 5 && (!startDate.value || !endDate.value)) {
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    startDate.value = today
    endDate.value = today
  }
  loadNewLeadStats()
}

/**
 * 处理自定义统计开始日期变更。
 *
 * @param {any} e picker change 事件
 */
function handleStartDateChange(e) {
  startDate.value = e.detail.value
  loadNewLeadStats()
}

/**
 * 处理自定义统计结束日期变更。
 *
 * @param {any} e picker change 事件
 */
function handleEndDateChange(e) {
  endDate.value = e.detail.value
  loadNewLeadStats()
}

/**
 * 切换月份/历史下拉面板显隐。
 */
function toggleCluePullDown() {
  cluEpullDownShow.value = !cluEpullDownShow.value
}

/**
 * 在底部弹层中选中某个历史月份项。
 *
 * @param {number} index 选项下标
 * @param {Record<string, any>} item 选项数据
 */
function selectCluePeriod(index, item) {
  choiceIndex.value = index
  choicename.value = item.name
  newMonth.value = item.month
  year.value = item.year || ''
}

/**
 * 确认选中的历史月份并重新查询线索统计。
 */
function confirmCluePeriod() {
  loadNewLeadStats()
  cluEpullDownShow.value = false
  choiceIndex.value = -3
  timeTabIndex.value = -1
}

/**
 * 跳转到客资统计对应的二级列表页（毛客 / 有效 / 到店 / 成交）。
 *
 * @param {'mkList' | 'effective' | 'ddList' | 'transaction'} target 目标页面名
 */
function goStatPage(target) {
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/${target}/${target}?newMonth=${newMonth.value}&year=${year.value}`,
  })
}

/**
 * 跳转延期提醒消息列表页。
 */
function goMessage() {
  uni.navigateTo({ url: '/sub-pages/sales-section-sub/salesSection/message/index' })
}

/**
 * 切换意向度筛选标签并刷新列表。
 *
 * @param {number} id 意向度标签 ID
 */
function handleIntentTab(id) {
  intentLeve.value = id
  pageNum.value = 1
  loadCluePage()
}

/**
 * 处理搜索关键字输入并刷新统计与列表。
 */
function handleKeywordInput() {
  pageNum.value = 1
  loadMyStats()
  loadCluePage()
}

/**
 * 处理本月/历史筛选变更。
 *
 * @param {any} e picker change 事件
 */
function handleMoonChange(e) {
  moonIndex.value = Number(e.detail.value)
  pageNum.value = 1
  loadMyStats()
  loadCluePage()
}

/**
 * 处理提醒状态筛选变更。
 *
 * @param {any} e picker change 事件
 */
function handleRemindChange(e) {
  remindIndex.value = Number(e.detail.value)
  pageNum.value = 1
  loadMyStats()
  loadCluePage()
}

/**
 * 跳转客户详情页。
 *
 * @param {string} id 客户 ID
 */
function goDetail(id) {
  uni.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=${id}` })
}

/**
 * 跳转写跟进页面。
 *
 * @param {Record<string, any>} item 客户数据项
 */
function goFollowUp(item) {
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve || ''}&customerTagId=${item.customerTagId || ''}`,
  })
}

/**
 * 跳转新增客户页面。
 */
function goAddCustom() {
  uni.navigateTo({ url: '/sub-pages/sales-section-sub/salesSection/addCustom/index' })
}

/**
 * 拨打客户电话。
 *
 * @param {string} tel 客户手机号
 */
function handleCall(tel) {
  if (!tel) return
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

/**
 * 请求订阅消息并跳转创建/修改事项提醒页面。
 *
 * @param {Record<string, any>} item 客户数据项
 */
function goRemind(item) {
  // #ifdef MP-WEIXIN
  uni.requestSubscribeMessage({
    tmplIds: ['WRSJ6awVT1nZQINDmDgy2IyECMOFHpdqEi9NJNU0PnI'],
    complete: () => {
      uni.navigateTo({
        url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${item.reminderId || ''}&customerId=${item.customerId}`,
      })
    },
  })
  // #endif
  // #ifndef MP-WEIXIN
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${item.reminderId || ''}&customerId=${item.customerId}`,
  })
  // #endif
}

/**
 * 弹出确认框并将指定客户退回公海。
 *
 * @param {string} customerId 客户 ID
 */
function confirmSendBack(customerId) {
  uni.showModal({
    title: '提示',
    content: '是否确定退回公海?',
    success: async (res) => {
      if (!res.confirm) return
      try {
        await refundCustomerToSeasGet(customerId)
        uni.showToast({ title: '退回成功', icon: 'none', duration: 2000 })
        pageNum.value = 1
        loadCluePage()
        loadMyStats()
      } catch (err) {
        uni.showToast({ title: err.message || '操作失败', icon: 'none', duration: 2000 })
      }
    },
  })
}

onLoad(() => {
  initSixMonthsOptions()
})

onShow(() => {
  pageNum.value = 1
  types.value = 0
  clueList.value = []
  loadCluePage()
  loadMyStats()
  loadNotification()
  loadNewLeadStats()
})

onReachBottom(() => {
  if (types.value === 1 && !toLoad.value) {
    pageNum.value += 1
    loadCluePage()
  }
})

onPageScroll((e) => {
  if (scrolling) return
  scrolling = true
  setTimeout(() => {
    scrolling = false
    if (e.scrollTop > 0) {
      bgColor.value = '#ffffff'
      wzColor.value = 'black'
    } else if (e.scrollTop < 2) {
      bgColor.value = ''
      wzColor.value = '#ffffff'
    }
  }, 300)
})
</script>

<style scoped lang="scss">
page {
  background-color: #f3f4f8;
}
.guest-page {
  min-height: 100vh;
  background-color: #f3f4f8;
}
.main {
  z-index: 999;
}
.mains {
  background: url(http://cdn.xiaodingdang1.com/2024/09/02/35a90af25a8e4896bc756453e0d58314.png) no-repeat;
  background-size: 100% auto;
  height: 544rpx;
}
.header_img {
  width: 686rpx;
  height: 340rpx;
  position: absolute;
  left: 0;
  right: 0;
  margin: auto;
  top: 182rpx;
  z-index: 1;
}
.content {
  position: absolute;
  top: 560rpx;
  left: 0;
  padding-left: 32rpx;
  padding-right: 32rpx;
  width: 100%;
  box-sizing: border-box;
}
.clue_content_list {
  margin-bottom: 250rpx;
}
.intention {
  display: flex;
  flex-wrap: wrap;
  background-color: #fff;
  padding: 24rpx;
  box-sizing: border-box;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}
.list_item {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
}
.inform2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.problemtitle {
  font-weight: 500;
  font-size: 32rpx;
  color: #333333;
  line-height: 38rpx;
}
.problemtitle1 {
  display: flex;
}
.problemtitle2 {
  width: 96rpx;
  height: 60rpx;
  border-radius: 12rpx;
  background: #f3f3f3;
  color: #333333;
  font-size: 28rpx;
  text-align: center;
  line-height: 60rpx;
  margin-right: 12rpx;
}
.timeTabActive {
  width: 96rpx;
  height: 60rpx;
  border-radius: 12rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 28rpx;
  text-align: center;
  line-height: 60rpx;
  margin-right: 12rpx;
}
.inform2_1 {
  display: flex;
  align-items: center;
  padding: 10rpx 16rpx;
  border-radius: 12rpx;
  background: #faf9f9;
}
.inform2_2 {
  color: #333333;
  font-size: 26rpx;
  margin-right: 8rpx;
}
.down-arrow-icon {
  width: 20rpx;
  height: 13rpx;
}
.custom-date-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  background: #f3f4f6;
  border-radius: 20rpx;
  padding: 16rpx 32rpx;
  margin-top: 20rpx;
  box-sizing: border-box;
}
.date-picker-box {
  font-size: 26rpx;
  color: #3b82f6;
  font-weight: 500;
}
.date-sep {
  font-size: 24rpx;
  color: #9ca3af;
}
.inform2_3 {
  display: flex;
  margin-top: 28rpx;
  width: 100%;
}
.inform2_4 {
  width: 33.33%;
}
.inform2_5 {
  color: #333333;
  font-size: 28rpx;
}
.inform2_6 {
  display: flex;
  align-items: center;
  margin-top: 10rpx;
}
.inform2_7 {
  color: #ff6c11;
  font-size: 32rpx;
  margin-right: 10rpx;
  font-weight: bold;
}
.mini-right {
  width: 6rpx;
  height: 13rpx;
}
.guest-double-money {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  justify-content: center;
}
.guest-money-row {
  display: flex;
  align-items: baseline;
  gap: 6rpx;
}
.guest-money-label {
  font-size: 20rpx;
  color: #666666;
}
.guest-money-value {
  color: #ff6c11;
  font-size: 26rpx;
  font-weight: bold;
}
.tips {
  margin-top: 20rpx;
  margin-bottom: 35rpx;
  background-color: #fff;
  padding: 24rpx;
  box-sizing: border-box;
  border-radius: 20rpx;
}
.tips-row {
  display: flex;
  width: 100%;
  align-items: center;
  position: relative;
}
.extension {
  background: linear-gradient(270deg, rgba(255, 235, 235, 0) 0%, #ffebeb 100%);
  border-radius: 100rpx;
  font-size: 24rpx;
  color: #f84343;
  padding: 6rpx 14rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}
.tips-note {
  font-size: 24rpx;
  color: #333333;
  line-height: 28rpx;
  flex: 1;
  padding-right: 20rpx;
}
.tips-arrow {
  width: 10rpx;
  height: 18rpx;
  position: absolute;
  right: 0;
}
.contentTab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}
.title-sel-selected {
  font-size: 34rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: bold;
}
.title-sel-selecteds {
  font-size: 28rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: bold;
}
.line-style {
  height: 6rpx;
  width: 60rpx;
  margin-top: 10rpx;
  border-radius: 20rpx;
}
.inputif {
  width: 100%;
  box-sizing: border-box;
  border-radius: 8rpx;
  padding: 16rpx 20rpx;
  background: #fff;
  margin-top: 30rpx;
}
.search-input {
  width: 100%;
  height: 44rpx;
  line-height: 44rpx;
  font-size: 28rpx;
  color: #333;
}
.screen {
  display: flex;
  margin-top: 20rpx;
}
.screen .left,
.screen .right {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  border-radius: 20rpx;
  background-color: #fff;
  padding: 20rpx;
  font-size: 28rpx;
  color: #777777;
  line-height: 33rpx;
}
.screen .right {
  margin-left: 20rpx;
}
.picker {
  display: flex;
  align-items: center;
}
.picker-val {
  color: #000000;
  margin-left: 8rpx;
  margin-right: 8rpx;
}
.picker-icon {
  width: 24rpx;
  height: 24rpx;
}
.right-arrow {
  width: 18rpx;
  height: 20rpx;
  margin-left: 20rpx;
}
.clue_list {
  box-sizing: border-box;
  border-radius: 20rpx;
  background-color: #fff;
  padding: 20rpx;
  margin-top: 20rpx;
}
.clue_header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 24rpx;
}
.follow-up,
.not-followed-up {
  background: #e8eeff;
  border-radius: 6rpx;
  font-size: 24rpx;
  color: #1456f0;
  padding: 8rpx 18rpx;
}
.not-followed-up {
  background: rgba(248, 67, 67, 0.1);
  color: #f84343;
}
.name_con {
  font-size: 30rpx;
  color: #000000;
  line-height: 35rpx;
  display: flex;
  align-items: center;
}
.clue_name {
  margin-left: 12rpx;
  margin-right: 12rpx;
}
.clue_itme_content {
  display: flex;
  flex-wrap: wrap;
}
.clue_item1 {
  display: flex;
  align-items: center;
  width: 50%;
  margin-bottom: 12rpx;
}
.clue_item {
  display: flex;
  align-items: center;
  width: 100%;
  position: relative;
  min-height: 60rpx;
}
.clue_icon {
  width: 28rpx;
  height: 28rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}
.info {
  font-size: 28rpx;
  color: #646a73;
  line-height: 33rpx;
  margin-right: 8rpx;
}
.info_text {
  margin: 0;
}
.text_info {
  font-size: 28rpx;
  color: #646a73;
}
.valid-val {
  font-size: 28rpx;
  color: #3f6fff;
}
.onbtn,
.onbtn1 {
  background: #3f6fff;
  border-radius: 6rpx;
  font-size: 26rpx;
  color: #ffffff;
  padding: 6rpx 20rpx;
  position: absolute;
  right: 0;
}
.segmentation {
  margin: 24rpx 0;
  background: #d0d3d5;
  height: 1rpx;
}
.clue_btn {
  display: flex;
}
.btn_list {
  flex: 1;
  margin: 12rpx 0;
  display: flex;
  justify-content: center;
  align-items: center;
}
.btn_text {
  font-size: 28rpx;
  color: #333333;
  line-height: 33rpx;
}
.blue {
  color: #3f6fff;
}
.red {
  color: #f84343;
}
.more {
  text-align: center;
  margin: 20rpx 0;
  font-size: 24rpx;
  color: #aaaaaa;
}
.suspension {
  width: 138rpx;
  height: 138rpx;
  background: #3f6fff;
  font-size: 28rpx;
  color: #ffffff;
  line-height: 33rpx;
  position: fixed;
  right: 36rpx;
  bottom: 25%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.text_p {
  width: 50%;
  text-align: center;
  white-space: pre-wrap;
}
.pull-down {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9999;
}
.pull-down1 {
  position: absolute;
  width: 100%;
  height: 600rpx;
  background: #fff;
  bottom: 0;
  overflow-y: auto;
}
.downBtn {
  display: flex;
  justify-content: space-between;
  position: sticky;
  top: 0;
  width: 100%;
  height: 80rpx;
  background-color: #fff;
}
.downBtn1 {
  padding: 15rpx 40rpx;
  color: #a5a2a2;
  font-size: 32rpx;
  line-height: 50rpx;
}
.downBtn2 {
  padding: 15rpx 40rpx;
  color: #3f6fff;
  font-size: 32rpx;
  line-height: 50rpx;
}
.downfgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
}
.downName {
  text-align: center;
  padding: 20rpx 0;
  font-size: 28rpx;
  color: #333;
}
.activeChoice {
  text-align: center;
  padding: 20rpx 0;
  font-size: 28rpx;
  color: #0bbd71;
  font-weight: 600;
}
.down-spacer {
  height: 80rpx;
}
</style>
