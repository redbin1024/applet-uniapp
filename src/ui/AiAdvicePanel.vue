<template>
  <view v-if="show" class="aa-root">
    <view
      class="aa-panel"
      @touchmove.stop.prevent
      @touchstart.capture="onSwipeStart"
      @touchmove.capture="onSwipeMove"
      @touchend.capture="onSwipeEnd"
      @touchcancel.capture="resetSwipe"
    >
      <view v-if="status === 'streaming'" class="aa-panel-progress"></view>
      <view v-if="status === 'streaming'" class="aa-scan"></view>

      <!-- 头部 -->
      <view
        class="aa-panel-header"
        :style="
          immersive
            ? { paddingTop: headerTop + 'px', paddingRight: capsuleReserve + 'px' }
            : {}
        "
      >
        <view class="aa-panel-title-wrap">
          <view class="icon-svg icon-sparkles aa-panel-title-icon"></view>
          <text class="aa-panel-title">{{ title }}</text>
          <text v-if="name" class="aa-panel-name">{{ name }}</text>
        </view>
        <view
          v-if="status !== 'idle'"
          class="aa-panel-status"
          :class="{ 'is-live': status === 'streaming' }"
        >
          <view class="aa-status-dot"></view>
          <text>{{ statusLabel }}</text>
        </view>
        <button
          v-if="!floatingExit"
          class="aa-exit"
          hover-class="aa-exit-pressed"
          aria-label="退出分析"
          @tap.stop="onClose"
        >
          退出
        </button>
      </view>

      <view v-if="showGeneratedNotice" class="aa-generated-notice">
        <AiGeneratedLabel />
      </view>

      <view v-if="mode === 'followup' && (context || refreshable)" class="aa-panel-context">
        <view class="aa-panel-context-main">
          <view v-if="context" class="aa-panel-context-dot"></view>
          <text v-if="context">{{ context }}</text>
        </view>
        <view
          v-if="refreshable"
          class="ai-refresh"
          :class="{ 'btn-disabled': status === 'streaming' }"
          @tap.stop="onRefresh"
        >
          <view class="icon-svg icon-refresh"></view>
          <text>{{ status === 'streaming' ? statusLabel : '重新分析' }}</text>
        </view>
      </view>

      <view v-if="mode !== 'followup'" class="ai-toolbar">
        <text class="ai-meta">{{ meta }}</text>
        <view
          v-if="refreshable"
          class="ai-refresh"
          :class="{ 'btn-disabled': status === 'streaming' }"
          @tap.stop="onRefresh"
        >
          <view class="icon-svg icon-refresh"></view>
          <text>{{ status === 'streaming' ? statusLabel : '刷新分析' }}</text>
        </view>
      </view>

      <view v-if="thinking" class="aa-thinking">
        <view class="aa-thinking-head">
          <view class="aa-thinking-dot"></view>
          <text>AI 思考过程</text>
        </view>
        <text class="aa-thinking-text">{{ thinkingTrimmed ? '…' : '' }}{{ thinking }}</text>
      </view>

      <!-- 模式 1：跟进点评 -->
      <scroll-view v-if="mode === 'followup'" class="aa-followup-scroll" scroll-y>
        <view v-if="status !== 'idle' && followUpReport && followUpReport.status !== 'idle'" class="aa-panel-body">
          <view v-if="followUpReport.status === 'error'" class="aa-incomplete aa-record-incomplete">
            <text>{{ followUpReport.error || '分析未完成' }}</text>
            <button class="aa-retry-btn" @tap="onRetry">重试</button>
          </view>

          <template v-if="followUpCard">
            <view v-if="isCached && followUpReport.data?.advisedAt" class="aa-previous-label">
              生成于 {{ followUpReport.data.advisedAt }}
            </view>
            <view v-if="status === 'streaming'" class="aa-loading-stage aa-record-stage">
              <view v-if="!followUpReport.data?.hasContent" class="aa-record-source">
                <text class="ai-summary-label">{{ followUpCard.sourceLabel }}</text>
                <text class="ai-summary-text aa-record-excerpt">{{ followUpCard.source }}</text>
              </view>
              <view class="aa-stream-cursor">
                <view class="aa-stream-bar"></view>
                <text>{{ followUpCard.phaseText }}…</text>
              </view>
            </view>
            <view v-if="followUpCard.quickAdvice" class="ai-summary aa-record-advice">
              <view class="ai-summary-head">
                <text class="ai-summary-label">建议先这样做</text>
              </view>
              <text class="ai-summary-text" selectable>{{ followUpCard.quickAdvice }}</text>
            </view>
            <view v-if="followUpCard.previous" class="aa-previous-label">上次分析结果</view>
          </template>

          <view v-if="issueEntries.length" class="aa-issue-list">
            <IssuePlans
              v-for="entry in issueEntries"
              :key="entry.title"
              :plan="entry.plan"
              :missing-details="followUpReport.status === 'done' && !entry.hasDetails"
            />
          </view>
          <view v-else-if="followUpReport.data?.expertAnswer" class="ai-summary aa-record-advice">
            <text class="ai-summary-text" selectable>{{ followUpReport.data.expertAnswer }}</text>
          </view>
          <view v-else-if="followUpReport.status === 'done' && !(followUpCard && reportTalkTracks.length)" class="aa-no-issues">
            本次分析未返回问题方案
          </view>

          <view
            v-if="allowFeedback && followUpReport.status === 'done' && issueEntries.length > 1"
            class="aa-issue-selector"
          >
            <text class="aa-issue-selector-label">选择要补充训练的问题</text>
            <view class="aa-issue-selector-list">
              <view
                v-for="(entry, idx) in issueEntries"
                :key="entry.title"
                class="aa-issue-chip"
                :class="{ 'is-active': selectedIssueIndex === idx }"
                @tap="selectIssueIndex(idx)"
              >
                {{ entry.title }}
              </view>
            </view>
          </view>

          <IssuePlans
            v-if="allowFeedback && followUpReport.status === 'done' && selectedFollowUpFeedbackPlan"
            ref="followupFeedbackRef"
            :plan="selectedFollowUpFeedbackPlan"
            :issue-summary="effectiveIssueSummary"
            :expert="true"
            :feedback-only="true"
            :complete="true"
            :visible="show"
            @openfeedback="(e) => openFeedback('followup', e)"
          />

          <view v-if="isFollowUpInitialLoading && !isCached" class="aa-loading-stage">
            <view v-if="!followUpCard" class="aa-loading-head">
              <view class="aa-spinner aa-spinner-sm"></view>
              <view class="aa-loading-head-text">
                <text class="aa-loading-active">{{ currentLoadingStageText }}…</text>
                <text class="aa-loading-sub">AI 正在逐项深度拆解，结果将实时呈现</text>
              </view>
            </view>

            <view v-if="followUpReport.thinking" class="aa-loading-thinking">
              {{ followUpReport.thinking }}
            </view>

            <view v-if="!followUpCard" class="aa-stage-list">
              <view
                v-for="(label, idx) in AI_LOADING_STAGES"
                :key="label"
                class="aa-stage-item"
                :class="{
                  'is-active': idx === activeLoadingStageIndex,
                  'is-done': idx < loadingStageStep && idx !== activeLoadingStageIndex,
                }"
              >
                <view class="aa-stage-dot"></view>
                <text class="aa-stage-label">{{ label }}</text>
                <text v-if="idx === activeLoadingStageIndex" class="aa-stage-badge">进行中</text>
                <text v-else-if="idx < loadingStageStep" class="aa-stage-badge is-done">已构思</text>
              </view>
            </view>

            <view class="aa-loading-skeleton">
              <view class="aa-skel-line aa-skel-title"></view>
              <view class="aa-skel-line aa-skel-full"></view>
              <view class="aa-skel-line aa-skel-mid"></view>
            </view>
          </view>

          <view v-else-if="!followUpCard && followUpReport.status === 'streaming'" class="aa-stream-cursor">
            <view class="aa-stream-bar"></view>
            <text>{{ followUpReport.thinking || `${currentLoadingStageText}…` }}</text>
          </view>

          <text v-if="followUpReport.data?.basisStatement" class="aa-advice-basis">
            {{ followUpReport.data.basisStatement }}
          </text>

          <view v-if="reportTalkTracks.length" class="aa-advice-section aa-bottom-talk">
            <view class="aa-advice-section-title">推荐话术</view>
            <view v-for="(track, idx) in reportTalkTracks" :key="idx" class="ai-talk-item">
              <view class="ai-talk-head">
                <view class="ai-talk-head-left">
                  <text class="ai-talk-scenario">{{ track.scenario }}</text>
                  <text v-if="track.objective" class="ai-talk-objective">
                    目的：{{ track.objective }}
                  </text>
                </view>
                <view v-if="track.content" class="ai-talk-copy" @tap.stop="onCopy(track.content)">
                  复制
                </view>
              </view>
              <text v-if="track.content" class="ai-talk-content" selectable>{{ track.content }}</text>
            </view>
          </view>
        </view>
        <view v-if="floatingExit" class="aa-floating-exit-space"></view>
      </scroll-view>

      <!-- 模式 2：客资整体 AI 分析 -->
      <template v-else>
        <template v-if="hasAnalysisBody">
          <view v-if="status === 'error'" class="aa-incomplete">
            <text>{{ error || '分析中断，以下内容未完成' }}</text>
            <button class="aa-retry-btn" @tap="onRetry">重试</button>
          </view>

          <view
            v-if="analysis && (analysis.summary || analysis.intentLevel || analysis.salesStage)"
            class="ai-summary"
          >
            <view class="ai-summary-head">
              <text class="ai-summary-label">当前判断</text>
              <view v-if="analysis.intentLevel" class="ai-tag" :class="analysis.intentClass">
                {{ analysis.intentLevel }}
              </view>
              <view v-if="analysis.salesStage" class="ai-tag ai-stage-tag">
                {{ analysis.salesStage }}
              </view>
            </view>
            <text v-if="analysis.summary" class="ai-summary-text">{{ analysis.summary }}</text>
          </view>

          <view class="ai-tabs">
            <view
              class="ai-tab"
              :class="{ active: activeTab === 'advice' }"
              @tap="switchTab('advice')"
            >
              销售建议
            </view>
            <view
              class="ai-tab"
              :class="{ active: activeTab === 'profile' }"
              @tap="switchTab('profile')"
            >
              客户画像
            </view>
          </view>

          <scroll-view class="ai-body" scroll-y>
            <template v-if="activeTab === 'advice'">
              <view v-if="customerStatus === 'error'" class="aa-incomplete aa-record-incomplete">
                <text>{{ customerError || '部分分析未完成' }}</text>
                <button class="aa-retry-btn" @tap="onCustomerRetry">重试</button>
              </view>

              <view v-if="issueEntries.length" class="aa-issue-list">
                <IssuePlans
                  v-for="entry in issueEntries"
                  :key="entry.title"
                  :plan="entry.plan"
                  :missing-details="analysisSettled && !entry.hasDetails"
                />
              </view>
              <view v-else-if="analysisSettled" class="aa-no-issues">
                本次分析未返回问题方案
              </view>

              <view
                v-if="customerStatus === 'done' && customerSelectablePlans.length > 1"
                class="aa-issue-selector"
              >
                <text class="aa-issue-selector-label">选择要补充训练的问题</text>
                <view class="aa-issue-selector-list">
                  <view
                    v-for="(item, idx) in customerSelectablePlans"
                    :key="item.title || idx"
                    class="aa-issue-chip"
                    :class="{ 'is-active': selectedIssueIndex === idx }"
                    @tap="selectIssueIndex(idx)"
                  >
                    {{ item.title }}
                  </view>
                </view>
              </view>

              <IssuePlans
                v-if="customerFeedbackPlan"
                ref="customerFeedbackRef"
                :plan="customerFeedbackPlan"
                :issue-summary="effectiveIssueSummary"
                :expert="true"
                :feedback-only="true"
                :complete="true"
                :visible="show"
                @openfeedback="(e) => openFeedback('customer', e)"
              />

              <view v-if="analysis?.riskAlerts?.length" class="ai-section">
                <view class="ai-section-title">需要留意</view>
                <view v-for="(risk, idx) in analysis.riskAlerts" :key="idx" class="ai-risk-item">
                  {{ risk }}
                </view>
              </view>
            </template>

            <template v-else>
              <view class="ai-section">
                <view class="ai-section-title">画像标签</view>
                <view v-if="analysis?.tags?.length" class="ai-tag-wrap">
                  <view v-for="(tag, idx) in analysis.tags" :key="idx" class="ai-profile-tag">
                    {{ tag }}
                  </view>
                </view>
                <text v-else-if="status !== 'streaming'" class="ai-empty">暂无足够信息形成标签</text>
              </view>

              <view class="ai-section">
                <view class="ai-section-title">核心需求</view>
                <view v-for="(need, idx) in analysis?.keyNeeds || []" :key="idx" class="ai-bullet-item">
                  {{ need }}
                </view>
                <text v-if="status !== 'streaming' && !(analysis?.keyNeeds?.length)" class="ai-empty">
                  尚未识别
                </text>
              </view>

              <view class="ai-section">
                <view class="ai-section-title">顾虑与异议</view>
                <view v-for="(obj, idx) in analysis?.objections || []" :key="idx" class="ai-bullet-item">
                  {{ obj }}
                </view>
                <text v-if="status !== 'streaming' && !(analysis?.objections?.length)" class="ai-empty">
                  暂无明确记录
                </text>
              </view>
            </template>

            <view v-if="status === 'streaming' || customerStatus === 'streaming'" class="aa-stream-cursor">
              <view class="aa-stream-bar"></view>
              <text>{{ currentLoadingStageText }}…</text>
            </view>

            <view v-if="analysis?.basisStatement" class="ai-basis">
              AI 分析依据：{{ analysis.basisStatement }}
            </view>

            <view v-if="activeTab === 'advice' && reportTalkTracks.length" class="ai-section aa-bottom-talk">
              <view class="ai-section-title">推荐话术</view>
              <view v-for="(track, idx) in reportTalkTracks" :key="idx" class="ai-talk-item">
                <view class="ai-talk-head">
                  <view class="ai-talk-head-left">
                    <text class="ai-talk-scenario">{{ track.scenario }}</text>
                    <text v-if="track.objective" class="ai-talk-objective">
                      目的：{{ track.objective }}
                    </text>
                  </view>
                  <view v-if="track.content" class="ai-talk-copy" @tap.stop="onCopy(track.content)">
                    复制
                  </view>
                </view>
                <text v-if="track.content" class="ai-talk-content" selectable>{{ track.content }}</text>
              </view>
            </view>
          </scroll-view>
        </template>

        <view v-else class="aa-panel-state" :class="{ 'is-loading': status !== 'error' && status !== 'done' }">
          <template v-if="status === 'error'">
            <view class="aa-state-title">{{ errorTitle }}</view>
            <text class="aa-state-msg">{{ error }}</text>
            <view class="aa-state-btn" @tap="onRetry">{{ retryText }}</view>
          </template>
          <template v-else-if="status === 'done'">
            <view class="aa-state-title">{{ emptyTitle }}</view>
            <text class="aa-state-msg">{{ emptyText }}</text>
            <view class="aa-state-btn" @tap="onRetry">重新分析</view>
          </template>
          <text v-else-if="isCached" class="aa-state-title">正在回放缓存…</text>
          <template v-else>
            <view class="aa-loading-stage aa-loading-stage-fill">
              <view class="aa-loading-head">
                <view class="aa-spinner aa-spinner-sm"></view>
                <view class="aa-loading-head-text">
                  <text class="aa-loading-active">{{ currentLoadingStageText }}…</text>
                  <text class="aa-loading-sub">{{ loadingSub }}</text>
                </view>
              </view>
              <view class="aa-stage-list">
                <view
                  v-for="(label, idx) in AI_LOADING_STAGES"
                  :key="label"
                  class="aa-stage-item"
                  :class="{
                    'is-active': idx === activeLoadingStageIndex,
                    'is-done': idx < loadingStageStep && idx !== activeLoadingStageIndex,
                  }"
                >
                  <view class="aa-stage-dot"></view>
                  <text class="aa-stage-label">{{ label }}</text>
                  <text v-if="idx === activeLoadingStageIndex" class="aa-stage-badge">进行中</text>
                  <text v-else-if="idx < loadingStageStep" class="aa-stage-badge is-done">已构思</text>
                </view>
              </view>
              <view class="aa-loading-skeleton">
                <view class="aa-skel-line aa-skel-title"></view>
                <view class="aa-skel-line aa-skel-full"></view>
                <view class="aa-skel-line aa-skel-mid"></view>
              </view>
            </view>
          </template>
        </view>
      </template>

      <button
        v-if="floatingExit"
        class="aa-exit aa-floating-exit"
        hover-class="aa-floating-exit-pressed"
        aria-label="退出分析"
        @tap.stop="onClose"
      >
        退出
      </button>
    </view>
  </view>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AiGeneratedLabel from './AiGeneratedLabel.vue'
import IssuePlans from './IssuePlans.vue'
import { useAppFlowStore } from '../stores/app-flow.js'
import {
  AI_LOADING_STAGES,
  AI_LOADING_STAGE_INTERVAL_MS,
  getAiLoadingStage,
} from '../utils/aiLoadingStages.js'

const KNOWLEDGE_ADD_PATH = '/sub-pages/sales-section-sub/salesKnowledge/add/index'
const ISSUE_DETAIL_FIELDS = ['customerPsychology', 'responseLogic', 'taboos', 'solution']

const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, default: 'followup' },
  status: { type: String, default: 'idle' },
  fromCache: { type: Boolean, default: false },
  followUpReport: { type: Object, default: null },
  analysis: { type: Object, default: null },
  title: { type: String, default: '记录 AI 分析' },
  name: { type: String, default: '' },
  meta: { type: String, default: '' },
  refreshable: { type: Boolean, default: false },
  context: { type: String, default: '' },
  thinking: { type: String, default: '' },
  thinkingTrimmed: { type: Boolean, default: false },
  error: { type: String, default: '' },
  partial: { type: Boolean, default: false },
  customerAnalysis: { type: String, default: '' },
  expertAdvice: { type: String, default: '' },
  customerStatus: { type: String, default: 'idle' },
  customerError: { type: String, default: '' },
  expertPlans: { type: Array, default: () => [] },
  expertTalkTracks: { type: Array, default: () => [] },
  expertIssueSummary: { type: String, default: '' },
  immersive: { type: Boolean, default: false },
  floatingExit: { type: Boolean, default: false },
  allowFeedback: { type: Boolean, default: true },
  errorTitle: { type: String, default: '暂时无法生成分析' },
  emptyTitle: { type: String, default: '本次没有生成有效分析' },
  emptyText: { type: String, default: '可以重新分析这条记录' },
  loadingTitle: { type: String, default: '正在分析这段跟进' },
  loadingSub: { type: String, default: '结果会实时出现，请勿退出' },
  retryText: { type: String, default: '重试' },
})

const emit = defineEmits(['close', 'retry', 'refresh', 'customerretry'])

const appFlow = useAppFlowStore()

const followupFeedbackRef = ref(null)
const customerFeedbackRef = ref(null)

const headerTop = ref(44)
const capsuleReserve = ref(32)
const activeTab = ref('advice')
const selectedIssueIndex = ref(0)
const loadingStageStep = ref(0)

let swipeStart = null
let closing = false
let loadingStageTimer = null

/**
 * 判断方案详情字段是否包含有效内容。
 *
 * @param {string} field 字段名
 * @param {any} value 字段值
 * @returns {boolean} 是否非空
 */
function hasIssueDetail(field, value) {
  if (field === 'responseLogic') {
    return Array.isArray(value) && value.some((step) => typeof step === 'string' && step.trim())
  }
  return typeof value === 'string' && Boolean(value.trim())
}

const issueEntries = computed(() => {
  const issues = new Map()
  const append = (plans, expert) => {
    for (const plan of plans || []) {
      const title = typeof plan?.title === 'string' ? plan.title.trim() : ''
      if (!title) continue
      const existing = issues.get(title)
      if (!existing) {
        issues.set(title, { title, plan, expert })
      } else if (existing.expert && !expert) {
        const merged = { ...existing.plan }
        for (const field of ISSUE_DETAIL_FIELDS) {
          if (!hasIssueDetail(field, merged[field]) && hasIssueDetail(field, plan[field])) {
            merged[field] = plan[field]
          }
        }
        if (!hasIssueDetail('talkTrack', merged.talkTrack) && hasIssueDetail('talkTrack', plan.talkTrack)) {
          merged.talkTrack = plan.talkTrack
        }
        issues.set(title, { ...existing, plan: merged })
      }
    }
  }
  if (props.mode === 'followup') {
    append(props.followUpReport?.data?.issuePlans, true)
  } else {
    append(props.expertPlans, true)
    append(props.analysis?.issuePlans, false)
  }
  return [...issues.values()].map((entry) => ({
    ...entry,
    hasDetails: ISSUE_DETAIL_FIELDS.some((field) => hasIssueDetail(field, entry.plan[field])),
  }))
})

const reportTalkTracks = computed(() => {
  const tracks =
    props.mode === 'followup'
      ? props.followUpReport?.data?.talkTracks || []
      : [...(props.expertTalkTracks || []), ...(props.analysis?.talkTracks || [])]
  const seen = new Set()
  const uniqueTracks = (items) =>
    items.filter((track) => {
      const text = typeof track?.content === 'string' ? track.content.trim() : ''
      if (!text || seen.has(text)) return false
      seen.add(text)
      return true
    })
  const list = uniqueTracks(tracks)
  if (list.length) return list
  return uniqueTracks(
    issueEntries.value.map(({ title, plan }) => ({
      scenario: title,
      content: plan.talkTrack,
    })),
  )
})

const effectiveIssueSummary = computed(() => {
  if (props.mode === 'followup') {
    return String(props.followUpReport?.data?.issueSummary || '').trim()
  }
  return String(
    props.expertIssueSummary || props.analysis?.issueSummary || props.analysis?.summary || '',
  ).trim()
})

const selectedFollowUpFeedbackPlan = computed(() => {
  if (props.followUpReport?.status !== 'done') return null
  if (issueEntries.value.length) {
    const idx =
      selectedIssueIndex.value >= 0 && selectedIssueIndex.value < issueEntries.value.length
        ? selectedIssueIndex.value
        : 0
    return issueEntries.value[idx]?.plan || issueEntries.value[0]?.plan || null
  }
  return props.followUpReport?.feedbackPlan || null
})

const customerSelectablePlans = computed(() => {
  const expertList = (props.expertPlans || []).filter(
    (plan) => typeof plan?.title === 'string' && plan.title.trim(),
  )
  if (expertList.length) return expertList
  return issueEntries.value.map((entry) => entry.plan)
})

const customerFeedbackPlan = computed(() => {
  if (props.customerStatus !== 'done') return null
  if (customerSelectablePlans.value.length) {
    const idx =
      selectedIssueIndex.value >= 0 &&
      selectedIssueIndex.value < customerSelectablePlans.value.length
        ? selectedIssueIndex.value
        : 0
    return customerSelectablePlans.value[idx] || customerSelectablePlans.value[0]
  }
  const advice =
    props.expertAdvice ||
    props.customerAnalysis ||
    (props.expertTalkTracks || []).find((track) => track?.content)?.content
  if (typeof advice === 'string' && advice.trim()) {
    return {
      title: '客资专家建议',
      summary: effectiveIssueSummary.value,
      solution: advice.trim().slice(0, 2000),
    }
  }
  return null
})

const isCached = computed(() =>
  props.mode === 'followup' ? Boolean(props.followUpReport?.fromCache) : props.fromCache,
)

const followUpCard = computed(() => props.mode === 'followup' ? props.followUpReport?.card : null)

const statusLabel = computed(() => {
  if (isCached.value) return isStreaming.value ? '缓存回放' : '来自缓存'
  if (props.status === 'streaming') return '分析中'
  if (props.status === 'error') return '分析未完成'
  return '已完成'
})

const showGeneratedNotice = computed(() =>
  Boolean(
    props.thinking ||
      followUpCard.value?.quickAdvice ||
      props.followUpReport?.data?.expertAnswer ||
      issueEntries.value.length ||
      reportTalkTracks.value.length ||
      (props.mode === 'followup'
        ? props.followUpReport?.data?.basisStatement || props.followUpReport?.thinking
        : props.analysis?.hasContent),
  ),
)

const hasAnalysisBody = computed(() =>
  Boolean(
    props.analysis?.hasContent ||
      issueEntries.value.length ||
      reportTalkTracks.value.length ||
      props.expertAdvice ||
      props.customerAnalysis ||
      props.customerStatus === 'done' ||
      props.customerStatus === 'error',
  ),
)

const analysisSettled = computed(
  () =>
    props.status !== 'streaming' &&
    props.customerStatus !== 'streaming' &&
    (props.status === 'done' || props.customerStatus === 'done'),
)

const isStreaming = computed(() =>
  Boolean(
    props.show &&
      (props.mode === 'followup'
        ? props.followUpReport?.status === 'streaming' || props.status === 'streaming'
        : props.status === 'streaming' || props.customerStatus === 'streaming'),
  ),
)

const activeLoadingStage = computed(() => getAiLoadingStage(loadingStageStep.value))
const activeLoadingStageIndex = computed(() => activeLoadingStage.value.index)
const currentLoadingStageText = computed(() => isCached.value ? '正在回放缓存' : activeLoadingStage.value.text)

const isFollowUpInitialLoading = computed(() =>
  Boolean(
    props.followUpReport?.status === 'streaming' &&
      !followUpCard.value?.quickAdvice &&
      !props.followUpReport?.data?.expertAnswer &&
      !issueEntries.value.length &&
      !reportTalkTracks.value.length,
  ),
)

function stopLoadingStageCycle() {
  if (loadingStageTimer) {
    clearInterval(loadingStageTimer)
    loadingStageTimer = null
  }
}

function startLoadingStageCycle() {
  stopLoadingStageCycle()
  loadingStageStep.value = 0
  const lastIndex = AI_LOADING_STAGES.length - 1
  loadingStageTimer = setInterval(() => {
    if (loadingStageStep.value >= lastIndex) {
      stopLoadingStageCycle()
      return
    }
    loadingStageStep.value += 1
    if (loadingStageStep.value >= lastIndex) {
      stopLoadingStageCycle()
    }
  }, AI_LOADING_STAGE_INTERVAL_MS)
}

watch(
  () => isStreaming.value && !followUpCard.value,
  (streaming) => {
    if (streaming) {
      startLoadingStageCycle()
    } else {
      stopLoadingStageCycle()
      loadingStageStep.value = 0
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  stopLoadingStageCycle()
})

watch(
  () => props.show,
  (val) => {
    resetSwipe()
    closing = false
    selectedIssueIndex.value = 0
    if (val) activeTab.value = 'advice'
  },
)

watch(
  () => [props.followUpReport?.data, props.expertPlans, props.analysis],
  () => {
    selectedIssueIndex.value = 0
  },
)

/**
 * 切换当前选中的待补充问题（默认选择 issuePlans[0]）。
 *
 * @param {number} idx 问题索引
 * @returns {void}
 */
function selectIssueIndex(idx) {
  if (idx !== selectedIssueIndex.value) {
    selectedIssueIndex.value = idx
  }
}

/**
 * 跳转到专属模型补充训练独立页面（携带当前 AI 分析草稿与可引入素材）。
 *
 * @param {'followup' | 'customer'} target 来源子组件标识
 * @param {any} event 子组件派发事件
 * @returns {void}
 */
function openFeedback(target, event) {
  const detail = event?.detail || {}
  const st = props.mode === 'analysis' ? props.customerStatus : props.followUpReport?.status
  if (!props.show || st !== 'done' || !detail.key) return
  const key = detail.key
  const problem = String(detail.problem || detail.title || '').slice(0, 120)
  const summary = String(detail.summary || effectiveIssueSummary.value || '').slice(0, 500)
  const src = detail.sourceMaterials || {}

  appFlow.setKnowledgeTrainDraft({
    mode: 'ai',
    key,
    title: problem,
    problem,
    summary,
    initialValues: detail.initialValues || {},
    sourceMaterials: {
      ...src,
      problem: String(src.problem || problem).trim().slice(0, 120),
      summary: String(src.summary || summary).trim().slice(0, 500),
    },
  })

  uni.navigateTo({
    url: `${KNOWLEDGE_ADD_PATH}?mode=ai`,
    events: {
      confirmFeedback(payload) {
        const targetRef = target === 'customer' ? customerFeedbackRef.value : followupFeedbackRef.value
        const err = targetRef
          ? targetRef.confirmFeedback(key, payload)
          : '报告已更新，请重新打开补充页面'
        if (err) {
          uni.showToast({ title: err, icon: 'none' })
        }
      },
    },
  })
}

/**
 * 重置横滑退出手势起点状态。
 *
 * @returns {void}
 */
function resetSwipe() {
  swipeStart = null
}

/**
 * 记录触摸起点用于判断是否横向滑动退出。
 *
 * @param {any} event 触摸开始事件
 * @returns {void}
 */
function onSwipeStart(event) {
  resetSwipe()
  if (!props.show || !event.touches || event.touches.length !== 1) return
  const { clientX, clientY, identifier } = event.touches[0]
  swipeStart = { x: clientX, y: clientY, identifier }
}

/**
 * 纵向滚动时取消横滑退出手势检测。
 *
 * @param {any} event 触摸移动事件
 * @returns {void}
 */
function onSwipeMove(event) {
  if (!swipeStart || !event.touches) return
  const touch = event.touches[0]
  if (event.touches.length !== 1 || touch.identifier !== swipeStart.identifier) {
    resetSwipe()
    return
  }
  const dx = Math.abs(touch.clientX - swipeStart.x)
  const dy = Math.abs(touch.clientY - swipeStart.y)
  if (dy >= 12 && dy >= dx) resetSwipe()
}

/**
 * 横向滑动超过阈值时关闭面板。
 *
 * @param {any} event 触摸结束事件
 * @returns {void}
 */
function onSwipeEnd(event) {
  const start = swipeStart
  resetSwipe()
  const touch = event?.changedTouches?.[0]
  if (!start || !touch || (event.touches && event.touches.length) || touch.identifier !== start.identifier) {
    return
  }
  const dx = Math.abs(touch.clientX - start.x)
  const dy = Math.abs(touch.clientY - start.y)
  if (dx >= 72 && dx >= dy * 1.8) onClose()
}

/**
 * 通知父页面关闭 AI 分析面板。
 *
 * @returns {void}
 */
function onClose() {
  if (!props.show || closing) return
  closing = true
  emit('close')
}

/**
 * 触发重试事件。
 *
 * @returns {void}
 */
function onRetry() {
  emit('retry')
}

/**
 * 触发刷新报告事件。
 *
 * @returns {void}
 */
function onRefresh() {
  if (props.status === 'streaming') return
  emit('refresh')
}

/**
 * 触发客资专家建议重试事件。
 *
 * @returns {void}
 */
function onCustomerRetry() {
  emit('customerretry')
}

/**
 * 切换客资分析「销售建议 / 客户画像」页签。
 *
 * @param {'advice' | 'profile'} tab 目标页签
 * @returns {void}
 */
function switchTab(tab) {
  if (tab && tab !== activeTab.value) activeTab.value = tab
}

/**
 * 复制推荐话术到剪贴板。
 *
 * @param {string} text 话术正文
 * @returns {void}
 */
function onCopy(text) {
  if (!text) return
  uni.setClipboardData({
    data: text,
    success() {
      uni.showToast({ title: '话术已复制', icon: 'none', duration: 1600 })
    },
  })
}

onMounted(() => {
  if (!props.immersive) return
  let top = 44
  let reserve = 32
  try {
    const sysInfo = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    top = (sysInfo.statusBarHeight || 24) + 8
    const capsule = uni.getMenuButtonBoundingClientRect?.()
    if (capsule && capsule.bottom) {
      top = capsule.top
      reserve = sysInfo.windowWidth - capsule.left + 16
    }
  } catch (err) {
    // 保留默认安全区尺寸
  }
  headerTop.value = top
  capsuleReserve.value = reserve
})
</script>

<style scoped lang="scss">
.aa-panel {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1100;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
  color: #24314a;
  animation: aa-panel-enter 300ms cubic-bezier(0.32, 0.72, 0, 1);
}

@keyframes aa-panel-enter {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.aa-panel-progress {
  position: absolute;
  pointer-events: none;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
  height: 4rpx;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0) 0%, #3b82f6 25%, #22d3ee 50%, #6366f1 75%, rgba(99, 102, 241, 0) 100%);
  background-size: 220% 100%;
  animation: ai-progress-flow 1.4s linear infinite;
}

@keyframes ai-progress-flow {
  0% {
    background-position: 120% 0;
  }
  100% {
    background-position: -120% 0;
  }
}

.aa-scan {
  position: absolute;
  pointer-events: none;
  z-index: -1;
  left: 0;
  right: 0;
  height: 220rpx;
  background: linear-gradient(
    180deg,
    rgba(59, 130, 246, 0) 0%,
    rgba(59, 130, 246, 0.04) 45%,
    rgba(99, 102, 241, 0.09) 50%,
    rgba(59, 130, 246, 0.04) 55%,
    rgba(59, 130, 246, 0) 100%
  );
  animation: ai-scan-move 3.6s linear infinite;
}

@keyframes ai-scan-move {
  0% {
    top: -220rpx;
  }
  100% {
    top: 100%;
  }
}

.aa-panel-header {
  position: relative;
  z-index: 2;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 16rpx 28rpx;
  background: rgba(255, 255, 255, 0.9);
  border-bottom: 1rpx solid rgba(15, 37, 87, 0.06);
  flex-shrink: 0;
}

.aa-panel-title-wrap {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  overflow: hidden;
}

.aa-panel-title-icon {
  width: 36rpx;
  height: 36rpx;
  background-color: #6366f1;
  flex-shrink: 0;
}

.aa-panel-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #0f2557;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.aa-panel-name {
  font-size: 24rpx;
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 160rpx;
}

.aa-panel-status {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-shrink: 0;
  height: 44rpx;
  padding: 0 12rpx;
  border-radius: 100rpx;
  font-size: 21rpx;
  font-weight: 600;
  color: #7080a0;
  background: rgba(15, 37, 87, 0.04);
  border: 1rpx solid rgba(15, 37, 87, 0.08);
}

.aa-status-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #94a3b8;
}

.aa-panel-status.is-live {
  color: #0e7490;
  background: rgba(34, 211, 238, 0.1);
  border-color: rgba(34, 211, 238, 0.32);
}

.aa-panel-status.is-live .aa-status-dot {
  background: #0891b2;
}

.aa-panel-context {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 16rpx 32rpx;
  font-size: 24rpx;
  color: #64748b;
  background: rgba(255, 255, 255, 0.55);
  border-bottom: 1rpx solid rgba(15, 37, 87, 0.05);
  flex-shrink: 0;
}

.aa-panel-context-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.aa-panel-context-dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #3b82f6;
  flex-shrink: 0;
}

.aa-exit {
  flex-shrink: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 96rpx;
  min-height: 66rpx;
  padding: 8rpx 20rpx;
  border: 1rpx solid #dbe5f1;
  border-radius: 10rpx;
  background: #ffffff;
  color: #1d4ed8;
  font-size: 28rpx;
  font-weight: 600;
}

.aa-exit::after {
  border: 0;
}

.aa-exit.aa-floating-exit {
  position: absolute;
  right: 28rpx;
  bottom: calc(24rpx + env(safe-area-inset-bottom));
  z-index: 3;
  min-width: 156rpx;
  height: 100rpx;
  padding: 0 28rpx;
  border-radius: 100rpx;
  font-size: 32rpx;
  box-shadow: 0 6rpx 24rpx rgba(15, 37, 87, 0.16);
}

.aa-floating-exit-space {
  height: calc(144rpx + env(safe-area-inset-bottom));
}

.aa-followup-scroll {
  flex: 1;
  min-height: 0;
  height: 0;
}

.aa-panel-body {
  padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.aa-panel-state {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  padding: 56rpx 48rpx 32rpx;
}

.aa-panel-state.is-loading {
  align-items: stretch;
  justify-content: flex-start;
  padding: 24rpx 32rpx 32rpx;
}

.aa-loading-stage {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.aa-loading-stage-fill {
  width: 100%;
  box-sizing: border-box;
}

.aa-record-stage {
  gap: 0;
}

.aa-record-source {
  padding: 22rpx 26rpx;
  background: #fff;
  border: 1rpx solid #e2e8f0;
  border-radius: 22rpx;
}

.aa-record-excerpt.ai-summary-text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  margin-top: 10rpx;
  word-break: break-all;
}

.aa-record-advice.ai-summary {
  margin: 0 0 20rpx;
  white-space: pre-wrap;
  word-break: break-word;
}

.aa-previous-label {
  margin-bottom: 16rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #64748b;
}

.aa-loading-head {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 28rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(239, 246, 255, 0.92) 100%);
  border: 1rpx solid rgba(59, 130, 246, 0.14);
  box-shadow: 0 8rpx 24rpx rgba(15, 37, 87, 0.05);
}

.aa-loading-head-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.aa-loading-active {
  font-size: 30rpx;
  font-weight: 700;
  color: #1d4ed8;
  line-height: 1.4;
}

.aa-loading-sub {
  font-size: 23rpx;
  color: #64748b;
  line-height: 1.5;
}

.aa-loading-thinking {
  padding: 16rpx 22rpx;
  border-radius: 16rpx;
  background: rgba(124, 92, 255, 0.06);
  border: 1rpx solid rgba(124, 92, 255, 0.14);
  color: #6d28d9;
  font-size: 24rpx;
  line-height: 1.6;
}

.aa-stage-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 22rpx 24rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.88);
  border: 1rpx solid rgba(15, 37, 87, 0.06);
}

.aa-stage-item {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 16rpx 18rpx;
  border-radius: 14rpx;
  color: #94a3b8;
  font-size: 26rpx;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.aa-stage-item.is-active {
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 600;
}

.aa-stage-item.is-done {
  color: #475569;
}

.aa-stage-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #cbd5e1;
  flex-shrink: 0;
}

.aa-stage-item.is-active .aa-stage-dot {
  background: #2563eb;
  box-shadow: 0 0 0 6rpx rgba(37, 99, 235, 0.16);
  animation: ai-advice-pulse 1.2s ease-in-out infinite;
}

.aa-stage-item.is-done .aa-stage-dot {
  background: #60a5fa;
}

.aa-stage-label {
  flex: 1;
  min-width: 0;
}

.aa-stage-badge {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 100rpx;
  font-size: 21rpx;
  font-weight: 500;
  color: #1d4ed8;
  background: rgba(59, 130, 246, 0.12);
}

.aa-stage-badge.is-done {
  color: #64748b;
  background: #f1f5f9;
}

.aa-loading-skeleton {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 26rpx 24rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.72);
  border: 1rpx solid rgba(15, 37, 87, 0.05);
}

.aa-skel-line {
  height: 22rpx;
  border-radius: 10rpx;
  background: linear-gradient(90deg, #e8eef8 25%, #f4f7fc 50%, #e8eef8 75%);
  background-size: 200% 100%;
  animation: ai-advice-shimmer 1.5s ease-in-out infinite;
}

.aa-skel-title {
  width: 42%;
  height: 28rpx;
}

.aa-skel-full {
  width: 100%;
}

.aa-skel-mid {
  width: 72%;
}

.aa-state-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #0f2557;
}

.aa-state-sub {
  font-size: 24rpx;
  color: #94a3b8;
}

.aa-state-msg {
  font-size: 26rpx;
  line-height: 1.6;
  color: #64748b;
  text-align: center;
}

.aa-state-btn {
  margin-top: 8rpx;
  font-size: 27rpx;
  font-weight: 600;
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  border-radius: 100rpx;
  padding: 16rpx 48rpx;
}

.aa-spinner {
  width: 52rpx;
  height: 52rpx;
  border: 5rpx solid #dbeafe;
  border-top-color: #3b82f6;
  border-right-color: #6366f1;
  border-radius: 50%;
  flex-shrink: 0;
  animation: ai-advice-spin 0.8s linear infinite;
}

.aa-spinner-sm {
  width: 44rpx;
  height: 44rpx;
  border-width: 4rpx;
}

@keyframes ai-advice-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes ai-advice-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.55;
    transform: scale(0.88);
  }
}

@keyframes ai-advice-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.aa-thinking {
  flex-shrink: 0;
  margin: 24rpx 32rpx 0;
  padding: 20rpx 24rpx;
  background: linear-gradient(135deg, rgba(124, 92, 255, 0.08) 0%, rgba(34, 211, 238, 0.06) 100%);
  border: 1rpx solid rgba(124, 92, 255, 0.16);
  border-radius: 20rpx;
}

.aa-thinking-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #6d28d9;
  margin-bottom: 10rpx;
}

.aa-thinking-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #8b5cf6;
}

.aa-thinking-text {
  display: block;
  font-size: 24rpx;
  line-height: 1.6;
  color: #7c6ba8;
  white-space: pre-wrap;
  word-break: break-all;
}

.aa-stream-cursor {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 18rpx 0;
  color: #64748b;
  font-size: 24rpx;
}

.aa-stream-bar {
  width: 8rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background: #3b82f6;
  animation: ai-advice-pulse 1.1s ease-in-out infinite;
}

.aa-advice-basis {
  display: block;
  margin-top: 16rpx;
  font-size: 22rpx;
  color: #9ca3af;
  line-height: 1.6;
}

.aa-advice-section-title {
  margin-bottom: 16rpx;
  color: #1e293b;
  font-size: 30rpx;
  font-weight: 700;
}

.ai-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 12rpx 40rpx 20rpx;
  border-bottom: 1rpx solid #f3f4f6;
  flex-shrink: 0;
}

.ai-meta {
  font-size: 22rpx;
  color: #9ca3af;
  min-width: 0;
}

.ai-refresh {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 22rpx;
  border-radius: 100rpx;
  border: 1rpx solid #e5e7eb;
  font-size: 24rpx;
  color: #4b5563;
  flex-shrink: 0;
}

.ai-refresh.btn-disabled {
  opacity: 0.5;
  pointer-events: none;
}

.icon-refresh {
  width: 26rpx;
  height: 26rpx;
  background-color: currentColor;
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8'/%3E%3Cpath d='M21 3v5h-5'/%3E%3C/svg%3E");
}

.ai-summary {
  margin: 16rpx 28rpx 12rpx;
  padding: 20rpx 24rpx;
  border: 1rpx solid #dbeafe;
  border-radius: 22rpx;
  background: #eff6ff;
  flex-shrink: 0;
}

.ai-summary-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.ai-summary-label {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
}

.ai-summary-text {
  display: block;
  font-size: 26rpx;
  color: #374151;
  line-height: 1.7;
}

.ai-tag {
  padding: 4rpx 16rpx;
  border-radius: 100rpx;
  font-size: 22rpx;
  line-height: 1.6;
  white-space: nowrap;
}

.ai-intent-high {
  color: #059669;
  background: #ecfdf5;
}
.ai-intent-medium {
  color: #ea580c;
  background: #fff7ed;
}
.ai-intent-unknown {
  color: #6b7280;
  background: #f3f4f6;
}
.ai-stage-tag {
  color: #2563eb;
  background: #eff6ff;
}

.ai-tabs {
  display: flex;
  gap: 10rpx;
  padding: 12rpx 28rpx 6rpx;
  flex-shrink: 0;
}

.ai-tab {
  flex: 1;
  padding: 12rpx 0;
  border: 1rpx solid #dbe5f1;
  border-radius: 12rpx;
  background: #ffffff;
  color: #475569;
  font-size: 25rpx;
  text-align: center;
}

.ai-tab.active {
  border-color: #2563eb;
  background: #2563eb;
  color: #ffffff;
  font-weight: 600;
}

.ai-body {
  flex: 1;
  min-height: 0;
  padding: 14rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.ai-section {
  margin-bottom: 16rpx;
  padding: 22rpx 26rpx;
  border: 1rpx solid #e2e8f0;
  border-radius: 22rpx;
  background: #ffffff;
}

.ai-section-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 18rpx;
}

.ai-empty {
  display: block;
  font-size: 24rpx;
  color: #9ca3af;
  padding: 20rpx 0;
}

.ai-risk-item {
  padding: 18rpx 22rpx;
  margin-bottom: 12rpx;
  border-radius: 16rpx;
  background: #fffbeb;
  border-left: 6rpx solid #f59e0b;
  font-size: 25rpx;
  color: #b45309;
  line-height: 1.6;
}

.ai-tag-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.ai-profile-tag {
  padding: 6rpx 20rpx;
  border-radius: 100rpx;
  background: #eff6ff;
  color: #2563eb;
  font-size: 23rpx;
}

.ai-bullet-item {
  position: relative;
  padding-left: 26rpx;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #374151;
  line-height: 1.7;
}

.ai-bullet-item::before {
  content: '';
  position: absolute;
  left: 6rpx;
  top: 16rpx;
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #93c5fd;
}

.ai-talk-item {
  padding: 22rpx;
  margin-bottom: 16rpx;
  border: 1rpx solid #e5e7eb;
  border-radius: 20rpx;
  background: #ffffff;
}

.ai-talk-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.ai-talk-scenario {
  display: block;
  font-size: 27rpx;
  font-weight: 600;
  color: #111827;
}

.ai-talk-objective {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #9ca3af;
}

.ai-talk-copy {
  flex-shrink: 0;
  padding: 8rpx 26rpx;
  border-radius: 100rpx;
  background: #eff6ff;
  color: #2563eb;
  font-size: 23rpx;
}

.ai-talk-content {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  color: #374151;
  line-height: 1.8;
  white-space: pre-wrap;
}

.ai-basis {
  padding: 24rpx 0 8rpx;
  font-size: 22rpx;
  color: #9ca3af;
  line-height: 1.6;
}

.aa-issue-selector {
  margin-top: 16rpx;
  padding: 16rpx 20rpx;
  border-radius: 18rpx;
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
}

.aa-issue-selector-label {
  display: block;
  margin-bottom: 12rpx;
  color: #475569;
  font-size: 23rpx;
  font-weight: 600;
}

.aa-issue-selector-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.aa-issue-chip {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  border: 1rpx solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  font-size: 23rpx;
  line-height: 1.4;
}

.aa-issue-chip.is-active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 600;
}

.aa-issue-list {
  margin-top: 16rpx;
}

.aa-incomplete {
  margin: 12rpx 28rpx 0;
  padding: 12rpx 16rpx;
  border-radius: 12rpx;
  background: #fff1eb;
  color: #9a3412;
  font-size: 23rpx;
  line-height: 1.5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.aa-no-issues {
  margin: 0 0 16rpx;
  padding: 14rpx 20rpx;
  border-radius: 12rpx;
  background: #eff6ff;
  color: #475569;
  font-size: 24rpx;
}

.aa-record-incomplete {
  margin: 0 0 16rpx;
}

.aa-retry-btn {
  flex-shrink: 0;
  margin: 0;
  padding: 8rpx 14rpx;
  border-radius: 10rpx;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 22rpx;
  line-height: 1.4;
}

.aa-retry-btn::after {
  border: 0;
}

.aa-bottom-talk {
  margin-top: 20rpx;
}

.aa-generated-notice {
  flex-shrink: 0;
  padding: 12rpx 28rpx;
}
</style>
