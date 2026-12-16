<script setup>
import { ref, shallowRef } from 'vue'
import { getMerchantDetailByTenant } from '../../../api/employee.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const tenantId = ref('')
const merchantDetail = shallowRef(null)
let lookupVersion = 0

/** 根据输入的企业编号异步查询对应企业名称 */
async function onTenantInput(event) {
  const value = (event.detail.value || '').trim()
  tenantId.value = value
  merchantDetail.value = null
  if (!value) return
  const currentVersion = ++lookupVersion
  try {
    const data = await getMerchantDetailByTenant(value)
    if (currentVersion === lookupVersion) {
      merchantDetail.value = data
    }
  } catch (err) {
    if (currentVersion === lookupVersion) {
      merchantDetail.value = null
    }
  }
}

/** 校验企业信息后跳转到员工注册第二步 */
function handleNext() {
  if (merchantDetail.value?.companyName && tenantId.value) {
    uni.navigateTo({
      url: `/pages/newLogin/employeeRegisters/employeeRegisters?tenantId=${tenantId.value}&businessType=${merchantDetail.value.businessType || ''}`,
    })
    return
  }
  showFeedback('请输入企业编号查出对应的企业名称')
}

/** 取消注册并返回上一页 */
function handleCancel() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="main">
    <PageNavigation title="注册" back />
    <view class="mainss">
      <view class="title">员工注册</view>
      <view class="inputContent1">
        <view class="inputContent">
          <view class="titleName">*企业编号</view>
          <view class="inputContent2">
            <input
              type="text"
              :value="tenantId"
              placeholder="输入编号"
              class="inputContent2_1"
              placeholder-class="b-palceholder"
              @input="onTenantInput"
            />
          </view>
        </view>
        <view class="inputContent">
          <view class="titleName">*企业名称</view>
          <view class="inputContent2">
            <input
              type="text"
              placeholder="企业名称"
              class="inputContent2_1"
              :value="merchantDetail?.companyName || ''"
              disabled
              placeholder-class="b-palceholder"
            />
          </view>
        </view>
      </view>
      <view class="logBtn" @tap="handleNext">下一步</view>
      <view class="cancel" @tap="handleCancel">取消</view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  background: url(http://cdn.xiaodingdang1.com/2024/09/19/0cca984030ab4859acf3f11cdd8f1330.png) no-repeat;
  background-size: 100% 100%;
  min-height: 100vh;
}

.mainss {
  padding: 120rpx 80rpx 60rpx;
}

.title {
  font-size: 64rpx;
  color: #ffffff;
  font-weight: bold;
  margin-top: 24rpx;
}

.inputContent1 {
  margin-top: 64rpx;
}

.inputContent {
  margin-top: 32rpx;
}

.titleName {
  color: #ffffff;
  font-size: 28rpx;
}

.inputContent2 {
  padding: 20rpx;
  background: #f8f8f8;
  border-radius: 12rpx;
  margin-top: 20rpx;
}

.inputContent2_1 {
  width: 100%;
  color: #1e293b;
}

.b-palceholder {
  color: #aaaaaa;
}

.logBtn {
  width: 100%;
  height: 104rpx;
  background: #ffffff;
  color: #16a0f8;
  font-size: 32rpx;
  font-weight: 600;
  text-align: center;
  line-height: 104rpx;
  border-radius: 200rpx;
  margin-top: 56rpx;
}

.cancel {
  width: 100%;
  height: 104rpx;
  color: #ffffff;
  font-size: 32rpx;
  text-align: center;
  line-height: 104rpx;
  border-radius: 200rpx;
  border: 2rpx solid #ffffff;
  margin-top: 24rpx;
  box-sizing: border-box;
}
</style>
