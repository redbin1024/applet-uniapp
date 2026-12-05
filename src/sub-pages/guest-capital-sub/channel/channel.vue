<template>
  <view class="preview-page">
    <PageNavigation title="渠道分析" back />
    <view class="main">
      <image
        src="http://cdn.xiaodingdang1.com/2024/10/21/080d692f8d604bdc8e9d349a61ad2ac5.png"
        mode="widthFix"
        class="bgImg"
      />
    </view>
  </view>
</template>

<script setup>
import PageNavigation from '../../../ui/PageNavigation.vue'
import { useShare } from '../../../composables/useShare.js'

useShare()
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: #f8fafc;
}

.bgImg {
  width: 100%;
  display: block;
}
</style>
