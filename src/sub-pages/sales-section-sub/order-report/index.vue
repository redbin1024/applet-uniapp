<template>
  <view class="redirect-placeholder"></view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app'

const DATA_ANALYSIS_PATH = '/sub-pages/analysis-sub/overview/index'

/**
 * 重定向至经营数据看板页面。
 *
 * @returns {void}
 */
function redirectToOverview() {
  uni.redirectTo({ url: DATA_ANALYSIS_PATH })
}

onLoad(() => {
  redirectToOverview()
})
</script>

<style lang="scss" scoped>
.redirect-placeholder {
  min-height: 100vh;
  background: #f8fafc;
}
</style>
