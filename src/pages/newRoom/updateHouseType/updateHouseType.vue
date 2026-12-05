<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import HouseTypeForm from '../components/HouseTypeForm.vue'

useShare(useSessionStore())

const suiteId = ref('')

onLoad((options = {}) => {
  suiteId.value = options.suiteId || ''
})
</script>

<template>
  <HouseTypeForm mode="edit" :suite-id="suiteId" />
</template>

<style lang="scss">
page {
  background: #ffffff;
}
</style>
