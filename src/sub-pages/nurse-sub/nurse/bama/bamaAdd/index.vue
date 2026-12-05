<template>
  <view class="main">
    <!-- 基础信息 -->
    <view class="content">
      <view class="card-title">基础信息</view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">宝妈姓名</view>
        <view class="row-val">{{ momInfo.momName || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">宝妈年龄</view>
        <view class="row-val">{{ momInfo.age || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">入住房间</view>
        <view class="row-val">{{ momInfo.roomNumber || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="row">
        <view class="row-label">入住日期</view>
        <view class="row-val">{{ momInfo.startTime || '--' }}</view>
      </view>
    </view>

    <!-- 评估表 -->
    <view class="content">
      <view class="card-title">评估表</view>

      <view v-for="field in numericFields" :key="field.key">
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

      <view v-for="group in assessGroups" :key="group.key">
        <view v-if="isEnabled(group.index)">
          <view class="fgx"></view>
          <view class="row align-top">
            <view class="row-label">{{ group.label }}</view>
            <view class="row-val">
              <checkbox-group
                v-if="group.multiple"
                class="check-grid"
                @change="(e) => onMultiChange(group.key, e)"
              >
                <label v-for="opt in group.options" :key="opt" class="check-item">
                  <checkbox :value="opt" :checked="isOptionChecked(group.key, opt)" color="#3F6FFF" />
                  <text>{{ opt }}</text>
                </label>
              </checkbox-group>
              <radio-group
                v-else
                class="check-grid"
                @change="(e) => onRadioChange(group.key, e)"
              >
                <label v-for="opt in group.options" :key="opt" class="check-item">
                  <radio :value="opt" :checked="form[group.key] === opt" color="#3F6FFF" />
                  <text>{{ opt }}</text>
                </label>
              </radio-group>
            </view>
          </view>
        </view>
      </view>

      <view v-if="isEnabled(22)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">用药</view>
          <view class="row-val">
            <input v-model="form.medication" class="row-input" placeholder="请输入药名" />
          </view>
        </view>
      </view>

      <view v-if="isEnabled(23)">
        <view class="fgx"></view>
        <view class="section-title">备注信息</view>
        <textarea v-model="form.notes" class="textarea" placeholder="请输入备注信息" />
      </view>

      <view v-if="isEnabled(24)">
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
import { fetchFieldConfig, getByEndpoint, keepRawId, postByEndpoint } from '../../../api.js'
import { formatDateTime } from '../../../utils/fieldLabels.js'
import PhotoUploader from '../../../components/PhotoUploader.vue'
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const numericFields = [
  { index: 2, key: 'checkinTemperature', label: '入住体温', placeholder: '请输入体温' },
  { index: 3, key: 'checkinWeight', label: '入住体重', placeholder: '请输入体重' },
  { index: 4, key: 'systolicPressure', label: '收缩压', placeholder: '请输入收缩压' },
  { index: 5, key: 'diastolicPressure', label: '舒张压', placeholder: '请输入舒张压' },
  { index: 6, key: 'bloodSugar', label: '血糖', placeholder: '请输入血糖' },
  { index: 7, key: 'bloodPressure', label: '血压', placeholder: '请输入血压' },
]

const assessGroups = [
  { index: 8, key: 'sleepCondition', label: '睡眠情况', multiple: false, options: ['正常', '一般', '欠佳'] },
  { index: 9, key: 'dietCondition', label: '饮食情况', multiple: false, options: ['正常', '欠佳'] },
  { index: 10, key: 'appetite', label: '食欲', multiple: false, options: ['正常', '欠佳'] },
  { index: 11, key: 'breastCondition', label: '乳房', multiple: true, options: ['充盈', '软', '硬结'] },
  { index: 12, key: 'milkCondition', label: '乳汁', multiple: false, options: ['多', '一般', '少'] },
  { index: 13, key: 'nippleCondition', label: '乳头', multiple: true, options: ['正常', '破皮', '凹陷', '水泡', '白点'] },
  { index: 14, key: 'moodCondition', label: '情绪情况', multiple: false, options: ['轻松偷悦', '紧张焦虑', '沉默寡言'] },
  { index: 15, key: 'uterineCondition', label: '宫体', multiple: false, options: ['硬', '软'] },
  { index: 16, key: 'lochiaCondition', label: '恶露', multiple: false, options: ['无', '少', '中', '多'] },
  { index: 17, key: 'lochiaColor', label: '颜色', multiple: false, options: ['无', '黄白', '淡红', '暗红', '鲜红'] },
  { index: 18, key: 'diastasisRecti', label: '腹直肌分离', multiple: false, options: ['1公分', '2公分', '3公分', '4公分', '5公分'] },
  { index: 19, key: 'woundCondition', label: '伤口(顺/剖)', multiple: true, options: ['内缝合', '愈合', '未愈合', '红', '肿', '痛', '缝线未吸收', '拒绝评估'] },
  { index: 20, key: 'hemorrhoids', label: '痔疮', multiple: false, options: ['无', '有'] },
  { index: 21, key: 'lowerLimbEdema', label: '下肢水肿', multiple: false, options: ['无', '有', '轻', '肿', '重'] },
]

const recordId = ref('')
const momInfo = ref({})
const fieldList = ref([])
const imgUrls = ref([])

const form = reactive({
  checkinTemperature: '',
  checkinWeight: '',
  systolicPressure: '',
  diastolicPressure: '',
  bloodSugar: '',
  bloodPressure: '',
  sleepCondition: '',
  dietCondition: '',
  appetite: '',
  breastCondition: '',
  milkCondition: '',
  nippleCondition: '',
  moodCondition: '',
  uterineCondition: '',
  lochiaCondition: '',
  lochiaColor: '',
  diastasisRecti: '',
  woundCondition: '',
  hemorrhoids: '',
  lowerLimbEdema: '',
  medication: '',
  notes: '',
  photoList: [],
  customerId: '',
  recordTime: '',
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
 * 判断多选字段是否选中了某选项。
 *
 * @param {string} key 字段键名
 * @param {string} opt 选项值
 * @returns {boolean} 是否已选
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
 * 处理多选评估项变更。
 *
 * @param {string} key 字段键名
 * @param {any} e checkbox-group 事件
 * @returns {void}
 */
function onMultiChange(key, e) {
  const vals = Array.isArray(e?.detail?.value) ? e.detail.value : []
  form[key] = vals.join(',')
}

/**
 * 处理单选评估项变更。
 *
 * @param {string} key 字段键名
 * @param {any} e radio-group 事件
 * @returns {void}
 */
function onRadioChange(key, e) {
  form[key] = e?.detail?.value || ''
}

/**
 * 将接口返回的宝妈护理记录回填到表单。
 *
 * @param {Record<string, any> | null} data 后端记录对象
 * @returns {void}
 */
function applyFormData(data) {
  if (!data) return
  const cloned = { ...data }
  delete cloned.createTime
  Object.assign(form, cloned)
  imgUrls.value = Array.isArray(cloned.photoList) ? cloned.photoList.slice() : []
}

/**
 * 提交宝妈护理评估（编辑直接更新；新增先保存拿 ID 后询问是否去签字）。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  form.photoList = imgUrls.value.slice()
  const payload = { ...form }

  if (recordId.value) {
    try {
      await postByEndpoint('bamaCareUpdate', payload)
      uni.showToast({ title: '提交成功', icon: 'none' })
      setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
    } catch (err) {
      uni.showToast({ title: err?.message || '提交失败', icon: 'none' })
    }
    return
  }

  try {
    const res = await postByEndpoint('bamaCareinsert', payload)
    const newId = keepRawId(res.data)
    uni.showModal({
      title: '提示',
      content: '提交成功，是否去签字',
      success: (modal) => {
        if (modal.confirm) {
          const signForm = { ...payload, id: newId }
          uni.navigateTo({
            url: `/sub-pages/sales-section-sub/salesSection/sign/index?Interface=bamaCareUpdate&id=${newId}&from=${JSON.stringify(signForm)}`,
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
  const cId = keepRawId(options.customerId)
  recordId.value = keepRawId(options.id)
  form.customerId = cId
  form.recordTime = formatDateTime(new Date(), true)

  try {
    const [fields, info] = await Promise.all([
      fetchFieldConfig('biz_mother_care'),
      cId ? getByEndpoint('bamaCareGetMomInfo', { customerId: cId }) : Promise.resolve({}),
    ])
    fieldList.value = Array.isArray(fields) ? fields : []
    momInfo.value = info || {}

    if (recordId.value) {
      const detail = await getByEndpoint('bamaCareDetail', { id: recordId.value })
      applyFormData(detail)
    } else if (cId) {
      const latest = await getByEndpoint('getmothercare', { customerId: cId })
      if (latest) {
        applyFormData(latest)
        form.customerId = cId
        form.recordTime = formatDateTime(new Date(), true)
      }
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
