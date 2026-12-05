<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import {
  fetchUserCollectList,
  fetchUserCommentList,
  fetchUserLikeList,
} from '../../../api/management.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('客资跟踪')

const DEFAULT_AVATAR = 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'
const navList = ['收藏', '点赞', '评论']
const sampleVisits = Array.from({ length: 6 }, (_, i) => i)
const sampleTimeline = [
  {
    date: '2024-02-11',
    coment: [
      { name: '浏览了《产康姐姐太细心》的动态', title: '14:21 浏览3分钟' },
      { name: '浏览了《产康姐姐太细心》的动态', title: '14:21 浏览3分钟' },
    ],
  },
  {
    date: '2024-02-11',
    coment: [{ name: '浏览了《产康姐姐太细心》的动态', title: '14:21 浏览3分钟' }],
  },
]

const userId = ref('')
const customerItem = ref({})
const navType = ref(0)
const dataList = ref([])

/**
 * 安全解析路由传入的客户对象 JSON 字符串
 * @param {string} raw 路由序列化参数
 * @returns {object} 解析后的客户信息对象
 */
function parseItemParam(raw) {
  if (!raw) return {}
  try {
    return JSON.parse(decodeURIComponent(raw)) || {}
  } catch {
    try {
      return JSON.parse(raw) || {}
    } catch {
      return {}
    }
  }
}

/**
 * 按当前选中的互动 Tab 加载收藏/点赞/评论列表
 * @param {number} type 0 收藏，1 点赞，2 评论
 */
async function loadInteractList(type) {
  if (!userId.value) return
  try {
    let res
    if (type === 0) {
      res = await fetchUserCollectList(userId.value)
    } else if (type === 1) {
      res = await fetchUserLikeList(userId.value)
    } else {
      res = await fetchUserCommentList(userId.value)
    }
    dataList.value = Array.isArray(res?.data) ? res.data : []
  } catch (error) {
    showFeedback(error?.message || '获取互动记录失败')
  }
}

/**
 * 切换互动记录 Tab（收藏/点赞/评论）
 * @param {number} index 选项卡索引
 */
function handleTabChange(index) {
  if (navType.value === index) return
  navType.value = index
  loadInteractList(index)
}

onLoad((options = {}) => {
  userId.value = options.userId || ''
  customerItem.value = parseItemParam(options.item)
  loadInteractList(0)
})
</script>

<template>
  <view class="customer-page">
    <PageNavigation title="客资跟踪" :back="true" />
    <view class="main">
      <view class="head">
        <view class="head1">
          <image :src="customerItem.avatar || DEFAULT_AVATAR" mode="aspectFill" class="head-avatar" />
          <view class="head1-info">
            <view class="client-name">{{ customerItem.nickname || '微信用户' }}</view>
            <view v-if="customerItem.tel" class="client-phone">{{ customerItem.tel }}</view>
          </view>
        </view>
        <image
          src="http://cdn.xiaodingdang1.com/2024/11/14/42cfd22b83634547ac4ac7981359c24a.png"
          mode="aspectFit"
          class="head-badge"
        />
      </view>

      <view class="content">
        <view class="content1">
          <view class="content1-title">
            <view class="content1-title-left">
              <image
                src="http://cdn.xiaodingdang1.com/2024/11/14/d07835d7d00547bb8fa933e9bdc08b13.png"
                class="title-icon"
              />
              <view>访问累计</view>
            </view>
            <view>
              <text>共58次 </text>
              <text>总用时37分54秒</text>
            </view>
          </view>

          <view class="detail-card">
            <view class="detail-header">
              <view class="fgx" />
              <view class="detail-title">访问详情</view>
            </view>
            <view v-for="idx in sampleVisits" :key="idx" class="detail-list">
              <view class="divider" />
              <view class="visit-row">
                <view class="visit-time">2024-4-24 12:48:26</view>
                <view class="visit-desc">访问了套房详情 浏览1小时8分钟</view>
              </view>
            </view>
          </view>
        </view>

        <view class="detail-card">
          <view class="detail-header">
            <view class="fgx" />
            <view class="detail-title">门店分析</view>
          </view>
          <view class="divider" />
          <view class="analyse-title">访问最多</view>
          <view class="analyse">
            <view class="analyse-name">【房间模块】</view>
            <view>28次</view>
          </view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">房间列表</view>
            <view>28次</view>
          </view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">套房详情</view>
            <view>28次</view>
          </view>

          <view class="analyse-title">访问时间</view>
          <view class="analyse">
            <view class="analyse-name">【房间模块】</view>
            <view>28次</view>
          </view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">房间列表</view>
            <view>28次</view>
          </view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">套房详情</view>
            <view>28次</view>
          </view>

          <view class="analyse-title">最后访问</view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">产后康复</view>
            <view>2024-11-7</view>
          </view>
        </view>

        <view class="detail-card">
          <view class="detail-header">
            <view class="fgx" />
            <view class="detail-title">社区分析</view>
          </view>
          <view class="divider" />
          <view class="analyse-title">访问次数</view>
          <view class="analyse">
            <view class="analyse-name">【产后康复】</view>
            <view>28次</view>
          </view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">腹直肌分离</view>
            <view>28次</view>
          </view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">子宫修复</view>
            <view>28次</view>
          </view>

          <view class="analyse-title">访问时间</view>
          <view class="analyse">
            <view class="analyse-name">【产后康复】</view>
            <view>28分钟</view>
          </view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">腹直肌修复</view>
            <view>18分钟12秒</view>
          </view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">子宫修复</view>
            <view>10分钟45秒</view>
          </view>

          <view class="analyse-title">最后访问</view>
          <view class="analyse-sub">
            <view class="analyse-sub-name">产后康复</view>
            <view>2024-11-7</view>
          </view>

          <view v-for="(group, gIdx) in sampleTimeline" :key="gIdx" class="step">
            <view class="step-date">{{ group.date }}</view>
            <view class="step-items">
              <view v-for="(entry, eIdx) in group.coment" :key="eIdx" class="step-card">
                <view class="step-name">{{ entry.name }}</view>
                <view class="step-time">{{ entry.title }}</view>
              </view>
            </view>
          </view>
        </view>

        <view class="detail-card">
          <view class="detail-header">
            <view class="fgx" />
            <view class="detail-title">访问频率</view>
          </view>
          <view class="divider" />
        </view>

        <view class="detail-card">
          <view class="hd">
            <view
              v-for="(label, index) in navList"
              :key="label"
              :class="['hd-flex', navType === index ? 'hd-flex-on' : '']"
              @tap="handleTabChange(index)"
            >
              {{ label }}
            </view>
          </view>

          <view class="comments">
            <view class="comment">
              <image :src="customerItem.avatar || DEFAULT_AVATAR" mode="aspectFill" class="comment-avatar" />
              <view class="comment-meta">
                <view class="comment-author">{{ customerItem.nickname || '微信用户' }}</view>
                <view class="comment-ago">12分钟前</view>
              </view>
            </view>
            <view class="comment-title">
              {{ navType === 0 ? '收藏了' : navType === 1 ? '点赞了' : '评论了' }}
            </view>
            <view v-for="(entry, index) in dataList" :key="index" class="comment2">
              <image :src="entry.imgUrl || DEFAULT_AVATAR" mode="aspectFill" class="comment2-img" />
              <view class="comment2-body">
                <view class="comment2-text">
                  <text class="comment2-sender">{{ entry.senderName }}：</text>
                  <text class="comment2-content">{{ entry.senderContent }}</text>
                </view>
              </view>
            </view>
            <view v-if="dataList.length === 0" class="empty-tip">暂无互动记录</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.customer-page {
  min-height: 100vh;
  background: #f2f7ff;
}

.main {
  padding: 28rpx 0 68rpx;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 32rpx;
}

.head1 {
  display: flex;
  align-items: center;
}

.head-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
}

.head1-info {
  margin-left: 28rpx;
}

.client-name {
  color: #333333;
  font-size: 36rpx;
  font-weight: bold;
}

.client-phone {
  display: inline-block;
  padding: 8rpx 14rpx;
  border-radius: 8rpx;
  background: #f8d8a8;
  color: #964016;
  font-weight: bold;
  font-size: 24rpx;
  margin-top: 8rpx;
}

.head-badge {
  width: 116rpx;
  height: 80rpx;
}

.content {
  padding: 30rpx 32rpx;
}

.content1 {
  background: linear-gradient(90deg, #fff7ec 0%, #fff6e9 100%);
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}

.content1-title {
  padding: 24rpx;
  color: #c7811a;
  font-size: 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content1-title-left {
  display: flex;
  align-items: center;
}

.title-icon {
  width: 24rpx;
  height: 24rpx;
  margin-right: 8rpx;
}

.detail-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 20rpx;
}

.detail-header {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.detail-title {
  font-size: 28rpx;
  color: #333333;
  margin-left: 10rpx;
  font-weight: bold;
}

.fgx {
  width: 6rpx;
  height: 26rpx;
  background: #3f6fff;
  border-radius: 8rpx;
}

.divider {
  width: 100%;
  height: 2rpx;
  background: #e2e8f0;
}

.visit-row {
  display: flex;
  color: #333333;
  font-size: 24rpx;
  padding: 15rpx 0;
}

.visit-time {
  width: 42%;
}

.visit-desc {
  width: 58%;
}

.analyse-title {
  color: #3f6fff;
  font-size: 28rpx;
  font-weight: bold;
  padding: 20rpx 14rpx 14rpx;
}

.analyse {
  display: flex;
  font-size: 28rpx;
  color: #333333;
  font-weight: bold;
  margin-left: 14rpx;
  margin-bottom: 14rpx;
}

.analyse-name {
  width: 38%;
}

.analyse-sub {
  display: flex;
  font-size: 24rpx;
  color: #777777;
  font-weight: 500;
  margin-left: 30rpx;
  margin-bottom: 14rpx;
}

.analyse-sub-name {
  width: 36%;
}

.step {
  display: flex;
  justify-content: space-between;
  margin-top: 24rpx;
}

.step-date {
  color: #777777;
  font-size: 24rpx;
  width: 25%;
}

.step-items {
  width: 73%;
}

.step-card {
  padding: 16rpx;
  border-radius: 16rpx;
  background: #f7f8f9;
  margin-bottom: 10rpx;
}

.step-name {
  color: #777777;
  font-size: 24rpx;
}

.step-time {
  color: #333333;
  font-size: 24rpx;
  margin-top: 6rpx;
}

.hd {
  width: 100%;
  height: 68rpx;
  line-height: 68rpx;
  display: flex;
  background: #ffffff;
}

.hd-flex {
  flex: 1;
  text-align: center;
  font-size: 26rpx;
  font-weight: 500;
  color: #777777;
}

.hd-flex-on {
  color: #3f6fff;
  position: relative;
}

.hd-flex-on::after {
  content: '';
  position: absolute;
  bottom: 0;
  width: 30%;
  height: 6rpx;
  background: #3f6fff;
  border-radius: 6rpx;
  left: 50%;
  transform: translateX(-50%);
}

.comments {
  margin-top: 24rpx;
}

.comment {
  display: flex;
  align-items: center;
}

.comment-avatar {
  width: 84rpx;
  height: 84rpx;
  border-radius: 10rpx;
  margin-right: 20rpx;
}

.comment-author {
  color: #ff6e00;
  font-size: 30rpx;
  font-weight: bold;
}

.comment-ago {
  color: #aaaaaa;
  font-size: 24rpx;
  margin-top: 8rpx;
}

.comment-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333333;
  padding: 16rpx 0;
}

.comment2 {
  background: #f2f7ff;
  display: flex;
  align-items: center;
  border-radius: 14rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
}

.comment2-img {
  width: 140rpx;
  height: 140rpx;
  flex-shrink: 0;
}

.comment2-body {
  flex: 1;
  padding: 0 20rpx;
  font-size: 26rpx;
}

.comment2-text {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.comment2-sender {
  color: #5b6799;
  font-weight: bold;
}

.comment2-content {
  color: #777777;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 26rpx;
  padding: 40rpx 0;
}
</style>
