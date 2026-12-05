<script setup>
import { createExcellentMom } from '../../../api/excellentMom.js'
import { useShare } from '../../../composables/useShare.js'
import { useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import MomForm from '../components/MomForm.vue'

useShare(useSessionStore())

/** 提交新增优质宝妈表单并返回上一页 */
const { pending: saving, run: onSubmit } = useTask(async (payload) => {
  await createExcellentMom(payload)
  uni.showToast({ title: '保存成功', icon: 'none', duration: 1500 })
  setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
})
</script>

<template>
  <MomForm :saving="saving" show-create-staff @submit="onSubmit" />
</template>

<style lang="scss">
page {
  background: #f0f0f0;
}
</style>
