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
          @tap="onRefresh"
        >
          <view class="icon-svg icon-refresh"></view>
          <text>{{ status === 'streaming' ? '分析中...' : '重新分析' }}</text>
        </view>
      </view>

      <view v-if="mode !== 'followup'" class="ai-toolbar">
        <text class="ai-meta">{{ meta }}</text>
        <view
          v-if="refreshable"
          class="ai-refresh"
          :class="{ 'btn-disabled': status === 'streaming' }"
          @tap="onRefresh"
        >
          <view class="icon-svg icon-refresh"></view>
          <text>{{ status === 'streaming' ? '分析中...' : '刷新分析' }}</text>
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

          <view v-if="issueEntries.length" class="aa-issue-list">
            <IssuePlans
              v-for="entry in issueEntries"
              :key="entry.title"
              :plan="entry.plan"
              :missing-details="followUpReport.status === 'done' && !entry.hasDetails"
            />
          </view>
          <view v-else-if="followUpReport.status === 'done'" class="aa-no-issues">
            本次分析未返回问题方案
          </view>

          <view
            v-if="followUpReport.status === 'done' && issueEntries.length > 1"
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
            v-if="followUpReport.status === 'done' && selectedFollowUpFeedbackPlan"
            ref="followupFeedbackRef"
            :plan="selectedFollowUpFeedbackPlan"
            :issue-summary="effectiveIssueSummary"
            :expert="true"
            :feedback-only="true"
            :complete="true"
            :visible="show"
            @openfeedback="(e) => openFeedback('followup', e)"
            @dismissfeedback="() => dismissPlanFeedback('followup')"
          />

          <view v-if="followUpReport.status === 'streaming'" class="aa-stream-cursor">
            <view class="aa-stream-bar"></view>
            <text>{{ followUpReport.thinking || '正在生成…' }}</text>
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
                @dismissfeedback="() => dismissPlanFeedback('customer')"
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
              <text>正在生成…</text>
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

        <view v-else class="aa-panel-state">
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
          <template v-else>
            <view class="aa-spinner"></view>
            <text class="aa-state-title">{{ loadingTitle }}</text>
            <text class="aa-state-sub">{{ loadingSub }}</text>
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

    <!-- 专属模型补充训练：全屏弹窗 -->
    <view
      v-if="feedbackVisible"
      class="aa-feedback-fullscreen"
      @touchmove.stop.prevent
      @touchstart.capture="onFeedbackSwipeStart"
      @touchmove.capture="onFeedbackSwipeMove"
      @touchend.capture="onFeedbackSwipeEnd"
      @touchcancel.capture="resetFeedbackSwipe"
    >
      <view
        class="aa-feedback-header"
        :style="
          immersive
            ? { paddingTop: headerTop + 'px', paddingRight: capsuleReserve + 'px' }
            : {}
        "
      >
        <view class="aa-feedback-header-left">
          <view class="icon-svg icon-sparkles aa-panel-title-icon"></view>
          <text class="aa-feedback-heading">专属模型补充训练</text>
        </view>
        <button class="aa-feedback-close" @tap="dismissFeedback">返回</button>
      </view>

      <scroll-view class="aa-feedback-scroll" scroll-y>
        <view class="aa-feedback-body">
          <!-- 默认必填项 1：跟进记录 -->
          <view class="aa-fb-card">
            <view class="aa-fb-card-head">
              <text class="aa-fb-label">
                跟进记录<text class="aa-feedback-required"> *</text>
              </text>
              <view class="aa-fb-head-actions">
                <text
                  v-if="feedbackProblem"
                  class="aa-fb-action-clear"
                  @tap="clearFeedbackField('problem')"
                >
                  清空
                </text>
                <text class="aa-fb-count">{{ feedbackProblem.length }} / 120</text>
              </view>
            </view>
            <textarea
              :value="feedbackProblem"
              class="aa-feedback-input aa-feedback-problem"
              :auto-height="true"
              maxlength="120"
              placeholder="请填写跟进记录核心问题（必填，最多 120 字）"
              :adjust-position="true"
              cursor-spacing="24"
              @input="editFeedbackProblem"
            />
          </view>

          <!-- 默认必填项 2：问题总结 -->
          <view class="aa-fb-card">
            <view class="aa-fb-card-head">
              <text class="aa-fb-label">
                问题总结<text class="aa-feedback-required"> *</text>
              </text>
              <view class="aa-fb-head-actions">
                <text
                  v-if="feedbackSummary"
                  class="aa-fb-action-clear"
                  @tap="clearFeedbackField('summary')"
                >
                  清空
                </text>
                <text class="aa-fb-count">{{ feedbackSummary.length }} / 500</text>
              </view>
            </view>
            <textarea
              :value="feedbackSummary"
              class="aa-feedback-input aa-feedback-summary"
              :auto-height="true"
              maxlength="500"
              placeholder="概括客户背景与核心诉求（必填，最多 500 字）"
              :adjust-position="true"
              cursor-spacing="24"
              @input="editFeedbackSummary"
            />
          </view>

          <!-- 引入内容按钮：一键逐项将 AI 分析结果填入下方 4 个输入框 -->
          <button
            class="aa-fb-import-trigger"
            @tap="openImportPicker"
          >
            <text class="aa-fb-import-plus">+</text>
            <text>
              {{
                importedCount > 0
                  ? `引入内容（已引入 ${importedCount} / 4 项）`
                  : '引入内容（从 AI 分析逐项填入下方输入框）'
              }}
            </text>
          </button>

          <!-- 4 个选填输入框默认展示（默认空白，支持手动输入、引入内容、清空与修改） -->
          <view
            v-for="opt in IMPORT_FIELD_LIST"
            :key="opt.key"
            class="aa-fb-card"
            :class="`aa-fb-card-${opt.key}`"
          >
            <view class="aa-fb-card-head">
              <view class="aa-fb-label-wrap">
                <text class="aa-fb-label">{{ opt.label }}</text>
                <text v-if="isFieldImported(opt.key)" class="aa-fb-imported-tag">已引入</text>
              </view>
              <view class="aa-fb-head-actions">
                <text
                  v-if="hasFieldValue(opt.key)"
                  class="aa-fb-action-clear"
                  @tap="clearImportedField(opt.key)"
                >
                  清空
                </text>
              </view>
            </view>

            <!-- 应对逻辑：1-6 条步骤 -->
            <template v-if="opt.key === 'responseLogic'">
              <view
                v-for="(step, sIdx) in feedbackExtras.responseLogic"
                :key="sIdx"
                class="aa-fb-logic-item"
              >
                <view class="aa-fb-logic-head">
                  <text class="aa-fb-logic-title">步骤 {{ sIdx + 1 }}</text>
                  <view class="aa-fb-head-actions">
                    <text class="aa-fb-count">{{ step.length }} / 250</text>
                    <text
                      v-if="feedbackExtras.responseLogic.length > 1"
                      class="aa-fb-action-remove"
                      @tap="removeFeedbackLogicStep(sIdx)"
                    >
                      删除
                    </text>
                  </view>
                </view>
                <textarea
                  :value="step"
                  class="aa-feedback-input aa-feedback-logic-input"
                  :auto-height="true"
                  maxlength="250"
                  placeholder="可手动填写或点击「引入内容」带入应对步骤（最多 250 字）"
                  :adjust-position="true"
                  cursor-spacing="24"
                  @input="e => editFeedbackLogicStep(sIdx, e)"
                />
              </view>
              <button
                v-if="feedbackExtras.responseLogic.length < 6"
                class="aa-fb-add-step"
                @tap="addFeedbackLogicStep"
              >
                + 添加应对步骤（{{ feedbackExtras.responseLogic.length }} / 6）
              </button>
            </template>

            <!-- 客户心理 / 禁忌 / 对应解决方案 -->
            <template v-else>
              <textarea
                :value="feedbackExtras[opt.key]"
                class="aa-feedback-input"
                :class="opt.key === 'solution' ? 'aa-feedback-solution' : 'aa-feedback-summary'"
                :auto-height="true"
                :maxlength="opt.max"
                :placeholder="opt.placeholder"
                :adjust-position="true"
                cursor-spacing="24"
                @input="e => editImportedTextField(opt.key, e)"
              />
              <view class="aa-feedback-meta">
                <text>选填，可修改或清空，最多 {{ opt.max }} 字</text>
                <text>{{ (feedbackExtras[opt.key] || '').length }} / {{ opt.max }}</text>
              </view>
            </template>
          </view>

          <view class="aa-fb-privacy-tip">
            提交后由专属模型后台整理训练；不会上传客户姓名、电话、房号及完整跟进原文。
          </view>
        </view>
      </scroll-view>

      <view class="aa-feedback-footer">
        <view v-if="feedbackError" class="aa-feedback-error">{{ feedbackError }}</view>
        <view class="aa-feedback-actions">
          <button class="aa-feedback-cancel" @tap="dismissFeedback">取消</button>
          <button class="aa-feedback-submit" :disabled="!feedbackReady" @tap="submitFeedback">
            提交训练
          </button>
        </view>
      </view>

      <!-- 引入内容逐项选择弹层 -->
      <view
        v-if="importPickerVisible"
        class="aa-import-backdrop"
        @tap="closeImportPicker"
        @touchmove.stop.prevent
      >
        <view class="aa-import-sheet" @tap.stop>
          <view class="aa-import-head">
            <view>
              <text class="aa-import-title">选择要引入的内容</text>
              <text class="aa-import-sub">点击逐项将 AI 分析内容填入对应输入框，再次点击可清除</text>
            </view>
            <button class="aa-import-done" @tap="closeImportPicker">完成</button>
          </view>

          <view class="aa-import-list">
            <view
              v-for="opt in IMPORT_FIELD_LIST"
              :key="opt.key"
              class="aa-import-item"
              :class="{
                'is-selected': isFieldImported(opt.key),
                'is-empty': !hasSourceMaterial(opt.key),
              }"
              @tap="toggleImportField(opt.key)"
            >
              <view class="aa-import-item-top">
                <text class="aa-import-item-title">{{ opt.label }}</text>
                <text
                  class="aa-import-badge"
                  :class="{
                    'is-selected': isFieldImported(opt.key),
                    'is-empty': !hasSourceMaterial(opt.key),
                  }"
                >
                  {{
                    !hasSourceMaterial(opt.key)
                      ? '暂无内容'
                      : isFieldImported(opt.key)
                        ? '✓ 已引入'
                        : '+ 引入'
                  }}
                </text>
              </view>
              <text class="aa-import-preview">{{ importFieldPreview(opt.key) }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import AiGeneratedLabel from './AiGeneratedLabel.vue'
import IssuePlans from './IssuePlans.vue'

const ISSUE_DETAIL_FIELDS = ['customerPsychology', 'responseLogic', 'taboos', 'solution']

const IMPORT_FIELD_LIST = [
  {
    key: 'customerPsychology',
    label: '客户心理',
    max: 500,
    placeholder: '可手动填写或点击「引入内容」带入客户心理（最多 500 字）',
  },
  {
    key: 'responseLogic',
    label: '应对逻辑',
    max: 250,
    placeholder: '可手动填写或点击「引入内容」带入应对步骤（1-6 项，每项最多 250 字）',
  },
  {
    key: 'taboos',
    label: '禁忌',
    max: 500,
    placeholder: '可手动填写或点击「引入内容」带入禁忌事项（最多 500 字）',
  },
  {
    key: 'solution',
    label: '对应解决方案',
    max: 2000,
    placeholder: '可手动填写或点击「引入内容」带入对应解决方案（最多 2,000 字）',
  },
]

const IMPORT_FIELD_META = Object.fromEntries(IMPORT_FIELD_LIST.map((item) => [item.key, item]))

const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, default: 'followup' },
  status: { type: String, default: 'idle' },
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
  errorTitle: { type: String, default: '暂时无法生成分析' },
  emptyTitle: { type: String, default: '本次没有生成有效分析' },
  emptyText: { type: String, default: '可以重新分析这条记录' },
  loadingTitle: { type: String, default: '正在分析这段跟进' },
  loadingSub: { type: String, default: '结果会实时出现，请勿退出' },
  retryText: { type: String, default: '重试' },
})

const emit = defineEmits(['close', 'retry', 'refresh', 'customerretry'])

const followupFeedbackRef = ref(null)
const customerFeedbackRef = ref(null)

const headerTop = ref(44)
const capsuleReserve = ref(32)
const activeTab = ref('advice')
const selectedIssueIndex = ref(0)
const feedbackVisible = ref(false)
const feedbackProblem = ref('')
const feedbackSummary = ref('')
const feedbackReady = ref(false)
const feedbackError = ref('')
const importPickerVisible = ref(false)
const importedFields = ref([])
const feedbackExtras = reactive({
  customerPsychology: '',
  responseLogic: [''],
  taboos: '',
  solution: '',
})
const feedbackSources = reactive({
  customerPsychology: '',
  responseLogic: [],
  taboos: '',
  solution: '',
})

const importedCount = computed(() => importedFields.value.length)

let feedbackKey = null
let feedbackTarget = null
let swipeStart = null
let feedbackSwipeStart = null
let closing = false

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

const statusLabel = computed(() => {
  if (props.status === 'streaming') return '分析中'
  if (props.status === 'error') return '分析未完成'
  return '已完成'
})

const showGeneratedNotice = computed(() =>
  Boolean(
    props.thinking ||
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

watch(
  () => props.show,
  (val) => {
    dismissFeedback()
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
 * 刷新专属模型补充训练弹窗的提交按钮可用态。
 *
 * @returns {void}
 */
function refreshFeedbackReady() {
  const p = feedbackProblem.value.trim()
  const s = feedbackSummary.value.trim()
  const steps = Array.isArray(feedbackExtras.responseLogic) ? feedbackExtras.responseLogic : []
  const extrasValid =
    String(feedbackExtras.customerPsychology || '').trim().length <= 500 &&
    String(feedbackExtras.taboos || '').trim().length <= 500 &&
    String(feedbackExtras.solution || '').trim().length <= 2000 &&
    steps.length <= 6 &&
    steps.every((step) => String(step || '').trim().length <= 250)
  feedbackReady.value = Boolean(p) && p.length <= 120 && Boolean(s) && s.length <= 500 && extrasValid
}

/**
 * 判断 AI 分析结果中是否存在指定项的可引入内容。
 *
 * @param {string} key 字段键名
 * @returns {boolean} 是否有可引入内容
 */
function hasSourceMaterial(key) {
  if (key === 'responseLogic') return feedbackSources.responseLogic.length > 0
  return Boolean(feedbackSources[key])
}

/**
 * 判断指定输入框当前是否已有非空内容（用于控制「清空」按钮显隐）。
 *
 * @param {string} key 字段键名
 * @returns {boolean} 是否有内容
 */
function hasFieldValue(key) {
  if (key === 'responseLogic') {
    return feedbackExtras.responseLogic.some((step) => Boolean(String(step || '')))
  }
  return Boolean(feedbackExtras[key])
}

/**
 * 打开专属模型补充训练全屏弹窗（默认仅显示跟进记录和问题总结）。
 *
 * @param {'followup' | 'customer'} target 来源子组件标识
 * @param {any} event 子组件派发事件
 * @returns {void}
 */
function openFeedback(target, event) {
  const detail = event?.detail || {}
  const st = props.mode === 'analysis' ? props.customerStatus : props.followUpReport?.status
  if (!props.show || st !== 'done') return
  feedbackKey = detail.key
  feedbackTarget = target
  feedbackVisible.value = true
  importPickerVisible.value = false
  feedbackProblem.value = String(detail.problem || detail.title || '').slice(0, 120)
  feedbackSummary.value = String(detail.summary || effectiveIssueSummary.value || '').slice(0, 500)

  const src = detail.sourceMaterials || {}
  feedbackSources.customerPsychology = String(src.customerPsychology || '').slice(0, 500)
  feedbackSources.responseLogic = Array.isArray(src.responseLogic)
    ? src.responseLogic.map((step) => String(step || '').trim()).filter(Boolean).slice(0, 6)
    : []
  feedbackSources.taboos = String(src.taboos || '').slice(0, 500)
  feedbackSources.solution = String(src.solution || '').slice(0, 2000)

  const init = detail.initialValues || {}
  feedbackExtras.customerPsychology = String(init.customerPsychology || '').slice(0, 500)
  feedbackExtras.responseLogic =
    Array.isArray(init.responseLogic) && init.responseLogic.length
      ? init.responseLogic.map((step) => String(step || '').slice(0, 250)).slice(0, 6)
      : ['']
  feedbackExtras.taboos = String(init.taboos || '').slice(0, 500)
  feedbackExtras.solution = String(init.solution || '').slice(0, 2000)

  importedFields.value = Array.isArray(detail.importedFields)
    ? detail.importedFields.filter((key) => Boolean(IMPORT_FIELD_META[key]))
    : []
  feedbackError.value = ''
  refreshFeedbackReady()
}

/**
 * 判断指定分析项是否已引入到训练表单中。
 *
 * @param {string} key 字段键名
 * @returns {boolean} 是否已引入
 */
function isFieldImported(key) {
  return importedFields.value.includes(key)
}

/**
 * 打开「引入内容」逐项选择器。
 *
 * @returns {void}
 */
function openImportPicker() {
  importPickerVisible.value = true
}

/**
 * 关闭「引入内容」选择器。
 *
 * @returns {void}
 */
function closeImportPicker() {
  importPickerVisible.value = false
}

/**
 * 逐项选择引入或取消某项 AI 分析内容：
 * - 引入时将 AI 分析内容一键填入对应的输入框；
 * - 再次点击取消引入时清空对应输入框。
 *
 * @param {string} key 字段键名
 * @returns {void}
 */
function toggleImportField(key) {
  if (!IMPORT_FIELD_META[key]) return
  if (!hasSourceMaterial(key)) {
    uni.showToast({ title: `本次分析暂无${IMPORT_FIELD_META[key].label}可引入`, icon: 'none' })
    return
  }
  if (isFieldImported(key)) {
    clearImportedField(key)
    return
  }
  if (key === 'responseLogic') {
    feedbackExtras.responseLogic = feedbackSources.responseLogic.slice()
  } else {
    feedbackExtras[key] = feedbackSources[key]
  }
  importedFields.value = importedFields.value.concat([key])
  feedbackError.value = ''
  refreshFeedbackReady()
}

/**
 * 获取某项可选引入内容在选择器中的预览文案。
 *
 * @param {string} key 字段键名
 * @returns {string} 预览文本
 */
function importFieldPreview(key) {
  if (key === 'responseLogic') {
    const steps = feedbackSources.responseLogic
    if (!steps.length) return '当前分析暂无应对逻辑，可直接在表单中手动填写'
    return `共 ${steps.length} 条步骤：${steps.join('；')}`
  }
  const text = feedbackSources[key]
  if (!text) return `当前分析暂无${IMPORT_FIELD_META[key]?.label || '内容'}，可直接在表单中手动填写`
  return text
}

/**
 * 清空跟进记录或问题总结输入框。
 *
 * @param {'problem' | 'summary'} field 字段标识
 * @returns {void}
 */
function clearFeedbackField(field) {
  if (field === 'problem') feedbackProblem.value = ''
  if (field === 'summary') feedbackSummary.value = ''
  feedbackError.value = ''
  refreshFeedbackReady()
}

/**
 * 清空指定输入框的内容并取消其已引入标记（输入框保持展示方便继续修改）。
 *
 * @param {string} key 字段键名
 * @returns {void}
 */
function clearImportedField(key) {
  importedFields.value = importedFields.value.filter((item) => item !== key)
  if (key === 'responseLogic') {
    feedbackExtras.responseLogic = ['']
  } else if (IMPORT_FIELD_META[key]) {
    feedbackExtras[key] = ''
  }
  feedbackError.value = ''
  refreshFeedbackReady()
}

/**
 * 更新跟进记录输入内容。
 *
 * @param {any} event 输入事件
 * @returns {void}
 */
function editFeedbackProblem(event) {
  feedbackProblem.value = event?.detail?.value ?? ''
  feedbackError.value = ''
  refreshFeedbackReady()
}

/**
 * 更新问题总结输入内容。
 *
 * @param {any} event 输入事件
 * @returns {void}
 */
function editFeedbackSummary(event) {
  feedbackSummary.value = event?.detail?.value ?? ''
  feedbackError.value = ''
  refreshFeedbackReady()
}

/**
 * 更新已引入的文本项（客户心理/禁忌/对应解决方案）内容。
 *
 * @param {string} key 字段键名
 * @param {any} event 输入事件
 * @returns {void}
 */
function editImportedTextField(key, event) {
  feedbackExtras[key] = event?.detail?.value ?? ''
  feedbackError.value = ''
  refreshFeedbackReady()
}

/**
 * 更新应对逻辑某一步骤内容。
 *
 * @param {number} idx 步骤下标
 * @param {any} event 输入事件
 * @returns {void}
 */
function editFeedbackLogicStep(idx, event) {
  feedbackExtras.responseLogic[idx] = event?.detail?.value ?? ''
  feedbackError.value = ''
  refreshFeedbackReady()
}

/**
 * 新增一条应对逻辑步骤（最多 6 条）。
 *
 * @returns {void}
 */
function addFeedbackLogicStep() {
  if (feedbackExtras.responseLogic.length >= 6) return
  feedbackExtras.responseLogic.push('')
  refreshFeedbackReady()
}

/**
 * 删除指定应对逻辑步骤（至少保留 1 条）。
 *
 * @param {number} idx 步骤下标
 * @returns {void}
 */
function removeFeedbackLogicStep(idx) {
  if (feedbackExtras.responseLogic.length <= 1) return
  feedbackExtras.responseLogic.splice(idx, 1)
  refreshFeedbackReady()
}

/**
 * 响应子组件销毁或切换时关闭关联反馈弹窗。
 *
 * @param {'followup' | 'customer'} target 来源标识
 * @returns {void}
 */
function dismissPlanFeedback(target) {
  if (target === feedbackTarget) dismissFeedback()
}

/**
 * 关闭并重置专属模型补充训练全屏弹窗。
 *
 * @returns {void}
 */
function dismissFeedback() {
  feedbackKey = null
  feedbackTarget = null
  resetFeedbackSwipe()
  importPickerVisible.value = false
  if (feedbackVisible.value) {
    feedbackVisible.value = false
    feedbackProblem.value = ''
    feedbackSummary.value = ''
    importedFields.value = []
    feedbackExtras.customerPsychology = ''
    feedbackExtras.responseLogic = ['']
    feedbackExtras.taboos = ''
    feedbackExtras.solution = ''
    feedbackError.value = ''
    feedbackReady.value = false
  }
}

/**
 * 提交专属模型补充训练表单到对应 IssuePlans 实例（携带必填项及表单中非空的选填项）。
 *
 * @returns {void}
 */
function submitFeedback() {
  if (!feedbackVisible.value || !feedbackReady.value || !feedbackKey) return
  const payload = {
    problem: feedbackProblem.value,
    summary: feedbackSummary.value,
    customerPsychology: feedbackExtras.customerPsychology,
    responseLogic: feedbackExtras.responseLogic.slice(),
    taboos: feedbackExtras.taboos,
    solution: feedbackExtras.solution,
    explicitFields: true,
  }
  const targetRef = feedbackTarget === 'customer' ? customerFeedbackRef.value : followupFeedbackRef.value
  const err = targetRef
    ? targetRef.confirmFeedback(feedbackKey, payload)
    : '报告已更新，请重新打开补充窗口'
  if (err) feedbackError.value = err
  else dismissFeedback()
}

/**
 * 重置模型训练弹窗横滑退出手势起点状态。
 *
 * @returns {void}
 */
function resetFeedbackSwipe() {
  feedbackSwipeStart = null
}

/**
 * 记录模型训练弹窗触摸起点，用于检测左右滑动退出。
 *
 * @param {any} event 触摸开始事件
 * @returns {void}
 */
function onFeedbackSwipeStart(event) {
  resetFeedbackSwipe()
  if (!feedbackVisible.value || !event.touches || event.touches.length !== 1) return
  const { clientX, clientY, identifier } = event.touches[0]
  feedbackSwipeStart = { x: clientX, y: clientY, identifier }
}

/**
 * 模型训练弹窗纵向滚动时取消横滑退出手势检测。
 *
 * @param {any} event 触摸移动事件
 * @returns {void}
 */
function onFeedbackSwipeMove(event) {
  if (!feedbackSwipeStart || !event.touches) return
  const touch = event.touches[0]
  if (event.touches.length !== 1 || touch.identifier !== feedbackSwipeStart.identifier) {
    resetFeedbackSwipe()
    return
  }
  const dx = Math.abs(touch.clientX - feedbackSwipeStart.x)
  const dy = Math.abs(touch.clientY - feedbackSwipeStart.y)
  if (dy >= 12 && dy >= dx) resetFeedbackSwipe()
}

/**
 * 模型训练弹窗左右滑动超过阈值时退出（优先关闭引入内容抽屉，否则关闭训练弹窗）。
 *
 * @param {any} event 触摸结束事件
 * @returns {void}
 */
function onFeedbackSwipeEnd(event) {
  const start = feedbackSwipeStart
  resetFeedbackSwipe()
  const touch = event?.changedTouches?.[0]
  if (
    !start ||
    !touch ||
    (event.touches && event.touches.length) ||
    touch.identifier !== start.identifier
  ) {
    return
  }
  const dx = Math.abs(touch.clientX - start.x)
  const dy = Math.abs(touch.clientY - start.y)
  if (dx >= 72 && dx >= dy * 1.8) {
    if (importPickerVisible.value) closeImportPicker()
    else dismissFeedback()
  }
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
  if (!props.show || feedbackVisible.value || !event.touches || event.touches.length !== 1) return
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
  animation: ai-advice-spin 0.8s linear infinite;
}

@keyframes ai-advice-spin {
  to {
    transform: rotate(360deg);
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

.aa-feedback-fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f3f7ff 0%, #f8fafc 45%, #f1f5f9 100%);
  color: #1e293b;
  animation: aa-panel-enter 260ms cubic-bezier(0.32, 0.72, 0, 1);
}

.aa-feedback-header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 24rpx 28rpx 20rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #e2e8f0;
  box-shadow: 0 4rpx 14rpx rgba(15, 23, 42, 0.03);
}

.aa-feedback-header-left {
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-width: 0;
}

.aa-feedback-heading {
  font-size: 32rpx;
  font-weight: 700;
  color: #0f172a;
}

.aa-feedback-close {
  flex-shrink: 0;
  margin: 0;
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  background: #f1f5f9;
  color: #334155;
  font-size: 24rpx;
  font-weight: 600;
  line-height: 1.4;
}

.aa-feedback-close::after,
.aa-fb-add-step::after,
.aa-fb-import-trigger::after,
.aa-import-done::after,
.aa-feedback-actions button::after {
  border: none;
}

.aa-feedback-scroll {
  flex: 1;
  min-height: 0;
}

.aa-feedback-body {
  padding: 24rpx 28rpx 40rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.aa-fb-card {
  padding: 24rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  box-shadow: 0 4rpx 14rpx rgba(15, 23, 42, 0.03);
}

.aa-fb-card-customerPsychology {
  border-left: 6rpx solid #3b82f6;
}

.aa-fb-card-responseLogic {
  border-left: 6rpx solid #6366f1;
}

.aa-fb-card-taboos {
  border-left: 6rpx solid #ef4444;
}

.aa-fb-card-solution {
  border-left: 6rpx solid #10b981;
}

.aa-fb-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 14rpx;
}

.aa-fb-label-wrap {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.aa-fb-label {
  font-size: 27rpx;
  font-weight: 700;
  color: #0f172a;
}

.aa-fb-imported-tag {
  padding: 2rpx 12rpx;
  border-radius: 999rpx;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 20rpx;
  font-weight: 600;
}

.aa-feedback-required {
  color: #dc2626;
}

.aa-fb-head-actions {
  display: flex;
  align-items: center;
  gap: 18rpx;
  flex-shrink: 0;
}

.aa-fb-count {
  font-size: 22rpx;
  color: #94a3b8;
}

.aa-fb-action-clear {
  font-size: 23rpx;
  font-weight: 600;
  color: #2563eb;
}

.aa-fb-action-remove {
  font-size: 23rpx;
  font-weight: 600;
  color: #dc2626;
}

.aa-feedback-input {
  width: 100%;
  box-sizing: border-box;
  padding: 18rpx;
  border: 1rpx solid #cbd5e1;
  border-radius: 16rpx;
  background: #f8fafc;
  font-size: 26rpx;
  color: #0f172a;
  line-height: 1.6;
}

.aa-feedback-problem {
  min-height: 96rpx;
}

.aa-feedback-summary {
  min-height: 140rpx;
}

.aa-feedback-solution {
  min-height: 168rpx;
}

.aa-feedback-logic-input {
  min-height: 96rpx;
}

.aa-fb-logic-item + .aa-fb-logic-item {
  margin-top: 16rpx;
}

.aa-fb-logic-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.aa-fb-logic-title {
  font-size: 23rpx;
  font-weight: 600;
  color: #475569;
}

.aa-fb-add-step {
  width: 100%;
  margin: 16rpx 0 0;
  height: 70rpx;
  line-height: 70rpx;
  border-radius: 14rpx;
  background: #eef2ff;
  border: 1rpx dashed #a5b4fc;
  color: #4338ca;
  font-size: 24rpx;
  font-weight: 600;
}

.aa-fb-import-trigger {
  width: 100%;
  margin: 4rpx 0 0;
  height: 86rpx;
  border-radius: 22rpx;
  background: #eff6ff;
  border: 2rpx dashed #93c5fd;
  color: #1d4ed8;
  font-size: 26rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
}

.aa-fb-import-trigger.is-all-added {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #475569;
}

.aa-fb-import-plus {
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1;
}

.aa-fb-privacy-tip {
  padding: 0 8rpx;
  font-size: 22rpx;
  color: #94a3b8;
  line-height: 1.5;
}

.aa-feedback-footer {
  flex-shrink: 0;
  padding: 18rpx 28rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #e2e8f0;
  box-shadow: 0 -6rpx 20rpx rgba(15, 23, 42, 0.04);
}

/* 引入内容底部选择抽屉 */
.aa-import-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1300;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: rgba(15, 23, 42, 0.45);
}

.aa-import-sheet {
  width: 100%;
  box-sizing: border-box;
  padding: 28rpx 28rpx calc(32rpx + env(safe-area-inset-bottom));
  border-radius: 32rpx 32rpx 0 0;
  background: #ffffff;
  box-shadow: 0 -12rpx 40rpx rgba(15, 23, 42, 0.16);
}

.aa-import-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 22rpx;
}

.aa-import-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #0f172a;
}

.aa-import-sub {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #64748b;
}

.aa-import-done {
  flex-shrink: 0;
  margin: 0;
  padding: 10rpx 26rpx;
  border-radius: 999rpx;
  background: #2563eb;
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 600;
  line-height: 1.4;
}

.aa-import-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.aa-import-item {
  padding: 20rpx 22rpx;
  border-radius: 20rpx;
  background: #f8fafc;
  border: 2rpx solid #e2e8f0;
  transition: all 0.16s ease;
}

.aa-import-item.is-selected {
  background: #eff6ff;
  border-color: #3b82f6;
}

.aa-import-item.is-empty {
  opacity: 0.65;
}

.aa-import-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.aa-import-item-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #0f172a;
}

.aa-import-badge {
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  background: #ffffff;
  border: 1rpx solid #cbd5e1;
  color: #2563eb;
  font-size: 22rpx;
  font-weight: 600;
}

.aa-import-badge.is-selected {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}

.aa-import-badge.is-empty {
  background: #f1f5f9;
  border-color: #e2e8f0;
  color: #94a3b8;
}

.aa-import-preview {
  display: -webkit-box;
  margin-top: 10rpx;
  font-size: 23rpx;
  color: #64748b;
  line-height: 1.5;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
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

.aa-feedback-meta,
.aa-feedback-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12rpx;
}

.aa-feedback-meta {
  margin-top: 10rpx;
  font-size: 21rpx;
  color: #667591;
}

.aa-feedback-error {
  margin-bottom: 12rpx;
  font-size: 23rpx;
  color: #ad3e36;
}

.aa-feedback-actions {
  display: flex;
  gap: 16rpx;
}

.aa-feedback-actions button {
  flex: 1;
  margin: 0;
  height: 82rpx;
  line-height: 82rpx;
  padding: 0 24rpx;
  font-size: 27rpx;
  font-weight: 600;
  border-radius: 999rpx;
}

.aa-feedback-cancel {
  background: #f1f5f9;
  color: #475569;
}

.aa-feedback-submit {
  background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
  color: #ffffff;
}

.aa-feedback-submit[disabled] {
  opacity: 0.45;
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
