<template>
  <view class="data-message-page">
    <PageNavigation title="客资跟踪" back />
    <view class="main">
      <view class="mains">
        <image
          src="http://cdn.xiaodingdang1.com/2024/09/02/ca3cf0d10e2b4754a8df696c533bd3e1.png"
          mode="aspectFill"
          class="banner"
        />
        <view class="inform">
          <view class="inform2">
            <view class="title">营收分析</view>
            <view class="inform2_1">
              <view class="inform2_2">本月</view>
              <image
                src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                class="arrow-down"
              />
            </view>
          </view>
          <view class="inform2_4">营收</view>
          <view class="inform2_5">45814.40</view>
          <view class="title">营收结构</view>
          <report-chart :option="pieOption" canvas-id="dmRevenuePie" height="440rpx" />
        </view>

        <view class="tab">
          <view
            v-for="(item, index) in listTab"
            :key="item.name"
            :class="index === tabIndex ? 'activeTab' : 'tabs'"
            @tap="switchTab(index)"
          >
            {{ item.name }}
          </view>
        </view>

        <view v-if="tabIndex === 0">
          <view class="informs">
            <view class="informs_3">
              <view class="informs_4">
                <view class="informs2_3">
                  <view class="inform2_4">投放</view>
                  <view class="inform2_5">45814.40</view>
                </view>
                <view class="informs2_3">
                  <view class="inform2_4">订单数</view>
                  <view class="inform2_5">45814.40</view>
                </view>
              </view>
              <view class="inform2">
                <view class="inform2_1">
                  <view class="inform2_2">本月</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                    class="arrow-down"
                  />
                </view>
              </view>
            </view>
            <view class="informs2_3">
              <view class="inform2_4">转化率</view>
              <view class="inform2_5">45814.40</view>
            </view>
            <view class="title">发布</view>
            <report-chart :option="barOption" canvas-id="dmPublishBar" height="420rpx" />
          </view>

          <view class="inform">
            <view class="inform2">
              <view class="title">套餐统计</view>
              <view class="inform2_1">
                <view class="inform2_2">本月</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                  class="arrow-down"
                />
              </view>
            </view>
            <report-chart :option="barOption" canvas-id="dmChannelPkgBar" height="420rpx" />
          </view>
        </view>

        <view v-else>
          <view class="informs">
            <view class="informs_3">
              <view class="informs_4">
                <view class="informs2_3">
                  <view class="inform2_4">签约总数</view>
                  <view class="inform2_5">45814.40</view>
                </view>
                <view class="informs2_3">
                  <view class="inform2_4">转化率</view>
                  <view class="inform2_5">45814.40</view>
                </view>
              </view>
              <view class="inform2">
                <view class="inform2_1">
                  <view class="inform2_2">本月</view>
                  <image
                    src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                    class="arrow-down"
                  />
                </view>
              </view>
            </view>
            <view class="title">各员工签约数</view>
            <report-chart :option="barOption" canvas-id="dmStaffSignBar" height="420rpx" />
          </view>

          <view class="inform">
            <view class="inform2">
              <view class="title">套餐统计</view>
              <view class="inform2_1">
                <view class="inform2_2">本月</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                  class="arrow-down"
                />
              </view>
            </view>
            <report-chart :option="barOption" canvas-id="dmStaffPkgBar" height="420rpx" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { useShare } from '../../../composables/useShare.js'

useShare()

const tabIndex = ref(0)
const listTab = [{ name: '渠道分析' }, { name: '员工管理' }]

const pieOption = {
  animation: false,
  tooltip: { trigger: 'item' },
  legend: { x: 'right', y: 'center', left: 'right' },
  series: [
    {
      name: '营收结构',
      type: 'pie',
      radius: '50%',
      center: ['30%', '50%'],
      data: [
        { value: 1048, name: '套餐收入' },
        { value: 735, name: '定金收入' },
        { value: 580, name: '增值服务' },
        { value: 300, name: '其他' },
      ],
      labelLine: { show: false },
      label: { show: false },
    },
  ],
}

const barOption = {
  animation: false,
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  yAxis: { type: 'value' },
  series: [{ data: [120, 200, 150, 80, 70, 110, 130], type: 'bar', itemStyle: { color: '#3b82f6' } }],
}

/**
 * 切换渠道分析与员工管理视图选项卡。
 *
 * @param {number} index 选项卡下标
 */
function switchTab(index) {
  tabIndex.value = index
}
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: linear-gradient(to bottom, #c6d8fa 10%, #f3f3f4 100%);
}

.mains {
  background: url('http://cdn.xiaodingdang1.com/2024/09/02/35a90af25a8e4896bc756453e0d58314.png') no-repeat;
  background-size: 100% auto;
  padding: 28rpx 32rpx 48rpx;
}

.banner {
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

.informs {
  background: #ffffff;
  border-bottom-left-radius: 20rpx;
  border-bottom-right-radius: 20rpx;
  padding: 28rpx 26rpx;
}

.title {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
  margin-bottom: 8rpx;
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
  margin-right: 40rpx;
  color: #333333;
  font-size: 28rpx;
}

.arrow-down {
  width: 20rpx;
  height: 13rpx;
}

.inform2_4 {
  color: #333333;
  font-size: 28rpx;
  margin-top: 12rpx;
}

.inform2_5 {
  color: #ff6c11;
  font-size: 28rpx;
  margin-top: 10rpx;
  margin-bottom: 24rpx;
}

.tab {
  display: flex;
  margin-top: 20rpx;
}

.activeTab {
  width: 50%;
  height: 68rpx;
  background: #ffffff;
  text-align: center;
  line-height: 68rpx;
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
  color: #333333;
  font-weight: bold;
  font-size: 30rpx;
}

.tabs {
  color: #aaaaaa;
  font-size: 30rpx;
  width: 50%;
  height: 68rpx;
  text-align: center;
  line-height: 68rpx;
}

.informs_3 {
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: flex-start;
}

.informs_4 {
  display: flex;
  flex-wrap: wrap;
  width: 60%;
}

.informs2_3 {
  width: 50%;
}
</style>
