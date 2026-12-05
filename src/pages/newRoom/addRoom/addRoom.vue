<script setup>
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import RoomForm from '../components/RoomForm.vue'

useShare(useSessionStore())
</script>

<template>
  <RoomForm mode="add" />
</template>

<style lang="scss">
page {
  background: #ffffff;
}
</style>
