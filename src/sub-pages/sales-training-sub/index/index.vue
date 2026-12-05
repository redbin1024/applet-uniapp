<script setup>
import { computed, nextTick, ref } from 'vue'
import { onLoad, onReady } from '@dcloudio/uni-app'
import dataset from '../cards.js'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const { meta, cards } = dataset
const scenes = meta.scenes || []
const total = cards.length
const systemTotal = cards.filter(card => card.sys).length
const cardsById = new Map(cards.map(card => [card.id, card]))
const searchEntries = cards.map(card => ({
  summary: {
    id: card.id,
    title: card.title,
    quote: card.quote,
    scene: card.scene,
    isSystem: Boolean(card.sys),
    isNew: Boolean(card.isNew || card.newAt),
  },
  keywords: Object.values(card).join(' ').toLowerCase(),
}))

const keyword = ref('')
const scene = ref('')
const systemOnly = ref(false)
const expandedIds = ref({})
let initialCardId = ''

const visibleCards = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return searchEntries
    .filter(({ summary, keywords }) => (!scene.value || summary.scene === scene.value)
      && (!systemOnly.value || summary.isSystem)
      && (!query || keywords.includes(query)))
    .map(({ summary }) => ({
      ...summary,
      detail: expandedIds.value[summary.id] ? cardsById.get(summary.id) : null,
    }))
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

/** 输入搜索关键词并重置已展开卡片 */
function onSearchInput(event) {
  keyword.value = event.detail.value
  expandedIds.value = {}
}

/** 清空搜索关键词并重置展开状态 */
function onClearSearch() {
  keyword.value = ''
  expandedIds.value = {}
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
  const next = { ...expandedIds.value }
  if (next[id]) delete next[id]
  else next[id] = true
  expandedIds.value = next
}

/** 跳转到关联卡片，若当前被筛选隐藏则先清除筛选再展开定位 */
async function onOpenRelated(id) {
  const card = cardsById.get(id)
  if (!card) return
  const alreadyVisible = visibleCards.value.some(item => item.id === id)
  if (!alreadyVisible) {
    keyword.value = ''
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
      <view class="search-field">
        <view class="search-icon" />
        <input
          class="search-input"
          :value="keyword"
          placeholder="搜索客户原话、场景或话术"
          placeholder-class="search-placeholder"
          confirm-type="search"
          @input="onSearchInput"
        />
        <button v-if="keyword" class="clear-search" aria-label="清空搜索" @tap="onClearSearch">×</button>
      </view>
      <view class="scene-filters">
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

    <view class="result-count">{{ visibleCards.length }} 张卡片</view>
    <view v-if="!visibleCards.length" class="empty-result">没有匹配的卡片</view>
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
        <view class="detail-section">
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
          <view class="detail-heading system-heading">小叮当 · 系统方案</view>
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
        <view class="card-meta">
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

.search-field {
  display: flex;
  align-items: center;
  min-height: 84rpx;
  padding: 0 22rpx;
  border: 1rpx solid #dbeafe;
  border-radius: 18rpx;
  background: #fff;
}

.search-icon {
  position: relative;
  flex: none;
  width: 24rpx;
  height: 24rpx;
  margin-right: 20rpx;
  border: 3rpx solid #64748b;
  border-radius: 50%;
}

.search-icon::after {
  position: absolute;
  right: -8rpx;
  bottom: -4rpx;
  width: 12rpx;
  height: 3rpx;
  border-radius: 3rpx;
  background: #64748b;
  transform: rotate(45deg);
  content: '';
}

.search-input {
  flex: 1;
  min-width: 0;
  height: 80rpx;
  font-size: 27rpx;
}

.search-placeholder {
  color: #64748b;
}

.clear-search,
.filter-button,
.related-button {
  margin: 0;
  font-weight: 400;
}

.clear-search::after,
.filter-button::after,
.related-button::after {
  border: 0;
}

.clear-search {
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
