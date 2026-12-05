<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  fetchFeedPostInfo,
  toggleFeedPostFavorite,
  toggleFeedPostLike,
} from '../../api/clientSide.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'

useShare('动态详情')

const postId = ref('')
const detail = ref({})
const isExpanded = ref(false)
const canExpand = ref(false)

/**
 * 加载单条动态详情并判断是否需要展开/收起按钮
 * @param {string|number} id 动态 ID
 */
async function loadPostInfo(id) {
  if (!id) return
  try {
    const res = await fetchFeedPostInfo(id)
    const data = res?.data || {}
    const contentLen = String(data.content || '').length
    canExpand.value = contentLen > 115
    isExpanded.value = false
    detail.value = data
  } catch (error) {
    showFeedback(error?.message || '获取动态详情失败')
  }
}

/** 切换正文全文展开与收起状态 */
function toggleExpand() {
  isExpanded.value = !isExpanded.value
}

/**
 * 预览动态图片列表
 * @param {string} current 当前点击的图片 URL
 */
function handlePreviewImage(current) {
  const urls = Array.isArray(detail.value.contentPhotos) ? detail.value.contentPhotos : []
  uni.previewImage({ current, urls })
}

/**
 * 预览动态视频
 * @param {string} src 视频播放地址
 */
function handlePreviewVideo(src) {
  if (!src) return
  if (typeof wx !== 'undefined' && typeof wx.previewMedia === 'function') {
    wx.previewMedia({
      sources: [{ type: 'video', url: src }],
      current: 0,
    })
  }
}

/** 切换收藏状态并刷新详情 */
async function handleToggleFavorite() {
  const id = detail.value.postId || postId.value
  if (!id) return
  try {
    await toggleFeedPostFavorite(id)
    await loadPostInfo(id)
  } catch (error) {
    showFeedback(error?.message || '操作失败')
  }
}

/** 切换点赞状态并刷新详情 */
async function handleToggleLike() {
  const id = detail.value.postId || postId.value
  if (!id) return
  try {
    await toggleFeedPostLike(id)
    await loadPostInfo(id)
  } catch (error) {
    showFeedback(error?.message || '操作失败')
  }
}

onLoad((options = {}) => {
  postId.value = options.postId || ''
  loadPostInfo(postId.value)
})
</script>

<template>
  <view class="precious-mother">
    <view class="mother1">
      <image :src="detail.avatar" mode="aspectFill" class="avatar" />
      <view class="mother1-info">
        <view class="name-row">
          <view class="nickname">{{ detail.nickname || '--' }}</view>
          <view v-if="detail.type === 'USER'" class="tag-name">宝妈</view>
          <view v-if="detail.type === 'STAFF'" class="tag-name">会所</view>
        </view>
        <view class="create-time">{{ detail.createTime || '' }}</view>
      </view>
    </view>

    <view :class="canExpand && !isExpanded ? 'beyond' : 'mother2'">
      {{ detail.content || '' }}
    </view>
    <view v-if="canExpand" class="pack-up" @tap="toggleExpand">
      {{ isExpanded ? '收回' : '展开' }}
    </view>

    <!-- 视频展示 -->
    <view v-if="detail.videos && detail.videos.length > 0" class="img-box">
      <view v-for="(videoSrc, index) in detail.videos" :key="index" class="videos">
        <video class="video" :src="videoSrc" :controls="false" @tap="handlePreviewVideo(videoSrc)" />
      </view>
    </view>

    <!-- 图片宫格展示 -->
    <view v-else-if="detail.contentPhotos && detail.contentPhotos.length > 0" class="img-box">
      <view :class="detail.contentPhotos.length > 1 ? 'many-img' : ''">
        <view
          v-for="(photo, index) in detail.contentPhotos"
          :key="index"
          :class="[
            'img-item',
            [1, 2, 4].includes(detail.contentPhotos.length) ? 'many' : 'four',
          ]"
        >
          <image class="img" :src="photo" mode="aspectFill" @tap="handlePreviewImage(photo)" />
        </view>
      </view>
    </view>

    <!-- 评论区 -->
    <view v-if="detail.comments && detail.comments.length > 0" class="comment1">
      <view v-for="(c, idx) in detail.comments" :key="idx" class="comment2">
        <text class="mmcomment">{{ c.nickname }}:</text>
        <text class="mmcomments">{{ c.comment }}</text>
      </view>
    </view>

    <!-- 互动操作栏 -->
    <view class="action-row">
      <button class="custom-button" open-type="share">
        <view class="action-inner">
          <image
            src="http://cdn.xiaodingdang1.com/1/120240125/118c00f3-3132-46c7-83b3-628a1a90e2db.png"
            class="action-icon"
          />
          <view class="action-text">分享</view>
        </view>
      </button>

      <button class="custom-button" @tap="handleToggleFavorite">
        <view class="action-inner">
          <image
            :src="
              detail.isFavorite
                ? 'http://cdn.xiaodingdang1.com/2024/07/03/a04df81b1b87430fac608f4d651dfda4.png'
                : 'http://cdn.xiaodingdang1.com/2024/04/11/fc942fa7cdcd4b6db6dc5dd6e96d43b9png'
            "
            class="action-icon"
          />
          <view :class="detail.isFavorite ? 'action-text-active' : 'action-text'">收藏</view>
        </view>
      </button>

      <button class="custom-button" @tap="handleToggleLike">
        <view class="action-inner">
          <image
            :src="
              detail.isLike
                ? 'http://cdn.xiaodingdang1.com/2024/07/03/e915e045f143407aa4d7b4142f167389.png'
                : 'http://cdn.xiaodingdang1.com/1/120240125/058cf0f5-7185-4671-961c-ee263c166795.png'
            "
            class="action-icon"
          />
          <view :class="detail.isLike ? 'action-text-active' : 'action-text'">顶一下</view>
        </view>
      </button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.precious-mother {
  padding: 24rpx;
  background: #ffffff;
  min-height: 100vh;
  box-sizing: border-box;
}

.mother1 {
  display: flex;
  align-items: center;
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
}

.mother1-info {
  margin-left: 14rpx;
}

.name-row {
  display: flex;
  align-items: center;
}

.nickname {
  color: #ff6e00;
  font-size: 30rpx;
}

.tag-name {
  padding: 4rpx 16rpx;
  background: #7e6dfc;
  border-radius: 4rpx;
  color: #ffffff;
  font-size: 22rpx;
  margin-left: 12rpx;
}

.create-time {
  color: #aaaaaa;
  font-size: 24rpx;
  margin-top: 6rpx;
}

.mother2 {
  font-size: 30rpx;
  color: #333333;
  margin: 18rpx 0 10rpx;
  line-height: 1.6;
}

.beyond {
  font-size: 30rpx;
  color: #333333;
  margin: 18rpx 0 10rpx;
  line-height: 1.6;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 5;
}

.pack-up {
  color: #4d669b;
  font-size: 28rpx;
}

.img-box {
  margin-top: 20rpx;
}

.videos {
  width: 340rpx;
  height: 340rpx;
}

.video {
  width: 100%;
  height: 100%;
}

.many-img {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.img-item.four {
  width: 31.8%;
  height: 220rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.img-item.many {
  width: 48%;
  height: 320rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.img {
  width: 100%;
  height: 100%;
}

.comment1 {
  margin: 24rpx 0;
  font-size: 24rpx;
}

.comment2 {
  padding: 6rpx 0;
}

.mmcomment {
  color: #7e6dfc;
}

.mmcomments {
  color: #777777;
  margin-left: 8rpx;
}

.action-row {
  display: flex;
  justify-content: space-around;
  border-top: 1rpx solid #f1f5f9;
  padding-top: 20rpx;
  margin-top: 24rpx;
}

.custom-button {
  background: #ffffff;
  color: #777777;
  font-size: 24rpx;
  margin: 0;
  padding: 0 24rpx;
  line-height: 1.4;
}

.custom-button::after {
  border: none;
}

.action-inner {
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-icon {
  width: 26rpx;
  height: 26rpx;
}

.action-text {
  margin-left: 6rpx;
  color: #777777;
  font-size: 24rpx;
}

.action-text-active {
  margin-left: 6rpx;
  color: #fe5b86;
  font-size: 24rpx;
}
</style>
