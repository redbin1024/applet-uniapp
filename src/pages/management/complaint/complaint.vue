<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchRoomTodoInfo, submitRoomReply } from '../../../api/management.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('投诉详情')

const satisfactionOptions = [
  {
    img: 'http://cdn.xiaodingdang1.com/happy%403x%20%282%29.png',
    img1: 'http://cdn.xiaodingdang1.com/happy%403x%20%281%29.png',
    title: '满意',
    index: 2,
  },
  {
    img: 'http://cdn.xiaodingdang1.com/Group%2048098032%403x%20%281%29.png',
    img1: 'http://cdn.xiaodingdang1.com/Group%2048098032%403x.png',
    title: '一般',
    index: 3,
  },
  {
    img: 'http://cdn.xiaodingdang1.com/Sad%403x%20%282%29.png',
    img1: 'http://cdn.xiaodingdang1.com/Sad%403x%20%281%29.png',
    title: '不满意',
    index: 4,
  },
]

const quickPhrases = [
  '已收到您的反馈，我们会第一时间安排人员跟进处理。',
  '非常抱歉给您带来不便，目前已安排专员核实并尽快解决。',
  '感谢您的反馈，问题已处理完成，如有其他需求欢迎随时联系。',
]

const feedbackId = ref('')
const roomTodoInfo = ref({})
const showReplyPopup = ref(false)
const replyContent = ref('')

/**
 * 加载指定投诉工单详情
 * @param {string|number} id 投诉记录 ID
 */
async function loadTodoInfo(id) {
  if (!id) return
  try {
    const res = await fetchRoomTodoInfo(id)
    roomTodoInfo.value = res?.data || {}
  } catch (error) {
    showFeedback(error?.message || '获取投诉详情失败')
  }
}

/** 打开回复投诉弹窗 */
function openReplyPopup() {
  showReplyPopup.value = true
}

/** 关闭回复投诉弹窗 */
function closeReplyPopup() {
  showReplyPopup.value = false
}

/** 弹出常用语选择菜单并将选中的文案填入输入框 */
function openQuickPhrases() {
  uni.showActionSheet({
    itemList: quickPhrases,
    success: res => {
      const picked = quickPhrases[res.tapIndex]
      if (picked) {
        replyContent.value = picked
      }
    },
  })
}

/**
 * 同步回复文本框输入内容
 * @param {object} event 输入事件
 */
function handleReplyInput(event) {
  replyContent.value = event.detail.value || ''
}

/** 提交回复投诉消息并刷新详情 */
async function handleSendReply() {
  if (!replyContent.value.trim()) {
    showFeedback('请填写发送消息')
    return
  }
  try {
    const targetId = roomTodoInfo.value.feedbackId || feedbackId.value
    const res = await submitRoomReply({
      feedbackId: targetId,
      replyContent: replyContent.value.trim(),
    })
    showFeedback(res?.msg || '发送成功', 'success')
    replyContent.value = ''
    showReplyPopup.value = false
    await loadTodoInfo(targetId)
  } catch (error) {
    showFeedback(error?.message || '发送回复失败')
  }
}

onLoad((options = {}) => {
  feedbackId.value = options.feedbackId || ''
  loadTodoInfo(feedbackId.value)
})
</script>

<template>
  <page-meta :page-style="showReplyPopup ? 'overflow: hidden;' : ''" />
  <view class="main">
    <view class="content">
      <view class="title">{{ roomTodoInfo.roomName || '' }}{{ roomTodoInfo.roomNumber || '' }}</view>
      <view class="content1">
        <view>
          <text class="title1">投诉理由：</text>
          <text class="title2">{{ roomTodoInfo.content || '--' }}</text>
        </view>
        <view class="content1-row">
          <text class="title3">投诉时间：</text>
          <text class="title4">{{ roomTodoInfo.createTime || '--' }}</text>
        </view>
        <view class="content1-satisfaction">
          <view class="title3">客户满意度：</view>
          <image
            v-if="Number(roomTodoInfo.resultSatisfaction) === 2"
            src="http://cdn.xiaodingdang1.com/2024/07/09/bd36d4632dd54ceb9c7b183feaec87c5.png"
            class="satisfaction-badge"
          />
          <image
            v-if="Number(roomTodoInfo.resultSatisfaction) === 3"
            src="http://cdn.xiaodingdang1.com/2024/07/09/db4df27be0b74b57902ccdbdb26e2d6c.png"
            class="satisfaction-badge"
          />
          <image
            v-if="Number(roomTodoInfo.resultSatisfaction) === 4"
            src="http://cdn.xiaodingdang1.com/Frame%2048098050%403x.png"
            class="satisfaction-badge"
          />
        </view>
      </view>

      <view class="btns">
        <view v-if="Number(roomTodoInfo.status) === 0" class="btn" @tap="openReplyPopup">处理</view>
        <view v-if="Number(roomTodoInfo.status) === 1" class="btn1" @tap="openReplyPopup">处理中</view>
        <view v-if="Number(roomTodoInfo.status) === 2" class="btn2">已处理</view>
      </view>
    </view>

    <view v-for="(item, index) in roomTodoInfo.replyContent || []" :key="index">
      <view class="feedback-title">第{{ index + 1 }}次反馈</view>
      <view class="feedback">
        <view class="fgx" />
        {{ item.replyContent }}
      </view>

      <view v-if="index >= 1" class="feedback-title">客户满意度</view>
      <view v-if="index >= 1" class="evaluate">
        <view
          v-for="opt in satisfactionOptions"
          :key="opt.index"
          :class="Number(roomTodoInfo.resultSatisfaction) === opt.index ? 'evaluate1' : 'evaluate-inactive'"
        >
          <image
            :src="Number(roomTodoInfo.resultSatisfaction) === opt.index ? opt.img1 : opt.img"
            class="evaluate-icon"
          />
          <view class="evaluate-label">{{ opt.title }}</view>
        </view>
      </view>
    </view>

    <!-- 回复弹窗 -->
    <view v-if="showReplyPopup" class="pop-up" @tap="closeReplyPopup">
      <view class="pop-content" @tap.stop>
        <view class="delete" @tap="closeReplyPopup">×</view>
        <view class="pop-title">发送消息</view>
        <view class="useful">
          <view class="useful-btn" @tap="openQuickPhrases">
            <view class="useful-text">常用语</view>
            <image
              src="http://cdn.xiaodingdang1.com/%E5%9B%BE%E6%A0%87%E9%A2%9C%E8%89%B2%403x.png"
              class="useful-arrow"
            />
          </view>
          <textarea
            :value="replyContent"
            placeholder="请输入回复内容"
            class="textarea"
            @input="handleReplyInput"
          />
        </view>
        <view class="pop-btn">
          <view class="pop-btn1" @tap="closeReplyPopup">否</view>
          <view class="pop-btn2" @tap="handleSendReply">发送</view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
  padding: 20rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.content {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
}

.title {
  color: #333333;
  font-size: 32rpx;
  font-weight: 600;
}

.content1 {
  background: #f6f6f6;
  border-radius: 10rpx;
  padding: 24rpx;
  font-size: 28rpx;
  margin-top: 24rpx;
}

.title1,
.title3 {
  color: #777777;
}

.title2,
.title4 {
  color: #333333;
}

.content1-row {
  margin-top: 20rpx;
}

.content1-satisfaction {
  display: flex;
  align-items: center;
  margin-top: 32rpx;
}

.satisfaction-badge {
  width: 186rpx;
  height: 58rpx;
}

.btns {
  display: flex;
  justify-content: flex-end;
}

.btn,
.btn1,
.btn2 {
  width: 120rpx;
  height: 72rpx;
  text-align: center;
  line-height: 72rpx;
  color: #ffffff;
  border-radius: 20rpx;
  margin-top: 32rpx;
  font-size: 28rpx;
}

.btn {
  background: linear-gradient(180deg, #0040ff 0%, #3f6fff 100%);
}

.btn1 {
  background: #ff6c11;
}

.btn2 {
  background: #0bbd71;
}

.feedback-title {
  margin-top: 40rpx;
  color: #333333;
  font-size: 34rpx;
}

.feedback {
  background: #ffffff;
  padding: 24rpx 24rpx 24rpx 32rpx;
  margin-top: 20rpx;
  color: #777777;
  font-size: 28rpx;
  position: relative;
  border-radius: 12rpx;
}

.fgx {
  width: 8rpx;
  height: 32rpx;
  background: #3f6fff;
  position: absolute;
  left: 0;
  top: 30rpx;
}

.evaluate {
  display: flex;
  justify-content: space-between;
  margin-top: 24rpx;
}

.evaluate1,
.evaluate-inactive {
  width: 206rpx;
  height: 66rpx;
  border-radius: 56rpx;
  font-size: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.evaluate1 {
  background: #3f6fff;
  color: #ffffff;
}

.evaluate-inactive {
  background: #ebebeb;
  color: #333333;
}

.evaluate-icon {
  width: 50rpx;
  height: 50rpx;
}

.evaluate-label {
  margin-left: 8rpx;
}

.pop-up {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.35);
  z-index: 99;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pop-content {
  width: 88%;
  background-color: #ffffff;
  border-radius: 28rpx;
  padding: 24rpx 28rpx 36rpx;
  box-sizing: border-box;
}

.delete {
  font-size: 40rpx;
  line-height: 1;
  text-align: right;
  color: #64748b;
}

.pop-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
}

.useful {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: 24rpx;
  gap: 16rpx;
}

.useful-btn {
  display: flex;
  align-items: center;
  padding-top: 12rpx;
  flex-shrink: 0;
}

.useful-text {
  color: #333333;
  font-size: 28rpx;
}

.useful-arrow {
  width: 20rpx;
  height: 8rpx;
  margin-left: 6rpx;
}

.textarea {
  flex: 1;
  height: 208rpx;
  background: #f6f6f6;
  border-radius: 20rpx;
  padding: 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.pop-btn {
  display: flex;
  justify-content: space-around;
  margin-top: 36rpx;
}

.pop-btn1,
.pop-btn2 {
  width: 180rpx;
  height: 68rpx;
  text-align: center;
  line-height: 68rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.pop-btn1 {
  background: #ebebeb;
  color: #333333;
}

.pop-btn2 {
  background: #3f6fff;
  color: #ffffff;
}
</style>
