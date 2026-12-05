<template>
  <PageNavigation :background="bgColor" title="客资跟踪" :back="false" />
  <view class="main">
    <view class="content">
      <view class="title">XiaoDingDang</view>
      <view class="title1">欢迎来到</view>
      <view class="title1">宝妈小叮当</view>
      <view class="icon">
        <image
          src="http://cdn.xiaodingdang1.com/2024/09/23/86d7054697ed46219151b0bc07ddd509.png"
          style="width: 100rpx; height: 100rpx;"
        />
      </view>
      <view class="title_icon"></view>
      <view class="role-heading">员工端</view>
      <view class="list_content">
        <view
          v-for="(item, index) in tapList"
          :key="index"
          class="list"
          @tap="handleEntryClick(index)"
        >
          <view class="list_title">{{ item.title }}</view>
          <view class="list_tips">{{ item.tip }}</view>
          <view class="list_footer">
            <image :src="item.icon" class="list_icon" />
            <image :src="item.img" class="list_img" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onPageScroll } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'

const bgColor = ref('')

const tapList = [
  {
    title: '客咨管理',
    tip: '智能化帮您更快成交',
    icon: 'http://cdn.xiaodingdang1.com/2024/09/23/d1e795f0c19a4bb2b442ddd949a7d124.png',
    img: 'http://cdn.xiaodingdang1.com/2024/09/23/f457dff27dce461bbaa2d5b92ddad11f.png',
  },
  {
    title: '房态管理',
    tip: '智能化帮您更快排房',
    icon: 'http://cdn.xiaodingdang1.com/2024/09/23/63811b8d6290461aacb14b9221c3280f.png',
    img: 'http://cdn.xiaodingdang1.com/2024/09/23/e6fc0a6a14b7477d95b99d877fdc8e94.png',
  },
  {
    title: '录入管理',
    tip: '订单录入 客资录入',
    icon: 'http://cdn.xiaodingdang1.com/2024/09/23/1af62bca807a4fda9043c6a958538a5f.png',
    img: 'http://cdn.xiaodingdang1.com/2024/09/23/48ed090b333e4333b1f2a811f6329c75.png',
  },
  {
    title: '数据分析',
    tip: '智能化帮您更快分析',
    icon: 'http://cdn.xiaodingdang1.com/2024/09/23/f2f9af28d56c468589014997259ea703.png',
    img: 'http://cdn.xiaodingdang1.com/2024/09/23/62d6bcddd58a4cf9a2528984a586f54c.png',
  },
]

/**
 * 点击功能入口卡片跳转对应业务页面。
 *
 * @param {number} index 入口索引
 * @returns {void}
 */
function handleEntryClick(index) {
  const routes = [
    '/sub-pages/sales-section-sub/salesSection/guestCapital/index',
    '/sub-pages/guest-capital-sub/room/room?tab=sale',
    '/sub-pages/sales-section-sub/salesSection/enter/index',
    '/sub-pages/analysis-sub/analysis/index',
  ]
  const url = routes[index]
  if (url) {
    uni.navigateTo({ url })
  }
}

onPageScroll((e) => {
  if (e.scrollTop > 0) {
    bgColor.value = '#ffffff'
  } else if (e.scrollTop < 2) {
    bgColor.value = ''
  }
})
</script>

<style lang="scss" scoped>
.main {
  background: url(http://cdn.xiaodingdang1.com/2024/09/02/5b5630d411c943458715c8477759c045.png) no-repeat;
  background-size: 100% auto;
}

.content {
  padding: 0 32rpx;
  text-align: center;
  min-height: 100vh;
}

.title {
  color: #3259ce;
  font-size: 68rpx;
  font-weight: bold;
  text-align: center;
}

.title1 {
  font-size: 56rpx;
  color: #3259ce;
  font-weight: bold;
  text-align: center;
  margin-top: 24rpx;
}

.icon {
  text-align: center;
  margin: 30rpx 0;
}

.title_icon {
  width: 12rpx;
  height: 12rpx;
  background: linear-gradient(134deg, #002188 0%, #1951ff 100%);
  margin: 22rpx auto 30rpx;
  border-radius: 50%;
}

.role-heading {
  font-weight: 800;
  font-size: 56rpx;
  background-image: linear-gradient(44deg, #002188 0%, #1951ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  text-align: center;
  color: transparent;
  margin-bottom: 56rpx;
}

.list_content {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 56rpx;
}

.list {
  width: 332rpx;
  height: 288rpx;
  box-sizing: border-box;
  padding: 28rpx 24rpx;
  background: linear-gradient(180deg, rgba(1, 116, 255, 0.5) 0%, rgba(77, 184, 255, 0.5) 100%);
  border-radius: 20rpx;
  border: 2rpx solid #ffffff;
  text-align: left;
  margin-bottom: 20rpx;
}

.list_title {
  font-weight: 500;
  font-size: 36rpx;
  color: #ffffff;
}

.list_tips {
  font-weight: 300;
  font-size: 28rpx;
  color: #ffffff;
  margin: 16rpx 0 20rpx 0;
}

.list_icon {
  width: 92rpx;
  height: 44rpx;
  margin-bottom: 22rpx;
}

.list_img {
  width: 120rpx;
  height: 120rpx;
}

.list_footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
</style>
