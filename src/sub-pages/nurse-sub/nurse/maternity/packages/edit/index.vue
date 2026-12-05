<template>
  <view class="page-shell">
    <view class="page-content form-content">
      <view class="section-card">
        <view class="form-row">
          <text class="form-label">套餐名称 <text class="req">*</text></text>
          <input v-model="name" class="form-input" placeholder="请输入套餐名称" />
        </view>
        <view class="form-row">
          <text class="form-label">套餐价格 <text class="req">*</text></text>
          <input v-model="price" type="digit" class="form-input" placeholder="请输入金额（元）" />
        </view>
        <view class="form-row">
          <text class="form-label">服务天数 <text class="req">*</text></text>
          <input v-model="days" type="number" class="form-input" placeholder="如：26" />
        </view>
        <view class="form-row">
          <text class="form-label">排序号</text>
          <input v-model="sort" type="number" class="form-input" placeholder="数值越小越靠前（默认99）" />
        </view>
        <view class="form-row no-border">
          <text class="form-label">是否启用</text>
          <switch :checked="isActive" color="#3F6FFF" @change="onActiveChange" />
        </view>
      </view>

      <view class="section-card">
        <view class="block-title">服务内容说明</view>
        <textarea
          v-model="description"
          class="form-textarea"
          placeholder="请输入套餐包含的服务项目与注意事项"
        />
      </view>
    </view>

    <view class="page-bottom-bar">
      <button class="primary-action" @tap="handleSubmit">保存套餐</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getRawByEndpoint, keepRawId, postByEndpoint } from '../../../../api.js'
import { useShare } from '../../../../../../composables/useShare.js'

useShare()

const id = ref('')
const name = ref('')
const price = ref('')
const days = ref('')
const description = ref('')
const sort = ref('')
const isActive = ref(true)

/**
 * 加载已有套餐详情并回填表单字段。
 *
 * @param {string} packageId 套餐 ID
 * @returns {Promise<void>}
 */
async function loadPackageDetail(packageId) {
  uni.showLoading({ title: '加载中' })
  try {
    const res = await getRawByEndpoint('nannyPackageDetail', {
      packageId: keepRawId(packageId),
    })
    const pkg = res.data
    if (pkg) {
      id.value = keepRawId(pkg.packageId || pkg.id)
      name.value = pkg.packageName || pkg.name || ''
      price.value = pkg.price !== undefined && pkg.price !== null ? String(pkg.price) : ''
      days.value =
        pkg.serviceDays !== undefined && pkg.serviceDays !== null
          ? String(pkg.serviceDays)
          : pkg.days !== undefined
            ? String(pkg.days)
            : ''
      description.value = pkg.serviceContent || pkg.description || ''
      sort.value =
        pkg.sortOrder !== undefined && pkg.sortOrder !== null
          ? String(pkg.sortOrder)
          : pkg.sort !== undefined
            ? String(pkg.sort)
            : ''
      isActive.value =
        pkg.status === 'ENABLED' ||
        pkg.status === 'enabled' ||
        pkg.status === 'active' ||
        pkg.status === 0 ||
        pkg.status === '0'
    }
  } catch (err) {
    uni.showToast({ title: err?.message || '获取套餐详情失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 切换套餐启用状态开关。
 *
 * @param {any} e 开关事件
 * @returns {void}
 */
function onActiveChange(e) {
  isActive.value = Boolean(e?.detail?.value)
}

/**
 * 校验并提交套餐新增或更新。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  const trimName = name.value.trim()
  const trimPrice = price.value.trim()
  const trimDays = days.value.trim()
  const trimSort = sort.value.trim()

  if (!trimName) {
    uni.showToast({ title: '请输入套餐名称', icon: 'none' })
    return
  }
  if (!trimPrice || Number.isNaN(Number(trimPrice))) {
    uni.showToast({ title: '请输入正确的套餐价格', icon: 'none' })
    return
  }
  if (!trimDays || Number.isNaN(Number(trimDays))) {
    uni.showToast({ title: '请输入正确的服务天数', icon: 'none' })
    return
  }

  const pkgObj = {
    packageId: id.value ? keepRawId(id.value) : undefined,
    packageName: trimName,
    price: Number(trimPrice),
    serviceDays: Number(trimDays),
    serviceContent: description.value.trim(),
    sortOrder: trimSort ? Number(trimSort) : 99,
    status: isActive.value ? 'ENABLED' : 'DISABLED',
  }

  uni.showLoading({ title: '保存中' })
  try {
    await postByEndpoint(id.value ? 'nannyPackageUpdate' : 'nannyPackageAdd', pkgObj)
    uni.showToast({ title: id.value ? '保存成功' : '新增成功', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 1200)
  } catch (err) {
    uni.showToast({ title: err?.message || '保存失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

onLoad((options = {}) => {
  if (options.id) {
    uni.setNavigationBarTitle({ title: '编辑套餐' })
    loadPackageDetail(options.id)
  } else {
    uni.setNavigationBarTitle({ title: '新增套餐' })
  }
})
</script>

<style scoped lang="scss">
@import '../../theme.scss';

.form-content {
  padding-bottom: 180rpx;
}

.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.form-row.no-border {
  border-bottom: none;
}

.form-label {
  font-size: 28rpx;
  color: #334155;
  font-weight: 500;
  flex-shrink: 0;
}

.req {
  color: #ef4444;
}

.form-input {
  flex: 1;
  text-align: right;
  height: 52rpx;
  line-height: 52rpx;
  font-size: 28rpx;
  color: #0f172a;
  margin-left: 20rpx;
}

.block-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #334155;
  margin-bottom: 16rpx;
}

.form-textarea {
  width: 100%;
  height: 220rpx;
  background: #f8fafc;
  border: 1rpx solid #e2e8f0;
  border-radius: 16rpx;
  padding: 20rpx;
  font-size: 26rpx;
  color: #0f172a;
  box-sizing: border-box;
}
</style>
