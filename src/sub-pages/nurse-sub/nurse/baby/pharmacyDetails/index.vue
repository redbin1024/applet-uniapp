<template>
  <view class="main">
    <NurseDetailCard
      :rows="rows"
      :data="detail"
      :field-list="fieldList"
      :notes-index="7"
      :photos-index="8"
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
  { label: '药名', key: 'medicineName', fieldIndex: 2 },
  { label: '用量', key: 'dosage', fieldIndex: 3 },
  { label: '用水冲服(ml)', key: 'waterVolume', fieldIndex: 4 },
  { label: '用药方法', key: 'administrationMethod', fieldIndex: 5 },
  { label: '异常情况', key: 'abnormalCondition', fieldIndex: 6 },
]

/**
 * 加载宝宝用药记录详情与字段启用配置。
 *
 * @param {string} id 记录 ID
 * @returns {Promise<void>}
 */
async function loadDetail(id) {
  try {
    const [resData, fields] = await Promise.all([
      id ? getByEndpoint('babyMedicationGetDetail', { id: keepRawId(id) }) : Promise.resolve({}),
      fetchFieldConfig('biz_baby_medication'),
    ])
    detail.value = resData || {}
    fieldList.value = Array.isArray(fields) ? fields : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取用药详情失败', icon: 'none' })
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
