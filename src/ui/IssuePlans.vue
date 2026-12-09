<template>
  <view
    v-if="plan && (!feedbackOnly || (complete && (eligible || message)))"
    :class="feedbackOnly ? 'feedback-inline' : 'plans'"
  >
    <template v-if="!feedbackOnly">
      <view class="plan-header">
        <view class="plan-title">{{ plan.title }}</view>
        <text v-if="plan.evidence" class="quote" selectable>{{ plan.evidence }}</text>
      </view>
      <text v-if="missingDetails" class="plan-missing">本次分析未返回四段详细方案</text>
      <view v-if="hasDetailSection" class="plan-detail">
        <view v-if="plan.customerPsychology" class="plan-section">
          <text class="label">客户心理</text>
          <text class="value core-box" selectable>{{ plan.customerPsychology }}</text>
        </view>
        <view v-if="logicSteps.length" class="plan-section">
          <text class="label">应对逻辑</text>
          <view v-for="(step, idx) in logicSteps" :key="idx" class="logic-step">
            <text class="logic-number">{{ idx + 1 }}.</text>
            <text class="value" selectable>{{ step }}</text>
          </view>
        </view>
        <view v-if="plan.taboos" class="plan-section">
          <text class="label taboo-label">禁忌</text>
          <text class="value taboo-box" selectable>{{ plan.taboos }}</text>
        </view>
        <view v-if="plan.solution" class="plan-section">
          <text class="label solution-label">对应解决方案</text>
          <text class="value solution-box" selectable>{{ plan.solution }}</text>
        </view>
        <view
          v-if="plan.impact && !plan.customerPsychology && !logicSteps.length && !plan.taboos && !plan.solution"
          class="plan-section"
        >
          <text class="label">判断与影响</text>
          <text class="value core-box" selectable>{{ plan.impact }}</text>
        </view>
        <view
          v-if="plan.knowledgeId"
          class="knowledge-id-row"
          @tap="openKnowledgeDetail(plan.knowledgeId)"
        >
          <text class="knowledge-id">知识编号 {{ plan.knowledgeId }}</text>
          <text class="knowledge-id-link">查看条目 ›</text>
        </view>
      </view>
    </template>

    <view v-if="expert && complete && (eligible || message)" class="knowledge-footer">
      <view v-if="status === 'SUCCEEDED' && entry" class="knowledge-status-wrap">
        <view
          class="knowledge-status"
          :class="{ 'is-deleted': entry.entryStatus === 'DELETED' }"
        >
          {{
            entry.entryStatus === 'DELETED'
              ? '已移除'
              : entry.alreadyExists
                ? '已收录'
                : '已收录（整理完成）'
          }}
          · {{ entry.title || entry.problem }}
          <text v-if="entry.knowledgeId"> {{ entry.knowledgeId }}</text>
        </view>
        <view class="knowledge-actions">
          <button
            v-if="entry.entryStatus !== 'DELETED' && entry.knowledgeId"
            class="knowledge-secondary"
            @tap="openKnowledgeDetail(entry.knowledgeId)"
          >
            查看详情
          </button>
          <button
            v-if="entry.entryStatus === 'DELETED' && eligible"
            class="knowledge-edit"
            :disabled="busy"
            @tap="onResubmitTap"
          >
            重新补充训练
          </button>
        </view>
      </view>

      <view v-else-if="status === 'PENDING' || status === 'PROCESSING'" class="knowledge-status">
        {{ status === 'PENDING' ? '已提交，等待专属模型整理…' : '整理中，正在写入专属模型知识库…' }}
      </view>

      <text v-if="message || status === 'FAILED'" class="failure">
        {{ message || '整理失败，请重试' }}
      </text>

      <view
        v-if="eligible && status !== 'SUCCEEDED' && (!hasTask || message || status === 'FAILED')"
        class="knowledge-actions"
      >
        <button
          v-if="canRetryOriginal"
          class="knowledge-edit"
          :disabled="busy"
          @tap="onRetryOriginalTap"
        >
          {{ busy ? '处理中…' : '重试提交' }}
        </button>
        <button
          v-else
          class="knowledge-edit"
          :disabled="busy"
          @tap="onTaskTap"
        >
          {{
            busy
              ? '处理中…'
              : hasTask && status !== 'FAILED'
                ? '继续查询'
                : '专属模型补充训练'
          }}
        </button>

        <button
          v-if="canRetryOriginal"
          class="knowledge-secondary"
          :disabled="busy"
          @tap="onModifyAndResubmitTap"
        >
          修改内容
        </button>

        <button
          v-if="conflict === 'DUPLICATE_ENTRY'"
          class="knowledge-secondary"
          @tap="openKnowledgeSearch"
        >
          查找已收录条目
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import {
  abortSupplementTask,
  advanceSupplementTask,
  buildSupplementSubmitPayload,
  payloadOf,
  resetTaskForResubmit,
  taskFor,
} from '../api/supplementTasks.js'
import { KNOWLEDGE_CONFLICT, toKnowledgeIdString } from '../api/salesKnowledge.js'
import { useSessionStore } from '../stores/session.js'

const POLL_INTERVAL_MS = 2000
const MAX_POLL_COUNT = 30
const KNOWLEDGE_LIST_PATH = '/sub-pages/sales-section-sub/salesKnowledge/list/index'
const KNOWLEDGE_DETAIL_PATH = '/sub-pages/sales-section-sub/salesKnowledge/detail/index'

const props = defineProps({
  plan: { type: Object, default: null },
  issueSummary: { type: String, default: '' },
  expert: { type: Boolean, default: false },
  complete: { type: Boolean, default: false },
  visible: { type: Boolean, default: false },
  feedbackOnly: { type: Boolean, default: false },
  missingDetails: { type: Boolean, default: false },
})

const emit = defineEmits(['openfeedback', 'dismissfeedback'])

const session = useSessionStore()

const eligible = ref(false)
const status = ref('')
const message = ref('')
const conflict = ref('')
const entry = ref(null)
const busy = ref(false)
const hasTask = ref(false)
const hasSavedSubmit = ref(false)

let pageHidden = false
let editingKey = null
let queuedSubmission = null
let activeTask = null
let activeBody = null
let pollCount = 0
let timer = null

const logicSteps = computed(() =>
  Array.isArray(props.plan?.responseLogic) ? props.plan.responseLogic : [],
)

const hasDetailSection = computed(() =>
  Boolean(
    props.plan?.customerPsychology ||
      logicSteps.value.length ||
      props.plan?.taboos ||
      props.plan?.solution ||
      props.plan?.impact ||
      props.plan?.knowledgeId,
  ),
)

const canRetryOriginal = computed(
  () =>
    hasSavedSubmit.value &&
    conflict.value !== KNOWLEDGE_CONFLICT.REQUEST_ID_CONFLICT &&
    conflict.value !== KNOWLEDGE_CONFLICT.DUPLICATE_ENTRY &&
    (status.value === 'FAILED' || (!hasTask.value && Boolean(message.value))),
)

/**
 * 停止轮询、中止在途请求并按需清理当前任务编辑态。
 *
 * @param {boolean} [preserveEditing=false] 跳转外部补充页面导致 onHide 时保留编辑上下文
 * @returns {void}
 */
function stop(preserveEditing = false) {
  if (!preserveEditing) {
    queuedSubmission = null
    if (editingKey) {
      editingKey = null
      emit('dismissfeedback')
    }
  }
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (activeTask) {
    abortSupplementTask(activeTask)
    activeTask = null
  }
}

/**
 * 将任务状态同步到视图，并在 PENDING/PROCESSING 状态下开启约 2 秒间隔轮询。
 *
 * @param {Record<string, any>} task 任务对象
 * @returns {void}
 */
function renderTask(task) {
  if (task !== activeTask) return
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  status.value = task.status
  hasTask.value = Boolean(task.taskId)
  hasSavedSubmit.value = Boolean(task.submittedBody && task.requestId)
  message.value = task.message
  conflict.value = task.conflict || ''
  entry.value = task.result
  busy.value = Boolean(task.request)
  if (
    !pageHidden &&
    props.visible &&
    !task.message &&
    !task.request &&
    ['PENDING', 'PROCESSING'].includes(task.status)
  ) {
    if (pollCount >= MAX_POLL_COUNT) {
      message.value = '整理仍在进行，可稍后点击继续查询'
      return
    }
    timer = setTimeout(() => {
      timer = null
      runTask(false)
    }, POLL_INTERVAL_MS)
  }
}

/**
 * 提交或轮询当前方案的知识库补充任务。
 *
 * @param {boolean} submit true 为 POST 提交，false 为 GET 查询进度
 * @param {Record<string, any>} [submitBody] 提交请求体
 * @returns {Promise<void>}
 */
async function runTask(submit, submitBody) {
  const task = activeTask
  if (!task || !activeBody || task !== taskFor(activeBody) || task.request) return
  pollCount = submit ? 0 : pollCount + 1
  busy.value = true
  const payload = submit ? submitBody || task.submittedBody || activeBody : undefined
  await advanceSupplementTask(task, payload, submit)
  renderTask(task)
}

/**
 * 根据当前方案、可见状态与租户会话初始化知识库补充任务。
 *
 * @returns {void}
 */
function syncPlan(preserveEditing = false) {
  stop(preserveEditing)
  let body = null
  let errMsg = ''
  if (props.visible && props.expert && props.complete && !pageHidden) {
    try {
      body = payloadOf(props.plan, {
        issueSummary: props.issueSummary,
        allowMissingEvidence: true,
        allowMissingSummary: true,
      })
    } catch (err) {
      errMsg = err?.message || ''
    }
  }
  activeBody = body
  pollCount = 0
  eligible.value = Boolean(body)
  status.value = ''
  hasTask.value = false
  hasSavedSubmit.value = false
  entry.value = null
  busy.value = false
  conflict.value = ''
  message.value = errMsg
  if (!body) return
  const task = taskFor(body)
  activeTask = task
  renderTask(task)
  if (task.request) {
    task.request.then(() => renderTask(task))
  }
}

/**
 * 打开专属模型补充训练全屏弹窗，默认仅带出跟进记录与问题总结，同时提供可引入的四项分析素材。
 *
 * @param {Record<string, any>} task 当前任务对象
 * @param {Record<string, any> | null} [previousSubmitted=null] 失败后修改内容时保留的历史提交
 * @returns {void}
 */
function emitOpenFeedback(task, previousSubmitted = null) {
  editingKey = task.key
  const submitted = previousSubmitted || task.submittedBody || null
  const planSource = activeBody || {}
  const sourceProblem = String(planSource.problem || '').trim()
  const sourceSummary = String(planSource.summary || props.issueSummary || '').trim()
  emit('openfeedback', {
    detail: {
      key: task.key,
      title: submitted?.problem || sourceProblem,
      problem: submitted?.problem || sourceProblem,
      summary: submitted?.summary || sourceSummary,
      initialValues: {
        customerPsychology: submitted?.customerPsychology || '',
        responseLogic: Array.isArray(submitted?.responseLogic) ? submitted.responseLogic.slice() : [],
        taboos: submitted?.taboos || '',
        solution: submitted?.solution || '',
      },
      sourceMaterials: {
        problem: sourceProblem,
        summary: sourceSummary,
        customerPsychology: planSource.customerPsychology || '',
        responseLogic: Array.isArray(planSource.responseLogic) ? planSource.responseLogic.slice() : [],
        taboos: planSource.taboos || '',
        solution: planSource.solution || '',
      },
    },
  })
}

/**
 * 点击补充到知识库或继续查询按钮。
 *
 * @returns {void}
 */
function onTaskTap() {
  pollCount = 0
  const task = activeTask
  if (!task || !activeBody || task.request || task.status === 'SUCCEEDED') return
  if (task.taskId && task.status !== 'FAILED') {
    runTask(false)
    return
  }
  emitOpenFeedback(task)
}

/**
 * 失败或网络异常时，沿用原 requestId 与原请求内容直接重新提交。
 *
 * @returns {void}
 */
function onRetryOriginalTap() {
  pollCount = 0
  const task = activeTask
  if (!task || !activeBody || task.request || !task.submittedBody || !task.requestId) return
  runTask(true, task.submittedBody)
}

/**
 * 失败后选择修改内容再独立提交（重置旧 requestId，生成新提交）。
 *
 * @returns {void}
 */
function onModifyAndResubmitTap() {
  pollCount = 0
  const task = activeTask
  if (!task || !activeBody || task.request) return
  const previous = task.submittedBody ? { ...task.submittedBody } : null
  resetTaskForResubmit(task)
  renderTask(task)
  emitOpenFeedback(task, previous)
}

/**
 * 已移除条目主动重新收录：清除旧任务关联并使用全新 requestId 打开编辑确认。
 *
 * @returns {void}
 */
function onResubmitTap() {
  pollCount = 0
  const task = activeTask
  if (!task || !activeBody || task.request) return
  resetTaskForResubmit(task)
  renderTask(task)
  emitOpenFeedback(task)
}

/**
 * 跳转查看指定知识条目详情。
 *
 * @param {string} knowledgeId 知识条目编号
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
 * 出现重复条目冲突时，带当前问题关键词跳转本租户知识库搜索。
 *
 * @returns {void}
 */
function openKnowledgeSearch() {
  const kw = String(activeTask?.submittedBody?.problem || activeBody?.problem || '').trim()
  const query = kw ? `?keyword=${encodeURIComponent(kw)}` : ''
  uni.navigateTo({ url: `${KNOWLEDGE_LIST_PATH}${query}` })
}

/**
 * 接收父面板全屏弹窗输入的字段并触发提交。
 *
 * @param {string} key 任务键
 * @param {string | Record<string, any>} input 用户输入
 * @returns {string} 校验错误信息（空字符串表示校验通过并已发起提交）
 */
function confirmFeedback(key, input) {
  if (pageHidden && editingKey === key) {
    queuedSubmission = { key, input }
    return ''
  }
  const task = activeTask
  if (
    !props.visible ||
    !props.complete ||
    !task ||
    editingKey !== key ||
    task.key !== key ||
    !activeBody ||
    task !== taskFor(activeBody) ||
    task.request ||
    (task.taskId && task.status !== 'FAILED')
  ) {
    return '报告状态已更新，请重新打开补充页面'
  }
  const edits =
    typeof input === 'string'
      ? { solution: input }
      : {
          problem: input?.problem,
          summary: input?.summary,
          customerPsychology: input?.customerPsychology,
          responseLogic: input?.responseLogic,
          taboos: input?.taboos,
          solution: input?.solution,
          explicitFields: Boolean(input?.explicitFields),
        }
  const checked = buildSupplementSubmitPayload(activeBody, edits, '')
  if (!checked.ok) return checked.message
  editingKey = null
  queuedSubmission = null
  runTask(true, checked.body)
  return ''
}

defineExpose({ confirmFeedback })

watch(
  () => [props.plan, props.issueSummary, props.visible, props.expert, props.complete],
  () => {
    syncPlan()
  },
  { immediate: true },
)

watch(
  () => [session.tenantId, session.token],
  () => {
    syncPlan()
  },
)

onHide(() => {
  pageHidden = true
  stop(true)
})

onShow(() => {
  pageHidden = false
  session.restore()
  syncPlan(true)
  if (queuedSubmission) {
    const pending = queuedSubmission
    queuedSubmission = null
    const err = confirmFeedback(pending.key, pending.input)
    if (err) {
      uni.showToast({ title: err, icon: 'none' })
    }
  }
})

onBeforeUnmount(() => {
  stop()
})
</script>

<style scoped lang="scss">
.plans {
  margin: 16rpx 0;
  padding: 22rpx 26rpx;
  border: 1rpx solid #e2e8f0;
  border-radius: 26rpx;
  background: #ffffff;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
  color: #334155;
  font-size: 27rpx;
  line-height: 1.7;
}

.plan-title {
  color: #1e293b;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.45;
}

.quote {
  display: block;
  margin-top: 8rpx;
  color: #475569;
  font-size: 25rpx;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.plan-detail {
  margin-top: 18rpx;
  padding-top: 18rpx;
  border-top: 1rpx solid #e2e8f0;
}

.plan-section + .plan-section {
  margin-top: 20rpx;
}

.label {
  display: block;
  margin-bottom: 8rpx;
  color: #1d4ed8;
  font-size: 26rpx;
  font-weight: 700;
}

.value,
.failure {
  display: block;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.core-box {
  padding: 14rpx 18rpx;
  border-radius: 12rpx;
  background: #eff6ff;
}

.knowledge-id-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 16rpx;
  padding: 10rpx 16rpx;
  border-radius: 10rpx;
  background: #f8fafc;
}

.knowledge-id {
  color: #64748b;
  font-size: 22rpx;
  word-break: break-all;
}

.knowledge-id-link {
  flex-shrink: 0;
  color: #2563eb;
  font-size: 22rpx;
  font-weight: 600;
}

.feedback-inline {
  display: block;
}

.knowledge-footer {
  margin-top: 18rpx;
  padding-top: 14rpx;
  border-top: 1rpx solid #e2e8f0;
}

.knowledge-status-wrap {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.knowledge-status {
  display: block;
  margin-top: 8rpx;
  color: #1e40af;
  font-size: 24rpx;
  line-height: 1.5;
  word-break: break-all;
}

.knowledge-status.is-deleted {
  color: #b45309;
}

.knowledge-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-top: 12rpx;
}

.knowledge-edit,
.knowledge-secondary {
  display: inline-block;
  margin: 0;
  padding: 12rpx 22rpx;
  border-radius: 12rpx;
  font-size: 25rpx;
  line-height: 1.5;
}

.knowledge-edit::after,
.knowledge-secondary::after {
  border: none;
}

.knowledge-edit {
  background: #2563eb;
  color: #ffffff;
}

.knowledge-secondary {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1rpx solid #bfdbfe;
}

.failure {
  margin-top: 8rpx;
  color: #ad3e36;
  font-size: 24rpx;
  line-height: 1.5;
}

.logic-step {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
  margin-top: 6rpx;
}

.logic-step .value {
  flex: 1;
  min-width: 0;
}

.logic-number {
  color: #2563eb;
  font-weight: 600;
}

.taboo-label {
  color: #b91c1c;
}

.solution-label {
  color: #065f46;
}

.taboo-box,
.solution-box {
  padding: 14rpx 18rpx;
  border-radius: 12rpx;
}

.taboo-box {
  background: #fef2f2;
}

.solution-box {
  background: #ecfdf5;
}

.plan-missing {
  display: block;
  margin-top: 12rpx;
  color: #64748b;
  font-size: 24rpx;
}
</style>
