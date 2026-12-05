<template>
  <view class="main-wrap">
    <view class="main">
      <EmptyState v-if="listShow" />
      <view v-for="(item, index) in list" v-else :key="item.id || index" class="list-card">
        <view class="title">
          <view class="title-icon-wrap">
            <image
              src="http://cdn.xiaodingdang1.com/2025/03/11/86325466daeb471188ed18bf55fb2027.png"
              mode="aspectFit"
              class="title-icon"
            />
          </view>
          <view class="title-text">操作人员：{{ item.authorName || '--' }}</view>
        </view>

        <view class="card-body">
          <view class="info-wrap" @tap="openDetail(item)">
            <view class="info-row">
              <view class="info-item">
                <text class="item-label">宝宝名称</text>
                <text class="item-value">{{ item.babyName || '--' }}</text>
              </view>
              <view class="info-item">
                <text class="item-label">入住时间</text>
                <text class="item-value meta-value">{{ item.startTime || '--' }}</text>
              </view>
            </view>
            <view class="info-row">
              <view class="info-item">
                <text class="item-label">创建时间</text>
                <text class="item-value meta-value">{{ item.createTime || '--' }}</text>
              </view>
              <view class="info-item">
                <text class="item-label">记录时间</text>
                <text class="item-value meta-value">{{ item.recordTime || '--' }}</text>
              </view>
            </view>
          </view>

          <view v-if="sourceType === '1'" class="fgx"></view>
          <view v-if="sourceType === '1'" class="btn-row">
            <view class="action-btn btn-delete" @tap="handleDelete(item)">删除</view>
            <view class="action-btn btn-edit" @tap="openEdit(item)">编辑</view>
            <view class="action-btn btn-sign" @tap="openSignature(item)">签字</view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="sourceType === '1'" class="bottom-placeholder"></view>
    <view v-if="sourceType === '1'" class="bottom-bar">
      <view class="add-btn" @tap="openAdd">新增</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getByEndpoint, getRawByEndpoint, keepRawId } from '../../../api.js'
import { useShare } from '../../../../../composables/useShare.js'
import EmptyState from '../../../components/EmptyState.vue'

useShare()

const TYPE_CONFIG = {
  1: {
    title: '喂奶记录',
    listKey: 'babyFeedingList',
    deleteKey: 'babyFeedingDelete',
    detailKey: 'babyFeedingGetDetail',
    detailPath: '/sub-pages/nurse-sub/nurse/baby/nurseDetails/index',
    formPath: '/sub-pages/nurse-sub/nurse/baby/babyRecordAdd/index',
  },
  2: {
    title: '宝宝护理',
    listKey: 'babyCareList',
    deleteKey: 'babyCareDelete',
    detailKey: 'babyCareDetail',
    detailPath: '/sub-pages/nurse-sub/nurse/baby/babyNurseDetails/index',
    formPath: '/sub-pages/nurse-sub/nurse/baby/babyAdd/index',
    passBabyId: true,
  },
  3: {
    title: '宝宝用药',
    listKey: 'babyMedicationList',
    deleteKey: 'babyMedicationDelete',
    detailKey: 'babyMedicationGetDetail',
    detailPath: '/sub-pages/nurse-sub/nurse/baby/pharmacyDetails/index',
    formPath: '/sub-pages/nurse-sub/nurse/baby/babyPharmacyAdd/index',
  },
  4: {
    title: '更换尿布',
    listKey: 'babyDiaperList',
    deleteKey: 'babyDiaperDelete',
    detailKey: 'babyDiaperDetail',
    detailPath: '/sub-pages/nurse-sub/nurse/baby/diaperDetails/index',
    formPath: '/sub-pages/nurse-sub/nurse/baby/babyChangeDiapers/index',
  },
  5: {
    title: '宝宝记录',
    listKey: 'babyRoutineList',
    deleteKey: 'babyRoutineDelete',
    detailKey: 'babyRoutineDetail',
    detailPath: '/sub-pages/nurse-sub/nurse/baby/logDetails/index',
    formPath: '/sub-pages/nurse-sub/nurse/baby/babyRecord/index',
  },
  6: {
    title: '宝宝洗澡',
    listKey: 'babyBathList',
    deleteKey: 'babybathDelete',
    detailKey: 'babyBathDetail',
    detailPath: '/sub-pages/nurse-sub/nurse/baby/bathtubDetails/index',
    formPath: '/sub-pages/nurse-sub/nurse/baby/babyBabhAdd/index',
  },
}

const customerId = ref('')
const babyType = ref('')
const sourceType = ref('')
const list = ref([])
const listShow = ref(false)

/**
 * 获取当前宝宝记录类型对应的路由与接口配置。
 *
 * @returns {Record<string, any> | null} 类型配置项
 */
function getCurrentConfig() {
  return TYPE_CONFIG[String(babyType.value)] || null
}

/**
 * 拉取当前类型下的宝宝护理记录列表。
 *
 * @returns {Promise<void>}
 */
async function loadList() {
  const cfg = getCurrentConfig()
  if (!cfg || !customerId.value) return
  try {
    const data = await getByEndpoint(cfg.listKey, {
      customerId: keepRawId(customerId.value),
    })
    const rows = Array.isArray(data) ? data : []
    list.value = rows
    listShow.value = rows.length === 0
  } catch (err) {
    uni.showToast({ title: err?.message || '获取记录列表失败', icon: 'none' })
  }
}

/**
 * 跳转至单条记录详情页。
 *
 * @param {Record<string, any>} item 记录项
 * @returns {void}
 */
function openDetail(item) {
  const cfg = getCurrentConfig()
  if (!cfg) return
  const extra = cfg.passBabyId ? `&babyId=${keepRawId(item.babyId)}` : ''
  uni.navigateTo({
    url: `${cfg.detailPath}?id=${keepRawId(item.id)}${extra}`,
  })
}

/**
 * 跳转至新增记录表单页。
 *
 * @returns {void}
 */
function openAdd() {
  const cfg = getCurrentConfig()
  if (!cfg) return
  uni.navigateTo({
    url: `${cfg.formPath}?customerId=${keepRawId(customerId.value)}`,
  })
}

/**
 * 跳转至编辑记录表单页。
 *
 * @param {Record<string, any>} item 记录项
 * @returns {void}
 */
function openEdit(item) {
  const cfg = getCurrentConfig()
  if (!cfg) return
  const extra = cfg.passBabyId ? `&babyId=${keepRawId(item.babyId)}` : ''
  uni.navigateTo({
    url: `${cfg.formPath}?id=${keepRawId(item.id)}&customerId=${keepRawId(customerId.value)}${extra}`,
  })
}

/**
 * 跳转至护理记录签字详情页。
 *
 * @param {Record<string, any>} item 记录项
 * @returns {void}
 */
function openSignature(item) {
  const cfg = getCurrentConfig()
  if (!cfg) return
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/signatureDetails/index?id=${keepRawId(item.id)}&Interface=${cfg.detailKey}`,
  })
}

/**
 * 弹窗确认并删除单条宝宝护理记录。
 *
 * @param {Record<string, any>} item 记录项
 * @returns {void}
 */
function handleDelete(item) {
  const cfg = getCurrentConfig()
  if (!cfg) return
  uni.showModal({
    title: '提示',
    content: '确定删除该记录吗?',
    success: async (res) => {
      if (!res.confirm) return
      try {
        await getRawByEndpoint(cfg.deleteKey, { id: keepRawId(item.id) })
        uni.showToast({ title: '删除成功', icon: 'none' })
        loadList()
      } catch (err) {
        uni.showToast({ title: err?.message || '删除失败', icon: 'none' })
      }
    },
  })
}

onLoad((options = {}) => {
  customerId.value = keepRawId(options.customerId)
  babyType.value = String(options.babyType || '')
  sourceType.value = String(options.sourceType || '')
  const cfg = getCurrentConfig()
  if (cfg?.title) {
    uni.setNavigationBarTitle({ title: cfg.title })
  }
})

onShow(() => {
  loadList()
})
</script>

<style scoped lang="scss">
.main-wrap {
  min-height: 100vh;
  background: #f4f7fb;
}

.main {
  padding: 20rpx 20rpx 0;
  box-sizing: border-box;
}

.list-card {
  background: #ffffff;
  border-radius: 20rpx;
  margin-bottom: 18rpx;
  box-shadow: 0 8rpx 20rpx rgba(63, 111, 255, 0.06);
  overflow: hidden;
}

.title {
  min-height: 60rpx;
  color: #3f6fff;
  font-size: 24rpx;
  background: linear-gradient(90deg, #e6eeff 0%, #dde8ff 100%);
  font-weight: bold;
  display: flex;
  align-items: center;
  padding: 0 18rpx;
}

.title-icon-wrap {
  width: 32rpx;
  height: 32rpx;
  border-radius: 16rpx;
  background: rgba(63, 111, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
}

.title-icon {
  width: 24rpx;
  height: 24rpx;
}

.title-text {
  margin-left: 10rpx;
}

.card-body {
  padding: 20rpx 20rpx 18rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.info-item {
  flex: 1;
  min-width: 0;
  background: #f8fafd;
  border-radius: 14rpx;
  padding: 14rpx 16rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.item-label {
  color: #9aa6b2;
  font-size: 22rpx;
  line-height: 30rpx;
}

.item-value {
  color: #1f2a37;
  font-size: 29rpx;
  line-height: 38rpx;
  font-weight: 600;
  word-break: break-all;
}

.meta-value {
  font-size: 27rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #4b5563;
}

.fgx {
  background: #edf1f7;
  width: 100%;
  height: 1rpx;
  margin: 6rpx 0 18rpx;
}

.btn-row {
  display: flex;
  justify-content: flex-end;
  gap: 12rpx;
}

.action-btn {
  flex: 1;
  max-width: 160rpx;
  height: 62rpx;
  text-align: center;
  line-height: 62rpx;
  font-size: 26rpx;
  border-radius: 12rpx;
  font-weight: 600;
}

.btn-delete {
  background: #fff1f1;
  color: #ff3f3f;
}

.btn-edit {
  background: #ecf2ff;
  color: #3f6fff;
}

.btn-sign {
  background: #3f6fff;
  color: #ffffff;
}

.bottom-placeholder {
  height: 170rpx;
}

.bottom-bar {
  padding: 20rpx 24rpx calc(36rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  box-sizing: border-box;
  box-shadow: 0 -8rpx 24rpx rgba(15, 23, 42, 0.06);
}

.add-btn {
  width: 100%;
  background: #3f6fff;
  height: 88rpx;
  color: #ffffff;
  border-radius: 100rpx;
  text-align: center;
  line-height: 88rpx;
  font-size: 30rpx;
  font-weight: 600;
}
</style>
