<script setup>
import { onLoad } from '@dcloudio/uni-app'

/** 数据分析入口重定向目标路径 */
const DATA_ANALYSIS_PATH = '/sub-pages/analysis-sub/overview/index'

/** 页面加载时自动重定向到数据分析分包首页 */
onLoad(() => {
  uni.redirectTo({ url: DATA_ANALYSIS_PATH })
})
</script>

<template>
  <view class="redirect-placeholder" />
</template>

<style scoped lang="scss">
.redirect-placeholder {
  min-height: 100vh;
  background: #f8fafc;
}
</style>
