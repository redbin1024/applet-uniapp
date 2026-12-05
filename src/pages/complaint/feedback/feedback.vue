<script setup>
import { ref, shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getComplaintDetail, handleComplaint } from '../../../api/configAdmin.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const dispose = ref('1')
const complaintId = ref('')
const complaintDetail = shallowRef({})
const feedbackContent = ref('')

const submitTask = useTask(async () => {
  await handleComplaint({
    complaintId: complaintId.value,
    feedbackContent: feedbackContent.value.trim(),
  })
  showFeedback('处理成功')
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1500)
})

/** 加载指定客户投诉的详细内容与照片 */
async function loadComplaintDetail(id) {
  if (!id) return
  try {
    complaintDetail.value = await getComplaintDetail(id)
  } catch (err) {
    showFeedback(err?.message || '获取投诉详情失败')
  }
}

onLoad((options = {}) => {
  dispose.value = String(options.dispose || '1')
  complaintId.value = options.complaintId || ''
  loadComplaintDetail(complaintId.value)
})

/** 全屏预览客户上传的投诉照片 */
function previewPhoto(url) {
  const urls = complaintDetail.value.contentPhotos || []
  uni.previewImage({
    current: url,
    urls,
  })
}

/** 校验并提交投诉处理反馈 */
function handleSubmit() {
  if (!feedbackContent.value.trim()) {
    showFeedback('请填写处理结果')
    return
  }
  submitTask.run()
}

/** 返回上一页 */
function handleBack() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="main">
    <view class="title">我要反馈</view>
    <view class="feedbackComent">
      <view class="feedbackComent_1">{{ complaintDetail.content || '--' }}</view>
      <view v-if="complaintDetail.contentPhotos?.length" class="feedbackImg">
        <view
          v-for="(img, idx) in complaintDetail.contentPhotos"
          :key="img || idx"
          class="feedbackImg1"
          @tap="previewPhoto(img)"
        >
          <image :src="img" mode="aspectFill" class="feedback-photo" />
        </view>
      </view>
    </view>

    <view class="title">处理结果</view>
    <view v-if="dispose === '1' && complaintDetail.status === 2" class="feedbackComent">
      <view class="feedbackComent_1">{{ complaintDetail.feedbackContent || '--' }}</view>
    </view>
    <view v-if="dispose === '2' && complaintDetail.status === 1" class="feedbackComent">
      <textarea
        v-model="feedbackContent"
        class="result-textarea"
        placeholder="请输入处理结果"
      />
    </view>

    <view class="btn">
      <view v-if="dispose === '1'" class="btn1" @tap="handleBack">返回</view>
      <view v-else class="btn1" @tap="handleSubmit">
        {{ submitTask.pending.value ? '提交中...' : '提交' }}
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  background: #f6f6f6;
  padding: 40rpx 32rpx 180rpx;
  min-height: 100vh;
  box-sizing: border-box;
}

.title {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}

.feedbackComent {
  padding: 28rpx;
  border-radius: 20rpx;
  background: #ffffff;
  margin: 24rpx 0;
}

.feedbackComent_1 {
  color: #333333;
  font-size: 28rpx;
  line-height: 1.6;
}

.result-textarea {
  width: 100%;
  min-height: 200rpx;
  font-size: 28rpx;
  color: #333333;
}

.feedbackImg {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 32rpx;
}

.feedbackImg1 {
  width: 31%;
  height: 180rpx;
}

.feedback-photo {
  width: 100%;
  height: 100%;
  border-radius: 10rpx;
}

.btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  box-sizing: border-box;
}

.btn1 {
  width: 100%;
  background: #3f6fff;
  height: 90rpx;
  border-radius: 100rpx;
  font-size: 30rpx;
  font-weight: bold;
  color: #ffffff;
  text-align: center;
  line-height: 90rpx;
}
</style>
