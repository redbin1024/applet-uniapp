<script setup>
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import MealPackageForm from '../components/MealPackageForm.vue'

useShare(useSessionStore())
</script>

<template>
  <MealPackageForm mode="add" />
</template>

<style lang="scss">
page {
  background: #ffffff;
}
</style>
