<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import RoomForm from '../components/RoomForm.vue'

useShare(useSessionStore())

const roomId = ref('')

onLoad((options = {}) => {
  roomId.value = options.roomId || ''
})
</script>

<template>
  <RoomForm mode="edit" :room-id="roomId" />
</template>

<style lang="scss">
page {
  background: #ffffff;
}
</style>
