<template>
  <view class="main">
    <NurseDetailCard
      :rows="rows"
      :data="detail"
      :field-list="fieldList"
      :photos-index="14"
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
  { label: '宝妈姓名', key: 'momName', fieldIndex: 0 },
  { label: '记录时间', key: 'recordTime', fieldIndex: 1 },
  { label: '入住房号', key: 'roomNumber', fieldIndex: 2 },
  { label: '分娩天数(天)', key: 'deliveryDays', fieldIndex: 3 },
  { label: '生产方式', key: 'deliveryMethod', fieldIndex: 4 },
  { label: '乳房状况', key: 'breastCondition', fieldIndex: 5 },
  { label: '入住体重', key: 'checkinWeight', fieldIndex: 6 },
  { label: '宫体', key: 'dietCondition', fieldIndex: 7 },
  { label: '恶露', key: 'lochiaCondition', fieldIndex: 8 },
  { label: '颜色', key: 'lochiaColor', fieldIndex: 9 },
  { label: '消化系统(排便)', key: 'digestiveSystem', fieldIndex: 10 },
  { label: '体感状况(冷热)', key: 'bodyFeeling', fieldIndex: 11 },
  { label: '腰骶情况(痛症)', key: 'lumbarSacralCondition', fieldIndex: 12 },
  { label: '备注信息', key: 'notes', fieldIndex: 13 },
]

/**
 * 加载宝妈查房记录详情与字段配置。
 *
 * @param {string} id 查房记录 ID
 * @returns {Promise<void>}
 */
async function loadDetail(id) {
  try {
    const [resData, fields] = await Promise.all([
      id ? getByEndpoint('bamaRoundsDetail', { id: keepRawId(id) }) : Promise.resolve({}),
      fetchFieldConfig('biz_mother_rounds'),
    ])
    detail.value = resData || {}
    fieldList.value = Array.isArray(fields) ? fields : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取查房详情失败', icon: 'none' })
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
