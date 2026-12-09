<template>
  <view class="detail-page">
    <!-- 加载中 -->
    <view v-if="loading && !detail" class="state-card">
      <text class="state-desc">正在加载知识条目详情…</text>
    </view>

    <!-- 错误态 -->
    <view v-else-if="errorMessage && !detail" class="state-card">
      <view class="state-title">
        {{
          errorKind === 'forbidden'
            ? '暂无访问权限'
            : errorKind === 'not_found'
              ? '未找到该知识条目'
              : '加载失败'
        }}
      </view>
      <text class="state-desc">{{ errorMessage }}</text>
      <view class="state-actions">
        <button v-if="errorKind !== 'forbidden' && errorKind !== 'not_found'" class="btn-primary" @tap="loadDetail()">
          重新加载
        </button>
        <button class="btn-ghost" @tap="goBack">返回</button>
      </view>
    </view>

    <!-- 详情查看模式 -->
    <template v-else-if="detail && !editing">
      <view class="detail-header-card">
        <view class="header-title">{{ detail.problem }}</view>
        <view class="header-meta">
          <text class="meta-chip">v{{ detail.version }}</text>
          <text v-if="detail.updatedAt" class="meta-time">更新于 {{ detail.updatedAt }}</text>
        </view>
        <text class="meta-id" selectable>编号：{{ detail.knowledgeId }}</text>
      </view>

      <view class="detail-card">
        <view class="field-section">
          <view class="field-heading">核心总结</view>
          <view class="field-box summary-box">
            <text selectable>{{ detail.summary || '--' }}</text>
          </view>
        </view>

        <view class="field-section">
          <view class="field-heading">客户心理</view>
          <view class="field-box core-box">
            <text selectable>{{ detail.customerPsychology || '--' }}</text>
          </view>
        </view>

        <view class="field-section">
          <view class="field-heading">应对逻辑</view>
          <view v-if="detail.responseLogic && detail.responseLogic.length" class="logic-list">
            <view
              v-for="(step, idx) in detail.responseLogic"
              :key="idx"
              class="logic-item"
            >
              <text class="logic-index">{{ idx + 1 }}.</text>
              <text class="logic-text" selectable>{{ step }}</text>
            </view>
          </view>
          <text v-else class="field-empty">--</text>
        </view>

        <view class="field-section">
          <view class="field-heading taboo-heading">禁忌</view>
          <view class="field-box taboo-box">
            <text selectable>{{ detail.taboos || '--' }}</text>
          </view>
        </view>

        <view class="field-section">
          <view class="field-heading solution-heading">解决方案</view>
          <view class="field-box solution-box">
            <text selectable>{{ detail.solution || '--' }}</text>
          </view>
        </view>

        <view class="field-section">
          <view class="field-heading-row">
            <text class="field-heading">推荐话术</text>
            <button v-if="detail.talkTrack" class="copy-btn" @tap="copyTalkTrack">复制话术</button>
          </view>
          <view class="field-box talk-box">
            <text selectable>{{ detail.talkTrack || '--' }}</text>
          </view>
        </view>
      </view>

      <view v-if="canManage" class="bottom-bar">
        <button class="bar-btn bar-danger" :disabled="deleting" @tap="onDeleteTap">
          {{ deleting ? '删除中…' : '删除条目' }}
        </button>
        <button class="bar-btn bar-primary" :disabled="deleting" @tap="enterEditMode">
          编辑条目
        </button>
      </view>
    </template>

    <!-- 人工编辑模式 -->
    <template v-else-if="detail && editing">
      <view class="edit-banner">
        <text class="edit-banner-title">编辑知识条目</text>
        <text class="edit-banner-version">当前版本 v{{ editForm.version }}</text>
      </view>

      <view class="edit-card">
        <view class="form-group">
          <view class="form-label-row">
            <text class="form-label">问题<text class="required"> *</text></text>
            <text class="form-count">{{ editForm.problem.length }} / {{ LIMITS.problem }}</text>
          </view>
          <input
            class="form-input"
            :value="editForm.problem"
            :maxlength="LIMITS.problem"
            placeholder="必填，最多 120 字"
            @input="e => (editForm.problem = e.detail.value)"
          />
        </view>

        <view class="form-group">
          <view class="form-label-row">
            <text class="form-label">核心总结<text class="required"> *</text></text>
            <text class="form-count">{{ editForm.summary.length }} / {{ LIMITS.summary }}</text>
          </view>
          <textarea
            class="form-textarea"
            :value="editForm.summary"
            :auto-height="true"
            :maxlength="LIMITS.summary"
            placeholder="必填，最多 500 字"
            @input="e => (editForm.summary = e.detail.value)"
          />
        </view>

        <view class="form-group">
          <view class="form-label-row">
            <text class="form-label">客户心理<text class="required"> *</text></text>
            <text class="form-count">{{ editForm.customerPsychology.length }} / {{ LIMITS.customerPsychology }}</text>
          </view>
          <textarea
            class="form-textarea"
            :value="editForm.customerPsychology"
            :auto-height="true"
            :maxlength="LIMITS.customerPsychology"
            placeholder="必填，最多 500 字"
            @input="e => (editForm.customerPsychology = e.detail.value)"
          />
        </view>

        <view class="form-group">
          <view class="form-label-row">
            <text class="form-label">应对逻辑（1–6 项）<text class="required"> *</text></text>
            <text class="form-count">{{ editForm.responseLogic.length }} / {{ LIMITS.responseLogicMax }} 项</text>
          </view>
          <view
            v-for="(step, idx) in editForm.responseLogic"
            :key="idx"
            class="logic-editor-item"
          >
            <view class="logic-editor-head">
              <text class="logic-editor-title">步骤 {{ idx + 1 }}</text>
              <view class="logic-editor-right">
                <text class="form-count">{{ step.length }} / {{ LIMITS.responseLogicItem }}</text>
                <button
                  v-if="editForm.responseLogic.length > LIMITS.responseLogicMin"
                  class="logic-remove-btn"
                  @tap="removeLogicStep(idx)"
                >
                  移除
                </button>
              </view>
            </view>
            <textarea
              class="form-textarea form-textarea-sm"
              :value="step"
              :auto-height="true"
              :maxlength="LIMITS.responseLogicItem"
              placeholder="每项非空且最多 250 字"
              @input="e => updateLogicStep(idx, e.detail.value)"
            />
          </view>
          <button
            v-if="editForm.responseLogic.length < LIMITS.responseLogicMax"
            class="add-step-btn"
            @tap="addLogicStep"
          >
            + 添加应对逻辑步骤
          </button>
        </view>

        <view class="form-group">
          <view class="form-label-row">
            <text class="form-label">禁忌<text class="required"> *</text></text>
            <text class="form-count">{{ editForm.taboos.length }} / {{ LIMITS.taboos }}</text>
          </view>
          <textarea
            class="form-textarea"
            :value="editForm.taboos"
            :auto-height="true"
            :maxlength="LIMITS.taboos"
            placeholder="必填，最多 500 字"
            @input="e => (editForm.taboos = e.detail.value)"
          />
        </view>

        <view class="form-group">
          <view class="form-label-row">
            <text class="form-label">解决方案<text class="required"> *</text></text>
            <text class="form-count">{{ editForm.solution.length }} / {{ LIMITS.solution }}</text>
          </view>
          <textarea
            class="form-textarea form-textarea-lg"
            :value="editForm.solution"
            :auto-height="true"
            :maxlength="LIMITS.solution"
            placeholder="必填，最多 2,000 字"
            @input="e => (editForm.solution = e.detail.value)"
          />
        </view>

        <view class="form-group">
          <view class="form-label-row">
            <text class="form-label">推荐话术<text class="required"> *</text></text>
            <text class="form-count">{{ editForm.talkTrack.length }} / {{ LIMITS.talkTrack }}</text>
          </view>
          <textarea
            class="form-textarea form-textarea-lg"
            :value="editForm.talkTrack"
            :auto-height="true"
            :maxlength="LIMITS.talkTrack"
            placeholder="必填，最多 1,000 字"
            @input="e => (editForm.talkTrack = e.detail.value)"
          />
        </view>

        <view v-if="formError" class="form-error">{{ formError }}</view>
      </view>

      <view class="bottom-bar">
        <button class="bar-btn bar-ghost" :disabled="saving" @tap="cancelEditMode">取消</button>
        <button class="bar-btn bar-primary" :disabled="saving" @tap="onSaveTap">
          {{ saving ? '保存中…' : '保存修改' }}
        </button>
      </view>
    </template>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, reactive, ref } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import {
  deleteKnowledgeEntry,
  getKnowledgeEntryDetail,
  KNOWLEDGE_CONFLICT,
  KNOWLEDGE_ERROR_KIND,
  KNOWLEDGE_LIMITS,
  toKnowledgeIdString,
  updateKnowledgeEntry,
  validateKnowledgeEntryForm,
} from '../../../../api/salesKnowledge.js'
import { useSessionStore } from '../../../../stores/session.js'

const LIMITS = KNOWLEDGE_LIMITS
const instance = getCurrentInstance()
const session = useSessionStore()

const knowledgeId = ref('')
const detail = ref(null)
const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const editing = ref(false)
const errorMessage = ref('')
const errorKind = ref('')
const formError = ref('')

const editForm = reactive({
  version: 0,
  problem: '',
  summary: '',
  customerPsychology: '',
  responseLogic: [''],
  taboos: '',
  solution: '',
  talkTrack: '',
})

let activeRequest = null
let requestSeq = 0
let loadedSessionKey = ''

const canManage = computed(() => session.canManageSalesKnowledge)

/**
 * 当前租户与登录态唯一键。
 *
 * @returns {string} 会话租户标识
 */
function currentSessionKey() {
  return JSON.stringify([session.tenantId, session.userId, session.token])
}

/**
 * 取消在途详情/更新/删除请求。
 *
 * @returns {void}
 */
function abortActiveRequest() {
  if (activeRequest) {
    activeRequest.abort?.()
    activeRequest = null
  }
}

/**
 * 通知来源列表页刷新数据。
 *
 * @returns {void}
 */
function notifyListRefresh() {
  const channel = instance?.proxy?.getOpenerEventChannel?.()
  if (channel && typeof channel.emit === 'function') {
    channel.emit('refresh')
  }
}

/**
 * 将详情数据同步至编辑表单。
 *
 * @param {Record<string, any>} data 知识条目详情
 * @returns {void}
 */
function syncFormFromDetail(data) {
  if (!data) return
  editForm.version = Number(data.version || 0)
  editForm.problem = data.problem || ''
  editForm.summary = data.summary || ''
  editForm.customerPsychology = data.customerPsychology || ''
  editForm.responseLogic =
    Array.isArray(data.responseLogic) && data.responseLogic.length
      ? data.responseLogic.slice()
      : ['']
  editForm.taboos = data.taboos || ''
  editForm.solution = data.solution || ''
  editForm.talkTrack = data.talkTrack || ''
  formError.value = ''
}

/**
 * 拉取知识条目完整七字段详情。
 *
 * @param {{ syncEdit?: boolean }} [options={}] 加载选项
 * @returns {Promise<void>}
 */
async function loadDetail({ syncEdit = false } = {}) {
  const id = toKnowledgeIdString(knowledgeId.value)
  if (!id) {
    errorMessage.value = '缺少知识条目编号'
    errorKind.value = KNOWLEDGE_ERROR_KIND.VALIDATION
    return
  }
  abortActiveRequest()
  requestSeq += 1
  const seq = requestSeq
  loading.value = true
  errorMessage.value = ''
  errorKind.value = ''

  const req = getKnowledgeEntryDetail(id)
  activeRequest = req

  try {
    const data = await req
    if (seq !== requestSeq) return
    loadedSessionKey = currentSessionKey()
    detail.value = data
    if (syncEdit) syncFormFromDetail(data)
  } catch (err) {
    if (seq !== requestSeq) return
    if (err?.kind === KNOWLEDGE_ERROR_KIND.AUTH) return
    errorKind.value = err?.kind || ''
    errorMessage.value = err?.message || '读取知识条目详情失败'
    detail.value = null
    editing.value = false
  } finally {
    if (seq === requestSeq) {
      activeRequest = null
      loading.value = false
    }
  }
}

/**
 * 进入人工编辑模式。
 *
 * @returns {void}
 */
function enterEditMode() {
  if (!detail.value || !canManage.value) return
  syncFormFromDetail(detail.value)
  editing.value = true
}

/**
 * 退出编辑模式并丢弃未保存修改。
 *
 * @returns {void}
 */
function cancelEditMode() {
  editing.value = false
  formError.value = ''
}

/**
 * 更新指定下标的应对逻辑步骤。
 *
 * @param {number} idx 步骤索引
 * @param {string} val 输入值
 * @returns {void}
 */
function updateLogicStep(idx, val) {
  editForm.responseLogic[idx] = val ?? ''
  formError.value = ''
}

/**
 * 新增一条应对逻辑步骤（最多 6 条）。
 *
 * @returns {void}
 */
function addLogicStep() {
  if (editForm.responseLogic.length >= LIMITS.responseLogicMax) return
  editForm.responseLogic.push('')
}

/**
 * 移除指定应对逻辑步骤（至少保留 1 条）。
 *
 * @param {number} idx 步骤索引
 * @returns {void}
 */
function removeLogicStep(idx) {
  if (editForm.responseLogic.length <= LIMITS.responseLogicMin) return
  editForm.responseLogic.splice(idx, 1)
}

/**
 * 提交修改后的全部七字段与当前 version，冲突时自动重新加载最新详情。
 *
 * @returns {Promise<void>}
 */
async function onSaveTap() {
  if (saving.value || !detail.value) return
  const checked = validateKnowledgeEntryForm(editForm, { requireVersion: true })
  if (!checked.ok) {
    formError.value = checked.message
    uni.showToast({ title: checked.message, icon: 'none' })
    return
  }

  formError.value = ''
  saving.value = true
  try {
    const req = updateKnowledgeEntry(knowledgeId.value, checked.payload)
    activeRequest = req
    const updated = await req
    activeRequest = null
    detail.value = updated
    editing.value = false
    notifyListRefresh()
    uni.showToast({ title: '保存成功', icon: 'success' })
  } catch (err) {
    activeRequest = null
    if (err?.kind === KNOWLEDGE_ERROR_KIND.AUTH) return
    if (err?.conflict === KNOWLEDGE_CONFLICT.VERSION_CONFLICT) {
      uni.showToast({ title: '内容已被更新，已为你重新加载最新详情', icon: 'none', duration: 2200 })
      await loadDetail({ syncEdit: true })
      return
    }
    const msg = err?.message || '保存失败，请稍后重试'
    formError.value = msg
    uni.showToast({ title: msg, icon: 'none', duration: 2200 })
  } finally {
    saving.value = false
  }
}

/**
 * 弹窗确认后删除当前知识条目，版本冲突时自动重拉最新详情。
 *
 * @returns {void}
 */
function onDeleteTap() {
  if (deleting.value || !detail.value || !canManage.value) return
  uni.showModal({
    title: '删除知识条目',
    content: '确定删除该条专家知识吗？删除后将不再被 AI 专家分析引用。',
    confirmColor: '#dc2626',
    success: async res => {
      if (!res.confirm) return
      deleting.value = true
      try {
        const req = deleteKnowledgeEntry(knowledgeId.value, detail.value.version)
        activeRequest = req
        await req
        activeRequest = null
        notifyListRefresh()
        uni.showToast({ title: '删除成功', icon: 'success' })
        setTimeout(() => {
          uni.navigateBack({ delta: 1 })
        }, 400)
      } catch (err) {
        activeRequest = null
        if (err?.kind === KNOWLEDGE_ERROR_KIND.AUTH) return
        if (err?.conflict === KNOWLEDGE_CONFLICT.VERSION_CONFLICT) {
          uni.showToast({ title: '条目版本已变化，已为你刷新最新内容', icon: 'none', duration: 2200 })
          await loadDetail()
          return
        }
        uni.showToast({ title: err?.message || '删除失败，请稍后重试', icon: 'none', duration: 2200 })
      } finally {
        deleting.value = false
      }
    },
  })
}

/**
 * 一键复制推荐话术。
 *
 * @returns {void}
 */
function copyTalkTrack() {
  const text = detail.value?.talkTrack
  if (!text) return
  uni.setClipboardData({
    data: text,
    success() {
      uni.showToast({ title: '话术已复制', icon: 'none' })
    },
  })
}

/**
 * 返回上一页。
 *
 * @returns {void}
 */
function goBack() {
  uni.navigateBack({ delta: 1 })
}

onLoad((options = {}) => {
  session.restore()
  const rawId = options.knowledgeId || options.id || ''
  let decoded = ''
  try {
    decoded = decodeURIComponent(String(rawId))
  } catch {
    decoded = String(rawId)
  }
  knowledgeId.value = toKnowledgeIdString(decoded)
  loadDetail()
})

onShow(() => {
  session.restore()
  const key = currentSessionKey()
  if (loadedSessionKey && key !== loadedSessionKey) {
    editing.value = false
    detail.value = null
    loadDetail()
  }
})

onUnload(() => {
  abortActiveRequest()
})
</script>

<style scoped lang="scss">
.detail-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24rpx 28rpx calc(170rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, #f0f6ff 0%, #f8fafc 45%, #f1f5f9 100%);
  color: #1e293b;
}

.state-card {
  margin-top: 32rpx;
  padding: 56rpx 32rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  text-align: center;
}

.state-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1e293b;
}

.state-desc {
  display: block;
  margin-top: 14rpx;
  color: #64748b;
  font-size: 25rpx;
  line-height: 1.6;
}

.state-actions {
  display: flex;
  justify-content: center;
  gap: 16rpx;
  margin-top: 28rpx;
}

.btn-primary,
.btn-ghost,
.copy-btn,
.bar-btn,
.logic-remove-btn,
.add-step-btn {
  margin: 0;
}

.btn-primary::after,
.btn-ghost::after,
.copy-btn::after,
.bar-btn::after,
.logic-remove-btn::after,
.add-step-btn::after {
  border: none;
}

.btn-primary {
  padding: 14rpx 34rpx;
  border-radius: 999rpx;
  background: #2563eb;
  color: #ffffff;
  font-size: 25rpx;
  line-height: 1.4;
}

.btn-ghost {
  padding: 14rpx 34rpx;
  border-radius: 999rpx;
  background: #e2e8f0;
  color: #334155;
  font-size: 25rpx;
  line-height: 1.4;
}

.detail-header-card {
  padding: 28rpx;
  border-radius: 26rpx;
  background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 65%, #0284c7 100%);
  color: #ffffff;
  box-shadow: 0 12rpx 28rpx rgba(37, 99, 235, 0.2);
}

.header-title {
  font-size: 34rpx;
  font-weight: 700;
  line-height: 1.45;
  word-break: break-word;
}

.header-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-top: 16rpx;
}

.meta-chip {
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.2);
  font-size: 22rpx;
  font-weight: 600;
}

.meta-time {
  font-size: 23rpx;
  color: rgba(255, 255, 255, 0.9);
}

.meta-id {
  display: block;
  margin-top: 12rpx;
  font-size: 21rpx;
  color: rgba(255, 255, 255, 0.78);
  word-break: break-all;
}

.detail-card {
  margin-top: 20rpx;
  padding: 28rpx;
  border-radius: 26rpx;
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  box-shadow: 0 4rpx 14rpx rgba(15, 23, 42, 0.03);
}

.field-section + .field-section {
  margin-top: 26rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #f1f5f9;
}

.field-heading-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.field-heading-row .field-heading {
  margin-bottom: 0;
}

.field-heading {
  margin-bottom: 10rpx;
  color: #1d4ed8;
  font-size: 26rpx;
  font-weight: 700;
}

.taboo-heading {
  color: #b91c1c;
}

.solution-heading {
  color: #065f46;
}

.field-box {
  padding: 18rpx 20rpx;
  border-radius: 14rpx;
  font-size: 27rpx;
  line-height: 1.7;
  color: #1e293b;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.summary-box {
  background: #f8fafc;
  border: 1rpx solid #e2e8f0;
}

.core-box {
  background: #eff6ff;
}

.taboo-box {
  background: #fef2f2;
  color: #7f1d1d;
}

.solution-box {
  background: #ecfdf5;
  color: #064e3b;
}

.talk-box {
  background: #f8fafc;
  border-left: 6rpx solid #2563eb;
}

.logic-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.logic-item {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
  padding: 12rpx 16rpx;
  border-radius: 12rpx;
  background: #f8fafc;
  font-size: 27rpx;
  line-height: 1.65;
}

.logic-index {
  flex-shrink: 0;
  color: #2563eb;
  font-weight: 700;
}

.logic-text {
  flex: 1;
  min-width: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.field-empty {
  color: #94a3b8;
  font-size: 25rpx;
}

.copy-btn {
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  background: #eff6ff;
  color: #2563eb;
  font-size: 23rpx;
  font-weight: 600;
  line-height: 1.4;
}

/* 编辑态样式 */
.edit-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  border-radius: 20rpx;
  background: #eff6ff;
  border: 1rpx solid #bfdbfe;
}

.edit-banner-title {
  font-size: 29rpx;
  font-weight: 700;
  color: #1e40af;
}

.edit-banner-version {
  font-size: 23rpx;
  color: #2563eb;
  font-weight: 600;
}

.edit-card {
  margin-top: 20rpx;
  padding: 28rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
}

.form-group + .form-group {
  margin-top: 24rpx;
}

.form-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.form-label {
  font-size: 26rpx;
  font-weight: 700;
  color: #1e293b;
}

.required {
  color: #dc2626;
}

.form-count {
  font-size: 22rpx;
  color: #94a3b8;
}

.form-input {
  width: 100%;
  height: 82rpx;
  box-sizing: border-box;
  padding: 0 20rpx;
  border: 1rpx solid #cbd5e1;
  border-radius: 14rpx;
  background: #f8fafc;
  font-size: 27rpx;
  color: #0f172a;
}

.form-textarea {
  width: 100%;
  min-height: 140rpx;
  box-sizing: border-box;
  padding: 18rpx 20rpx;
  border: 1rpx solid #cbd5e1;
  border-radius: 14rpx;
  background: #f8fafc;
  font-size: 27rpx;
  line-height: 1.55;
  color: #0f172a;
}

.form-textarea-sm {
  min-height: 104rpx;
}

.form-textarea-lg {
  min-height: 176rpx;
}

.logic-editor-item {
  margin-bottom: 16rpx;
  padding: 16rpx;
  border-radius: 16rpx;
  background: #f8fafc;
  border: 1rpx solid #e2e8f0;
}

.logic-editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.logic-editor-title {
  font-size: 24rpx;
  font-weight: 600;
  color: #334155;
}

.logic-editor-right {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.logic-remove-btn {
  padding: 4rpx 14rpx;
  border-radius: 8rpx;
  background: #fee2e2;
  color: #b91c1c;
  font-size: 22rpx;
  line-height: 1.4;
}

.add-step-btn {
  width: 100%;
  height: 76rpx;
  line-height: 76rpx;
  border-radius: 14rpx;
  background: #eff6ff;
  border: 1rpx dashed #93c5fd;
  color: #1d4ed8;
  font-size: 25rpx;
  font-weight: 600;
}

.form-error {
  margin-top: 20rpx;
  padding: 14rpx 18rpx;
  border-radius: 12rpx;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 24rpx;
  line-height: 1.5;
}

/* 底部操作栏 */
.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  display: flex;
  gap: 20rpx;
  padding: 20rpx 28rpx calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  border-top: 1rpx solid #e2e8f0;
  box-shadow: 0 -8rpx 24rpx rgba(15, 23, 42, 0.05);
}

.bar-btn {
  flex: 1;
  height: 84rpx;
  line-height: 84rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.bar-primary {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  color: #ffffff;
}

.bar-danger {
  background: #fef2f2;
  border: 1rpx solid #fecaca;
  color: #dc2626;
}

.bar-ghost {
  background: #f1f5f9;
  color: #475569;
}
</style>
