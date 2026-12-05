<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getExcellentMomDetail } from '../../../api/excellentMom.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const defaultAvatar = 'http://cdn.xiaodingdang1.com/2025/01/20/901f1b2808944213a1c9c600ffd9f28e.png'
const momDetail = ref({})

/** 加载指定优质宝妈的档案与医护团队详情 */
async function fetchDetail(id) {
  try {
    momDetail.value = await getExcellentMomDetail(id)
  } catch (err) {
    showFeedback(err)
  }
}

onLoad((options = {}) => {
  if (options.id) fetchDetail(options.id)
})
</script>

<template>
  <view class="main">
    <view class="message">
      <view class="title">基本信息</view>
      <view class="list">
        <view class="list-title">头像</view>
        <view class="avatar-cell">
          <image :src="momDetail.avatar || defaultAvatar" class="avatar-img" mode="aspectFill" />
        </view>
      </view>
      <view class="list">
        <view class="list-title">姓名</view>
        <view class="list-field"><text>{{ momDetail.name || '--' }}</text></view>
      </view>
      <view class="list">
        <view class="list-title">年龄</view>
        <view class="list-field"><text>{{ momDetail.age ?? '--' }}</text></view>
      </view>
      <view class="list">
        <view class="list-title">手机号码</view>
        <view class="list-field"><text>{{ momDetail.tel || '--' }}</text></view>
      </view>
      <view class="list">
        <view class="list-title">入住时间</view>
        <view class="list-field"><text>{{ momDetail.serviceStartDate || '--' }}</text></view>
      </view>
      <view class="list">
        <view class="list-title">宝宝体重</view>
        <view class="list-field"><text>{{ momDetail.babyWeight ?? '--' }}</text></view>
      </view>
    </view>

    <view class="message">
      <view class="title">医护团队</view>
      <view v-for="(item, index) in momDetail.employees || []" :key="index" class="team-card">
        <view class="list">
          <view class="list-title">角色</view>
          <view class="list-field"><text>{{ item.roleName || '--' }}</text></view>
        </view>
        <view class="list">
          <view class="list-title">姓名</view>
          <view class="list-field"><text>{{ item.name || '--' }}</text></view>
        </view>
      </view>
      <view v-if="!(momDetail.employees && momDetail.employees.length)" class="jm-empty">暂无医护团队成员</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f0f0f0;
  padding-bottom: 40rpx;
}

.message {
  background: #ffffff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.title {
  font-size: 48rpx;
  color: #333333;
}

.list {
  display: flex;
  align-items: center;
  margin: 24rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
  padding-bottom: 16rpx;
}

.list-title {
  width: 24%;
  color: #333333;
  font-size: 28rpx;
}

.avatar-cell {
  flex: 1;
  text-align: right;
}

.avatar-img {
  width: 80rpx;
  height: 80rpx;
  border-radius: 100rpx;
}

.list-field {
  flex: 1;
  text-align: right;
  color: #333333;
  font-size: 28rpx;
}
</style>
