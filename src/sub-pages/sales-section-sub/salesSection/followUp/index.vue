<template>
  <page-meta :page-style="followUpPanelVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="page-container">
    <PageNavigation background="#ffffff" color="#1e293b" title="跟进记录" :back="true" />

    <view class="main-content" :class="{ 'history-only': readOnly }">
      <!-- 写跟进 -->
      <view v-if="!readOnly" class="card">
        <view class="card-header">
          <view class="card-title">写跟进</view>
        </view>
        <textarea
          class="follow-textarea"
          maxlength="1000"
          :value="followContent"
          :disabled="savingFollowUp"
          placeholder="请填写本次跟进原文（必填）"
          placeholder-class="textarea-placeholder"
          @input="handleFollowInput"
          @focus="cancelQueuedFollowUpAnalysis"
          @blur="analyzeCompletedDraft"
        />
        <FollowUpSummary
          id="follow-up-summary-editor"
          :content="followContent"
          :value="issueSummary"
          :context-key="customerId"
          :ai-enabled="followUpAiEnabled"
          :disabled="savingFollowUp"
          :required="true"
          @change="handleFollowSummaryInput"
          @complete="analyzeCompletedDraft"
          @editing="cancelQueuedFollowUpAnalysis"
        />
        <view v-if="followUpAiEnabled" class="record-ai-actions">
          <button class="record-ai" :disabled="savingFollowUp" @tap="handleAnalyzeDraft">
            AI 分析本次跟进
          </button>
        </view>
      </view>

      <!-- 跟进历史 -->
      <view class="card">
        <view class="card-header">
          <view class="card-title">跟进历史</view>
        </view>
        <view v-if="!stepList.length" class="history-status">
          {{ historyLoading ? '加载中…' : historyError || '暂无跟进记录' }}
        </view>
        <view v-else class="timeline">
          <view v-for="(item, index) in stepList" :key="index" class="step">
            <view class="item_left">
              <view class="iconbox"><view class="circle"></view></view>
              <view v-show="index !== stepList.length - 1" class="line"></view>
            </view>
            <view class="item_right">
              <view class="item_title">{{ item.displayDate || item.followUpDate }} {{ item.author || '' }}</view>
              <view class="item_content">
                <view class="cntext">{{ (item.displayNotes ?? item.notes) || '未填写跟进内容' }}</view>
                <view class="record-issue-summary">
                  核心问题总结：{{ item.issueSummary || '未填写' }}
                </view>
                <view v-if="followUpAiEnabled && item.notes" class="record-ai-actions">
                  <button class="record-ai" @tap.stop="runRecordAdvice(item)">AI 分析</button>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="!readOnly" class="submit-bar">
      <button class="btn_class" :disabled="savingFollowUp" @tap="handleSubmit">
        {{ savingFollowUp ? '保存中…' : '保存' }}
      </button>
    </view>

    <!-- 沉浸式单条跟进 AI 分析面板 -->
    <AiAdvicePanel
      id="record-analysis"
      :show="followUpPanelVisible"
      :status="followUpReport.status"
      :follow-up-report="followUpReport"
      title="跟进 AI 分析"
      :refreshable="true"
      :immersive="true"
      :floating-exit="true"
      :context="analysisContext"
      @retry="refreshFollowUpAnalysis"
      @refresh="refreshFollowUpAnalysis"
      @close="closeFollowUpPanel"
    />

    <!-- 常驻 page-container 拦截返回手势关闭 AI 面板 -->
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
import { computed, ref, getCurrentInstance } from 'vue'
import { onLoad, onHide, onUnload, onReachBottom } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import AiAdvicePanel from '../../../../ui/AiAdvicePanel.vue'
import FollowUpSummary from '../../../../ui/FollowUpSummary.vue'
import {
  useFollowUpAiAdvice,
  followUpSaveFields,
} from '../../../../composables/useFollowUpAiAdvice.js'
import { getSessionStore } from '../../../../stores/session.js'
import { internalApi, fetchInternalFollowUps } from '../../../../api/internal.js'
import { fetchFollowedLogs, submitCustomerOperate } from '../../api.js'

const instance = getCurrentInstance()
const session = getSessionStore()
const readOnly = computed(() =>
  session.followUpHistoryOnly || (session.internal ? session.isInternalAdmin : session.isSalesAdmin),
)
const customerId = ref('')
const followContent = ref('')
const issueSummary = ref('')
const savingFollowUp = ref(false)

const stepList = ref([])
const historyTotal = ref(0)
const historyLoading = ref(false)
const historyError = ref('')
const pageNum = ref(0)
const pageSize = 10

let lastAnalyzedDraft = ''

const {
  followUpAiEnabled,
  followUpPanelVisible,
  followUpReport,
  analysisContext,
  updateFollowUpAiPermission,
  abortFollowUpAnalysis,
  openFollowUpAnalysis,
  refreshFollowUpAnalysis,
  closeFollowUpPanel,
  onFollowUpBackClose,
  onFollowUpAfterLeave,
  queueFollowUpAnalysis,
  cancelQueuedFollowUpAnalysis,
} = useFollowUpAiAdvice(() => customerId.value)

/**
 * 响应跟进原文输入并关闭正在展示的旧 AI 面板。
 *
 * @param {{ detail: { value: string } }} e 输入事件
 * @returns {void}
 */
function handleFollowInput(e) {
  cancelQueuedFollowUpAnalysis()
  if (followUpPanelVisible.value) closeFollowUpPanel()
  followContent.value = e.detail.value
}

/**
 * 响应核心问题总结输入。
 *
 * @param {{ detail: { value: string } }} e 自定义组件事件
 * @returns {void}
 */
function handleFollowSummaryInput(e) {
  cancelQueuedFollowUpAnalysis()
  if (followUpPanelVisible.value) closeFollowUpPanel()
  issueSummary.value = e?.detail?.value ?? ''
}

/**
 * 启动当前草稿的 AI 点评分析。
 *
 * @param {{ automatic?: boolean }} [options={}] 是否自动触发
 * @returns {void}
 */
function startDraftAnalysis({ automatic = false } = {}) {
  if (readOnly.value || followUpPanelVisible.value || savingFollowUp.value) return
  const checked = followUpSaveFields(followContent.value, issueSummary.value)
  if (!checked.ok) {
    if (!automatic) uni.showToast({ title: checked.message, icon: 'none' })
    return
  }
  const { followUpLog: content, issueSummary: summary } = checked.body
  const key = JSON.stringify([customerId.value, content, summary])
  if (automatic && lastAnalyzedDraft === key) return
  if (openFollowUpAnalysis({ content, issueSummary: summary })) {
    lastAnalyzedDraft = key
  }
}

/**
 * 草稿填写完成（失焦或总结完成）时排队触发自动 AI 点评。
 *
 * @returns {void}
 */
function analyzeCompletedDraft() {
  if (!followUpAiEnabled.value || followUpPanelVisible.value || savingFollowUp.value) return
  queueFollowUpAnalysis(() => startDraftAnalysis({ automatic: true }))
}

/**
 * 手动点击“AI 分析本次跟进”按钮。
 *
 * @returns {void}
 */
function handleAnalyzeDraft() {
  cancelQueuedFollowUpAnalysis()
  startDraftAnalysis({ automatic: false })
}

/**
 * 对单条历史跟进记录发起 AI 分析。
 *
 * @param {Record<string, any>} record 历史跟进记录
 * @returns {void}
 */
function runRecordAdvice(record) {
  cancelQueuedFollowUpAnalysis()
  if (!record?.notes) return
  openFollowUpAnalysis({
    content: record.notes,
    issueSummary: record.issueSummary,
    context: record.followUpDate || '历史跟进记录',
  })
}

/**
 * 分页加载历史跟进记录。
 *
 * @param {string} targetCustomerId 客户 ID
 * @param {number} targetPage 页码
 * @returns {Promise<void>}
 */
async function loadFollowedLogs(targetCustomerId, targetPage) {
  if (historyLoading.value || !targetCustomerId) return
  historyLoading.value = true
  historyError.value = ''
  try {
    const { rows, total } = session.internal
      ? await fetchInternalFollowUps(targetCustomerId, targetPage)
      : await fetchFollowedLogs({ customerId: targetCustomerId, pageNum: targetPage, pageSize })
    if (customerId.value !== targetCustomerId) return
    pageNum.value = targetPage
    stepList.value = targetPage === 1 ? rows : stepList.value.concat(rows)
    historyTotal.value = total
  } catch (err) {
    if (customerId.value === targetCustomerId) {
      historyError.value = err?.message || '跟进记录加载失败'
      if (stepList.value.length) uni.showToast({ title: historyError.value, icon: 'none' })
    }
  } finally {
    historyLoading.value = false
  }
}

/**
 * 校验并保存本次跟进记录，成功后触发上级列表刷新并返回。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  cancelQueuedFollowUpAnalysis()
  if (readOnly.value || savingFollowUp.value) return
  if (!customerId.value) {
    uni.showToast({ title: '缺少客资标识', icon: 'none' })
    return
  }
  const original = followContent.value
  const summary = issueSummary.value
  const checked = followUpSaveFields(original, summary)
  if (!checked.ok) {
    uni.showToast({ title: checked.message, icon: 'none' })
    return
  }

  const payload = {
    ...checked.body,
    customerId: customerId.value,
  }

  savingFollowUp.value = true
  try {
    const res = session.internal
      ? await internalApi('leads/' + customerId.value + '/follow', checked.body, 'POST')
      : await submitCustomerOperate(payload)
    if (res && res.data === false) {
      throw new Error(res.msg || '保存失败，请重试')
    }
    closeFollowUpPanel()
    pageNum.value = 0
    if (followContent.value === original && issueSummary.value === summary) {
      followContent.value = ''
      issueSummary.value = ''
    }
    const eventChannel = instance?.proxy?.getOpenerEventChannel?.()
    if (eventChannel && eventChannel.emit) {
      eventChannel.emit('refresh')
    }
    uni.showToast({ title: '保存成功', icon: 'success' })
    uni.navigateBack({
      delta: 1,
      fail: () => loadFollowedLogs(payload.customerId, 1),
    })
  } catch (err) {
    uni.showToast({ title: err?.message || '保存失败，请重试', icon: 'none' })
  } finally {
    savingFollowUp.value = false
  }
}

onLoad((options = {}) => {
  updateFollowUpAiPermission()
  customerId.value = options.customerId ? String(options.customerId) : ''
  if (!customerId.value) {
    historyError.value = '缺少客资标识'
    return
  }
  loadFollowedLogs(customerId.value, 1)
})

onHide(() => {
  cancelQueuedFollowUpAnalysis()
})

onUnload(() => {
  abortFollowUpAnalysis()
  cancelQueuedFollowUpAnalysis()
})

onReachBottom(() => {
  if (followUpPanelVisible.value || stepList.value.length >= historyTotal.value) return
  loadFollowedLogs(customerId.value, pageNum.value + 1)
})
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  box-sizing: border-box;
  background:
    radial-gradient(120% 60% at 0% 0%, rgba(99, 102, 241, 0.16) 0%, rgba(99, 102, 241, 0) 55%),
    radial-gradient(110% 55% at 100% 6%, rgba(34, 211, 238, 0.14) 0%, rgba(34, 211, 238, 0) 60%),
    linear-gradient(180deg, #f4f6ff 0%, #f7f8fc 45%, #f4f2ff 100%);
}

.main-content {
  padding: 24rpx 24rpx calc(200rpx + env(safe-area-inset-bottom));
}

.card {
  position: relative;
  background: rgba(255, 255, 255, 0.88);
  border: 1rpx solid rgba(99, 102, 241, 0.1);
  border-radius: 32rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 20rpx 48rpx -30rpx rgba(30, 41, 99, 0.45), 0 2rpx 8rpx rgba(15, 23, 42, 0.02);
  overflow: hidden;
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2rpx;
  background: linear-gradient(90deg, rgba(99, 102, 241, 0) 0%, rgba(99, 102, 241, 0.5) 28%, rgba(34, 211, 238, 0.45) 68%, rgba(99, 102, 241, 0) 100%);
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.card-title {
  position: relative;
  padding-left: 24rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: #101a3a;
  letter-spacing: 0.5rpx;
}

.card-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 8rpx;
  height: 28rpx;
  border-radius: 8rpx;
  background: linear-gradient(180deg, #6366f1 0%, #22d3ee 100%);
  box-shadow: 0 0 12rpx rgba(99, 102, 241, 0.5);
}

.main-content.history-only {
  padding-bottom: env(safe-area-inset-bottom);
}

.history-status {
  padding: 32rpx 0;
  text-align: center;
  color: #55617f;
  font-size: 26rpx;
}

.follow-textarea {
  width: 100%;
  box-sizing: border-box;
  height: 200rpx;
  background: linear-gradient(180deg, #f8faff 0%, #f3f5fd 100%);
  border-radius: 24rpx;
  border: 1rpx solid rgba(99, 102, 241, 0.14);
  padding: 24rpx;
  font-size: 28rpx;
  line-height: 1.6;
  color: #1f2937;
}

.textarea-placeholder {
  color: #9aa4bf;
}

/* 时间线与 AI 按钮 */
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
  min-width: 0;
  display: flex;
  flex-direction: column;
  margin-left: 16rpx;
  padding-bottom: 40rpx;
}

.item_title {
  font-size: 26rpx;
  font-weight: 600;
  color: #101a3a;
  margin-bottom: 12rpx;
}

.item_content {
  width: 100%;
  min-width: 0;
}

.cntext {
  font-size: 28rpx;
  color: #20344f;
  white-space: pre-wrap;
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
  gap: 8rpx;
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

.submit-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(16px);
  border-top: 1rpx solid rgba(99, 102, 241, 0.08);
  box-shadow: 0 -8rpx 30rpx rgba(30, 41, 99, 0.06);
}

.btn_class {
  background: linear-gradient(135deg, #4f7cff 0%, #7c5cff 55%, #22d3ee 140%);
  border-radius: 100rpx;
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 4rpx;
  color: #ffffff;
  padding: 22rpx 0;
  width: 100% !important;
  box-shadow: 0 12rpx 30rpx -10rpx rgba(99, 102, 241, 0.85);
}

.btn_class::after {
  display: none;
}
</style>
