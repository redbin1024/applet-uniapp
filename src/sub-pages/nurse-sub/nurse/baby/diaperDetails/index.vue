<template>
  <view class="main">
    <NurseDetailCard
      :rows="rows"
      :data="detail"
      :field-list="fieldList"
      :notes-index="10"
      :photos-index="11"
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
  { label: '大便颜色', key: 'stoolColor', fieldIndex: 2 },
  { label: '大便性状', key: 'stoolConsistency', fieldIndex: 3 },
  { label: '大便量', key: 'stoolAmount', fieldIndex: 4 },
  { label: '换尿不湿(次)', key: 'diaperChangeCount', fieldIndex: 5 },
  { label: '小便', key: 'urine', fieldIndex: 6 },
  { label: '小便次数(次)', key: 'urineCount', fieldIndex: 7 },
  { label: '异常情况', key: 'abnormalCondition', fieldIndex: 8 },
]

/**
 * 加载宝宝尿布记录详情与字段启用配置。
 *
 * @param {string} id 记录 ID
 * @returns {Promise<void>}
 */
async function loadDetail(id) {
  try {
    const [resData, fields] = await Promise.all([
      id ? getByEndpoint('babyDiaperDetail', { id: keepRawId(id) }) : Promise.resolve({}),
      fetchFieldConfig('biz_baby_diaper'),
    ])
    detail.value = resData || {}
    fieldList.value = Array.isArray(fields) ? fields : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取尿布详情失败', icon: 'none' })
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
