<script setup>
import { ref } from 'vue'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'

useShare('评价')

const starLevels = [1, 2, 3, 4, 5]
const starDescriptions = ['', '非常不满意', '不满意', '一般', '满意', '非常满意']
const rating = ref(0)
const commentText = ref('')
const samplePhotos = [1, 2, 3, 4, 5]

const tabList = ref([
  { name: '安全保障', check: true },
  { name: '专业团队', check: false },
  { name: '个性化', check: false },
  { name: '温馨环境', check: false },
  { name: '高效恢复', check: false },
])

/**
 * 设置总体五星评分等级
 * @param {number} score 分值 1-5
 */
function handleRate(score) {
  rating.value = score
}

/**
 * 切换评价标签的选中状态
 * @param {number} index 标签索引
 */
function handleToggleTag(index) {
  const target = tabList.value[index]
  if (target) {
    target.check = !target.check
  }
}

/** 提交评价并返回提示 */
function handleSubmit() {
  if (!rating.value) {
    showFeedback('请先选择星级评分')
    return
  }
  showFeedback('感谢您的评价', 'success')
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1000)
}
</script>

<template>
  <view class="main">
    <view class="content">
      <view class="title">您对商品满意吗？</view>
      <view class="content1">
        <image
          src="http://cdn.xiaodingdang1.com/1/120240127/2e4ee7d2-f1f3-4cfe-b3ed-f8b907432519.png"
          class="goods-img"
        />
        <view class="content1-info">
          <view class="goods-name">[舒缓按摩]产后肩颈调理</view>
          <view class="goods-tags">
            <view>天然精油</view>
            <view class="fgx" />
            <view>专业按摩师</view>
          </view>
        </view>
      </view>

      <view class="star-pos">
        <view class="star-title">总体</view>
        <image
          v-for="num in starLevels"
          :key="num"
          class="stars"
          :src="
            rating >= num
              ? 'http://cdn.xiaodingdang1.com/Star%201%403x%20%283%29.png'
              : 'http://cdn.xiaodingdang1.com/Star%201%403x%20%282%29.png'
          "
          @tap="handleRate(num)"
        />
        <view class="star-desc">{{ starDescriptions[rating] || '' }}</view>
      </view>

      <view class="tab-list">
        <view
          v-for="(item, index) in tabList"
          :key="item.name"
          :class="['tab', item.check ? 'active' : '']"
          @tap="handleToggleTag(index)"
        >
          {{ item.name }}
        </view>
      </view>

      <view class="content2">
        <textarea
          v-model="commentText"
          placeholder="告诉商家，激励我们做的更好"
          class="comment-textarea"
        />
        <view class="uploading">
          <view class="uploadings">
            <image src="http://cdn.xiaodingdang1.com/insta%403x.png" class="camera-icon" />
            <view class="add-img">添加照片</view>
          </view>
          <view class="photo-row">
            <image
              v-for="idx in samplePhotos"
              :key="idx"
              src="http://cdn.xiaodingdang1.com/1/120240127/2e4ee7d2-f1f3-4cfe-b3ed-f8b907432519.png"
              class="uploading-img"
            />
          </view>
        </view>
      </view>
    </view>

    <view class="adds">
      <view class="add" @tap="handleSubmit">提交</view>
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
  padding: 24rpx;
  background: #ffffff;
  border-radius: 20rpx;
}

.title {
  font-size: 34rpx;
  color: #333333;
  font-weight: 600;
}

.content1 {
  display: flex;
  margin-top: 20rpx;
}

.goods-img {
  width: 90rpx;
  height: 90rpx;
  border-radius: 8rpx;
}

.content1-info {
  margin-left: 14rpx;
}

.goods-name {
  color: #333333;
  font-size: 30rpx;
}

.goods-tags {
  display: flex;
  align-items: center;
  color: #aaaaaa;
  font-size: 24rpx;
  margin-top: 14rpx;
}

.fgx {
  width: 2rpx;
  height: 20rpx;
  background: #ebebeb;
  margin: 0 10rpx;
}

.star-pos {
  margin: 24rpx 0;
  display: flex;
  flex-direction: row;
  align-items: center;
}

.star-title {
  color: #333333;
  font-size: 28rpx;
}

.stars {
  width: 40rpx;
  height: 40rpx;
  margin-left: 24rpx;
}

.star-desc {
  margin-left: 24rpx;
  font-size: 26rpx;
  color: #64748b;
}

.tab-list {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12rpx;
}

.tab {
  padding: 8rpx 14rpx;
  background: #aaaaaa;
  color: #ffffff;
  font-size: 24rpx;
  border-radius: 6rpx;
}

.active {
  background: #7e6dfc;
}

.content2 {
  margin-top: 24rpx;
  padding: 24rpx;
  background: #f6f6f6;
  border-radius: 20rpx;
}

.comment-textarea {
  width: 100%;
  height: 160rpx;
  font-size: 28rpx;
  color: #333333;
}

.uploading {
  display: flex;
  align-items: flex-start;
  margin-top: 16rpx;
}

.uploadings {
  border-radius: 10rpx;
  border: 3rpx dashed #aaaaaa;
  text-align: center;
  width: 140rpx;
  height: 140rpx;
  padding-top: 24rpx;
  box-sizing: border-box;
  flex-shrink: 0;
}

.camera-icon {
  width: 48rpx;
  height: 48rpx;
}

.add-img {
  color: #aaaaaa;
  font-size: 22rpx;
}

.photo-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-left: 16rpx;
}

.uploading-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 8rpx;
}

.adds {
  display: flex;
  justify-content: flex-end;
}

.add {
  width: 200rpx;
  height: 84rpx;
  text-align: center;
  line-height: 84rpx;
  background: #7e6dfc;
  color: #ffffff;
  border-radius: 88rpx;
  margin-top: 24rpx;
  font-size: 30rpx;
}
</style>
