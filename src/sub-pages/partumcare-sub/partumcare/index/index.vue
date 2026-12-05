<template>
  <view class="main">
    <view class="tabs-container">
      <view class="tabs">
        <view
          v-for="(item, index) in tabList"
          :key="item.name"
          :class="currentIndex === index ? 'selectTab' : 'tab'"
          @tap="handleTabClick(index)"
        >
          <view>{{ item.name }}</view>
          <view v-if="currentIndex === index" class="line-style"></view>
        </view>
      </view>
    </view>

    <view class="black1"></view>

    <view v-if="currentIndex === 0" class="project-list">
      <view v-for="item in projects" :key="item.projectId" class="project-item">
        <view v-if="item.name" class="project-name">{{ item.name }}</view>
        <view class="project-details">
          <view class="project-details1">
            <view class="project-details3">项目名称</view>
            <view class="project-details3">{{ item.projectName }}</view>
          </view>
          <view class="project-details1">
            <view class="project-details3">创建时间</view>
            <view class="project-details3">{{ item.createTime }}</view>
          </view>
          <view class="project-details1">
            <view class="project-details3">手工费</view>
            <view class="project-details3">￥{{ item.laborCost || 0 }}</view>
          </view>
          <view class="project-details1">
            <view class="project-details3">单次价格</view>
            <view class="project-details2">￥{{ item.unitPrice || 0 }}</view>
          </view>
        </view>
        <view class="fgx"></view>
        <view class="action-buttons">
          <view class="delete-btn" @tap="handleDelete(item.projectId)">删除</view>
          <view class="edit-btn" @tap="handleEdit(item.projectId)">编辑</view>
        </view>
      </view>
    </view>

    <view v-if="currentIndex === 1" class="project-list">
      <view v-for="item in projects" :key="item.packageId" class="project-item">
        <view v-if="item.name" class="project-name">{{ item.name }}</view>
        <view class="project-details">
          <view class="project-details1">
            <view class="project-details3">卡类编号</view>
            <view class="project-details3">{{ item.packageId }}</view>
          </view>
          <view class="project-details1">
            <view class="project-details3">创建时间</view>
            <view class="project-details3">{{ item.createTime }}</view>
          </view>
          <view class="project-details1">
            <view class="project-details3">卡类名称</view>
            <view class="project-details3">{{ item.packageName }}</view>
          </view>
          <view class="project-details1">
            <view class="project-details3">套餐金额</view>
            <view class="project-details2">￥{{ item.packageAmount }}</view>
          </view>
        </view>
        <view class="fgx"></view>
        <view class="action-buttons">
          <view class="delete-btn" @tap="handleDelete(item.packageId)">删除</view>
          <view class="edit-btn" @tap="handleEdit(item.packageId)">编辑</view>
        </view>
      </view>
    </view>

    <view class="black"></view>
    <view class="addbtn">
      <view class="add-btn" @tap="handleAdd">新增</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import {
  fetchCardPage,
  fetchNursingPage,
  removeCardCombo,
  removeNursingProject,
} from '../../api.js'

const tabList = [
  { name: '项目名称', type: 'ADMIN' },
  { name: '卡类套餐', type: 'SALES' },
]

const projects = ref([])
const currentIndex = ref(0)
const pageSize = 10
const pageNum = ref(1)
const types = ref(0)
const toLoad = ref(false)

/**
 * 加载当前标签对应的产康项目或卡类套餐分页列表。
 */
async function loadList() {
  if (toLoad.value) return
  toLoad.value = true
  try {
    const params = { pageSize, pageNum: pageNum.value }
    const res =
      currentIndex.value === 0 ? await fetchNursingPage(params) : await fetchCardPage(params)
    const rows = res.rows || []
    types.value = rows.length === pageSize ? 1 : 2
    projects.value = pageNum.value === 1 ? rows : projects.value.concat(rows)
  } catch (err) {
    uni.showToast({ title: err.message || '请求失败', icon: 'none', duration: 2000 })
  } finally {
    toLoad.value = false
  }
}

/**
 * 切换项目名称与卡类套餐标签页并重置分页。
 *
 * @param {number} index 目标标签下标
 */
function handleTabClick(index) {
  currentIndex.value = index
  pageNum.value = 1
  types.value = 0
  projects.value = []
  loadList()
}

/**
 * 删除指定产康项目或卡类套餐。
 *
 * @param {string | number} id 项目或套餐 ID
 */
function handleDelete(id) {
  const isProject = currentIndex.value === 0
  uni.showModal({
    title: '提示',
    content: isProject ? '确定删除该项目吗？' : '确定删除该卡类套餐吗？',
    success: async (res) => {
      if (!res.confirm) return
      try {
        if (isProject) {
          await removeNursingProject(id)
        } else {
          await removeCardCombo(id)
        }
        uni.showToast({ title: '删除成功', icon: 'none' })
        pageNum.value = 1
        projects.value = []
        toLoad.value = false
        loadList()
      } catch (err) {
        uni.showToast({ title: err.message || '删除失败', icon: 'none' })
      }
    },
  })
}

/**
 * 跳转至项目或卡类套餐编辑页。
 *
 * @param {string | number} id 项目或套餐 ID
 */
function handleEdit(id) {
  const url =
    currentIndex.value === 0
      ? `/sub-pages/partumcare-sub/partumcare/projectAdd/index?id=${id}`
      : `/sub-pages/partumcare-sub/partumcare/comboAdd/index?id=${id}`
  uni.navigateTo({ url })
}

/**
 * 跳转至新增项目或卡类套餐页面。
 */
function handleAdd() {
  const url =
    currentIndex.value === 0
      ? '/sub-pages/partumcare-sub/partumcare/projectAdd/index'
      : '/sub-pages/partumcare-sub/partumcare/comboAdd/index'
  uni.navigateTo({ url })
}

onShow(() => {
  pageNum.value = 1
  loadList()
})

onReachBottom(() => {
  if (types.value === 1 && !toLoad.value) {
    pageNum.value += 1
    loadList()
  }
})
</script>

<style scoped lang="scss">
.main {
  background: #f2f3f6;
  min-height: 100vh;
}
.tabs-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 10;
}
.tabs {
  display: flex;
  justify-content: space-around;
  white-space: nowrap;
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  padding: 4rpx 0;
}
.tab {
  display: inline-block;
  padding: 10rpx 20rpx;
  color: #333333;
  font-size: 32rpx;
}
.selectTab {
  display: inline-block;
  padding: 10rpx 20rpx;
  color: #3f6fff;
  font-size: 32rpx;
}
.line-style {
  background: #3f6fff;
  height: 6rpx;
  width: 60rpx;
  margin: 10rpx auto 0;
  border-radius: 20rpx;
}
.project-list {
  margin: 0 24rpx;
}
.project-item {
  padding: 24rpx;
  margin-bottom: 20rpx;
  background: #fff;
  border-radius: 20rpx;
}
.project-name {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  color: #333333;
}
.project-details {
  margin-bottom: 20rpx;
}
.project-details1 {
  display: flex;
  justify-content: space-between;
  font-size: 28rpx;
  margin-bottom: 24rpx;
}
.project-details3 {
  color: #646a73;
}
.project-details2 {
  color: #ff0000;
}
.action-buttons {
  display: flex;
  justify-content: flex-end;
  margin-top: 24rpx;
}
.delete-btn,
.edit-btn {
  margin-left: 20rpx;
  border-radius: 10rpx;
  width: 136rpx;
  height: 59rpx;
  line-height: 59rpx;
  text-align: center;
  font-size: 26rpx;
}
.delete-btn {
  background-color: #e8eeff;
  color: #3f6fff;
}
.edit-btn {
  background-color: #3f6fff;
  color: white;
}
.fgx {
  width: 100%;
  height: 1rpx;
  background: #f2f3f6;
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
.black1 {
  height: 110rpx;
}
.black {
  height: 180rpx;
}
</style>
