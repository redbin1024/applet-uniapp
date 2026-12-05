<template>
  <view class="assistant-root">
    <!-- 悬浮 AI 猫头按钮 -->
    <button
      v-if="!expanded"
      class="assistant-launcher"
      aria-label="打开 AI 经营助手"
      @tap="onLauncherTap"
    >
      <view class="launcher-float">
        <image class="launcher-cat" src="/static/images/dingdang-avatar.png" mode="aspectFit" />
      </view>
      <view class="launcher-tag">
        <text>叮当猫</text>
      </view>
    </button>

    <!-- 全屏对话面板 -->
    <view v-if="expanded" class="assistant-panel" @tap.stop @touchmove.stop.prevent>
      <view
        class="assistant-header"
        :style="{ paddingTop: headerTop + 'px', paddingRight: capsuleReserve + 'px' }"
      >
        <view class="header-inner">
          <view class="header-identity">
            <image class="header-cat" src="/static/images/dingdang-avatar.png" mode="aspectFit" />
            <text class="header-title">小叮当</text>
          </view>
          <button class="header-btn" aria-label="退出" @tap="onCloseTap">退出</button>
        </view>
      </view>

      <scroll-view
        class="message-list"
        scroll-y
        :scroll-with-animation="scrollWithAnimation"
        :scroll-into-view="scrollIntoView"
      >
        <view v-if="!messages.length && !loadingHistory" class="welcome-card">
          <view class="welcome-title">你好，我是小叮当</view>
          <view class="welcome-desc">
            我可以帮你查询经营数据、录入客户资料、分析渠道表现。试试下面的快捷提问，或直接告诉我需求。
          </view>
        </view>

        <view v-if="loadingHistory" class="loading-state">
          <view class="loading-spinner"></view>
          <text>正在准备会话…</text>
        </view>

        <view
          v-for="item in messages"
          :key="item.id"
          class="message-row"
          :class="{ 'message-row-user': item.role === 'user' }"
        >
          <template v-if="item.role === 'assistant'">
            <view class="message-avatar">
              <image class="msg-cat" src="/static/images/dingdang-avatar.png" mode="aspectFit" />
            </view>
            <view class="message-bubble assistant-bubble">
              <view v-if="item.content" class="generated-message-label">
                <AiGeneratedLabel />
              </view>
              <text class="message-text">{{ item.content }}</text>
              <view v-if="item.streaming && !item.content" class="thinking-hint">
                <text class="thinking-label">正在思考中</text>
                <view class="typing-dots">
                  <view></view>
                  <view></view>
                  <view></view>
                </view>
              </view>
            </view>
          </template>

          <template v-else-if="item.role === 'user'">
            <view class="message-bubble user-bubble">
              <text class="message-text">{{ item.content }}</text>
            </view>
          </template>

          <template v-else>
            <view class="action-card">
              <view class="generated-message-label"><AiGeneratedLabel /></view>
              <view class="action-card-head">
                <view class="action-icon">
                  <view class="icon-asset icon-useradd"></view>
                </view>
                <view class="action-heading">
                  <view class="action-title">{{ item.title }}</view>
                  <view class="action-description">{{ item.description }}</view>
                </view>
              </view>
              <view class="action-preview">
                <view v-for="preview in item.previewItems" :key="preview.key" class="preview-row">
                  <text class="preview-label">{{ preview.label }}</text>
                  <text class="preview-value">{{ preview.value }}</text>
                </view>
              </view>
              <view v-if="item.status !== 'PENDING'" class="action-result">
                {{ item.status === 'EXECUTED' ? item.resultMessage || '已执行' : '已取消' }}
              </view>
              <view v-if="item.status === 'PENDING'" class="action-buttons">
                <button
                  class="action-button secondary-button"
                  :loading="actionBusyId === item.actionId"
                  :disabled="Boolean(actionBusyId)"
                  @tap="handleAction(item.actionId, 'cancel')"
                >
                  取消
                </button>
                <button
                  class="action-button primary-button"
                  :loading="actionBusyId === item.actionId"
                  :disabled="Boolean(actionBusyId)"
                  @tap="handleAction(item.actionId, 'confirm')"
                >
                  确认录入
                </button>
              </view>
            </view>
          </template>
        </view>
        <view :id="scrollIntoView" class="scroll-anchor"></view>
      </scroll-view>

      <scroll-view class="suggestion-list" scroll-x enhanced :show-scrollbar="false">
        <view class="suggestion-track">
          <button
            v-for="text in suggestions"
            :key="text"
            class="suggestion-chip"
            :disabled="sending"
            @tap="onSuggestionTap(text)"
          >
            {{ text }}
          </button>
        </view>
      </scroll-view>

      <view class="composer">
        <textarea
          v-model="inputValue"
          class="composer-input"
          placeholder="输入问题，例如“总结本月经营情况”"
          placeholder-class="composer-placeholder"
          auto-height
          maxlength="4000"
          :disabled="sending"
          confirm-type="send"
          @confirm="onSendTap"
        />
        <button
          class="send-button"
          :class="{ 'send-button-active': inputValue && !sending }"
          :disabled="!inputValue || sending"
          :loading="sending"
          aria-label="发送"
          @tap="onSendTap"
        >
          <view v-if="!sending" class="icon-asset icon-send"></view>
        </button>
      </view>
      <view class="assistant-footnote">AI 内容仅供经营参考，写入操作需由你确认</view>
    </view>

    <page-container
      :show="expanded"
      :overlay="false"
      position="bottom"
      :close-on-slide-down="false"
      @beforeleave="onBackClose"
    />
  </view>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as assistantApi from '../api/aiAssistant.js'
import AiGeneratedLabel from './AiGeneratedLabel.vue'

const SUGGESTIONS = [
  '总结本月经营情况',
  '今天新增了多少客资？',
  '分析本月渠道表现',
  '帮我录入一条新客资',
]

const PREVIEW_LABELS = {
  name: '客户姓名',
  tel: '联系方式',
  source: '客户来源',
  dueDate: '预产期',
  intentLevel: '意向度',
  notes: '备注',
  follower: '跟进销售',
}

const expanded = ref(false)
const loadingHistory = ref(false)
const sending = ref(false)
const inputValue = ref('')
const conversationId = ref('')
const messages = ref([])
const suggestions = SUGGESTIONS
const scrollIntoView = ref('')
const scrollWithAnimation = ref(true)
const actionBusyId = ref('')
const headerTop = ref(48)
const capsuleReserve = ref(100)

let streamTask = null
let conversationReady = null

/**
 * 生成唯一消息 ID。
 *
 * @param {string} prefix ID 前缀
 * @returns {string} 唯一标识
 */
function messageId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`
}

/**
 * 将助手 Markdown 文本清理为适合小程序纯文本气泡展示的格式。
 *
 * @param {string} content 原始文本
 * @returns {string} 格式化后的文案
 */
function formatAssistantContent(content) {
  if (!content) return ''
  const lines = content.replace(/\*\*([^*]+)\*\*/g, '$1').split('\n')
  return lines
    .filter((line) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(line))
    .map((line) => {
      const withoutHeading = line.replace(/^\s*#{1,6}\s*/, '')
      const trimmed = withoutHeading.trim()
      if (/^\|.*\|$/.test(trimmed)) {
        const cells = trimmed
          .split('|')
          .map((cell) => cell.trim())
          .filter(Boolean)
        if (cells.length === 2) {
          return cells[0] === '字段' && cells[1] === '内容' ? '' : `${cells[0]}：${cells[1]}`
        }
      }
      return withoutHeading.replace(/^(\s*)[-*]\s+/, '$1• ')
    })
    .filter((line, index, values) => line || index === 0 || values[index - 1])
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * 计算全屏头部状态栏与右上角微信胶囊的避让尺寸。
 *
 * @returns {void}
 */
function calculateHeaderTop() {
  let top = 48
  let reserve = 100
  try {
    const sysInfo = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    top = (sysInfo.statusBarHeight || 24) + 4
    const capsule = uni.getMenuButtonBoundingClientRect?.()
    if (capsule && capsule.bottom) {
      top = capsule.top
      reserve = sysInfo.windowWidth - capsule.left + 16
    }
  } catch (err) {
    console.warn('[ai-assistant] 计算头部安全区失败:', err)
  }
  headerTop.value = top
  capsuleReserve.value = reserve
}

/**
 * 滚动消息列表至最新底部锚点。
 *
 * @param {boolean} [animated=true] 是否启用平滑滚动动画
 * @returns {void}
 */
function scrollToBottom(animated = true) {
  scrollWithAnimation.value = animated
  scrollIntoView.value = `message_anchor_${Date.now()}`
}

/**
 * 统一展示异常轻提示。
 *
 * @param {any} error 异常对象
 * @returns {void}
 */
function showError(error) {
  console.error('[ai-assistant]', error)
  uni.showToast({
    title: error?.message || '操作失败，请稍后重试',
    icon: 'none',
    duration: 2500,
  })
}

/**
 * 拉取指定会话的历史消息记录。
 *
 * @param {string} targetConvId 会话 ID
 * @returns {Promise<void>}
 */
async function loadMessages(targetConvId) {
  loadingHistory.value = true
  try {
    const page = await assistantApi.listMessages(targetConvId)
    const records = (page && (page.records || page.rows)) || []
    messages.value = records.map((item) => ({
      id: `history_${item.messageId}`,
      role: item.type === 'USER' ? 'user' : 'assistant',
      content: item.type === 'USER' ? item.content || '' : formatAssistantContent(item.content),
    }))
    scrollToBottom(false)
  } finally {
    loadingHistory.value = false
  }
}

/**
 * 确保当前存在可用会话（复用最近会话或新建会话）。
 *
 * @returns {Promise<string>} 可用会话 ID
 */
function ensureConversation() {
  if (conversationReady) return conversationReady
  if (conversationId.value) return Promise.resolve(conversationId.value)
  loadingHistory.value = true
  conversationReady = assistantApi
    .listConversations()
    .then((conversations) => {
      const list = conversations || []
      if (list.length) {
        const id = list[0].conversationId
        conversationId.value = id
        return loadMessages(id).then(() => id)
      }
      return assistantApi.createConversation().then((conv) => {
        conversationId.value = conv.conversationId
        messages.value = []
        return conv.conversationId
      })
    })
    .finally(() => {
      conversationReady = null
      loadingHistory.value = false
    })
  return conversationReady
}

/**
 * 点击悬浮按钮展开对话面板并准备会话。
 *
 * @returns {void}
 */
function onLauncherTap() {
  const hasMessages = messages.value.length > 0
  expanded.value = true
  if (hasMessages) {
    scrollToBottom(false)
    setTimeout(() => scrollToBottom(false), 60)
  }
  ensureConversation().catch((err) => showError(err))
}

/**
 * 关闭全屏助手面板。
 *
 * @returns {void}
 */
function onCloseTap() {
  expanded.value = false
}

/**
 * 拦截原生返回手势并收起面板。
 *
 * @returns {void}
 */
function onBackClose() {
  if (expanded.value) expanded.value = false
}

/**
 * 向流式助手气泡追加增量分片。
 *
 * @param {string} id 助手消息 ID
 * @param {string} chunk 文本分片
 * @returns {void}
 */
function appendAssistantChunk(id, chunk) {
  messages.value = messages.value.map((item) =>
    item.id === id ? { ...item, content: `${item.content}${chunk}` } : item,
  )
  scrollToBottom()
}

/**
 * 向对话流追加需要人工确认的写入操作卡片。
 *
 * @param {Record<string, any>} action 后端下发的动作对象
 * @returns {void}
 */
function appendClientAction(action) {
  if (!action || action.type !== 'CONFIRM_ACTION') return
  const payload = action.payload || {}
  const preview = payload.preview || {}
  const previewItems = Object.keys(preview).map((key) => ({
    key,
    label: PREVIEW_LABELS[key] || key,
    value: preview[key] === null || preview[key] === undefined ? '未填写' : String(preview[key]),
  }))
  messages.value = messages.value.concat([
    {
      id: messageId('action'),
      role: 'action',
      actionId: payload.actionId,
      title: action.title || '确认操作',
      description: action.description || '',
      previewItems,
      status: 'PENDING',
    },
  ])
  scrollToBottom()
}

/**
 * 结束当前流式回复并整理最终展示内容。
 *
 * @param {string} id 助手消息 ID
 * @param {string} [fallbackContent=''] 兜底文案
 * @returns {void}
 */
function finishStream(id, fallbackContent = '') {
  messages.value = messages.value.map((item) => {
    if (item.id !== id) return item
    return {
      ...item,
      streaming: false,
      content: formatAssistantContent(item.content || fallbackContent || '已完成处理。'),
    }
  })
  streamTask = null
  sending.value = false
  scrollToBottom()
}

/**
 * 发送消息并开启 SSE 流式问答。
 *
 * @param {string} rawText 用户输入文本
 * @returns {void}
 */
function sendMessage(rawText) {
  const text = (rawText || '').trim()
  if (!text || sending.value) return
  const assistantMsgId = messageId('assistant')
  messages.value = messages.value.concat([
    { id: messageId('user'), role: 'user', content: text },
    { id: assistantMsgId, role: 'assistant', content: '', streaming: true },
  ])
  inputValue.value = ''
  sending.value = true
  scrollToBottom()

  ensureConversation()
    .then((convId) => {
      streamTask = assistantApi.streamChat({
        conversationId: convId,
        userMessage: text,
        onMessage: (chunk) => appendAssistantChunk(assistantMsgId, chunk),
        onAction: (action) => appendClientAction(action),
        onComplete: () => finishStream(assistantMsgId),
        onError: (err) => {
          finishStream(assistantMsgId, '抱歉，服务暂时不可用，请稍后再试。')
          showError(err)
        },
      })
    })
    .catch((err) => {
      finishStream(assistantMsgId, '抱歉，会话初始化失败，请稍后再试。')
      showError(err)
    })
}

/**
 * 点击快捷提问胶囊直接发送。
 *
 * @param {string} text 快捷提问文本
 * @returns {void}
 */
function onSuggestionTap(text) {
  if (sending.value) return
  sendMessage(text)
}

/**
 * 点击发送按钮提交当前输入。
 *
 * @returns {void}
 */
function onSendTap() {
  sendMessage(inputValue.value)
}

/**
 * 执行操作确认卡的确认或取消指令。
 *
 * @param {string} actionId 操作卡片 ID
 * @param {'confirm' | 'cancel'} operation 操作类型
 * @returns {Promise<void>}
 */
async function handleAction(actionId, operation) {
  if (!actionId || actionBusyId.value) return
  const isConfirm = operation === 'confirm'
  actionBusyId.value = actionId
  try {
    const action = isConfirm
      ? await assistantApi.confirmAction(actionId)
      : await assistantApi.cancelAction(actionId)
    messages.value = messages.value.map((item) => {
      if (item.actionId !== actionId) return item
      return {
        ...item,
        status: action.status,
        resultMessage: action.result?.message,
      }
    })
    uni.showToast({
      title: isConfirm ? '客资录入成功' : '已取消',
      icon: isConfirm ? 'success' : 'none',
    })
  } catch (err) {
    showError(err)
  } finally {
    actionBusyId.value = ''
  }
}

onMounted(() => {
  calculateHeaderTop()
})

onBeforeUnmount(() => {
  if (streamTask) {
    streamTask.abort()
    streamTask = null
  }
})
</script>

<style scoped lang="scss">
button::after {
  border: 0;
}

.icon-asset {
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
}

.icon-send {
  width: 32rpx;
  height: 32rpx;
  background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmZmZmYiIHN0cm9rZS13aWR0aD0iMi40IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxOVY1Ii8+PHBhdGggZD0iTTYgMTFsNi02IDYgNiIvPjxwYXRoIGQ9Ik0xMiA1aC4wMSIvPjwvc3ZnPg==");
}

.icon-useradd {
  width: 32rpx;
  height: 32rpx;
  background-image: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiMxNjhiN2UiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMTYgMjF2LTJhNCA0IDAgMCAwLTQtNEg2YTQgNCAwIDAgMC00IDR2MiIvPjxjaXJjbGUgY3g9IjkiIGN5PSI3IiByPSI0Ii8+PHBhdGggZD0iTTE5IDh2Nk0yMiAxMWgtNiIvPjwvc3ZnPg==");
}

.assistant-launcher {
  position: fixed;
  right: 28rpx;
  bottom: calc(32rpx + env(safe-area-inset-bottom));
  z-index: 1080;
  margin: 0;
  padding: 0;
  background: transparent;
  line-height: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  overflow: visible;
}

.launcher-float {
  width: 160rpx;
  height: 160rpx;
  animation: cat-float 4.5s ease-in-out infinite;
}

.launcher-cat {
  width: 100%;
  height: 100%;
}

.launcher-tag {
  padding: 6rpx 20rpx;
  border-radius: 100rpx;
  background: rgba(255, 255, 255, 0.92);
  color: #1e3a8a;
  font-size: 24rpx;
  font-weight: 700;
  box-shadow: 0 8rpx 24rpx -14rpx rgba(30, 58, 138, 0.35);
  border: 1rpx solid rgba(59, 130, 246, 0.18);
}

.assistant-panel {
  position: fixed;
  inset: 0;
  z-index: 1100;
  overflow: hidden;
  background: linear-gradient(160deg, #f8fafc 0%, #eff6ff 55%, #e7f0ff 100%);
  display: flex;
  flex-direction: column;
}

.assistant-header {
  position: relative;
  padding: 20rpx 28rpx 18rpx;
  background: rgba(255, 255, 255, 0.86);
  border-bottom: 1rpx solid rgba(15, 37, 87, 0.06);
  flex-shrink: 0;
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.header-identity {
  display: flex;
  align-items: center;
  gap: 14rpx;
  min-width: 0;
}

.header-cat {
  width: 64rpx;
  height: 64rpx;
  flex-shrink: 0;
}

.header-title {
  color: #0f2557;
  font-size: 30rpx;
  font-weight: 600;
  white-space: nowrap;
}

.header-btn {
  min-width: 128rpx;
  height: 68rpx;
  margin: 0;
  padding: 0 32rpx;
  border-radius: 100rpx;
  background: rgba(15, 37, 87, 0.06);
  border: 1rpx solid rgba(15, 37, 87, 0.08);
  color: #0f2557;
  font-size: 27rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message-list {
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
  padding: 26rpx 26rpx 12rpx;
}

.welcome-card {
  margin: 10rpx 6rpx 30rpx;
  padding: 30rpx 32rpx;
  border-radius: 26rpx;
  background: #ffffff;
  border: 1rpx solid #edf1f8;
  box-shadow: 0 8rpx 28rpx rgba(30, 58, 138, 0.06);
}

.welcome-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #0f2557;
}

.welcome-desc {
  margin-top: 12rpx;
  color: #728097;
  font-size: 24rpx;
  line-height: 1.65;
}

.loading-state {
  padding: 90rpx 0;
  color: #728097;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18rpx;
  font-size: 23rpx;
}

.loading-spinner {
  width: 40rpx;
  height: 40rpx;
  border: 5rpx solid #d6e2f5;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: cat-spin 0.8s linear infinite;
}

.message-row {
  margin-bottom: 26rpx;
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
}

.message-row-user {
  justify-content: flex-end;
}

.message-avatar {
  width: 64rpx;
  min-width: 64rpx;
  height: 64rpx;
  display: grid;
  place-items: center;
}

.msg-cat {
  width: 64rpx;
  height: 64rpx;
}

.message-bubble {
  max-width: 76%;
  padding: 22rpx 24rpx;
  border-radius: 24rpx;
  box-sizing: border-box;
}

.assistant-bubble {
  background: #ffffff;
  border-top-left-radius: 8rpx;
  color: #24314a;
  box-shadow: 0 8rpx 28rpx rgba(30, 58, 138, 0.08);
  border: 1rpx solid #edf1f8;
}

.user-bubble {
  background: linear-gradient(135deg, #3b82f6 0%, #1e3a8a 100%);
  border-top-right-radius: 8rpx;
  color: #ffffff;
}

.message-text {
  font-size: 27rpx;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}

.thinking-hint {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.thinking-label {
  font-size: 25rpx;
  color: #8d9aae;
}

.typing-dots {
  height: 28rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.typing-dots view {
  width: 9rpx;
  height: 9rpx;
  border-radius: 50%;
  background: #8d9aae;
  animation: typing-dot 1.2s infinite ease-in-out;
}

.typing-dots view:nth-child(2) {
  animation-delay: 0.15s;
}
.typing-dots view:nth-child(3) {
  animation-delay: 0.3s;
}

.action-card {
  width: calc(100% - 78rpx);
  margin-left: 78rpx;
  border-radius: 26rpx;
  background: #ffffff;
  border: 2rpx solid #e5edfb;
  box-shadow: 0 8rpx 26rpx rgba(30, 58, 138, 0.07);
  overflow: hidden;
  padding: 20rpx;
  box-sizing: border-box;
}

.action-card-head {
  padding-bottom: 18rpx;
  display: flex;
  gap: 16rpx;
  align-items: flex-start;
  border-bottom: 1rpx solid #f0f3fa;
}

.action-icon {
  width: 52rpx;
  min-width: 52rpx;
  height: 52rpx;
  border-radius: 16rpx;
  background: #e7f8f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-heading {
  flex: 1;
}

.action-title {
  color: #0f2557;
  font-size: 27rpx;
  font-weight: 700;
}

.action-description {
  margin-top: 6rpx;
  color: #728097;
  font-size: 22rpx;
  line-height: 1.5;
}

.action-preview {
  padding: 12rpx 0;
}

.preview-row {
  min-height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  border-bottom: 1rpx solid #f0f3fa;
}

.preview-row:last-child {
  border-bottom: 0;
}

.preview-label {
  color: #7b879a;
  font-size: 23rpx;
}

.preview-value {
  color: #24314a;
  font-size: 24rpx;
  font-weight: 600;
  text-align: right;
  word-break: break-all;
}

.action-buttons {
  padding-top: 16rpx;
  display: flex;
  gap: 16rpx;
}

.action-button {
  flex: 1;
  height: 72rpx;
  margin: 0;
  border-radius: 100rpx;
  font-size: 25rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.secondary-button {
  background: #eef3fb;
  color: #5d6a7d;
}

.primary-button {
  background: linear-gradient(135deg, #2bb7a9 0%, #22d3ee 100%);
  color: #ffffff;
}

.action-result {
  margin-top: 12rpx;
  padding: 16rpx 20rpx;
  border-radius: 18rpx;
  background: #eaf8f6;
  color: #168b7e;
  font-size: 23rpx;
  font-weight: 600;
}

.scroll-anchor {
  height: 1rpx;
}

.suggestion-list {
  width: 100%;
  flex-shrink: 0;
  white-space: nowrap;
}

.suggestion-track {
  padding: 10rpx 24rpx 14rpx;
  display: inline-flex;
  gap: 14rpx;
}

.suggestion-chip {
  height: 60rpx;
  margin: 0;
  padding: 0 24rpx;
  border-radius: 100rpx;
  background: #ffffff;
  border: 1rpx solid rgba(59, 130, 246, 0.18);
  color: #1e3a8a;
  font-size: 23rpx;
  line-height: 60rpx;
}

.composer {
  margin: 0 22rpx;
  min-height: 92rpx;
  padding: 12rpx 12rpx 12rpx 24rpx;
  border: 1rpx solid rgba(59, 130, 246, 0.18);
  border-radius: 100rpx;
  background: #ffffff;
  display: flex;
  align-items: flex-end;
  gap: 14rpx;
  flex-shrink: 0;
}

.composer-input {
  flex: 1;
  min-height: 58rpx;
  max-height: 150rpx;
  padding: 9rpx 0;
  box-sizing: border-box;
  color: #24314a;
  font-size: 27rpx;
  line-height: 1.5;
}

.composer-placeholder {
  color: #9aa5b7;
}

.send-button {
  width: 66rpx;
  min-width: 66rpx;
  height: 66rpx;
  margin: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, #93b4ec 0%, #b9cdf0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-button-active {
  background: linear-gradient(135deg, #3b82f6 0%, #1e3a8a 100%);
}

.assistant-footnote {
  padding: 12rpx 20rpx calc(16rpx + env(safe-area-inset-bottom));
  color: #9aa5b7;
  font-size: 18rpx;
  text-align: center;
  flex-shrink: 0;
}

.generated-message-label {
  margin-bottom: 12rpx;
}

@keyframes cat-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8rpx);
  }
}

@keyframes cat-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes typing-dot {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.45;
  }
  30% {
    transform: translateY(-7rpx);
    opacity: 1;
  }
}
</style>
