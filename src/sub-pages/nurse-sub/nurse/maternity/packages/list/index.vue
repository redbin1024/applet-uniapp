<template>
  <view class="page-shell">
    <view class="page-content">
      <view class="section-heading">
        <view class="section-heading-title">服务套餐列表</view>
        <view class="section-heading-desc">共 {{ total }} 个套餐</view>
      </view>

      <view v-if="packages.length === 0 && !loading" class="empty-box">暂无套餐配置</view>

      <view v-for="pkg in packages" :key="pkg.id" class="pkg-card">
        <view class="pkg-header">
          <view class="pkg-name-wrap">
            <text class="pkg-name">{{ pkg.name }}</text>
            <text class="pkg-tag" :class="pkg.status === 'active' ? 'tag-on' : 'tag-off'">
              {{ pkg.status === 'active' ? '启用中' : '已停用' }}
            </text>
          </view>
          <text class="pkg-price">¥{{ pkg.price }}</text>
        </view>
        <view class="pkg-meta">
          <text>服务天数：{{ pkg.days }} 天</text>
          <text>排序：{{ pkg.sort }}</text>
        </view>
        <view v-if="pkg.description" class="pkg-desc">{{ pkg.description }}</view>
        <view class="pkg-actions">
          <view class="action-btn" @tap="goToEdit(pkg.id)">编辑</view>
          <view class="action-btn btn-danger" @tap="handleDelete(pkg.id)">删除</view>
        </view>
      </view>

      <view v-if="loadingMore" class="load-more-tip">加载更多中...</view>
      <view v-else-if="!hasMore && packages.length > 0" class="load-more-tip">没有更多了</view>
    </view>

    <view class="floating-add-btn" @tap="goToAdd">+</view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { getRawByEndpoint, keepRawId } from '../../../../api.js'
import { getPageMeta, mapNannyPackageItem, mergePageRows } from '../../shared.js'
import { useShare } from '../../../../../../composables/useShare.js'

useShare()

const packages = ref([])
const pageNum = ref(1)
const pageSize = 10
const total = ref(0)
const hasMore = ref(true)
const loading = ref(false)
const loadingMore = ref(false)

/**
 * 分页拉取上门月嫂套餐列表。
 *
 * @param {boolean} reset 是否从第一页重新加载
 * @returns {Promise<void>}
 */
async function loadPackages(reset) {
  if (loading.value || (!reset && !hasMore.value)) return
  const targetPage = reset ? 1 : pageNum.value
  loading.value = true
  loadingMore.value = !reset
  if (reset) uni.showLoading({ title: '加载中' })
  try {
    const payload = await getRawByEndpoint('nannyPackagePage', {
      pageNum: targetPage,
      pageSize,
    })
    const meta = getPageMeta(payload)
    const incoming = meta.rows.map(mapNannyPackageItem)
    const merged = reset ? incoming : mergePageRows(packages.value, incoming, 'id')
    merged.sort((a, b) => a.sort - b.sort)
    packages.value = merged
    total.value = meta.total
    pageNum.value = targetPage + 1
    hasMore.value = meta.hasMore(pageSize, targetPage)
  } catch (err) {
    uni.showToast({ title: err?.message || '获取套餐列表失败', icon: 'none' })
  } finally {
    if (reset) uni.hideLoading()
    loading.value = false
    loadingMore.value = false
  }
}

/**
 * 重置分页状态并重新拉取套餐列表。
 *
 * @returns {void}
 */
function resetAndLoad() {
  packages.value = []
  pageNum.value = 1
  total.value = 0
  hasMore.value = true
  loadPackages(true)
}

/**
 * 跳转至套餐编辑页。
 *
 * @param {string} id 套餐 ID
 * @returns {void}
 */
function goToEdit(id) {
  uni.navigateTo({
    url: `/sub-pages/nurse-sub/nurse/maternity/packages/edit/index?id=${keepRawId(id)}`,
  })
}

/**
 * 跳转至套餐新增页。
 *
 * @returns {void}
 */
function goToAdd() {
  uni.navigateTo({
    url: '/sub-pages/nurse-sub/nurse/maternity/packages/edit/index',
  })
}

/**
 * 弹窗确认并删除指定套餐。
 *
 * @param {string} id 套餐 ID
 * @returns {void}
 */
function handleDelete(id) {
  uni.showModal({
    title: '确定删除？',
    content: '此操作不可撤销，删除后数据将无法恢复。',
    confirmColor: '#EF4444',
    success: async (res) => {
      if (!res.confirm) return
      uni.showLoading({ title: '删除中' })
      try {
        await getRawByEndpoint('nannyPackageDelete', { packageId: keepRawId(id) })
        uni.showToast({ title: '删除成功', icon: 'success' })
        resetAndLoad()
      } catch (err) {
        uni.showToast({ title: err?.message || '删除失败', icon: 'none' })
      } finally {
        uni.hideLoading()
      }
    },
  })
}

onShow(() => {
  resetAndLoad()
})

onReachBottom(() => {
  loadPackages(false)
})
</script>

<style scoped lang="scss">
@import '../../theme.scss';

.pkg-card {
  background: #ffffff;
  border-radius: 28rpx;
  padding: 26rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.05);
  border: 1rpx solid rgba(226, 232, 240, 0.9);
}

.pkg-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pkg-name-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.pkg-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #0f172a;
}

.pkg-tag {
  font-size: 20rpx;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
}

.tag-on {
  background: #ecfdf5;
  color: #059669;
}

.tag-off {
  background: #f1f5f9;
  color: #64748b;
}

.pkg-price {
  font-size: 34rpx;
  font-weight: 800;
  color: #ef4444;
}

.pkg-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #64748b;
}

.pkg-desc {
  margin-top: 14rpx;
  font-size: 24rpx;
  color: #475569;
  line-height: 1.6;
}

.pkg-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 20rpx;
  padding-top: 16rpx;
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

.btn-danger {
  background: #fef2f2;
  color: #ef4444;
}
</style>
