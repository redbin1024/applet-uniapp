<script setup>
import { reactive, ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import {
  deleteCustomerTag,
  getCustomerTagPage,
  saveCustomerTag,
  updateCustomerTag,
} from '../../../api/configAdmin.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const ARROW_ICON = 'http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png'
const filterIntentList = [
  { name: '全部', type: '全部' },
  { name: '高意向', type: '高意向' },
  { name: '中意向', type: '中意向' },
  { name: '低意向', type: '低意向' },
]
const formIntentList = [
  { name: '高意向', type: '高意向' },
  { name: '中意向', type: '中意向' },
  { name: '低意向', type: '低意向' },
]

const searchName = ref('')
const filterIntent = ref('')
const filterIntentIndex = ref(0)

const modalVisible = ref(false)
const modalMode = ref('add')
const formIntentIndex = ref(0)
const form = reactive({
  id: '',
  tagName: '',
  tagIntentLevel: '',
  tagDesc: '',
})

const { items: tagList, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => {
    const params = { pageSize, pageNum }
    if (filterIntent.value && filterIntent.value !== '全部') {
      params.tagIntentLevel = filterIntent.value
    }
    if (searchName.value.trim()) {
      params.tagName = searchName.value.trim()
    }
    return getCustomerTagPage(params)
  },
  { pageSize: 10, key: 'id' },
)

const saveTask = useTask(async (payload) => {
  if (modalMode.value === 'edit') {
    await updateCustomerTag(payload)
    showFeedback('修改成功')
  } else {
    await saveCustomerTag(payload)
    showFeedback('新增成功')
  }
  closeModal()
  await refresh()
})

const deleteTask = useTask(async (id) => {
  await deleteCustomerTag(id)
  showFeedback('删除成功')
  await refresh()
})

onLoad(() => {
  loadMore()
})
onReachBottom(loadMore)

/** 输入标签名称筛选关键字并刷新列表 */
function onSearchInput(event) {
  searchName.value = event.detail.value
  refresh()
}

/** 切换意向度分类筛选条件并刷新列表 */
function onFilterIntentChange(event) {
  const index = Number(event.detail.value)
  const item = filterIntentList[index]
  if (!item) return
  filterIntentIndex.value = index
  filterIntent.value = item.type
  refresh()
}

/** 打开新增或编辑客户标签弹窗 */
function openModal(mode, item = null) {
  modalMode.value = mode
  if (mode === 'edit' && item) {
    form.id = item.id || ''
    form.tagName = item.tagName || ''
    form.tagIntentLevel = item.tagIntentLevel || ''
    form.tagDesc = item.tagDesc || ''
    const idx = formIntentList.findIndex(opt => opt.type === form.tagIntentLevel)
    formIntentIndex.value = idx >= 0 ? idx : 0
  } else {
    form.id = ''
    form.tagName = ''
    form.tagIntentLevel = ''
    form.tagDesc = ''
    formIntentIndex.value = 0
  }
  modalVisible.value = true
}

/** 关闭新增或编辑弹窗 */
function closeModal() {
  modalVisible.value = false
}

/** 在弹窗中选择标签所属意向度分类 */
function onFormIntentChange(event) {
  const index = Number(event.detail.value)
  const item = formIntentList[index]
  if (!item) return
  formIntentIndex.value = index
  form.tagIntentLevel = item.type
}

/** 校验表单并保存客户标签 */
function handleSave() {
  if (!form.tagName.trim()) {
    showFeedback('请填写标签名称')
    return
  }
  if (!form.tagIntentLevel) {
    showFeedback('请选择分类')
    return
  }
  const payload = {
    tagName: form.tagName.trim(),
    tagIntentLevel: form.tagIntentLevel,
    tagDesc: form.tagDesc.trim(),
  }
  if (modalMode.value === 'edit' && form.id) {
    payload.id = form.id
  }
  saveTask.run(payload)
}

/** 二次确认并删除指定客户标签 */
function confirmDelete(id) {
  uni.showModal({
    title: '提示',
    content: '确认删除该标签吗？',
    success: ({ confirm }) => {
      if (confirm) deleteTask.run(id)
    },
  })
}
</script>

<template>
  <page-meta :page-style="modalVisible ? 'overflow: hidden;' : ''" />
  <view class="main">
    <view class="head">
      <view class="head1">筛选:</view>
      <view class="head2">
        <input
          type="text"
          :value="searchName"
          placeholder="请输入标签名称"
          @input="onSearchInput"
        />
      </view>
      <view class="head3">
        <picker mode="selector" :value="filterIntentIndex" :range="filterIntentList" range-key="name" @change="onFilterIntentChange">
          <view class="pickers1">
            <view class="picker" :class="{ filled: filterIntent }">
              {{ filterIntent || '请选择分类' }}
            </view>
            <image :src="ARROW_ICON" class="picker-arrow" />
          </view>
        </picker>
      </view>
    </view>
    <view class="kb" />

    <view class="content">
      <view v-if="error && !tagList.length" class="empty-tip">{{ error.message || '加载失败' }}</view>
      <view v-else-if="!loading && !tagList.length" class="empty-tip">暂无客户标签</view>
      <view v-else class="roomList">
        <view v-for="item in tagList" :key="item.id" class="roomList1">
          <view class="roomList1_1">
            <view>
              <text class="roomList1_4">标签名称:</text>
              <text class="roomList1_5">{{ item.tagName }}</text>
            </view>
          </view>
          <view class="roomList1_1">
            <view>
              <text class="roomList1_4">分类：</text>
              <text class="roomList1_5">{{ item.tagIntentLevel || '--' }}</text>
            </view>
            <view>
              <text class="roomList1_4">描述：</text>
              <text class="roomList1_5">{{ item.tagDesc || '--' }}</text>
            </view>
          </view>
          <view class="roomList1_2">
            <view class="roomBtn1" @tap="openModal('edit', item)">修改</view>
            <view class="roomBtn2" @tap="confirmDelete(item.id)">删除</view>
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
          <view class="floors_2">标签</view>
          <view class="floor">
            <input v-model="form.tagName" type="text" placeholder="请填写标签名称" class="floor-input" />
          </view>
        </view>
        <view class="floors_1">
          <view class="floors_2">分类</view>
          <view class="floor">
            <picker mode="selector" :value="formIntentIndex" :range="formIntentList" range-key="name" @change="onFormIntentChange">
              <view class="pickers">
                <view class="picker" :class="{ filled: form.tagIntentLevel }">
                  {{ form.tagIntentLevel || '请选择分类' }}
                </view>
                <image :src="ARROW_ICON" class="picker-arrow" />
              </view>
            </picker>
          </view>
        </view>
        <view class="floors_1 floors-top">
          <view class="floors_2">描述</view>
          <view class="floor-area">
            <textarea v-model="form.tagDesc" placeholder="请填写描述" class="desc-area" />
          </view>
        </view>
        <view class="row-btn">
          <view class="right-btn" @tap="handleSave">{{ saveTask.pending.value ? '保存中...' : '确定' }}</view>
          <view class="left-btn" @tap="closeModal">取消</view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
}

.head {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background: #ffffff;
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  box-sizing: border-box;
  z-index: 20;
  gap: 16rpx;
}

.head1 {
  font-size: 28rpx;
  color: #333333;
  flex-shrink: 0;
}

.head2,
.head3 {
  flex: 1;
  background: #f8fafc;
  border-radius: 8rpx;
}

.head2 input {
  height: 68rpx;
  line-height: 68rpx;
  padding: 0 20rpx;
  font-size: 26rpx;
  box-sizing: border-box;
}

.pickers1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 68rpx;
  padding: 0 20rpx;
  font-size: 26rpx;
  box-sizing: border-box;
}

.kb {
  height: 116rpx;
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
  flex: 1;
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
  top: 20%;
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

.floors-top {
  align-items: flex-start;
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
}

.floor-input {
  width: 100%;
}

.floor-area {
  flex: 1;
  background: #f1f5f9;
  border-radius: 8rpx;
  padding: 16rpx 20rpx;
}

.desc-area {
  width: 100%;
  height: 180rpx;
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
</style>
