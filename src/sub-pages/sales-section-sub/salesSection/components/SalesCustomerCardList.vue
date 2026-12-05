<template>
  <view class="customer-list">
    <view
      v-for="(item, index) in list"
      :key="item.customerId || index"
      class="customer-item"
      @tap="emit('item-tap', item.customerId)"
    >
      <!-- 顶部：头像 + 姓名电话 + 意向徽章 -->
      <view class="item-header">
        <view class="item-user-info">
          <view class="avatar-bg">
            <view class="icon-svg icon-user text-blue-600"></view>
          </view>
          <view class="user-details">
            <view class="user-name-phone">
              <text class="user-name">{{ item.name }}</text>
              <view
                v-if="item.tel"
                class="phone-wrap"
                @tap.stop="emit('phone-call', item.tel)"
              >
                <view class="icon-svg icon-phone"></view>
                <text class="user-phone">
                  {{ isSalesRole ? maskPhone(item.tel) : item.tel }}
                </text>
              </view>
            </view>

            <view v-if="!isSalesRole" class="user-sales">
              <view class="icon-svg icon-user-small"></view>
              <text>业务负责人：</text>
              <text class="sales-name">{{ item.followerName || '未分配' }}</text>
            </view>

            <view v-if="isSalesRole" class="user-sales">
              <view
                class="follow-status-tag"
                :class="item.leadStatus === 'FOLLOWED_UP' ? 'tag-followed' : 'tag-not-followed'"
              >
                {{ item.leadStatus === 'FOLLOWED_UP' ? '已跟进' : '未跟进' }}
              </view>
            </view>
          </view>
        </view>

        <view class="intent-badge-group">
          <view
            v-if="item.intentLeve"
            class="intent-badge"
            :class="
              item.intentLeve === '高意向'
                ? 'intent-high'
                : item.intentLeve === '中意向'
                  ? 'intent-medium'
                  : 'intent-low'
            "
          >
            {{ item.intentLeve }}
          </view>
          <view v-if="item.isContract" class="contract-badge">已成交</view>
        </view>
      </view>

      <!-- 跟进日志 -->
      <view v-if="item.intentLeveRecords && item.intentLeveRecords.length > 0" class="item-tracking">
        <view class="tracking-log">
          <text class="log-note">
            最新日志：{{ item.intentLeveRecords[item.intentLeveRecords.length - 1].note }}
          </text>
        </view>
        <view v-if="item.intentLeveRecords.length > 1" class="tracking-flow">
          <view
            class="flow-tag"
            :class="item.intentLeveRecords[0].intentLeve === '高意向' ? 'bg-red' : 'bg-blue'"
          >
            {{ formatShortIntent(item.intentLeveRecords[0].intentLeve) }}
          </view>
          <text class="flow-arrow">→</text>
          <view
            class="flow-tag"
            :class="item.intentLeveRecords[1].intentLeve === '高意向' ? 'bg-red' : 'bg-blue'"
          >
            {{ formatShortIntent(item.intentLeveRecords[1].intentLeve) }}
          </view>
        </view>
      </view>

      <!-- SALES 额外信息行 -->
      <view v-if="isSalesRole" class="item-meta-row">
        <view class="meta-tag">
          <text class="meta-label">意向：</text>
          <text
            class="meta-val"
            :class="
              item.intentLeve === '中意向'
                ? 'meta-medium'
                : item.intentLeve === '低意向'
                  ? 'meta-low'
                  : 'meta-high'
            "
          >
            {{ item.intentLeve }}
          </text>
        </view>
        <view class="meta-tag">
          <text class="meta-label">有效：</text>
          <text class="meta-val" :class="item.isValid ? 'meta-yes' : 'meta-muted'">
            {{ item.isValid ? '是' : '否' }}
          </text>
        </view>
        <view class="meta-tag">
          <text class="meta-label">到店：</text>
          <text class="meta-val" :class="item.isToStore ? 'meta-yes' : 'meta-muted'">
            {{ item.isToStore ? '是' : '否' }}
          </text>
        </view>
      </view>

      <!-- 非 SALES 底部行 -->
      <view v-if="!isSalesRole" class="item-footer">
        <view class="created-time">
          <view class="icon-svg icon-clock"></view>
          <text>创建时间：{{ item.createTime || '-' }}</text>
        </view>
        <view class="footer-btns footer-btns-right">
          <view class="ai-analysis-btn" @tap.stop="emit('ai-analysis', item)">
            <view class="icon-svg icon-sparkles ai-analysis-icon"></view>
            <text>AI 分析</text>
          </view>
          <button
            v-if="item.hasTrack"
            class="view-remark-btn view-trajectory-btn"
            @tap.stop="emit('trajectory', item.customerId)"
          >
            轨迹
          </button>
          <button class="view-remark-btn">备注</button>
        </view>
      </view>

      <!-- SALES 底部行 -->
      <view v-if="isSalesRole" class="item-footer">
        <view class="created-time">
          <view class="icon-svg icon-clock"></view>
          <text>预产：{{ item.dueDate || '-' }}</text>
        </view>
        <view class="footer-btns">
          <view
            v-if="item.followerId"
            class="footer-tag-btn btn-sendback"
            @tap.stop="emit('send-back', item.customerId)"
          >
            退回公海
          </view>
          <view class="ai-analysis-btn" @tap.stop="emit('ai-analysis', item)">
            <view class="icon-svg icon-sparkles ai-analysis-icon"></view>
            <text>AI 分析</text>
          </view>
          <view class="footer-tag-btn btn-follow" @tap.stop="emit('follow-up', item)">
            写跟进
          </view>
        </view>
      </view>

      <!-- SALES 快捷操作栏 -->
      <view v-if="isSalesRole" class="item-actions">
        <view class="action-item" @tap.stop="emit('phone-call', item.tel)">
          <view class="icon-svg action-icon icon-phone text-blue-600"></view>
          <text class="action-text">打电话</text>
        </view>
        <view class="action-item" @tap.stop="emit('remind', item)">
          <view class="icon-svg action-icon icon-bell text-amber-600"></view>
          <text class="action-text">{{ item.reminderId ? '修改提醒' : '创建提醒' }}</text>
        </view>
        <view class="action-item" @tap.stop="emit('view-detail', item.customerId)">
          <view class="icon-svg action-icon icon-eye text-gray-500"></view>
          <text class="action-text">查看</text>
        </view>
        <view
          v-if="item.hasTrack"
          class="action-item"
          @tap.stop="emit('trajectory', item.customerId)"
        >
          <view class="icon-svg action-icon icon-activity text-cyan-600"></view>
          <text class="action-text">轨迹</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { maskPhone } from '../../../../utils/formatters.js'

defineProps({
  list: {
    type: Array,
    default: () => [],
  },
  isSalesRole: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'item-tap',
  'phone-call',
  'ai-analysis',
  'trajectory',
  'send-back',
  'follow-up',
  'remind',
  'view-detail',
])

/**
 * 将意向度名称简写为单字标签（高/中/低）。
 *
 * @param {string} level 意向度名称
 * @returns {string} 单字简写
 */
function formatShortIntent(level) {
  if (level === '高意向') return '高'
  if (level === '低意向') return '低'
  return '中'
}
</script>

<style lang="scss" scoped>
@import '../sales-list.scss';
</style>
