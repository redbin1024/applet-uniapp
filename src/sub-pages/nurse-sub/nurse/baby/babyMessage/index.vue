<template>
  <view class="main">
    <view class="content">
      <view v-if="isEnabled(0)">
        <view class="row">
          <view class="row-label">宝妈姓名</view>
          <view class="row-val">{{ customerName || '--' }}</view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(1)">
        <view class="row">
          <view class="row-label">宝宝胞胎数</view>
          <view class="row-val">
            <picker mode="selector" :range="fetusNumberList" @change="onFetusChange">
              <view class="picker-row">
                <text>{{ form.fetusNumber || '请选择宝宝胞胎数' }}</text>
                <text class="caret">▾</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(2)">
        <view class="row">
          <view class="row-label">宝宝姓名</view>
          <view class="row-val">
            <input v-model="form.babyName" class="row-input" placeholder="请输入宝宝姓名" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(3)">
        <view class="row">
          <view class="row-label">宝宝性别</view>
          <view class="row-val">
            <picker mode="selector" :range="genderList" @change="onGenderChange">
              <view class="picker-row">
                <text>{{ form.gender || '请选择宝宝性别' }}</text>
                <text class="caret">▾</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(4)">
        <view class="row">
          <view class="row-label">分娩医院</view>
          <view class="row-val">
            <input v-model="form.deliveryHospital" class="row-input" placeholder="请输入分娩医院" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(5)">
        <view class="row">
          <view class="row-label">出生日期</view>
          <view class="row-val">
            <picker mode="date" :value="form.birthDate" @change="onBirthDateChange">
              <view class="picker-row">
                <text>{{ form.birthDate || '请选择出生日期' }}</text>
                <text class="caret">▾</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(6)">
        <view class="row">
          <view class="row-label">出生体重</view>
          <view class="row-val">
            <input v-model="form.birthWeight" class="row-input" placeholder="请输入出生体重" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(7)">
        <view class="row">
          <view class="row-label">出生身高</view>
          <view class="row-val">
            <input v-model="form.birthHeight" class="row-input" placeholder="请输入出生身高" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(8)">
        <view class="row">
          <view class="row-label">头围</view>
          <view class="row-val">
            <input v-model="form.headCircumference" class="row-input" placeholder="请输入头围" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(9)">
        <view class="row align-top">
          <view class="row-label">出生方式</view>
          <view class="row-val">
            <radio-group class="radio-group" @change="onDeliveryMethodChange">
              <label v-for="opt in deliveryOptions" :key="opt" class="radio-label">
                <radio :value="opt" :checked="form.deliveryMethod === opt" color="#3F6FFF" />
                <text>{{ opt }}</text>
              </label>
            </radio-group>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(10)">
        <view class="row align-top">
          <view class="row-label">接种疫苗</view>
          <view class="row-val">
            <radio-group class="radio-group-col" @change="onVaccineChange">
              <label v-for="opt in vaccineOptions" :key="opt" class="radio-label">
                <radio :value="opt" :checked="form.vaccinationRecords === opt" color="#3F6FFF" />
                <text>{{ opt }}</text>
              </label>
            </radio-group>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(11)">
        <view class="section-title">备注信息</view>
        <textarea v-model="form.remarks" class="textarea" placeholder="请输入备注信息" />
      </view>

      <view v-if="isEnabled(12)">
        <view class="section-title">添加照片</view>
        <view class="photo-grid">
          <view class="photo-add" @tap="addPhotos">
            <text class="add-plus">+</text>
          </view>
          <view v-for="(url, idx) in imgUrls" :key="url + idx" class="photo-item">
            <image
              :src="url"
              mode="aspectFill"
              class="photo-img"
              @tap="previewPhotoList(imgUrls, idx)"
            />
            <view class="photo-del" @tap.stop="removePhoto(idx)">✕</view>
          </view>
        </view>
      </view>
    </view>

    <view class="bottom-spacer"></view>
    <view class="bottom-bar">
      <view class="submit-btn" @tap="handleSubmit">提交</view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchFieldConfig, keepRawId, postByEndpoint } from '../../../api.js'
import { chooseAndUploadPhotos, previewPhotoList } from '../../../utils/fieldLabels.js'
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const fetusNumberList = ['单胎', '双胎', '三胎']
const genderList = ['男', '女']
const deliveryOptions = ['顺产', '剖宫产', '小产']
const vaccineOptions = ['乙型肝炎疫苗', '卡介苗', '乙型肝炎免疫球蛋白']

const customerName = ref('')
const fieldList = ref([])
const imgUrls = ref([])

const form = reactive({
  fetusNumber: '',
  gender: '',
  babyName: '',
  deliveryHospital: '',
  birthWeight: '',
  birthHeight: '',
  headCircumference: '',
  deliveryMethod: '',
  vaccinationRecords: '',
  remarks: '',
  photoPath: [],
  birthDate: '',
  customerId: '',
})

/**
 * 判断字段配置下标是否启用。
 *
 * @param {number} idx 字段配置索引
 * @returns {boolean} 是否启用
 */
function isEnabled(idx) {
  return Boolean(fieldList.value[idx]?.isEnabled)
}

/**
 * 加载宝宝信息表字段配置。
 *
 * @returns {Promise<void>}
 */
async function loadFields() {
  try {
    fieldList.value = await fetchFieldConfig('biz_baby_info')
  } catch (err) {
    uni.showToast({ title: err?.message || '获取字段配置失败', icon: 'none' })
  }
}

/**
 * 更新宝宝胞胎数。
 *
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onFetusChange(e) {
  form.fetusNumber = fetusNumberList[Number(e?.detail?.value || 0)] || ''
}

/**
 * 更新宝宝性别。
 *
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onGenderChange(e) {
  form.gender = genderList[Number(e?.detail?.value || 0)] || ''
}

/**
 * 更新宝宝出生日期。
 *
 * @param {any} e 日期选择器事件
 * @returns {void}
 */
function onBirthDateChange(e) {
  form.birthDate = e?.detail?.value || ''
}

/**
 * 更新出生方式单选值。
 *
 * @param {any} e 单选事件
 * @returns {void}
 */
function onDeliveryMethodChange(e) {
  form.deliveryMethod = e?.detail?.value || ''
}

/**
 * 更新接种疫苗单选值。
 *
 * @param {any} e 单选事件
 * @returns {void}
 */
function onVaccineChange(e) {
  form.vaccinationRecords = e?.detail?.value || ''
}

/**
 * 选择并上传照片至 OSS。
 *
 * @returns {Promise<void>}
 */
async function addPhotos() {
  const urls = await chooseAndUploadPhotos(9)
  if (urls.length) {
    imgUrls.value = imgUrls.value.concat(urls)
  }
}

/**
 * 删除指定索引照片。
 *
 * @param {number} idx 图片下标
 * @returns {void}
 */
function removePhoto(idx) {
  imgUrls.value.splice(idx, 1)
}

/**
 * 提交新建宝宝基础档案信息。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  form.photoPath = imgUrls.value.slice()
  try {
    await postByEndpoint('createInfo', { ...form })
    uni.showToast({ title: '提交成功', icon: 'none' })
    setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
  } catch (err) {
    uni.showToast({ title: err?.message || '提交失败', icon: 'none' })
  }
}

onLoad((options = {}) => {
  customerName.value = options.customerName || ''
  form.customerId = keepRawId(options.customerId)
  loadFields()
})
</script>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #eff2f5;
  padding: 24rpx;
  box-sizing: border-box;
}

.content {
  background: #ffffff;
  border-radius: 18rpx;
  padding: 24rpx 28rpx;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 28rpx;
}

.row.align-top {
  align-items: flex-start;
}

.row-label {
  color: #333333;
  font-weight: 500;
  width: 32%;
  flex-shrink: 0;
}

.row-val {
  color: #333333;
  width: 68%;
  text-align: right;
}

.row-input {
  width: 100%;
  height: 56rpx;
  line-height: 56rpx;
  text-align: right;
  font-size: 28rpx;
}

.picker-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
}

.caret {
  color: #94a3b8;
  font-size: 24rpx;
}

.fgx {
  background: #ebebeb;
  height: 1rpx;
  width: 100%;
  margin: 24rpx 0;
}

.radio-group {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 16rpx;
}

.radio-group-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 14rpx;
}

.radio-label {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  font-size: 26rpx;
}

.section-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}

.textarea {
  background: #f7f7f7;
  width: 100%;
  height: 160rpx;
  padding: 20rpx;
  color: #333333;
  font-size: 26rpx;
  border-radius: 20rpx;
  margin-bottom: 24rpx;
  box-sizing: border-box;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.photo-add {
  height: 190rpx;
  border: 2rpx dashed #cbd5e1;
  border-radius: 14rpx;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-plus {
  font-size: 56rpx;
  color: #94a3b8;
}

.photo-item {
  position: relative;
  height: 190rpx;
  border-radius: 14rpx;
  overflow: hidden;
}

.photo-img {
  width: 100%;
  height: 100%;
}

.photo-del {
  position: absolute;
  top: 6rpx;
  right: 6rpx;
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

.bottom-spacer {
  height: 160rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #ffffff;
  padding: 20rpx 24rpx calc(36rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, 0.06);
}

.submit-btn {
  width: 100%;
  height: 84rpx;
  line-height: 84rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  text-align: center;
  border-radius: 100rpx;
}
</style>
