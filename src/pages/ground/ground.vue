<script setup>
import { onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'

/** 产品手册展示素材列表 */
const mediaList = [
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/8b7e91d14ac1481db509e149ebd29d93.png' },
  { type: 'video', src: 'http://cdn.xiaodingdang1.com/2024/07/06/4d2067394a994c9a81bab59f065f868f.mp4' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/cbd21237753048f8a6baef1a8ce705a5.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/0f927a4ab1b2499cbf65d35f244d6776.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/94b179128f004a5bba7b30130d44aaf0.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/3630b7f7f5624defaf2da64b054bad71.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/e554eb790f5445f38ee85991ad234c74.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/b1e8a943c7b54515b5896e168d8bafab.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/f5ee1b4b56f74334b215b5e1dbb922a8.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/2429095062904acd9287460fcb852937.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/91a5a0beccfd45cca03131e470240915.png' },
  { type: 'img', src: 'http://cdn.xiaodingdang1.com/2024/07/31/d21b6bbac40048399e6a6c93a30629d0.png' },
]

/** 配置转发给好友的分享内容 */
onShareAppMessage(() => ({
  title: '产品手册',
  path: '/pages/ground/ground',
}))

/** 配置分享到朋友圈的标题 */
onShareTimeline(() => ({
  title: '产品手册',
}))
</script>

<template>
  <view class="list-content">
    <view v-for="(item, index) in mediaList" :key="index" class="content">
      <image
        v-if="item.type === 'img'"
        :src="item.src"
        mode="widthFix"
        class="img"
      />
      <video
        v-if="item.type === 'video'"
        :src="item.src"
        class="video-class"
        controls
      />
    </view>
  </view>
</template>

<style scoped lang="scss">
.list-content {
  width: 100vw;
  position: relative;
  background: #ffffff;
}

.content {
  width: 100%;
  display: flex;
  justify-content: center;
}

.video-class {
  margin: 10rpx;
  width: 730rpx;
  height: 442rpx;
}

.img {
  display: block;
  width: 100%;
}
</style>
