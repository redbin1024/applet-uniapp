<script setup>
import { ref, watch } from 'vue'
import PageNavigation from '../../ui/PageNavigation.vue'
import {
  fetchCustomerSeedingPage,
  fetchFeedPostInfo,
  toggleFeedPostFavorite,
  toggleFeedPostLike,
} from '../../api/clientSide.js'
import { showFeedback } from '../../composables/useTask.js'

const props = defineProps({
  postId: { type: String, default: '' },
})

const backgroundArr = ref([])
const feedPostInfo = ref({})
const titleName = ref('宝妈动态')
const myPageList = ref([])
const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(false)

/**
 * 格式化动态发布时间为 MM/DD HH:mm
 * @param {string} rawTime 后端原始时间字符串
 * @returns {string} 格式化后的时间文本
 */
function formatCreateTime(rawTime) {
  if (!rawTime) return ''
  const parts = String(rawTime).replace(' ', ':').replace(/:/g, '-').split('-')
  if (parts.length >= 5) {
    return `${parts[1]}/${parts[2]} ${parts[3]}:${parts[4]}`
  }
  return rawTime
}

/**
 * 加载当前种草动态的图文视频详情
 * @param {string|number} postId 动态 ID
 */
async function loadFeedPostInfo(postId) {
  if (!postId) return
  try {
    const res = await fetchFeedPostInfo(postId)
    const data = res?.data || {}
    const media = []
    if (Array.isArray(data.videos)) {
      data.videos.forEach(url => media.push({ type: 'video', url }))
    }
    if (Array.isArray(data.contentPhotos)) {
      data.contentPhotos.forEach(url => media.push({ type: 'image', url }))
    }
    data.createTimes = formatCreateTime(data.createTime)
    backgroundArr.value = media
    feedPostInfo.value = data
    titleName.value = data.nickname ? `${data.nickname}动态` : '宝妈动态'
  } catch (error) {
    showFeedback(error?.message || '获取动态详情失败')
  }
}

/**
 * 分页加载下方推荐的宝妈种草瀑布流列表
 * @param {boolean} reset 是否重置分页从第一页加载
 */
async function loadRecommendList(reset = false) {
  if (reset) {
    pageNum.value = 1
    myPageList.value = []
  }
  try {
    const res = await fetchCustomerSeedingPage({
      pageSize,
      pageNum: pageNum.value,
      type: 'USER',
    })
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === pageSize
    myPageList.value = pageNum.value === 1 ? rows : myPageList.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取种草推荐失败')
  }
}

/**
 * 预览轮播中的视频或图片资源
 * @param {number} index 当前轮播项下标
 */
function handlePreviewMedia(index) {
  if (!backgroundArr.value.length) return
  if (typeof wx !== 'undefined' && typeof wx.previewMedia === 'function') {
    wx.previewMedia({
      sources: backgroundArr.value,
      current: index,
    })
  }
}

/**
 * 切换主动态或列表项的点赞状态
 * @param {string|number} postId 动态 ID
 * @param {number} scope 1 主动态，2 推荐列表项
 */
async function handleLikePost(postId, scope) {
  if (!postId) return
  try {
    await toggleFeedPostLike(postId)
    if (scope === 1) {
      await loadFeedPostInfo(postId)
    } else {
      await loadRecommendList(true)
    }
  } catch (error) {
    showFeedback(error?.message || '点赞操作失败')
  }
}

/**
 * 切换当前主动态的收藏状态
 * @param {string|number} postId 动态 ID
 */
async function handleFavoritePost(postId) {
  if (!postId) return
  try {
    await toggleFeedPostFavorite(postId)
    await loadFeedPostInfo(postId)
  } catch (error) {
    showFeedback(error?.message || '收藏操作失败')
  }
}

/**
 * 跳转查看推荐列表中的另一条种草动态
 * @param {object} item 推荐动态记录
 */
function handleOpenNext(item) {
  uni.navigateTo({
    url: `/pages/seedingDetails/seedingDetails?postId=${item.postId || ''}&userId=${item.userId || ''}`,
  })
}

/** 加载下一页宝妈种草推荐列表 */
function loadMore() {
  if (hasMore.value) {
    pageNum.value += 1
    loadRecommendList(false)
  }
}

/** 初始化页面动态详情与种草推荐列表 */
function initView(postId) {
  loadRecommendList(true)
  if (postId) {
    loadFeedPostInfo(postId)
  }
}

watch(
  () => props.postId,
  nextId => {
    initView(nextId)
  },
  { immediate: true },
)

defineExpose({ loadMore })
</script>

<template>
  <view class="main">
    <PageNavigation :title="titleName" :back="true" />
    <view class="mainss">
      <swiper
        v-if="backgroundArr.length > 0"
        :indicator-dots="true"
        :interval="4000"
        :duration="1000"
        :autoplay="true"
        indicator-color="#D9D9D9"
        indicator-active-color="#333333"
        class="swipper1"
      >
        <swiper-item v-for="(media, index) in backgroundArr" :key="index">
          <video
            v-if="media.type === 'video'"
            class="u-wrp-bnr"
            :src="media.url"
            @tap="handlePreviewMedia(index)"
          />
          <image
            v-else
            class="u-wrp-bnr"
            :src="media.url"
            mode="aspectFill"
            @tap="handlePreviewMedia(index)"
          />
        </swiper-item>
      </swiper>

      <view class="content">
        <view class="author-header">
          <view class="author-left">
            <image :src="feedPostInfo.avatar" mode="aspectFill" class="author-avatar" />
            <view class="author-meta">
              <view class="author-name-row">
                <view class="author-nick">{{ feedPostInfo.nickname || '宝妈' }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/09/164e1a0c11f44833add17d077b6545cd.png"
                  class="badge-img"
                />
              </view>
              <view class="author-time">{{ feedPostInfo.createTimes }}</view>
            </view>
          </view>
          <view v-if="feedPostInfo.liveDays" class="length-stay">
            入住第{{ feedPostInfo.liveDays }}天
          </view>
        </view>

        <view class="title">
          <view class="title-hash">#</view>
          <view class="title-short">{{ feedPostInfo.content }}</view>
        </view>
        <view class="title-body">{{ feedPostInfo.content }}</view>

        <view class="issue">
          <view class="issue-time">发布于{{ feedPostInfo.createTimes }}</view>
          <view class="issue-actions">
            <view class="issue-item">
              <image
                src="http://cdn.xiaodingdang1.com/2024/09/14/d1bb70815604411582f697f08a5ab7a6.png"
                class="issue-icon"
              />
              <view class="issue-count">{{ feedPostInfo.shareCount || 0 }}</view>
            </view>
            <view class="dot" />
            <view class="issue-item" @tap="handleFavoritePost(feedPostInfo.postId)">
              <image
                :src="
                  feedPostInfo.isFavorite
                    ? 'http://cdn.xiaodingdang1.com/2024/09/10/4d85d9b91de64c4db0b05aba8f109586.png'
                    : 'http://cdn.xiaodingdang1.com/2024/09/09/e8f5a7979596487c97c3899415e17e91.png'
                "
                class="issue-icon"
              />
              <view class="issue-count">{{ feedPostInfo.favoriteCount || 0 }}</view>
            </view>
            <view class="dot" />
            <view class="issue-item" @tap="handleLikePost(feedPostInfo.postId, 1)">
              <image
                :src="
                  feedPostInfo.isLike
                    ? 'http://cdn.xiaodingdang1.com/2024/09/10/b1990d47c51448719136f4ce31788ef4.png'
                    : 'http://cdn.xiaodingdang1.com/2024/09/09/8b2a747c530b4db6ad68d759afbcf6b5.png'
                "
                class="issue-icon"
              />
              <view class="issue-count">{{ feedPostInfo.likesCount || 0 }}</view>
            </view>
          </view>
        </view>
      </view>

      <view class="dynamic-state">
        <view class="section-header">
          <view class="fgx" />
          <view class="section-title">宝妈种草</view>
        </view>

        <view class="dynamic-grid">
          <view
            v-for="(item, index) in myPageList"
            :key="item.postId || index"
            class="dynamic-card"
            @tap="handleOpenNext(item)"
          >
            <image
              :src="item.contentPhotos && item.contentPhotos[0]"
              mode="aspectFill"
              class="dynamic-img"
            />
            <view class="dynamic-body">
              <view class="dynamic-text">{{ item.content }}</view>
              <view class="dynamic-footer">
                <view class="dynamic-author">
                  <image :src="item.avatar" mode="aspectFill" class="mini-avatar" />
                  <view class="mini-name">{{ item.nickname || '宝妈' }}</view>
                </view>
                <view class="issue-item" @tap.stop="handleLikePost(item.postId, 2)">
                  <image
                    :src="
                      item.isLike
                        ? 'http://cdn.xiaodingdang1.com/2024/09/10/b1990d47c51448719136f4ce31788ef4.png'
                        : 'http://cdn.xiaodingdang1.com/2024/09/09/8b2a747c530b4db6ad68d759afbcf6b5.png'
                    "
                    class="mini-like-icon"
                  />
                  <view class="mini-like-count">{{ item.likesCount || 0 }}</view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
}

.mainss {
  background: url('http://cdn.xiaodingdang1.com/2024/09/09/ef7454c13aca4a3da4fcad1dc69b1319.png') no-repeat top / 100% 988rpx;
}

.swipper1 {
  height: 760rpx;
}

.u-wrp-bnr {
  width: 100%;
  height: 100%;
  display: block;
  background: #f0f0f0;
}

.content {
  padding: 36rpx 24rpx;
  background: #ffffff;
}

.author-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.author-left {
  display: flex;
  align-items: center;
}

.author-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
}

.author-meta {
  margin-left: 18rpx;
}

.author-name-row {
  display: flex;
  align-items: center;
}

.author-nick {
  color: #ff6e00;
  font-size: 30rpx;
}

.badge-img {
  width: 128rpx;
  height: 54rpx;
  margin-left: 8rpx;
}

.author-time {
  color: #aaaaaa;
  font-size: 24rpx;
}

.length-stay {
  background: url('http://cdn.xiaodingdang1.com/2024/08/20/c707e0287940456787f1cef4f1dec273.png') no-repeat center / 100% 100%;
  width: 190rpx;
  height: 88rpx;
  color: #ff4f61;
  font-size: 26rpx;
  font-weight: bold;
  text-align: center;
  line-height: 98rpx;
}

.title {
  display: flex;
  margin-top: 20rpx;
  align-items: center;
}

.title-hash {
  font-weight: bold;
  font-size: 36rpx;
  color: #ff6955;
}

.title-short {
  font-size: 28rpx;
  color: #333333;
  margin-left: 10rpx;
  font-weight: bold;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  max-width: 16em;
}

.title-body {
  color: #333333;
  font-size: 28rpx;
  margin-top: 12rpx;
  line-height: 1.6;
}

.issue {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 32rpx;
}

.issue-time {
  color: #777777;
  font-size: 26rpx;
}

.issue-actions,
.issue-item {
  display: flex;
  align-items: center;
}

.issue-icon {
  width: 38rpx;
  height: 38rpx;
}

.issue-count {
  font-size: 26rpx;
  color: #777777;
  margin-left: 8rpx;
}

.dot {
  width: 8rpx;
  height: 8rpx;
  background: #777777;
  border-radius: 50%;
  margin: 0 12rpx;
}

.dynamic-state {
  padding: 24rpx;
}

.section-header {
  display: flex;
  align-items: center;
}

.fgx {
  width: 12rpx;
  height: 36rpx;
  background: #ff4f61;
  border-radius: 28rpx;
}

.section-title {
  font-size: 34rpx;
  color: #333333;
  font-weight: bold;
  margin-left: 12rpx;
}

.dynamic-grid {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  margin-top: 20rpx;
}

.dynamic-card {
  width: 340rpx;
  margin-bottom: 20rpx;
  border-radius: 20rpx;
  overflow: hidden;
  background: #ffffff;
}

.dynamic-img {
  width: 100%;
  height: 260rpx;
  display: block;
}

.dynamic-body {
  padding: 20rpx 16rpx;
}

.dynamic-text {
  color: #333333;
  font-size: 26rpx;
  font-weight: bold;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-height: 1.4;
}

.dynamic-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}

.dynamic-author {
  display: flex;
  align-items: center;
  min-width: 0;
  flex: 1;
}

.mini-avatar {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  flex-shrink: 0;
}

.mini-name {
  color: #777777;
  font-size: 22rpx;
  margin-left: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-like-icon {
  width: 26rpx;
  height: 26rpx;
}

.mini-like-count {
  font-size: 22rpx;
  color: #777777;
  margin-left: 6rpx;
}
</style>
