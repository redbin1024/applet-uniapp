<script setup>
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { getEmployeePage, toggleEmployeeDisable } from '../../../api/employee.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'
import { formatRoleCode } from '../../../utils/formatters.js'

useShare(useSessionStore())

const { items: staffList, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => getEmployeePage({ pageNum, pageSize }),
  { pageSize: 10, key: 'employeeId' },
)

onShow(refresh)
onReachBottom(loadMore)

/** 弹窗确认后切换服务人员的启用/禁用状态 */
function onToggleDisable(staff) {
  uni.showModal({
    title: '提示',
    content: staff.disable ? '确定禁用该服务人员吗?' : '确定启用该服务人员吗?',
    async success({ confirm }) {
      if (!confirm) return
      try {
        await toggleEmployeeDisable({ employeeId: staff.employeeId, disable: !staff.disable })
        uni.showToast({ title: '操作成功', icon: 'none', duration: 2000 })
        refresh()
      } catch (err) {
        showFeedback(err)
      }
    },
  })
}

/** 跳转到新增服务人员页面 */
function goAddStaff() {
  uni.navigateTo({ url: '/pages/serviceStaff/serviceAdd/index' })
}

/** 跳转到编辑服务人员页面 */
function goEditStaff(employeeId) {
  uni.navigateTo({ url: '/pages/serviceStaff/serviceAdd/index?id=' + employeeId })
}
</script>

<template>
  <view class="main">
    <view class="content-list">
      <view v-for="item in staffList" :key="item.employeeId" class="list">
        <view class="list1">
          <view class="list3">
            <view>
              <text class="list1-name">{{ item.name }}</text>
              <text class="list1-phone">{{ item.phone }}</text>
            </view>
            <view class="list2">
              <text class="list1-label">角色:</text>
              <text class="list1-val"> {{ formatRoleCode(item.roleCode) }}</text>
            </view>
            <view>
              <text class="list1-label">联系方式:</text>
              <text class="list1-val">{{ item.phone }}</text>
            </view>
          </view>
          <view class="yg-btn">
            <view class="list-btn" @tap="goEditStaff(item.employeeId)">修改</view>
            <view class="log-btn" @tap="onToggleDisable(item)">
              {{ item.disable ? '禁用' : '启用' }}
            </view>
          </view>
        </view>
      </view>

      <view v-if="loading" class="jm-empty">加载中...</view>
      <view v-else-if="error" class="jm-empty" @tap="loadMore">{{ error.message }}，点击重试</view>
      <view v-else-if="!staffList.length" class="jm-empty">暂无服务人员</view>
      <view v-else-if="!hasMore" class="jm-empty">已显示全部服务人员</view>
    </view>

    <view class="black" />
    <view class="boot-btn">
      <view class="boot-btn-inner" @tap="goAddStaff">新增</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  background: #f8f9f9;
  min-height: 100vh;
}

.content-list {
  padding: 20rpx 32rpx;
}

.list {
  padding: 24rpx 30rpx;
  border-radius: 20rpx;
  background: #ffffff;
  margin-top: 24rpx;
}

.list1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.list3 {
  width: 55%;
}

.list1-name {
  color: #000000;
  font-size: 32rpx;
  font-weight: bold;
}

.list1-phone {
  color: #000000;
  font-size: 28rpx;
  margin-left: 20rpx;
}

.list1-label {
  color: #aaaaaa;
  font-size: 28rpx;
}

.list1-val {
  color: #000000;
  font-size: 28rpx;
}

.list2 {
  margin: 20rpx 0;
}

.yg-btn {
  display: flex;
}

.list-btn {
  padding: 10rpx 26rpx;
  border-radius: 6rpx;
  font-size: 28rpx;
  color: #ffffff;
  background: #3f6fff;
}

.log-btn {
  padding: 10rpx 26rpx;
  border-radius: 6rpx;
  font-size: 28rpx;
  color: #f84343;
  border: 1rpx solid #f84343;
  margin-left: 20rpx;
}

.black {
  height: 200rpx;
}

.boot-btn {
  width: 100%;
  padding: 20rpx 0 calc(24rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  position: fixed;
  bottom: 0;
  left: 0;
}

.boot-btn-inner {
  width: 90%;
  height: 90rpx;
  background: #3f6fff;
  border-radius: 108rpx;
  color: #ffffff;
  font-size: 30rpx;
  text-align: center;
  line-height: 90rpx;
  margin: 0 auto;
}
</style>
