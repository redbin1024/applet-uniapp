<template>
  <view class="page-container">
    <!-- 自定义头部 -->
    <view class="n-header">
      <view class="n-header-left" @tap="goBack">
        <view class="n-back-btn">
          <image
            src="http://cdn.xiaodingdang1.com/2025/03/11/7a377e47563f4df6b72b9b6111e1e90f.png"
            mode="aspectFit"
            class="n-back-icon"
          />
        </view>
        <text class="n-header-title">护理中心</text>
      </view>
    </view>

    <!-- 搜索栏 -->
    <view class="n-search-wrap">
      <view class="n-search-box">
        <image
          src="http://cdn.xiaodingdang1.com/2025/02/13/3c0f1227b93d45bf883579f8c5f8925d.png"
          mode="aspectFit"
          class="n-search-icon"
        />
        <input
          v-model="momName"
          type="text"
          class="n-search-input"
          placeholder="搜索客户姓名"
          placeholder-class="n-search-ph"
          @input="handleSearchInput"
        />
      </view>
    </view>

    <!-- 统计概览卡片 -->
    <view class="n-stats-wrap">
      <view class="n-stats-card">
        <view class="n-stat-item">
          <image
            src="http://cdn.xiaodingdang1.com/2025/06/23/454e8c53feed4b84a38a5639efb04408.png"
            mode="aspectFit"
            class="n-stat-icon"
          />
          <view class="n-stat-num">{{ topInfo.momNumber || 0 }}</view>
          <view class="n-stat-label">宝妈人数</view>
        </view>
        <view class="n-stat-sep"></view>
        <view class="n-stat-item">
          <image
            src="http://cdn.xiaodingdang1.com/2025/06/23/6c6479dd405448818d10a0549f7ea262.png"
            mode="aspectFit"
            class="n-stat-icon"
          />
          <view class="n-stat-num">{{ topInfo.babyNumber || 0 }}</view>
          <view class="n-stat-label">宝宝人数</view>
        </view>
        <view class="n-stat-sep"></view>
        <view class="n-stat-item">
          <image
            src="http://cdn.xiaodingdang1.com/2025/06/23/ceaa09c459884bc6871319d99e21cafd.png"
            mode="aspectFit"
            class="n-stat-icon"
          />
          <view class="n-stat-num n-num-warn">{{ topInfo.exceptionNumber || 0 }}</view>
          <view class="n-stat-label">异常</view>
        </view>
        <view class="n-stat-sep"></view>
        <view class="n-stat-item">
          <image
            src="http://cdn.xiaodingdang1.com/2025/06/23/8085e59777324fe9ae22b488f1352bb8.png"
            mode="aspectFit"
            class="n-stat-icon"
          />
          <view class="n-stat-num n-num-ok">{{ topInfo.normalNumber || 0 }}</view>
          <view class="n-stat-label">正常</view>
        </view>
      </view>
    </view>

    <!-- 在院客户列表 -->
    <view class="n-list-wrap">
      <view class="n-section-header">
        <text class="n-section-title">在院客户</text>
        <text class="n-section-count">共 {{ nurseList.length }} 位</text>
      </view>

      <view v-if="nurseList.length === 0" class="n-empty">
        <view class="n-empty-icon">🏥</view>
        <view class="n-empty-text">暂无在院客户</view>
      </view>

      <view v-else class="n-grid">
        <view
          v-for="(item, index) in nurseList"
          :key="item.customerId || index"
          class="n-card"
          :class="index % 2 === 0 ? 'n-card-green' : 'n-card-blue'"
          @tap="openCustomerMenu(item)"
        >
          <view class="n-card-room-tag">{{ item.roomNumber }}</view>

          <view class="n-card-info">
            <view class="n-card-name">{{ item.customerName }}</view>
            <view class="n-card-date">{{ item.startDate }}~{{ item.endDate }}</view>
          </view>

          <view class="n-card-icons">
            <image
              src="http://cdn.xiaodingdang1.com/2025/06/23/a75df4c06fb34ea0ada2826e85143c9d.png"
              mode="aspectFit"
              class="n-card-icon-img"
            />
            <image
              v-if="Number(item.babyCount) > 0"
              src="http://cdn.xiaodingdang1.com/2025/03/10/2a6b038fa446456d9b8138a6d6b3158f.png"
              mode="aspectFit"
              class="n-card-icon-img"
            />
          </view>

          <view class="n-card-decor"></view>
        </view>
      </view>
    </view>

    <!-- 护理操作菜单组件 -->
    <CustomMenu
      :show="showCustomMenu"
      :customer-info="selectedCustomer"
      port-type="0"
      @close="hideCustomMenu"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fetchCareTopInfo, fetchNurseList, keepRawId } from '../../api.js'
import { useShare } from '../../../../composables/useShare.js'
import CustomMenu from '../../../../ui/CustomMenu.vue'

useShare()

const topInfo = ref({})
const nurseList = ref([])
const momName = ref('')
const showCustomMenu = ref(false)
const selectedCustomer = ref({})

/**
 * 加载护理端在院宝妈列表。
 *
 * @returns {Promise<void>}
 */
async function loadNurseList() {
  try {
    const data = await fetchNurseList({ momName: momName.value })
    nurseList.value = Array.isArray(data) ? data : []
  } catch (err) {
    uni.showToast({ title: err?.message || '获取护理列表失败', icon: 'none' })
  }
}

/**
 * 加载护理端头部统计指标。
 *
 * @returns {Promise<void>}
 */
async function loadCareTopInfo() {
  try {
    const data = await fetchCareTopInfo()
    topInfo.value = data || {}
  } catch (err) {
    uni.showToast({ title: err?.message || '获取统计信息失败', icon: 'none' })
  }
}

/**
 * 处理客户姓名搜索输入并即时刷新列表。
 *
 * @param {any} e 输入事件对象
 * @returns {void}
 */
function handleSearchInput(e) {
  momName.value = e?.detail?.value ?? ''
  loadNurseList()
}

/**
 * 点击在院客户卡片打开快捷操作菜单。
 *
 * @param {Record<string, any>} item 客户数据项
 * @returns {void}
 */
function openCustomerMenu(item) {
  selectedCustomer.value = {
    customerId: keepRawId(item.customerId),
    customerName: item.customerName || '',
    endDate: item.endDate || '',
  }
  showCustomMenu.value = true
}

/**
 * 关闭底部客户快捷操作菜单。
 *
 * @returns {void}
 */
function hideCustomMenu() {
  showCustomMenu.value = false
  selectedCustomer.value = {}
}

/**
 * 返回上一页。
 *
 * @returns {void}
 */
function goBack() {
  uni.navigateBack({ delta: 1 })
}

onShow(() => {
  loadNurseList()
  loadCareTopInfo()
})
</script>

<style scoped lang="scss">
.page-container {
  min-height: 100vh;
  background: linear-gradient(160deg, #f0f4ff 0%, #e8f5f0 50%, #f8fafc 100%);
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding-bottom: 40rpx;
}

.n-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 100rpx 40rpx 28rpx;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(24px);
  position: sticky;
  top: 0;
  z-index: 100;
}

.n-header-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.n-back-btn {
  width: 64rpx;
  height: 64rpx;
  background: #f1f5f9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.n-back-icon {
  width: 18rpx;
  height: 32rpx;
}

.n-header-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #1e293b;
  letter-spacing: 1rpx;
}

.n-search-wrap {
  padding: 20rpx 36rpx 16rpx;
}

.n-search-box {
  display: flex;
  align-items: center;
  background: #ffffff;
  border-radius: 100rpx;
  padding: 14rpx 32rpx;
  gap: 18rpx;
  box-shadow: 0 4rpx 16rpx rgba(37, 99, 235, 0.07);
}

.n-search-icon {
  width: 30rpx;
  height: 30rpx;
  opacity: 0.45;
  flex-shrink: 0;
}

.n-search-ph {
  color: #b0bec5;
  font-size: 28rpx;
}

.n-search-input {
  flex: 1;
  height: 52rpx;
  line-height: 52rpx;
  font-size: 28rpx;
  color: #1e293b;
}

.n-stats-wrap {
  padding: 16rpx 36rpx 20rpx;
}

.n-stats-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 36rpx 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-shadow: 0 8rpx 32rpx rgba(37, 99, 235, 0.09);
}

.n-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  flex: 1;
}

.n-stat-icon {
  width: 56rpx;
  height: 56rpx;
}

.n-stat-num {
  font-size: 44rpx;
  font-weight: bold;
  color: #1e293b;
  line-height: 1;
}

.n-num-warn {
  color: #ef4444;
}

.n-num-ok {
  color: #10b981;
}

.n-stat-label {
  font-size: 22rpx;
  color: #94a3b8;
  font-weight: 500;
}

.n-stat-sep {
  width: 2rpx;
  height: 64rpx;
  background: #e2e8f0;
  flex-shrink: 0;
}

.n-list-wrap {
  padding: 8rpx 36rpx;
  flex: 1;
}

.n-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.n-section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #1e293b;
}

.n-section-count {
  font-size: 24rpx;
  color: #94a3b8;
}

.n-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 0;
  gap: 20rpx;
}

.n-empty-icon {
  font-size: 80rpx;
  opacity: 0.4;
}

.n-empty-text {
  font-size: 28rpx;
  color: #94a3b8;
}

.n-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22rpx;
}

.n-card {
  border-radius: 24rpx;
  padding: 20rpx 18rpx 18rpx;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
  min-height: 200rpx;
  box-sizing: border-box;
}

.n-card-decor {
  position: absolute;
  top: -24rpx;
  right: -24rpx;
  width: 90rpx;
  height: 90rpx;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 50%;
  pointer-events: none;
}

.n-card-green {
  background: linear-gradient(145deg, #059669, #34d399);
}

.n-card-blue {
  background: linear-gradient(145deg, #2563eb, #60a5fa);
}

.n-card-room-tag {
  display: inline-block;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 100rpx;
  padding: 4rpx 18rpx;
  font-size: 26rpx;
  font-weight: bold;
  color: #ffffff;
  align-self: flex-start;
}

.n-card-info {
  flex: 1;
}

.n-card-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.n-card-date {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.5;
}

.n-card-icons {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.n-card-icon-img {
  width: 46rpx;
  height: 46rpx;
}
</style>
