<template>
  <AnalysisDashboard :month="month" mode="employee">
    <template #income-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="empIncomePie" height="400rpx" />
    </template>
    <template #amount-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="empAmountLine" height="400rpx" />
    </template>
    <template #bar-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="empCompareBar" height="400rpx" />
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
.employee-analysis-host {
  min-height: 100vh;
}
</style>
