<template>
  <view class="main">
    <view class="list">
      <view class="list_1">
        <text class="required">*</text>
        <view class="list_2">姓名</view>
      </view>
      <view class="list_2">{{ customerDetail.name || '--' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list">
      <view class="list_1">
        <text class="required">*</text>
        <view class="list_2">联系方式</view>
      </view>
      <view class="list_2">{{ customerDetail.tel || '--' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list">
      <view class="list_1">
        <text class="required">*</text>
        <view class="list_2">线索来源</view>
      </view>
      <view class="list_2">{{ customerDetail.source || '--' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list">
      <view class="list_1">
        <text class="required">*</text>
        <view class="list_2">预产期</view>
      </view>
      <view class="list_2">{{ customerDetail.dueDate || '--' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list_3">跟进记录</view>
    <view v-for="(item, index) in displayedLogs" :key="index" class="log-block">
      <view class="list_4">
        <view class="list_5">{{ item.followUpDate }}</view>
        <view v-if="item.customerTagName" class="list_6">{{ item.customerTagName }}</view>
      </view>
      <view class="list_7">
        <view>{{ item.notes }}</view>
        <view class="summary-line">核心问题总结：{{ item.issueSummary || '未填写' }}</view>
      </view>
    </view>

    <view v-if="followLogs.length > 1" class="unfold" @tap="toggleUnfold">
      <view class="unfold1">{{ collapsed ? '展开' : '收起' }}</view>
      <image
        :src="
          collapsed
            ? 'http://cdn.xiaodingdang1.com/2024/09/04/57905075dca143319f6b2e6dbf3f7b70.png'
            : 'http://cdn.xiaodingdang1.com/2024/09/09/383eb790266e4d13911b4d62a6b01920.png'
        "
        class="unfold-arrow"
      />
    </view>

    <view class="list">
      <view class="list_2">是否为有效客户</view>
      <view class="list_2">{{ customerDetail.isValid ? '是' : '否' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list">
      <view class="list_2">是否到店</view>
      <view class="list_2">{{ customerDetail.isToStore ? '是' : '否' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list">
      <view class="list_2">年龄</view>
      <view class="list_2">{{ customerDetail.age || '--' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list">
      <view class="list_2">宝妈生日</view>
      <view class="list_2">{{ customerDetail.momBirthday || '--' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list">
      <view class="list_2">地址</view>
      <view class="list_2">{{ customerDetail.address || '--' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="list">
      <view class="list_2">创建时间</view>
      <view class="list_2">{{ customerDetail.createTime || '--' }}</view>
    </view>
    <view class="fgx"></view>

    <view class="blank"></view>
    <view class="bottomBtn">
      <view class="bottomBtn_1">负责人：{{ customerDetail.followerName || '--' }}</view>
      <view class="bottomBtn_2" @tap="makePhoneCall">
        <image
          src="http://cdn.xiaodingdang1.com/2024/09/03/a65a44359ef74440a5399cd8563c4034.png"
          class="call-icon"
        />
        <view class="bottomBtn_3">联系他</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { fetchCustomerDetail } from '../api.js'

useShare()

const customerDetail = ref({})
const collapsed = ref(true)

const followLogs = computed(() => customerDetail.value.followUpLogs || [])
const displayedLogs = computed(() => (collapsed.value ? followLogs.value.slice(0, 1) : followLogs.value))

/**
 * 加载客户详细档案与历史跟进记录。
 *
 * @param {string} customerId 客户 ID
 */
async function loadDetail(customerId) {
  if (!customerId) return
  try {
    customerDetail.value = await fetchCustomerDetail(customerId)
  } catch (error) {
    uni.showToast({ title: error?.message || '获取客户详情失败', icon: 'none' })
  }
}

/**
 * 切换跟进记录展开与折叠状态。
 */
function toggleUnfold() {
  collapsed.value = !collapsed.value
}

/**
 * 拨打客户联系电话。
 */
function makePhoneCall() {
  const tel = customerDetail.value.tel
  if (!tel) {
    uni.showToast({ title: '暂无联系方式', icon: 'none' })
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

onLoad(options => {
  loadDetail(options?.id || options?.customerId || '')
})
</script>

<style scoped>
.main {
  padding: 0 32rpx;
  min-height: 100vh;
  background: #ffffff;
}

.required {
  color: #ff0000;
}

.list {
  display: flex;
  justify-content: space-between;
  padding: 24rpx 0;
}

.list_1 {
  display: flex;
}

.list_2 {
  color: #333333;
  font-size: 28rpx;
}

.list_3 {
  color: #333333;
  font-size: 28rpx;
  padding: 24rpx 0 12rpx;
  font-weight: 600;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
}

.log-block {
  margin-bottom: 20rpx;
}

.list_4 {
  display: flex;
  align-items: center;
}

.list_5 {
  color: #333333;
  font-size: 28rpx;
  font-weight: bold;
}

.list_6 {
  margin-left: 12rpx;
  background: #b7c6f1;
  color: #3f6fff;
  font-size: 24rpx;
  border-radius: 6rpx;
  padding: 8rpx 18rpx;
}

.list_7 {
  font-size: 28rpx;
  color: #333333;
  margin-top: 14rpx;
  line-height: 1.5;
}

.summary-line {
  margin-top: 8rpx;
  color: #64748b;
  font-size: 24rpx;
}

.unfold {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  margin: 16rpx 0;
}

.unfold1 {
  font-size: 28rpx;
  color: #3f6fff;
}

.unfold-arrow {
  width: 22rpx;
  height: 14rpx;
}

.blank {
  height: 200rpx;
}

.bottomBtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  padding: 24rpx 32rpx calc(36rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid #f1f5f9;
}

.bottomBtn_1 {
  color: #3f6fff;
  font-size: 28rpx;
  font-weight: bold;
}

.bottomBtn_2 {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40%;
  height: 80rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 28rpx;
  border-radius: 80rpx;
}

.call-icon {
  width: 24rpx;
  height: 24rpx;
}

.bottomBtn_3 {
  margin-left: 10rpx;
}
</style>
