<script setup>
import { ref } from 'vue'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const tabIndex = ref(0)
const tabs = [
  { text: 'Tab 1' },
  { text: 'Tab 2' },
  { text: 'Tab 3' },
  { text: 'Tab 4' },
  { text: 'Tab 5' },
  { text: 'Tab 6' },
  { text: 'Tab 7' },
  { text: 'Tab 8' },
  { text: 'Tab 9' },
  { text: 'Tab 10' },
]

/** 切换顶部横向滚动标签下标 */
function switchTab(index) {
  tabIndex.value = index
}
</script>

<template>
  <view class="main">
    <scroll-view class="tab-bar-container" scroll-x>
      <view class="tab-bar">
        <view
          v-for="(item, idx) in tabs"
          :key="item.text"
          class="navItem"
          :class="{ active: tabIndex === idx }"
          @tap="switchTab(idx)"
        >
          <view class="navItemTitle">{{ item.text }}(300)</view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<style lang="scss">
.main {
  min-height: 100vh;
  padding: 24rpx 32rpx;
  background: #f8f9f9;
  box-sizing: border-box;
}

.tab-bar-container {
  white-space: nowrap;
  width: 100%;
}

.tab-bar {
  display: inline-flex;
  white-space: nowrap;
  height: 60rpx;
}

.navItem {
  display: flex;
  border-bottom: 4rpx solid transparent;
  margin-right: 50rpx;
}

.active {
  color: #2563eb;
  border-bottom: 4rpx solid #2563eb;
}
</style>
