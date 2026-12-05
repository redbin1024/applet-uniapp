<template>
  <AnalysisDashboard mode="sales">
    <template #income-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="salesIncomePie" height="400rpx" />
    </template>
    <template #amount-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="salesAmountLine" height="400rpx" />
    </template>
    <template #bar-chart="{ option }">
      <report-chart v-if="option" :option="option" canvas-id="salesCompareBar" height="400rpx" />
    </template>
  </AnalysisDashboard>
</template>

<script setup>
import { useShare } from '../../../composables/useShare.js'
import AnalysisDashboard from '../components/AnalysisDashboard.vue'

useShare()
</script>

<style scoped>
.sales-analysis-host {
  min-height: 100vh;
}
</style>
