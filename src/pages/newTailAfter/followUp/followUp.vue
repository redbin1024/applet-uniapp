<script setup>
import { onLoad } from '@dcloudio/uni-app'
import { showFeedback } from '../../../composables/useTask.js'

/**
 * 旧写跟进入口自动重定向至销售端统一写跟进表单页
 * @param {object} options 路由参数，需包含 customerId
 */
function redirectToFollowUp(options = {}) {
  const customerId = String(options.customerId || '')
  if (!customerId) {
    showFeedback('缺少客资标识')
    return
  }
  uni.redirectTo({
    url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${encodeURIComponent(customerId)}`,
    fail: () => showFeedback('无法打开写跟进，请重试'),
  })
}

onLoad(options => {
  redirectToFollowUp(options)
})
</script>

<template>
  <view class="redirect-placeholder" />
</template>

<style scoped lang="scss">
.redirect-placeholder {
  min-height: 100vh;
  background: #f8f9f9;
}
</style>
