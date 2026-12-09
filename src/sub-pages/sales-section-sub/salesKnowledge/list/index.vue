<template>
  <view class="knowledge-page">
    <view class="knowledge-hero">
      <view class="hero-top">
        <view class="hero-title">专属私有模型训练</view>
        <view class="hero-role-badge" :class="{ 'is-manage': canManage }">
          {{ canManage ? '可编辑管理' : '只读查看' }}
        </view>
      </view>
      <view class="hero-meta">
        <text v-if="companyName">{{ companyName }} · </text>
        <text>共 {{ total }} 条已收录知识</text>
      </view>
    </view>

    <view class="search-bar-wrap">
      <view class="search-field">
        <view class="search-icon" />
        <input
          class="search-input"
          :value="keyword"
          placeholder="按问题或核心总结搜索"
          placeholder-class="search-placeholder"
          confirm-type="search"
          @input="onKeywordInput"
          @confirm="onSearch"
        />
        <button v-if="keyword" class="clear-search" aria-label="清空搜索" @tap="onClearSearch">×</button>
      </view>
      <button class="search-submit" :disabled="loading" @tap="onSearch">搜索</button>
    </view>

    <!-- 权限不足 / 未启用等错误态 -->
    <view v-if="errorMessage && !rows.length && !loading" class="state-card">
      <view class="state-title">{{ errorKind === 'forbidden' ? '暂无访问权限' : '加载失败' }}</view>
      <text class="state-desc">{{ errorMessage }}</text>
      <button v-if="errorKind !== 'forbidden'" class="state-btn" @tap="reloadList">重新加载</button>
    </view>

    <!-- 首屏加载态 -->
    <view v-else-if="loading && !rows.length" class="state-card">
      <text class="state-desc">正在加载知识库条目…</text>
    </view>

    <!-- 空态 -->
    <view v-else-if="!loading && !rows.length" class="state-card">
      <view class="state-title">{{ activeKeyword ? '未找到匹配的知识条目' : '暂无已收录知识' }}</view>
      <text class="state-desc">
        {{
          activeKeyword
            ? '可尝试更换问题或核心总结关键词重新搜索'
            : '在 AI 跟进点评或客资专家分析中提交补充建议后，整理完成的条目会展示在这里'
        }}
      </text>
      <button v-if="activeKeyword" class="state-btn" @tap="onClearSearch">查看全部知识</button>
      <button v-else class="state-btn" @tap="openAdd">+ 新增专属知识训练</button>
    </view>

    <!-- 列表 -->
    <view v-else class="entry-list">
      <view class="list-summary">
        <text v-if="activeKeyword">「{{ activeKeyword }}」匹配 {{ total }} 条</text>
        <text v-else>按最近更新时间倒序展示</text>
      </view>

      <view
        v-for="item in rows"
        :key="item.knowledgeId"
        class="entry-card"
        @tap="openDetail(item.knowledgeId)"
      >
        <view class="entry-header">
          <view class="entry-problem">{{ item.problem || '未命名问题' }}</view>
          <text class="entry-version">v{{ item.version }}</text>
        </view>
        <view v-if="item.summary" class="entry-summary">{{ item.summary }}</view>
        <view class="entry-footer">
          <text class="entry-id">{{ item.knowledgeId }}</text>
          <text class="entry-time">{{ item.updatedAt || '--' }}</text>
        </view>
      </view>

      <view class="list-footer">
        <text v-if="loadingMore">正在加载更多…</text>
        <text v-else-if="hasMore" class="load-more-link" @tap="loadMore">点击加载更多</text>
        <text v-else>已展示全部 {{ total }} 条知识</text>
      </view>
    </view>

    <!-- 悬浮新增按钮（立体球体） -->
    <view
      v-if="errorKind !== 'forbidden'"
      class="fab-add-orb"
      hover-class="fab-add-orb-pressed"
      @tap="openAdd"
    >
      <text class="fab-add-plus">+</text>
      <text class="fab-add-label">新增</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onPullDownRefresh, onReachBottom, onShow, onUnload } from '@dcloudio/uni-app'
import {
  KNOWLEDGE_ERROR_KIND,
  KNOWLEDGE_LIMITS,
  listKnowledgeEntries,
  toKnowledgeIdString,
} from '../../../../api/salesKnowledge.js'
import { useSessionStore } from '../../../../stores/session.js'

const DETAIL_PATH = '/sub-pages/sales-section-sub/salesKnowledge/detail/index'
const ADD_PATH = '/sub-pages/sales-section-sub/salesKnowledge/add/index'
const PAGE_SIZE = KNOWLEDGE_LIMITS.pageSizeDefault

const session = useSessionStore()

const keyword = ref('')
const activeKeyword = ref('')
const rows = ref([])
const total = ref(0)
const pageNum = ref(1)
const loading = ref(false)
const loadingMore = ref(false)
const errorMessage = ref('')
const errorKind = ref('')

let currentRequest = null
let requestSeq = 0
let loadedSessionKey = ''

const companyName = computed(() => session.companyName || '')
const canManage = computed(() => session.canManageSalesKnowledge)
const hasMore = computed(() => rows.value.length < total.value)

/**
 * 生成当前登录态与租户唯一标识，用于识别切换商户或重登。
 *
 * @returns {string} 会话租户标识
 */
function currentSessionKey() {
  return JSON.stringify([session.tenantId, session.userId, session.token])
}

/**
 * 取消正在进行中的列表请求。
 *
 * @returns {void}
 */
function abortActiveRequest() {
  if (currentRequest) {
    currentRequest.abort?.()
    currentRequest = null
  }
}

/**
 * 加载指定页码的知识库列表。
 *
 * @param {boolean} reset 是否重置为第 1 页
 * @returns {Promise<void>}
 */
async function loadList(reset = true) {
  abortActiveRequest()
  requestSeq += 1
  const seq = requestSeq
  const targetPage = reset ? 1 : pageNum.value + 1
  const queryKeyword = keyword.value.trim()

  if (reset) {
    loading.value = true
    errorMessage.value = ''
    errorKind.value = ''
  } else {
    loadingMore.value = true
  }

  const req = listKnowledgeEntries({
    keyword: queryKeyword,
    pageNum: targetPage,
    pageSize: PAGE_SIZE,
  })
  currentRequest = req

  try {
    const data = await req
    if (seq !== requestSeq) return
    loadedSessionKey = currentSessionKey()
    activeKeyword.value = queryKeyword
    pageNum.value = targetPage
    total.value = data.total
    if (reset) {
      rows.value = data.rows
    } else {
      const seen = new Set(rows.value.map(item => item.knowledgeId))
      const appended = data.rows.filter(item => !seen.has(item.knowledgeId))
      rows.value = rows.value.concat(appended)
    }
    errorMessage.value = ''
    errorKind.value = ''
  } catch (err) {
    if (seq !== requestSeq) return
    if (err?.kind === KNOWLEDGE_ERROR_KIND.AUTH) return
    const msg = err?.message || '加载专属私有模型训练失败，请稍后重试'
    errorKind.value = err?.kind || ''
    if (reset) {
      rows.value = []
      total.value = 0
      errorMessage.value = msg
    } else {
      uni.showToast({ title: msg, icon: 'none' })
    }
  } finally {
    if (seq === requestSeq) {
      currentRequest = null
      loading.value = false
      loadingMore.value = false
      uni.stopPullDownRefresh()
    }
  }
}

/**
 * 响应搜索框文本变更。
 *
 * @param {{ detail: { value: string } }} e 输入事件
 * @returns {void}
 */
function onKeywordInput(e) {
  keyword.value = e?.detail?.value ?? ''
}

/**
 * 触发关键词搜索。
 *
 * @returns {void}
 */
function onSearch() {
  loadList(true)
}

/**
 * 清空关键词并重新加载完整列表。
 *
 * @returns {void}
 */
function onClearSearch() {
  keyword.value = ''
  loadList(true)
}

/**
 * 重新加载当前列表。
 *
 * @returns {void}
 */
function reloadList() {
  loadList(true)
}

/**
 * 加载下一页数据。
 *
 * @returns {void}
 */
function loadMore() {
  if (loading.value || loadingMore.value || !hasMore.value) return
  loadList(false)
}

/**
 * 跳转到专属模型补充训练新增页，新增收录成功后自动刷新列表。
 *
 * @returns {void}
 */
function openAdd() {
  uni.navigateTo({
    url: ADD_PATH,
    events: {
      refresh: () => {
        loadList(true)
      },
    },
  })
}

/**
 * 跳转到知识条目详情页，并监听编辑或删除事件以刷新列表。
 *
 * @param {string} knowledgeId 知识条目 ID
 * @returns {void}
 */
function openDetail(knowledgeId) {
  const id = toKnowledgeIdString(knowledgeId)
  if (!id) return
  uni.navigateTo({
    url: `${DETAIL_PATH}?knowledgeId=${encodeURIComponent(id)}`,
    events: {
      refresh: () => {
        loadList(true)
      },
    },
  })
}

onLoad((options = {}) => {
  session.restore()
  if (typeof options.keyword === 'string' && options.keyword) {
    try {
      keyword.value = decodeURIComponent(options.keyword)
    } catch {
      keyword.value = options.keyword
    }
  }
  loadList(true)
})

onShow(() => {
  session.restore()
  const key = currentSessionKey()
  if (loadedSessionKey && key !== loadedSessionKey) {
    rows.value = []
    total.value = 0
    pageNum.value = 1
    loadList(true)
  }
})

onPullDownRefresh(() => {
  loadList(true)
})

onReachBottom(() => {
  loadMore()
})

onUnload(() => {
  abortActiveRequest()
})
</script>

<style scoped lang="scss">
.knowledge-page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24rpx 28rpx calc(170rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, #f0f6ff 0%, #f8fafc 45%, #f1f5f9 100%);
  color: #1e293b;
}

.knowledge-hero {
  padding: 30rpx 28rpx;
  border-radius: 28rpx;
  background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0284c7 100%);
  box-shadow: 0 12rpx 28rpx rgba(37, 99, 235, 0.22);
}

.hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.hero-title {
  color: #ffffff;
  font-size: 36rpx;
  font-weight: 700;
  line-height: 1.3;
}

.hero-role-badge {
  flex-shrink: 0;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 21rpx;
  font-weight: 600;
}

.hero-role-badge.is-manage {
  background: rgba(16, 185, 129, 0.28);
}

.hero-meta {
  margin-top: 14rpx;
  color: rgba(255, 255, 255, 0.9);
  font-size: 24rpx;
}

.search-bar-wrap {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 24rpx;
}

.search-field {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  min-height: 82rpx;
  padding: 0 20rpx;
  border: 1rpx solid #dbeafe;
  border-radius: 18rpx;
  background: #ffffff;
}

.search-icon {
  position: relative;
  flex: none;
  width: 22rpx;
  height: 22rpx;
  margin-right: 18rpx;
  border: 3rpx solid #64748b;
  border-radius: 50%;
}

.search-icon::after {
  position: absolute;
  right: -8rpx;
  bottom: -4rpx;
  width: 11rpx;
  height: 3rpx;
  border-radius: 3rpx;
  background: #64748b;
  transform: rotate(45deg);
  content: '';
}

.search-input {
  flex: 1;
  min-width: 0;
  height: 78rpx;
  font-size: 26rpx;
  color: #1e293b;
}

.search-placeholder {
  color: #94a3b8;
}

.clear-search,
.search-submit,
.state-btn {
  margin: 0;
}

.clear-search::after,
.search-submit::after,
.state-btn::after {
  border: none;
}

.clear-search {
  width: 56rpx;
  height: 56rpx;
  padding: 0;
  background: transparent;
  color: #64748b;
  font-size: 36rpx;
  line-height: 56rpx;
}

.search-submit {
  flex-shrink: 0;
  height: 82rpx;
  line-height: 82rpx;
  padding: 0 28rpx;
  border-radius: 18rpx;
  background: #2563eb;
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 600;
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

.state-btn {
  display: inline-block;
  margin-top: 28rpx;
  padding: 14rpx 34rpx;
  border-radius: 999rpx;
  background: #2563eb;
  color: #ffffff;
  font-size: 25rpx;
  line-height: 1.4;
}

.entry-list {
  margin-top: 20rpx;
}

.list-summary {
  margin-bottom: 14rpx;
  padding: 0 4rpx;
  color: #64748b;
  font-size: 23rpx;
}

.entry-card {
  margin-bottom: 18rpx;
  padding: 24rpx 26rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  box-shadow: 0 4rpx 14rpx rgba(15, 23, 42, 0.03);
}

.entry-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.entry-problem {
  flex: 1;
  min-width: 0;
  color: #0f172a;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.45;
  word-break: break-word;
}

.entry-version {
  flex-shrink: 0;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 21rpx;
  font-weight: 600;
}

.entry-summary {
  margin-top: 12rpx;
  color: #475569;
  font-size: 26rpx;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.entry-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 16rpx;
  padding-top: 14rpx;
  border-top: 1rpx solid #f1f5f9;
  color: #94a3b8;
  font-size: 22rpx;
}

.entry-id {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.entry-time {
  flex-shrink: 0;
}

.list-footer {
  padding: 24rpx 0 12rpx;
  text-align: center;
  color: #94a3b8;
  font-size: 24rpx;
}

.load-more-link {
  color: #2563eb;
}

.fab-add-orb {
  position: fixed;
  right: 34rpx;
  bottom: calc(48rpx + env(safe-area-inset-bottom));
  z-index: 60;
  width: 118rpx;
  height: 118rpx;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rpx;
  background: radial-gradient(circle at 32% 28%, #60a5fa 0%, #2563eb 56%, #1d4ed8 100%);
  border: 2rpx solid rgba(255, 255, 255, 0.35);
  box-shadow:
    0 16rpx 32rpx rgba(37, 99, 235, 0.36),
    inset 0 4rpx 8rpx rgba(255, 255, 255, 0.38);
  color: #ffffff;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.fab-add-orb-pressed {
  transform: scale(0.93);
  box-shadow:
    0 8rpx 18rpx rgba(37, 99, 235, 0.28),
    inset 0 2rpx 6rpx rgba(255, 255, 255, 0.3);
}

.fab-add-plus {
  font-size: 40rpx;
  font-weight: 600;
  line-height: 1;
}

.fab-add-label {
  font-size: 21rpx;
  font-weight: 600;
  line-height: 1.2;
}
</style>
