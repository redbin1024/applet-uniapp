<template>
  <view class="person-page">
    <view class="header-bg">
      <PageNavigation background="transparent" title="我的" :back="false" color="#ffffff" />
    </view>

    <view class="main">
      <view class="content">
        <view class="header">
          <view class="header_left">
            <view class="title_content">
              <view class="title">{{ userInfo.clubName || '' }}</view>
              <text class="divider">/</text>
              <view class="name">普通员工</view>
            </view>
            <view class="tips">{{ userInfo.clubName || '' }}</view>
          </view>
          <image v-if="userInfo.avatar" class="picture" :src="userInfo.avatar" />
        </view>

        <view class="center">
          <view v-for="(item, index) in intentionList" :key="index" class="list">
            <view class="number">{{ item.number }}</view>
            <view class="list_text">{{ item.title }}</view>
          </view>
        </view>

        <view class="tools">
          <view class="tool_title">销售工具</view>
          <view
            v-for="(label, index) in ['签约管理', '消息通知']"
            :key="index"
            class="tools_list"
            :style="{ marginRight: index === 0 ? '80rpx' : '0' }"
            @tap="handleJumpTool(index)"
          >
            <image
              class="tools_icon"
              :src="
                index === 1
                  ? 'http://cdn.xiaodingdang1.com/2024/09/05/301ed048270d45fb85624104f56537da.png'
                  : 'http://cdn.xiaodingdang1.com/2024/09/05/56ec5e227efe40d6bd270b14c6e31d4a.png'
              "
            />
            <view class="list_text_tools">{{ label }}</view>
          </view>
        </view>

        <view class="footer">
          <view
            v-for="(label, index) in ['首页', '我的']"
            :key="index"
            class="footer_list"
            @tap="handleJumpHome(index)"
          >
            <image
              class="footer_icon"
              :src="
                index === 0
                  ? 'http://cdn.xiaodingdang1.com/2024/09/05/8353210e9c0e4ebc8694822a33f5e86b.png'
                  : 'http://cdn.xiaodingdang1.com/2024/09/05/e7777f5e9ade47a9addc22bd94b20989.png'
              "
            />
            <view class="footer_text_tools" :style="{ color: index === 0 ? '#777777' : '#3F6FFF' }">
              {{ label }}
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import { fetchMyStats, fetchUserInfo } from '../../api.js'

const intentionList = ref([
  { title: '高意向', number: 0 },
  { title: '中意向', number: 0 },
  { title: '低意向', number: 0 },
])
const userInfo = ref({})

/**
 * 拉取个人客户高/中/低意向度统计数据。
 *
 * @returns {Promise<void>}
 */
async function loadMyStats() {
  try {
    const data = await fetchMyStats()
    intentionList.value = [
      { title: '高意向', number: data.highIntent || 0 },
      { title: '中意向', number: data.mediumIntent || 0 },
      { title: '低意向', number: data.lowIntent || 0 },
    ]
  } catch (err) {
    uni.showToast({ title: err?.message || '获取统计失败', icon: 'none' })
  }
}

/**
 * 拉取当前登录员工基本信息。
 *
 * @returns {Promise<void>}
 */
async function loadUserInfo() {
  try {
    userInfo.value = await fetchUserInfo()
  } catch (err) {
    uni.showToast({ title: err?.message || '获取用户信息失败', icon: 'none' })
  }
}

/**
 * 点击销售工具入口跳转签约管理或消息通知页。
 *
 * @param {number} index 入口索引（0 签约管理，1 消息通知）
 * @returns {void}
 */
function handleJumpTool(index) {
  const url =
    index === 0
      ? '/sub-pages/sales-section-sub/salesSection/mySigning/index'
      : '/sub-pages/sales-section-sub/salesSection/message/index'
  uni.navigateTo({ url })
}

/**
 * 点击底部标签切换首页。
 *
 * @param {number} index 标签索引（0 首页）
 * @returns {void}
 */
function handleJumpHome(index) {
  if (index === 0) {
    uni.redirectTo({ url: '/sub-pages/sales-section-sub/salesSection/inlet/index' })
  }
}

onShow(() => {
  loadMyStats()
  loadUserInfo()
})
</script>

<style lang="scss" scoped>
.person-page {
  min-height: 100vh;
  background: #f3f4f8;
}

.header-bg {
  height: 400rpx;
  background: url(http://cdn.xiaodingdang1.com/2024/09/05/5ee538e3d1ab4b09b0ff185d9a4ebe34.png) no-repeat;
  background-size: 100% 100%;
}

.main {
  margin-top: -180rpx;
  width: 100%;
}

.content {
  padding: 0 32rpx 180rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #0040ff;
}

.tips {
  margin-top: 20rpx;
  width: 100%;
}

.header_left {
  display: flex;
  flex-wrap: wrap;
}

.title_content {
  display: flex;
  align-items: baseline;
}

.divider {
  margin: 0 8rpx;
}

.picture {
  width: 110rpx;
  height: 110rpx;
  border-radius: 50%;
}

.title {
  font-weight: 500;
  font-size: 32rpx;
  color: #0040ff;
}

.center {
  display: flex;
  background: #ffffff;
  border-radius: 20rpx;
  justify-content: space-between;
  padding: 54rpx 72rpx;
  margin-top: 40rpx;
}

.number {
  font-weight: bold;
  font-size: 44rpx;
  color: #000000;
  text-align: center;
}

.list_text {
  font-size: 28rpx;
  color: #777777;
}

.tools {
  display: flex;
  flex-wrap: wrap;
  margin-top: 20rpx;
  padding: 26rpx 28rpx;
  border-radius: 20rpx;
  border: 2rpx solid #ffffff;
  background: #ffffff;
}

.tools_list {
  text-align: center;
}

.tool_title {
  font-weight: 500;
  font-size: 32rpx;
  color: #333333;
  width: 100%;
  margin-bottom: 32rpx;
}

.tools_icon {
  width: 64rpx;
  height: 64rpx;
}

.list_text_tools {
  font-size: 24rpx;
  color: #333333;
  margin-top: 12rpx;
}

.footer_icon {
  width: 50rpx;
  height: 50rpx;
}

.footer {
  position: fixed;
  width: 100%;
  display: flex;
  background: #ffffff;
  left: 0;
  bottom: 0;
  padding: 30rpx 0 calc(30rpx + env(safe-area-inset-bottom));
}

.footer_text_tools {
  font-size: 24rpx;
  color: #3f6fff;
}

.footer_list {
  width: 50%;
  text-align: center;
}
</style>
