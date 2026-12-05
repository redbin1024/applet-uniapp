<script setup>
import { shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getCurrentMerchantDetail, getEmployeeDetail } from '../../../api/employee.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const employeeDetail = shallowRef({})
const currentDetail = shallowRef({})

/** 并行加载员工档案详情与当前企业信息 */
async function loadPageData(employeeId) {
  try {
    const [emp, merchant] = await Promise.all([
      employeeId ? getEmployeeDetail(employeeId) : Promise.resolve({}),
      getCurrentMerchantDetail(),
    ])
    employeeDetail.value = emp || {}
    currentDetail.value = merchant || {}
  } catch (err) {
    showFeedback(err?.message || '获取员工详情失败')
  }
}

onLoad((options = {}) => {
  loadPageData(options.employeeId)
})
</script>

<template>
  <view class="page-wrap">
    <PageNavigation title="员工详情" back />
    <view class="main">
      <view class="mains">
        <image v-if="employeeDetail.photos" :src="employeeDetail.photos" mode="aspectFill" class="avatar" />
        <view class="content" :class="{ 'no-avatar': !employeeDetail.photos }">
          <view class="content1">
            <view class="content1_1">企业编号</view>
            <view class="content1_2">{{ currentDetail.tenantId || '--' }}</view>
          </view>
          <view class="fgx" />

          <view class="content1">
            <view class="content1_1">企业名称</view>
            <view class="content1_2">{{ currentDetail.companyName || '--' }}</view>
          </view>
          <view class="fgx" />

          <view class="content1">
            <view class="content1_1">姓名</view>
            <view class="content1_2">{{ employeeDetail.name || '--' }}</view>
          </view>
          <view class="fgx" />

          <view class="content1">
            <view class="content1_1">联系方式</view>
            <view class="content1_2">{{ employeeDetail.phone || '--' }}</view>
          </view>
          <view class="fgx" />

          <view class="content1">
            <view class="content1_1">职业</view>
            <view class="content1_2">{{ employeeDetail.postDescription || '--' }}</view>
          </view>
          <view class="fgx" />

          <view class="content1">
            <view class="content1_1">角色</view>
            <view class="content1_2">{{ employeeDetail.roleName || '--' }}</view>
          </view>
          <view class="fgx" />
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.page-wrap {
  min-height: 100vh;
  background: #ffffff;
}

.main {
  background: url(http://cdn.xiaodingdang1.com/2024/10/11/5f648e162ac34a3b95b0d76e0d747982.png) no-repeat;
  background-size: 100% auto;
  padding-top: 220rpx;
}

.mains {
  width: 100%;
  min-height: calc(100vh - 220rpx);
  background: #ffffff;
  position: relative;
  border-radius: 32rpx 32rpx 0 0;
}

.avatar {
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  position: absolute;
  top: -90rpx;
  left: 50%;
  transform: translateX(-50%);
  border: 6rpx solid #ffffff;
  background: #f1f5f9;
}

.content {
  padding-top: 112rpx;
}

.content.no-avatar {
  padding-top: 32rpx;
}

.content1 {
  padding: 28rpx 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content1_1 {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.content1_2 {
  color: #333333;
  font-size: 30rpx;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
}
</style>
