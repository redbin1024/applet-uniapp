<template>
  <view class="main">
    <view class="coment">
      <view class="coment1">
        <view class="tilte"><text class="req">*</text>卡类名称</view>
        <input v-model="packageName" type="text" placeholder="请输入" class="inp" />
      </view>
      <view class="coment1 row-top">
        <view class="tilte">套餐金额</view>
        <input v-model="packageAmount" type="digit" placeholder="请输入" class="inp" />
      </view>
    </view>

    <view class="headline">服务项目</view>

    <checkbox-group @change="handleProjectsChange">
      <view v-for="item in nursingList" :key="item.projectId" class="combo">
        <view class="combo3">
          <checkbox
            :value="String(item.projectId)"
            :checked="!!selectedMap[String(item.projectId)]"
          />
        </view>
        <view class="combo1">
          <view class="combo1_1">{{ item.projectName }}</view>
          <view class="combo2">
            <view class="combo2_1">套餐金额</view>
            <view class="combo2_2">￥{{ item.unitPrice || 0 }}</view>
          </view>
        </view>
        <view class="comboNum">
          <view class="comboNumMinus" @tap="decreaseQty(item.projectId)">-</view>
          <input
            type="number"
            :value="quantityMap[String(item.projectId)] || 1"
            class="comboNumInp"
            @input="(e) => handleQtyInput(item.projectId, e)"
          />
          <view class="comboNumPlus" @tap="increaseQty(item.projectId)">+</view>
        </view>
      </view>
    </checkbox-group>

    <view class="bottom-spacer"></view>

    <view class="addbtn">
      <view class="add-btn" @tap="handleSubmit">提交</view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchCardInfo, fetchNursingList, saveCardCombo } from '../../api.js'

const packageId = ref('')
const packageName = ref('')
const packageAmount = ref('')
const nursingList = ref([])
const selectedProjectIds = ref([])
const selectedMap = reactive({})
const quantityMap = reactive({})

/**
 * 构建当前勾选的产康项目及次数提交数组。
 *
 * @returns {Array<{ projectId: string, projectCount: number }>} 已选项目数组
 */
function buildSelectedProjects() {
  return selectedProjectIds.value.map((pid) => ({
    projectId: pid,
    projectCount: quantityMap[pid] || 1,
  }))
}

/**
 * 加载已有卡类套餐详情并回显已选项目与次数。
 *
 * @param {string} id 套餐 ID
 */
async function loadDetail(id) {
  try {
    const detail = await fetchCardInfo(id)
    const projectList = detail.projects || []
    packageName.value = detail.packageName || detail.name || ''
    packageAmount.value = detail.packageAmount ?? detail.amount ?? ''
    selectedProjectIds.value = projectList.map((item) => String(item.projectId))
    projectList.forEach((item) => {
      const pid = String(item.projectId)
      selectedMap[pid] = true
      quantityMap[pid] = item.projectCount ? Number(item.projectCount) : 1
    })
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  }
}

/**
 * 加载所有可选产康服务项目列表。
 */
async function loadNursingList() {
  try {
    nursingList.value = await fetchNursingList({})
  } catch (err) {
    uni.showToast({ title: err.message || '获取项目失败', icon: 'none' })
  }
}

/**
 * 响应服务项目多选框变化。
 *
 * @param {any} e checkbox-group change 事件
 */
function handleProjectsChange(e) {
  const ids = (e.detail.value || []).map(String)
  selectedProjectIds.value = ids
  Object.keys(selectedMap).forEach((k) => {
    delete selectedMap[k]
  })
  ids.forEach((id) => {
    selectedMap[id] = true
  })
}

/**
 * 手动输入项目次数时进行正整数校正。
 *
 * @param {string | number} pid 项目 ID
 * @param {any} e input 事件
 */
function handleQtyInput(pid, e) {
  const key = String(pid)
  let val = parseInt(e.detail.value, 10)
  if (Number.isNaN(val) || val < 1) val = 1
  quantityMap[key] = val
}

/**
 * 增加指定项目的次数。
 *
 * @param {string | number} pid 项目 ID
 */
function increaseQty(pid) {
  const key = String(pid)
  quantityMap[key] = (quantityMap[key] || 1) + 1
}

/**
 * 减少指定项目的次数（最小为 1）。
 *
 * @param {string | number} pid 项目 ID
 */
function decreaseQty(pid) {
  const key = String(pid)
  const current = quantityMap[key] || 1
  quantityMap[key] = current > 1 ? current - 1 : 1
}

/**
 * 校验并保存卡类套餐配置。
 */
async function handleSubmit() {
  if (!packageName.value) {
    uni.showToast({ title: '请输入卡类名称', icon: 'none' })
    return
  }
  const payload = {
    packageName: packageName.value,
    packageAmount: packageAmount.value,
  }
  if (packageId.value) {
    payload.packageId = packageId.value
  }
  const projects = buildSelectedProjects()
  if (projects.length > 0) {
    payload.projects = projects
  }
  try {
    await saveCardCombo(payload)
    uni.showToast({ title: '提交成功', icon: 'none' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    uni.showToast({ title: err.message || '提交失败', icon: 'none' })
  }
}

onLoad((options) => {
  if (options?.id) {
    packageId.value = String(options.id)
    loadDetail(packageId.value)
  }
  loadNursingList()
})
</script>

<style scoped lang="scss">
.main {
  background: #f1f3f5;
  min-height: 100vh;
  padding: 24rpx;
  box-sizing: border-box;
}
.coment {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx 24rpx;
}
.coment1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.row-top {
  margin-top: 24rpx;
}
.tilte {
  font-size: 28rpx;
  color: #333333;
  flex-shrink: 0;
}
.req {
  color: #ff0000;
}
.inp {
  flex: 1;
  height: 48rpx;
  line-height: 48rpx;
  font-size: 28rpx;
  text-align: right;
  margin-left: 20rpx;
}
.headline {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
  margin: 40rpx 0 20rpx 0;
}
.combo {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}
.combo3 {
  width: 12%;
}
.combo1 {
  flex: 1;
}
.combo1_1 {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}
.combo2 {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  margin-top: 16rpx;
}
.combo2_1 {
  color: #646a73;
}
.combo2_2 {
  color: #ff0000;
  font-weight: bold;
  margin-left: 16rpx;
}
.comboNum {
  display: flex;
  align-items: center;
}
.comboNumMinus {
  border: 1rpx solid #eaeaea;
  border-top-left-radius: 100rpx;
  border-bottom-left-radius: 100rpx;
  width: 50rpx;
  height: 44rpx;
  text-align: center;
  line-height: 44rpx;
}
.comboNumInp {
  width: 70rpx;
  height: 44rpx;
  border-top: 1rpx solid #eaeaea;
  border-bottom: 1rpx solid #eaeaea;
  text-align: center;
  line-height: 44rpx;
  color: #999999;
  font-size: 22rpx;
}
.comboNumPlus {
  border: 1rpx solid #eaeaea;
  border-top-right-radius: 100rpx;
  border-bottom-right-radius: 100rpx;
  width: 50rpx;
  height: 44rpx;
  text-align: center;
  line-height: 44rpx;
}
.bottom-spacer {
  height: 150rpx;
}
.addbtn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 22rpx 24rpx 44rpx 24rpx;
  box-sizing: border-box;
}
.add-btn {
  width: 100%;
  height: 80rpx;
  background-color: #3f6fff;
  line-height: 80rpx;
  color: white;
  border-radius: 100rpx;
  text-align: center;
  font-size: 30rpx;
}
</style>
