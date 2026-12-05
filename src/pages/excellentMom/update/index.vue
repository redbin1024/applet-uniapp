<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getExcellentMomDetail, updateExcellentMom } from '../../../api/excellentMom.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import MomForm from '../components/MomForm.vue'

useShare(useSessionStore())

const momDetail = ref(null)

/** 根据路由参数加载待编辑的优质宝妈详情 */
async function loadMomDetail(id) {
  try {
    momDetail.value = await getExcellentMomDetail(id)
  } catch (err) {
    showFeedback(err)
  }
}

onLoad((options = {}) => {
  if (options.id) loadMomDetail(options.id)
})

/** 提交修改后的优质宝妈档案并返回上一页 */
const { pending: saving, run: onSubmit } = useTask(async (payload) => {
  await updateExcellentMom(payload)
  uni.showToast({ title: '保存成功', icon: 'none', duration: 1500 })
  setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
})
</script>

<template>
  <MomForm :initial-data="momDetail" :saving="saving" @submit="onSubmit" />
</template>

<style lang="scss">
page {
  background: #f0f0f0;
}
</style>
