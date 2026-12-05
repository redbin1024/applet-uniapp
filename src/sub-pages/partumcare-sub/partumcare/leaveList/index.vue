<template>
  <view class="main">
    <!-- 顶部搜索 + 筛选按钮 -->
    <view class="search-header">
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input
          v-model="keyword"
          class="search-input"
          placeholder="搜索产康师姓名"
          confirm-type="search"
          @confirm="handleSearch"
          @blur="handleSearch"
        />
        <text v-if="keyword" class="clear-btn" @tap="handleClear">×</text>
      </view>
      <view class="filter-trigger" @tap="openFilter">筛选</view>
    </view>

    <!-- 列表 -->
    <view class="list-container">
      <template v-if="list.length > 0">
        <view v-for="item in list" :key="item.id || item.createTime" class="list-item">
          <view class="item-header">
            <view
              class="category-pill"
              :style="{ color: item.categoryColor, borderColor: item.categoryColor }"
            >
              {{ item.categoryName }}
            </view>
          </view>
          <view class="item-content">
            <view class="item-row">
              <text class="label">开始时间：</text>
              <text class="value">{{ item.startTime || '--' }}</text>
            </view>
            <view class="item-row">
              <text class="label">结束时间：</text>
              <text class="value">{{ item.endTime || '--' }}</text>
            </view>
            <view class="item-reason">
              <text class="label">事由：</text>
              <text class="value">{{ item.reason || '--' }}</text>
            </view>
            <view class="item-reason">
              <text class="label">请假人：</text>
              <text class="value">{{ item.therapistName || '--' }}</text>
            </view>
          </view>
          <view class="item-footer">
            <text class="create-time">申请时间：{{ item.createTime || '--' }}</text>
          </view>
        </view>
      </template>
      <view v-else-if="!loading" class="empty-state">
        <text>暂无数据</text>
      </view>
    </view>

    <view class="bottom-spacer"></view>

    <view class="btn-container">
      <view class="add-btn" @tap="goToAsk">申请请假</view>
    </view>

    <!-- 右侧筛选抽屉 -->
    <view v-if="showFilter" class="drawer-mask" @tap="closeFilter">
      <view class="filter-drawer" @tap.stop>
        <view class="filter-scroll">
          <view class="filter-section">
            <view class="filter-title">请假时间</view>
            <view class="date-range">
              <picker
                mode="date"
                :value="filterStartDate"
                class="date-picker"
                @change="handleFilterStartChange"
              >
                <view class="date-input" :class="{ placeholder: !filterStartTime }">
                  {{ filterStartTime || '开始时间' }}
                </view>
              </picker>
              <text class="separator">-</text>
              <picker
                mode="date"
                :value="filterEndDate"
                class="date-picker"
                @change="handleFilterEndChange"
              >
                <view class="date-input" :class="{ placeholder: !filterEndTime }">
                  {{ filterEndTime || '结束时间' }}
                </view>
              </picker>
            </view>
          </view>

          <view class="filter-section">
            <view class="filter-title">请假类型</view>
            <view class="category-tags">
              <view
                class="tag"
                :class="{ active: filterCategory === '' }"
                @tap="selectCategory('')"
              >
                全部
              </view>
              <view
                v-for="cat in categoryList"
                :key="cat"
                class="tag"
                :class="{ active: filterCategory === cat }"
                @tap="selectCategory(cat)"
              >
                {{ cat }}
              </view>
            </view>
          </view>
        </view>

        <view class="filter-footer">
          <view class="filter-btn reset-btn" @tap="resetFilter">重置</view>
          <view class="filter-btn confirm-btn" @tap="confirmFilter">确定</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fetchCkLeaveMyList } from '../../api.js'

const categoryList = ['事假', '病假', '调休', '年假', '其他']

const keyword = ref('')
const list = ref([])
const loading = ref(false)

const showFilter = ref(false)
const filterStartTime = ref('')
const filterEndTime = ref('')
const filterCategory = ref('')

const appliedStartTime = ref('')
const appliedEndTime = ref('')
const appliedCategory = ref('')

const filterStartDate = computed(() => (filterStartTime.value ? filterStartTime.value.slice(0, 10) : ''))
const filterEndDate = computed(() => (filterEndTime.value ? filterEndTime.value.slice(0, 10) : ''))

/**
 * 获取请假类型对应的主题色。
 *
 * @param {string} category 请假类型名称
 * @returns {string} 颜色十六进制值
 */
function getCategoryColor(category) {
  const map = {
    事假: '#ff976a',
    病假: '#ee0a24',
    年假: '#07c160',
    调休: '#1989fa',
    其他: '#969799',
  }
  return map[category] || '#1989fa'
}

/**
 * 加载当前产康师的请假记录列表。
 */
async function loadList() {
  if (loading.value) return
  loading.value = true
  const params = {}
  if (keyword.value) params.therapistName = keyword.value
  if (appliedStartTime.value) params.startTimeBegin = appliedStartTime.value
  if (appliedEndTime.value) params.startTimeEnd = appliedEndTime.value
  if (appliedCategory.value) params.leaveCategory = appliedCategory.value

  try {
    const res = await fetchCkLeaveMyList(params)
    const records = Array.isArray(res.data) ? res.data : res.rows || []
    list.value = records.map((item) => ({
      ...item,
      categoryName: item.leaveCategory || '请假',
      categoryColor: getCategoryColor(item.leaveCategory),
      startTime: item.startTime || item.startDate,
      endTime: item.endTime || item.endDate,
      reason: item.reason || item.leaveReason,
    }))
  } catch (err) {
    uni.showToast({ title: err.message || '获取列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/**
 * 触发关键字搜索。
 */
function handleSearch() {
  loadList()
}

/**
 * 清空搜索关键字并刷新列表。
 */
function handleClear() {
  keyword.value = ''
  loadList()
}

/**
 * 打开右侧筛选抽屉并同步已生效的筛选条件。
 */
function openFilter() {
  filterStartTime.value = appliedStartTime.value
  filterEndTime.value = appliedEndTime.value
  filterCategory.value = appliedCategory.value
  showFilter.value = true
}

/**
 * 关闭右侧筛选抽屉。
 */
function closeFilter() {
  showFilter.value = false
}

/**
 * 筛选开始日期变更（自动补全 00:00:00）。
 *
 * @param {any} e picker change 事件
 */
function handleFilterStartChange(e) {
  filterStartTime.value = `${e.detail.value} 00:00:00`
}

/**
 * 筛选结束日期变更（自动补全 23:59:59）。
 *
 * @param {any} e picker change 事件
 */
function handleFilterEndChange(e) {
  filterEndTime.value = `${e.detail.value} 23:59:59`
}

/**
 * 选择筛选抽屉中的请假类型。
 *
 * @param {string} name 请假类型名称
 */
function selectCategory(name) {
  filterCategory.value = name
}

/**
 * 重置筛选抽屉中的临时筛选条件。
 */
function resetFilter() {
  filterStartTime.value = ''
  filterEndTime.value = ''
  filterCategory.value = ''
}

/**
 * 应用筛选条件并重新加载列表。
 */
function confirmFilter() {
  appliedStartTime.value = filterStartTime.value
  appliedEndTime.value = filterEndTime.value
  appliedCategory.value = filterCategory.value
  showFilter.value = false
  loadList()
}

/**
 * 跳转至产康师请假申请页面。
 */
function goToAsk() {
  uni.navigateTo({ url: '/sub-pages/partumcare-sub/partumcare/leaveAsk/index' })
}

onShow(() => {
  loadList()
})
</script>

<style scoped lang="scss">
.main {
  background: #f1f3f5;
  min-height: 100vh;
  box-sizing: border-box;
}
.search-header {
  display: flex;
  align-items: center;
  background: #ffffff;
  padding: 16rpx 24rpx;
  gap: 16rpx;
}
.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f7f8fa;
  border-radius: 999rpx;
  padding: 12rpx 24rpx;
}
.search-icon {
  font-size: 26rpx;
  margin-right: 12rpx;
}
.search-input {
  flex: 1;
  height: 44rpx;
  line-height: 44rpx;
  font-size: 28rpx;
  color: #333;
}
.clear-btn {
  font-size: 34rpx;
  color: #999;
  padding: 0 8rpx;
}
.filter-trigger {
  padding: 0 16rpx;
  color: #3f6fff;
  font-size: 28rpx;
  font-weight: 500;
}
.list-container {
  padding: 24rpx;
}
.list-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}
.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}
.category-pill {
  font-size: 24rpx;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  border: 1rpx solid currentColor;
}
.item-content {
  margin-bottom: 20rpx;
}
.item-row,
.item-reason {
  display: flex;
  margin-bottom: 12rpx;
  font-size: 28rpx;
}
.label {
  color: #999;
  width: 150rpx;
  flex-shrink: 0;
}
.value {
  color: #333;
  flex: 1;
}
.item-footer {
  display: flex;
  justify-content: flex-end;
  font-size: 24rpx;
  color: #999;
}
.empty-state {
  display: flex;
  justify-content: center;
  padding-top: 120rpx;
  color: #999;
  font-size: 28rpx;
}
.bottom-spacer {
  height: 140rpx;
}
.btn-container {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 20rpx 24rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-sizing: border-box;
  z-index: 50;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}
.add-btn {
  background: #3f6fff;
  color: #fff;
  font-size: 32rpx;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: 44rpx;
  width: 100%;
}
.drawer-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 200;
  display: flex;
  justify-content: flex-end;
}
.filter-drawer {
  width: 85%;
  height: 100%;
  background: #fff;
  display: flex;
  flex-direction: column;
}
.filter-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 36rpx 30rpx;
}
.filter-section {
  margin-bottom: 40rpx;
}
.filter-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 24rpx;
}
.date-range {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.date-picker {
  flex: 1;
}
.date-input {
  background: #f7f8fa;
  height: 68rpx;
  line-height: 68rpx;
  text-align: center;
  border-radius: 8rpx;
  font-size: 24rpx;
  color: #333;
  padding: 0 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.date-input.placeholder {
  color: #999;
}
.separator {
  margin: 0 16rpx;
  color: #999;
}
.category-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}
.tag {
  padding: 12rpx 30rpx;
  background: #f7f8fa;
  border-radius: 32rpx;
  font-size: 26rpx;
  color: #666;
}
.tag.active {
  background: #e8f0ff;
  color: #3f6fff;
  font-weight: 500;
}
.filter-footer {
  padding: 24rpx 30rpx calc(28rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);
  display: flex;
  gap: 24rpx;
}
.filter-btn {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: 500;
  text-align: center;
}
.reset-btn {
  background: #f5f6f8;
  color: #666;
}
.confirm-btn {
  background: linear-gradient(135deg, #3f6fff 0%, #2a54de 100%);
  color: #fff;
  box-shadow: 0 4rpx 12rpx rgba(63, 111, 255, 0.3);
}
</style>
