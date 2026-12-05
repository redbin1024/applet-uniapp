<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom, onShow } from '@dcloudio/uni-app'
import {
  deleteExcellentMom,
  getExcellentMomPage,
  getGuideRecord,
  toggleExcellentMomShow,
} from '../../../api/excellentMom.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const hintList = [
  'http://cdn.xiaodingdang1.com/2025/03/04/d93daa00d63e4ea3b920ed4ed7cc1f68.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/62b2ca26ae204ee99d6bc5b6f7585fb0.png',
]
const hintShow = ref(false)

const { items: listData, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => getExcellentMomPage({ pageNum, pageSize }),
  { pageSize: 10, key: 'momId' },
)

/** 检查当前账号是否需要展示优质宝妈新手引导图 */
async function checkGuideOverlay() {
  try {
    hintShow.value = await getGuideRecord('优质宝妈')
  } catch (err) {
    console.error('[ExcellentMomList] 获取引导状态失败:', err)
  }
}

onLoad(checkGuideOverlay)
onShow(refresh)
onReachBottom(loadMore)

/** 跳转到新增优质宝妈页面 */
function goAdd() {
  uni.navigateTo({ url: '/pages/excellentMom/add/index' })
}

/** 跳转到优质宝妈详情页 */
function goDetail(momId) {
  uni.navigateTo({ url: '/pages/excellentMom/details/index?id=' + momId })
}

/** 跳转到优质宝妈编辑页 */
function goUpdate(momId) {
  uni.navigateTo({ url: '/pages/excellentMom/update/index?id=' + momId })
}

/** 弹窗确认后删除指定优质宝妈记录 */
function onDelete(momId) {
  uni.showModal({
    title: '提示',
    content: '确定删除该优质宝妈吗?',
    async success({ confirm }) {
      if (!confirm) return
      try {
        await deleteExcellentMom(momId)
        uni.showToast({ title: '删除成功', icon: 'none', duration: 2000 })
        refresh()
      } catch (err) {
        showFeedback(err)
      }
    },
  })
}

/** 切换优质宝妈是否推荐展示开关 */
async function onToggleRecommend(momId) {
  try {
    await toggleExcellentMomShow(momId)
    uni.showToast({ title: '推荐成功', icon: 'none', duration: 2000 })
    refresh()
  } catch (err) {
    showFeedback(err)
  }
}
</script>

<template>
  <view class="hint">
    <image src="http://cdn.xiaodingdang1.com/2025/03/04/30d25a2928224bc7991a28e1d43cbc3e.png" class="hint-icon" />
    <view class="hint-title">创建宝妈为客户清服务笔记中，被服务的宝妈信息录入</view>
  </view>

  <view class="main">
    <view v-for="item in listData" :key="item.momId" class="list">
      <view class="list1">
        <image src="http://cdn.xiaodingdang1.com/2025/01/02/ed20f82681e64ce494fa36c70ce00454.png" class="mom-icon" />
        <view class="list1-name">{{ item.name }}</view>
      </view>
      <view class="list2">
        <view>入住时间：{{ item.serviceStartDate || '--' }}</view>
        <view class="list2-switch">
          <text>是否推荐：</text>
          <switch :checked="Boolean(item.isShow)" color="#26a2ff" @change="onToggleRecommend(item.momId)" />
        </view>
      </view>
      <view class="fgx" />
      <view class="btn-row">
        <view class="btn1" @tap="goDetail(item.momId)">查看</view>
        <view class="btn1 btn-mid" @tap="goUpdate(item.momId)">修改</view>
        <view class="btn2" @tap="onDelete(item.momId)">删除</view>
      </view>
    </view>

    <view v-if="loading" class="jm-empty">加载中...</view>
    <view v-else-if="error" class="jm-empty" @tap="loadMore">{{ error.message }}，点击重试</view>
    <view v-else-if="!listData.length" class="jm-empty">暂无优质宝妈记录</view>
    <view v-else-if="!hasMore" class="jm-empty">已显示全部记录</view>
  </view>

  <view class="black" />
  <view class="boot-btn">
    <view class="boot-btn-inner" @tap="goAdd">新增</view>
  </view>

  <view v-if="hintShow" class="hint-img">
    <swiper :duration="500" class="swiper2">
      <swiper-item v-for="(img, idx) in hintList" :key="idx" class="swiper3" @tap="hintShow = false">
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
  background: #f0f0f0;
  padding: 74rpx 24rpx 24rpx;
  box-sizing: border-box;
}

.list {
  background: #ffffff;
  padding: 24rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}

.list1 {
  display: flex;
  align-items: center;
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.mom-icon {
  width: 26rpx;
  height: 30rpx;
}

.list1-name {
  margin: 0 26rpx 0 18rpx;
}

.list2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 12rpx 0 24rpx;
  color: #6a6a6a;
  font-size: 24rpx;
}

.list2-switch {
  display: flex;
  align-items: center;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #f0f0f0;
}

.btn-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 24rpx;
}

.btn-mid {
  margin: 0 28rpx;
}

.btn1,
.btn2 {
  width: 152rpx;
  height: 55rpx;
  text-align: center;
  line-height: 55rpx;
  border-radius: 100rpx;
  font-size: 28rpx;
}

.btn1 {
  border: 1rpx solid #3f6fff;
  color: #3f6fff;
}

.btn2 {
  border: 1rpx solid #ff0101;
  color: #ff0101;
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
