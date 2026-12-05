<template>
  <view class="list1" @tap="onCardTap">
    <view class="list1_1">
      <view class="list1_5">
        <view class="list1_2">{{ item.name }}</view>
        <view class="list1_3">{{ item.tel }}</view>
      </view>
      <view class="intent-group">
        <view :class="intentTagClass">{{ item.intentLeve }}</view>
        <view v-if="item.isContract" class="contract-tag">已成交</view>
      </view>
    </view>

    <view v-if="records.length > 0" class="list2">
      <view class="log-row">
        <text class="log-label">操作日志：</text>
        <text class="log-value">{{ lastRecord.note }}</text>
      </view>
      <view class="log-row">
        <text class="log-label">操作时间：</text>
        <text class="log-value">{{ lastRecord.createTime }}</text>
      </view>
    </view>

    <view v-if="records.length > 0" class="tag">
      <view class="tag_1">{{ shortIntent(records[0].intentLeve) }}</view>
      <view v-if="records.length > 1" class="tag_2">→</view>
      <view v-if="records.length > 1" class="tag_3">{{ shortIntent(records[1].intentLeve) }}</view>
    </view>

    <view class="list3">
      <view class="list3_1">
        <view class="list3_2">
          <image
            src="http://cdn.xiaodingdang1.com/2024/09/03/21b9b93982bc421fb4cf954843b38c97.png"
            class="row-icon"
          />
          <view class="list3_3">业务负责人：</view>
        </view>
        <view class="list3_4">{{ item.followerName }}</view>
      </view>
    </view>

    <view class="list4">
      <view class="list3_1">
        <view class="list3_2">
          <image
            src="http://cdn.xiaodingdang1.com/2024/09/03/21b9b93982bc421fb4cf954843b38c97.png"
            class="row-icon"
          />
          <view class="list3_3">创建时间：</view>
        </view>
        <view class="list3_5">{{ item.createTime }}</view>
      </view>
    </view>

    <view class="list5">
      <view v-if="item.hasTrack" class="trajectory-btn" @tap.stop="onJumpTrajectory">轨迹</view>
      <view class="list5_1" @tap.stop="onButtonTap">备注</view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    default: () => ({}),
  },
  isButtonAction: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['action'])

const records = computed(() =>
  Array.isArray(props.item?.intentLeveRecords) ? props.item.intentLeveRecords : [],
)
const lastRecord = computed(() => records.value[records.value.length - 1] || {})

const intentTagClass = computed(() => {
  const level = props.item?.intentLeve
  if (level === '高意向') return 'list1_4'
  if (level === '中意向') return 'list1_8'
  if (level === '低意向') return 'list1_9'
  return ''
})

/**
 * 将意向度文字缩写为单字标签。
 *
 * @param {string} val 意向度文案
 * @returns {string} 单字简称
 */
function shortIntent(val) {
  if (val === '高意向') return '高'
  if (val === '中意向') return '中'
  if (val === '低意向') return '低'
  return ''
}

/**
 * 触发客户卡片操作事件。
 *
 * @returns {void}
 */
function emitAction() {
  emit('action', {
    detail: {
      item: props.item,
      customerid: props.item?.customerId,
    },
  })
}

/**
 * 处理整卡点击（非按钮模式下生效）。
 *
 * @returns {void}
 */
function onCardTap() {
  if (!props.isButtonAction) {
    emitAction()
  }
}

/**
 * 处理备注按钮点击。
 *
 * @returns {void}
 */
function onButtonTap() {
  if (props.isButtonAction) {
    emitAction()
  }
}

/**
 * 跳转至客户轨迹详情页。
 *
 * @returns {void}
 */
function onJumpTrajectory() {
  const customerId = props.item?.customerId
  if (!customerId) return
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/trajectoryDetail/index?customerId=${String(customerId)}`,
  })
}
</script>

<style scoped lang="scss">
.list1 {
  background: var(--glass-bg, rgba(255, 255, 255, 0.92));
  border: 1rpx solid var(--glass-border, rgba(255, 255, 255, 0.6));
  border-radius: var(--radius-lg, 24rpx);
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: var(--shadow-md, 0 8rpx 16rpx rgba(22, 78, 99, 0.06));
}

.list1_1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10rpx;
}

.list1_5 {
  display: flex;
  align-items: center;
}

.list1_2 {
  color: #1e293b;
  font-size: 32rpx;
  font-weight: bold;
}

.list1_3 {
  color: #333333;
  font-size: 30rpx;
  margin-left: 20rpx;
}

.intent-group {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
}

.list1_4 {
  padding: 8rpx 18rpx;
  background: #e8eeff;
  border-radius: 6rpx;
  color: #1456f0;
  font-size: 24rpx;
}

.list1_8 {
  padding: 8rpx 18rpx;
  background: #fff0e7;
  border-radius: 6rpx;
  color: #ff6c11;
  font-size: 24rpx;
}

.list1_9 {
  padding: 8rpx 18rpx;
  background: #e7f8f1;
  border-radius: 6rpx;
  color: #0bbd71;
  font-size: 24rpx;
}

.contract-tag {
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  background: #e7f8f1;
  color: #0bbd71;
  font-size: 24rpx;
}

.list2 {
  background: rgba(8, 145, 178, 0.04);
  border-left: 6rpx solid var(--color-primary, #0891b2);
  padding: 16rpx 24rpx;
  border-radius: 0 8rpx 8rpx 0;
  margin: 24rpx 0;
  font-size: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.log-row {
  display: flex;
  align-items: flex-start;
  line-height: 1.4;
}

.log-label {
  color: #475569;
  flex-shrink: 0;
  font-weight: 500;
}

.log-value {
  color: #164e63;
  flex: 1;
  word-break: break-all;
}

.tag {
  display: flex;
  align-items: center;
}

.tag_1,
.tag_3 {
  width: 40rpx;
  height: 40rpx;
  text-align: center;
  line-height: 40rpx;
  color: #ffffff;
  font-size: 24rpx;
  border-radius: 6rpx;
}

.tag_1 {
  background: #ef4444;
}

.tag_3 {
  background: #3b82f6;
}

.tag_2 {
  margin: 0 12rpx;
  color: #94a3b8;
}

.list3 {
  margin-top: 24rpx;
}

.list4 {
  margin-top: 20rpx;
}

.list3_1 {
  display: flex;
  font-size: 28rpx;
  align-items: center;
}

.list3_2 {
  display: flex;
  align-items: center;
}

.row-icon {
  width: 30rpx;
  height: 30rpx;
}

.list3_3 {
  margin-left: 10rpx;
  color: #64748b;
}

.list3_4 {
  color: #2563eb;
  font-weight: 500;
}

.list3_5 {
  color: #64748b;
}

.list5 {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: 24rpx;
  gap: 16rpx;
}

.list5_1 {
  padding: 12rpx 32rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  font-size: 22rpx;
  color: #ffffff;
  white-space: nowrap;
}

.trajectory-btn {
  padding: 12rpx 32rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #0891b2, #22d3ee);
  font-size: 22rpx;
  color: #ffffff;
  white-space: nowrap;
}
</style>
