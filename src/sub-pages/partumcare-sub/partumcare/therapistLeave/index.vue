<template>
  <view class="page-root">
    <!-- 顶部搜索栏 -->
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

    <view class="containerss">
      <view class="list">
        <view v-for="(item, index) in list" :key="item.id || index" class="item">
          <view class="header">
            <view class="left">
              <text class="name">{{ item.therapistName || item.createBy || '产康师' }}</text>
              <text class="cat-tag">{{ item.leaveCategory }}</text>
            </view>
            <text class="time">{{ item.createTime || '--' }}</text>
          </view>

          <view class="content">
            <view class="row">
              <text class="label">开始时间：</text>
              <text class="value">{{ item.startTime || '--' }}</text>
            </view>
            <view class="row">
              <text class="label">结束时间：</text>
              <text class="value">{{ item.endTime || '--' }}</text>
            </view>
            <view v-if="item.reason" class="row">
              <text class="label">请假事由：</text>
              <text class="value reason">{{ item.reason || '--' }}</text>
            </view>
          </view>

          <view v-if="item.statusName" class="footer">
            <text class="status">{{ item.statusName }}</text>
          </view>
        </view>

        <view v-if="list.length === 0 && !loading" class="empty">
          <view>暂无请假记录</view>
        </view>
        <view v-if="!hasMore && list.length > 0" class="no-more">没有更多了</view>
      </view>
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
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import { fetchCkLeavePage } from '../../api.js'

const categoryList = ['事假', '病假', '调休', '年假', '其他']

const list = ref([])
const pageNum = ref(1)
const pageSize = 10
const hasMore = ref(true)
const loading = ref(false)

const keyword = ref('')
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
 * 分页加载管理端全部产康师请假记录。
 *
 * @param {boolean} [refresh=false] 是否从第一页重新加载
 */
async function loadList(refresh = false) {
  if (loading.value) return
  loading.value = true

  const params = { pageNum: pageNum.value, pageSize }
  if (keyword.value) params.therapistName = keyword.value
  if (appliedStartTime.value) params.startTimeBegin = appliedStartTime.value
  if (appliedEndTime.value) params.endTimeEnd = appliedEndTime.value
  if (appliedCategory.value) params.leaveCategory = appliedCategory.value

  try {
    const res = await fetchCkLeavePage(params)
    const records = res.rows || []
    hasMore.value = records.length >= pageSize
    list.value = pageNum.value === 1 || refresh ? records : list.value.concat(records)
  } catch (err) {
    uni.showToast({ title: err.message || '获取列表失败', icon: 'none' })
  } finally {
    loading.value = false
    uni.stopPullDownRefresh()
  }
}

/**
 * 触发关键字搜索。
 */
function handleSearch() {
  pageNum.value = 1
  hasMore.value = true
  loadList(true)
}

/**
 * 清空搜索关键字并重置列表。
 */
function handleClear() {
  keyword.value = ''
  pageNum.value = 1
  hasMore.value = true
  loadList(true)
}

/**
 * 打开右侧筛选抽屉并同步已生效筛选条件。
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
 * 筛选开始日期变更。
 *
 * @param {any} e picker change 事件
 */
function handleFilterStartChange(e) {
  filterStartTime.value = `${e.detail.value} 00:00:00`
}

/**
 * 筛选结束日期变更。
 *
 * @param {any} e picker change 事件
 */
function handleFilterEndChange(e) {
  filterEndTime.value = `${e.detail.value} 23:59:59`
}

/**
 * 切换请假类型筛选标签。
 *
 * @param {string} name 请假类型
 */
function selectCategory(name) {
  filterCategory.value = name
}

/**
 * 重置抽屉内临时筛选条件。
 */
function resetFilter() {
  filterStartTime.value = ''
  filterEndTime.value = ''
  filterCategory.value = ''
}

/**
 * 确认筛选条件并刷新列表。
 */
function confirmFilter() {
  appliedStartTime.value = filterStartTime.value
  appliedEndTime.value = filterEndTime.value
  appliedCategory.value = filterCategory.value
  showFilter.value = false
  pageNum.value = 1
  hasMore.value = true
  loadList(true)
}

onLoad(() => {
  loadList(true)
})

onPullDownRefresh(() => {
  pageNum.value = 1
  hasMore.value = true
  loadList(true)
})

onReachBottom(() => {
  if (hasMore.value && !loading.value) {
    pageNum.value += 1
    loadList()
  }
})
</script>

<style scoped lang="scss">
page {
  background: #f8f9fb;
}
.page-root {
  min-height: 100vh;
  background: #f8f9fb;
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
.containerss {
  padding: 24rpx;
  box-sizing: border-box;
}
.item {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.02);
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  border-bottom: 1rpx solid #f5f5f5;
  padding-bottom: 20rpx;
}
.left {
  display: flex;
  align-items: center;
}
.name {
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
  margin-right: 16rpx;
}
.cat-tag {
  font-size: 22rpx;
  color: #3f6fff;
  background: rgba(63, 111, 255, 0.1);
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}
.time {
  font-size: 24rpx;
  color: #999999;
}
.content {
  font-size: 28rpx;
}
.row {
  display: flex;
  margin-bottom: 12rpx;
  line-height: 1.4;
}
.row:last-child {
  margin-bottom: 0;
}
.label {
  color: #999999;
  width: 150rpx;
  flex-shrink: 0;
}
.value {
  color: #333333;
  flex: 1;
}
.value.reason {
  color: #666666;
}
.footer {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #f5f5f5;
  text-align: right;
}
.status {
  font-size: 26rpx;
  color: #3f6fff;
}
.empty {
  display: flex;
  justify-content: center;
  padding-top: 100rpx;
  color: #999999;
  font-size: 28rpx;
}
.no-more {
  text-align: center;
  padding: 30rpx 0;
  color: #cccccc;
  font-size: 24rpx;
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
