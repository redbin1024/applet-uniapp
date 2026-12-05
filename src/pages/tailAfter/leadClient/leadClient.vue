<script setup>
import { computed, ref } from 'vue'
import { onLoad, onReachBottom, onShow } from '@dcloudio/uni-app'
import {
  batchUpdateLeadStage,
  fetchAssignmentStats,
  fetchFollowedUpPage,
  fetchMyLeadPage,
  updateLeadStage,
} from '../../../api/tailAfter.js'
import { formatLeadStage } from '../../../utils/formatters.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('线索客户')

const stageStatusList = [
  { code: 'NEW_LEAD', name: '新线索' },
  { code: 'PENDING_COMMUNICATION', name: '待再次沟通' },
  { code: 'INTERESTED', name: '有意向' },
  { code: 'DEAL_CLOSED', name: '已成交' },
  { code: 'INVALID_LEAD', name: '无效线索' },
  { code: 'SECONDARY_LEAD', name: '二次线索' },
]

const differentiate = ref('2') // 1 团队，2 个人
const tabIndex = ref(0)
const followUpStatus = ref('')
const assignmentStatus = ref('')
const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(false)
const myPageList = ref([])
const compileShow = ref(false)
const showUp = ref(false)
const activeCustomerId = ref('')
const activeStageStatus = ref('')
const batchMode = ref(1) // 1 单个，2 批量
const assignmentStats = ref({})

/** 根据团队/个人视图生成对应顶部状态筛选 Tab 列表 */
const activeTabs = computed(() => {
  const stats = assignmentStats.value || {}
  if (differentiate.value === '1') {
    return [
      { name: '全部', status: '', num: stats.total ?? 0 },
      { name: '已分配', status: 'ALLOCATED', num: stats.allocatedNum ?? 0 },
      { name: '未分配', status: 'NOT_ALLOCATED', num: stats.notAllocatedNum ?? 0 },
    ]
  }
  return [
    { name: '全部', status: '', num: stats.total ?? 0 },
    { name: '待跟进', status: 'NOT_FOLLOWED_UP', num: stats.notFollowedUpNum ?? 0 },
    { name: '已跟进', status: 'FOLLOWED_UP', num: stats.followedUpNum ?? 0 },
  ]
})

/**
 * 分页加载当前视图（团队或个人）的线索客户列表
 * @param {boolean} reset 是否从第一页重新加载
 */
async function loadLeads(reset = false) {
  if (reset) {
    pageNum.value = 1
  }
  const params = { pageSize, pageNum: pageNum.value }
  try {
    let res
    if (differentiate.value === '1') {
      if (assignmentStatus.value) params.assignmentStatus = assignmentStatus.value
      res = await fetchFollowedUpPage(params)
    } else {
      if (followUpStatus.value) params.followUpStatus = followUpStatus.value
      res = await fetchMyLeadPage(params)
    }
    const rows = (Array.isArray(res?.rows) ? res.rows : []).map(item => ({
      ...item,
      check: false,
    }))
    hasMore.value = rows.length === pageSize
    myPageList.value = pageNum.value === 1 ? rows : myPageList.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取线索列表失败')
  }
}

/** 加载顶部 Tab 汇总数量统计 */
async function loadStats() {
  try {
    const res = await fetchAssignmentStats()
    assignmentStats.value = res?.data || {}
  } catch {
    assignmentStats.value = {}
  }
}

/**
 * 切换顶部状态 Tab 并重新查询
 * @param {number} index Tab 索引
 * @param {string} status 对应状态编码
 */
function handleTabChange(index, status) {
  tabIndex.value = index
  followUpStatus.value = status
  assignmentStatus.value = status
  loadLeads(true)
}

/** 跳转至新建线索页面 */
function handleAddThread() {
  uni.navigateTo({ url: '/pages/tailAfter/addThread/addThread' })
}

/** 切换批量编辑选择状态 */
function toggleCompileMode() {
  compileShow.value = !compileShow.value
}

/**
 * 勾选或取消勾选单条线索记录
 * @param {number} index 列表索引
 */
function toggleItemCheck(index) {
  const target = myPageList.value[index]
  if (target) {
    target.check = !target.check
  }
}

/**
 * 获取当前批量选中的客户 ID 数组
 * @returns {Array<string>} 选中的客户 ID 列表
 */
function getSelectedCustomerIds() {
  return myPageList.value
    .filter(item => item.check)
    .map(item => String(item.customerId))
}

/**
 * 复制客户手机号到剪贴板
 * @param {string} tel 手机号
 */
function handleCopyTel(tel) {
  if (!tel) return
  uni.setClipboardData({
    data: String(tel),
    success: () => showFeedback('复制成功', 'success'),
  })
}

/**
 * 拨打客户联系电话
 * @param {string} tel 手机号
 */
function handlePhoneCall(tel) {
  if (!tel) {
    showFeedback('暂无联系电话')
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

/**
 * 打开修改线索阶段弹窗
 * @param {number} batch 1 单个修改，2 批量修改
 * @param {object} item 单条客户数据（批量模式可为空）
 */
function openStagePopup(batch, item = {}) {
  batchMode.value = batch
  activeCustomerId.value = item.customerId ? String(item.customerId) : ''
  activeStageStatus.value = item.leadStage || ''
  showUp.value = true
}

/** 关闭修改线索阶段弹窗 */
function closeStagePopup() {
  showUp.value = false
}

/**
 * 选择目标线索阶段并提交单个或批量更新
 * @param {string} code 阶段编码
 */
async function handleSelectStage(code) {
  showUp.value = false
  try {
    if (batchMode.value === 1) {
      await updateLeadStage({
        customerId: activeCustomerId.value,
        stageStatus: code,
      })
    } else {
      const customerIds = getSelectedCustomerIds()
      if (customerIds.length === 0) {
        showFeedback('请选择需要修改阶段的数据')
        return
      }
      await batchUpdateLeadStage({ customerIds, stageStatus: code })
      compileShow.value = false
    }
    showFeedback('更改阶段成功', 'success')
    await loadLeads(true)
    await loadStats()
  } catch (error) {
    showFeedback(error?.message || '更改阶段失败')
  }
}

/**
 * 跳转打标签页面（支持单个或批量）
 * @param {number} tagBatch 1 单个，2 批量
 * @param {string|number} customerId 单个客户 ID
 */
function handleOpenTag(tagBatch, customerId = '') {
  if (tagBatch === 1) {
    uni.navigateTo({
      url: `/pages/tailAfter/tag/tag?customerId=${String(customerId)}&tagBatch=1`,
    })
    return
  }
  const customerIds = getSelectedCustomerIds()
  if (customerIds.length === 0) {
    showFeedback('请选择需要修改标签的数据')
    return
  }
  compileShow.value = false
  uni.navigateTo({
    url: `/pages/tailAfter/tag/tag?customerIds=${encodeURIComponent(JSON.stringify(customerIds))}&tagBatch=2`,
  })
}

/**
 * 跳转分配线索页面（支持单个或批量）
 * @param {number} tagbatch 1 单个，2 批量
 * @param {string|number} customerId 单个客户 ID
 */
function handleOpenAllocation(tagbatch, customerId = '') {
  if (tagbatch === 1) {
    uni.navigateTo({
      url: `/pages/tailAfter/allocation/allocation?customerId=${String(customerId)}&tagbatch=1`,
    })
    return
  }
  const customerIds = getSelectedCustomerIds()
  if (customerIds.length === 0) {
    showFeedback('请选择需要分配线索的数据')
    return
  }
  compileShow.value = false
  uni.navigateTo({
    url: `/pages/tailAfter/allocation/allocation?customerIds=${encodeURIComponent(JSON.stringify(customerIds))}&tagbatch=2`,
  })
}

/**
 * 跳转创建提醒事项页面
 * @param {string|number} customerId 客户 ID
 */
function handleOpenRemind(customerId) {
  uni.navigateTo({
    url: `/pages/tailAfter/remind/remind?customerId=${String(customerId)}`,
  })
}

/**
 * 跳转写跟进页面
 * @param {string|number} customerId 客户 ID
 */
function handleOpenFollowUp(customerId) {
  uni.navigateTo({
    url: `/pages/tailAfter/followUp/followUp?customerId=${String(customerId)}`,
  })
}

/**
 * 跳转查看客户操作日志页面
 * @param {string|number} customerId 客户 ID
 */
function handleOpenLog(customerId) {
  uni.navigateTo({
    url: `/pages/tailAfter/operationLog/operationLog?customerId=${String(customerId)}`,
  })
}

onLoad((options = {}) => {
  differentiate.value = String(options.differentiate || '2')
})

onShow(() => {
  loadLeads(true)
  loadStats()
})

onReachBottom(() => {
  if (hasMore.value) {
    pageNum.value += 1
    loadLeads(false)
  }
})
</script>

<template>
  <page-meta :page-style="showUp ? 'overflow: hidden;' : ''" />
  <view class="main">
    <scroll-view scroll-x class="tab-h">
      <view
        v-for="(item, index) in activeTabs"
        :key="item.name"
        :class="tabIndex === index ? 'active' : 'tab-list'"
        @tap="handleTabChange(index, item.status)"
      >
        {{ item.name }}({{ item.num }})
      </view>
    </scroll-view>

    <view v-for="(item, index) in myPageList" :key="item.customerId || index" class="list">
      <view v-if="compileShow" class="round" @tap="toggleItemCheck(index)">
        <view :class="item.check ? 'rounds' : 'activerounds'" />
      </view>

      <view :class="compileShow ? 'thread-lists' : 'thread-list-comp'">
        <view class="thread-list" @tap="handleOpenLog(item.customerId)">
          <view class="thread-list1">
            <view class="thread-list1-left">
              <view class="customer-name">{{ item.name || '--' }}</view>
              <view v-if="item.age" class="customer-age">{{ item.age }}岁</view>
            </view>
            <view v-if="differentiate === '2'" class="status-text">
              {{ item.leadStatus === 'FOLLOWED_UP' ? '已跟进' : item.leadStatus === 'NOT_FOLLOWED_UP' ? '待跟进' : '' }}
            </view>
            <view v-if="differentiate === '1'" class="status-text">
              {{ item.assignmentStatus === 'ALLOCATED' ? '已分配' : item.assignmentStatus === 'NOT_ALLOCATED' ? '未分配' : '' }}
            </view>
          </view>

          <view class="thread-list2">
            <view>{{ item.tel || '--' }}</view>
            <view v-if="item.address" class="meta-gap">{{ item.address }}</view>
            <view v-if="item.tel" class="copy-btn" @tap.stop="handleCopyTel(item.tel)">复制</view>
          </view>

          <view class="thread-list3">
            <view>{{ item.assignmentDate || '--' }}</view>
            <view v-if="item.source" class="meta-gap">{{ item.source }}</view>
          </view>

          <view class="thread-list4">
            <view class="stage-line">线索阶段：{{ formatLeadStage(item.leadStage) || '--' }}</view>
            <view class="tag-line">
              <view class="field-label">线索标签：</view>
              <view v-if="item.tags" class="tag-chip">{{ item.tags }}</view>
            </view>
            <view
              v-for="(logItem, logIndex) in differentiate === '2' ? (item.followUpLogs || []) : []"
              :key="logIndex"
              class="log-line"
            >
              <view class="field-label">{{ logIndex === 0 ? '跟进记录：' : '' }}</view>
              <view class="log-detail">
                <view>{{ logItem.followUpDate }}</view>
                <view>{{ logItem.notes }}</view>
              </view>
            </view>
          </view>

          <view class="thread-list-footer">
            <view>预产期：{{ item.dueDate || '--' }}</view>
            <view>负责人：{{ item.followerName || '--' }}</view>
            <view
              v-if="differentiate === '2'"
              class="follow-up-btn"
              @tap.stop="handleOpenFollowUp(item.customerId)"
            >
              写跟进
            </view>
          </view>
        </view>

        <view v-if="!compileShow" class="fgx" />

        <view v-if="!compileShow && differentiate === '1'" class="action-bar">
          <view class="action-btn" @tap="handleOpenAllocation(1, item.customerId)">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/25/1fb9ea1212f843bd92b67d8d5fd6dd9d.png"
              class="action-icon"
            />
            <view class="action-text">{{ item.assignmentStatus === 'ALLOCATED' ? '转线索' : '待分配' }}</view>
          </view>
          <view class="action-btn" @tap="handlePhoneCall(item.tel)">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/18/da17a511019844d29cf774f6ee3f7ae8.png"
              class="action-icon"
            />
            <view class="action-text">打电话</view>
          </view>
        </view>

        <view v-if="!compileShow && differentiate === '2'" class="action-bar">
          <view class="action-btn" @tap="handlePhoneCall(item.tel)">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/18/da17a511019844d29cf774f6ee3f7ae8.png"
              class="action-icon"
            />
            <view class="action-text">打电话</view>
          </view>
          <view class="action-btn" @tap="openStagePopup(1, item)">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/18/378f3982239440659f849b95531d656e.png"
              class="action-icon"
            />
            <view class="action-text">改阶段</view>
          </view>
          <view class="action-btn" @tap="handleOpenTag(1, item.customerId)">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/18/8551ea8a274a45f3884d56f7facf559f.png"
              class="action-icon"
            />
            <view class="action-text">打标签</view>
          </view>
          <view class="action-btn" @tap="handleOpenRemind(item.customerId)">
            <image
              src="http://cdn.xiaodingdang1.com/2024/07/18/759d6fc6840046338c2edb077b5082e2.png"
              class="action-icon"
            />
            <view class="action-text">提醒我</view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="myPageList.length === 0" class="empty-tip">暂无线索客户数据</view>
    <view class="blank" />
  </view>

  <!-- 批量操作底部栏（个人） -->
  <view v-if="compileShow && differentiate === '2'" class="bottom-batch">
    <view class="batch-item" @tap="openStagePopup(2)">
      <image
        src="http://cdn.xiaodingdang1.com/2024/07/18/378f3982239440659f849b95531d656e.png"
        class="bottom-icon"
      />
      <view class="batch-label">改阶段</view>
    </view>
    <view class="batch-item" @tap="handleOpenTag(2)">
      <image
        src="http://cdn.xiaodingdang1.com/2024/07/18/8551ea8a274a45f3884d56f7facf559f.png"
        class="bottom-icon"
      />
      <view class="batch-label">打标签</view>
    </view>
    <view class="batch-item" @tap="toggleCompileMode">
      <view class="cancel-edit">取消编辑</view>
    </view>
  </view>

  <!-- 批量操作底部栏（团队） -->
  <view v-if="compileShow && differentiate === '1'" class="bottom-batch">
    <view class="batch-item" @tap="handleOpenAllocation(2)">
      <image
        src="http://cdn.xiaodingdang1.com/2024/07/25/1fb9ea1212f843bd92b67d8d5fd6dd9d.png"
        class="bottom-icon"
      />
      <view class="batch-label">分配线索</view>
    </view>
    <view class="batch-item" @tap="handleOpenTag(2)">
      <image
        src="http://cdn.xiaodingdang1.com/2024/07/18/8551ea8a274a45f3884d56f7facf559f.png"
        class="bottom-icon"
      />
      <view class="batch-label">打标签</view>
    </view>
    <view class="batch-item" @tap="toggleCompileMode">
      <view class="cancel-edit">取消编辑</view>
    </view>
  </view>

  <!-- 常规底部栏 -->
  <view v-if="!compileShow" class="bottom-bar">
    <view class="bottom-btn" @tap="handleAddThread">
      <image
        src="http://cdn.xiaodingdang1.com/2024/07/18/01f673d1a4094aeeab2ae91d1ca18f0e.png"
        class="bottom-icon"
      />
      <view class="bottom-label">新建线索</view>
    </view>
    <view class="bottom-btn" @tap="toggleCompileMode">
      <image
        src="http://cdn.xiaodingdang1.com/2024/07/18/b50733a81c854885bf008c4c6bfb4d0b.png"
        class="bottom-icon"
      />
      <view class="bottom-label">批量编辑</view>
    </view>
  </view>

  <!-- 修改线索阶段底部弹窗 -->
  <view v-if="showUp" class="pop-up" @tap="closeStagePopup">
    <view class="pop-up-content" @tap.stop>
      <view class="pop-title">修改线索阶段</view>
      <view
        v-for="stage in stageStatusList"
        :key="stage.code"
        @tap="handleSelectStage(stage.code)"
      >
        <view class="fgx" />
        <view :class="activeStageStatus === stage.code ? 'active-pop' : 'pop-item'">
          {{ stage.name }}
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #eceeee;
  padding: 20rpx 24rpx;
  box-sizing: border-box;
}

.tab-h {
  width: 100%;
  box-sizing: border-box;
  white-space: nowrap;
}

.tab-list,
.active {
  display: inline-block;
  padding: 14rpx 22rpx;
  border-radius: 10rpx;
  margin-right: 20rpx;
  font-size: 28rpx;
}

.tab-list {
  background: #ffffff;
  color: #777777;
}

.active {
  background: #3f6fff;
  color: #ffffff;
}

.list {
  display: flex;
  align-items: center;
}

.round {
  width: 56rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}

.rounds {
  background: #3f6fff;
  width: 28rpx;
  height: 28rpx;
  border-radius: 50%;
}

.activerounds {
  background: #ebebeb;
  width: 28rpx;
  height: 28rpx;
  border: 2rpx solid #aaaaaa;
  border-radius: 50%;
}

.thread-lists {
  border-radius: 14rpx;
  background: #ffffff;
  margin-top: 20rpx;
  flex: 1;
  min-width: 0;
}

.thread-list-comp {
  border-radius: 14rpx;
  background: #ffffff;
  margin-top: 20rpx;
  width: 100%;
}

.thread-list {
  padding: 20rpx;
}

.thread-list1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.thread-list1-left {
  display: flex;
  align-items: center;
}

.customer-name {
  color: #333333;
  font-size: 34rpx;
  font-weight: 600;
}

.customer-age {
  color: #777777;
  font-size: 24rpx;
  margin-left: 12rpx;
}

.status-text {
  font-size: 28rpx;
  color: #f84343;
}

.thread-list2,
.thread-list3 {
  display: flex;
  align-items: center;
  font-size: 24rpx;
  color: #475569;
  margin-top: 14rpx;
}

.meta-gap {
  margin-left: 14rpx;
}

.copy-btn {
  margin-left: 14rpx;
  color: #3f6fff;
}

.thread-list4 {
  background: #f8f9fa;
  border-radius: 16rpx;
  padding: 20rpx;
  margin: 20rpx 0;
}

.stage-line {
  color: #777777;
  font-size: 24rpx;
}

.tag-line {
  display: flex;
  align-items: center;
  margin-top: 16rpx;
}

.field-label {
  color: #777777;
  font-size: 24rpx;
  width: 130rpx;
  flex-shrink: 0;
}

.tag-chip {
  border: 1rpx solid #3f6fff;
  font-size: 20rpx;
  color: #3f6fff;
  padding: 4rpx 10rpx;
  border-radius: 6rpx;
}

.log-line {
  display: flex;
  margin-top: 16rpx;
}

.log-detail {
  flex: 1;
  color: #777777;
  font-size: 24rpx;
}

.thread-list-footer {
  font-size: 24rpx;
  color: #333333;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.follow-up-btn {
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  color: #ffffff;
  background: #3f6fff;
  font-size: 26rpx;
}

.fgx {
  width: 100%;
  height: 2rpx;
  background: #ebebeb;
}

.action-bar {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 20rpx 0 26rpx;
}

.action-btn {
  display: flex;
  align-items: center;
  font-size: 26rpx;
}

.action-icon {
  width: 24rpx;
  height: 24rpx;
}

.action-text {
  color: #777777;
  margin-left: 8rpx;
}

.bottom-bar,
.bottom-batch {
  display: flex;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background: #ffffff;
  padding: 16rpx 0 48rpx;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.06);
  z-index: 99;
}

.bottom-btn,
.batch-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.bottom-icon {
  width: 48rpx;
  height: 48rpx;
}

.bottom-label,
.batch-label {
  font-size: 24rpx;
  color: #555555;
  margin-top: 6rpx;
}

.cancel-edit {
  font-size: 28rpx;
  color: #333333;
  padding: 12rpx 24rpx;
}

.blank {
  height: 180rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}

.pop-up {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.35);
  z-index: 999;
}

.pop-up-content {
  background: #ffffff;
  padding: 24rpx 24rpx 48rpx;
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  max-height: 60vh;
  overflow-y: auto;
  box-sizing: border-box;
  z-index: 1000;
}

.pop-title {
  font-size: 26rpx;
  color: #94a3b8;
  text-align: center;
  margin-bottom: 20rpx;
}

.pop-item {
  color: #333333;
  font-size: 28rpx;
  padding: 28rpx 20rpx;
}

.active-pop {
  color: #3f6fff;
  font-weight: 600;
  font-size: 28rpx;
  padding: 28rpx 20rpx;
}
</style>
