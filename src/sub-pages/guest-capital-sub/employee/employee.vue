<template>
  <view class="preview-page">
    <PageNavigation title="员工分析" back />
    <view class="main">
      <image
        src="http://cdn.xiaodingdang1.com/2024/10/21/8a47aa9eb2664c4692a2f4737d5eb4d3.png"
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
