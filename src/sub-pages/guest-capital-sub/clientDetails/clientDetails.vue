<template>
  <view class="main">
    <view class="info-card">
      <view class="list">
        <view class="list1">姓名</view>
        <view class="list2">{{ customerDetail.name || '--' }}</view>
      </view>
      <view class="fgx"></view>

      <view class="list">
        <view class="list1">联系方式</view>
        <view class="list2" :class="{ 'is-callable': Boolean(customerDetail.tel) }" @tap="makePhoneCall">
          {{ customerDetail.tel || '--' }}
        </view>
      </view>

      <template v-if="customerDetail.wechat">
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">微信号</view>
          <view class="list2">{{ customerDetail.wechat || '--' }}</view>
        </view>
      </template>

      <view class="fgx"></view>
      <view class="list">
        <view class="list1 highlight-text">线索来源</view>
        <view class="list2 highlight-text">{{ customerDetail.source || '--' }}</view>
      </view>
      <view class="fgx"></view>

      <view class="list">
        <view class="list1">预产期</view>
        <view class="list2">{{ customerDetail.dueDate || '--' }}</view>
      </view>
      <view class="fgx"></view>

      <view class="list">
        <view class="list1 highlight-text">是否为有效客户</view>
        <view class="list2 highlight-text">{{ validLabel }}</view>
      </view>
      <view class="fgx"></view>

      <view class="list">
        <view class="list1">到店情况</view>
        <view class="list2">{{ customerDetail.isToStore ? '是' : '否' }}</view>
      </view>

      <template v-if="customerDetail.isToStore">
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">到店次数</view>
          <view class="list2">{{ customerDetail.arrivedAtStoreNumber || '--' }}</view>
        </view>
      </template>

      <view class="fgx"></view>
      <view class="list">
        <view class="list1">年龄</view>
        <view class="list2">{{ customerDetail.age || '--' }}</view>
      </view>
      <view class="fgx"></view>

      <view class="list">
        <view class="list1">宝妈身份证</view>
        <view class="list2">{{ customerDetail.idCard || '--' }}</view>
      </view>
      <view class="fgx"></view>

      <view class="list">
        <view class="list1">宝妈生日</view>
        <view class="list2">{{ customerDetail.birthday || '--' }}</view>
      </view>
      <view class="fgx"></view>

      <view class="list">
        <view class="list1">地址</view>
        <view class="list2">{{ customerDetail.address || '--' }}</view>
      </view>
      <view class="fgx"></view>

      <view class="list">
        <view class="list1">创建时间</view>
        <view class="list2">{{ customerDetail.createTime || '--' }}</view>
      </view>

      <template v-if="customerDetail.notes">
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">备注</view>
          <view class="list2">{{ customerDetail.notes }}</view>
        </view>
      </template>
    </view>

    <view class="log-card">
      <view class="list log-title-row">
        <view class="list1">跟进记录</view>
      </view>
      <view class="timeline">
        <view v-for="(item, index) in followList" :key="index" class="step">
          <view class="item_left">
            <view class="iconbox">
              <view class="circle"></view>
            </view>
            <view v-if="index !== followList.length - 1" class="line"></view>
          </view>
          <view class="item_right">
            <view class="item_title">
              <text>{{ item.followUpDate }}</text>
              <view v-if="item.customerTagName" class="record-tag">{{ item.customerTagName }}</view>
            </view>
            <view class="item_content">
              <view v-if="item.notes" class="cntext">{{ item.notes }}</view>
              <view class="record-issue-summary">核心问题总结：{{ item.issueSummary || '未填写' }}</view>
              <view v-if="followUpAiEnabled && item.notes" class="record-ai-actions">
                <button class="record-ai" @tap.stop="handleRecordAdvice(item)">AI 分析</button>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="black"></view>

    <view v-if="Number(justsee) === 0" class="btn btn-three">
      <view class="btn1" @tap="confirmDelete">删除</view>
      <view class="btn3" @tap="handleJumpSign">签约</view>
      <view class="btn2" @tap="handleEdit">修改</view>
    </view>

    <AiAdvicePanel
      id="record-analysis"
      :show="followUpPanelVisible"
      :status="followUpReport.status"
      :follow-up-report="followUpReport"
      title="跟进 AI 分析"
      :refreshable="true"
      :immersive="false"
      :context="analysisContext"
      @retry="refreshFollowUpAnalysis"
      @refresh="refreshFollowUpAnalysis"
      @close="closeFollowUpPanel"
    />
    <page-container
      :show="followUpPanelVisible"
      :duration="100"
      :overlay="false"
      position="bottom"
      :close-on-slide-down="false"
      custom-style="height: 0; min-height: 0; overflow: hidden; background: transparent; pointer-events: none;"
      @beforeleave="onFollowUpBackClose"
      @afterleave="onFollowUpAfterLeave"
    />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import AiAdvicePanel from '../../../ui/AiAdvicePanel.vue'
import { useFollowUpAiAdvice } from '../../../composables/useFollowUpAiAdvice.js'
import { deleteCustomerTrack, fetchCustomerDetail } from '../api.js'

useShare()

const customerId = ref('')
const customerDetail = ref({})
const followList = ref([])
const justsee = ref(0)

const {
  followUpAiEnabled,
  followUpPanelVisible,
  followUpReport,
  analysisContext,
  updateFollowUpAiPermission,
  abortFollowUpAnalysis,
  openFollowUpAnalysis,
  generateFollowUpAnalysis,
  refreshFollowUpAnalysis,
  closeFollowUpPanel,
  onFollowUpBackClose,
  onFollowUpAfterLeave,
} = useFollowUpAiAdvice(() => customerId.value)

const validLabel = computed(() => {
  const val = customerDetail.value.isValid
  if (val) return '是'
  if (val === null || val === undefined) return '待定'
  return '否'
})

/**
 * 加载客户详情与完整跟进时间线。
 *
 * @param {string} id 客户 ID
 */
async function loadCustomerDetail(id) {
  if (!id) return
  try {
    const detail = await fetchCustomerDetail(id)
    customerDetail.value = detail
    followList.value = detail.followUpLogs || []
  } catch (error) {
    uni.showToast({ title: error?.message || '获取客户详情失败', icon: 'none' })
  }
}

/**
 * 触发单条跟进记录的 AI 专家分析弹窗。
 *
 * @param {Record<string, any>} record 跟进记录对象
 */
function handleRecordAdvice(record) {
  if (!record) return
  openFollowUpAnalysis({
    content: record.notes,
    issueSummary: record.issueSummary,
    context: record.followUpDate || '历史跟进记录',
  })
}

/**
 * 拨打客户联系电话。
 */
function makePhoneCall() {
  const tel = customerDetail.value.tel
  if (!tel) {
    uni.showToast({ title: '暂无联系方式', icon: 'none' })
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

/**
 * 跳转至编辑客户页面。
 */
function handleEdit() {
  const id = customerDetail.value.customerId || customerId.value
  if (!id) return
  uni.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/editCustom/index?id=${id}` })
}

/**
 * 跳转至签约订单录入页面。
 */
function handleJumpSign() {
  const id = customerDetail.value.customerId || customerId.value
  const tel = customerDetail.value.tel || ''
  if (!id) {
    uni.showToast({ title: '客户数据未加载', icon: 'none' })
    return
  }
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/singingInput/index?customerId=${id}&tel=${tel}`,
  })
}

/**
 * 弹出确认框并在确认后删除当前客户记录。
 */
function confirmDelete() {
  const id = customerDetail.value.customerId || customerId.value
  if (!id) return
  uni.showModal({
    title: '提示',
    content: '确定删除这个客户吗？',
    async success(res) {
      if (!res.confirm) return
      try {
        await deleteCustomerTrack(id)
        uni.showToast({ title: '删除成功', icon: 'none' })
        uni.navigateBack({ delta: 1 })
      } catch (error) {
        uni.showToast({ title: error?.message || '删除失败', icon: 'none' })
      }
    },
  })
}

onLoad(options => {
  updateFollowUpAiPermission()
  const id = options?.customerId || options?.id || ''
  customerId.value = id
  if (options?.justsee !== undefined) {
    justsee.value = Number(options.justsee) || 0
  }
  if (id) loadCustomerDetail(id)
})

onShow(() => {
  updateFollowUpAiPermission()
})

onUnload(() => {
  abortFollowUpAnalysis()
})
</script>

<style scoped>
.main {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24rpx 32rpx 200rpx;
  background: linear-gradient(180deg, #edf4fc 0%, #f6faff 100%);
}

.info-card,
.log-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 8rpx 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 24rpx rgba(0, 88, 188, 0.06);
}

.list {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 26rpx 0;
}

.log-title-row {
  padding-bottom: 8rpx;
}

.list1 {
  color: #414755;
  font-size: 28rpx;
  flex-shrink: 0;
}

.list2 {
  color: #151c22;
  font-size: 28rpx;
  text-align: right;
  flex: 1;
  margin-left: 24rpx;
  word-break: break-all;
}

.list2.is-callable {
  color: #2563eb;
  font-weight: 500;
}

.highlight-text {
  color: #0058bc;
  font-weight: 500;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: linear-gradient(90deg, transparent 0%, #c1c6d7 50%, transparent 100%);
  opacity: 0.4;
}

.timeline {
  padding-top: 8rpx;
}

.step {
  display: flex;
  flex-direction: row;
}

.item_left {
  width: 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.iconbox {
  width: 100%;
  display: flex;
  justify-content: center;
  padding-top: 6rpx;
}

.circle {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f7cff, #22d3ee);
  flex-shrink: 0;
  box-shadow: 0 0 0 6rpx rgba(79, 124, 255, 0.12), 0 0 18rpx rgba(79, 124, 255, 0.45);
}

.line {
  width: 2rpx;
  flex: 1;
  min-height: 40rpx;
  margin-top: 8rpx;
  background: linear-gradient(180deg, rgba(99, 102, 241, 0.35) 0%, rgba(99, 102, 241, 0.06) 100%);
}

.item_right {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 16rpx;
  padding-bottom: 40rpx;
  min-width: 0;
}

.item_title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #101a3a;
  margin-bottom: 12rpx;
}

.record-tag {
  padding: 4rpx 16rpx;
  border-radius: 100rpx;
  background: #d8e2ff;
  color: #0058bc;
  font-size: 22rpx;
  font-weight: 500;
}

.item_content {
  width: 100%;
  min-width: 0;
}

.cntext {
  font-size: 26rpx;
  color: #55617f;
  line-height: 1.6;
  background: linear-gradient(180deg, #f8f9fe 0%, #f2f5fc 100%);
  border: 1rpx solid rgba(99, 102, 241, 0.08);
  border-radius: 18rpx;
  padding: 20rpx 24rpx;
  word-break: break-all;
}

.record-issue-summary {
  margin-top: 10rpx;
  padding: 12rpx 16rpx;
  border: 1rpx solid #d5dfef;
  border-radius: 12rpx;
  background: #f5f8ff;
  color: #52617b;
  font-size: 24rpx;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.record-ai-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 12rpx;
}

.record-ai {
  display: inline-flex;
  align-items: center;
  margin: 0;
  padding: 10rpx 26rpx;
  border-radius: 100rpx;
  background: linear-gradient(135deg, #4f7cff 0%, #7c5cff 60%, #22d3ee 145%);
  color: #ffffff;
  font-size: 25rpx;
  font-weight: 700;
  line-height: 1.5;
  box-shadow: 0 8rpx 22rpx -8rpx rgba(99, 102, 241, 0.9);
}

.record-ai::after {
  border: 0;
}

.black {
  height: 20rpx;
}

.btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  background: rgba(246, 250, 255, 0.92);
  box-shadow: 0 -4rpx 24rpx rgba(0, 88, 188, 0.06);
}

.btn-three .btn1,
.btn-three .btn2,
.btn-three .btn3 {
  width: 30%;
  height: 84rpx;
  border-radius: 100rpx;
  font-size: 28rpx;
  font-weight: 500;
  text-align: center;
  line-height: 84rpx;
}

.btn1 {
  background: #d8e4f2;
  color: #111d26;
}

.btn2 {
  background: linear-gradient(135deg, #0058bc, #0070eb);
  box-shadow: 0 8rpx 20rpx rgba(0, 88, 188, 0.25);
  color: #ffffff;
}

.btn3 {
  background: linear-gradient(135deg, #006e28, #34c759);
  box-shadow: 0 8rpx 20rpx rgba(0, 110, 40, 0.25);
  color: #ffffff;
}
</style>
