<template>
  <page-meta :page-style="activeSheet ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="guest-capital-page">
    <PageNavigation title="客资跟踪" back />
    <view class="main">
      <view class="mains">
        <image
          src="http://cdn.xiaodingdang1.com/2024/09/02/ca3cf0d10e2b4754a8df696c533bd3e1.png"
          mode="aspectFill"
          class="banner-img"
        />

        <!-- 消息通知 -->
        <view class="inform">
          <view class="title">消息通知</view>
          <view
            v-for="(item, index) in latestNotifications"
            :key="index"
            class="inform1"
            @tap="openNotifications"
          >
            <view class="inform1_1">
              <view :class="item.type === 'NEW_ACTION' ? 'inform1_2' : 'inform1_5'">
                {{ item.type === 'NEW_ACTION' ? '新操作' : item.type === 'DELAYED' ? '已延期' : '' }}
              </view>
              <view class="inform1_3">{{ item.note }}</view>
            </view>
            <view class="inform1_4">{{ item.reminderDate }}</view>
          </view>
        </view>

        <!-- 线索数据 -->
        <view class="inform">
          <view class="inform2">
            <view class="title">线索数据</view>
            <view class="inform2_1" @tap="openSheet('clue')">
              <view class="inform2_2">{{ cluePeriod.name }}</view>
              <image
                src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                class="arrow-down"
              />
            </view>
          </view>

          <view class="inform2_3">
            <view class="inform2_4">
              <view class="inform2_5">投放</view>
              <view class="inform2_6">
                <view class="inform2_7">{{ leadStats.placements ?? 0 }}</view>
              </view>
            </view>
            <view class="inform2_4" @tap="openGuestList('mkList/mkList')">
              <view class="inform2_5">毛客</view>
              <view class="inform2_6">
                <view class="inform2_7">{{ leadStats.leads ?? 0 }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/02/97a256628cbc4f1c9e8c25150b71f98d.png"
                  class="arrow-right"
                />
              </view>
            </view>
            <view class="inform2_4" @tap="openGuestList('effective/effective')">
              <view class="inform2_5">有效</view>
              <view class="inform2_6">
                <view class="inform2_7">{{ leadStats.validLeads ?? 0 }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/02/97a256628cbc4f1c9e8c25150b71f98d.png"
                  class="arrow-right"
                />
              </view>
            </view>
          </view>

          <view class="inform2_3">
            <view class="inform2_4">
              <view class="inform2_5">到店</view>
              <view class="inform2_6">
                <view class="inform2_7">{{ leadStats.arrivals ?? 0 }}</view>
              </view>
            </view>
            <view class="inform2_4" @tap="openGuestList('transaction/transaction')">
              <view class="inform2_5">成交</view>
              <view class="inform2_6">
                <view class="inform2_7">{{ leadStats.deals ?? 0 }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/02/97a256628cbc4f1c9e8c25150b71f98d.png"
                  class="arrow-right"
                />
              </view>
            </view>
            <view class="inform2_4">
              <view class="guest-double-money">
                <view class="guest-money-row">
                  <text class="guest-money-label">合同:</text>
                  <text class="guest-money-value">¥{{ toWan(leadStats.amount) }}</text>
                </view>
                <view class="guest-money-row">
                  <text class="guest-money-label">实收:</text>
                  <text class="guest-money-value">¥{{ toWan(leadStats.receivedAmount) }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 意向选项卡 -->
        <view class="contentTab">
          <view
            v-for="(item, index) in tabList"
            :key="item.name"
            :class="tabClass(index)"
            @tap="switchIntentTab(index, item.name)"
          >
            <view>{{ item.name }}</view>
            <view v-if="currentIndex === index" :class="lineClass(index)"></view>
          </view>
        </view>

        <!-- 负责人与周期筛选 -->
        <view class="informIf1">
          <view class="informIf" @tap="openSheet('staff')">
            <view class="informIf_1">筛选:</view>
            <view class="informIf_2">{{ selectedStaffName }}</view>
            <image
              src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
              class="arrow-down"
            />
          </view>
          <view class="informIf" @tap="openSheet('cycle')">
            <view class="informIf_1">筛选:</view>
            <view class="informIf_2">{{ timeCycle === 'month' ? '本月' : '历史' }}</view>
            <image
              src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
              class="arrow-down"
            />
          </view>
        </view>

        <!-- 客资列表 -->
        <view class="list">
          <view
            v-for="(item, index) in customerList"
            :key="item.customerId || index"
            class="list1"
            @tap="openClientDetails(item.customerId)"
          >
            <view class="list1_1">
              <view class="list1_5">
                <view class="list1_2">{{ item.name }}</view>
                <view class="list1_3">{{ item.tel }}</view>
              </view>
              <view :class="intentBadgeClass(item.intentLeve)">{{ item.intentLeve }}</view>
            </view>

            <view v-if="(item.intentLeveRecords || []).length" class="list2">
              <view class="list8_1">
                <view class="list2_1">
                  <view class="list2_5">操作日志:</view>
                  <view class="list2_4">{{ latestRecord(item).note }}</view>
                </view>
                <view class="list2_2">
                  <view class="list2_6">操作时间:</view>
                  <view class="list2_3">{{ latestRecord(item).createTime }}</view>
                </view>
              </view>
            </view>

            <view v-if="(item.intentLeveRecords || []).length" class="tag">
              <view class="tag_1">{{ shortIntent(item.intentLeveRecords[0]?.intentLeve) }}</view>
              <view v-if="item.intentLeveRecords.length > 1" class="tag_2">→</view>
              <view v-if="item.intentLeveRecords.length > 1" class="tag_3">
                {{ shortIntent(item.intentLeveRecords[1]?.intentLeve) }}
              </view>
            </view>

            <view class="list3">
              <view class="list3_1">
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/03/21b9b93982bc421fb4cf954843b38c97.png"
                  class="meta-icon"
                />
                <view class="list3_3">业务负责人：</view>
                <view class="list3_4">{{ item.followerName }}</view>
              </view>
            </view>

            <view class="list4">
              <view class="list3_1">
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/03/21b9b93982bc421fb4cf954843b38c97.png"
                  class="meta-icon"
                />
                <view class="list3_3">创建时间：</view>
                <view class="list3_5">{{ item.createTime }}</view>
              </view>
            </view>

            <view class="list5">
              <view class="list5_1" @tap.stop="openClientDetails(item.customerId)">查看客户备注</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部选择弹窗 -->
    <view v-if="activeSheet" class="pull-down" @tap="cancelSheet">
      <view class="pull-down1" @tap.stop>
        <view class="downBtn">
          <view class="downBtn1" @tap="cancelSheet">取消</view>
          <view class="downBtn2" @tap="confirmSheet">确定</view>
        </view>
        <view class="listContent">
          <template v-if="activeSheet === 'cycle'">
            <view
              v-for="(item, index) in downList"
              :key="item.name"
              :class="pendingIndex === index ? 'activeChoice' : 'downName'"
              @tap="pendingIndex = index"
            >
              {{ item.name }}
            </view>
          </template>
          <template v-else-if="activeSheet === 'staff'">
            <view
              v-for="(item, index) in staffList"
              :key="item.userId || index"
              :class="pendingIndex === index ? 'activeChoice' : 'downName'"
              @tap="pendingIndex = index"
            >
              {{ item.nickname || item.name }}
            </view>
          </template>
          <template v-else-if="activeSheet === 'clue'">
            <view
              v-for="(item, index) in cluePeriodOptions"
              :key="item.name"
              :class="pendingIndex === index ? 'activeChoice' : 'downName'"
              @tap="pendingIndex = index"
            >
              {{ item.name }}
            </view>
          </template>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { useShare } from '../../../composables/useShare.js'
import { formatWan as toWan } from '../../../utils/formatters.js'
import {
  fetchAllCustomerPage,
  fetchLeadStats,
  fetchNotificationList,
  fetchSalesOptions,
} from '../api.js'

useShare()

const tabList = [{ name: '高意向' }, { name: '中意向' }, { name: '低意向' }, { name: '全部' }]
const downList = [
  { name: '本月', timeCycle: 'month' },
  { name: '历史', timeCycle: '' },
]

const currentIndex = ref(0)
const intentLevel = ref('高意向')
const timeCycle = ref('month')
const selectedUserId = ref('')
const selectedStaffName = ref('负责人')

const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const customerList = ref([])
const notifications = ref([])
const staffList = ref([])
const leadStats = ref({})

const cluePeriodOptions = ref([])
const cluePeriod = ref({ name: '本月', month: -1, year: '' })
const activeSheet = ref('')
const pendingIndex = ref(-1)

const latestNotifications = computed(() => notifications.value.slice(0, 1))

/**
 * 构建最近 6 个月及历史线索统计周期选项。
 */
function buildCluePeriodOptions() {
  const options = [{ month: -1, name: '本月', year: '' }]
  const now = new Date()
  for (let offset = 0; offset < 6; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    options.push({ name: `${year}-${month}`, year, month })
  }
  options.push({ month: -2, name: '历史', year: '' })
  cluePeriodOptions.value = options
}

/**
 * 返回意向度 Tab 的样式类名。
 *
 * @param {number} index 选项卡索引
 * @returns {string} 样式类名
 */
function tabClass(index) {
  const active = currentIndex.value === index
  const map = [
    active ? 'title-sel-selected' : 'title-sel-selecteds',
    active ? 'title-sel-selected1' : 'title-sel-selecteds1',
    active ? 'title-sel-selected2' : 'title-sel-selecteds2',
    active ? 'title-sel-selected3' : 'title-sel-selecteds3',
  ]
  return map[index] || ''
}

/**
 * 返回意向度 Tab 底部下划线的样式类名。
 *
 * @param {number} index 选项卡索引
 * @returns {string} 样式类名
 */
function lineClass(index) {
  return ['line-style', 'line-style1', 'line-style2', 'line-style3'][index] || 'line-style'
}

/**
 * 返回客资意向标签样式类名。
 *
 * @param {string} level 意向度文本
 * @returns {string} 样式类名
 */
function intentBadgeClass(level) {
  if (level === '高意向') return 'list1_4'
  if (level === '中意向') return 'list1_8'
  if (level === '低意向') return 'list1_9'
  return ''
}

/**
 * 将意向度文字缩写为单字徽标。
 *
 * @param {string} level 意向度文本
 * @returns {string} 单字缩写
 */
function shortIntent(level) {
  if (level === '高意向') return '高'
  if (level === '中意向') return '中'
  if (level === '低意向') return '低'
  return ''
}

/**
 * 获取客资最近一条意向变更记录。
 *
 * @param {Record<string, any>} item 客资项
 * @returns {Record<string, any>} 最新记录对象
 */
function latestRecord(item) {
  const records = item?.intentLeveRecords || []
  return records[records.length - 1] || {}
}

/**
 * 分页查询客资跟踪列表。
 *
 * @param {boolean} [reset=false] 是否从第一页重新加载
 */
async function loadCustomers(reset = false) {
  if (loading.value) return
  if (reset) {
    pageNum.value = 1
    hasMore.value = true
  }
  loading.value = true
  try {
    const params = { pageSize, pageNum: pageNum.value }
    if (timeCycle.value) params.timeCycle = timeCycle.value
    if (selectedUserId.value) params.userId = selectedUserId.value
    if (intentLevel.value !== '全部') params.intentLeve = intentLevel.value
    const { rows } = await fetchAllCustomerPage(params)
    customerList.value = pageNum.value === 1 ? rows : customerList.value.concat(rows)
    hasMore.value = rows.length >= pageSize
  } catch (error) {
    uni.showToast({ title: error?.message || '获取客资列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 加载最新系统通知提醒。
 */
async function loadNotifications() {
  try {
    notifications.value = await fetchNotificationList()
  } catch {}
}

/**
 * 加载销售员筛选项列表。
 */
async function loadStaffOptions() {
  try {
    staffList.value = await fetchSalesOptions()
  } catch {}
}

/**
 * 按当前选中周期加载线索汇总指标。
 */
async function loadLeadStats() {
  const params = {}
  const { month, year } = cluePeriod.value
  if (month === -1) params.queryPeriod = 0
  else if (month === -2) params.queryPeriod = 1
  else {
    params.queryPeriod = 1
    params.month = month
    params.year = year
  }
  try {
    leadStats.value = await fetchLeadStats(params)
  } catch (error) {
    uni.showToast({ title: error?.message || '获取线索统计失败', icon: 'none' })
  }
}

/**
 * 切换意向度筛选选项卡并刷新列表。
 *
 * @param {number} index 选项卡下标
 * @param {string} name 意向度名称
 */
function switchIntentTab(index, name) {
  currentIndex.value = index
  intentLevel.value = name
  loadCustomers(true)
}

/**
 * 打开指定类型的底部筛选抽屉。
 *
 * @param {'cycle' | 'staff' | 'clue'} type 抽屉类型
 */
function openSheet(type) {
  activeSheet.value = type
  pendingIndex.value = -1
}

/**
 * 取消并关闭底部筛选抽屉。
 */
function cancelSheet() {
  if (activeSheet.value === 'staff') {
    selectedStaffName.value = '负责人'
    selectedUserId.value = ''
  } else if (activeSheet.value === 'cycle') {
    timeCycle.value = 'month'
  }
  activeSheet.value = ''
  pendingIndex.value = -1
}

/**
 * 确认当前底部抽屉选择并触发对应接口刷新。
 */
function confirmSheet() {
  const idx = pendingIndex.value
  if (activeSheet.value === 'cycle') {
    if (idx >= 0 && downList[idx]) timeCycle.value = downList[idx].timeCycle
    loadCustomers(true)
  } else if (activeSheet.value === 'staff') {
    if (idx >= 0 && staffList.value[idx]) {
      selectedUserId.value = staffList.value[idx].userId
      selectedStaffName.value = staffList.value[idx].nickname || staffList.value[idx].name
    }
    loadCustomers(true)
  } else if (activeSheet.value === 'clue') {
    if (idx >= 0 && cluePeriodOptions.value[idx]) {
      cluePeriod.value = { ...cluePeriodOptions.value[idx] }
    }
    loadLeadStats()
  }
  activeSheet.value = ''
  pendingIndex.value = -1
}

/**
 * 跳转至系统消息通知列表。
 */
function openNotifications() {
  uni.navigateTo({ url: '/sub-pages/guest-capital-sub/inform/inform' })
}

/**
 * 跳转至客资详情页。
 *
 * @param {string} customerId 客户 ID
 */
function openClientDetails(customerId) {
  if (!customerId) return
  uni.navigateTo({ url: `/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=${customerId}` })
}

/**
 * 跳转至毛客、有效或成交客资列表页。
 *
 * @param {string} path 子包内相对路径
 */
function openGuestList(path) {
  uni.navigateTo({ url: `/sub-pages/guest-capital-sub/${path}` })
}

onLoad(() => {
  buildCluePeriodOptions()
  loadCustomers(true)
  loadNotifications()
  loadStaffOptions()
  loadLeadStats()
})

onReachBottom(() => {
  if (!hasMore.value || loading.value) return
  pageNum.value += 1
  loadCustomers(false)
})
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: #f8f9f9;
}

.mains {
  background: url('http://cdn.xiaodingdang1.com/2024/09/02/35a90af25a8e4896bc756453e0d58314.png') no-repeat;
  background-size: 100% auto;
  padding: 28rpx 32rpx 48rpx;
}

.banner-img {
  width: 100%;
  height: 340rpx;
  display: block;
  border-radius: 16rpx;
}

.inform {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 26rpx;
  margin-top: 20rpx;
}

.title {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.inform1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}

.inform1_1 {
  display: flex;
  align-items: center;
  width: 70%;
}

.inform1_2,
.inform1_5 {
  color: #3f6fff;
  font-size: 24rpx;
  border-radius: 100rpx;
  width: 100rpx;
  height: 46rpx;
  text-align: center;
  line-height: 46rpx;
  flex-shrink: 0;
}

.inform1_2 {
  background: linear-gradient(to bottom, #b7c9ff 0%, #d8e2ff 100%);
}

.inform1_5 {
  background: #ffebeb;
}

.inform1_3 {
  color: #333333;
  font-size: 28rpx;
  margin-left: 10rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.inform1_4 {
  color: #aaaaaa;
  font-size: 26rpx;
  width: 30%;
  text-align: right;
}

.inform2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.inform2_1 {
  display: flex;
  align-items: center;
  padding: 10rpx 20rpx;
  border-radius: 12rpx;
  background: #faf9f9;
}

.inform2_2 {
  margin-right: 36rpx;
  color: #333333;
  font-size: 28rpx;
}

.arrow-down {
  width: 20rpx;
  height: 13rpx;
}

.arrow-right {
  width: 6rpx;
  height: 13rpx;
}

.inform2_3 {
  display: flex;
  margin-top: 28rpx;
  width: 100%;
}

.inform2_4 {
  width: 33.3%;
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

.guest-double-money {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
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

.contentTab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 20rpx;
  margin-top: 16rpx;
}

.title-sel-selected,
.title-sel-selecteds,
.title-sel-selected1,
.title-sel-selecteds1,
.title-sel-selected2,
.title-sel-selecteds2,
.title-sel-selected3,
.title-sel-selecteds3 {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: bold;
}

.title-sel-selected {
  color: #3f6fff;
  font-size: 36rpx;
}

.title-sel-selecteds {
  color: #3f6fff;
  font-size: 28rpx;
}

.title-sel-selected1 {
  color: #ff6c11;
  font-size: 36rpx;
}

.title-sel-selecteds1 {
  color: #ff6c11;
  font-size: 28rpx;
}

.title-sel-selected2 {
  color: #0bbd71;
  font-size: 36rpx;
}

.title-sel-selecteds2 {
  color: #0bbd71;
  font-size: 28rpx;
}

.title-sel-selected3 {
  color: #333333;
  font-size: 36rpx;
}

.title-sel-selecteds3 {
  color: #aaaaaa;
  font-size: 28rpx;
}

.line-style,
.line-style1,
.line-style2,
.line-style3 {
  height: 6rpx;
  width: 60rpx;
  margin-top: 10rpx;
  border-radius: 20rpx;
}

.line-style {
  background: #3f6fff;
}

.line-style1 {
  background: #ff6c11;
}

.line-style2 {
  background: #0bbd71;
}

.line-style3 {
  background: #333333;
}

.informIf1 {
  display: flex;
}

.informIf {
  display: flex;
  align-items: center;
  padding: 16rpx 20rpx;
  background: #ffffff;
  margin-right: 20rpx;
  border-radius: 12rpx;
}

.informIf_1 {
  color: #777777;
  font-size: 28rpx;
}

.informIf_2 {
  color: #333333;
  font-size: 28rpx;
  margin: 0 24rpx 0 16rpx;
}

.list1 {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-top: 20rpx;
}

.list1_1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10rpx;
}

.list1_5 {
  display: flex;
  align-items: center;
}

.list1_2,
.list1_3 {
  color: #333333;
  font-size: 30rpx;
}

.list1_3 {
  margin-left: 20rpx;
}

.list1_4,
.list1_8,
.list1_9 {
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.list1_4 {
  background: #e8eeff;
  color: #1456f0;
}

.list1_8 {
  background: #fff0e7;
  color: #ff6c11;
}

.list1_9 {
  background: #e7f8f1;
  color: #0bbd71;
}

.list2 {
  background: #f8f9fa;
  padding: 16rpx 20rpx;
  border-radius: 10rpx;
  margin: 20rpx 0;
  font-size: 24rpx;
  color: #333333;
}

.list8_1 {
  display: flex;
  justify-content: space-between;
  gap: 12rpx;
}

.list2_1,
.list2_2 {
  display: flex;
  flex: 1;
  min-width: 0;
}

.list2_5,
.list2_6 {
  flex-shrink: 0;
  color: #64748b;
  margin-right: 8rpx;
}

.list2_4,
.list2_3 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tag {
  display: flex;
  align-items: center;
}

.tag_1,
.tag_3 {
  width: 40rpx;
  height: 40rpx;
  text-align: center;
  line-height: 40rpx;
  color: #ffffff;
  font-size: 24rpx;
  border-radius: 4rpx;
}

.tag_1 {
  background: #f84343;
}

.tag_3 {
  background: #3f6fff;
}

.tag_2 {
  margin: 0 12rpx;
}

.list3,
.list4 {
  margin-top: 20rpx;
}

.list3_1 {
  display: flex;
  font-size: 28rpx;
  align-items: center;
}

.meta-icon {
  width: 30rpx;
  height: 30rpx;
}

.list3_3 {
  margin-left: 10rpx;
  color: #646a73;
}

.list3_4 {
  color: #1456f0;
}

.list3_5 {
  color: #646a73;
}

.list5 {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.list5_1 {
  padding: 16rpx 20rpx;
  border-radius: 6rpx;
  background: #3f6fff;
  font-size: 24rpx;
  color: #ffffff;
}

.pull-down {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.pull-down1 {
  position: absolute;
  width: 100%;
  height: 600rpx;
  background: #ffffff;
  bottom: 0;
  display: flex;
  flex-direction: column;
}

.downBtn {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 88rpx;
  border-bottom: 1rpx solid #ebebeb;
  flex-shrink: 0;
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
  flex: 1;
  overflow-y: auto;
}

.downName,
.activeChoice {
  text-align: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
  font-size: 28rpx;
}

.activeChoice {
  color: #0bbd71;
  font-weight: bold;
}
</style>
