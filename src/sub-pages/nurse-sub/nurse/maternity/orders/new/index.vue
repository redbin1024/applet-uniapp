<template>
  <view class="page-shell">
    <view class="page-content form-content">
      <view class="section-card">
        <view class="form-row">
          <text class="form-label">客户姓名 <text class="req">*</text></text>
          <input v-model="customerName" class="form-input" placeholder="请输入客户姓名" />
        </view>
        <view class="form-row">
          <text class="form-label">联系电话 <text class="req">*</text></text>
          <input v-model="customerPhone" type="number" class="form-input" placeholder="请输入联系电话" />
        </view>
        <view class="form-row no-border">
          <text class="form-label">上门地址 <text class="req">*</text></text>
          <input v-model="address" class="form-input" placeholder="请输入详细上门地址" />
        </view>
      </view>

      <view class="section-card">
        <view class="form-row" @tap="openNurseModal">
          <text class="form-label">指派月嫂 <text class="req">*</text></text>
          <text class="picker-val" :class="{ placeholder: !selectedNurse }">
            {{ selectedNurse ? selectedNurse.name : '请选择月嫂' }} ›
          </text>
        </view>
        <view class="form-row" @tap="openPackageModal">
          <text class="form-label">服务套餐 <text class="req">*</text></text>
          <text class="picker-val" :class="{ placeholder: !selectedPackage }">
            {{ selectedPackage ? selectedPackage.name : '请选择套餐' }} ›
          </text>
        </view>
        <view class="form-row">
          <text class="form-label">开始日期 <text class="req">*</text></text>
          <picker mode="date" :value="startDate" @change="onStartDateChange">
            <view class="picker-val" :class="{ placeholder: !startDate }">
              {{ startDate || '请选择开始日期' }} ›
            </view>
          </picker>
        </view>
        <view class="form-row">
          <text class="form-label">结束日期 <text class="req">*</text></text>
          <picker mode="date" :value="endDate" @change="onEndDateChange">
            <view class="picker-val" :class="{ placeholder: !endDate }">
              {{ endDate || '请选择结束日期' }} ›
            </view>
          </picker>
        </view>
        <view class="form-row no-border">
          <text class="form-label">订单金额 <text class="req">*</text></text>
          <input v-model="amount" type="digit" class="form-input" placeholder="请输入金额（元）" />
        </view>
      </view>

      <view class="section-card">
        <view class="block-title">备注说明</view>
        <textarea v-model="remark" class="form-textarea" placeholder="选填，可填写特殊护理需求" />
      </view>
    </view>

    <view class="page-bottom-bar">
      <button class="primary-action" @tap="handleSubmit">创建订单</button>
    </view>

    <!-- 选择月嫂弹窗 -->
    <view v-if="showNurseModal" class="modal-mask" @tap="showNurseModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">选择指派月嫂</text>
          <text class="modal-close" @tap="showNurseModal = false">✕</text>
        </view>
        <view class="search-bar modal-search">
          <input
            v-model="nurseSearch"
            type="text"
            class="search-input"
            placeholder="搜索月嫂姓名或手机号"
          />
          <text v-if="nurseSearch" class="search-clear" @tap="nurseSearch = ''">✕</text>
        </view>
        <scroll-view scroll-y class="modal-scroll" @scrolltolower="loadNurses(false)">
          <view
            v-for="item in filteredNurses"
            :key="item.id"
            class="select-item"
            :class="{ active: tempNurseId === item.id }"
            @tap="tempNurseId = item.id"
          >
            <view class="select-main">
              <text class="select-name">{{ item.name }}</text>
              <text class="select-sub">⭐{{ item.rating }}星 · {{ item.area }} · ¥{{ item.price }}</text>
            </view>
            <text v-if="tempNurseId === item.id" class="check-mark">✓</text>
          </view>
          <view v-if="filteredNurses.length === 0" class="empty-tip">暂无可选在线月嫂</view>
        </scroll-view>
        <button class="primary-action modal-confirm" @tap="confirmNurseSelection">确定选择</button>
      </view>
    </view>

    <!-- 选择套餐弹窗 -->
    <view v-if="showPackageModal" class="modal-mask" @tap="showPackageModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">选择服务套餐</text>
          <text class="modal-close" @tap="showPackageModal = false">✕</text>
        </view>
        <scroll-view scroll-y class="modal-scroll">
          <view
            v-for="pkg in packages"
            :key="pkg.id"
            class="select-item"
            :class="{ active: tempPackageId === pkg.id }"
            @tap="tempPackageId = pkg.id"
          >
            <view class="select-main">
              <text class="select-name">{{ pkg.name }}</text>
              <text class="select-sub">{{ pkg.days }}天 · ¥{{ pkg.price }}</text>
            </view>
            <text v-if="tempPackageId === pkg.id" class="check-mark">✓</text>
          </view>
          <view v-if="packages.length === 0" class="empty-tip">暂无可用套餐</view>
        </scroll-view>
        <button class="primary-action modal-confirm" @tap="confirmPackageSelection">确定选择</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getRawByEndpoint, keepRawId, postByEndpoint } from '../../../../api.js'
import {
  getPageMeta,
  mapMobileNannyItem,
  mapNannyPackageItem,
  mergePageRows,
} from '../../shared.js'
import { useShare } from '../../../../../../composables/useShare.js'

useShare()

const customerName = ref('')
const customerPhone = ref('')
const address = ref('')
const startDate = ref('')
const endDate = ref('')
const amount = ref('')
const remark = ref('')

const nurses = ref([])
const packages = ref([])
const selectedNurse = ref(null)
const selectedPackage = ref(null)

const showNurseModal = ref(false)
const showPackageModal = ref(false)
const tempNurseId = ref('')
const tempPackageId = ref('')
const nurseSearch = ref('')

const nursePageNum = ref(1)
const nursePageSize = 10
const nurseHasMore = ref(true)
const nurseLoading = ref(false)

const filteredNurses = computed(() => {
  const kw = nurseSearch.value.trim()
  return nurses.value.filter(
    (item) => !kw || item.name.includes(kw) || (item.phone && item.phone.includes(kw)),
  )
})

/**
 * 分页拉取在线月嫂列表供弹窗指派。
 *
 * @param {boolean} reset 是否从第一页加载
 * @returns {Promise<void>}
 */
async function loadNurses(reset) {
  if (nurseLoading.value || (!reset && !nurseHasMore.value)) return
  const targetPage = reset ? 1 : nursePageNum.value
  nurseLoading.value = true
  try {
    const payload = await getRawByEndpoint('mobileNannyPage', {
      pageNum: targetPage,
      pageSize: nursePageSize,
    })
    const meta = getPageMeta(payload)
    const incoming = meta.rows
      .map(mapMobileNannyItem)
      .filter((item) => item.status === 'online')
    nurses.value = reset ? incoming : mergePageRows(nurses.value, incoming, 'id')
    nursePageNum.value = targetPage + 1
    nurseHasMore.value = meta.hasMore(nursePageSize, targetPage)
  } catch (err) {
    uni.showToast({ title: err?.message || '获取月嫂列表失败', icon: 'none' })
  } finally {
    nurseLoading.value = false
  }
}

/**
 * 拉取启用的月嫂服务套餐列表。
 *
 * @returns {Promise<void>}
 */
async function loadPackages() {
  try {
    const payload = await getRawByEndpoint('mobileNannyPackages')
    packages.value = (payload.data || [])
      .map(mapNannyPackageItem)
      .filter((item) => item.status === 'active')
      .sort((a, b) => a.sort - b.sort)
  } catch (err) {
    uni.showToast({ title: err?.message || '获取套餐列表失败', icon: 'none' })
  }
}

/**
 * 打开选择月嫂弹窗。
 *
 * @returns {void}
 */
function openNurseModal() {
  tempNurseId.value = selectedNurse.value ? selectedNurse.value.id : ''
  nurseSearch.value = ''
  showNurseModal.value = true
}

/**
 * 确认选中的月嫂并关闭弹窗。
 *
 * @returns {void}
 */
function confirmNurseSelection() {
  if (!tempNurseId.value) {
    uni.showToast({ title: '请选择月嫂', icon: 'none' })
    return
  }
  selectedNurse.value = nurses.value.find((n) => n.id === tempNurseId.value) || null
  showNurseModal.value = false
}

/**
 * 打开选择套餐弹窗。
 *
 * @returns {void}
 */
function openPackageModal() {
  tempPackageId.value = selectedPackage.value ? selectedPackage.value.id : ''
  showPackageModal.value = true
}

/**
 * 确认选中的套餐并自动回填订单金额。
 *
 * @returns {void}
 */
function confirmPackageSelection() {
  if (!tempPackageId.value) {
    uni.showToast({ title: '请选择套餐', icon: 'none' })
    return
  }
  const pkg = packages.value.find((p) => p.id === tempPackageId.value) || null
  selectedPackage.value = pkg
  if (pkg) amount.value = String(pkg.price)
  showPackageModal.value = false
}

/**
 * 更新服务开始日期。
 *
 * @param {any} e 日期选择器事件
 * @returns {void}
 */
function onStartDateChange(e) {
  startDate.value = e?.detail?.value || ''
}

/**
 * 更新服务结束日期。
 *
 * @param {any} e 日期选择器事件
 * @returns {void}
 */
function onEndDateChange(e) {
  endDate.value = e?.detail?.value || ''
}

/**
 * 校验并提交新建上门月嫂订单。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  if (!customerName.value.trim()) {
    uni.showToast({ title: '请输入客户姓名', icon: 'none' })
    return
  }
  if (!customerPhone.value.trim()) {
    uni.showToast({ title: '请输入联系电话', icon: 'none' })
    return
  }
  if (!address.value.trim()) {
    uni.showToast({ title: '请输入上门地址', icon: 'none' })
    return
  }
  if (!selectedNurse.value) {
    uni.showToast({ title: '请指派月嫂', icon: 'none' })
    return
  }
  if (!selectedPackage.value) {
    uni.showToast({ title: '请选择套餐', icon: 'none' })
    return
  }
  if (!startDate.value) {
    uni.showToast({ title: '请选择服务开始日期', icon: 'none' })
    return
  }
  if (!endDate.value) {
    uni.showToast({ title: '请选择服务结束日期', icon: 'none' })
    return
  }
  if (!amount.value.trim() || Number.isNaN(Number(amount.value))) {
    uni.showToast({ title: '请输入正确的订单金额', icon: 'none' })
    return
  }

  const payload = {
    customerName: customerName.value.trim(),
    customerTel: customerPhone.value.trim(),
    serviceAddress: address.value.trim(),
    nurseId: keepRawId(selectedNurse.value.id),
    nurseName: selectedNurse.value.name,
    packageId: keepRawId(selectedPackage.value.id),
    packageName: selectedPackage.value.name,
    serviceStartDate: `${startDate.value}T00:00:00Z`,
    serviceEndDate: `${endDate.value}T00:00:00Z`,
    totalAmount: Number(amount.value),
    orderStatus: 'confirmed',
    source: 'admin',
    notes: remark.value.trim(),
  }

  uni.showLoading({ title: '提交中' })
  try {
    await postByEndpoint('nannyOrderAdd', payload)
    uni.showToast({ title: '创建成功', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 1200)
  } catch (err) {
    uni.showToast({ title: err?.message || '创建失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

onLoad(async () => {
  uni.showLoading({ title: '加载选项中' })
  await Promise.all([loadNurses(true), loadPackages()])
  uni.hideLoading()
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

.picker-val {
  font-size: 28rpx;
  color: #0f172a;
}

.picker-val.placeholder {
  color: #94a3b8;
}

.block-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #334155;
  margin-bottom: 16rpx;
}

.form-textarea {
  width: 100%;
  height: 180rpx;
  background: #f8fafc;
  border: 1rpx solid #e2e8f0;
  border-radius: 16rpx;
  padding: 20rpx;
  font-size: 26rpx;
  color: #0f172a;
  box-sizing: border-box;
}

.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  z-index: 99;
  display: flex;
  align-items: flex-end;
}

.modal-sheet {
  width: 100%;
  max-height: 76vh;
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  padding: 28rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #0f172a;
}

.modal-close {
  font-size: 32rpx;
  color: #64748b;
  padding: 6rpx 12rpx;
}

.modal-search {
  margin-bottom: 16rpx;
}

.modal-scroll {
  max-height: 46vh;
  margin-bottom: 20rpx;
}

.select-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 20rpx;
  border-radius: 18rpx;
  margin-bottom: 12rpx;
  background: #f8fafc;
  border: 2rpx solid transparent;
}

.select-item.active {
  background: #eff6ff;
  border-color: #3f6fff;
}

.select-main {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.select-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #0f172a;
}

.select-sub {
  font-size: 22rpx;
  color: #64748b;
}

.check-mark {
  color: #3f6fff;
  font-size: 32rpx;
  font-weight: 700;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  padding: 48rpx 0;
  font-size: 26rpx;
}

.modal-confirm {
  margin-top: 8rpx;
}
</style>
