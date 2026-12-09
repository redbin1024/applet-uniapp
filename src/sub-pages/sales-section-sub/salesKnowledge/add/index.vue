<template>
  <view class="train-page">
    <view class="train-body">
      <!-- 独立新增模式：任务提交与整理进度状态卡片 -->
      <view
        v-if="!isAiMode && standaloneStatusVisible"
        class="task-status-card"
        :class="standaloneCardClass"
      >
        <view class="task-status-head">
          <view class="task-status-title">{{ standaloneStatusTitle }}</view>
          <text v-if="standaloneTask.taskId" class="task-status-badge">
            {{ standaloneStatusBadge }}
          </text>
        </view>

        <text class="task-status-desc">{{ standaloneStatusDesc }}</text>

        <view
          v-if="standaloneTask.status === 'SUCCEEDED' && standaloneTask.result"
          class="task-result-box"
        >
          <view class="task-result-title">
            {{ standaloneTask.result.problem || standaloneTask.result.title }}
          </view>
          <view v-if="standaloneTask.result.summary" class="task-result-summary">
            {{ standaloneTask.result.summary }}
          </view>
          <text v-if="standaloneTask.result.knowledgeId" class="task-result-id">
            条目编号：{{ standaloneTask.result.knowledgeId }}
          </text>
        </view>

        <view class="task-status-actions">
          <template v-if="standalonePollingActive">
            <button
              class="task-btn task-btn-secondary"
              :disabled="standaloneBusy"
              @tap="pollStandaloneNow"
            >
              {{ standaloneBusy ? '查询中…' : '立即查询' }}
            </button>
            <button class="task-btn task-btn-ghost" @tap="onBack">返回列表</button>
          </template>

          <template v-else-if="standaloneTask.status === 'SUCCEEDED'">
            <button
              v-if="standaloneTask.result?.entryStatus !== 'DELETED' && standaloneTask.result?.knowledgeId"
              class="task-btn task-btn-primary"
              @tap="openKnowledgeDetail(standaloneTask.result.knowledgeId)"
            >
              查看条目详情
            </button>
            <button
              v-if="standaloneTask.result?.entryStatus === 'DELETED'"
              class="task-btn task-btn-primary"
              @tap="resetForNewResubmit"
            >
              重新收录
            </button>
            <button class="task-btn task-btn-secondary" @tap="resetFormForAnother">
              继续新增
            </button>
            <button class="task-btn task-btn-ghost" @tap="onBack">返回列表</button>
          </template>

          <template v-else>
            <button
              v-if="standaloneTask.conflict === KNOWLEDGE_CONFLICT.DUPLICATE_ENTRY"
              class="task-btn task-btn-primary"
              @tap="openKnowledgeSearch"
            >
              查找已收录条目
            </button>
            <button
              v-if="canRetryStandaloneOriginal"
              class="task-btn task-btn-primary"
              :disabled="standaloneBusy"
              @tap="retryStandaloneOriginal"
            >
              {{ standaloneBusy ? '提交中…' : '重试原提交' }}
            </button>
            <button class="task-btn task-btn-secondary" @tap="prepareModifyStandalone">
              修改后提交
            </button>
          </template>
        </view>
      </view>

      <!-- 必填项 1：跟进记录 -->
      <view class="fb-card">
        <view class="fb-card-head">
          <text class="fb-label">
            跟进记录<text class="fb-required"> *</text>
          </text>
          <view class="fb-head-actions">
            <view
              class="fb-tool-btn fb-voice-btn"
              :class="{
                'is-selected': isVoiceTarget('problem'),
                'is-recording': isVoiceRecordingTarget('problem'),
              }"
              @tap="openVoiceSheet('problem')"
            >
              <view class="fb-mic-icon"></view>
              <text>{{ isVoiceRecordingTarget('problem') ? '录音中' : '语音' }}</text>
            </view>
            <view
              v-if="isAiMode"
              class="fb-tool-btn fb-import-btn"
              :class="{ 'is-empty': !hasSourceMaterial('problem') }"
              @tap="requestImportField('problem')"
            >
              <text>引入内容</text>
            </view>
            <view
              v-if="form.problem"
              class="fb-tool-btn fb-clear-btn"
              @tap="clearField('problem')"
            >
              <text>清空</text>
            </view>
          </view>
        </view>
        <textarea
          :value="form.problem"
          class="fb-input fb-input-problem"
          :class="{ 'is-voice-active': isVoiceTarget('problem') }"
          :auto-height="true"
          :disabled="formLocked"
          maxlength="120"
          :placeholder="
            isAiMode
              ? '请填写、语音输入或点击「引入内容」导入跟进记录核心问题（必填，最多 120 字）'
              : '请填写或语音输入跟进记录核心问题（必填，最多 120 字）'
          "
          :adjust-position="true"
          cursor-spacing="24"
          @input="onEditTextField('problem', $event)"
        />
        <view class="fb-meta">
          <text>必填，最多 120 字</text>
          <text>{{ form.problem.length }} / 120</text>
        </view>
      </view>

      <!-- 必填项 2：问题总结 -->
      <view class="fb-card">
        <view class="fb-card-head">
          <text class="fb-label">
            问题总结<text class="fb-required"> *</text>
          </text>
          <view class="fb-head-actions">
            <view
              class="fb-tool-btn fb-voice-btn"
              :class="{
                'is-selected': isVoiceTarget('summary'),
                'is-recording': isVoiceRecordingTarget('summary'),
              }"
              @tap="openVoiceSheet('summary')"
            >
              <view class="fb-mic-icon"></view>
              <text>{{ isVoiceRecordingTarget('summary') ? '录音中' : '语音' }}</text>
            </view>
            <view
              v-if="isAiMode"
              class="fb-tool-btn fb-import-btn"
              :class="{ 'is-empty': !hasSourceMaterial('summary') }"
              @tap="requestImportField('summary')"
            >
              <text>引入内容</text>
            </view>
            <view
              v-if="form.summary"
              class="fb-tool-btn fb-clear-btn"
              @tap="clearField('summary')"
            >
              <text>清空</text>
            </view>
          </view>
        </view>
        <textarea
          :value="form.summary"
          class="fb-input fb-input-summary"
          :class="{ 'is-voice-active': isVoiceTarget('summary') }"
          :auto-height="true"
          :disabled="formLocked"
          maxlength="500"
          :placeholder="
            isAiMode
              ? '概括客户背景与核心诉求，可语音输入或点击「引入内容」（必填，最多 500 字）'
              : '概括客户背景与核心诉求，可手动填写或语音输入（必填，最多 500 字）'
          "
          :adjust-position="true"
          cursor-spacing="24"
          @input="onEditTextField('summary', $event)"
        />
        <view class="fb-meta">
          <text>必填，最多 500 字</text>
          <text>{{ form.summary.length }} / 500</text>
        </view>
      </view>

      <!-- 4 个选填输入框 -->
      <view
        v-for="opt in OPTIONAL_FIELDS"
        :key="opt.key"
        class="fb-card"
        :class="`fb-card-${opt.key}`"
      >
        <view class="fb-card-head">
          <view class="fb-label-wrap">
            <text class="fb-label">{{ opt.label }}</text>
          </view>
          <view class="fb-head-actions">
            <view
              v-if="opt.key !== 'responseLogic'"
              class="fb-tool-btn fb-voice-btn"
              :class="{
                'is-selected': isVoiceTarget(opt.key),
                'is-recording': isVoiceRecordingTarget(opt.key),
              }"
              @tap="openVoiceSheet(opt.key)"
            >
              <view class="fb-mic-icon"></view>
              <text>{{ isVoiceRecordingTarget(opt.key) ? '录音中' : '语音' }}</text>
            </view>
            <view
              v-if="isAiMode"
              class="fb-tool-btn fb-import-btn"
              :class="{ 'is-empty': !hasSourceMaterial(opt.key) }"
              @tap="requestImportField(opt.key)"
            >
              <text>引入内容</text>
            </view>
            <view
              v-if="hasFieldValue(opt.key)"
              class="fb-tool-btn fb-clear-btn"
              @tap="clearField(opt.key)"
            >
              <text>清空</text>
            </view>
          </view>
        </view>

        <!-- 应对逻辑：1-6 条步骤，每条步骤独立支持语音输入 -->
        <template v-if="opt.key === 'responseLogic'">
          <view
            v-for="(step, sIdx) in form.responseLogic"
            :key="sIdx"
            class="fb-logic-item"
          >
            <view class="fb-logic-head">
              <text class="fb-logic-title">步骤 {{ sIdx + 1 }}</text>
              <view class="fb-head-actions">
                <view
                  class="fb-tool-btn fb-voice-btn fb-tool-btn-sm"
                  :class="{
                    'is-selected': isVoiceTarget('responseLogic', sIdx),
                    'is-recording': isVoiceRecordingTarget('responseLogic', sIdx),
                  }"
                  @tap="openVoiceSheet('responseLogic', sIdx)"
                >
                  <view class="fb-mic-icon"></view>
                  <text>
                    {{ isVoiceRecordingTarget('responseLogic', sIdx) ? '录音中' : '语音' }}
                  </text>
                </view>
                <text class="fb-count">{{ step.length }} / 250</text>
                <view
                  v-if="form.responseLogic.length > 1 && !formLocked"
                  class="fb-tool-btn fb-clear-btn fb-tool-btn-sm"
                  @tap="removeLogicStep(sIdx)"
                >
                  <text>删除</text>
                </view>
              </view>
            </view>
            <textarea
              :value="step"
              class="fb-input fb-input-logic"
              :class="{ 'is-voice-active': isVoiceTarget('responseLogic', sIdx) }"
              :auto-height="true"
              :disabled="formLocked"
              maxlength="250"
              :placeholder="
                isAiMode
                  ? '可手动填写、语音输入或点击「引入内容」导入应对步骤（最多 250 字）'
                  : '可手动填写或语音输入应对步骤（最多 250 字）'
              "
              :adjust-position="true"
              cursor-spacing="24"
              @input="onEditLogicStep(sIdx, $event)"
            />
          </view>
          <button
            v-if="form.responseLogic.length < 6 && !formLocked"
            class="fb-add-step"
            @tap="addLogicStep"
          >
            + 添加应对步骤（{{ form.responseLogic.length }} / 6）
          </button>
        </template>

        <!-- 客户心理 / 禁忌 / 对应解决方案 -->
        <template v-else>
          <textarea
            :value="form[opt.key]"
            class="fb-input"
            :class="[
              opt.key === 'solution' ? 'fb-input-solution' : 'fb-input-summary',
              { 'is-voice-active': isVoiceTarget(opt.key) },
            ]"
            :auto-height="true"
            :disabled="formLocked"
            :maxlength="opt.max"
            :placeholder="isAiMode ? opt.aiPlaceholder : opt.standalonePlaceholder"
            :adjust-position="true"
            cursor-spacing="24"
            @input="onEditTextField(opt.key, $event)"
          />
          <view class="fb-meta">
            <text>选填，可修改、语音输入或清空，最多 {{ opt.max }} 字</text>
            <text>{{ (form[opt.key] || '').length }} / {{ opt.max }}</text>
          </view>
        </template>
      </view>

      <view class="fb-privacy-tip">
        提交后由专属模型后台整理训练；请勿填入客户姓名、电话、房号等敏感隐私信息。
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="train-footer">
      <view v-if="formError" class="train-error">{{ formError }}</view>
      <view class="train-actions">
        <button class="train-cancel" @tap="onBack">取消</button>
        <button
          class="train-submit"
          :disabled="!canSubmit"
          @tap="onSubmit"
        >
          {{ submitButtonText }}
        </button>
      </view>
    </view>

    <!-- 底部语音输入小面板：长按录音、松开结束 -->
    <view
      v-if="voiceSheet.visible"
      class="voice-sheet-mask"
      @tap="closeVoiceSheet"
      @touchmove.stop.prevent
    >
      <view class="voice-sheet" @tap.stop>
        <view class="voice-sheet-handle"></view>
        <view class="voice-sheet-head">
          <view class="voice-sheet-title-wrap">
            <text class="voice-sheet-title">语音输入 · {{ voiceSheet.label }}</text>
            <text class="voice-sheet-count">
              {{ currentVoiceFieldText.length }} / {{ voiceSheet.maxLength }}
            </text>
          </view>
          <text class="voice-sheet-close" @tap="closeVoiceSheet">完成</text>
        </view>

        <view class="voice-preview-box" :class="{ 'is-recording': voiceIsRecording }">
          <text v-if="voiceState.interimText" class="voice-preview-text is-live">
            {{ voiceState.interimText }}
          </text>
          <text v-else-if="voiceSheet.spokenText" class="voice-preview-text">
            {{ voiceSheet.spokenText }}
          </text>
          <text v-else class="voice-preview-placeholder">
            长按下方按钮开始说话，松开即结束录入并自动填入输入框
          </text>
        </view>

        <view class="voice-status-row">
          <view v-if="voiceIsRecording" class="voice-wave">
            <view class="voice-wave-bar bar-1"></view>
            <view class="voice-wave-bar bar-2"></view>
            <view class="voice-wave-bar bar-3"></view>
            <view class="voice-wave-bar bar-4"></view>
            <view class="voice-wave-bar bar-5"></view>
          </view>
          <text
            class="voice-status-text"
            :class="{ 'is-recording': voiceIsRecording, 'is-stopping': voiceState.status === 'stopping' }"
          >
            {{ voiceStatusHint }}
          </text>
        </view>

        <view class="voice-hold-area">
          <view class="voice-hold-wrap">
            <view v-if="voiceIsRecording" class="voice-hold-ring"></view>
            <view
              class="voice-hold-btn"
              :class="{
                'is-holding': voiceHolding || voiceIsRecording,
                'is-stopping': voiceState.status === 'stopping',
              }"
              @touchstart.stop.prevent="onVoiceHoldStart"
              @touchend.stop.prevent="onVoiceHoldEnd"
              @touchcancel.stop.prevent="onVoiceHoldCancel"
            >
              <view class="voice-hold-mic">
                <view class="voice-hold-mic-body"></view>
                <view class="voice-hold-mic-arc"></view>
                <view class="voice-hold-mic-stem"></view>
              </view>
              <text class="voice-hold-text">
                {{
                  voiceState.status === 'stopping'
                    ? '识别中…'
                    : voiceHolding || voiceIsRecording
                      ? '松开结束'
                      : '按住说话'
                }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, onBeforeUnmount, reactive, ref } from 'vue'
import { onHide, onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import {
  abortSupplementTask,
  advanceSupplementTask,
  buildSupplementSubmitPayload,
  generateSupplementRequestId,
} from '../../../../api/supplementTasks.js'
import { KNOWLEDGE_CONFLICT, toKnowledgeIdString } from '../../../../api/salesKnowledge.js'
import { useAppFlowStore } from '../../../../stores/app-flow.js'
import { useSessionStore } from '../../../../stores/session.js'
import {
  createVoiceInputController,
  ensureRecordPermission,
  WECHAT_SI_UNAVAILABLE_MSG,
} from '../../../../utils/voiceInput.js'

const KNOWLEDGE_LIST_PATH = '/sub-pages/sales-section-sub/salesKnowledge/list/index'
const KNOWLEDGE_DETAIL_PATH = '/sub-pages/sales-section-sub/salesKnowledge/detail/index'
const POLL_INTERVAL_MS = 2000
const MAX_POLL_COUNT = 30

const OPTIONAL_FIELDS = [
  {
    key: 'customerPsychology',
    label: '客户心理',
    max: 500,
    aiPlaceholder: '可手动填写、语音输入或点击「引入内容」导入客户心理（最多 500 字）',
    standalonePlaceholder: '可手动填写或语音输入客户心理洞察（最多 500 字）',
  },
  {
    key: 'responseLogic',
    label: '应对逻辑',
    max: 250,
    aiPlaceholder: '可手动填写、语音输入或点击「引入内容」导入应对步骤（1-6 项，每项最多 250 字）',
    standalonePlaceholder: '可手动填写或语音输入应对步骤（1-6 项，每项最多 250 字）',
  },
  {
    key: 'taboos',
    label: '禁忌',
    max: 500,
    aiPlaceholder: '可手动填写、语音输入或点击「引入内容」导入禁忌事项（最多 500 字）',
    standalonePlaceholder: '可手动填写或语音输入沟通禁忌与注意事项（最多 500 字）',
  },
  {
    key: 'solution',
    label: '对应解决方案',
    max: 2000,
    aiPlaceholder: '可手动填写、语音输入或点击「引入内容」导入对应解决方案（最多 2,000 字）',
    standalonePlaceholder: '可手动填写或语音输入对应解决方案（最多 2,000 字）',
  },
]

const FIELD_META = {
  problem: { key: 'problem', label: '跟进记录', max: 120 },
  summary: { key: 'summary', label: '问题总结', max: 500 },
  ...Object.fromEntries(OPTIONAL_FIELDS.map(item => [item.key, item])),
}

const instance = getCurrentInstance()
const appFlow = useAppFlowStore()
const session = useSessionStore()
const voiceController = createVoiceInputController()

const isAiMode = ref(false)
const formError = ref('')
const standaloneBusy = ref(false)

const form = reactive({
  problem: '',
  summary: '',
  customerPsychology: '',
  responseLogic: [''],
  taboos: '',
  solution: '',
})

const sourceMaterials = reactive({
  problem: '',
  summary: '',
  customerPsychology: '',
  responseLogic: [],
  taboos: '',
  solution: '',
})

const voiceHolding = ref(false)

const voiceSheet = reactive({
  visible: false,
  fieldKey: '',
  stepIndex: -1,
  targetId: '',
  label: '',
  maxLength: 500,
  spokenText: '',
})

const voiceState = reactive({
  active: false,
  status: 'idle',
  targetId: '',
  label: '',
  interimText: '',
})

const standaloneTask = reactive({
  key: 'standalone',
  status: '',
  taskId: '',
  requestId: '',
  submittedBody: null,
  message: '',
  conflict: '',
  result: null,
  request: null,
})

let pageHidden = false
let pollTimer = null
let pollCount = 0
let loadedSessionKey = ''
let listRefreshNotified = false

const formReady = computed(() => {
  const p = form.problem.trim()
  const s = form.summary.trim()
  const steps = Array.isArray(form.responseLogic) ? form.responseLogic : []
  const extrasValid =
    String(form.customerPsychology || '').trim().length <= 500 &&
    String(form.taboos || '').trim().length <= 500 &&
    String(form.solution || '').trim().length <= 2000 &&
    steps.length <= 6 &&
    steps.every(step => String(step || '').trim().length <= 250)
  return Boolean(p) && p.length <= 120 && Boolean(s) && s.length <= 500 && extrasValid
})

const standalonePollingActive = computed(() =>
  ['PENDING', 'PROCESSING'].includes(standaloneTask.status),
)

const standaloneStatusVisible = computed(() =>
  Boolean(standaloneTask.status || standaloneTask.message || standaloneTask.conflict),
)

const formLocked = computed(
  () => !isAiMode.value && (standaloneBusy.value || standalonePollingActive.value || standaloneTask.status === 'SUCCEEDED'),
)

const canSubmit = computed(() => formReady.value && !formLocked.value)

const submitButtonText = computed(() => {
  if (!isAiMode.value) {
    if (standaloneBusy.value) return '提交中…'
    if (standaloneTask.status === 'PENDING') return '已提交，整理中…'
    if (standaloneTask.status === 'PROCESSING') return '专属模型整理中…'
    if (standaloneTask.status === 'SUCCEEDED') return '已完成收录'
  }
  return '提交训练'
})

const canRetryStandaloneOriginal = computed(
  () =>
    Boolean(standaloneTask.submittedBody && standaloneTask.requestId) &&
    standaloneTask.conflict !== KNOWLEDGE_CONFLICT.REQUEST_ID_CONFLICT &&
    standaloneTask.conflict !== KNOWLEDGE_CONFLICT.DUPLICATE_ENTRY &&
    (standaloneTask.status === 'FAILED' || (!standaloneTask.taskId && Boolean(standaloneTask.message))),
)

const standaloneCardClass = computed(() => {
  if (standaloneTask.status === 'SUCCEEDED') {
    return standaloneTask.result?.entryStatus === 'DELETED' ? 'is-warning' : 'is-success'
  }
  if (standalonePollingActive.value) return 'is-pending'
  return 'is-error'
})

const standaloneStatusTitle = computed(() => {
  if (standaloneTask.status === 'PENDING') return '已提交，等待专属模型整理'
  if (standaloneTask.status === 'PROCESSING') return '专属模型正在整理入库'
  if (standaloneTask.status === 'SUCCEEDED') {
    if (standaloneTask.result?.entryStatus === 'DELETED') return '该知识条目已被移除'
    return standaloneTask.result?.alreadyExists ? '已存在相同知识条目' : '已成功收录至专属知识库'
  }
  if (standaloneTask.conflict === KNOWLEDGE_CONFLICT.DUPLICATE_ENTRY) return '知识库中已有相似条目'
  if (standaloneTask.conflict === KNOWLEDGE_CONFLICT.REQUEST_ID_CONFLICT) return '请求编号冲突'
  return '提交或整理未完成'
})

const standaloneStatusBadge = computed(() => {
  if (standaloneTask.status === 'PENDING') return '已提交'
  if (standaloneTask.status === 'PROCESSING') return '整理中'
  if (standaloneTask.status === 'SUCCEEDED') {
    return standaloneTask.result?.entryStatus === 'DELETED' ? '已移除' : '已收录'
  }
  if (standaloneTask.status === 'FAILED') return '失败'
  return ''
})

const standaloneStatusDesc = computed(() => {
  if (standaloneTask.message) return standaloneTask.message
  if (standaloneTask.status === 'PENDING') return '系统已受理本次训练任务，约每 2 秒自动查询进度。'
  if (standaloneTask.status === 'PROCESSING') return '正在提炼客户心理、应对逻辑、禁忌及话术结构…'
  if (standaloneTask.status === 'SUCCEEDED') {
    if (standaloneTask.result?.entryStatus === 'DELETED') {
      return '该任务对应的条目已删除，可点击「重新收录」以全新请求重新提交。'
    }
    return '列表已自动更新，你可以查看条目详情、继续新增或返回列表。'
  }
  return '请检查网络或填写内容后重试。'
})

const voiceIsRecording = computed(
  () => voiceState.status === 'starting' || voiceState.status === 'recording',
)

const currentVoiceFieldText = computed(() => {
  if (!voiceSheet.visible || !voiceSheet.fieldKey) return ''
  return readFieldText(voiceSheet.fieldKey, voiceSheet.stepIndex)
})

const voiceStatusHint = computed(() => {
  if (voiceState.status === 'stopping') return '正在识别整理文字…'
  if (voiceIsRecording.value) return '正在聆听，松开按钮结束录入…'
  if (voiceHolding.value) return '正在启动麦克风…'
  return '按住下方按钮开始说话，松开即结束录入'
})

/**
 * 获取打开当前页面的事件通道。
 *
 * @returns {any | null} EventChannel 实例
 */
function getEventChannel() {
  try {
    return instance?.proxy?.getOpenerEventChannel?.() || null
  } catch {
    return null
  }
}

/**
 * 生成当前会话唯一标识用于识别切换商户或重登。
 *
 * @returns {string} 会话标识
 */
function currentSessionKey() {
  return JSON.stringify([session.tenantId, session.userId, session.token])
}

/**
 * 判断 AI 分析素材中是否存在指定字段的可引入内容。
 *
 * @param {string} key 字段键名
 * @returns {boolean} 是否有可引入内容
 */
function hasSourceMaterial(key) {
  if (key === 'responseLogic') return sourceMaterials.responseLogic.length > 0
  return Boolean(String(sourceMaterials[key] || '').trim())
}

/**
 * 判断指定输入框当前是否已有非空内容。
 *
 * @param {string} key 字段键名
 * @returns {boolean} 是否有非空内容
 */
function hasFieldValue(key) {
  if (key === 'responseLogic') {
    return form.responseLogic.some(step => Boolean(String(step || '').trim()))
  }
  return Boolean(String(form[key] || '').trim())
}

/**
 * 生成输入框的语音目标唯一标识。
 *
 * @param {string} fieldKey 字段键名
 * @param {number} [stepIndex=-1] 应对逻辑步骤下标
 * @returns {string} 目标标识
 */
function voiceTargetId(fieldKey, stepIndex = -1) {
  if (fieldKey === 'responseLogic' && stepIndex >= 0) {
    return `responseLogic:${stepIndex}`
  }
  return fieldKey
}

/**
 * 判断底部语音小面板当前是否指向指定输入框。
 *
 * @param {string} fieldKey 字段键名
 * @param {number} [stepIndex=-1] 步骤下标
 * @returns {boolean} 是否选中为当前语音目标
 */
function isVoiceTarget(fieldKey, stepIndex = -1) {
  return voiceSheet.visible && voiceSheet.targetId === voiceTargetId(fieldKey, stepIndex)
}

/**
 * 判断指定输入框当前是否正处于录音激活状态。
 *
 * @param {string} fieldKey 字段键名
 * @param {number} [stepIndex=-1] 步骤下标
 * @returns {boolean} 是否正在录音
 */
function isVoiceRecordingTarget(fieldKey, stepIndex = -1) {
  return (
    voiceState.active &&
    voiceIsRecording.value &&
    voiceState.targetId === voiceTargetId(fieldKey, stepIndex)
  )
}

/**
 * 判断指定输入框当前是否正处于语音录入状态（含识别整理阶段）。
 *
 * @param {string} fieldKey 字段键名
 * @param {number} [stepIndex=-1] 步骤下标
 * @returns {boolean} 是否激活
 */
function isVoiceActive(fieldKey, stepIndex = -1) {
  return voiceState.active && voiceState.targetId === voiceTargetId(fieldKey, stepIndex)
}

/**
 * 读取指定输入框当前文本。
 *
 * @param {string} fieldKey 字段键名
 * @param {number} [stepIndex=-1] 步骤下标
 * @returns {string} 当前文本
 */
function readFieldText(fieldKey, stepIndex = -1) {
  if (fieldKey === 'responseLogic') {
    return form.responseLogic[stepIndex] || ''
  }
  return form[fieldKey] || ''
}

/**
 * 写入指定输入框文本并按字数上限裁剪。
 *
 * @param {string} fieldKey 字段键名
 * @param {number} stepIndex 步骤下标
 * @param {string} value 写入内容
 * @returns {void}
 */
function writeFieldText(fieldKey, stepIndex, value) {
  const next = String(value ?? '')
  const meta = FIELD_META[fieldKey]
  if (!meta) return
  if (fieldKey === 'responseLogic') {
    if (stepIndex >= 0 && stepIndex < form.responseLogic.length) {
      form.responseLogic[stepIndex] = next.slice(0, meta.max)
    }
  } else {
    form[fieldKey] = next.slice(0, meta.max)
  }
  formError.value = ''
}

/**
 * 取消当前语音输入并重置语音状态（不关闭面板时可复用）。
 *
 * @returns {void}
 */
function cancelVoiceInput() {
  voiceHolding.value = false
  voiceController.cancel()
  voiceState.active = false
  voiceState.status = 'idle'
  voiceState.targetId = ''
  voiceState.label = ''
  voiceState.interimText = ''
}

/**
 * 打开屏幕底部语音输入小面板并绑定目标输入框。
 *
 * @param {string} fieldKey 字段键名
 * @param {number} [stepIndex=-1] 应对逻辑步骤下标
 * @returns {void}
 */
function openVoiceSheet(fieldKey, stepIndex = -1) {
  if (formLocked.value) return
  const meta = FIELD_META[fieldKey]
  if (!meta) return

  if (voiceState.active) {
    cancelVoiceInput()
  }

  try {
    uni.hideKeyboard?.()
  } catch {
    // 忽略键盘收起异常
  }

  const label =
    fieldKey === 'responseLogic' && stepIndex >= 0 ? `${meta.label} · 步骤 ${stepIndex + 1}` : meta.label

  voiceSheet.visible = true
  voiceSheet.fieldKey = fieldKey
  voiceSheet.stepIndex = stepIndex
  voiceSheet.targetId = voiceTargetId(fieldKey, stepIndex)
  voiceSheet.label = label
  voiceSheet.maxLength = meta.max
  voiceSheet.spokenText = ''
  voiceState.interimText = ''

  // 提前预检一次麦克风权限，避免用户长按说话时被系统授权弹窗打断手势
  ensureRecordPermission().catch(() => {})
}

/**
 * 关闭底部语音输入小面板并释放录音会话。
 *
 * @returns {void}
 */
function closeVoiceSheet() {
  cancelVoiceInput()
  voiceSheet.visible = false
  voiceSheet.fieldKey = ''
  voiceSheet.stepIndex = -1
  voiceSheet.targetId = ''
  voiceSheet.label = ''
  voiceSheet.spokenText = ''
}

/**
 * 长按「按住说话」按钮：开启实时录音与语音转文字。
 *
 * @returns {Promise<void>}
 */
async function onVoiceHoldStart() {
  if (formLocked.value || !voiceSheet.visible || !voiceSheet.fieldKey) return
  if (voiceHolding.value || voiceState.active) return

  const { fieldKey, stepIndex, targetId, label, maxLength } = voiceSheet
  voiceHolding.value = true
  voiceSheet.spokenText = ''
  voiceState.interimText = ''

  try {
    uni.vibrateShort?.({ type: 'light' })
  } catch {
    // 忽略部分设备不支持短震动
  }

  const started = await voiceController.start({
    targetId,
    label,
    baseText: readFieldText(fieldKey, stepIndex),
    maxLength,
    shouldContinue: () => voiceHolding.value && voiceSheet.visible && voiceSheet.targetId === targetId,
    onStateChange(state) {
      const active =
        state.status === 'starting' || state.status === 'recording' || state.status === 'stopping'
      voiceState.active = active
      voiceState.status = state.status
      voiceState.targetId = active ? state.targetId : ''
      voiceState.label = active ? state.label : ''
      voiceState.interimText = active ? state.interimText || '' : ''
    },
    onInterim(text) {
      writeFieldText(fieldKey, stepIndex, text)
    },
    onResult(result) {
      if (result.empty) {
        uni.showToast({ title: '未识别到有效语音', icon: 'none' })
        return
      }
      voiceSheet.spokenText = result.spoken || ''
      writeFieldText(fieldKey, stepIndex, result.text)
      if (result.truncated) {
        uni.showToast({ title: `已达 ${maxLength} 字上限，超出部分已自动截断`, icon: 'none' })
      } else {
        uni.showToast({ title: '已录入文字', icon: 'none', duration: 1200 })
      }
    },
    onError(msg) {
      voiceHolding.value = false
      if (msg && msg !== WECHAT_SI_UNAVAILABLE_MSG) {
        uni.showToast({ title: msg, icon: 'none', duration: 2200 })
      }
    },
  })

  if (!started) {
    voiceHolding.value = false
  }
}

/**
 * 松开「按住说话」按钮：结束录音并落盘最终识别文字。
 *
 * @returns {void}
 */
function onVoiceHoldEnd() {
  if (!voiceHolding.value) return
  voiceHolding.value = false
  if (voiceState.status === 'starting' || voiceState.status === 'recording') {
    voiceController.stop()
  }
}

/**
 * 触摸被系统中断（如弹窗或来电）时结束本次录音。
 *
 * @returns {void}
 */
function onVoiceHoldCancel() {
  onVoiceHoldEnd()
}

/**
 * 直接将 AI 分析对应字段写入输入框。
 *
 * @param {string} key 字段键名
 * @returns {void}
 */
function applyImportField(key) {
  const meta = FIELD_META[key]
  if (!meta) return
  if (
    voiceState.active &&
    (voiceState.targetId === key || (key === 'responseLogic' && voiceState.targetId.startsWith('responseLogic:')))
  ) {
    cancelVoiceInput()
  }
  if (key === 'responseLogic') {
    form.responseLogic = sourceMaterials.responseLogic.slice()
  } else {
    form[key] = sourceMaterials[key]
  }
  formError.value = ''
  uni.showToast({ title: `已引入${meta.label}`, icon: 'none', duration: 1400 })
}

/**
 * 点击输入框旁「引入内容」：无内容直接导入，已有内容则弹窗确认是否覆盖。
 *
 * @param {string} key 字段键名
 * @returns {void}
 */
function requestImportField(key) {
  if (formLocked.value) return
  const meta = FIELD_META[key]
  if (!meta) return
  if (!hasSourceMaterial(key)) {
    uni.showToast({ title: `本次分析暂无${meta.label}可引入`, icon: 'none' })
    return
  }
  if (!hasFieldValue(key)) {
    applyImportField(key)
    return
  }
  uni.showModal({
    title: '覆盖已有内容？',
    content: `「${meta.label}」当前已有内容，是否使用 AI 分析结果覆盖？`,
    confirmText: '覆盖',
    cancelText: '取消',
    success(res) {
      if (res?.confirm) {
        applyImportField(key)
      }
    },
  })
}

/**
 * 清空指定字段内容。
 *
 * @param {string} key 字段键名
 * @returns {void}
 */
function clearField(key) {
  if (formLocked.value) return
  if (
    voiceState.active &&
    (voiceState.targetId === key || (key === 'responseLogic' && voiceState.targetId.startsWith('responseLogic:')))
  ) {
    cancelVoiceInput()
  }
  if (key === 'responseLogic') {
    form.responseLogic = ['']
  } else if (FIELD_META[key]) {
    form[key] = ''
  }
  formError.value = ''
}

/**
 * 编辑普通文本字段。
 *
 * @param {string} key 字段键名
 * @param {any} event 输入事件
 * @returns {void}
 */
function onEditTextField(key, event) {
  if (isVoiceActive(key)) cancelVoiceInput()
  form[key] = event?.detail?.value ?? ''
  formError.value = ''
}

/**
 * 编辑应对逻辑某一步骤。
 *
 * @param {number} idx 步骤下标
 * @param {any} event 输入事件
 * @returns {void}
 */
function onEditLogicStep(idx, event) {
  if (isVoiceActive('responseLogic', idx)) cancelVoiceInput()
  form.responseLogic[idx] = event?.detail?.value ?? ''
  formError.value = ''
}

/**
 * 新增一条应对逻辑步骤（最多 6 条）。
 *
 * @returns {void}
 */
function addLogicStep() {
  if (formLocked.value || form.responseLogic.length >= 6) return
  form.responseLogic.push('')
}

/**
 * 删除指定应对逻辑步骤（至少保留 1 条）。
 *
 * @param {number} idx 步骤下标
 * @returns {void}
 */
function removeLogicStep(idx) {
  if (formLocked.value || form.responseLogic.length <= 1) return
  if (voiceState.active && voiceState.targetId.startsWith('responseLogic:')) {
    cancelVoiceInput()
  }
  form.responseLogic.splice(idx, 1)
}

/**
 * 停止独立新增模式的轮询定时器与在途请求。
 *
 * @returns {void}
 */
function stopStandalonePolling() {
  if (pollTimer) {
    clearTimeout(pollTimer)
    pollTimer = null
  }
  abortSupplementTask(standaloneTask)
  standaloneBusy.value = false
}

/**
 * 重置独立新增模式的任务状态对象。
 *
 * @returns {void}
 */
function clearStandaloneTask() {
  stopStandalonePolling()
  pollCount = 0
  listRefreshNotified = false
  standaloneTask.status = ''
  standaloneTask.taskId = ''
  standaloneTask.requestId = ''
  standaloneTask.submittedBody = null
  standaloneTask.message = ''
  standaloneTask.conflict = ''
  standaloneTask.result = null
  standaloneTask.request = null
}

/**
 * 根据独立任务的最新状态安排下一次轮询或通知列表页刷新。
 *
 * @returns {void}
 */
function syncStandaloneTaskView() {
  if (pollTimer) {
    clearTimeout(pollTimer)
    pollTimer = null
  }
  standaloneBusy.value = Boolean(standaloneTask.request)

  if (standaloneTask.status === 'SUCCEEDED' && !listRefreshNotified) {
    listRefreshNotified = true
    const channel = getEventChannel()
    channel?.emit?.('refresh')
    return
  }

  if (
    !pageHidden &&
    !standaloneTask.message &&
    !standaloneTask.request &&
    ['PENDING', 'PROCESSING'].includes(standaloneTask.status)
  ) {
    if (pollCount >= MAX_POLL_COUNT) {
      standaloneTask.message = '整理仍在进行，可点击「立即查询」或稍后在知识库列表查看'
      return
    }
    pollTimer = setTimeout(() => {
      pollTimer = null
      runStandaloneTask(false)
    }, POLL_INTERVAL_MS)
  }
}

/**
 * 执行独立新增模式的 POST 提交或 GET 进度查询。
 *
 * @param {boolean} submit true 为提交，false 为轮询查询
 * @param {Record<string, any>} [body] 提交请求体
 * @returns {Promise<void>}
 */
async function runStandaloneTask(submit, body) {
  if (standaloneTask.request) return
  pollCount = submit ? 0 : pollCount + 1
  standaloneBusy.value = true
  const payload = submit ? body || standaloneTask.submittedBody : undefined
  await advanceSupplementTask(standaloneTask, payload, submit)
  syncStandaloneTaskView()
}

/**
 * 立即主动查询一次独立任务进度。
 *
 * @returns {void}
 */
function pollStandaloneNow() {
  if (!standaloneTask.taskId || standaloneTask.request) return
  pollCount = 0
  standaloneTask.message = ''
  runStandaloneTask(false)
}

/**
 * 失败或网络异常时，沿用原 requestId 与原请求体直接重试。
 *
 * @returns {void}
 */
function retryStandaloneOriginal() {
  if (!canRetryStandaloneOriginal.value || standaloneTask.request) return
  runStandaloneTask(true, standaloneTask.submittedBody)
}

/**
 * 失败或冲突后选择修改内容再独立提交（重置旧 requestId）。
 *
 * @returns {void}
 */
function prepareModifyStandalone() {
  clearStandaloneTask()
  formError.value = ''
}

/**
 * 条目已删除时主动重新收录（重置任务并使用新 requestId 重新提交）。
 *
 * @returns {void}
 */
function resetForNewResubmit() {
  clearStandaloneTask()
  formError.value = ''
  onSubmit()
}

/**
 * 收录完成后清空表单以便继续新增下一条。
 *
 * @returns {void}
 */
function resetFormForAnother() {
  closeVoiceSheet()
  clearStandaloneTask()
  form.problem = ''
  form.summary = ''
  form.customerPsychology = ''
  form.responseLogic = ['']
  form.taboos = ''
  form.solution = ''
  formError.value = ''
}

/**
 * 跳转到知识条目详情页。
 *
 * @param {string} knowledgeId 知识条目 ID
 * @returns {void}
 */
function openKnowledgeDetail(knowledgeId) {
  const id = toKnowledgeIdString(knowledgeId)
  if (!id) return
  uni.navigateTo({
    url: `${KNOWLEDGE_DETAIL_PATH}?knowledgeId=${encodeURIComponent(id)}`,
  })
}

/**
 * 重复条目冲突时跳转列表页按当前问题检索。
 *
 * @returns {void}
 */
function openKnowledgeSearch() {
  const kw = String(standaloneTask.submittedBody?.problem || form.problem || '').trim()
  const query = kw ? `?keyword=${encodeURIComponent(kw)}` : ''
  uni.redirectTo({ url: `${KNOWLEDGE_LIST_PATH}${query}` })
}

/**
 * 组装当前表单提交载荷。
 *
 * @returns {Record<string, any>} 表单载荷
 */
function buildFormEdits() {
  return {
    problem: form.problem,
    summary: form.summary,
    customerPsychology: form.customerPsychology,
    responseLogic: form.responseLogic.slice(),
    taboos: form.taboos,
    solution: form.solution,
    explicitFields: true,
  }
}

/**
 * 提交专属模型补充训练表单。
 * - AI 分析入口模式：本地校验后通过事件通道回传至分析面板提交并返回；
 * - 知识库列表新增模式：直接在当前页面提交 POST /supplements 并轮询进度。
 *
 * @returns {void}
 */
function onSubmit() {
  if (!canSubmit.value) return
  if (voiceSheet.visible || voiceState.active) closeVoiceSheet()

  const edits = buildFormEdits()
  const requestId = !isAiMode.value ? standaloneTask.requestId || generateSupplementRequestId() : ''
  const checked = buildSupplementSubmitPayload({}, edits, requestId)
  if (!checked.ok) {
    formError.value = checked.message
    return
  }
  formError.value = ''

  if (isAiMode.value) {
    const channel = getEventChannel()
    if (channel && typeof channel.emit === 'function') {
      channel.emit('confirmFeedback', edits)
      uni.navigateBack()
      return
    }
    // 兜底：若事件通道不可用（如异常直接进入），退化为当前页独立提交
    isAiMode.value = false
  }

  runStandaloneTask(true, checked.body)
}

/**
 * 返回上一页。
 *
 * @returns {void}
 */
function onBack() {
  closeVoiceSheet()
  uni.navigateBack({
    fail() {
      uni.redirectTo({ url: KNOWLEDGE_LIST_PATH })
    },
  })
}

onLoad((options = {}) => {
  session.restore()
  loadedSessionKey = currentSessionKey()
  const draft = appFlow.consumeKnowledgeTrainDraft()
  const fromAi = options?.mode === 'ai' && Boolean(draft)
  isAiMode.value = fromAi

  if (fromAi && draft) {
    form.problem = String(draft.problem || draft.title || '').slice(0, 120)
    form.summary = String(draft.summary || '').slice(0, 500)

    const src = draft.sourceMaterials || {}
    sourceMaterials.problem = String(src.problem || draft.problem || draft.title || '')
      .trim()
      .slice(0, 120)
    sourceMaterials.summary = String(src.summary || draft.summary || '')
      .trim()
      .slice(0, 500)
    sourceMaterials.customerPsychology = String(src.customerPsychology || '').trim().slice(0, 500)
    sourceMaterials.responseLogic = Array.isArray(src.responseLogic)
      ? src.responseLogic.map(step => String(step || '').trim()).filter(Boolean).slice(0, 6)
      : []
    sourceMaterials.taboos = String(src.taboos || '').trim().slice(0, 500)
    sourceMaterials.solution = String(src.solution || '').trim().slice(0, 2000)

    const init = draft.initialValues || {}
    form.customerPsychology = String(init.customerPsychology || '').slice(0, 500)
    form.responseLogic =
      Array.isArray(init.responseLogic) && init.responseLogic.length
        ? init.responseLogic.map(step => String(step || '').slice(0, 250)).slice(0, 6)
        : ['']
    form.taboos = String(init.taboos || '').slice(0, 500)
    form.solution = String(init.solution || '').slice(0, 2000)
  } else {
    uni.setNavigationBarTitle({ title: '新增专属知识训练' })
  }
})

onShow(() => {
  pageHidden = false
  session.restore()
  const key = currentSessionKey()
  if (loadedSessionKey && key !== loadedSessionKey) {
    loadedSessionKey = key
    clearStandaloneTask()
  } else if (!isAiMode.value && standalonePollingActive.value) {
    syncStandaloneTaskView()
  }
})

onHide(() => {
  pageHidden = true
  closeVoiceSheet()
  stopStandalonePolling()
})

onUnload(() => {
  pageHidden = true
  closeVoiceSheet()
  stopStandalonePolling()
})

onBeforeUnmount(() => {
  closeVoiceSheet()
  stopStandalonePolling()
})
</script>

<style scoped lang="scss">
.train-page {
  min-height: 100vh;
  box-sizing: border-box;
  background: linear-gradient(180deg, #f0f6ff 0%, #f8fafc 38%, #f1f5f9 100%);
  padding-bottom: calc(152rpx + env(safe-area-inset-bottom));
  color: #1e293b;
}

@keyframes voice-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.72;
  }
}

.train-body {
  padding: 24rpx 28rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.task-status-card {
  padding: 24rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid #dbeafe;
  box-shadow: 0 6rpx 18rpx rgba(15, 23, 42, 0.04);
}

.task-status-card.is-pending {
  background: #eff6ff;
  border-color: #93c5fd;
}

.task-status-card.is-success {
  background: #ecfdf5;
  border-color: #6ee7b7;
}

.task-status-card.is-warning {
  background: #fffbeb;
  border-color: #fcd34d;
}

.task-status-card.is-error {
  background: #fef2f2;
  border-color: #fca5a5;
}

.task-status-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.task-status-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #0f172a;
}

.task-status-badge {
  flex-shrink: 0;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
  font-size: 21rpx;
  font-weight: 600;
}

.task-status-card.is-success .task-status-badge {
  background: rgba(5, 150, 105, 0.14);
  color: #047857;
}

.task-status-card.is-error .task-status-badge {
  background: rgba(220, 38, 38, 0.14);
  color: #b91c1c;
}

.task-status-desc {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #475569;
  line-height: 1.55;
}

.task-result-box {
  margin-top: 16rpx;
  padding: 18rpx 20rpx;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.85);
  border: 1rpx solid rgba(16, 185, 129, 0.25);
}

.task-result-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.45;
}

.task-result-summary {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #475569;
  line-height: 1.55;
}

.task-result-id {
  display: block;
  margin-top: 10rpx;
  font-size: 21rpx;
  color: #64748b;
}

.task-status-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 18rpx;
}

.task-btn {
  margin: 0;
  height: 66rpx;
  line-height: 66rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 600;
}

.task-btn::after,
.fb-add-step::after,
.train-actions button::after {
  border: none;
}

.task-btn-primary {
  background: #2563eb;
  color: #ffffff;
}

.task-btn-secondary {
  background: #ffffff;
  border: 1rpx solid #cbd5e1;
  color: #1e293b;
}

.task-btn-ghost {
  background: transparent;
  color: #475569;
}

.fb-card {
  padding: 24rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  box-shadow: 0 4rpx 14rpx rgba(15, 23, 42, 0.03);
}

.fb-card-customerPsychology {
  border-left: 6rpx solid #3b82f6;
}

.fb-card-responseLogic {
  border-left: 6rpx solid #6366f1;
}

.fb-card-taboos {
  border-left: 6rpx solid #ef4444;
}

.fb-card-solution {
  border-left: 6rpx solid #10b981;
}

.fb-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.fb-label-wrap {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.fb-label {
  font-size: 27rpx;
  font-weight: 700;
  color: #0f172a;
}

.fb-required {
  color: #dc2626;
}

.fb-head-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  flex-shrink: 0;
}

.fb-tool-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  font-size: 23rpx;
  font-weight: 600;
  line-height: 1.35;
  transition: all 0.16s ease;
}

.fb-tool-btn-sm {
  padding: 6rpx 16rpx;
  font-size: 22rpx;
}

.fb-voice-btn {
  background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
  border: 2rpx solid #2563eb;
  color: #ffffff;
  box-shadow: 0 4rpx 12rpx rgba(37, 99, 235, 0.24);
}

.fb-voice-btn.is-selected {
  background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%);
  border-color: #1d4ed8;
  color: #ffffff;
  box-shadow: 0 0 0 4rpx rgba(37, 99, 235, 0.2);
}

.fb-voice-btn.is-recording {
  background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
  border-color: #ef4444;
  color: #ffffff;
  box-shadow: 0 4rpx 14rpx rgba(239, 68, 68, 0.34);
  animation: voice-pulse 1.2s ease-in-out infinite;
}

.fb-mic-icon {
  position: relative;
  width: 14rpx;
  height: 20rpx;
  border-radius: 7rpx;
  border: 2.5rpx solid currentColor;
  box-sizing: border-box;
  margin-bottom: 3rpx;
}

.fb-mic-icon::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -6rpx;
  transform: translateX(-50%);
  width: 12rpx;
  height: 2.5rpx;
  background: currentColor;
  border-radius: 2rpx;
}

.fb-import-btn {
  background: #eff6ff;
  border: 2rpx solid #60a5fa;
  color: #1d4ed8;
}

.fb-import-btn.is-empty {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #94a3b8;
}

.fb-clear-btn {
  background: #fef2f2;
  border: 2rpx solid #fca5a5;
  color: #dc2626;
}

.fb-count {
  font-size: 22rpx;
  color: #94a3b8;
}

.fb-input {
  width: 100%;
  box-sizing: border-box;
  padding: 18rpx;
  border: 1rpx solid #cbd5e1;
  border-radius: 16rpx;
  background: #f8fafc;
  font-size: 26rpx;
  color: #0f172a;
  line-height: 1.6;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.fb-input.is-voice-active {
  border-color: #3b82f6;
  background: #f8fbff;
}

.fb-input-problem {
  min-height: 96rpx;
}

.fb-input-summary {
  min-height: 140rpx;
}

.fb-input-solution {
  min-height: 168rpx;
}

.fb-input-logic {
  min-height: 96rpx;
}

.fb-logic-item + .fb-logic-item {
  margin-top: 16rpx;
}

.fb-logic-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.fb-logic-title {
  font-size: 23rpx;
  font-weight: 600;
  color: #475569;
}

.fb-add-step {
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

.fb-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12rpx;
  margin-top: 10rpx;
  font-size: 21rpx;
  color: #667591;
}

.fb-privacy-tip {
  padding: 0 8rpx;
  font-size: 22rpx;
  color: #94a3b8;
  line-height: 1.5;
}

.train-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  padding: 18rpx 28rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #e2e8f0;
  box-shadow: 0 -6rpx 20rpx rgba(15, 23, 42, 0.05);
}

.train-error {
  margin-bottom: 12rpx;
  font-size: 23rpx;
  color: #ad3e36;
}

.train-actions {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.train-actions button {
  flex: 1;
  margin: 0;
  height: 82rpx;
  line-height: 82rpx;
  padding: 0 24rpx;
  font-size: 27rpx;
  font-weight: 600;
  border-radius: 999rpx;
}

.train-cancel {
  background: #f1f5f9;
  color: #475569;
}

.train-submit {
  background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
  color: #ffffff;
}

.train-submit[disabled] {
  opacity: 0.45;
}

/* 底部语音输入小面板 */
.voice-sheet-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 120;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: rgba(15, 23, 42, 0.42);
}

.voice-sheet {
  width: 100%;
  box-sizing: border-box;
  padding: 16rpx 32rpx calc(36rpx + env(safe-area-inset-bottom));
  border-radius: 36rpx 36rpx 0 0;
  background: #ffffff;
  box-shadow: 0 -16rpx 48rpx rgba(15, 23, 42, 0.16);
  animation: voice-sheet-rise 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes voice-sheet-rise {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.voice-sheet-handle {
  width: 72rpx;
  height: 8rpx;
  margin: 0 auto 20rpx;
  border-radius: 999rpx;
  background: #cbd5e1;
}

.voice-sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.voice-sheet-title-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  flex: 1;
}

.voice-sheet-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.voice-sheet-count {
  flex-shrink: 0;
  font-size: 22rpx;
  color: #94a3b8;
}

.voice-sheet-close {
  flex-shrink: 0;
  padding: 8rpx 22rpx;
  border-radius: 999rpx;
  background: #eff6ff;
  color: #2563eb;
  font-size: 24rpx;
  font-weight: 600;
}

.voice-preview-box {
  margin-top: 20rpx;
  padding: 20rpx 22rpx;
  min-height: 112rpx;
  max-height: 220rpx;
  overflow-y: auto;
  border-radius: 20rpx;
  background: #f8fafc;
  border: 1rpx solid #e2e8f0;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.voice-preview-box.is-recording {
  border-color: #fca5a5;
  background: #fffafb;
}

.voice-preview-text {
  display: block;
  font-size: 26rpx;
  color: #1e293b;
  line-height: 1.6;
  word-break: break-word;
}

.voice-preview-text.is-live {
  color: #0f172a;
  font-weight: 500;
}

.voice-preview-placeholder {
  display: block;
  font-size: 24rpx;
  color: #94a3b8;
  line-height: 1.6;
}

.voice-status-row {
  margin-top: 22rpx;
  min-height: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14rpx;
}

.voice-wave {
  display: flex;
  align-items: center;
  gap: 6rpx;
  height: 28rpx;
}

.voice-wave-bar {
  width: 6rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background: #ef4444;
  animation: voice-wave-bounce 0.72s ease-in-out infinite;
}

.voice-wave-bar.bar-1 {
  animation-delay: 0s;
}
.voice-wave-bar.bar-2 {
  animation-delay: 0.12s;
}
.voice-wave-bar.bar-3 {
  animation-delay: 0.24s;
}
.voice-wave-bar.bar-4 {
  animation-delay: 0.36s;
}
.voice-wave-bar.bar-5 {
  animation-delay: 0.48s;
}

@keyframes voice-wave-bounce {
  0%,
  100% {
    height: 10rpx;
  }
  50% {
    height: 28rpx;
  }
}

.voice-status-text {
  font-size: 23rpx;
  color: #64748b;
}

.voice-status-text.is-recording {
  color: #dc2626;
  font-weight: 600;
}

.voice-status-text.is-stopping {
  color: #2563eb;
  font-weight: 600;
}

.voice-hold-area {
  margin-top: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.voice-hold-wrap {
  position: relative;
  width: 176rpx;
  height: 176rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.voice-hold-ring {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.22);
  animation: voice-ring-expand 1.15s ease-out infinite;
}

@keyframes voice-ring-expand {
  0% {
    transform: scale(0.92);
    opacity: 0.85;
  }
  100% {
    transform: scale(1.32);
    opacity: 0;
  }
}

.voice-hold-btn {
  position: relative;
  z-index: 2;
  width: 158rpx;
  height: 158rpx;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  background: radial-gradient(circle at 32% 28%, #60a5fa 0%, #2563eb 58%, #1d4ed8 100%);
  border: 3rpx solid rgba(255, 255, 255, 0.45);
  box-shadow:
    0 14rpx 30rpx rgba(37, 99, 235, 0.34),
    inset 0 4rpx 10rpx rgba(255, 255, 255, 0.35);
  color: #ffffff;
  transition: transform 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
}

.voice-hold-btn.is-holding {
  transform: scale(1.06);
  background: radial-gradient(circle at 32% 28%, #f87171 0%, #ef4444 58%, #dc2626 100%);
  box-shadow:
    0 18rpx 36rpx rgba(239, 68, 68, 0.4),
    inset 0 4rpx 10rpx rgba(255, 255, 255, 0.35);
}

.voice-hold-btn.is-stopping {
  transform: scale(0.98);
  opacity: 0.82;
}

.voice-hold-mic {
  position: relative;
  width: 34rpx;
  height: 44rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.voice-hold-mic-body {
  width: 18rpx;
  height: 28rpx;
  border-radius: 9rpx;
  background: #ffffff;
}

.voice-hold-mic-arc {
  position: absolute;
  top: 12rpx;
  width: 30rpx;
  height: 22rpx;
  border: 3rpx solid #ffffff;
  border-top: none;
  border-radius: 0 0 18rpx 18rpx;
  box-sizing: border-box;
}

.voice-hold-mic-stem {
  margin-top: 8rpx;
  width: 4rpx;
  height: 8rpx;
  border-radius: 2rpx;
  background: #ffffff;
}

.voice-hold-text {
  font-size: 22rpx;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}
</style>
