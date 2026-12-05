<script setup>
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import HouseTypeForm from '../components/HouseTypeForm.vue'

useShare(useSessionStore())
</script>

<template>
  <HouseTypeForm mode="add" />
</template>

<style lang="scss">
page {
  background: #ffffff;
}
</style>
