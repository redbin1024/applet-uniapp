<script setup>
import { computed, ref, shallowRef } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getMaterialPage, getMaterialRooms, submitMaterialStockOut } from '../../../../api/material.js'
import {
  DEFAULT_MATERIAL_FORBIDDEN_MSG,
  resolveMaterialPermissionError,
  useMaterialPermission,
} from '../../../../composables/useMaterialPermission.js'
import { useShare } from '../../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../../composables/useTask.js'
import { useSessionStore } from '../../../../stores/session.js'
import PageNavigation from '../../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const consumeType = ref(1) // 1=房间消耗, 2=会所消耗
const roomList = shallowRef([])
const selectedRoom = ref(null)
const showRoomPicker = ref(false)
const tempSelectedRoom = ref(null)

const selectedItems = ref([])
const globalRemark = ref('')

const showMaterialPicker = ref(false)
const pickerSearchKeyword = ref('')
const allMaterials = ref([])
const dataLoaded = ref(false)

const {
  canOperateMaterial,
  permissionChecked,
  permissionLoading,
  permissionError,
  checkPermission,
  markForbidden,
} = useMaterialPermission()

const pickerMaterials = computed(() => {
  const keyword = pickerSearchKeyword.value.trim()
  if (!keyword) return allMaterials.value
  return allMaterials.value.filter(item =>
    (item.materialName && item.materialName.includes(keyword))
    || (item.materialCode && item.materialCode.includes(keyword)),
  )
})

const tempSelectedCount = computed(() => allMaterials.value.filter(item => item.checked).length)
const totalQty = computed(() => selectedItems.value.reduce((sum, item) => sum + item.outQty, 0))
const canSubmit = computed(() =>
  selectedItems.value.length > 0 && (consumeType.value !== 1 || Boolean(selectedRoom.value)),
)

/** 并行加载可选目标房间与启用状态的全量物料库 */
async function loadInitialData() {
  try {
    const [rooms, materialRes] = await Promise.all([
      getMaterialRooms(),
      getMaterialPage({ pageNum: 1, pageSize: 1000, status: 1 }),
    ])
    roomList.value = rooms
    allMaterials.value = (materialRes.rows || []).map(item => ({
      materialId: item.materialId,
      materialCode: item.materialCode,
      materialName: item.materialName,
      spec: item.spec,
      unit: item.unit,
      quantity: item.quantity || 0,
      checked: false,
    }))
    dataLoaded.value = true
  } catch (err) {
    console.error('[MaterialStockOut] 初始化数据失败:', err)
  }
}

/** 进入页面先预检物料操作权限，通过后再初始化可选数据 */
async function verifyPermissionAndInit() {
  const res = await checkPermission()
  if (res.allowed && !dataLoaded.value) {
    await loadInitialData()
  }
}

/** 返回上一页（无上一页时兜底回退到物料首页） */
function goBack() {
  uni.navigateBack({
    delta: 1,
    fail() {
      uni.redirectTo({ url: '../index/index' })
    },
  })
}

onShow(verifyPermissionAndInit)

/** 打开目标房间选择抽屉并同步当前选中项 */
function openRoomPicker() {
  tempSelectedRoom.value = selectedRoom.value
  showRoomPicker.value = true
}

/** 确认选中的目标房间 */
function confirmRoomSelect() {
  if (!tempSelectedRoom.value) {
    showFeedback(null, '请先选择一个房间')
    return
  }
  selectedRoom.value = tempSelectedRoom.value
  showRoomPicker.value = false
}

/** 打开物料选择抽屉并按当前明细回显勾选状态 */
function openMaterialPicker() {
  const selectedIds = new Set(selectedItems.value.map(item => item.materialId))
  allMaterials.value = allMaterials.value.map(item => ({
    ...item,
    checked: selectedIds.has(item.materialId),
  }))
  pickerSearchKeyword.value = ''
  showMaterialPicker.value = true
}

/** 在物料抽屉中切换单个物料的勾选状态 */
function toggleMaterialSelect(material) {
  if (material.quantity <= 0) {
    showFeedback(null, '该物料当前无库存，无法出库')
    return
  }
  material.checked = !material.checked
}

/** 确认抽屉所选物料并合并保留已有明细的数量与备注 */
function confirmMaterialSelect() {
  const existingMap = new Map(selectedItems.value.map(item => [item.materialId, item]))
  selectedItems.value = allMaterials.value
    .filter(item => item.checked)
    .map(item => {
      const existing = existingMap.get(item.materialId)
      return {
        materialId: item.materialId,
        materialName: item.materialName,
        spec: item.spec,
        unit: item.unit,
        quantity: item.quantity,
        outQty: existing ? existing.outQty : 1,
        remark: existing ? existing.remark : '',
      }
    })
  showMaterialPicker.value = false
}

/** 移除指定下标的已选出库物料 */
function removeItem(index) {
  selectedItems.value.splice(index, 1)
}

/** 通过步进按钮增减单条物料的出库数量 */
function changeQty(index, delta) {
  const item = selectedItems.value[index]
  if (!item) return
  const next = item.outQty + delta
  if (next < 1 || next > item.quantity) return
  item.outQty = next
}

/** 数量输入框失焦时校验并修正为合法库存区间 */
function onQtyBlur(index, event) {
  const item = selectedItems.value[index]
  if (!item) return
  let value = Number.parseInt(event.detail.value, 10)
  if (Number.isNaN(value) || value < 1) {
    value = 1
  } else if (value > item.quantity) {
    showFeedback(null, `出库量超出库存，最大可用为 ${item.quantity}`)
    value = item.quantity
  }
  item.outQty = value
}

/** 校验表单并提交本次物料出库登记 */
const { pending: submitLoading, run: onSubmit } = useTask(async () => {
  if (!canOperateMaterial.value) {
    showFeedback(null, permissionError.value || DEFAULT_MATERIAL_FORBIDDEN_MSG)
    return
  }
  if (!canSubmit.value) return
  if (consumeType.value === 1 && !selectedRoom.value) {
    showFeedback(null, '房间消耗必须指定目标房间')
    return
  }
  try {
    await submitMaterialStockOut({
      consumeType: consumeType.value,
      roomId: consumeType.value === 1 ? selectedRoom.value.roomId : null,
      remark: globalRemark.value,
      items: selectedItems.value.map(item => ({
        materialId: item.materialId,
        quantity: item.outQty,
        remark: item.remark || '',
      })),
    })
  } catch (err) {
    const parsed = resolveMaterialPermissionError(err)
    if (parsed.isForbidden) {
      markForbidden(parsed.message)
    }
    throw err
  }
  uni.showToast({ title: '物料出库提交成功', icon: 'success', duration: 1500 })
  setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
})
</script>

<template>
  <view class="stock-out-page">
    <PageNavigation title="物料出库" back />

    <view v-if="!permissionChecked" class="permission-state">
      <text class="permission-loading-text">正在校验物料操作权限...</text>
    </view>

    <view v-else-if="!canOperateMaterial" class="permission-state">
      <view class="permission-card">
        <view class="permission-icon">🔒</view>
        <view class="permission-title">暂无物料操作权限</view>
        <view class="permission-desc">{{ permissionError || DEFAULT_MATERIAL_FORBIDDEN_MSG }}</view>
        <button class="permission-back-btn" @tap="goBack">返回上一页</button>
      </view>
    </view>

    <view v-else class="container">
      <!-- 消耗类型切换 -->
      <view class="type-segment-wrapper">
        <view class="type-segment">
          <view class="segment-item" :class="{ active: consumeType === 1 }" @tap="consumeType = 1">房间消耗</view>
          <view class="segment-item" :class="{ active: consumeType === 2 }" @tap="consumeType = 2">会所消耗</view>
        </view>
      </view>

      <!-- 房间选择 -->
      <view v-if="consumeType === 1" class="form-card">
        <view class="card-header-title">出库目标房间</view>
        <view class="room-picker-cell" @tap="openRoomPicker">
          <view class="picker-label">目标房间</view>
          <view class="picker-value-box">
            <text class="picker-val" :class="{ selected: Boolean(selectedRoom) }">
              {{ selectedRoom ? selectedRoom.roomNumber + ' 房' : '请选择目标房间' }}
            </text>
            <image
              class="arrow-icon"
              src="http://cdn.xiaodingdang1.com/2024/10/14/1f406838ff8344a8bb4bdf7a8cd5c64c.png"
              mode="aspectFit"
            />
          </view>
        </view>
      </view>

      <!-- 物料明细卡片 -->
      <view class="detail-card">
        <view class="detail-card-header">
          <text class="detail-card-title">出库物料明细</text>
          <view class="add-detail-btn" @tap="openMaterialPicker">
            <text class="plus-sign">＋</text>添加物料
          </view>
        </view>

        <view v-if="selectedItems.length > 0" class="added-materials-list">
          <view v-for="(item, index) in selectedItems" :key="item.materialId" class="material-item-row">
            <view class="item-delete-btn" @tap="removeItem(index)">✕</view>
            <view class="item-info-col">
              <view class="item-name">{{ item.materialName }}</view>
              <view class="item-meta">
                <text v-if="item.spec" class="item-spec">{{ item.spec }}</text>
                <text class="item-stock">库存: {{ item.quantity }}{{ item.unit }}</text>
              </view>
              <input
                v-model="item.remark"
                class="item-remark-input"
                type="text"
                placeholder="添加单项备注(可选)"
              />
            </view>
            <view class="item-qty-col">
              <view class="stepper-box">
                <view
                  class="stepper-btn minus"
                  :class="{ disabled: item.outQty <= 1 }"
                  @tap="changeQty(index, -1)"
                >－</view>
                <input
                  class="stepper-input"
                  type="number"
                  :value="item.outQty"
                  @blur="onQtyBlur(index, $event)"
                />
                <view
                  class="stepper-btn plus"
                  :class="{ disabled: item.outQty >= item.quantity }"
                  @tap="changeQty(index, 1)"
                >＋</view>
              </view>
            </view>
          </view>
        </view>

        <view v-else class="materials-empty" @tap="openMaterialPicker">
          <image
            class="empty-plus-icon"
            src="http://cdn.xiaodingdang1.com/2024/09/03/a65a44359ef74440a5399cd8563c4034.png"
            mode="aspectFit"
          />
          <text class="empty-tip-text">点击选择要出库的物料档案</text>
        </view>
      </view>

      <!-- 全局备注 -->
      <view class="form-card">
        <view class="card-header-title">出库备注</view>
        <textarea
          v-model="globalRemark"
          class="remark-textarea"
          placeholder="填写本次出库说明(例如: 晚班备货、公区保洁等)..."
          maxlength="200"
        />
      </view>

      <!-- 底部提交栏 -->
      <view class="footer-bar-placeholder" />
      <view class="footer-bar">
        <view class="total-stats-box">
          <view class="stats-item">共 <text class="highlight">{{ selectedItems.length }}</text> 种物料</view>
          <view class="stats-item">合计 <text class="highlight">{{ totalQty }}</text> 件</view>
        </view>
        <button
          class="submit-btn"
          :class="{ 'btn-disabled': !canSubmit }"
          :loading="submitLoading"
          @tap="onSubmit"
        >确认提交出库</button>
      </view>
    </view>

    <!-- 物料选择半屏抽屉 -->
    <view v-if="showMaterialPicker" class="drawer-overlay" @tap="showMaterialPicker = false">
      <view class="drawer-content" @tap.stop>
        <view class="drawer-header">
          <text class="drawer-title">选择出库物料</text>
          <view class="drawer-close-btn" @tap="showMaterialPicker = false">✕</view>
        </view>

        <view class="drawer-search-bar">
          <view class="drawer-search-inner">
            <image
              class="drawer-search-icon"
              src="http://cdn.xiaodingdang1.com/2025/02/13/3c0f1227b93d45bf883579f8c5f8925d.png"
              mode="aspectFit"
            />
            <input
              v-model="pickerSearchKeyword"
              class="drawer-search-input"
              type="text"
              placeholder="输入物料名/编码搜索"
            />
          </view>
        </view>

        <scroll-view class="drawer-list" scroll-y>
          <view
            v-for="item in pickerMaterials"
            :key="item.materialId"
            class="picker-list-item"
            :class="{
              'picker-item-selected': item.checked,
              'picker-item-disabled': item.quantity <= 0,
            }"
            @tap="toggleMaterialSelect(item)"
          >
            <view class="picker-check-col">
              <view
                class="custom-checkbox"
                :class="{
                  'checkbox-active': item.checked,
                  'checkbox-disabled': item.quantity <= 0,
                }"
              >
                <text v-if="item.checked" class="checkbox-tick">✓</text>
              </view>
            </view>
            <view class="picker-info-col">
              <view class="picker-mat-name">{{ item.materialName }}</view>
              <view v-if="item.spec" class="picker-mat-spec">规格: {{ item.spec }}</view>
              <view class="picker-mat-stock" :class="{ 'text-red': item.quantity <= 0 }">
                当前库存: {{ item.quantity }}{{ item.unit }}
              </view>
            </view>
          </view>
          <view v-if="pickerMaterials.length === 0" class="drawer-empty">没有可用的库存物料</view>
        </scroll-view>

        <view class="drawer-footer">
          <button class="drawer-confirm-btn" @tap="confirmMaterialSelect">
            确定选择 (已选 {{ tempSelectedCount }} 种)
          </button>
        </view>
      </view>
    </view>

    <!-- 房间选择半屏抽屉 -->
    <view v-if="showRoomPicker" class="drawer-overlay" @tap="showRoomPicker = false">
      <view class="drawer-content drawer-room-content" @tap.stop>
        <view class="drawer-header">
          <text class="drawer-title">选择目标房间</text>
          <view class="drawer-close-btn" @tap="showRoomPicker = false">✕</view>
        </view>

        <scroll-view class="drawer-room-body" scroll-y>
          <view class="room-tag-grid">
            <view
              v-for="room in roomList"
              :key="room.roomId"
              class="room-tag"
              :class="{ 'tag-active': tempSelectedRoom && tempSelectedRoom.roomId === room.roomId }"
              @tap="tempSelectedRoom = room"
            >{{ room.roomNumber }}房</view>
          </view>
          <view v-if="roomList.length === 0" class="drawer-empty">暂无房间数据</view>
        </scroll-view>

        <view class="drawer-footer">
          <button class="drawer-confirm-btn" @tap="confirmRoomSelect">确定选择</button>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.stock-out-page {
  min-height: 100vh;
  background-color: #f7f9fc;
}

.container {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 30rpx;
  width: 100%;
}

.type-segment-wrapper {
  margin-bottom: 30rpx;
}

.type-segment {
  display: flex;
  background-color: #e2e8f0;
  border-radius: 20rpx;
  padding: 8rpx;
  box-sizing: border-box;
}

.segment-item {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  font-weight: 600;
  color: #64748b;
  padding: 16rpx 0;
  border-radius: 16rpx;
}

.segment-item.active {
  background-color: #ffffff;
  color: #10b981;
  box-shadow: 0 4rpx 12rpx rgba(148, 163, 184, 0.15);
}

.form-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(149, 157, 165, 0.04);
}

.card-header-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 20rpx;
}

.room-picker-cell {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #f8fafc;
  padding: 24rpx;
  border-radius: 16rpx;
  border: 1rpx solid #e2e8f0;
}

.picker-label {
  font-size: 28rpx;
  color: #475569;
}

.picker-value-box {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.picker-val {
  font-size: 28rpx;
  color: #94a3b8;
}

.picker-val.selected {
  color: #1e293b;
  font-weight: 600;
}

.arrow-icon {
  width: 14rpx;
  height: 24rpx;
  opacity: 0.5;
}

.drawer-room-content {
  height: auto;
  max-height: 65vh;
}

.drawer-room-body {
  flex: 1;
  padding: 30rpx 40rpx;
  box-sizing: border-box;
}

.room-tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.room-tag {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 28rpx;
  font-size: 26rpx;
  font-weight: 500;
  color: #475569;
  background-color: #f1f5f9;
  border: 2rpx solid #e2e8f0;
  border-radius: 16rpx;
}

.room-tag.tag-active {
  color: #ffffff;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-color: #10b981;
  box-shadow: 0 4rpx 12rpx rgba(16, 185, 129, 0.3);
}

.detail-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(149, 157, 165, 0.04);
}

.detail-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.detail-card-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1e293b;
}

.add-detail-btn {
  font-size: 24rpx;
  font-weight: 600;
  color: #10b981;
  background-color: #ecfdf5;
  padding: 10rpx 24rpx;
  border-radius: 30rpx;
  display: flex;
  align-items: center;
  gap: 6rpx;
}

.plus-sign {
  font-size: 28rpx;
  line-height: 1;
}

.materials-empty {
  border: 2rpx dashed #cbd5e1;
  border-radius: 16rpx;
  padding: 60rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  background-color: #f8fafc;
}

.empty-plus-icon {
  width: 48rpx;
  height: 48rpx;
  opacity: 0.5;
}

.empty-tip-text {
  font-size: 26rpx;
  color: #64748b;
}

.added-materials-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.material-item-row {
  display: flex;
  align-items: center;
  background-color: #f8fafc;
  border-radius: 16rpx;
  padding: 20rpx;
  border: 1rpx solid #f1f5f9;
  position: relative;
}

.item-delete-btn {
  position: absolute;
  top: 10rpx;
  right: 10rpx;
  width: 36rpx;
  height: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20rpx;
  color: #94a3b8;
  z-index: 2;
}

.item-info-col {
  flex: 1.5;
  margin-right: 20rpx;
}

.item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 6rpx;
  padding-right: 20rpx;
}

.item-meta {
  display: flex;
  gap: 16rpx;
  font-size: 20rpx;
  color: #64748b;
  margin-bottom: 12rpx;
}

.item-spec {
  background-color: #e2e8f0;
  padding: 2rpx 8rpx;
  border-radius: 4rpx;
}

.item-stock {
  color: #64748b;
}

.item-remark-input {
  font-size: 22rpx;
  color: #475569;
  border-bottom: 1rpx solid #e2e8f0;
  padding: 4rpx 0;
  width: 90%;
}

.item-qty-col {
  flex: 1;
  display: flex;
  justify-content: flex-end;
}

.stepper-box {
  display: flex;
  border: 1rpx solid #cbd5e1;
  border-radius: 12rpx;
  overflow: hidden;
  background-color: #ffffff;
}

.stepper-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 600;
  color: #475569;
  background-color: #f1f5f9;
}

.stepper-btn.disabled {
  color: #cbd5e1;
  background-color: #f8fafc;
}

.stepper-input {
  width: 80rpx;
  height: 60rpx;
  text-align: center;
  font-size: 26rpx;
  font-weight: 600;
  color: #1e293b;
  border-left: 1rpx solid #cbd5e1;
  border-right: 1rpx solid #cbd5e1;
}

.remark-textarea {
  width: 100%;
  height: 150rpx;
  background-color: #f8fafc;
  border: 1rpx solid #e2e8f0;
  border-radius: 16rpx;
  padding: 20rpx;
  font-size: 26rpx;
  color: #1e293b;
  box-sizing: border-box;
}

.footer-bar-placeholder {
  height: 160rpx;
}

.footer-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 160rpx;
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  padding: 0 40rpx;
  box-sizing: border-box;
  z-index: 90;
}

.total-stats-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.stats-item {
  font-size: 24rpx;
  color: #64748b;
}

.highlight {
  font-size: 30rpx;
  font-weight: 700;
  color: #0f172a;
}

.submit-btn {
  flex: 1.2;
  height: 90rpx;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  border-radius: 45rpx;
  font-size: 30rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 20rpx rgba(16, 185, 129, 0.3);
}

.btn-disabled {
  background: #cbd5e1 !important;
  color: #94a3b8 !important;
  box-shadow: none !important;
}

.drawer-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(10px);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.drawer-content {
  width: 100%;
  height: 75vh;
  background-color: #ffffff;
  border-top-left-radius: 36rpx;
  border-top-right-radius: 36rpx;
  display: flex;
  flex-direction: column;
}

.drawer-header {
  padding: 30rpx 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #f1f5f9;
}

.drawer-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #0f172a;
}

.drawer-close-btn {
  font-size: 36rpx;
  color: #94a3b8;
  padding: 10rpx;
}

.drawer-search-bar {
  padding: 20rpx 40rpx;
  background-color: #ffffff;
  border-bottom: 1rpx solid #f1f5f9;
}

.drawer-search-inner {
  display: flex;
  align-items: center;
  background-color: #f1f5f9;
  border-radius: 16rpx;
  padding: 12rpx 20rpx;
}

.drawer-search-icon {
  width: 28rpx;
  height: 28rpx;
  margin-right: 12rpx;
  opacity: 0.5;
}

.drawer-search-input {
  flex: 1;
  font-size: 26rpx;
  color: #1f2937;
}

.drawer-list {
  flex: 1;
  height: 0;
  padding: 0 40rpx;
  box-sizing: border-box;
}

.picker-list-item {
  display: flex;
  align-items: center;
  padding: 30rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.picker-item-selected {
  background-color: #f0fdf4;
  margin-left: -40rpx;
  margin-right: -40rpx;
  padding-left: 40rpx;
  padding-right: 40rpx;
}

.picker-item-disabled {
  opacity: 0.5;
}

.picker-check-col {
  margin-right: 24rpx;
}

.custom-checkbox {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid #cbd5e1;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkbox-active {
  border-color: #10b981;
  background-color: #10b981;
}

.checkbox-tick {
  color: #ffffff;
  font-size: 24rpx;
  font-weight: bold;
}

.checkbox-disabled {
  background-color: #e2e8f0;
  border-color: #cbd5e1;
}

.picker-info-col {
  flex: 1;
}

.picker-mat-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 6rpx;
}

.picker-mat-spec {
  font-size: 22rpx;
  color: #64748b;
  margin-bottom: 6rpx;
}

.picker-mat-stock {
  font-size: 22rpx;
  color: #10b981;
}

.text-red {
  color: #ef4444 !important;
}

.drawer-empty {
  padding: 100rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #94a3b8;
}

.drawer-footer {
  padding: 30rpx 40rpx;
  border-top: 1rpx solid #f1f5f9;
  background-color: #ffffff;
}

.drawer-confirm-btn {
  height: 90rpx;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  border-radius: 45rpx;
  font-size: 30rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 20rpx rgba(16, 185, 129, 0.3);
}

.permission-state {
  padding: 120rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.permission-loading-text {
  font-size: 28rpx;
  color: #64748b;
}

.permission-card {
  width: 100%;
  background-color: #ffffff;
  border-radius: 28rpx;
  padding: 64rpx 40rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, 0.05);
}

.permission-icon {
  font-size: 72rpx;
  margin-bottom: 24rpx;
}

.permission-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 16rpx;
}

.permission-desc {
  font-size: 26rpx;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 40rpx;
}

.permission-back-btn {
  width: 320rpx;
  height: 84rpx;
  line-height: 84rpx;
  border-radius: 42rpx;
  background-color: #f1f5f9;
  color: #334155;
  font-size: 28rpx;
  font-weight: 600;
}

.permission-back-btn::after {
  border: none;
}
</style>
