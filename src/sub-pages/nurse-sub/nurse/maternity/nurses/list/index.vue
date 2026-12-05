<template>
  <view class="page-shell">
    <view class="page-content">
      <view class="toolbar-card">
        <view class="search-bar">
          <text class="search-icon">🔍</text>
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="搜索姓名、手机号或服务区域"
          />
          <text v-if="searchQuery" class="search-clear" @tap="searchQuery = ''">✕</text>
        </view>
        <view class="filter-tabs">
          <view
            v-for="tab in statusTabs"
            :key="tab.value"
            class="filter-tab"
            :class="{ active: statusFilter === tab.value }"
            @tap="changeTab(tab.value)"
          >
            {{ tab.label }}
          </view>
        </view>
      </view>

      <view class="section-heading">
        <view class="section-heading-title">月嫂列表</view>
        <view class="section-heading-desc">共 {{ total }} 位</view>
      </view>

      <view v-if="filteredNurses.length === 0 && !loading" class="empty-box">暂无符合条件的月嫂</view>

      <view v-for="item in filteredNurses" :key="item.id" class="nurse-card">
        <view class="nurse-top">
          <image
            v-if="item.avatar"
            :src="item.avatar"
            mode="aspectFill"
            class="nurse-avatar"
          />
          <view v-else class="nurse-avatar placeholder">{{ (item.name || '嫂').slice(0, 1) }}</view>
          <view class="nurse-main">
            <view class="nurse-title-row">
              <text class="nurse-name">{{ item.name }}</text>
              <text class="status-tag" :class="item.status === 'online' ? 'tag-online' : 'tag-offline'">
                {{ item.status === 'online' ? '已上线' : '已下线' }}
              </text>
            </view>
            <view class="nurse-meta">
              <text>⭐ {{ item.rating }}星</text>
              <text>· {{ item.area }}</text>
              <text v-if="item.serviceMode">· {{ item.serviceMode }}</text>
            </view>
            <view class="nurse-meta">
              <text>📞 {{ item.phone || '--' }}</text>
              <text class="price-text">¥{{ item.price }}</text>
            </view>
          </view>
        </view>

        <view class="nurse-actions">
          <view class="action-btn" @tap="goToEdit(item.id)">编辑档案</view>
          <view
            class="action-btn"
            :class="item.status === 'online' ? 'btn-warn' : 'btn-ok'"
            @tap="toggleStatus(item)"
          >
            {{ item.status === 'online' ? '下线' : '上线' }}
          </view>
        </view>
      </view>

      <view v-if="loadingMore" class="load-more-tip">加载更多中...</view>
      <view v-else-if="!hasMore && nurses.length > 0" class="load-more-tip">没有更多了</view>
    </view>

    <view class="floating-add-btn" @tap="goToAdd">+</view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { getRawByEndpoint, keepRawId, postByEndpoint } from '../../../../api.js'
import {
  buildNursePageQuery,
  getPageMeta,
  mapMobileNannyItem,
  mergePageRows,
} from '../../shared.js'
import { useShare } from '../../../../../../composables/useShare.js'

useShare()

const statusTabs = [
  { label: '全部', value: 'all' },
  { label: '已上线', value: 'online' },
  { label: '已下线', value: 'offline' },
]

const searchQuery = ref('')
const statusFilter = ref('all')
const nurses = ref([])
const pageNum = ref(1)
const pageSize = 10
const total = ref(0)
const hasMore = ref(true)
const loading = ref(false)
const loadingMore = ref(false)

const filteredNurses = computed(() => {
  const keyword = searchQuery.value.trim()
  return nurses.value.filter((nurse) => {
    const matchesSearch =
      !keyword ||
      (nurse.name && nurse.name.includes(keyword)) ||
      (nurse.phone && nurse.phone.includes(keyword)) ||
      (nurse.area && nurse.area.includes(keyword))
    const matchesStatus = statusFilter.value === 'all' || nurse.status === statusFilter.value
    return matchesSearch && matchesStatus
  })
})

/**
 * 分页拉取上门月嫂列表数据。
 *
 * @param {boolean} reset 是否重置分页从第 1 页加载
 * @returns {Promise<void>}
 */
async function loadNurses(reset) {
  if (loading.value || (!reset && !hasMore.value)) return
  const targetPage = reset ? 1 : pageNum.value
  loading.value = true
  loadingMore.value = !reset
  if (reset) uni.showLoading({ title: '加载中' })
  try {
    const payload = await getRawByEndpoint(
      'mobileNannyPage',
      buildNursePageQuery(targetPage, pageSize, statusFilter.value),
    )
    const meta = getPageMeta(payload)
    const incoming = meta.rows.map(mapMobileNannyItem)
    nurses.value = reset ? incoming : mergePageRows(nurses.value, incoming, 'id')
    total.value = meta.total
    pageNum.value = targetPage + 1
    hasMore.value = meta.hasMore(pageSize, targetPage)
  } catch (err) {
    uni.showToast({ title: err?.message || '获取月嫂列表失败', icon: 'none' })
  } finally {
    if (reset) uni.hideLoading()
    loading.value = false
    loadingMore.value = false
  }
}

/**
 * 重置分页并重新加载列表。
 *
 * @returns {void}
 */
function resetAndLoad() {
  nurses.value = []
  pageNum.value = 1
  total.value = 0
  hasMore.value = true
  loadNurses(true)
}

/**
 * 切换上下线状态筛选标签。
 *
 * @param {string} val 筛选值
 * @returns {void}
 */
function changeTab(val) {
  statusFilter.value = val
  resetAndLoad()
}

/**
 * 切换指定月嫂的上下线状态并刷新列表。
 *
 * @param {Record<string, any>} nurse 月嫂对象
 * @returns {Promise<void>}
 */
async function toggleStatus(nurse) {
  const nextStatus = nurse.status === 'online' ? 'OFFLINE' : 'ONLINE'
  const actionText = nextStatus === 'ONLINE' ? '上线' : '下线'
  uni.showLoading({ title: '处理中' })
  try {
    const detailRes = await getRawByEndpoint('mobileNannyInfo', {
      nurseId: keepRawId(nurse.id),
    })
    await postByEndpoint('mobileNannyUpdate', {
      ...(detailRes.data || {}),
      nurseId: keepRawId(nurse.id),
      status: nextStatus,
    })
    uni.showToast({ title: `${actionText}成功`, icon: 'success' })
    resetAndLoad()
  } catch (err) {
    uni.showToast({ title: err?.message || `${actionText}失败`, icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 跳转到月嫂编辑页。
 *
 * @param {string} id 月嫂 ID
 * @returns {void}
 */
function goToEdit(id) {
  uni.navigateTo({
    url: `/sub-pages/nurse-sub/nurse/maternity/nurses/edit/index?id=${keepRawId(id)}`,
  })
}

/**
 * 跳转到月嫂新增页。
 *
 * @returns {void}
 */
function goToAdd() {
  uni.navigateTo({
    url: '/sub-pages/nurse-sub/nurse/maternity/nurses/edit/index',
  })
}

onShow(() => {
  resetAndLoad()
})

onReachBottom(() => {
  loadNurses(false)
})
</script>

<style scoped lang="scss">
@import '../../theme.scss';

.search-icon {
  font-size: 28rpx;
}

.nurse-card {
  background: #ffffff;
  border-radius: 28rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.05);
  border: 1rpx solid rgba(226, 232, 240, 0.9);
}

.nurse-top {
  display: flex;
  gap: 20rpx;
}

.nurse-avatar {
  width: 112rpx;
  height: 112rpx;
  border-radius: 20rpx;
  flex-shrink: 0;
  background: #eff6ff;
}

.nurse-avatar.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3f6fff;
  font-size: 38rpx;
  font-weight: 700;
}

.nurse-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.nurse-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nurse-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #0f172a;
}

.status-tag {
  font-size: 22rpx;
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
}

.tag-online {
  background: #ecfdf5;
  color: #059669;
}

.tag-offline {
  background: #f1f5f9;
  color: #64748b;
}

.nurse-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 24rpx;
  color: #64748b;
}

.price-text {
  color: #ef4444;
  font-weight: 700;
  font-size: 28rpx;
}

.nurse-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
  padding-top: 18rpx;
  border-top: 1rpx solid #f1f5f9;
}

.action-btn {
  padding: 10rpx 28rpx;
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 600;
  background: #eff6ff;
  color: #3f6fff;
}

.btn-warn {
  background: #fef2f2;
  color: #ef4444;
}

.btn-ok {
  background: #ecfdf5;
  color: #059669;
}
</style>
