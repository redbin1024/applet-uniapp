<template>
  <view class="main">
    <NurseDetailCard
      :rows="rows"
      :data="detail"
      :field-list="fieldList"
      :notes-index="18"
      :photos-index="19"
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
  { label: '母婴同房送去时间', key: 'motherBabySendTime', fieldIndex: 2 },
  { label: '母婴同房接回时间', key: 'motherBabyReceiveTime', fieldIndex: 3 },
  { label: '宝宝体温(°C)', key: 'temperature', fieldIndex: 4 },
  { label: '宝宝身高(cm)', key: 'height', fieldIndex: 5 },
  { label: '宝宝体重(kg)', key: 'weight', fieldIndex: 6 },
  { label: '宝宝头围(cm)', key: 'headCircumference', fieldIndex: 7 },
  { label: '宝宝胸围(cm)', key: 'chestCircumference', fieldIndex: 8 },
  { label: '宝宝黄疸(mg/dl)', key: 'jaundiceValue', fieldIndex: 9 },
  { label: '宝宝心跳(次/分)', key: 'heartRate', fieldIndex: 10 },
  { label: '呼吸频率(次/分)', key: 'respiratoryRate', fieldIndex: 11 },
  { label: '宝宝声音', key: 'sound', fieldIndex: 12 },
  { label: '宝宝肤色', key: 'skinColor', fieldIndex: 13 },
  { label: '过敏史', key: 'allergyHistory', fieldIndex: 14 },
  { label: '睡眠时长(小时)', key: 'sleepDuration', fieldIndex: 15 },
  { label: '班次', key: 'shift', fieldIndex: 16 },
  { label: '异常情况', key: 'abnormalCondition', fieldIndex: 17 },
]

/**
 * 加载宝宝日常记录详情与字段启用配置。
 *
 * @param {string} id 记录 ID
 * @returns {Promise<void>}
 */
async function loadDetail(id) {
  try {
    const [resData, fields] = await Promise.all([
      id ? getByEndpoint('babyRoutineDetail', { id: keepRawId(id) }) : Promise.resolve({}),
      fetchFieldConfig('biz_baby_routine'),
    ])
    detail.value = resData || {}
    fieldList.value = Array.isArray(fields) ? fields : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取宝宝记录详情失败', icon: 'none' })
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
