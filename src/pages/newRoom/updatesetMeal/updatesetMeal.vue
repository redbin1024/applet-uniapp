<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import MealPackageForm from '../components/MealPackageForm.vue'

useShare(useSessionStore())

const packageId = ref('')

onLoad((options = {}) => {
  packageId.value = options.packageId || ''
})
</script>

<template>
  <MealPackageForm mode="edit" :package-id="packageId" />
</template>

<style lang="scss">
page {
  background: #ffffff;
}
</style>
