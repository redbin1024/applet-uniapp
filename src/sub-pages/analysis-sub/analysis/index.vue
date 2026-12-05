<template>
  <view class="overview-demo-page">
    <PageNavigation title="数据概况" back />
    <view class="main" @tap="openBlankPage">
      <view class="mains">
        <view class="content">
          <image
            src="http://cdn.xiaodingdang1.com/2024/09/02/ca3cf0d10e2b4754a8df696c533bd3e1.png"
            mode="aspectFill"
            class="hero-banner"
          />
          <view class="inform">
            <view class="inform2">
              <view class="title">线索数据</view>
              <view class="inform2_1">
                <view class="inform2_2">本月</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                  class="down-icon"
                />
              </view>
            </view>

            <view v-for="(row, rowIndex) in statRows" :key="rowIndex" class="inform2_3">
              <view v-for="item in row" :key="item.label" class="inform2_4">
                <view class="inform2_5">{{ item.label }}</view>
                <view class="inform2_6">
                  <view class="inform2_7">{{ item.value }}</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2024/09/02/97a256628cbc4f1c9e8c25150b71f98d.png"
                    class="right-arrow"
                  />
                </view>
              </view>
            </view>

            <view class="title section-gap">渠道收入</view>
            <view class="chart-box">
              <report-chart :option="pieOption" canvas-id="demoIncomePie" height="520rpx" />
            </view>

            <view class="title section-gap">标签分类</view>
            <view class="tag">
              <view v-for="(item, index) in visibleTags" :key="index" class="tagFL">预算低214</view>
              <view v-if="tagItems.length > 5" class="unfold" @tap.stop="toggleExpand">
                <view>{{ collapsed ? '展开' : '收起' }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/23/d704b837db514bfeb30bf25a477a3d6e.png"
                  class="expand-icon"
                />
              </view>
            </view>

            <view class="title section-gap">套餐统计</view>
            <view class="chart-box">
              <report-chart :option="barOption" canvas-id="demoPackageBar" height="520rpx" />
            </view>
          </view>

          <view class="inform">
            <view class="inform2">
              <view class="title">意向占比</view>
              <view class="inform2_1">
                <view class="inform2_2">本月</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                  class="down-icon"
                />
              </view>
            </view>
            <view class="chart-box">
              <report-chart :option="pieOption" canvas-id="demoIntentPie" height="520rpx" />
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onPageScroll } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { useShare } from '../../../composables/useShare.js'

useShare()

const navBg = ref('')
const navColor = ref('#ffffff')
const collapsed = ref(true)
const tagItems = [1, 2, 3, 4, 5, 6, 7, 8]

const statRows = [
  [
    { label: '投放', value: '33333' },
    { label: '毛客', value: '2222222' },
    { label: '有效', value: '111' },
  ],
  [
    { label: '到店', value: '33333' },
    { label: '成交', value: '2222222' },
    { label: '金额', value: '111' },
  ],
]

const visibleTags = computed(() => (collapsed.value ? tagItems.slice(0, 5) : tagItems))

const pieOption = {
  animation: false,
  tooltip: { trigger: 'item' },
  legend: { x: 'right', y: 'center', left: 'right' },
  series: [
    {
      name: '渠道收入',
      type: 'pie',
      radius: '50%',
      center: ['30%', '50%'],
      data: [
        { value: 60, name: '套餐收入' },
        { value: 15, name: '定金收入' },
        { value: 15, name: '增值服务' },
        { value: 15, name: '其他收入' },
      ],
      labelLine: { show: false },
      label: { show: false },
    },
  ],
}

const barOption = {
  animation: false,
  xAxis: { type: 'category', data: ['美团', '抖音', '私流', '线下', '其他'] },
  yAxis: { type: 'value' },
  series: [
    {
      data: [15, 12, 15, 12, 14],
      type: 'bar',
      itemStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#0050FF' },
            { offset: 0.5, color: '#66DEFE' },
            { offset: 1, color: '#66DEFE' },
          ],
        },
      },
    },
  ],
}

/**
 * 切换标签分类的展开与收起状态。
 */
function toggleExpand() {
  collapsed.value = !collapsed.value
}

/**
 * 点击示范面板跳转至客资子包的引导空白页。
 */
function openBlankPage() {
  uni.navigateTo({ url: '/sub-pages/guest-capital-sub/blankPage/blankPage' })
}

onPageScroll(event => {
  if (event.scrollTop > 0) {
    navBg.value = '#ffffff'
    navColor.value = '#1e293b'
  } else {
    navBg.value = ''
    navColor.value = '#ffffff'
  }
})
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: #f8f9f9;
}

.mains {
  background: url('http://cdn.xiaodingdang1.com/2024/09/02/35a90af25a8e4896bc756453e0d58314.png') no-repeat;
  background-size: 100% auto;
  padding: 24rpx 32rpx 48rpx;
}

.hero-banner {
  width: 100%;
  height: 340rpx;
  display: block;
  border-radius: 16rpx;
}

.inform {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 26rpx;
  margin-top: 20rpx;
}

.title {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.section-gap {
  margin-top: 30rpx;
}

.inform2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.inform2_1 {
  display: flex;
  align-items: center;
  padding: 10rpx 20rpx;
  border-radius: 12rpx;
  background: #faf9f9;
}

.inform2_2 {
  margin-right: 52rpx;
  color: #333333;
  font-size: 28rpx;
}

.down-icon {
  width: 20rpx;
  height: 13rpx;
}

.inform2_3 {
  display: flex;
  margin-top: 28rpx;
  width: 100%;
}

.inform2_4 {
  color: #333333;
  font-size: 28rpx;
  width: 33.3%;
}

.inform2_5 {
  font-size: 28rpx;
  margin-top: 10rpx;
  margin-bottom: 20rpx;
}

.inform2_6 {
  display: flex;
  align-items: center;
}

.inform2_7 {
  color: #ff6c11;
  font-size: 32rpx;
  margin-right: 10rpx;
  font-weight: bold;
}

.right-arrow {
  width: 6rpx;
  height: 13rpx;
}

.chart-box {
  margin-top: 12rpx;
}

.tag {
  display: flex;
  flex-wrap: wrap;
}

.tagFL {
  background: #e3eaff;
  color: #3f6fff;
  font-size: 28rpx;
  border-radius: 100rpx;
  padding: 0 20rpx;
  margin-right: 20rpx;
  margin-top: 20rpx;
  height: 56rpx;
  line-height: 56rpx;
}

.unfold {
  display: flex;
  align-items: center;
  color: #3f6fff;
  font-size: 28rpx;
  height: 56rpx;
  line-height: 56rpx;
  padding-top: 24rpx;
}

.expand-icon {
  width: 18rpx;
  height: 10rpx;
  margin-left: 10rpx;
}
</style>
