<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom, onShow } from '@dcloudio/uni-app'
import { getComplaintPage } from '../../../api/configAdmin.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const ifType = ref('')

const { items: complaintList, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => getComplaintPage({ pageSize, pageNum }),
  { pageSize: 10, key: 'complaintId' },
)

onLoad((options = {}) => {
  ifType.value = String(options.ifType || '')
})

onShow(() => {
  refresh()
})

onReachBottom(loadMore)

/** 查看客户投诉详情 */
function goDetail(complaintId) {
  uni.navigateTo({
    url: `/pages/complaint/feedback/feedback?dispose=1&complaintId=${complaintId}`,
  })
}

/** 进入客户投诉处理页面 */
function goDispose(complaintId) {
  uni.navigateTo({
    url: `/pages/complaint/feedback/feedback?dispose=2&complaintId=${complaintId}`,
  })
}
</script>

<template>
  <view class="main">
    <view v-if="error && !complaintList.length" class="state-box">
      <text class="state-text">{{ error.message || '加载失败' }}</text>
      <view class="retry-btn" @tap="refresh">重新加载</view>
    </view>

    <view v-else-if="!loading && !complaintList.length" class="state-box">
      <text class="state-text">暂无客户投诉记录</text>
    </view>

    <view v-else>
      <view
        v-for="item in complaintList"
        :key="item.complaintId"
        class="list"
        @tap="goDetail(item.complaintId)"
      >
        <view class="listTitle">{{ item.userName || '--' }}</view>
        <view class="fgx" />

        <view class="listComent">
          <text class="listComent1">入住房间：</text>
          <text class="listComent2">{{ item.roomNumber || '--' }}</text>
        </view>
        <view class="listComent">
          <text class="listComent1">投诉理由：</text>
          <text class="listComent2">{{ item.content || '--' }}</text>
        </view>
        <view class="listComent">
          <text class="listComent1">投诉时间：</text>
          <text class="listComent2">{{ item.createTime || '--' }}</text>
        </view>

        <view class="fgx" />

        <view v-if="item.status === 1 && ifType === '2'" class="dispose">
          <view class="disposeBtn" @tap.stop="goDispose(item.complaintId)">去处理</view>
        </view>

        <view v-if="item.status === 2" class="reason">
          <view class="listComent">
            <text class="listComent1">处理人：</text>
            <text class="listComent2">{{ item.feedbackTransactorName || '--' }}</text>
          </view>
          <view class="listComent">
            <text class="listComent1">处理时间：</text>
            <text class="listComent2">{{ item.feedbackTime || '--' }}</text>
          </view>
          <view class="listComent3">
            <text class="listComent1">处理结果：</text>
            <text class="listComent2">{{ item.feedbackContent || '--' }}</text>
          </view>
        </view>

        <view v-if="item.status === 1" class="label">未处理</view>
        <view v-if="item.status === 2" class="label1">已处理</view>
      </view>

      <view class="list-footer">
        <text v-if="loading">加载中...</text>
        <text v-else-if="!hasMore">已加载全部数据</text>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  min-height: 100vh;
  background: #f6f6f6;
  padding: 32rpx 24rpx;
  box-sizing: border-box;
}

.state-box {
  padding: 120rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.state-text {
  font-size: 28rpx;
  color: #777777;
}

.retry-btn {
  padding: 14rpx 36rpx;
  border-radius: 100rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 26rpx;
}

.list {
  padding: 28rpx;
  background: #ffffff;
  border-radius: 20rpx;
  position: relative;
  margin-bottom: 20rpx;
}

.listTitle {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
  padding-right: 160rpx;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
  margin: 24rpx 0;
}

.listComent1 {
  color: #777777;
  font-size: 28rpx;
}

.listComent2 {
  font-size: 28rpx;
  color: #333333;
}

.listComent {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  margin-bottom: 10rpx;
}

.label,
.label1 {
  position: absolute;
  width: 156rpx;
  height: 56rpx;
  color: #ffffff;
  font-size: 26rpx;
  font-weight: bold;
  text-align: center;
  line-height: 56rpx;
  border-top-right-radius: 20rpx;
  border-bottom-left-radius: 45rpx;
  top: 0;
  right: 0;
}

.label {
  background: #f84343;
}

.label1 {
  background: #aaaaaa;
}

.reason {
  padding: 24rpx;
  background: #f6f6f6;
  border-radius: 8rpx;
}

.dispose {
  display: flex;
  justify-content: flex-end;
}

.disposeBtn {
  width: 176rpx;
  height: 66rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 26rpx;
  text-align: center;
  line-height: 66rpx;
  border-radius: 8rpx;
}

.list-footer {
  padding: 20rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: #9ca3af;
}
</style>
