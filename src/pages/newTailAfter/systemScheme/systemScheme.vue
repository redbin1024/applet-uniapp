<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { useShare } from '../../../composables/useShare.js'

useShare('系统方案')

const listData = ref({})

/**
 * 安全解析路由参数中的系统方案对象
 * @param {string} raw 路由序列化字符串
 * @returns {object} 解析后的方案对象
 */
function parseSchemeParam(raw) {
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

onLoad((options = {}) => {
  listData.value = parseSchemeParam(options.listData)
})
</script>

<template>
  <view class="scheme-page">
    <PageNavigation title="系统方案" :back="true" />
    <view class="main">
      <view class="cause">
        <view class="cause1">
          <view class="fgx" />
          <view class="title">中低意向原因</view>
          <view class="fgx" />
        </view>
        <view class="cause2">{{ listData.tagName || '--' }}</view>
        <view class="cause3">{{ listData.desc || '暂无描述' }}</view>
      </view>

      <view class="cause">
        <view class="cause1">
          <view class="fgx" />
          <view class="title">详细咨询</view>
          <view class="fgx" />
        </view>
        <view class="consult">
          <image
            src="http://cdn.xiaodingdang1.com/2024/08/15/8403469f0082443fa1fbc360c6cbb0bb.jpg"
            mode="aspectFit"
            class="qr-img"
          />
        </view>
        <view class="consult1">扫码关注</view>
      </view>

      <view class="cause1 section-gap">
        <view class="fgx" />
        <view class="title">系统解决方案</view>
        <view class="fgx" />
      </view>
      <image v-if="listData.images" :src="listData.images" mode="widthFix" class="no-height" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.scheme-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #c6d8fa 0%, #f3f3f4 100%);
}

.main {
  padding: 28rpx 24rpx 60rpx;
  box-sizing: border-box;
}

.cause {
  background: #f9f9f9;
  padding: 24rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}

.cause1 {
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-gap {
  margin: 24rpx 0 20rpx;
}

.fgx {
  width: 40rpx;
  height: 12rpx;
  background: #3f6fff;
}

.title {
  color: #3f6fff;
  font-size: 34rpx;
  font-weight: bold;
  margin: 0 20rpx;
}

.cause2 {
  text-align: center;
  color: #333333;
  font-size: 28rpx;
  font-weight: bold;
  margin-top: 32rpx;
}

.cause3 {
  text-align: center;
  color: #333333;
  font-size: 28rpx;
  margin-top: 12rpx;
  line-height: 1.5;
}

.consult {
  text-align: center;
  margin: 28rpx 0 18rpx;
}

.qr-img {
  width: 362rpx;
  height: 362rpx;
}

.consult1 {
  color: #000000;
  font-size: 34rpx;
  font-weight: bold;
  text-align: center;
}

.no-height {
  width: 100%;
  display: block;
}
</style>
