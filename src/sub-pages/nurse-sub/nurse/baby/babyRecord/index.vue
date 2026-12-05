<template>
  <view class="main">
    <view class="content">
      <view v-if="isEnabled(0)">
        <view class="row">
          <view class="row-label"><text class="req">*</text>宝宝姓名</view>
          <view class="row-val">
            <picker mode="selector" :range="babyList" range-key="babyName" @change="onBabyChange">
              <view class="picker-row">
                <text>{{ babyName || '请选择宝宝姓名' }}</text>
                <text class="caret">›</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(1)">
        <view class="row">
          <view class="row-label"><text class="req">*</text>记录时间</view>
          <view class="row-val" @tap="openTimePicker('recordTime')">
            {{ form.recordTime || '请选择记录时间' }}
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(2)">
        <view class="row">
          <view class="row-label">母婴同房送去时间</view>
          <view class="row-val" @tap="openTimePicker('motherBabySendTime')">
            {{ form.motherBabySendTime || '请选择' }}
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(3)">
        <view class="row">
          <view class="row-label">母婴同房接回时间</view>
          <view class="row-val" @tap="openTimePicker('motherBabyReceiveTime')">
            {{ form.motherBabyReceiveTime || '请选择' }}
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-for="field in numericInputs" :key="field.key">
        <view v-if="isEnabled(field.index)">
          <view class="row">
            <view class="row-label">{{ field.label }}</view>
            <view class="row-val">
              <input
                v-model="form[field.key]"
                class="row-input"
                :placeholder="field.placeholder"
              />
            </view>
          </view>
          <view class="fgx"></view>
        </view>
      </view>

      <view v-if="isEnabled(12)">
        <view class="row">
          <view class="row-label">宝宝声音</view>
          <view class="row-val">
            <picker mode="selector" :range="soundList" @change="(e) => onOptionChange('sound', soundList, e)">
              <view class="picker-row">
                <text>{{ form.sound || '请选择宝宝声音' }}</text>
                <text class="caret">›</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(13)">
        <view class="row">
          <view class="row-label">宝宝肤色</view>
          <view class="row-val">
            <picker mode="selector" :range="skinColorList" @change="(e) => onOptionChange('skinColor', skinColorList, e)">
              <view class="picker-row">
                <text>{{ form.skinColor || '请选择宝宝肤色' }}</text>
                <text class="caret">›</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(14)">
        <view class="row">
          <view class="row-label">过敏史</view>
          <view class="row-val">
            <input v-model="form.allergyHistory" class="row-input" placeholder="请输入过敏史" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(15)">
        <view class="row">
          <view class="row-label">睡眠时长(小时)</view>
          <view class="row-val">
            <input v-model="form.sleepDuration" class="row-input" placeholder="请输入睡眠时长" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(16)">
        <view class="row">
          <view class="row-label">班次</view>
          <view class="row-val">
            <picker mode="selector" :range="shiftList" @change="(e) => onOptionChange('shift', shiftList, e)">
              <view class="picker-row">
                <text>{{ form.shift || '请选择班次' }}</text>
                <text class="caret">›</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(17)">
        <view class="row">
          <view class="row-label">异常情况</view>
          <view class="row-val">
            <picker mode="selector" :range="abnormalList" @change="(e) => onOptionChange('abnormalCondition', abnormalList, e)">
              <view class="picker-row">
                <text>{{ form.abnormalCondition || '请选择异常情况' }}</text>
                <text class="caret">›</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(18)">
        <view class="section-title">备注信息</view>
        <textarea v-model="form.notes" class="textarea" placeholder="请输入备注信息" />
      </view>

      <view v-if="isEnabled(19)">
        <PhotoUploader v-model="imgUrls" />
      </view>
    </view>

    <view class="bottom-spacer"></view>
    <view class="bottom-bar">
      <view class="submit-btn" @tap="handleSubmit">提交</view>
    </view>

    <DateTimePickerModal
      :show="showPicker"
      :value="form[activeTimeField]"
      @close="showPicker = false"
      @confirm="onTimeConfirm"
    />
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  fetchBabyDetailByCustomerId,
  fetchFieldConfig,
  getByEndpoint,
  keepRawId,
  postByEndpoint,
} from '../../../api.js'
import DateTimePickerModal from '../../../components/DateTimePickerModal.vue'
import PhotoUploader from '../../../components/PhotoUploader.vue'
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const soundList = ['哭声', '笑声']
const skinColorList = ['黑', '黄', '白']
const shiftList = ['早班', '晚班']
const abnormalList = ['正常', '异常']

const numericInputs = [
  { index: 4, key: 'temperature', label: '宝宝体温(°C)', placeholder: '请输入体温' },
  { index: 5, key: 'height', label: '宝宝身高(cm)', placeholder: '请输入身高' },
  { index: 6, key: 'weight', label: '宝宝体重(kg)', placeholder: '请输入体重' },
  { index: 7, key: 'headCircumference', label: '宝宝头围(cm)', placeholder: '请输入头围' },
  { index: 8, key: 'chestCircumference', label: '宝宝胸围(cm)', placeholder: '请输入胸围' },
  { index: 9, key: 'jaundiceValue', label: '宝宝黄疸(mg/dl)', placeholder: '请输入黄疸值' },
  { index: 10, key: 'heartRate', label: '宝宝心跳(次/分)', placeholder: '请输入心跳' },
  { index: 11, key: 'respiratoryRate', label: '呼吸频率(次/分)', placeholder: '请输入频率' },
]

const recordId = ref('')
const babyList = ref([])
const babyName = ref('')
const fieldList = ref([])
const imgUrls = ref([])
const showPicker = ref(false)
const activeTimeField = ref('recordTime')

const form = reactive({
  babyId: '',
  recordTime: '',
  motherBabySendTime: '',
  motherBabyReceiveTime: '',
  temperature: '',
  height: '',
  weight: '',
  headCircumference: '',
  chestCircumference: '',
  jaundiceValue: '',
  heartRate: '',
  respiratoryRate: '',
  sound: '',
  skinColor: '',
  allergyHistory: '',
  sleepDuration: '',
  shift: '',
  abnormalCondition: '',
  notes: '',
  photoList: [],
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
 * 将后端返回的宝宝日常记录回填到表单状态。
 *
 * @param {Record<string, any> | null} data 接口数据
 * @param {string} [fallbackBabyId=''] 保底宝宝 ID
 * @returns {void}
 */
function applyFormData(data, fallbackBabyId = '') {
  if (!data) {
    Object.assign(form, {
      babyId: fallbackBabyId,
      recordTime: '',
      motherBabySendTime: '',
      motherBabyReceiveTime: '',
      temperature: '',
      height: '',
      weight: '',
      headCircumference: '',
      chestCircumference: '',
      jaundiceValue: '',
      heartRate: '',
      respiratoryRate: '',
      sound: '',
      skinColor: '',
      allergyHistory: '',
      sleepDuration: '',
      shift: '',
      abnormalCondition: '',
      notes: '',
      photoList: [],
    })
    imgUrls.value = []
    return
  }
  const cloned = { ...data }
  delete cloned.createTime
  Object.assign(form, cloned)
  if (cloned.babyName) babyName.value = cloned.babyName
  imgUrls.value = Array.isArray(cloned.photoList) ? cloned.photoList.slice() : []
}

/**
 * 选择宝宝并拉取其最近一次宝宝记录进行回填。
 *
 * @param {any} e 选择器事件
 * @returns {Promise<void>}
 */
async function onBabyChange(e) {
  const target = babyList.value[Number(e?.detail?.value || 0)]
  if (!target) return
  const bId = keepRawId(target.babyId)
  babyName.value = target.babyName || ''
  form.babyId = bId
  try {
    const latest = await getByEndpoint('getbabyroutine', { babyId: bId })
    applyFormData(latest, bId)
    form.babyId = bId
  } catch (err) {
    console.error('获取最近宝宝记录失败:', err)
  }
}

/**
 * 打开指定时间字段的日期时间选择弹窗。
 *
 * @param {string} fieldName 字段名
 * @returns {void}
 */
function openTimePicker(fieldName) {
  activeTimeField.value = fieldName
  showPicker.value = true
}

/**
 * 确认选中的日期时间并写回当前字段。
 *
 * @param {string} val 时间字符串
 * @returns {void}
 */
function onTimeConfirm(val) {
  form[activeTimeField.value] = val
}

/**
 * 处理通用下拉选项变更。
 *
 * @param {string} fieldName 字段名
 * @param {string[]} options 选项数组
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onOptionChange(fieldName, options, e) {
  form[fieldName] = options[Number(e?.detail?.value || 0)] || ''
}

/**
 * 校验并提交宝宝日常记录（新增模式支持可选签字）。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  if (!form.babyId) {
    uni.showToast({ title: '请选择宝宝姓名', icon: 'none' })
    return
  }
  if (!form.recordTime) {
    uni.showToast({ title: '请选择记录时间', icon: 'none' })
    return
  }
  form.photoList = imgUrls.value.slice()
  const payload = { ...form }

  if (recordId.value) {
    try {
      await postByEndpoint('babyRoutineUpdate', payload)
      uni.showToast({ title: '提交成功', icon: 'none' })
      setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
    } catch (err) {
      uni.showToast({ title: err?.message || '提交失败', icon: 'none' })
    }
    return
  }

  uni.showModal({
    title: '提示',
    content: '提交成功，是否去签字',
    success: async (res) => {
      if (res.confirm) {
        uni.navigateTo({
          url: `/sub-pages/sales-section-sub/salesSection/sign/index?Interface=babyRoutineinsert&from=${JSON.stringify(payload)}`,
        })
      } else if (res.cancel) {
        try {
          await postByEndpoint('babyRoutineinsert', payload)
          uni.showToast({ title: '提交成功', icon: 'none' })
          setTimeout(() => uni.navigateBack({ delta: 1 }), 1500)
        } catch (err) {
          uni.showToast({ title: err?.message || '提交失败', icon: 'none' })
        }
      }
    },
  })
}

onLoad(async (options = {}) => {
  recordId.value = keepRawId(options.id)
  try {
    const [fields, babies] = await Promise.all([
      fetchFieldConfig('biz_baby_routine'),
      options.customerId ? fetchBabyDetailByCustomerId(options.customerId) : Promise.resolve([]),
    ])
    fieldList.value = Array.isArray(fields) ? fields : []
    babyList.value = Array.isArray(babies) ? babies : []
    if (recordId.value) {
      const detail = await getByEndpoint('babyRoutineDetail', { id: recordId.value })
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
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 28rpx;
}

.row-label {
  color: #333333;
  width: 40%;
  flex-shrink: 0;
}

.req {
  color: #ff0000;
  margin-right: 4rpx;
}

.row-val {
  color: #333333;
  width: 60%;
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

.section-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 14rpx;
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
