<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import SeedingDetailView from '../seeding/SeedingDetailView.vue'
import { useShare } from '../../composables/useShare.js'

useShare('宝妈动态')

const postId = ref('')
const detailRef = ref(null)

/** 接收路由参数并传递给种草详情视图 */
onLoad((options = {}) => {
  postId.value = String(options.postId || '')
})

/** 触底时触发推荐种草列表翻页 */
onReachBottom(() => {
  detailRef.value?.loadMore()
})
</script>

<template>
  <view class="seeding-details-wrapper">
    <SeedingDetailView ref="detailRef" :post-id="postId" />
  </view>
</template>

<style scoped lang="scss">
.seeding-details-wrapper {
  min-height: 100vh;
}
</style>
