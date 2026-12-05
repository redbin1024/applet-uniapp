<script setup>
import { ref, shallowRef } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { getBossCustomerPage, getBossReminders } from '../../../api/boss.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const reminders = shallowRef([])
const { items: leadList, loading, hasMore, error, loadMore } = usePagination(
  (pageNum, pageSize) => getBossCustomerPage({ pageNum, pageSize }),
  { pageSize: 10, key: 'customerId' },
)

/** 获取老板端提醒事项列表 */
async function fetchReminders() {
  try {
    reminders.value = await getBossReminders()
  } catch (err) {
    console.error('[BossIndex] 获取提醒事项失败:', err)
  }
}

onLoad(() => {
  loadMore()
  fetchReminders()
})
onReachBottom(loadMore)

/** 根据客户意向度返回对应标签样式类名 */
function intentionClass(level) {
  if (level === '高意向') return 'badge-high'
  if (level === '中意向') return 'badge-mid'
  return 'badge-low'
}

/** 跳转到房间管理页面 */
function goRoomManagement() {
  uni.navigateTo({ url: '/sub-pages/boss-terminal-sub/roomManagement/roomManagement' })
}

/** 跳转到全部客资跟踪列表页 */
function goLeadList() {
  uni.navigateTo({ url: '/sub-pages/boss-terminal-sub/list/list' })
}

/** 跳转到客资写跟进页面 */
function goFollowUp(customerId) {
  uni.navigateTo({ url: '/pages/newTailAfter/followUp/followUp?customerId=' + customerId })
}

/** 跳转到客资事项提醒页面 */
function goEventReminder(customerId) {
  uni.navigateTo({ url: '/pages/newTailAfter/eventReminder/eventReminder?customerId=' + customerId })
}

/** 调起系统拨号联系客户 */
function makePhoneCall(phoneNumber) {
  if (!phoneNumber) return
  uni.makePhoneCall({ phoneNumber: String(phoneNumber) })
}

/** 跳转到老板端客资跟踪详情页 */
function goDetail(customerId) {
  uni.navigateTo({ url: '/sub-pages/boss-terminal-sub/listDetails/listDetails?customerId=' + customerId })
}
</script>

<template>
  <view class="main">
    <PageNavigation title="客资跟踪" />
    <view class="mains">
      <view class="content">
        <image
          src="http://cdn.xiaodingdang1.com/2024/08/13/8d54fc91761a4377b0e1df191af3d414.png"
          class="banner-img"
        />

        <view class="inform">
          <view class="inform2">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/23/67ace539e3244b76b69be4a5c3641cdf.png"
              class="inform-avatar"
            />
          </view>
          <view class="inform3">
            <view v-for="(item, idx) in reminders" :key="idx" class="inform1">
              <view :class="item.status ? 'inform1-done' : 'inform1-pending'">
                {{ item.status ? '已跟进' : '未跟进' }}
              </view>
              <view class="inform1-title">{{ item.title }}</view>
              <view class="inform1-arrow">
                <image
                  src="http://cdn.xiaodingdang1.com/2024/08/13/d7b6bb05b08149e3975da8ae4a49ec33.png"
                  class="arrow-sm"
                />
              </view>
            </view>
          </view>
        </view>

        <view class="instrument">
          <view class="instrument-title">销售工具</view>
          <view class="instrument1">
            <view class="instrument1-item" @tap="goLeadList">
              <image
                src="http://cdn.xiaodingdang1.com/2024/08/27/5fa087445cbc4113a93c135c424cfc03.png"
                class="tool-icon"
              />
              <view class="instrument1-label">客资跟踪</view>
            </view>
            <view class="instrument1-item" @tap="goRoomManagement">
              <image
                src="http://cdn.xiaodingdang1.com/2024/08/27/b46b5ae9bdb142719ca7ad91bbbc761e.png"
                class="tool-icon"
              />
              <view class="instrument1-label">房间管理</view>
            </view>
          </view>
        </view>

        <view class="all-personal">
          <view class="all-personal-title">全部线索</view>
          <view class="all-personal-more" @tap="goLeadList">
            <view class="all-personal-text">全部</view>
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/13/d7b6bb05b08149e3975da8ae4a49ec33.png"
              class="arrow-sm arrow-gap"
            />
          </view>
        </view>

        <view
          v-for="item in leadList"
          :key="item.customerId"
          class="list"
          @tap="goDetail(item.customerId)"
        >
          <view class="list1">
            <view class="list1-name-row">
              <view>{{ item.name }}</view>
              <view class="phone">{{ item.tel }}</view>
            </view>
            <view v-if="item.intention || item.intentLeve" :class="intentionClass(item.intention || item.intentLeve)">
              {{ item.intention || item.intentLeve }}
            </view>
          </view>

          <view class="operation">
            <view class="operation-col">操作日志: 添加标签</view>
            <view class="operation-col">操作时间: {{ item.lastOperateTime || '--' }}</view>
          </view>

          <view class="contrast">
            <view class="contrast1">低</view>
            <view class="contrast3">→</view>
            <view class="contrast2">高</view>
          </view>

          <view class="list2">
            <view class="list2-1">
              <image
                src="http://cdn.xiaodingdang1.com/2024/08/30/8170a30be230451dad93eb20109b0e14.png"
                class="meta-icon"
              />
              <view class="list2-2">业务负责人 :{{ item.followerName || item.createTime || '--' }}</view>
            </view>
            <view class="list2-1">
              <image
                src="http://cdn.xiaodingdang1.com/2024/08/30/d7e598a5e69c48159ba86b3c2998af2a.png"
                class="meta-icon"
              />
              <view class="list2-2">分配者：{{ item.assignmentName || '--' }}</view>
            </view>
          </view>

          <view class="list2">
            <view class="list2-3">
              <image
                src="http://cdn.xiaodingdang1.com/2024/08/30/2e90d7272c184095b9531190f1974363.png"
                class="meta-icon"
              />
              <view class="list2-4">创建时间：{{ item.createTime || '--' }}</view>
            </view>
          </view>

          <view class="write-follow">
            <view class="write-follow-btn" @tap.stop="goFollowUp(item.customerId)">写跟进</view>
          </view>
          <view class="list3" />
          <view class="list4">
            <view class="list4-item" @tap.stop="makePhoneCall(item.tel)">
              <image
                src="http://cdn.xiaodingdang1.com/2024/08/13/4235cd7216be4b66958530dc6cfb4fe2.png"
                class="action-icon"
              />
              <view class="list4-call">打电话</view>
            </view>
            <view class="list4-item" @tap.stop="goEventReminder(item.customerId)">
              <image
                src="http://cdn.xiaodingdang1.com/2024/08/13/266c58565d244b02ae814b228b6e006a.png"
                class="action-icon"
              />
              <view class="list4-remind">提醒我</view>
            </view>
          </view>
        </view>

        <view v-if="loading" class="jm-empty">加载中...</view>
        <view v-else-if="error" class="jm-empty" @tap="loadMore">{{ error.message }}，点击重试</view>
        <view v-else-if="!leadList.length" class="jm-empty">暂无线索</view>
        <view v-else-if="!hasMore" class="jm-empty">已显示全部线索</view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f1f3f4;
  padding-bottom: 40rpx;
}

.mains {
  background: linear-gradient(180deg, #c6d8fa 10%, #f3f3f4 50%);
  padding: 24rpx 0 0;
}

.content {
  padding: 0 32rpx;
}

.banner-img {
  width: 100%;
  height: 340rpx;
  border-radius: 20rpx;
}

.inform {
  border-radius: 20rpx;
  margin-top: 30rpx;
  padding: 36rpx 24rpx;
  display: flex;
  align-items: center;
  background: #ffffff;
}

.inform2 { width: 20%; }
.inform3 { width: 80%; }

.inform-avatar {
  width: 94rpx;
  height: 94rpx;
}

.inform1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.inform1-pending {
  background: #ffebeb;
  border-radius: 100rpx;
  color: #f84343;
  font-size: 24rpx;
  padding: 6rpx 14rpx;
}

.inform1-done {
  background: #e0fff2;
  border-radius: 100rpx;
  color: #0bbd71;
  font-size: 24rpx;
  padding: 6rpx 14rpx;
}

.inform1-title {
  flex: 1;
  font-size: 24rpx;
  color: #333333;
  margin-left: 14rpx;
}

.inform1-arrow {
  text-align: right;
}

.arrow-sm {
  width: 10rpx;
  height: 18rpx;
}

.arrow-gap {
  margin-left: 12rpx;
}

.instrument {
  border-radius: 20rpx;
  background: #ffffff;
  padding: 26rpx;
  margin-top: 38rpx;
}

.instrument-title {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}

.instrument1 {
  display: flex;
  margin-top: 16rpx;
}

.instrument1-item {
  width: 25%;
  text-align: center;
}

.tool-icon {
  width: 100rpx;
  height: 100rpx;
}

.instrument1-label {
  color: #333333;
  font-size: 24rpx;
}

.all-personal {
  display: flex;
  justify-content: space-between;
  padding: 40rpx 0 20rpx;
}

.all-personal-title {
  color: #333333;
  font-size: 34rpx;
  font-weight: bold;
}

.all-personal-more {
  display: flex;
  align-items: center;
}

.all-personal-text {
  color: #aaaaaa;
  font-size: 28rpx;
}

.list {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin: 20rpx 0;
}

.list1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.list1-name-row {
  display: flex;
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.phone {
  margin-left: 10rpx;
}

.badge-high {
  background: #e8eeff;
  color: #1456f0;
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.badge-mid {
  background: #f0d6c6;
  color: #ff6c11;
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.badge-low {
  background: #f3cdcd;
  color: #f84343;
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.operation {
  padding: 16rpx 20rpx;
  border-radius: 10rpx;
  background: #f8f9fa;
  margin-top: 20rpx;
  display: flex;
  justify-content: space-between;
  color: #333333;
  font-size: 24rpx;
}

.contrast {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.contrast1,
.contrast2 {
  width: 36rpx;
  height: 36rpx;
  text-align: center;
  line-height: 36rpx;
  color: #ffffff;
  border-radius: 4rpx;
  font-size: 24rpx;
}

.contrast1 { background: #f84343; }
.contrast2 { background: #3f6fff; }
.contrast3 { margin: 0 20rpx; }

.list2 {
  display: flex;
  justify-content: space-between;
  margin-top: 24rpx;
}

.list2-1 {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #646a73;
  width: 50%;
}

.list2-2 {
  margin-left: 16rpx;
  flex: 1;
}

.list2-3 {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #646a73;
}

.list2-4 {
  margin-left: 16rpx;
}

.meta-icon {
  width: 30rpx;
  height: 30rpx;
  flex-shrink: 0;
}

.write-follow {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.write-follow-btn {
  color: #ffffff;
  background: #3f6fff;
  border-radius: 6rpx;
  width: 124rpx;
  height: 52rpx;
  text-align: center;
  line-height: 52rpx;
  font-size: 28rpx;
}

.list3 {
  width: 100%;
  height: 1rpx;
  background: #d0d3d5;
  margin-top: 30rpx;
}

.list4 {
  display: flex;
  justify-content: space-around;
}

.list4-item {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  margin-top: 30rpx;
}

.action-icon {
  width: 24rpx;
  height: 24rpx;
}

.list4-call {
  color: #3f6fff;
  margin-left: 8rpx;
}

.list4-remind {
  color: #f84343;
  margin-left: 8rpx;
}
</style>
