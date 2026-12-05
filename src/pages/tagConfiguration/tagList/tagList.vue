<script setup>
import { reactive, ref, shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  deleteTaskNode,
  getTaskNodesByRole,
  insertTaskNode,
  updateTaskNode,
} from '../../../api/configAdmin.js'
import { getGuideRecord } from '../../../api/excellentMom.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const TIP_ICON = 'http://cdn.xiaodingdang1.com/2025/03/04/30d25a2928224bc7991a28e1d43cbc3e.png'
const ARROW_ICON = 'http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png'
const hintList = [
  'http://cdn.xiaodingdang1.com/2025/03/04/59871a004b9e4361b60debc4928cc200.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/8c62dc825ad44374b455d01ff56ac647.png',
]
const tabList = [
  { name: '产康', type: 'POSTPARTUM' },
  { name: '护理', type: 'NURSE' },
  { name: '厨师', type: 'CHEF' },
]
const nurseTypeList = [
  { name: '产后康复', type: 'CHKF' },
  { name: '月子膳食', type: 'YZSS' },
  { name: '护理服务', type: 'HLFW' },
  { name: '其他服务', type: 'QTFW' },
]

const currentIndex = ref(0)
const listItems = shallowRef([])
const hintShow = ref(false)
const modalVisible = ref(false)
const modalMode = ref('add')
const typeIndex = ref(0)

const form = reactive({
  taskNodeId: '',
  sortOrder: '',
  nodeName: '',
  nurseType: '',
  nurseName: '',
  nurseRole: 'POSTPARTUM',
})

const saveTask = useTask(async (payload) => {
  if (modalMode.value === 'edit') {
    await updateTaskNode(payload)
  } else {
    await insertTaskNode(payload)
  }
  showFeedback('操作成功')
  closeModal()
  await loadTagList(form.nurseRole)
})

const deleteTask = useTask(async (taskNodeId) => {
  await deleteTaskNode(taskNodeId)
  showFeedback('删除成功')
  await loadTagList(form.nurseRole)
})

/** 将护理服务类型编码转换为中文展示名称 */
function formatNurseType(type) {
  return nurseTypeList.find(item => item.type === type)?.name || ''
}

/** 按服务角色加载对应的服务节点标签列表 */
async function loadTagList(nurseRole) {
  try {
    listItems.value = await getTaskNodesByRole(nurseRole)
  } catch (err) {
    showFeedback(err?.message || '获取标签列表失败')
  }
}

/** 检查是否需要展示标签配置新手引导图 */
async function checkGuideOverlay() {
  try {
    hintShow.value = await getGuideRecord('标签管理')
  } catch (err) {
    console.error('[TagConfig] 获取引导状态失败:', err)
  }
}

onLoad(() => {
  form.nurseRole = tabList[0].type
  loadTagList(form.nurseRole)
  checkGuideOverlay()
})

/** 切换服务角色 Tab 并重新加载标签 */
function switchTab(index) {
  currentIndex.value = index
  form.nurseRole = tabList[index].type
  loadTagList(form.nurseRole)
}

/** 打开新增或编辑服务节点标签弹窗 */
function openModal(mode, item = null) {
  modalMode.value = mode
  if (mode === 'edit' && item) {
    form.taskNodeId = item.taskNodeId || ''
    form.sortOrder = item.sortOrder ?? ''
    form.nodeName = item.nodeName || ''
    form.nurseType = item.nurseType || ''
    form.nurseName = item.typeName || formatNurseType(item.nurseType)
    form.nurseRole = item.nurseRole || tabList[currentIndex.value].type
    const idx = nurseTypeList.findIndex(opt => opt.type === form.nurseType)
    typeIndex.value = idx >= 0 ? idx : 0
  } else {
    form.taskNodeId = ''
    form.sortOrder = ''
    form.nodeName = ''
    form.nurseType = ''
    form.nurseName = ''
    form.nurseRole = tabList[currentIndex.value].type
    typeIndex.value = 0
  }
  modalVisible.value = true
}

/** 关闭新增或编辑弹窗 */
function closeModal() {
  modalVisible.value = false
}

/** 选择标签所属服务类型 */
function onNurseTypeChange(event) {
  const index = Number(event.detail.value)
  const item = nurseTypeList[index]
  if (!item) return
  typeIndex.value = index
  form.nurseType = item.type
  form.nurseName = item.name
}

/** 校验表单并保存节点标签 */
function handleSave() {
  if (!form.nurseType) {
    showFeedback('请选择类型')
    return
  }
  if (!form.nodeName.trim()) {
    showFeedback('请填写标签')
    return
  }
  if (String(form.sortOrder).trim() === '') {
    showFeedback('请填写排序')
    return
  }
  saveTask.run({
    ...form,
    nodeName: form.nodeName.trim(),
  })
}

/** 二次确认并删除指定节点标签 */
function confirmDelete(taskNodeId) {
  uni.showModal({
    title: '提示',
    content: '确认删除该标签吗？',
    success: ({ confirm }) => {
      if (confirm) deleteTask.run(taskNodeId)
    },
  })
}
</script>

<template>
  <page-meta :page-style="modalVisible || hintShow ? 'overflow: hidden;' : ''" />
  <view class="main">
    <view class="headTab">
      <view class="contentTab">
        <view v-for="(item, idx) in tabList" :key="item.type" @tap="switchTab(idx)">
          <view :class="currentIndex === idx ? 'title-sel-selected' : 'title-sel-selecteds'">
            {{ item.name }}
            <view v-if="currentIndex === idx" class="line-style" />
          </view>
        </view>
      </view>
      <view class="hint">
        <image :src="TIP_ICON" class="hint-icon" />
        <view class="hintTitle">标签配置为客户端宝妈动态中，优质内容标签的配置</view>
      </view>
    </view>
    <view class="kb" />

    <view class="content">
      <view v-if="!listItems.length" class="empty-tip">暂无标签配置</view>
      <view v-else class="roomList">
        <view v-for="item in listItems" :key="item.taskNodeId" class="roomList1">
          <view class="roomList1_1">
            <view>
              <text class="roomList1_4">角色:</text>
              <text class="roomList1_5">{{ item.roleName || tabList[currentIndex].name }}</text>
            </view>
            <view>
              <text class="roomList1_4">排序：</text>
              <text class="roomList1_5">{{ item.sortOrder }}</text>
            </view>
          </view>
          <view class="roomList1_1">
            <view>
              <text class="roomList1_4">类型：</text>
              <text class="roomList1_5">{{ formatNurseType(item.nurseType) }}</text>
            </view>
            <view>
              <text class="roomList1_4">标签：</text>
              <text class="roomList1_5">{{ item.nodeName }}</text>
            </view>
          </view>
          <view class="roomList1_2">
            <view class="roomBtn1" @tap="openModal('edit', item)">修改</view>
            <view class="roomBtn2" @tap="confirmDelete(item.taskNodeId)">删除</view>
          </view>
        </view>
      </view>
    </view>

    <view class="black" />
    <view class="bootBtn">
      <view class="bootBtn3" @tap="openModal('add')">新增</view>
    </view>

    <!-- 新增/修改弹窗 -->
    <view v-if="modalVisible" class="popup-box" @tap="closeModal" />
    <view v-if="modalVisible" class="info-center">
      <view class="row-info1">
        <view class="floorTitle">{{ modalMode === 'add' ? '新增' : '修改' }}</view>
        <view class="floors_1">
          <view class="floors_2">角色</view>
          <view class="floor">{{ tabList[currentIndex].name }}</view>
        </view>
        <view class="floors_1">
          <view class="floors_2">类型</view>
          <view class="floor">
            <picker mode="selector" :value="typeIndex" :range="nurseTypeList" range-key="name" @change="onNurseTypeChange">
              <view class="pickers">
                <view class="picker" :class="{ filled: form.nurseName }">
                  {{ form.nurseName || '请选择类型' }}
                </view>
                <image :src="ARROW_ICON" class="picker-arrow" />
              </view>
            </picker>
          </view>
        </view>
        <view class="floors_1">
          <view class="floors_2">标签</view>
          <view class="floor">
            <input v-model="form.nodeName" type="text" placeholder="请填写标签" class="floor-input" />
          </view>
        </view>
        <view class="floors_1">
          <view class="floors_2">排序</view>
          <view class="floor">
            <input v-model="form.sortOrder" type="number" placeholder="请填写排序" class="floor-input" />
          </view>
        </view>
        <view class="row-btn">
          <view class="right-btn" @tap="handleSave">{{ saveTask.pending.value ? '保存中...' : '确定' }}</view>
          <view class="left-btn" @tap="closeModal">取消</view>
        </view>
      </view>
    </view>

    <!-- 新手引导图 -->
    <view v-if="hintShow" class="hintImg">
      <swiper :duration="500" class="swiper2">
        <swiper-item v-for="img in hintList" :key="img" @tap="hintShow = false">
          <image :src="img" class="slide-image" />
        </swiper-item>
      </swiper>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
}

.headTab {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 20;
}

.kb {
  height: 148rpx;
}

.contentTab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 68rpx;
  background: #ffffff;
}

.title-sel-selected {
  color: #3f6fff;
  font-size: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: bold;
  height: 60rpx;
}

.title-sel-selecteds {
  color: #333333;
  font-size: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 60rpx;
}

.line-style {
  background: #3f6fff;
  height: 6rpx;
  width: 60rpx;
  margin-top: 10rpx;
  border-radius: 20rpx;
}

.hint {
  display: flex;
  align-items: center;
  background: #fff1f2;
  color: #f84343;
  font-size: 24rpx;
  padding: 10rpx 0;
  justify-content: center;
}

.hint-icon {
  width: 24rpx;
  height: 20rpx;
}

.hintTitle {
  margin-left: 10rpx;
}

.content {
  padding: 24rpx 32rpx;
}

.empty-tip {
  padding: 100rpx 0;
  text-align: center;
  color: #9ca3af;
  font-size: 28rpx;
}

.roomList1 {
  padding: 24rpx;
  border-radius: 20rpx;
  background: #ffffff;
  margin-bottom: 20rpx;
}

.roomList1_1 {
  display: flex;
}

.roomList1_1 view {
  width: 50%;
  margin-bottom: 10rpx;
}

.roomList1_4 {
  color: #777777;
  font-size: 28rpx;
}

.roomList1_5 {
  color: #333333;
  font-size: 28rpx;
  margin-left: 16rpx;
}

.roomList1_2 {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.roomBtn1 {
  padding: 10rpx 28rpx;
  color: #ffffff;
  background: #3f6fff;
  border-radius: 6rpx;
  font-size: 28rpx;
  margin-right: 20rpx;
}

.roomBtn2 {
  padding: 10rpx 36rpx;
  color: #777777;
  border-radius: 6rpx;
  font-size: 28rpx;
  background: #ebebeb;
}

.bootBtn {
  width: 100%;
  padding: 20rpx 0 calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  position: fixed;
  bottom: 0;
  left: 0;
  display: flex;
  z-index: 20;
}

.bootBtn3 {
  width: 90%;
  height: 90rpx;
  background: #3f6fff;
  border-radius: 108rpx;
  color: #ffffff;
  font-size: 30rpx;
  text-align: center;
  line-height: 90rpx;
  margin-left: 5%;
}

.black {
  height: 180rpx;
}

.popup-box {
  position: fixed;
  z-index: 99;
  top: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
  width: 100%;
  height: 100%;
}

.info-center {
  position: fixed;
  z-index: 999;
  background-color: #ffffff;
  border-radius: 16rpx;
  width: 90%;
  left: 5%;
  top: 24%;
}

.row-info1 {
  width: 100%;
  padding: 34rpx;
  box-sizing: border-box;
}

.floorTitle {
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.floors_1 {
  display: flex;
  align-items: center;
  margin-top: 22rpx;
}

.floors_2 {
  width: 22%;
  font-size: 28rpx;
  color: #333333;
}

.floor {
  flex: 1;
  min-height: 70rpx;
  background: #f1f5f9;
  border-radius: 8rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #333333;
}

.floor-input {
  width: 100%;
}

.pickers {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.picker {
  color: #8f959e;
}

.picker.filled {
  color: #333333;
}

.picker-arrow {
  width: 18rpx;
  height: 12rpx;
  margin-left: 10rpx;
}

.row-btn {
  display: flex;
  gap: 24rpx;
  border-top: 1rpx dashed #f1f1f1;
  margin-top: 32rpx;
  padding-top: 24rpx;
}

.left-btn,
.right-btn {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  font-size: 30rpx;
  border-radius: 10rpx;
}

.left-btn {
  border: 1rpx solid #aaaaaa;
  color: #aaaaaa;
}

.right-btn {
  background-color: #3f6fff;
  color: #ffffff;
}

.hintImg {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  bottom: 0;
  z-index: 999;
}

.swiper2,
.slide-image {
  width: 100%;
  height: 100vh;
}
</style>
