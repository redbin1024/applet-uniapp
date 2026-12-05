<template>
  <view class="summary-editor">
    <view class="summary-editor-head">
      <text class="summary-label">
        核心问题总结<text v-if="required || content" class="summary-required"> *</text>
      </text>
      <button
        v-if="aiEnabled"
        class="summary-draft"
        :disabled="disabled || drafting || !content"
        @tap="onDraft"
      >
        {{ drafting ? '起草中…' : 'AI 起草总结' }}
      </button>
    </view>

    <view v-if="generatedDraft && value === generatedDraft" class="summary-generated-label">
      <AiGeneratedLabel />
    </view>

    <textarea
      class="summary-input"
      :value="value"
      :disabled="disabled"
      maxlength="500"
      placeholder="填写本次跟进需要解决的问题"
      @input="onSummaryInput"
      @focus="onSummaryFocus"
      @blur="onSummaryBlur"
    />

    <text v-if="draftError" class="summary-error">{{ draftError }}</text>
  </view>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { draftIssueSummary } from '../api/supplementTasks.js'
import AiGeneratedLabel from './AiGeneratedLabel.vue'

const props = defineProps({
  content: { type: String, default: '' },
  value: { type: String, default: '' },
  contextKey: { type: String, default: '' },
  aiEnabled: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['change', 'editing', 'complete'])

const drafting = ref(false)
const draftError = ref('')
const generatedDraft = ref('')
let draftRequest = null

/**
 * 取消进行中的 AI 起草请求并重置状态。
 *
 * @param {boolean} [render=true] 是否更新界面加载与错误状态
 * @returns {void}
 */
function cancelDraft(render = true) {
  const req = draftRequest
  draftRequest = null
  req?.abort?.()
  if (render && (drafting.value || draftError.value)) {
    drafting.value = false
    draftError.value = ''
  }
}

watch(
  () => [props.content, props.value, props.contextKey, props.aiEnabled, props.disabled],
  () => {
    cancelDraft()
  },
)

watch(
  () => props.contextKey,
  () => {
    if (generatedDraft.value) generatedDraft.value = ''
  },
)

onBeforeUnmount(() => {
  cancelDraft(false)
})

/**
 * 响应核心问题总结输入变更。
 *
 * @param {any} event 输入事件对象
 * @returns {void}
 */
function onSummaryInput(event) {
  cancelDraft()
  if (generatedDraft.value) generatedDraft.value = ''
  const nextVal = event?.detail?.value ?? ''
  emit('change', { detail: { value: nextVal } })
}

/**
 * 输入框获焦时通知父页面进入编辑态。
 *
 * @returns {void}
 */
function onSummaryFocus() {
  emit('editing')
}

/**
 * 输入框失焦时在满足条件时触发完成事件。
 *
 * @param {any} event 失焦事件对象
 * @returns {void}
 */
function onSummaryBlur(event) {
  if (!draftRequest) {
    completeSummary(event?.detail?.value ?? '')
  }
}

/**
 * 在总结非空且启用 AI 时派发 complete 事件。
 *
 * @param {string} val 当前总结文本
 * @returns {void}
 */
function completeSummary(val) {
  if (props.aiEnabled && !props.disabled && typeof val === 'string' && val.trim()) {
    emit('complete', { detail: { value: val, contextKey: props.contextKey } })
  }
}

/**
 * 调用 AI 根据跟进原文起草核心问题总结。
 *
 * @returns {Promise<void>}
 */
async function onDraft() {
  const snapshotContent = props.content
  const snapshotValue = props.value
  const snapshotContext = props.contextKey
  if (!props.aiEnabled || props.disabled || !snapshotContent.trim() || draftRequest) return

  emit('editing')
  const req = draftIssueSummary(snapshotContent)
  draftRequest = req
  drafting.value = true
  draftError.value = ''
  try {
    const draft = await req
    if (
      draftRequest !== req ||
      props.content !== snapshotContent ||
      props.value !== snapshotValue ||
      props.contextKey !== snapshotContext
    ) {
      return
    }
    generatedDraft.value = draft
    emit('change', { detail: { value: draft } })
    completeSummary(draft)
  } catch (err) {
    if (draftRequest === req) {
      draftError.value = err?.message || '起草失败，请手动填写'
    }
  } finally {
    if (draftRequest === req) {
      draftRequest = null
      drafting.value = false
    }
  }
}
</script>

<style scoped lang="scss">
.summary-editor {
  margin: 20rpx 0 0;
}

.summary-editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.summary-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #253553;
}

.summary-draft {
  margin: 0;
  background: #ecf2ff;
  color: #3159ae;
  border-radius: 12rpx;
  padding: 8rpx 18rpx;
  font-size: 24rpx;
  line-height: 1.5;
}

.summary-draft[disabled] {
  color: #687790;
}

.summary-draft::after {
  border: none;
}

.summary-input {
  width: 100%;
  height: 156rpx;
  padding: 16rpx;
  box-sizing: border-box;
  border: 1rpx solid #d5dfef;
  border-radius: 14rpx;
  background: #ffffff;
  color: #243650;
  font-size: 26rpx;
  line-height: 1.5;
}

.summary-error {
  display: block;
  margin-top: 10rpx;
  color: #ad3e36;
  font-size: 23rpx;
}

.summary-required {
  color: #ad3e36;
}

.summary-generated-label {
  margin-bottom: 12rpx;
}
</style>
