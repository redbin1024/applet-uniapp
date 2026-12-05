<script setup>
import { computed, reactive, ref, shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getGuideRecord } from '../../../api/excellentMom.js'
import {
  deletePackage,
  deleteSuite,
  getPackageList,
  getRoomList,
  getSuiteList,
  getSuiteOptions,
  savePackage,
  saveRoom,
  saveSuite,
} from '../../../api/roomSetup.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const tabList = [
  { name: '房型录入', num: 1 },
  { name: '房间搭建', num: 2 },
  { name: '套餐录入', num: 3 },
]
const hintList = [
  'http://cdn.xiaodingdang1.com/2025/03/04/0ac5f9de70db4b2d9d37a05efcb698d1.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/1971094d9e0a4f5f839a687d9168ad04.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/a300ad9ad8ac452f84b2b803c9ccd489.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/7533de6ee1f54e3da0984a5f4c066b0c.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/83ed9aaeeff848ccb39ee596fb1c7fa5.png',
  'http://cdn.xiaodingdang1.com/2025/03/04/098a99de00bc44c0868cc4b3fd8c5b5a.png',
]

const currentIndex = ref(0)
const listItems = shallowRef([])
const suiteOptions = shallowRef([])
const hintShow = ref(false)
const modalVisible = ref(false)
const modalMode = ref('') // 'suite-add' | 'suite-edit' | 'room-add' | 'room-edit' | 'pkg-add' | 'pkg-edit'

const suiteForm = reactive({ suiteId: '', roomName: '' })
const roomForm = reactive({ roomId: '', roomNumber: '', suiteId: '', suiteLabel: '' })
const packageForm = reactive({ packageId: '', packageName: '', packagePrice: '', suiteId: '', suiteLabel: '' })

const modalTitle = computed(() => ({
  'suite-add': '新增房型',
  'suite-edit': '修改房型',
  'room-add': '新增房间',
  'room-edit': '修改房间',
  'pkg-add': '新增套餐',
  'pkg-edit': '修改套餐',
}[modalMode.value] || ''))

const bottomButtonText = computed(() => (
  currentIndex.value === 0 ? '＋ 新增房型' : currentIndex.value === 1 ? '＋ 新增房间' : '＋ 新增套餐'
))

/** 根据当前页签拉取房型、房间或套餐全量列表 */
const { pending: loading, run: fetchActiveList } = useTask(async () => {
  if (currentIndex.value === 0) listItems.value = await getSuiteList()
  else if (currentIndex.value === 1) listItems.value = await getRoomList()
  else listItems.value = await getPackageList()
})

/** 检查是否展示房间管理新手引导图 */
async function checkGuideOverlay() {
  try {
    hintShow.value = await getGuideRecord('房间管理')
  } catch (err) {
    console.error('[NewsRoomIndex] 获取引导状态失败:', err)
  }
}

onLoad(() => {
  fetchActiveList()
  checkGuideOverlay()
})

/** 切换顶部房型/房间/套餐页签并重新拉取数据 */
function onSelectTab(index) {
  if (currentIndex.value === index) return
  currentIndex.value = index
  listItems.value = []
  fetchActiveList()
}

/** 拉取弹窗内使用的房型下拉选项 */
async function loadSuiteOptions() {
  try {
    suiteOptions.value = await getSuiteOptions()
  } catch (err) {
    showFeedback(err)
  }
}

/** 打开新增或编辑弹窗并初始化对应表单字段 */
function openModal(mode, item = null) {
  modalMode.value = mode
  if (mode === 'suite-add') {
    suiteForm.suiteId = ''
    suiteForm.roomName = ''
  } else if (mode === 'suite-edit' && item) {
    suiteForm.suiteId = item.suiteId || ''
    suiteForm.roomName = item.roomName || ''
  } else if (mode === 'room-add') {
    roomForm.roomId = ''
    roomForm.roomNumber = ''
    roomForm.suiteId = ''
    roomForm.suiteLabel = ''
  } else if (mode === 'room-edit' && item) {
    roomForm.roomId = item.roomId || ''
    roomForm.roomNumber = item.roomNumber || ''
    roomForm.suiteId = item.suiteId || ''
    roomForm.suiteLabel = item.suiteName || ''
  } else if (mode === 'pkg-add') {
    packageForm.packageId = ''
    packageForm.packageName = ''
    packageForm.packagePrice = ''
    packageForm.suiteId = ''
    packageForm.suiteLabel = ''
  } else if (mode === 'pkg-edit' && item) {
    packageForm.packageId = item.packageId || ''
    packageForm.packageName = item.packageName || ''
    packageForm.packagePrice = item.packagePrice ?? ''
    packageForm.suiteId = item.suiteId || ''
    packageForm.suiteLabel = item.suiteName || ''
  }
  loadSuiteOptions()
  modalVisible.value = true
}

/** 点击底部按钮按当前页签打开对应新增弹窗 */
function openCreateModal() {
  if (currentIndex.value === 0) openModal('suite-add')
  else if (currentIndex.value === 1) openModal('room-add')
  else openModal('pkg-add')
}

/** 房间表单选择所属房型 */
function onRoomSuiteChange(event) {
  const selected = suiteOptions.value[Number(event.detail.value)]
  if (!selected) return
  roomForm.suiteId = selected.value
  roomForm.suiteLabel = selected.label
}

/** 套餐表单选择关联房型 */
function onPackageSuiteChange(event) {
  const selected = suiteOptions.value[Number(event.detail.value)]
  if (!selected) return
  packageForm.suiteId = selected.value
  packageForm.suiteLabel = selected.label
}

/** 校验并保存当前弹窗表单（房型/房间/套餐） */
const { pending: saving, run: onSave } = useTask(async () => {
  if (currentIndex.value === 0) {
    if (!String(suiteForm.roomName).trim()) return showFeedback(null, '请填写房型名称')
    await saveSuite({ suiteId: suiteForm.suiteId, roomName: suiteForm.roomName })
  } else if (currentIndex.value === 1) {
    if (!String(roomForm.roomNumber).trim()) return showFeedback(null, '请填写房间号')
    if (!roomForm.suiteId) return showFeedback(null, '请选择房型')
    await saveRoom({ roomId: roomForm.roomId, roomNumber: roomForm.roomNumber, suiteId: roomForm.suiteId })
  } else {
    if (!String(packageForm.packageName).trim()) return showFeedback(null, '请填写套餐名称')
    if (String(packageForm.packagePrice).trim() === '') return showFeedback(null, '请填写套餐价格')
    if (!packageForm.suiteId) return showFeedback(null, '请选择关联房型')
    await savePackage({
      packageId: packageForm.packageId,
      packageName: packageForm.packageName,
      packagePrice: packageForm.packagePrice,
      suiteId: packageForm.suiteId,
    })
  }
  uni.showToast({ title: '操作成功', icon: 'none', duration: 1500 })
  modalVisible.value = false
  await fetchActiveList()
})

/** 弹窗确认后删除指定房型 */
function onDeleteSuite(suiteId) {
  uni.showModal({
    title: '提示',
    content: '确认删除该房型吗？',
    async success({ confirm }) {
      if (!confirm) return
      try {
        await deleteSuite(suiteId)
        uni.showToast({ title: '删除成功', icon: 'none', duration: 1500 })
        fetchActiveList()
      } catch (err) {
        showFeedback(err)
      }
    },
  })
}

/** 弹窗确认后删除指定套餐 */
function onDeletePackage(packageId) {
  uni.showModal({
    title: '提示',
    content: '确认删除该套餐吗？',
    async success({ confirm }) {
      if (!confirm) return
      try {
        await deletePackage(packageId)
        uni.showToast({ title: '删除成功', icon: 'none', duration: 1500 })
        fetchActiveList()
      } catch (err) {
        showFeedback(err)
      }
    },
  })
}
</script>

<template>
  <page-meta :page-style="modalVisible ? 'overflow: hidden;' : ''" />
  <view class="main">
    <view class="head-tab">
      <view class="content-tab">
        <view
          v-for="(tab, index) in tabList"
          :key="tab.num"
          :class="currentIndex === index ? 'title-sel-selected' : 'title-sel-unselected'"
          @tap="onSelectTab(index)"
        >
          <view class="tab-inner">
            <view :class="currentIndex === index ? 'num' : 'num1'">{{ tab.num }}</view>
            <text>{{ tab.name }}</text>
          </view>
          <view v-if="currentIndex === index" class="line-style" />
        </view>
      </view>
      <view class="hint">
        <image src="http://cdn.xiaodingdang1.com/2025/03/04/30d25a2928224bc7991a28e1d43cbc3e.png" class="hint-icon" />
        <view class="hint-title">房间搭建按照:房间号录入-房间搭建-套餐录入的流程搭建</view>
      </view>
    </view>

    <view class="kb" />

    <view class="content">
      <!-- 房型列表 -->
      <view v-if="currentIndex === 0" class="room-list">
        <view v-for="(item, idx) in listItems" :key="item.suiteId || idx" class="room-card">
          <view class="room-card-head">
            <text class="label-text">房型名称</text>
            <text class="value-text">{{ item.roomName }}</text>
          </view>
          <view class="card-divider" />
          <view class="room-card-actions">
            <view class="room-btn-edit" @tap="openModal('suite-edit', item)">修改</view>
            <view class="room-btn-del" @tap="onDeleteSuite(item.suiteId)">删除</view>
          </view>
        </view>
        <view v-if="!loading && !listItems.length" class="empty-tip">
          <view class="empty-icon">🏠</view>
          <view class="empty-text">暂无房型，点击下方按钮新增</view>
        </view>
      </view>

      <!-- 房间列表 -->
      <view v-else-if="currentIndex === 1" class="room-list">
        <view v-for="(item, idx) in listItems" :key="item.roomId || idx" class="room-card">
          <view class="room-card-head">
            <view class="room-number">{{ item.roomNumber }}</view>
            <view>
              <text class="label-text">房型</text>
              <text class="value-text">{{ item.suiteName }}</text>
            </view>
          </view>
          <view class="card-divider" />
          <view class="room-card-actions">
            <view class="room-btn-edit" @tap="openModal('room-edit', item)">修改</view>
          </view>
        </view>
        <view v-if="!loading && !listItems.length" class="empty-tip">
          <view class="empty-icon">🛏️</view>
          <view class="empty-text">暂无房间，点击下方按钮新增</view>
        </view>
      </view>

      <!-- 套餐列表 -->
      <view v-else class="room-list">
        <view v-for="(item, idx) in listItems" :key="item.packageId || idx" class="room-card">
          <view class="meal-row">
            <view>
              <view>
                <text class="label-text">套餐名称</text>
                <text class="value-text">{{ item.packageName }}</text>
              </view>
              <view class="meal-price-row">
                <text class="label-text">套餐价格</text>
                <text class="value-text">{{ item.packagePrice }}</text>
              </view>
              <view>
                <text class="label-text">关联房型</text>
                <text class="value-text">{{ item.suiteName }}</text>
              </view>
            </view>
            <view class="meal-actions">
              <view class="room-btn-edit" @tap="openModal('pkg-edit', item)">修改</view>
              <view class="room-btn-del" @tap="onDeletePackage(item.packageId)">删除</view>
            </view>
          </view>
        </view>
        <view v-if="!loading && !listItems.length" class="empty-tip">
          <view class="empty-icon">📦</view>
          <view class="empty-text">暂无套餐，点击下方按钮新增</view>
        </view>
      </view>

      <view v-if="loading" class="jm-empty">加载中...</view>
    </view>

    <view class="black" />
  </view>

  <view class="boot-btn">
    <view class="boot-btn-inner" @tap="openCreateModal">{{ bottomButtonText }}</view>
  </view>

  <template v-if="modalVisible">
    <view class="popup-box" @tap="modalVisible = false" />
    <view class="info-center">
      <view class="row-info1">
        <view class="floor-title">{{ modalTitle }}</view>

        <view v-if="currentIndex === 0">
          <view class="floors-row">
            <view class="floors-label">房型名称</view>
            <view class="floor-input">
              <input v-model="suiteForm.roomName" type="text" placeholder="请填写房型名称" />
            </view>
          </view>
        </view>

        <view v-else-if="currentIndex === 1">
          <view class="floors-row">
            <view class="floors-label">房间号</view>
            <view class="floor-input">
              <input v-model="roomForm.roomNumber" type="text" placeholder="请填写房间号" />
            </view>
          </view>
          <view class="floors-row">
            <view class="floors-label">房型</view>
            <view class="floor-input">
              <picker class="full-picker" mode="selector" :range="suiteOptions" range-key="label" @change="onRoomSuiteChange">
                <view class="pickers">
                  <view class="picker">{{ roomForm.suiteLabel || '请选择房型' }}</view>
                  <image src="http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png" class="picker-arrow" />
                </view>
              </picker>
            </view>
          </view>
        </view>

        <view v-else>
          <view class="floors-row">
            <view class="floors-label">套餐名称</view>
            <view class="floor-input">
              <input v-model="packageForm.packageName" type="text" placeholder="请填写套餐名称" />
            </view>
          </view>
          <view class="floors-row">
            <view class="floors-label">套餐价格</view>
            <view class="floor-input">
              <input v-model="packageForm.packagePrice" type="digit" placeholder="请填写套餐价格" />
            </view>
          </view>
          <view class="floors-row">
            <view class="floors-label">关联房型</view>
            <view class="floor-input">
              <picker class="full-picker" mode="selector" :range="suiteOptions" range-key="label" @change="onPackageSuiteChange">
                <view class="pickers">
                  <view class="picker">{{ packageForm.suiteLabel || '请选择房型' }}</view>
                  <image src="http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png" class="picker-arrow" />
                </view>
              </picker>
            </view>
          </view>
        </view>

        <view class="row-btn">
          <view class="left-btn" @tap="modalVisible = false">取消</view>
          <view class="right-btn" @tap="onSave">{{ saving ? '保存中...' : '保存' }}</view>
        </view>
      </view>
    </view>
  </template>

  <view v-if="hintShow" class="hint-img">
    <swiper :duration="500" class="swiper2">
      <swiper-item v-for="(img, idx) in hintList" :key="idx" @tap="hintShow = false">
        <image :src="img" class="slide-image" />
      </swiper-item>
    </swiper>
  </view>
</template>

<style scoped lang="scss">
.main {
  background: #f0f4ff;
  min-height: 100vh;
  padding-bottom: 200rpx;
}

.head-tab {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 100;
  background: #ffffff;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
}

.content-tab {
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  background: #ffffff;
}

.title-sel-selected,
.title-sel-unselected {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0 16rpx;
}

.tab-inner {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.title-sel-selected .num {
  width: 38rpx;
  height: 38rpx;
  border-radius: 100rpx;
  background: #2563eb;
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 700;
  text-align: center;
  line-height: 38rpx;
  flex-shrink: 0;
}

.title-sel-unselected .num1 {
  width: 38rpx;
  height: 38rpx;
  border-radius: 100rpx;
  border: 2rpx solid #d1d5db;
  color: #9ca3af;
  font-size: 20rpx;
  text-align: center;
  line-height: 34rpx;
  flex-shrink: 0;
}

.title-sel-selected text {
  color: #2563eb;
  font-size: 28rpx;
  font-weight: 700;
}

.title-sel-unselected text {
  color: #6b7280;
  font-size: 28rpx;
}

.line-style {
  width: 48rpx;
  height: 5rpx;
  background: #2563eb;
  border-radius: 100rpx;
  margin-top: 8rpx;
}

.hint {
  display: flex;
  align-items: center;
  background: #fff1f2;
  padding: 14rpx 32rpx;
  gap: 12rpx;
  border-top: 1rpx solid #ffe4e6;
}

.hint-icon {
  width: 24rpx;
  height: 20rpx;
  flex-shrink: 0;
}

.hint-title {
  color: #f84343;
  font-size: 24rpx;
  line-height: 1.5;
}

.kb {
  height: 170rpx;
}

.content {
  padding: 24rpx 28rpx;
}

.room-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.room-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 28rpx 24rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.room-card-head {
  margin-bottom: 16rpx;
}

.room-number {
  color: #111827;
  font-size: 34rpx;
  font-weight: 700;
  margin-bottom: 10rpx;
}

.label-text {
  color: #9ca3af;
  font-size: 26rpx;
}

.value-text {
  color: #1f2937;
  font-size: 26rpx;
  font-weight: 600;
  margin-left: 8rpx;
}

.meal-price-row {
  margin: 12rpx 0;
}

.card-divider {
  height: 1rpx;
  background: #f3f4f6;
  margin: 16rpx 0;
}

.room-card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
}

.meal-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20rpx;
}

.meal-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12rpx;
  flex-shrink: 0;
}

.room-btn-edit,
.room-btn-del {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 36rpx;
  height: 64rpx;
  border-radius: 12rpx;
  font-size: 26rpx;
  font-weight: 600;
}

.room-btn-edit {
  color: #2563eb;
  background: #eff6ff;
  border: 1rpx solid #bfdbfe;
}

.room-btn-del {
  color: #ef4444;
  background: #fff5f5;
  border: 1rpx solid #fecaca;
}

.empty-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0 40rpx;
  gap: 20rpx;
}

.empty-icon { font-size: 72rpx; }
.empty-text { color: #9ca3af; font-size: 28rpx; }

.black { height: 120rpx; }

.boot-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 16rpx 40rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #f3f4f6;
  box-shadow: 0 -2rpx 16rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.boot-btn-inner {
  width: 100%;
  height: 88rpx;
  background: #2563eb;
  border-radius: 16rpx;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  text-align: center;
  line-height: 88rpx;
}

.popup-box {
  position: fixed;
  inset: 0;
  z-index: 199;
  background-color: rgba(0, 0, 0, 0.4);
}

.info-center {
  position: fixed;
  z-index: 200;
  background: #ffffff;
  border-radius: 24rpx;
  width: 88%;
  left: 6%;
  top: 50%;
  transform: translateY(-50%);
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.12);
  overflow: hidden;
}

.row-info1 {
  width: 100%;
  padding: 36rpx 32rpx 0;
  box-sizing: border-box;
}

.floor-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 28rpx;
  text-align: center;
}

.floors-row {
  display: flex;
  align-items: center;
  margin-top: 24rpx;
  gap: 16rpx;
}

.floors-label {
  width: 140rpx;
  font-size: 28rpx;
  color: #374151;
  font-weight: 500;
  flex-shrink: 0;
}

.floor-input {
  flex: 1;
  height: 80rpx;
  background: #f9fafb;
  border: 1rpx solid #e5e7eb;
  border-radius: 12rpx;
  padding: 0 20rpx;
  display: flex;
  align-items: center;
  box-sizing: border-box;
}

.floor-input input,
.full-picker {
  font-size: 28rpx;
  color: #374151;
  width: 100%;
}

.pickers {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60rpx;
}

.picker {
  color: #6b7280;
  font-size: 28rpx;
}

.picker-arrow {
  width: 18rpx;
  height: 12rpx;
  margin-left: 10rpx;
}

.row-btn {
  display: flex;
  align-items: center;
  border-top: 1rpx solid #f3f4f6;
  margin: 32rpx -32rpx 0;
}

.left-btn,
.right-btn {
  flex: 1;
  text-align: center;
  padding: 28rpx 0;
  font-size: 30rpx;
  font-weight: 600;
}

.left-btn {
  color: #6b7280;
  border-right: 1rpx solid #f3f4f6;
}

.right-btn {
  color: #2563eb;
}

.hint-img {
  position: fixed;
  inset: 0;
  z-index: 999;
}

.swiper2,
.slide-image {
  width: 100%;
  height: 100vh;
}
</style>
