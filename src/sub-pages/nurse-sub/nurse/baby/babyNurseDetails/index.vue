<template>
  <view class="main">
    <NurseDetailCard title="基础信息" :rows="baseRows" :data="babyInfo" />
    <NurseDetailCard
      title="评估表"
      :rows="assessRows"
      :data="detail"
      :field-list="fieldList"
      :notes-index="20"
      notes-key="notes"
      :photos-index="21"
      photos-key="imageInfo"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchBabyInfoDetail, fetchFieldConfig, getByEndpoint, keepRawId } from '../../../api.js'
import NurseDetailCard from '../../../components/NurseDetailCard.vue'
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const babyInfo = ref({})
const detail = ref({})
const fieldList = ref([])

const baseRows = [
  { label: '宝妈姓名', key: 'momName' },
  { label: '宝宝姓名', key: 'babyName' },
  { label: '宝宝性别', key: 'gender' },
  { label: '入住房间', key: 'roomNumber' },
  { label: '出生体重', key: 'birthWeight' },
  { label: '出生身高', key: 'birthHeight' },
  { label: '出生日期', key: 'birthDate' },
  { label: '入住日期', staticValue: '--' },
]

const assessRows = [
  { label: '入住体温', key: 'temperature', fieldIndex: 1 },
  { label: '入住体重', key: 'weight', fieldIndex: 2 },
  { label: '入住身高', key: 'height', fieldIndex: 3 },
  { label: '头部', key: 'head', fieldIndex: 4 },
  { label: '前囟门', key: 'fontanelle', fieldIndex: 5 },
  { label: '眼部', key: 'eyes', fieldIndex: 6 },
  { label: '鼻部', key: 'nose', fieldIndex: 7 },
  { label: '口腔', key: 'mouth', fieldIndex: 8 },
  { label: '面部', key: 'face', fieldIndex: 9 },
  { label: '颈部', key: 'neck', fieldIndex: 10 },
  { label: '腹部', key: 'abdomen', fieldIndex: 11 },
  { label: '脐部', key: 'umbilicus', fieldIndex: 12 },
  { label: '生殖器', key: 'genitals', fieldIndex: 13 },
  { label: '四肢', key: 'limbs', fieldIndex: 14 },
  { label: '肌张力', key: 'muscleTone', fieldIndex: 15 },
  { label: '黄疸值mg/dl', key: 'jaundiceValue', fieldIndex: 16 },
  { label: '红疹部位', key: 'rashLocation', fieldIndex: 17 },
  { label: '血管瘤部位', key: 'hemangiomaLocation', fieldIndex: 18 },
  { label: '蒙古斑部位', key: 'mongolianSpotLocation', fieldIndex: 19 },
]

/**
 * 并行拉取宝宝护理记录、宝宝基础信息与字段配置。
 *
 * @param {string} id 护理记录 ID
 * @param {string} babyId 宝宝 ID
 * @returns {Promise<void>}
 */
async function loadAll(id, babyId) {
  try {
    const [careData, infoData, fields] = await Promise.all([
      id ? getByEndpoint('babyCareDetail', { id: keepRawId(id) }) : Promise.resolve({}),
      babyId ? fetchBabyInfoDetail(babyId) : Promise.resolve({}),
      fetchFieldConfig('biz_baby_care'),
    ])
    detail.value = careData || {}
    babyInfo.value = infoData || {}
    fieldList.value = Array.isArray(fields) ? fields : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取护理详情失败', icon: 'none' })
  }
}

onLoad((options = {}) => {
  loadAll(options.id, options.babyId)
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
