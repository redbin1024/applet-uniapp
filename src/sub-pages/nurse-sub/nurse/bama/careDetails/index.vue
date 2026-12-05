<template>
  <view class="main">
    <NurseDetailCard title="基础信息" :rows="baseRows" :data="detail" />
    <NurseDetailCard
      title="评估表"
      :rows="assessRows"
      :data="detail"
      :field-list="fieldList"
      :photos-index="24"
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

const baseRows = [
  { label: '宝妈姓名', key: 'momName' },
  { label: '宝妈年龄', key: 'age' },
  { label: '记录时间', key: 'recordTime' },
  { label: '入住房号', key: 'roomNumber' },
  { label: '入住日期', key: 'deliveryDays' },
]

const assessRows = [
  { label: '入住体温', key: 'checkinTemperature', fieldIndex: 2 },
  { label: '入住体重', key: 'checkinWeight', fieldIndex: 3 },
  { label: '收缩压', key: 'systolicPressure', fieldIndex: 4 },
  { label: '舒张压', key: 'diastolicPressure', fieldIndex: 5 },
  { label: '血糖', key: 'bloodSugar', fieldIndex: 6 },
  { label: '血压', key: 'bloodPressure', fieldIndex: 7 },
  { label: '睡眠情况', key: 'sleepCondition', fieldIndex: 8 },
  { label: '饮食情况', key: 'dietCondition', fieldIndex: 9 },
  { label: '食欲', key: 'appetite', fieldIndex: 10 },
  { label: '乳房', key: 'breastCondition', fieldIndex: 11 },
  { label: '乳汁', key: 'milkCondition', fieldIndex: 12 },
  { label: '乳头', key: 'nippleCondition', fieldIndex: 13 },
  { label: '情绪情况', key: 'moodCondition', fieldIndex: 14 },
  { label: '宫体', key: 'uterineCondition', fieldIndex: 15 },
  { label: '恶露', key: 'lochiaCondition', fieldIndex: 16 },
  { label: '颜色', key: 'lochiaColor', fieldIndex: 17 },
  { label: '腹直肌分离', key: 'diastasisRecti', fieldIndex: 18 },
  { label: '伤口(顺/剖)', key: 'woundCondition', fieldIndex: 19 },
  { label: '痔疮', key: 'hemorrhoids', fieldIndex: 20 },
  { label: '下肢水肿', key: 'lowerLimbEdema', fieldIndex: 21 },
  { label: '用药', key: 'medication', fieldIndex: 22 },
  { label: '备注信息', key: 'notes', fieldIndex: 23 },
]

/**
 * 加载宝妈护理评估详情与字段配置。
 *
 * @param {string} id 护理记录 ID
 * @returns {Promise<void>}
 */
async function loadDetail(id) {
  try {
    const [resData, fields] = await Promise.all([
      id ? getByEndpoint('bamaCareDetail', { id: keepRawId(id) }) : Promise.resolve({}),
      fetchFieldConfig('biz_mother_care'),
    ])
    detail.value = resData || {}
    fieldList.value = Array.isArray(fields) ? fields : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取护理详情失败', icon: 'none' })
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
