<template>
  <view class="main">
    <view class="coment">
      <view class="coment1">
        <view class="tilte"><text class="req">*</text>项目名称</view>
        <input v-model="projectName" type="text" placeholder="请输入" class="inp" />
      </view>
      <view class="coment1 row-gap">
        <view class="tilte"><text class="req">*</text> 定价</view>
        <input v-model="unitPrice" type="digit" placeholder="请输入" class="inp" />
      </view>
      <view class="coment1">
        <view class="tilte">手工费</view>
        <input v-model="laborCost" type="digit" placeholder="请输入" class="inp" />
      </view>
    </view>

    <view class="addbtn">
      <view class="add-btn" @tap="handleSubmit">提交</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchNursingInfo, saveNursingProject } from '../../api.js'

const projectId = ref('')
const projectName = ref('')
const unitPrice = ref('')
const laborCost = ref('')

/**
 * 加载已有产康项目详情用于回显编辑。
 *
 * @param {string} id 项目 ID
 */
async function loadDetail(id) {
  try {
    const data = await fetchNursingInfo(id)
    projectName.value = data.projectName || ''
    laborCost.value = data.laborCost ?? ''
    unitPrice.value = data.unitPrice ?? ''
    projectId.value = data.projectId || id
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  }
}

/**
 * 校验并提交产康项目新增或修改数据。
 */
async function handleSubmit() {
  if (!projectName.value) {
    uni.showToast({ title: '请输入项目名称', icon: 'none' })
    return
  }
  if (!unitPrice.value && unitPrice.value !== 0) {
    uni.showToast({ title: '请输入定价', icon: 'none' })
    return
  }
  const payload = {
    projectName: projectName.value,
    unitPrice: unitPrice.value,
    laborCost: laborCost.value,
  }
  if (projectId.value) {
    payload.projectId = projectId.value
  }
  try {
    await saveNursingProject(payload)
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
    projectId.value = String(options.id)
    loadDetail(projectId.value)
  }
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
.row-gap {
  margin: 24rpx 0;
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
