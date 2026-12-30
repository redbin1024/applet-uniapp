<template>
  <view class="ai-card-list">
    <view
      v-for="(item, index) in list"
      :key="item.customerId || index"
      class="ai-card"
      :class="{ 'is-expanded': isExpanded(item.customerId) }"
      @tap="emit('toggle-expand', item)"
    >
      <!-- 卡片主体 -->
      <view class="card-main">
        <!-- 顶部：头像 + 客户信息 + 意向状态 -->
        <view class="card-top">
          <view class="card-avatar">
            <text class="avatar-char">{{ avatarText(item.name) }}</text>
          </view>

          <view class="card-identity">
            <view class="identity-row">
              <text class="customer-name">{{ item.name }}</text>
              <view
                v-if="item.tel"
                class="phone-pill"
                @tap.stop="emit('phone-call', item.tel)"
              >
                <view class="icon-svg icon-phone phone-icon"></view>
                <text class="phone-text">
                  {{ isSalesRole ? maskPhone(item.tel) : item.tel }}
                </text>
              </view>
            </view>

            <view class="meta-line">
              <template v-if="!isSalesRole">
                <text class="meta-item">负责人：{{ item.followerName || '未分配' }}</text>
                <text class="meta-dot">·</text>
                <text class="meta-item">{{ formatShortDate(item.createTime) }}</text>
              </template>
              <template v-else>
                <text
                  class="status-pill"
                  :class="item.leadStatus === 'FOLLOWED_UP' ? 'is-followed' : 'is-pending'"
                >
                  {{ item.leadStatus === 'FOLLOWED_UP' ? '已跟进' : '未跟进' }}
                </text>
                <text class="meta-item">预产：{{ item.dueDate || '-' }}</text>
                <text v-if="item.isToStore" class="meta-pill">已到店</text>
              </template>
            </view>
          </view>

          <view class="badge-col">
            <view
              v-if="item.intentLeve"
              class="intent-tag"
              :class="intentClass(item.intentLeve)"
            >
              {{ item.intentLeve }}
            </view>
            <view v-if="item.isContract" class="contract-tag">已成交</view>
          </view>
        </view>

        <!-- 未展开时的最新跟进预览 -->
        <view
          v-if="!isExpanded(item.customerId) && latestNote(item)"
          class="latest-preview"
        >
          <text class="preview-label">最新跟进</text>
          <text class="preview-text">{{ latestNote(item) }}</text>
        </view>

        <!-- 快捷操作行：左侧详情/轨迹，右侧保留 AI 分析 + 修改 -->
        <view class="card-toolbar">
          <view class="toolbar-left">
            <text class="toolbar-link" @tap.stop="emit('item-tap', item.customerId)">
              客户详情 ›
            </text>
            <text
              v-if="item.hasTrack"
              class="toolbar-link is-cyan"
              @tap.stop="emit('trajectory', item.customerId)"
            >
              轨迹 ›
            </text>
          </view>
          <view class="toolbar-right">
            <button
              class="mini-btn mini-btn-ai"
              @tap.stop="emit('ai-analysis', item)"
            >
              <view class="icon-svg icon-sparkles mini-ai-icon"></view>
              <text>AI 分析</text>
            </button>
            <button
              class="mini-btn mini-btn-edit"
              @tap.stop="emit('edit-customer', item.customerId)"
            >
              修改
            </button>
          </view>
        </view>
      </view>

      <!-- 展开区：跟进记录列表（每条可发起 AI 分析） -->
      <view v-if="isExpanded(item.customerId)" class="expand-body">
        <view class="expand-section-head">
          <view class="section-title-wrap">
            <view class="section-bar"></view>
            <text class="section-title">跟进记录</text>
            <text v-if="followUpState(item.customerId).loaded" class="section-count">
              共 {{ followUpState(item.customerId).total }} 条
            </text>
          </view>
        </view>

        <!-- 加载中 -->
        <view
          v-if="followUpState(item.customerId).loading && !followUpState(item.customerId).rows.length"
          class="expand-state"
        >
          <view class="state-spinner"></view>
          <text class="state-text">正在加载跟进记录…</text>
        </view>

        <!-- 加载失败 -->
        <view
          v-else-if="followUpState(item.customerId).error && !followUpState(item.customerId).rows.length"
          class="expand-state is-error"
        >
          <text class="state-text">{{ followUpState(item.customerId).error }}</text>
          <button
            class="state-action-btn"
            @tap.stop="emit('retry-logs', item.customerId)"
          >
            重新加载
          </button>
        </view>

        <!-- 空态 -->
        <view
          v-else-if="followUpState(item.customerId).loaded && !followUpState(item.customerId).rows.length"
          class="expand-state"
        >
          <text class="state-text">该客户暂无跟进记录</text>
          <button
            v-if="!historyOnly"
            class="state-action-btn"
            @tap.stop="emit('follow-up', item)"
          >
            去写第一条跟进
          </button>
        </view>

        <!-- 跟进记录卡片流 -->
        <view v-else class="record-list">
          <view
            v-for="(record, rIdx) in followUpState(item.customerId).rows"
            :key="record.id || record.followUpDate || rIdx"
            class="record-card"
          >
            <view class="record-head">
              <view class="record-head-left">
                <view class="record-index">{{ rIdx + 1 }}</view>
                <text class="record-date">{{ record.followUpDate || '历史跟进' }}</text>
                <text v-if="record.customerTagName" class="record-tag">
                  {{ record.customerTagName }}
                </text>
              </view>
            </view>

            <view v-if="record.notes" class="record-notes">{{ record.notes }}</view>

            <view class="record-summary-box">
              <text class="record-summary-label">核心问题总结</text>
              <text class="record-summary-text">{{ record.issueSummary || '未填写' }}</text>
            </view>

            <view
              v-if="followUpAiEnabled && record.notes"
              class="record-footer"
            >
              <button
                class="record-ai-btn"
                @tap.stop="emit('analyze-record', { customer: item, record })"
              >
                <view class="icon-svg icon-sparkles ai-btn-icon"></view>
                <text>AI 分析</text>
              </button>
            </view>
          </view>

          <!-- 加载更多 -->
          <view
            v-if="followUpState(item.customerId).rows.length < followUpState(item.customerId).total"
            class="load-more-wrap"
          >
            <button
              class="load-more-btn"
              :disabled="followUpState(item.customerId).loadingMore"
              @tap.stop="emit('load-more-logs', item.customerId)"
            >
              {{
                followUpState(item.customerId).loadingMore
                  ? '加载中…'
                  : `加载更多跟进（还有 ${followUpState(item.customerId).total - followUpState(item.customerId).rows.length} 条）`
              }}
            </button>
          </view>
        </view>
      </view>

      <!-- 卡片底部居中：醒目、易点击的展开/折叠通栏按钮 -->
      <view
        class="card-expand-bar"
        :class="{ 'is-open': isExpanded(item.customerId) }"
        hover-class="card-expand-bar-hover"
      >
        <text class="expand-bar-text">
          {{
            isExpanded(item.customerId)
              ? '收起跟进记录'
              : '展开跟进记录'
          }}
        </text>
        <text
          v-if="followUpState(item.customerId).loaded"
          class="expand-bar-count"
        >
          ({{ followUpState(item.customerId).total }})
        </text>
        <view
          class="expand-bar-chevron"
          :class="{ 'is-open': isExpanded(item.customerId) }"
        ></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { maskPhone } from '../../../../../utils/formatters.js'

const EMPTY_STATE = Object.freeze({
  loading: false,
  loadingMore: false,
  loaded: false,
  error: '',
  rows: [],
  total: 0,
  pageNum: 0,
})

const props = defineProps({
  list: {
    type: Array,
    default: () => [],
  },
  isSalesRole: {
    type: Boolean,
    default: false,
  },
  expandedIds: {
    type: Object,
    default: () => ({}),
  },
  followUpMap: {
    type: Object,
    default: () => ({}),
  },
  historyOnly: Boolean,
  followUpAiEnabled: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'toggle-expand',
  'load-more-logs',
  'retry-logs',
  'analyze-record',
  'item-tap',
  'phone-call',
  'ai-analysis',
  'edit-customer',
  'trajectory',
  'follow-up',
])

/**
 * 将长整型客户 ID 安全转换为字符串键。
 *
 * @param {string | number | null | undefined} id 客户 ID
 * @returns {string} 字符串键
 */
function idKeyOf(id) {
  if (id === undefined || id === null) return ''
  return String(id)
}

/**
 * 判断卡片是否已展开。
 *
 * @param {string | number} id 客户 ID
 * @returns {boolean} 是否展开
 */
function isExpanded(id) {
  return Boolean(props.expandedIds[idKeyOf(id)])
}

/**
 * 读取指定客户的跟进加载状态。
 *
 * @param {string | number} id 客户 ID
 * @returns {Record<string, any>} 状态对象
 */
function followUpState(id) {
  return props.followUpMap[idKeyOf(id)] || EMPTY_STATE
}

/**
 * 取客户姓名首字作为头像文字。
 *
 * @param {string} name 客户姓名
 * @returns {string} 首字
 */
function avatarText(name) {
  const text = String(name || '').trim()
  return text ? text.slice(0, 1) : '客'
}

/**
 * 返回意向度对应的样式类。
 *
 * @param {string} level 意向度
 * @returns {string} 类名
 */
function intentClass(level) {
  if (level === '高意向') return 'is-high'
  if (level === '中意向') return 'is-medium'
  return 'is-low'
}

/**
 * 裁剪时间展示为更紧凑的日期格式。
 *
 * @param {string} value 原始时间
 * @returns {string} 简短日期
 */
function formatShortDate(value) {
  const s = String(value || '').trim()
  if (!s) return '-'
  return s.length >= 16 ? s.slice(0, 16) : s
}

/**
 * 读取列表自带的最新一条跟进日志摘要。
 *
 * @param {Record<string, any>} item 客户数据项
 * @returns {string} 最新日志内容
 */
function latestNote(item) {
  const records = item?.intentLeveRecords
  if (!Array.isArray(records) || !records.length) return ''
  return String(records[records.length - 1]?.note || '').trim()
}
</script>

<style lang="scss" scoped>
.ai-card-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.ai-card {
  border-radius: 28rpx;
  background: #ffffff;
  border: 1rpx solid #e8eef7;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, 0.045);
  overflow: hidden;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.ai-card.is-expanded {
  border-color: #bfdbfe;
  box-shadow: 0 12rpx 32rpx rgba(37, 99, 235, 0.09);
}

.card-main {
  padding: 28rpx 26rpx 20rpx;
}

.card-top {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.card-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #e0ecff 0%, #dbeafe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-char {
  font-size: 34rpx;
  font-weight: 700;
  color: #1d4ed8;
}

.card-identity {
  flex: 1;
  min-width: 0;
}

.identity-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
}

.customer-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
}

.phone-pill {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: #f1f5f9;
  color: #475569;
}

.phone-pill:active {
  background: #e2e8f0;
}

.phone-icon {
  width: 22rpx;
  height: 22rpx;
  color: #3b82f6;
}

.phone-text {
  font-size: 23rpx;
  color: #475569;
}

.meta-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 10rpx;
  font-size: 23rpx;
  color: #64748b;
}

.meta-dot {
  color: #cbd5e1;
}

.status-pill {
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
  font-size: 21rpx;
  font-weight: 600;
}

.status-pill.is-followed {
  background: #ecfdf5;
  color: #059669;
}

.status-pill.is-pending {
  background: #fff7ed;
  color: #c2410c;
}

.meta-pill {
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 21rpx;
}

.badge-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
  flex-shrink: 0;
}

.intent-tag {
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 600;
  line-height: 1.35;
}

.intent-tag.is-high {
  background: #e8eeff;
  color: #1d4ed8;
}

.intent-tag.is-medium {
  background: #fff1e6;
  color: #ea580c;
}

.intent-tag.is-low {
  background: #e8faf0;
  color: #059669;
}

.contract-tag {
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: #ecfdf5;
  color: #059669;
  font-size: 21rpx;
  font-weight: 600;
}

/* 最新跟进预览 */
.latest-preview {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-top: 20rpx;
  padding: 16rpx 18rpx;
  border-radius: 16rpx;
  background: #f8fafc;
  border-left: 6rpx solid #60a5fa;
}

.preview-label {
  flex-shrink: 0;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 20rpx;
  font-weight: 600;
  line-height: 1.5;
}

.preview-text {
  flex: 1;
  min-width: 0;
  font-size: 24rpx;
  color: #475569;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 辅助操作行 */
.card-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 18rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f1f5f9;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.toolbar-link {
  font-size: 24rpx;
  font-weight: 500;
  color: #475569;
}

.toolbar-link.is-cyan {
  color: #0891b2;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.mini-btn,
.state-action-btn,
.record-ai-btn,
.load-more-btn {
  margin: 0;
}

.mini-btn::after,
.state-action-btn::after,
.record-ai-btn::after,
.load-more-btn::after {
  border: none;
}

.mini-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  height: 58rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 600;
  line-height: 58rpx;
}

.mini-btn-ai {
  background: linear-gradient(135deg, #4f7cff 0%, #6366f1 65%, #0ea5e9 140%);
  color: #ffffff;
  box-shadow: 0 6rpx 16rpx -6rpx rgba(79, 124, 255, 0.75);
}

.mini-ai-icon {
  width: 24rpx;
  height: 24rpx;
  background-color: #ffffff;
}

.mini-btn-edit {
  background: #eff6ff;
  border: 1rpx solid #bfdbfe;
  color: #1d4ed8;
}

/* 展开的跟进记录区 */
.expand-body {
  padding: 24rpx 24rpx 20rpx;
  background: #f6f9ff;
  border-top: 1rpx solid #e2ecff;
}

.expand-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.section-title-wrap {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.section-bar {
  width: 8rpx;
  height: 26rpx;
  border-radius: 6rpx;
  background: linear-gradient(180deg, #3b82f6 0%, #6366f1 100%);
}

.section-title {
  font-size: 27rpx;
  font-weight: 700;
  color: #1e293b;
}

.section-count {
  font-size: 23rpx;
  color: #64748b;
}

.expand-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  padding: 36rpx 20rpx;
  border-radius: 20rpx;
  background: #ffffff;
  border: 1rpx solid #e8eef7;
}

.state-spinner {
  width: 36rpx;
  height: 36rpx;
  border: 4rpx solid #dbeafe;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: ai-spin 0.8s linear infinite;
}

@keyframes ai-spin {
  to {
    transform: rotate(360deg);
  }
}

.state-text {
  font-size: 25rpx;
  color: #64748b;
}

.expand-state.is-error .state-text {
  color: #dc2626;
}

.state-action-btn {
  padding: 12rpx 30rpx;
  border-radius: 999rpx;
  background: #2563eb;
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 600;
  line-height: 1.4;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.record-card {
  padding: 22rpx 24rpx;
  border-radius: 20rpx;
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  box-shadow: 0 4rpx 12rpx rgba(15, 23, 42, 0.025);
}

.record-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 14rpx;
}

.record-head-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10rpx;
}

.record-index {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  font-size: 21rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.record-date {
  font-size: 24rpx;
  font-weight: 600;
  color: #334155;
}

.record-tag {
  padding: 3rpx 14rpx;
  border-radius: 999rpx;
  background: #e0ecff;
  color: #1d4ed8;
  font-size: 21rpx;
  font-weight: 500;
}

.record-notes {
  font-size: 26rpx;
  color: #1e293b;
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.record-summary-box {
  margin-top: 14rpx;
  padding: 14rpx 16rpx;
  border-radius: 14rpx;
  background: #f8fafc;
  border: 1rpx solid #e2e8f0;
}

.record-summary-label {
  display: block;
  font-size: 21rpx;
  font-weight: 600;
  color: #3b82f6;
  margin-bottom: 6rpx;
}

.record-summary-text {
  display: block;
  font-size: 24rpx;
  color: #475569;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.record-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 16rpx;
  padding-top: 14rpx;
  border-top: 1rpx solid #f1f5f9;
}

.record-ai-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 64rpx;
  padding: 0 28rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #4f7cff 0%, #6366f1 60%, #0ea5e9 135%);
  color: #ffffff;
  font-size: 25rpx;
  font-weight: 600;
  line-height: 64rpx;
  box-shadow: 0 8rpx 18rpx -6rpx rgba(79, 124, 255, 0.7);
}

.ai-btn-icon {
  width: 26rpx;
  height: 26rpx;
  background-color: #ffffff;
}

.load-more-wrap {
  margin-top: 6rpx;
}

.load-more-btn {
  width: 100%;
  height: 74rpx;
  line-height: 74rpx;
  border-radius: 16rpx;
  background: #ffffff;
  border: 1rpx solid #dbeafe;
  color: #2563eb;
  font-size: 24rpx;
  font-weight: 600;
}

/* 卡片底部居中展开/折叠通栏按钮 */
.card-expand-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  height: 84rpx;
  background: #f8fbff;
  border-top: 1rpx solid #e8f0fe;
  color: #2563eb;
}

.card-expand-bar.is-open {
  background: #eff6ff;
  border-top-color: #dbeafe;
}

.card-expand-bar-hover {
  background: #dbeafe;
}

.expand-bar-text {
  font-size: 26rpx;
  font-weight: 600;
  letter-spacing: 0.5rpx;
}

.expand-bar-count {
  font-size: 24rpx;
  font-weight: 500;
  color: #60a5fa;
}

.expand-bar-chevron {
  width: 16rpx;
  height: 16rpx;
  border-right: 3.5rpx solid #2563eb;
  border-bottom: 3.5rpx solid #2563eb;
  transform: rotate(45deg);
  margin-top: -6rpx;
  transition: transform 0.2s ease, margin-top 0.2s ease;
}

.expand-bar-chevron.is-open {
  transform: rotate(225deg);
  margin-top: 6rpx;
}

/* 图标 */
.icon-svg {
  width: 28rpx;
  height: 28rpx;
  background-color: currentColor;
  -webkit-mask-size: cover;
  mask-size: cover;
}

.icon-phone {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'/%3E%3C/svg%3E");
}

.icon-sparkles {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z'/%3E%3Cpath d='M20 3v4'/%3E%3Cpath d='M22 5h-4'/%3E%3C/svg%3E");
}
</style>
