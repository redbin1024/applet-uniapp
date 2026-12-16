<script setup>
import { computed, nextTick, ref } from 'vue'
import { onLoad, onReady, onUnload } from '@dcloudio/uni-app'
import dataset from '../cards.js'
import { useTrainingAdvice } from '../useTrainingAdvice.js'
import AiGeneratedLabel from '../../../ui/AiGeneratedLabel.vue'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const { meta, cards } = dataset
const scenes = meta.scenes || []
const total = cards.length
const systemTotal = cards.filter(card => card.sys).length
const cardsById = new Map(cards.map(card => [card.id, card]))
const { question, submittedQuestion, streaming, answers, error, ask, clear, retry } = useTrainingAdvice()
const collapsedAnswers = ref({})
const scene = ref('')
const systemOnly = ref(false)
const expandedIds = ref({})
let initialCardId = ''

const visibleCards = computed(() => {
  const showingAnswers = Boolean(submittedQuestion.value)
  const items = showingAnswers
    ? answers.value
    : cards.filter(card => (!scene.value || card.scene === scene.value) && (!systemOnly.value || card.sys))
  return items.map(card => {
    const expanded = showingAnswers ? !collapsedAnswers.value[card.id] : expandedIds.value[card.id]
    return {
      id: card.id,
      title: card.title,
      quote: card.quote,
      scene: card.scene,
      isSystem: Boolean(card.sys),
      isNew: Boolean(card.isNew || card.newAt),
      detail: expanded ? card : null,
    }
  })
})

onLoad((options = {}) => {
  const card = cardsById.get(options.id)
  if (card) {
    initialCardId = card.id
    expandedIds.value = { [card.id]: true }
  }
})

onReady(() => {
  if (initialCardId) {
    scrollToCard(initialCardId)
  }
})

onUnload(clear)

function onQuestionInput(event) {
  question.value = event.detail.value
  if (!question.value && submittedQuestion.value) clear()
}

function onAsk() {
  if (ask()) collapsedAnswers.value = {}
}

/** 按销售场景筛选卡片 */
function onSelectScene(nextScene) {
  scene.value = nextScene
  systemOnly.value = false
  expandedIds.value = {}
}

/** 切换仅看系统能力卡片筛选 */
function onToggleSystem() {
  scene.value = ''
  systemOnly.value = !systemOnly.value
  expandedIds.value = {}
}

/** 展开或收起指定卡片详情 */
function onToggleCard(id) {
  const toggles = submittedQuestion.value ? collapsedAnswers.value : expandedIds.value
  toggles[id] = !toggles[id]
}

/** 跳转到关联卡片，若当前被筛选隐藏则先清除筛选再展开定位 */
async function onOpenRelated(id) {
  const card = cardsById.get(id)
  if (!card) return
  const alreadyVisible = visibleCards.value.some(item => item.id === id)
  if (!alreadyVisible) {
    scene.value = ''
    systemOnly.value = false
    expandedIds.value = { [id]: true }
  } else {
    expandedIds.value = { ...expandedIds.value, [id]: true }
  }
  await nextTick()
  scrollToCard(id)
}

/** 滚动页面定位到指定卡片 */
function scrollToCard(id) {
  wx.pageScrollTo({ selector: `#card-${id}`, duration: 260 })
}
</script>

<template>
  <view class="training-page">
    <view class="training-hero">
      <view class="hero-title">月子中心销售实战知识库</view>
      <view class="hero-stats">{{ total }} 张实战卡 · {{ scenes.length }} 个销售场景 · {{ systemTotal }} 张系统能力卡</view>
    </view>

    <view class="training-toolbar">
      <view class="ask-field">
        <input
          class="ask-input"
          :value="question"
          :maxlength="2000"
          placeholder="输入客户原话或销售问题"
          placeholder-class="ask-placeholder"
          confirm-type="send"
          @input="onQuestionInput"
          @confirm="onAsk"
        />
        <button v-if="question" class="clear-question" aria-label="清空问题" @tap="clear">×</button>
        <button class="ask-button" :disabled="streaming || !question.trim()" @tap="onAsk">
          {{ streaming ? '生成中' : '提问' }}
        </button>
      </view>
      <view v-if="submittedQuestion" class="answer-header">
        <AiGeneratedLabel />
        <button class="filter-button" @tap="clear">返回卡片库</button>
      </view>
      <view v-else class="scene-filters">
        <button
          class="filter-button"
          :class="{ 'is-selected': !scene && !systemOnly }"
          @tap="onSelectScene('')"
        >全部场景</button>
        <button
          v-for="item in scenes"
          :key="item"
          class="filter-button"
          :class="{ 'is-selected': scene === item }"
          @tap="onSelectScene(item)"
        >{{ item }}</button>
        <button
          class="filter-button system-filter"
          :class="{ 'is-selected': systemOnly }"
          @tap="onToggleSystem"
        >仅系统能力</button>
      </view>
    </view>

    <view v-if="submittedQuestion" class="answer-question">提问：{{ submittedQuestion }}</view>
    <view v-if="error" class="answer-error">
      <text>{{ error }}</text>
      <button class="filter-button" @tap="retry">重试</button>
    </view>
    <view v-else-if="streaming" class="result-count">正在生成实战建议…</view>
    <view v-else class="result-count">{{ visibleCards.length }} 张卡片</view>
    <view v-if="!submittedQuestion && !visibleCards.length" class="empty-result">没有匹配的卡片</view>
    <view
      v-for="item in visibleCards"
      :key="item.id"
      :id="'card-' + item.id"
      class="training-card"
    >
      <view
        class="card-header"
        aria-role="button"
        :aria-expanded="Boolean(item.detail)"
        @tap="onToggleCard(item.id)"
      >
        <view class="card-summary">
          <view class="card-badges">
            <text class="scene-badge">{{ item.scene }}</text>
            <text v-if="item.isSystem" class="system-badge">系统能力</text>
            <text v-if="item.isNew" class="new-badge">上新</text>
          </view>
          <view class="card-title">{{ item.title }}</view>
          <view v-if="item.quote" class="card-quote">「{{ item.quote }}」</view>
        </view>
        <view class="card-chevron" :class="{ 'is-expanded': item.detail }" />
      </view>

      <view v-if="item.detail" class="card-detail">
        <view v-if="item.detail.core" class="detail-section">
          <view class="detail-heading">一句话应对</view>
          <view class="detail-box core-box"><text selectable>{{ item.detail.core }}</text></view>
        </view>
        <view v-if="item.detail.psych" class="detail-section">
          <view class="detail-heading">客户心理</view>
          <text selectable>{{ item.detail.psych }}</text>
        </view>
        <view v-if="item.detail.logic && item.detail.logic.length" class="detail-section">
          <view class="detail-heading">应对逻辑</view>
          <view v-for="(point, idx) in item.detail.logic" :key="idx" class="detail-point">
            <text class="point-dot">•</text>
            <text class="point-text" selectable>{{ point }}</text>
          </view>
        </view>
        <view v-if="item.detail.script" class="detail-section">
          <view class="detail-heading">可直接照读的话术</view>
          <view class="detail-box script-box"><text selectable>{{ item.detail.script }}</text></view>
        </view>
        <view v-if="item.detail.plays && item.detail.plays.length" class="detail-section">
          <view class="detail-heading">打法 / 门店动作</view>
          <view v-for="(point, idx) in item.detail.plays" :key="idx" class="detail-point">
            <text class="point-dot">•</text>
            <text class="point-text" selectable>{{ point }}</text>
          </view>
        </view>
        <view v-if="item.detail.taboo" class="detail-section">
          <view class="detail-heading warn-heading">禁忌</view>
          <view class="detail-box warn-box"><text selectable>{{ item.detail.taboo }}</text></view>
        </view>
        <view v-if="item.detail.solution" class="detail-section">
          <view class="detail-heading system-heading">{{ submittedQuestion ? '对应解决方案' : '小叮当 · 系统方案' }}</view>
          <view class="detail-box system-box"><text selectable>{{ item.detail.solution }}</text></view>
        </view>
        <view v-if="item.detail.manual" class="detail-section">
          <view class="detail-heading">人工替代做法</view>
          <text selectable>{{ item.detail.manual }}</text>
        </view>
        <view v-if="item.detail.ref && item.detail.ref.length" class="detail-section">
          <view class="detail-heading">相关卡片</view>
          <view class="related-list">
            <button
              v-for="refId in item.detail.ref"
              :key="refId"
              class="related-button"
              @tap="onOpenRelated(refId)"
            >{{ refId }} ›</button>
          </view>
        </view>
        <view v-if="!submittedQuestion" class="card-meta">
          <view>{{ item.detail.id }}<text v-if="item.detail.newAt"> · {{ item.detail.newAt }} 上新</text></view>
          <view v-if="item.detail.source">出处：{{ item.detail.source }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.training-page {
  min-height: 100vh;
  padding: 28rpx 28rpx calc(40rpx + env(safe-area-inset-bottom));
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
  color: #1e293b;
}

.training-hero {
  padding: 32rpx 28rpx;
  border-radius: 32rpx;
  background: linear-gradient(135deg, #1e3a8a, #3b82f6);
  box-shadow: 0 10rpx 24rpx rgba(37, 99, 235, 0.2);
}

.hero-title {
  color: #ffffff;
  font-size: 38rpx;
  font-weight: 700;
  line-height: 1.3;
}

.hero-stats {
  margin-top: 16rpx;
  color: rgba(255, 255, 255, 0.92);
  font-size: 23rpx;
}

.training-toolbar {
  margin-top: 24rpx;
}

.ask-field {
  display: flex;
  align-items: center;
  min-height: 84rpx;
  padding: 0 10rpx 0 22rpx;
  border: 1rpx solid #dbeafe;
  border-radius: 18rpx;
  background: #fff;
}

.ask-button {
  flex: none;
  margin: 0;
  padding: 0 26rpx;
  border-radius: 14rpx;
  background: #1d4ed8;
  color: #fff;
  font-size: 26rpx;
  line-height: 64rpx;
}

.ask-button[disabled] {
  background: #e2e8f0;
  color: #475569;
}

.answer-header,
.answer-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin: 20rpx 0;
}

.answer-header .filter-button,
.answer-error .filter-button {
  flex: none;
}

.answer-question,
.answer-error {
  font-size: 26rpx;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.answer-error {
  color: #b91c1c;
}

.ask-input {
  flex: 1;
  min-width: 0;
  height: 80rpx;
  font-size: 27rpx;
}

.ask-placeholder {
  color: #64748b;
}

.clear-question,
.filter-button,
.related-button {
  margin: 0;
  font-weight: 400;
}

.ask-button::after,
.clear-question::after,
.filter-button::after,
.related-button::after {
  border: 0;
}

.clear-question {
  width: 64rpx;
  height: 64rpx;
  padding: 0;
  background: transparent;
  color: #475569;
  font-size: 40rpx;
  line-height: 64rpx;
}

.scene-filters,
.related-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.scene-filters {
  margin-top: 18rpx;
}

.filter-button,
.related-button {
  padding: 0 20rpx;
  border: 1rpx solid #dbeafe;
  border-radius: 999rpx;
  background: #fff;
  color: #334155;
  font-size: 24rpx;
  line-height: 58rpx;
}

.filter-button.is-selected {
  border-color: #1d4ed8;
  background: #1d4ed8;
  color: #fff;
}

.system-filter {
  border-color: #a7f3d0;
  background: #ecfdf5;
  color: #065f46;
}

.system-filter.is-selected {
  border-color: #065f46;
  background: #065f46;
  color: #fff;
}

.result-count {
  margin: 26rpx 2rpx 12rpx;
  color: #64748b;
  font-size: 24rpx;
}

.empty-result {
  padding: 52rpx 24rpx;
  border-radius: 20rpx;
  background: #fff;
  color: #64748b;
  text-align: center;
}

.training-card {
  overflow-wrap: anywhere;
  margin-bottom: 16rpx;
  border: 1rpx solid #e2e8f0;
  border-radius: 26rpx;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 22rpx;
  padding: 22rpx 26rpx;
}

.card-summary {
  flex: 1;
  min-width: 0;
}

.card-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-bottom: 10rpx;
}

.scene-badge,
.system-badge,
.new-badge {
  padding: 3rpx 12rpx;
  border-radius: 8rpx;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 21rpx;
}

.system-badge {
  background: #d1fae5;
  color: #065f46;
}

.new-badge {
  background: #fff7ed;
  color: #9a3412;
}

.card-title {
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.45;
}

.card-quote {
  margin-top: 8rpx;
  color: #475569;
  font-size: 25rpx;
  line-height: 1.55;
}

.card-chevron {
  flex: none;
  width: 16rpx;
  height: 16rpx;
  margin-right: 4rpx;
  border-right: 3rpx solid #64748b;
  border-bottom: 3rpx solid #64748b;
  transform: rotate(45deg);
}

.card-chevron.is-expanded {
  transform: rotate(225deg);
}

.card-detail {
  margin: 0 26rpx;
  padding: 26rpx 0;
  border-top: 1rpx solid #e2e8f0;
  color: #334155;
  font-size: 27rpx;
  line-height: 1.75;
}

.detail-section + .detail-section {
  margin-top: 24rpx;
}

.detail-heading {
  margin-bottom: 8rpx;
  color: #1d4ed8;
  font-size: 26rpx;
  font-weight: 700;
}

.detail-box {
  padding: 16rpx 20rpx;
  border-radius: 12rpx;
  white-space: pre-wrap;
}

.core-box {
  background: #eff6ff;
  font-weight: 600;
}

.script-box {
  border-left: 5rpx solid #3b82f6;
  background: #f8fafc;
}

.warn-heading {
  color: #b91c1c;
}

.warn-box {
  background: #fef2f2;
}

.system-heading {
  color: #065f46;
}

.system-box {
  background: #ecfdf5;
}

.detail-point {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
  margin-bottom: 6rpx;
}

.point-dot {
  color: #2563eb;
}

.point-text {
  flex: 1;
  min-width: 0;
}

.related-button {
  background: #eff6ff;
  color: #1d4ed8;
}

.card-meta {
  margin-top: 20rpx;
  color: #64748b;
  font-size: 22rpx;
  line-height: 1.6;
}
</style>
