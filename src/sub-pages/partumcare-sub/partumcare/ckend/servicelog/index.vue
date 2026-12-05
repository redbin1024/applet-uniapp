<template>
  <view class="main">
    <view class="content_wrapper">
      <view
        v-for="item in myPageList"
        :key="item.archiveId || item.id"
        class="list"
      >
        <view class="list1">
          <view class="listName">{{ item.name || '--' }}</view>
          <view class="listPhone">{{ item.tel || '--' }}</view>
        </view>
        <view class="list2">
          <view class="list2_2">来源</view>
          <view class="list2_3">{{ item.source || '小红书' }}</view>
        </view>
        <view class="list2">
          <view class="list2_2">产康师</view>
          <view class="list2_3">{{ item.therapistName || '小红书' }}</view>
        </view>
        <view class="list2">
          <view class="list2_2">完成时间</view>
          <view class="list2_3">{{ item.archiveTime || '--' }}</view>
        </view>
        <view class="fgx"></view>
        <view class="presenter">
          <view class="presenter1" @tap.stop="goSignature">签字</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { fetchArchivePage } from '../../../api.js'

const pageSize = 10
const pageNum = ref(1)
const types = ref(0)
const myPageList = ref([])

/**
 * 分页加载服务完成待签字记录列表。
 */
async function loadList() {
  uni.showLoading({ title: '加载中' })
  try {
    const res = await fetchArchivePage({ pageSize, pageNum: pageNum.value })
    const rows = (res.rows || []).map((item) => ({ ...item, check: false }))
    types.value = rows.length === pageSize ? 1 : 2
    myPageList.value = pageNum.value === 1 ? rows : myPageList.value.concat(rows)
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none', duration: 2000 })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 跳转至服务完成签字页面。
 */
function goSignature() {
  uni.navigateTo({
    url: '/sub-pages/partumcare-sub/partumcare/ckend/serveaccomplish/index',
  })
}

onShow(() => {
  pageNum.value = 1
  loadList()
})

onReachBottom(() => {
  if (types.value === 1) {
    pageNum.value += 1
    loadList()
  }
})
</script>

<style scoped lang="scss">
.main {
  background: #f8f9f9;
  min-height: 100vh;
}
.content_wrapper {
  padding: 24rpx;
}
.list {
  background: #fff;
  padding: 26rpx;
  border-radius: 20rpx;
  margin-top: 24rpx;
  position: relative;
}
.list1 {
  display: flex;
  align-items: center;
}
.listName {
  color: #000000;
  font-size: 32rpx;
  font-weight: bold;
}
.listPhone {
  color: #000000;
  font-size: 28rpx;
  margin: 0 24rpx;
}
.list2 {
  display: flex;
  justify-content: space-between;
  color: #646a73;
  font-size: 28rpx;
  margin: 20rpx 0;
}
.fgx {
  width: 100%;
  height: 1rpx;
  background: #f2f3f6;
}
.presenter {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}
.presenter1 {
  width: 158rpx;
  height: 60rpx;
  text-align: center;
  line-height: 60rpx;
  background: #3f6fff;
  color: #fff;
  font-size: 28rpx;
  border-radius: 6rpx;
  margin-left: 24rpx;
}
</style>
