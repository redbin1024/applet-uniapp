<script setup>
import { computed, reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getMaterialOverview, getMaterialPage } from '../../../../api/material.js'
import { DEFAULT_MATERIAL_FORBIDDEN_MSG, useMaterialPermission } from '../../../../composables/useMaterialPermission.js'
import { usePagination } from '../../../../composables/usePagination.js'
import { useShare } from '../../../../composables/useShare.js'
import { useSessionStore } from '../../../../stores/session.js'
import PageNavigation from '../../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const overview = reactive({
  totalStockValue: '0.00',
  materialTypeCount: 0,
  lowStockCount: 0,
  monthOutAmount: '0.00',
  monthInAmount: '0.00',
})
const categories = ref([])
const selectedCategory = ref('')
const searchKeyword = ref('')
const refreshing = ref(false)
const { canOperateMaterial, permissionError, checkPermission } = useMaterialPermission()

/** 将金额统一格式化为两位小数 */
function formatMoney(value) {
  const num = Number(value)
  return Number.isFinite(num) ? num.toFixed(2) : '0.00'
}

const { items, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => {
    const params = { pageNum, pageSize }
    const keyword = searchKeyword.value.trim()
    if (keyword) {
      if (/^[a-zA-Z0-9]+$/.test(keyword)) params.materialCode = keyword
      else params.materialName = keyword
    }
    if (selectedCategory.value === 'low') params.lowStock = true
    else if (selectedCategory.value) params.category = selectedCategory.value
    return getMaterialPage(params)
  },
  { pageSize: 10, key: 'materialId' },
)

const materialList = computed(() => items.value.map(item => ({
  ...item,
  costPriceText: formatMoney(item.costPrice),
})))

/** 拉取顶部库存总览看板数据 */
async function fetchOverview() {
  try {
    const data = await getMaterialOverview()
    overview.totalStockValue = formatMoney(data.totalStockValue)
    overview.materialTypeCount = data.materialTypeCount || 0
    overview.lowStockCount = data.lowStockCount || 0
    overview.monthOutAmount = formatMoney(data.monthOutAmount)
    overview.monthInAmount = formatMoney(data.monthInAmount)
  } catch (err) {
    console.error('[MaterialIndex] 获取看板失败:', err)
  }
}

/** 首次加载时拉取全量物料以提取分类筛选标签 */
async function loadCategoriesOnce() {
  if (categories.value.length > 0) return
  try {
    const { rows } = await getMaterialPage({ pageNum: 1, pageSize: 1000 })
    const unique = []
    for (const item of rows || []) {
      if (item.category && !unique.includes(item.category)) unique.push(item.category)
    }
    categories.value = unique
  } catch (err) {
    console.error('[MaterialIndex] 获取物料分类失败:', err)
  }
}

onShow(() => {
  checkPermission({ notifyOnConfigError: true })
  fetchOverview()
  refresh().then(loadCategoriesOnce)
})

/** 提交关键词搜索并刷新列表 */
function onSearchConfirm() {
  refresh()
}

/** 清空关键词并重新拉取物料列表 */
function onClearSearch() {
  searchKeyword.value = ''
  refresh()
}

/** 切换物料分类或低库存筛选标签 */
function onTabChange(category) {
  if (selectedCategory.value === category) return
  selectedCategory.value = category
  refresh()
}

/** 下拉刷新总览看板与物料列表 */
async function onPullRefresh() {
  refreshing.value = true
  try {
    await Promise.all([checkPermission({ notifyOnConfigError: true }), fetchOverview(), refresh()])
  } finally {
    refreshing.value = false
  }
}

/** 跳转到低库存预警页面 */
function goLowStockList() {
  uni.navigateTo({ url: '../lowStock/index' })
}

/** 跳转到出入库流水页面 */
function goRecordList() {
  uni.navigateTo({ url: '../record/index' })
}

/** 跳转到现场出库登记页面 */
function goStockOut() {
  if (!canOperateMaterial.value) {
    uni.showToast({ title: permissionError.value || DEFAULT_MATERIAL_FORBIDDEN_MSG, icon: 'none' })
    return
  }
  uni.navigateTo({ url: '../stockOut/index' })
}

/** 弹窗展示单条物料的档案与库存详情 */
function showMaterialDetail(material) {
  uni.showModal({
    title: material.materialName,
    content: [
      `物料编码: ${material.materialCode}`,
      `分类: ${material.category || '--'}`,
      `规格: ${material.spec || '--'}`,
      `品牌: ${material.brand || '--'}`,
      `安全库存: ${material.safetyStock || 0} ${material.unit}`,
      `当前库存: ${material.quantity} ${material.unit}`,
      `成本单价: ¥${material.costPriceText}`,
    ].join('\n'),
    showCancel: false,
    confirmText: '关闭',
    confirmColor: '#10b981',
  })
}
</script>

<template>
  <view class="material-page">
    <PageNavigation title="物料库存" back />

    <!-- 顶部看板区 -->
    <view class="stats-card-container">
      <view class="stats-row">
        <view class="stats-card main-stats">
          <view class="stats-label">库存总价值</view>
          <view class="stats-value">¥{{ overview.totalStockValue }}</view>
          <view class="stats-footer">共 {{ overview.materialTypeCount }} 种物料</view>
        </view>
        <view
          class="stats-card warn-stats"
          :class="{ active: overview.lowStockCount > 0 }"
          @tap="goLowStockList"
        >
          <view class="stats-label">低库存预警</view>
          <view class="stats-value-row">
            <view class="stats-value warn-text">{{ overview.lowStockCount }}</view>
            <view v-if="overview.lowStockCount > 0" class="warn-dot-pulse" />
          </view>
          <view class="stats-footer">点击查看明细</view>
        </view>
      </view>
      <view class="stats-row second-row">
        <view class="stats-card-mini">
          <text class="mini-label">本月出库金额</text>
          <text class="mini-value font-orange">¥{{ overview.monthOutAmount }}</text>
        </view>
        <view class="stats-card-mini">
          <text class="mini-label">本月入库金额</text>
          <text class="mini-value font-green">¥{{ overview.monthInAmount }}</text>
        </view>
      </view>
    </view>

    <!-- 搜索与分类 Tab -->
    <view class="sticky-header">
      <view class="search-bar-wrapper">
        <view class="search-input-box">
          <image
            class="search-icon"
            src="http://cdn.xiaodingdang1.com/2025/02/13/3c0f1227b93d45bf883579f8c5f8925d.png"
            mode="aspectFit"
          />
          <input
            v-model="searchKeyword"
            class="search-input"
            type="text"
            placeholder="搜索物料名称/编码"
            confirm-type="search"
            @confirm="onSearchConfirm"
          />
          <view v-if="searchKeyword" class="clear-icon" @tap="onClearSearch">✕</view>
        </view>
      </view>

      <scroll-view class="category-tabs" scroll-x scroll-with-animation>
        <view class="tab-item" :class="{ active: selectedCategory === '' }" @tap="onTabChange('')">全部</view>
        <view class="tab-item" :class="{ active: selectedCategory === 'low' }" @tap="onTabChange('low')">低于安全库存</view>
        <view
          v-for="cat in categories"
          :key="cat"
          class="tab-item"
          :class="{ active: selectedCategory === cat }"
          @tap="onTabChange(cat)"
        >{{ cat }}</view>
      </scroll-view>
    </view>

    <!-- 物料库存列表 -->
    <scroll-view
      class="material-list-scroll"
      scroll-y
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onPullRefresh"
      @scrolltolower="loadMore"
    >
      <view class="material-list">
        <view
          v-for="item in materialList"
          :key="item.materialId"
          class="material-card"
          :class="{ 'card-warn-border': item.lowStock }"
          @tap="showMaterialDetail(item)"
        >
          <view class="card-header">
            <view class="code-tag">{{ item.materialCode }}</view>
            <view v-if="item.lowStock" class="warn-badge">低于预警值</view>
          </view>
          <view class="card-body">
            <view class="material-name">{{ item.materialName }}</view>
            <view v-if="item.spec" class="spec-text">规格：{{ item.spec }}</view>
            <view v-if="item.brand || item.category" class="brand-text">
              <text v-if="item.category" class="meta-tag">{{ item.category }}</text>
              <text v-if="item.brand" class="meta-tag brand-tag">{{ item.brand }}</text>
            </view>
          </view>
          <view class="card-footer">
            <view class="price-section">
              <text class="price-label">成本单价：</text>
              <text class="price-val">¥{{ item.costPriceText }}</text>
            </view>
            <view class="stock-section">
              <view class="stock-num" :class="{ 'text-red font-bold': item.lowStock }">
                {{ item.quantity }} <text class="unit-text">{{ item.unit }}</text>
              </view>
              <view class="safety-text">安全库存: {{ item.safetyStock || 0 }}</view>
            </view>
          </view>
        </view>

        <view v-if="error && !loading" class="no-more" @tap="loadMore">
          <text>{{ error.message || '加载失败' }}，点击重试</text>
        </view>
        <view v-else-if="materialList.length === 0 && !loading" class="empty-box">
          <image
            class="empty-img"
            src="http://cdn.xiaodingdang1.com/2024/11/29/51a2818c5f7f43f3b10068cda58d9e90.png"
            mode="aspectFit"
          />
          <text class="empty-text">暂无相关物料库存信息</text>
        </view>
        <view v-if="loading" class="loading-more">
          <text class="loading-dot">加载中...</text>
        </view>
        <view v-if="!hasMore && materialList.length > 0 && !loading" class="no-more">
          <text>已经到底啦 ~</text>
        </view>
      </view>
    </scroll-view>

    <!-- 底部浮动操作按钮 -->
    <view class="action-bar-holder" />
    <view class="action-bar-wrapper">
      <view
        class="action-btn secondary-btn"
        :class="{ 'full-width-btn': !canOperateMaterial }"
        @tap="goRecordList"
      >
        <image
          class="btn-icon"
          src="http://cdn.xiaodingdang1.com/2025/06/23/ceaa09c459884bc6871319d99e21cafd.png"
          mode="aspectFit"
        />
        <text>出入库流水</text>
      </view>
      <view v-if="canOperateMaterial" class="action-btn primary-btn" @tap="goStockOut">
        <text class="plus-symbol">＋</text>
        <text>现场出库登记</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.material-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f9fc;
}

.stats-card-container {
  padding: 30rpx 30rpx 15rpx;
  background-color: #ffffff;
}

.stats-row {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.stats-card {
  flex: 1;
  border-radius: 24rpx;
  padding: 32rpx;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
  box-shadow: 0 8rpx 24rpx rgba(149, 157, 165, 0.1);
}

.main-stats {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
}

.warn-stats {
  background-color: #ffffff;
  border: 2rpx solid #f3f4f6;
  color: #1f2937;
}

.warn-stats.active {
  border-color: #fee2e2;
  background: linear-gradient(135deg, #fffefe 0%, #fff1f1 100%);
}

.stats-label {
  font-size: 24rpx;
  opacity: 0.85;
  margin-bottom: 12rpx;
}

.main-stats .stats-label {
  color: rgba(255, 255, 255, 0.9);
}

.stats-value {
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.2;
}

.stats-value-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.warn-text {
  color: #ef4444;
}

.stats-footer {
  font-size: 20rpx;
  margin-top: 16rpx;
  opacity: 0.7;
}

.main-stats .stats-footer {
  color: rgba(255, 255, 255, 0.8);
}

.warn-dot-pulse {
  width: 14rpx;
  height: 14rpx;
  background-color: #ef4444;
  border-radius: 50%;
  animation: pulse 1.6s infinite ease-in-out;
}

@keyframes pulse {
  0% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
  70% { transform: scale(1.1); box-shadow: 0 0 0 10rpx rgba(239, 68, 68, 0); }
  100% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}

.second-row {
  gap: 20rpx;
  margin-bottom: 0;
}

.stats-card-mini {
  flex: 1;
  background-color: #f8fafc;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-sizing: border-box;
}

.mini-label {
  font-size: 22rpx;
  color: #64748b;
}

.mini-value {
  font-size: 28rpx;
  font-weight: 600;
}

.font-orange { color: #f97316; }
.font-green { color: #10b981; }

.sticky-header {
  background-color: #ffffff;
  padding-bottom: 10rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.02);
}

.search-bar-wrapper {
  padding: 15rpx 30rpx;
}

.search-input-box {
  display: flex;
  align-items: center;
  background-color: #f1f5f9;
  border-radius: 20rpx;
  padding: 16rpx 24rpx;
}

.search-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 16rpx;
  opacity: 0.6;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  color: #1e293b;
}

.clear-icon {
  width: 36rpx;
  height: 36rpx;
  background-color: #cbd5e1;
  color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20rpx;
  margin-left: 10rpx;
}

.category-tabs {
  white-space: nowrap;
  padding: 10rpx 30rpx 20rpx;
  box-sizing: border-box;
}

.tab-item {
  display: inline-block;
  padding: 12rpx 32rpx;
  font-size: 26rpx;
  color: #64748b;
  background-color: #f8fafc;
  border-radius: 30rpx;
  margin-right: 16rpx;
  border: 1rpx solid transparent;
}

.tab-item.active {
  color: #10b981;
  background-color: #ecfdf5;
  border-color: rgba(16, 185, 129, 0.2);
  font-weight: 600;
}

.material-list-scroll {
  flex: 1;
  height: 0;
  box-sizing: border-box;
}

.material-list {
  padding: 20rpx 30rpx;
}

.material-card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(149, 157, 165, 0.05);
  border: 2rpx solid transparent;
}

.material-card:active {
  transform: scale(0.98);
  opacity: 0.95;
}

.card-warn-border {
  border-color: #fca5a5;
  background: linear-gradient(180deg, #ffffff 0%, #fffcfc 100%);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.code-tag {
  font-size: 20rpx;
  color: #94a3b8;
  background-color: #f1f5f9;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  font-family: monospace;
}

.warn-badge {
  font-size: 18rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  padding: 4rpx 12rpx;
  border-radius: 30rpx;
  font-weight: 500;
  box-shadow: 0 4rpx 10rpx rgba(239, 68, 68, 0.2);
}

.material-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 12rpx;
  line-height: 1.4;
}

.spec-text {
  font-size: 24rpx;
  color: #64748b;
  margin-bottom: 16rpx;
}

.brand-text {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.meta-tag {
  font-size: 20rpx;
  color: #0284c7;
  background-color: #e0f2fe;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
}

.brand-tag {
  color: #7c3aed;
  background-color: #f5f3ff;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  border-top: 1rpx solid #f1f5f9;
  padding-top: 20rpx;
}

.price-section {
  display: flex;
  flex-direction: column;
}

.price-label {
  font-size: 20rpx;
  color: #94a3b8;
  margin-bottom: 4rpx;
}

.price-val {
  font-size: 28rpx;
  font-weight: 600;
  color: #475569;
}

.stock-section {
  text-align: right;
}

.stock-num {
  font-size: 40rpx;
  font-weight: 700;
  color: #0f172a;
}

.unit-text {
  font-size: 24rpx;
  font-weight: normal;
  color: #64748b;
  margin-left: 4rpx;
}

.text-red { color: #ef4444; }
.font-bold { font-weight: 800; }

.safety-text {
  font-size: 18rpx;
  color: #94a3b8;
  margin-top: 4rpx;
}

.empty-box {
  padding: 100rpx 0;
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
  color: #94a3b8;
}

.loading-more,
.no-more {
  text-align: center;
  padding: 30rpx 0;
  font-size: 24rpx;
  color: #94a3b8;
}

.action-bar-holder {
  height: 140rpx;
  flex-shrink: 0;
}

.action-bar-wrapper {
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
  gap: 20rpx;
  z-index: 100;
}

.action-btn {
  height: 90rpx;
  border-radius: 45rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 600;
  box-sizing: border-box;
}

.action-btn:active {
  transform: scale(0.96);
  opacity: 0.9;
}

.secondary-btn {
  flex: 4.5;
  background-color: #f1f5f9;
  color: #475569;
  gap: 10rpx;
}

.secondary-btn.full-width-btn {
  flex: 1;
}

.btn-icon {
  width: 32rpx;
  height: 32rpx;
}

.primary-btn {
  flex: 5.5;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: #ffffff;
  box-shadow: 0 8rpx 20rpx rgba(16, 185, 129, 0.3);
  gap: 6rpx;
}

.plus-symbol {
  font-size: 36rpx;
  font-weight: bold;
  line-height: 1;
}
</style>
