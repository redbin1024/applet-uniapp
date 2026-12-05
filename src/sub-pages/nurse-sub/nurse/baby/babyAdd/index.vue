<template>
  <view class="main">
    <!-- 基础信息 -->
    <view class="content">
      <view class="card-title">基础信息</view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">宝宝姓名</view>
        <view class="row-val">
          <picker mode="selector" :range="babyOptions" range-key="babyName" @change="onBabyChange">
            <view class="picker-row">
              <text>{{ babyInfo.babyName || '请选择宝宝姓名' }}</text>
              <text class="caret">›</text>
            </view>
          </picker>
        </view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">宝妈姓名</view>
        <view class="row-val">{{ babyInfo.momName || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">宝宝性别</view>
        <view class="row-val">{{ babyInfo.gender || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">入住房间</view>
        <view class="row-val">{{ babyInfo.roomNumber || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">出生体重</view>
        <view class="row-val">{{ babyInfo.birthWeight || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">出生身高</view>
        <view class="row-val">{{ babyInfo.birthHeight || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">出生日期</view>
        <view class="row-val">{{ babyInfo.birthDate || '--' }}</view>
      </view>
    </view>

    <!-- 评估表 -->
    <view class="content">
      <view class="card-title">评估表</view>

      <view v-for="field in topTextFields" :key="field.key">
        <view v-if="isEnabled(field.index)">
          <view class="fgx"></view>
          <view class="row">
            <view class="row-label">{{ field.label }}</view>
            <view class="row-val">
              <input v-model="form[field.key]" class="row-input" :placeholder="field.placeholder" />
            </view>
          </view>
        </view>
      </view>

      <view v-for="group in checkboxGroups" :key="group.key">
        <view v-if="isEnabled(group.index)">
          <view class="fgx"></view>
          <view class="row align-top">
            <view class="row-label">{{ group.label }}</view>
            <view class="row-val">
              <checkbox-group class="check-grid" @change="(e) => onMultiCheckChange(group.key, e)">
                <label v-for="opt in group.options" :key="opt" class="check-item">
                  <checkbox :value="opt" :checked="isOptionChecked(group.key, opt)" color="#3F6FFF" />
                  <text>{{ opt }}</text>
                </label>
              </checkbox-group>
            </view>
          </view>
        </view>
      </view>

      <view v-if="isEnabled(16)">
        <view class="fgx"></view>
        <view class="row align-top">
          <view class="row-label">肌张力</view>
          <view class="row-val">
            <radio-group class="check-grid" @change="onMuscleToneChange">
              <label v-for="opt in muscleToneOptions" :key="opt" class="check-item">
                <radio :value="opt" :checked="form.muscleTone === opt" color="#3F6FFF" />
                <text>{{ opt }}</text>
              </label>
            </radio-group>
          </view>
        </view>
      </view>

      <view v-for="field in bottomTextFields" :key="field.key">
        <view v-if="isEnabled(field.index)">
          <view class="fgx"></view>
          <view class="row">
            <view class="row-label">{{ field.label }}</view>
            <view class="row-val">
              <input v-model="form[field.key]" class="row-input" :placeholder="field.placeholder" />
            </view>
          </view>
        </view>
      </view>

      <view v-if="isEnabled(20)">
        <view class="fgx"></view>
        <view class="section-title">备注信息</view>
        <textarea v-model="form.notes" class="textarea" placeholder="请输入备注信息" />
      </view>

      <view v-if="isEnabled(21)">
        <PhotoUploader v-model="imgUrls" />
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
import {
  fetchBabyDetailByCustomerId,
  fetchBabyInfoDetail,
  fetchFieldConfig,
  getByEndpoint,
  keepRawId,
  postByEndpoint,
} from '../../../api.js'
import PhotoUploader from '../../../components/PhotoUploader.vue'
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const topTextFields = [
  { index: 1, key: 'temperature', label: '入住体温', placeholder: '请输入体温' },
  { index: 2, key: 'jaundiceValue', label: '黄疸值mg/dl', placeholder: '请输入黄疸值' },
  { index: 3, key: 'height', label: '入住身高', placeholder: '请输入身高' },
  { index: 4, key: 'weight', label: '入住体重', placeholder: '请输入体重' },
]

const bottomTextFields = [
  { index: 17, key: 'rashLocation', label: '红疹部位', placeholder: '请输入红疹部位' },
  { index: 18, key: 'hemangiomaLocation', label: '血管瘤部位', placeholder: '请输入血管瘤部位' },
  { index: 19, key: 'mongolianSpotLocation', label: '蒙古斑部位', placeholder: '请输入蒙古斑部位' },
]

const checkboxGroups = [
  { index: 5, key: 'head', label: '头部', options: ['正常', '产瘤', '头皮血肿', '破皮', '其他'] },
  { index: 6, key: 'fontanelle', label: '前囟门', options: ['正常', '膨出', '凹陷', '闭合', '其他'] },
  { index: 7, key: 'eyes', label: '眼部', options: ['正常', '有分泌物左', '有分泌物右', '出血点左', '出血点右', '其他'] },
  { index: 8, key: 'nose', label: '鼻部', options: ['正常', '有分泌物左', '有分泌物右', '耳前痿管左', '耳前痿管右', '耳前息肉左', '耳前息肉右', '外伤', '其他'] },
  { index: 9, key: 'mouth', label: '口腔', options: ['正常', '鹅口疮', '唇裂', '颚裂', '舌系带过短', '珍珠囊肿', '其他'] },
  { index: 10, key: 'face', label: '面部', options: ['正常', '青紫', '苍白', '黄染', '其他'] },
  { index: 11, key: 'neck', label: '颈部', options: ['正常', '硬块', '斜颈', '锁骨骨折', '其他'] },
  { index: 12, key: 'abdomen', label: '腹部', options: ['正常', '胀气', '肝脾肿块', '其他'] },
  { index: 13, key: 'umbilicus', label: '脐部', options: ['脱落', '未脱落', '有分泌物', '脐肉芽', '其他'] },
  { index: 14, key: 'genitals', label: '生殖器', options: ['正常', '睾丸未降', '阴囊水肿', '其他'] },
  { index: 15, key: 'limbs', label: '四肢', options: ['正常', '手断掌左', '手断掌右', '其他'] },
]

const muscleToneOptions = ['正常', '异常']

const recordId = ref('')
const babyOptions = ref([])
const babyInfo = ref({})
const fieldList = ref([])
const imgUrls = ref([])

const form = reactive({
  babyId: '',
  temperature: '',
  jaundiceValue: '',
  height: '',
  weight: '',
  rashLocation: '',
  hemangiomaLocation: '',
  mongolianSpotLocation: '',
  notes: '',
  imageInfo: [],
  head: '',
  fontanelle: '',
  eyes: '',
  nose: '',
  mouth: '',
  face: '',
  neck: '',
  abdomen: '',
  umbilicus: '',
  genitals: '',
  limbs: '',
  muscleTone: '',
})

/**
 * 判断字段配置下标是否启用。
 *
 * @param {number} idx 下标
 * @returns {boolean} 是否启用
 */
function isEnabled(idx) {
  return Boolean(fieldList.value[idx]?.isEnabled)
}

/**
 * 检查逗号分隔字段中是否包含指定选项。
 *
 * @param {string} key 字段键名
 * @param {string} opt 选项文本
 * @returns {boolean} 是否已选中
 */
function isOptionChecked(key, opt) {
  const raw = form[key]
  if (!raw) return false
  return String(raw)
    .split(',')
    .map((s) => s.trim())
    .includes(opt)
}

/**
 * 更新多选评估项的逗号拼接字符串。
 *
 * @param {string} key 字段键名
 * @param {any} e checkbox-group 变更事件
 * @returns {void}
 */
function onMultiCheckChange(key, e) {
  const vals = Array.isArray(e?.detail?.value) ? e.detail.value : []
  form[key] = vals.join(',')
}

/**
 * 更新肌张力单选值。
 *
 * @param {any} e radio-group 变更事件
 * @returns {void}
 */
function onMuscleToneChange(e) {
  form.muscleTone = e?.detail?.value || ''
}

/**
 * 将后端返回的宝宝护理记录回填至表单。
 *
 * @param {Record<string, any> | null} data 记录对象
 * @param {string} [fallbackBabyId=''] 保底宝宝 ID
 * @returns {void}
 */
function applyFormData(data, fallbackBabyId = '') {
  if (!data) {
    Object.assign(form, {
      babyId: fallbackBabyId,
      temperature: '',
      jaundiceValue: '',
      height: '',
      weight: '',
      rashLocation: '',
      hemangiomaLocation: '',
      mongolianSpotLocation: '',
      notes: '',
      imageInfo: [],
      head: '',
      fontanelle: '',
      eyes: '',
      nose: '',
      mouth: '',
      face: '',
      neck: '',
      abdomen: '',
      umbilicus: '',
      genitals: '',
      limbs: '',
      muscleTone: '',
    })
    imgUrls.value = []
    return
  }
  const cloned = { ...data }
  delete cloned.createTime
  Object.assign(form, cloned)
  imgUrls.value = Array.isArray(cloned.imageInfo) ? cloned.imageInfo.slice() : []
}

/**
 * 切换选中的宝宝并拉取其基础档案与最近一次护理评估记录。
 *
 * @param {any} e 选择器事件
 * @returns {Promise<void>}
 */
async function onBabyChange(e) {
  const target = babyOptions.value[Number(e?.detail?.value || 0)]
  if (!target) return
  const bId = keepRawId(target.babyId)
  form.babyId = bId
  try {
    const [info, latest] = await Promise.all([
      fetchBabyInfoDetail(bId),
      getByEndpoint('getbabycare', { babyId: bId }),
    ])
    babyInfo.value = info || {}
    applyFormData(latest, bId)
    form.babyId = bId
  } catch (err) {
    console.error('切换宝宝加载护理记录失败:', err)
  }
}

/**
 * 提交宝宝护理评估（编辑直接更新；新增先保存获取 ID 再询问是否去签字）。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  form.imageInfo = imgUrls.value.slice()
  const payload = { ...form }

  if (recordId.value) {
    try {
      await postByEndpoint('babyCareUpdate', payload)
      uni.showToast({ title: '提交成功', icon: 'none' })
      setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
    } catch (err) {
      uni.showToast({ title: err?.message || '提交失败', icon: 'none' })
    }
    return
  }

  try {
    const res = await postByEndpoint('babyCareInsert', payload)
    const newId = keepRawId(res.data)
    uni.showModal({
      title: '提示',
      content: '提交成功，是否去签字',
      success: (modal) => {
        if (modal.confirm) {
          const signForm = { ...payload, id: newId }
          uni.navigateTo({
            url: `/sub-pages/sales-section-sub/salesSection/sign/index?Interface=babyCareUpdate&id=${newId}&from=${JSON.stringify(signForm)}`,
          })
        } else {
          uni.navigateBack({ delta: 1 })
        }
      },
    })
  } catch (err) {
    uni.showToast({ title: err?.message || '提交失败', icon: 'none' })
  }
}

onLoad(async (options = {}) => {
  recordId.value = keepRawId(options.id)
  try {
    const [fields, babies] = await Promise.all([
      fetchFieldConfig('biz_baby_care'),
      options.customerId ? fetchBabyDetailByCustomerId(options.customerId) : Promise.resolve([]),
    ])
    fieldList.value = Array.isArray(fields) ? fields : []
    babyOptions.value = Array.isArray(babies) ? babies : []
    if (recordId.value) {
      const [detail, info] = await Promise.all([
        getByEndpoint('babyCareDetail', { id: recordId.value }),
        options.babyId ? fetchBabyInfoDetail(options.babyId) : Promise.resolve({}),
      ])
      babyInfo.value = info || {}
      applyFormData(detail)
    }
  } catch (err) {
    uni.showToast({ title: err?.message || '初始化失败', icon: 'none' })
  }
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
  margin-bottom: 24rpx;
}

.card-title,
.section-title {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}

.section-title {
  margin-bottom: 14rpx;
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
  width: 30%;
  flex-shrink: 0;
}

.row-val {
  color: #333333;
  width: 70%;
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
  font-size: 32rpx;
}

.fgx {
  background: #ebebeb;
  height: 1rpx;
  width: 100%;
  margin: 24rpx 0;
}

.check-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 14rpx 20rpx;
}

.check-item {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  font-size: 24rpx;
}

.textarea {
  background: #f7f7f7;
  width: 100%;
  height: 160rpx;
  padding: 20rpx;
  color: #333333;
  font-size: 26rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  box-sizing: border-box;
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
