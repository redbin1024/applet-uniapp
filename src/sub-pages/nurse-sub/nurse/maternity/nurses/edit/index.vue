<template>
  <view class="page-shell">
    <view class="page-content form-content">
      <view class="section-card">
        <view class="form-row">
          <text class="form-label">月嫂姓名 <text class="req">*</text></text>
          <input v-model="name" class="form-input" placeholder="请输入月嫂姓名" />
        </view>
        <view class="form-row">
          <text class="form-label">联系方式 <text class="req">*</text></text>
          <input v-model="phone" type="number" class="form-input" placeholder="请输入联系电话" />
        </view>
        <view class="form-row">
          <text class="form-label">参考价格 <text class="req">*</text></text>
          <input v-model="price" type="digit" class="form-input" placeholder="请输入价格（元）" />
        </view>
        <view class="form-row">
          <text class="form-label">服务区域</text>
          <input v-model="area" class="form-input" placeholder="如：全市 / 朝阳区" />
        </view>
        <view class="form-row">
          <text class="form-label">月嫂星级</text>
          <picker mode="selector" :range="ratingRange" :value="ratingIndex" @change="onRatingChange">
            <view class="picker-val">{{ ratingRange[ratingIndex] }} ›</view>
          </picker>
        </view>
        <view class="form-row">
          <text class="form-label">月嫂分类</text>
          <picker mode="selector" :range="categoryNames" :value="categoryIndex" @change="onCategoryChange">
            <view class="picker-val">{{ categoryNames[categoryIndex] }} ›</view>
          </picker>
        </view>
        <view class="form-row">
          <text class="form-label">服务方式</text>
          <picker mode="selector" :range="serviceTypeNames" :value="serviceTypeIndex" @change="onServiceTypeChange">
            <view class="picker-val">{{ serviceTypeNames[serviceTypeIndex] }} ›</view>
          </picker>
        </view>
        <view class="form-row no-border">
          <text class="form-label">上线状态</text>
          <switch :checked="isOnline" color="#3F6FFF" @change="onOnlineChange" />
        </view>
      </view>

      <view class="section-card">
        <view class="block-title">月嫂照片（至少 1 张，最多 6 张）<text class="req">*</text></view>
        <view class="media-grid">
          <view v-for="(url, idx) in photos" :key="url + idx" class="media-item">
            <image :src="url" mode="aspectFill" class="media-img" @tap="previewPhotoList(photos, idx)" />
            <view class="media-del" @tap.stop="removePhoto(idx)">✕</view>
          </view>
          <view v-if="photos.length < 6" class="media-add" @tap="addPhoto">
            <text class="add-plus">+</text>
            <text class="add-txt">上传照片</text>
          </view>
        </view>

        <view class="block-title mt-gap">展示视频（选填）</view>
        <view class="media-grid">
          <view v-for="(vUrl, idx) in videos" :key="vUrl + idx" class="media-item video-box">
            <text class="video-tag">视频 {{ idx + 1 }}</text>
            <view class="media-del" @tap.stop="removeVideo(idx)">✕</view>
          </view>
          <view class="media-add" @tap="addVideo">
            <text class="add-plus">+</text>
            <text class="add-txt">上传视频</text>
          </view>
        </view>

        <view class="block-title mt-gap">月嫂简介 <text class="req">*</text></view>
        <textarea
          v-model="description"
          class="form-textarea"
          placeholder="请输入月嫂从业经验、擅长技能与服务亮点（支持换行）"
        />
      </view>
    </view>

    <view class="page-bottom-bar">
      <button class="primary-action" @tap="handleSubmit">保存月嫂信息</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getRawByEndpoint, keepRawId, postByEndpoint, uploadImageToOss } from '../../../../api.js'
import { chooseAndUploadPhotos, previewPhotoList } from '../../../../utils/fieldLabels.js'
import { useShare } from '../../../../../../composables/useShare.js'

useShare()

const ratingRange = ['1星', '2星', '3星', '4星', '5星']
const categoryNames = ['金牌月嫂', '银牌月嫂', '育儿嫂']
const categoryValues = ['gold', 'silver', 'nanny']
const serviceTypeNames = ['住家', '白班', '钟点']

const id = ref('')
const rawDetail = ref({})
const photos = ref([])
const videos = ref([])
const name = ref('')
const phone = ref('')
const price = ref('')
const area = ref('')
const description = ref('')
const ratingIndex = ref(4)
const categoryIndex = ref(0)
const serviceTypeIndex = ref(0)
const isOnline = ref(true)

/**
 * 加载已有月嫂详情并回填表单。
 *
 * @param {string} nurseId 月嫂 ID
 * @returns {Promise<void>}
 */
async function loadDetail(nurseId) {
  uni.showLoading({ title: '加载中' })
  try {
    const payload = await getRawByEndpoint('mobileNannyInfo', { nurseId: keepRawId(nurseId) })
    const item = payload.data || {}
    rawDetail.value = item
    photos.value = Array.isArray(item.nursePhotoUrl) ? item.nursePhotoUrl : []
    videos.value = Array.isArray(item.videos) ? item.videos : []
    name.value = item.nurseName || ''
    phone.value = item.nurseTel || ''
    price.value = item.price !== undefined && item.price !== null ? String(item.price) : ''
    area.value = item.serviceArea || ''
    description.value =
      item.nurseProfile || (Array.isArray(item.description) ? item.description.join('\n') : '')
    const rating = Math.max(Math.min(Number(item.level) || 5, 5), 1)
    ratingIndex.value = rating - 1
    categoryIndex.value = Math.max(categoryValues.indexOf(item.category), 0)
    serviceTypeIndex.value = Math.max(serviceTypeNames.indexOf(item.serviceMode), 0)
    isOnline.value =
      item.status === 'ONLINE' ||
      item.status === 'online' ||
      item.status === 'active' ||
      item.status === 0 ||
      item.status === '0'
  } catch (err) {
    uni.showToast({ title: err?.message || '获取月嫂详情失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 更新星级选择器索引。
 *
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onRatingChange(e) {
  ratingIndex.value = Number(e?.detail?.value || 0)
}

/**
 * 更新月嫂分类选择器索引。
 *
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onCategoryChange(e) {
  categoryIndex.value = Number(e?.detail?.value || 0)
}

/**
 * 更新服务方式选择器索引。
 *
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onServiceTypeChange(e) {
  serviceTypeIndex.value = Number(e?.detail?.value || 0)
}

/**
 * 更新上下线开关状态。
 *
 * @param {any} e 开关事件
 * @returns {void}
 */
function onOnlineChange(e) {
  isOnline.value = Boolean(e?.detail?.value)
}

/**
 * 选择并上传月嫂照片。
 *
 * @returns {Promise<void>}
 */
async function addPhoto() {
  const remain = 6 - photos.value.length
  if (remain <= 0) return
  const urls = await chooseAndUploadPhotos(remain)
  if (urls.length) {
    photos.value = photos.value.concat(urls)
  }
}

/**
 * 删除指定下标的月嫂照片。
 *
 * @param {number} idx 照片下标
 * @returns {void}
 */
function removePhoto(idx) {
  photos.value.splice(idx, 1)
}

/**
 * 选择并上传月嫂展示视频。
 *
 * @returns {void}
 */
function addVideo() {
  uni.chooseVideo({
    sourceType: ['album', 'camera'],
    compressed: true,
    success: async (res) => {
      uni.showLoading({ title: '上传视频中' })
      try {
        const url = await uploadImageToOss(res.tempFilePath)
        if (url) videos.value.push(url)
      } catch (err) {
        uni.showToast({ title: err?.message || '视频上传失败', icon: 'none' })
      } finally {
        uni.hideLoading()
      }
    },
  })
}

/**
 * 删除指定下标的月嫂展示视频。
 *
 * @param {number} idx 视频下标
 * @returns {void}
 */
function removeVideo(idx) {
  videos.value.splice(idx, 1)
}

/**
 * 校验并提交月嫂新增/更新请求。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  const trimName = name.value.trim()
  const trimPhone = phone.value.trim()
  const trimPrice = price.value.trim()
  const trimDesc = description.value.trim()

  if (!trimName) {
    uni.showToast({ title: '请输入月嫂姓名', icon: 'none' })
    return
  }
  if (!trimPhone) {
    uni.showToast({ title: '请输入联系方式', icon: 'none' })
    return
  }
  if (!trimPrice || Number.isNaN(Number(trimPrice))) {
    uni.showToast({ title: '请输入正确的参考价格', icon: 'none' })
    return
  }
  if (photos.value.length === 0) {
    uni.showToast({ title: '请至少上传一张月嫂照片', icon: 'none' })
    return
  }
  if (!trimDesc) {
    uni.showToast({ title: '请输入月嫂简介', icon: 'none' })
    return
  }

  const raw = rawDetail.value || {}
  const payload = {
    ...raw,
    nurseId: id.value ? keepRawId(id.value) : undefined,
    nurseName: trimName,
    nurseTel: trimPhone,
    level: ratingIndex.value + 1,
    serviceArea: area.value.trim(),
    price: Number(trimPrice),
    status: isOnline.value ? 'ONLINE' : 'OFFLINE',
    nursePhotoUrl: photos.value,
    nurseProfile: trimDesc,
    packageName: raw.packageName || '',
    description: trimDesc.split('\n').filter(Boolean),
    videos: videos.value,
    category: categoryValues[categoryIndex.value],
    useCount: Number(raw.useCount) || 0,
    serviceMode: serviceTypeNames[serviceTypeIndex.value],
    contractGiftId: 0,
    highlights: raw.highlights || [],
    workExperience: raw.workExperience || [],
    professionalSkills: raw.professionalSkills || [],
    certificateImages: raw.certificateImages || [],
    healthImages: raw.healthImages || [],
    mealImages: raw.mealImages || [],
  }

  uni.showLoading({ title: '保存中' })
  try {
    await postByEndpoint(id.value ? 'mobileNannyUpdate' : 'mobileNannyAdd', payload)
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
    id.value = keepRawId(options.id)
    uni.setNavigationBarTitle({ title: '编辑月嫂' })
    loadDetail(id.value)
  } else {
    uni.setNavigationBarTitle({ title: '新增月嫂' })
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

.picker-val {
  font-size: 28rpx;
  color: #0f172a;
}

.block-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #334155;
  margin-bottom: 16rpx;
}

.mt-gap {
  margin-top: 28rpx;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.media-item {
  position: relative;
  height: 180rpx;
  border-radius: 16rpx;
  overflow: hidden;
  background: #f1f5f9;
}

.video-box {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eff6ff;
}

.video-tag {
  font-size: 24rpx;
  color: #3f6fff;
  font-weight: 600;
}

.media-img {
  width: 100%;
  height: 100%;
}

.media-del {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #ffffff;
  font-size: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.media-add {
  height: 180rpx;
  border-radius: 16rpx;
  border: 2rpx dashed #cbd5e1;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
}

.add-plus {
  font-size: 44rpx;
  line-height: 1;
}

.add-txt {
  font-size: 22rpx;
  margin-top: 6rpx;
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
