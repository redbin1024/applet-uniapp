<template>
  <view class="main">
    <NurseDetailCard
      :rows="rows"
      :data="detail"
      photos-key="photoPath"
      always-show-photos
    />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchBabyDetailByCustomerId, keepRawId } from '../../../api.js'
import NurseDetailCard from '../../../components/NurseDetailCard.vue'
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const momName = ref('')
const detail = ref({})

const rows = computed(() => [
  { label: '宝妈姓名', staticValue: momName.value },
  { label: '宝宝胞胎数', key: 'fetusNumber' },
  { label: '宝宝姓名', key: 'babyName' },
  { label: '宝宝性别', key: 'gender' },
  { label: '分娩医院', key: 'deliveryHospital' },
  { label: '出生日期', key: 'birthDate' },
  { label: '出生体重', key: 'birthWeight' },
  { label: '出生身高', key: 'birthHeight' },
  { label: '头围', key: 'headCircumference' },
  { label: '出生方式', key: 'deliveryMethod' },
  { label: '接种疫苗', key: 'vaccinationRecords' },
  { label: '备注信息', key: 'remarks' },
])

/**
 * 加载该客户名下第一位宝宝的建档详情。
 *
 * @param {string} customerId 客户 ID
 * @returns {Promise<void>}
 */
async function loadBabyDetail(customerId) {
  if (!customerId) return
  try {
    const list = await fetchBabyDetailByCustomerId(customerId)
    if (Array.isArray(list) && list.length > 0) {
      detail.value = list[0]
    }
  } catch (err) {
    uni.showToast({ title: err?.message || '获取宝宝详情失败', icon: 'none' })
  }
}

onLoad((options = {}) => {
  momName.value = options.name || ''
  loadBabyDetail(keepRawId(options.customerId))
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
