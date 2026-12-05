<template>
  <view class="main">
    <NurseDetailCard
      :rows="rows"
      :data="detail"
      :field-list="fieldList"
      :notes-index="6"
      :photos-index="7"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchFieldConfig, getByEndpoint, keepRawId } from '../../../api.js'
import NurseDetailCard from '../../../components/NurseDetailCard.vue'
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const detail = ref({})
const fieldList = ref([])

const rows = [
  { label: '宝宝姓名', key: 'babyName', fieldIndex: 0 },
  { label: '记录时间', key: 'recordTime', fieldIndex: 1 },
  { label: '进食方式', key: 'feedingMethod', fieldIndex: 2 },
  { label: '进食时长(分钟)', key: 'feedingDuration', fieldIndex: 3 },
  { label: '奶量(ml)', key: 'milkAmount', fieldIndex: 4 },
  { label: '喂水量(ml)', key: 'waterAmount', fieldIndex: 5 },
]

/**
 * 加载宝宝喂奶记录详情与字段启用配置。
 *
 * @param {string} id 记录 ID
 * @returns {Promise<void>}
 */
async function loadDetail(id) {
  try {
    const [resData, fields] = await Promise.all([
      id ? getByEndpoint('babyFeedingGetDetail', { id: keepRawId(id) }) : Promise.resolve({}),
      fetchFieldConfig('biz_baby_feeding'),
    ])
    detail.value = resData || {}
    fieldList.value = Array.isArray(fields) ? fields : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取喂奶详情失败', icon: 'none' })
  }
}

onLoad((options = {}) => {
  loadDetail(options.id)
})
</script>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #eff2f5;
  padding: 24rpx;
  box-sizing: border-box;
}
</style>
