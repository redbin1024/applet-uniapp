<script setup>
import { shallowRef } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getLowStockMaterials } from '../../../../api/material.js'
import { DEFAULT_MATERIAL_FORBIDDEN_MSG, useMaterialPermission } from '../../../../composables/useMaterialPermission.js'
import { useShare } from '../../../../composables/useShare.js'
import { useTask } from '../../../../composables/useTask.js'
import { useSessionStore } from '../../../../stores/session.js'
import PageNavigation from '../../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const warnList = shallowRef([])
const { canOperateMaterial, permissionError, checkPermission } = useMaterialPermission()

/** 拉取低库存预警物料列表 */
const { pending: loading, run: fetchLowStockList } = useTask(async () => {
  warnList.value = await getLowStockMaterials()
})

onShow(() => {
  checkPermission({ notifyOnConfigError: true })
  fetchLowStockList()
})

/** 弹窗展示指定低库存物料的缺料备货建议 */
function showSuggest(item) {
  uni.showModal({
    title: '缺料备货建议',
    content: `物料【${item.materialName}】当前可用库存为 ${item.quantity} ${item.unit}，已严重低于设定的安全库存 ${item.safetyStock} ${item.unit}。\n\n建议您：\n1. 联系库管人员登录电脑端后台采购补货。\n2. 在日常出库使用中注意按需领用。`,
    showCancel: false,
    confirmText: '我知道了',
    confirmColor: '#fa5252',
  })
}

/** 跳转到出库登记页面 */
function goStockOut() {
  if (!canOperateMaterial.value) {
    uni.showToast({ title: permissionError.value || DEFAULT_MATERIAL_FORBIDDEN_MSG, icon: 'none' })
    return
  }
  uni.navigateTo({ url: '../stockOut/index' })
}
</script>

<template>
  <view class="low-stock-page">
    <PageNavigation title="库存预警" back />

    <view class="alert-banner">
      <view class="alert-icon-box">⚠️</view>
      <view class="alert-text-box">
        <view class="alert-title">低库存红色预警</view>
        <view class="alert-desc">以下物料当前可用库存已低于安全备货线，请避免过量领用，并及时在后台发起补货申请。</view>
      </view>
    </view>

    <scroll-view class="warn-list-scroll" scroll-y>
      <view class="warn-list">
        <view
          v-for="item in warnList"
          :key="item.materialId"
          class="warn-card"
          @tap="showSuggest(item)"
        >
          <view class="card-header">
            <view class="mat-code">编码: {{ item.materialCode }}</view>
            <view class="status-dot-pulse" />
          </view>
          <view class="card-body">
            <view class="mat-name">{{ item.materialName }}</view>
            <view v-if="item.spec || item.category" class="mat-desc">
              <text class="meta-tag">{{ item.category || '未分类' }}</text>
              <text v-if="item.spec" class="meta-tag spec-tag">{{ item.spec }}</text>
            </view>
          </view>
          <view class="card-footer">
            <view class="stock-compare">
              <view class="stock-val text-red">
                <text class="stock-num">{{ item.quantity }}</text>
                <text class="stock-unit">{{ item.unit }}</text>
              </view>
              <view class="arrow-indicator">→</view>
              <view class="stock-val safety-val">
                <text class="stock-num">{{ item.safetyStock }}</text>
                <text class="stock-unit">{{ item.unit }}</text>
              </view>
            </view>
            <view class="labels-box">
              <text class="label-red">当前库存</text>
              <text class="label-gray">安全水位</text>
            </view>
          </view>
        </view>

        <view v-if="warnList.length === 0 && !loading" class="empty-box">
          <image
            class="empty-img"
            src="http://cdn.xiaodingdang1.com/2024/11/29/51a2818c5f7f43f3b10068cda58d9e90.png"
            mode="aspectFit"
          />
          <text class="empty-text">当前无库存预警物料，状态良好</text>
        </view>

        <view v-if="loading" class="loading-more">
          <text>加载中...</text>
        </view>
      </view>
    </scroll-view>

    <view v-if="canOperateMaterial" class="footer-btn-holder" />
    <view v-if="canOperateMaterial" class="footer-action-wrapper">
      <button class="action-btn" @tap="goStockOut">前往出库登记页</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.low-stock-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f9fc;
}

.alert-banner {
  margin: 30rpx;
  background: linear-gradient(135deg, #fff5f5 0%, #ffe3e3 100%);
  border: 1rpx solid #ffa8a8;
  border-radius: 24rpx;
  padding: 30rpx;
  display: flex;
  gap: 20rpx;
  box-sizing: border-box;
  box-shadow: 0 4rpx 12rpx rgba(255, 107, 107, 0.05);
}

.alert-icon-box {
  font-size: 36rpx;
  line-height: 1.2;
}

.alert-text-box {
  flex: 1;
}

.alert-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #e03131;
  margin-bottom: 6rpx;
}

.alert-desc {
  font-size: 22rpx;
  color: #c92a2a;
  line-height: 1.4;
}

.warn-list-scroll {
  flex: 1;
  height: 0;
}

.warn-list {
  padding: 0 30rpx;
  box-sizing: border-box;
}

.warn-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  border: 2rpx solid #ffc9c9;
  box-shadow: 0 8rpx 20rpx rgba(250, 82, 82, 0.03);
  box-sizing: border-box;
}

.warn-card:active {
  transform: scale(0.99);
  opacity: 0.95;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.mat-code {
  font-size: 20rpx;
  color: #adb5bd;
  font-family: monospace;
}

.status-dot-pulse {
  width: 12rpx;
  height: 12rpx;
  background-color: #fa5252;
  border-radius: 50%;
  animation: pulse-red 1.5s infinite ease-in-out;
}

@keyframes pulse-red {
  0% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(250, 82, 82, 0.7); }
  70% { transform: scale(1.1); box-shadow: 0 0 0 8rpx rgba(250, 82, 82, 0); }
  100% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(250, 82, 82, 0); }
}

.mat-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #212529;
  margin-bottom: 12rpx;
}

.mat-desc {
  display: flex;
  gap: 12rpx;
  margin-bottom: 30rpx;
}

.meta-tag {
  font-size: 20rpx;
  color: #fa5252;
  background-color: #fff5f5;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
}

.spec-tag {
  color: #495057;
  background-color: #e9ecef;
}

.card-footer {
  border-top: 1rpx solid #f1f3f5;
  padding-top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.stock-compare {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.stock-val {
  display: flex;
  align-items: baseline;
}

.stock-num {
  font-size: 40rpx;
  font-weight: 800;
}

.stock-unit {
  font-size: 24rpx;
  font-weight: 600;
  margin-left: 4rpx;
}

.text-red { color: #fa5252; }

.arrow-indicator {
  font-size: 32rpx;
  color: #dee2e6;
  font-weight: bold;
}

.safety-val { color: #868e96; }

.labels-box {
  display: flex;
  gap: 72rpx;
  font-size: 18rpx;
  color: #adb5bd;
  padding-left: 4rpx;
}

.label-red { color: #fa5252; }
.label-gray { color: #868e96; }

.empty-box {
  padding: 120rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.empty-img {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 24rpx;
  opacity: 0.6;
}

.empty-text {
  font-size: 26rpx;
  color: #adb5bd;
}

.loading-more {
  text-align: center;
  padding: 30rpx 0;
  font-size: 24rpx;
  color: #adb5bd;
}

.footer-btn-holder {
  height: 140rpx;
  flex-shrink: 0;
}

.footer-action-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 140rpx;
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  padding: 0 40rpx;
  box-sizing: border-box;
  z-index: 90;
}

.action-btn {
  width: 100%;
  height: 90rpx;
  background: linear-gradient(135deg, #fa5252 0%, #e03131 100%);
  color: #ffffff;
  border-radius: 45rpx;
  font-size: 30rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 20rpx rgba(250, 82, 82, 0.3);
}

.action-btn:active {
  transform: scale(0.98);
  opacity: 0.95;
}
</style>
