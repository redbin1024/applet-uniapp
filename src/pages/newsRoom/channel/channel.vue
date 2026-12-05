<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { getGuideRecord } from '../../../api/excellentMom.js'
import { createChannel, deleteChannel, getChannelPage, updateChannel } from '../../../api/roomSetup.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const hintList = [
  'http://cdn.xiaodingdang1.com/2025/03/04/a6bb5a5157f84e4a966a6bb4841d7d3b.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/457468f3b7aa4b6e8aae8b0b190a2a91.png',
]
const hintShow = ref(false)
const modalVisible = ref(false)
const editingId = ref('')
const channelName = ref('')

const { items: channelList, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => getChannelPage({ pageNum, pageSize }),
  { pageSize: 10, key: 'id' },
)

/** 检查是否需要展示渠道录入新手引导图 */
async function checkGuideOverlay() {
  try {
    hintShow.value = await getGuideRecord('渠道录入')
  } catch (err) {
    console.error('[NewsRoomChannel] 获取引导状态失败:', err)
  }
}

onLoad(() => {
  loadMore()
  checkGuideOverlay()
})
onReachBottom(loadMore)

/** 打开新增渠道弹窗 */
function openAddModal() {
  editingId.value = ''
  channelName.value = ''
  modalVisible.value = true
}

/** 打开修改渠道弹窗并回显原渠道名称 */
function openEditModal(item) {
  editingId.value = item.id
  channelName.value = item.channelName || ''
  modalVisible.value = true
}

/** 校验并保存新增或修改后的渠道名称 */
const { pending: saving, run: onConfirm } = useTask(async () => {
  const name = channelName.value.trim()
  if (!name) return showFeedback(null, '请填写渠道名称')
  if (editingId.value) {
    await updateChannel({ id: editingId.value, channelName: name })
    uni.showToast({ title: '修改成功', icon: 'none', duration: 1500 })
  } else {
    await createChannel({ channelName: name })
    uni.showToast({ title: '新增成功', icon: 'none', duration: 1500 })
  }
  modalVisible.value = false
  channelName.value = ''
  editingId.value = ''
  await refresh()
})

/** 弹窗确认后删除指定客户来源渠道 */
function onDelete(id) {
  uni.showModal({
    title: '提示',
    content: '确定删除该渠道吗?',
    async success({ confirm }) {
      if (!confirm) return
      try {
        await deleteChannel(id)
        uni.showToast({ title: '删除成功', icon: 'none', duration: 1500 })
        refresh()
      } catch (err) {
        showFeedback(err)
      }
    },
  })
}
</script>

<template>
  <page-meta :page-style="modalVisible ? 'overflow: hidden;' : ''" />
  <view class="hint">
    <image src="http://cdn.xiaodingdang1.com/2025/03/04/30d25a2928224bc7991a28e1d43cbc3e.png" class="hint-icon" />
    <view class="hint-title">渠道录入为录入客资或订单时选择的客户来源</view>
  </view>

  <view class="main">
    <view v-for="item in channelList" :key="item.id" class="list">
      <view>
        <text class="title">渠道名称：</text>
        <text>{{ item.channelName }}</text>
      </view>
      <view class="btn">
        <view class="btn1" @tap="openEditModal(item)">修改</view>
        <view class="btn2" @tap="onDelete(item.id)">删除</view>
      </view>
    </view>

    <view v-if="loading" class="jm-empty">加载中...</view>
    <view v-else-if="error" class="jm-empty" @tap="loadMore">{{ error.message }}，点击重试</view>
    <view v-else-if="!channelList.length" class="jm-empty">暂无渠道记录</view>
    <view v-else-if="!hasMore" class="jm-empty">已显示全部渠道</view>
  </view>

  <view class="black" />
  <view class="boot-btn">
    <view class="boot-btn-inner" @tap="openAddModal">新增</view>
  </view>

  <template v-if="modalVisible">
    <view class="popup-box" @tap="modalVisible = false" />
    <view class="info-center">
      <view class="row-info1">
        <view class="row-info">
          <view class="row-info2">
            <text class="line left-line" />
            <text class="modal-heading">{{ editingId ? '修改' : '新增' }}</text>
            <text class="line right-line" />
          </view>
          <view class="line-input">
            <view class="line-input-label"><text class="required">*</text>渠道名称</view>
            <view class="line-input-box">
              <input v-model="channelName" type="text" placeholder="请输入渠道名称" />
            </view>
          </view>
        </view>
        <view class="row-btn">
          <view class="right-btn" @tap="onConfirm">{{ saving ? '保存中...' : '确认' }}</view>
          <view class="left-btn" @tap="modalVisible = false">取消</view>
        </view>
      </view>
    </view>
  </template>

  <view v-if="hintShow" class="hint-img">
    <swiper :duration="500" class="swiper2">
      <swiper-item v-for="(img, idx) in hintList" :key="idx" @tap="hintShow = false">
        <image :src="img" class="slide-image" />
      </swiper-item>
    </swiper>
  </view>
</template>

<style scoped lang="scss">
.hint {
  width: 100%;
  position: fixed;
  display: flex;
  align-items: center;
  background: #fff1f2;
  color: #f84343;
  font-size: 24rpx;
  padding: 10rpx 0;
  justify-content: center;
  top: 0;
  left: 0;
  z-index: 99;
}

.hint-icon {
  width: 24rpx;
  height: 20rpx;
}

.hint-title {
  margin-left: 10rpx;
}

.main {
  min-height: 100vh;
  background: #f8f9f9;
  padding: 78rpx 32rpx 32rpx;
  box-sizing: border-box;
}

.list {
  background: #ffffff;
  padding: 24rpx 34rpx;
  border-radius: 20rpx;
  font-size: 28rpx;
  margin-bottom: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  color: #777777;
}

.btn {
  display: flex;
}

.btn1 {
  background: #3f6fff;
  color: #ffffff;
  border-radius: 6rpx;
  padding: 10rpx 26rpx;
  font-size: 28rpx;
  margin-right: 20rpx;
}

.btn2 {
  border: 1rpx solid #f84343;
  color: #f84343;
  border-radius: 6rpx;
  padding: 10rpx 26rpx;
  font-size: 28rpx;
}

.black {
  height: 200rpx;
}

.boot-btn {
  width: 100%;
  padding: 20rpx 0 calc(24rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  position: fixed;
  bottom: 0;
  left: 0;
}

.boot-btn-inner {
  width: 90%;
  height: 90rpx;
  background: #3f6fff;
  border-radius: 108rpx;
  color: #ffffff;
  font-size: 30rpx;
  text-align: center;
  line-height: 90rpx;
  margin: 0 auto;
}

.popup-box {
  position: fixed;
  inset: 0;
  z-index: 199;
  background-color: rgba(0, 0, 0, 0.5);
}

.info-center {
  position: fixed;
  z-index: 200;
  background-color: #ffffff;
  border-radius: 16rpx;
  width: 90%;
  left: 5%;
  top: 50%;
  transform: translateY(-50%);
}

.row-info1 {
  width: 100%;
}

.row-info {
  display: flex;
  flex-direction: column;
  margin: 28rpx 24rpx;
  font-size: 32rpx;
  gap: 24rpx;
}

.row-info2 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
}

.modal-heading {
  font-weight: 600;
}

.line {
  width: 100rpx;
  height: 2rpx;
}

.left-line { background-image: linear-gradient(to left, orange, #ffffff); }
.right-line { background-image: linear-gradient(to right, orange, #ffffff); }

.line-input {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.line-input-label {
  color: #000000;
  font-size: 28rpx;
  white-space: nowrap;
}

.required {
  color: #ff0000;
}

.line-input-box {
  flex: 1;
  border-radius: 10rpx;
  background: #f7f7f7;
}

.line-input-box input {
  padding: 16rpx;
  font-size: 28rpx;
}

.row-btn {
  display: flex;
  align-items: center;
  border-top: 1rpx dashed #f1f1f1;
}

.left-btn,
.right-btn {
  flex: 1;
  text-align: center;
  margin: 20rpx 8%;
  padding: 14rpx 0;
  font-size: 30rpx;
  border-radius: 10rpx;
}

.left-btn {
  border: 1rpx solid #aaaaaa;
  color: #aaaaaa;
}

.right-btn {
  background-color: #3f6fff;
  color: #ffffff;
}

.hint-img {
  position: fixed;
  inset: 0;
  z-index: 999;
}

.swiper2,
.slide-image {
  width: 100%;
  height: 100vh;
}
</style>
