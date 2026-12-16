<template>
  <AnalysisDashboard :month="month" mode="channel">
    <template #income-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="channelIncomePie" height="400rpx" />
    </template>
    <template #amount-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="channelAmountLine" height="400rpx" />
    </template>
    <template #bar-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="channelCompareBar" height="400rpx" />
    </template>
  </AnalysisDashboard>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
const month=ref('')
onLoad(options=>{month.value=options.month || ''})
import { useShare } from '../../../composables/useShare.js'
import AnalysisDashboard from '../components/AnalysisDashboard.vue'

useShare()
</script>

<style scoped>
.channel-analysis-host {
  min-height: 100vh;
}
</style>
