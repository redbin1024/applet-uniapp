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
        <text v-if="plan.knowledgeId" class="knowledge-id">知识编号 {{ plan.knowledgeId }}</text>
      </view>
    </template>

    <view v-if="expert && complete && (eligible || message)" class="knowledge-footer">
      <view v-if="status === 'SUCCEEDED' && entry" class="knowledge-status">
        {{ entry.alreadyExists ? '已收录' : '整理完成' }} · {{ entry.title }} {{ entry.knowledgeId }}
      </view>
      <view v-else-if="status === 'PENDING' || status === 'PROCESSING'" class="knowledge-status">
        {{ status === 'PENDING' ? '反馈已提交' : '知识库正在整理' }}
      </view>
      <text v-if="message || status === 'FAILED'" class="failure">{{ message || '整理失败' }}</text>
      <button
        v-if="eligible && status !== 'SUCCEEDED' && (!hasTask || message || status === 'FAILED')"
        class="knowledge-edit"
        :disabled="busy"
        @tap="onTaskTap"
      >
        {{
          busy
            ? '处理中…'
            : status === 'FAILED'
              ? '重试反馈'
              : hasTask
                ? '继续查询'
                : '补充知识库'
        }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import { advanceSupplementTask, payloadOf, taskFor } from '../api/supplementTasks.js'

const props = defineProps({
  plan: { type: Object, default: null },
  expert: { type: Boolean, default: false },
  complete: { type: Boolean, default: false },
  visible: { type: Boolean, default: false },
  feedbackOnly: { type: Boolean, default: false },
  missingDetails: { type: Boolean, default: false },
})

const emit = defineEmits(['openfeedback', 'dismissfeedback'])

const eligible = ref(false)
const status = ref('')
const message = ref('')
const entry = ref(null)
const busy = ref(false)
const hasTask = ref(false)

let pageHidden = false
let editingKey = null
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

/**
 * 停止轮询并清理当前任务编辑态。
 *
 * @returns {void}
 */
function stop() {
  if (editingKey) {
    editingKey = null
    emit('dismissfeedback')
  }
  clearTimeout(timer)
  activeTask = null
}

/**
 * 将任务状态同步到视图，并在待处理状态下开启定时轮询。
 *
 * @param {Record<string, any>} task 任务对象
 * @returns {void}
 */
function renderTask(task) {
  if (task !== activeTask) return
  clearTimeout(timer)
  status.value = task.status
  hasTask.value = Boolean(task.taskId)
  message.value = task.message
  entry.value = task.result
  busy.value = Boolean(task.request)
  if (!task.message && !task.request && ['PENDING', 'PROCESSING'].includes(task.status)) {
    if (pollCount >= 30) {
      message.value = '整理仍在进行，可稍后继续查询'
      return
    }
    timer = setTimeout(() => runTask(false), 2000)
  }
}

/**
 * 提交或轮询当前方案的知识库补充任务。
 *
 * @param {boolean} submit true 为提交，false 为查询
 * @param {string} [actionText] 用户补充的处理办法
 * @returns {Promise<void>}
 */
async function runTask(submit, actionText) {
  const task = activeTask
  if (!task || !activeBody || task !== taskFor(activeBody) || task.request) return
  pollCount = submit ? 0 : pollCount + 1
  busy.value = true
  const payload = submit ? { ...activeBody, action: actionText } : activeBody
  await advanceSupplementTask(task, payload, submit)
  renderTask(task)
}

/**
 * 根据当前方案和可见状态初始化知识库补充任务。
 *
 * @returns {void}
 */
function syncPlan() {
  stop()
  let body = null
  let errMsg = ''
  if (props.visible && props.expert && props.complete && !pageHidden) {
    try {
      body = payloadOf(props.plan, { allowMissingAction: true, allowMissingEvidence: true })
    } catch (err) {
      errMsg = err?.message || ''
    }
  }
  activeBody = body
  pollCount = 0
  eligible.value = Boolean(body)
  status.value = ''
  hasTask.value = false
  entry.value = null
  busy.value = false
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
 * 点击补充知识库/重试/继续查询按钮。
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
  editingKey = task.key
  emit('openfeedback', {
    detail: { key: task.key, title: activeBody.title },
  })
}

/**
 * 接收父面板弹窗输入的补充处理办法并触发提交。
 *
 * @param {string} key 任务键
 * @param {string} text 用户填写的补充建议
 * @returns {string} 校验错误信息（空字符串表示成功）
 */
function confirmFeedback(key, text) {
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
    return '报告状态已更新，请重新打开反馈'
  }
  const action = String(text || '').trim()
  if (!action || action.length > 2000) return '请填写 1 至 2000 字的处理办法'
  editingKey = null
  runTask(true, action)
  return ''
}

defineExpose({ confirmFeedback })

watch(
  () => [props.plan, props.visible, props.expert, props.complete],
  () => {
    syncPlan()
  },
  { immediate: true },
)

onHide(() => {
  pageHidden = true
  stop()
})

onShow(() => {
  pageHidden = false
  syncPlan()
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

.knowledge-id {
  display: block;
  margin-top: 16rpx;
  color: #64748b;
  font-size: 22rpx;
}

.feedback-inline {
  display: block;
}

.knowledge-footer {
  margin-top: 18rpx;
  padding-top: 14rpx;
  border-top: 1rpx solid #e2e8f0;
}

.knowledge-status {
  display: block;
  margin-top: 8rpx;
  color: #334569;
  font-size: 24rpx;
  line-height: 1.5;
}

.knowledge-edit {
  display: inline-block;
  margin: 14rpx 0 0;
  padding: 12rpx 22rpx;
  border-radius: 12rpx;
  background: #2563eb;
  color: #ffffff;
  font-size: 25rpx;
  line-height: 1.5;
}

.failure {
  color: #ad3e36;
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
