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
          <view class="row-val" @tap="showPicker = true">
            {{ form.recordTime || '请选择记录时间' }}
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(2)">
        <view class="row">
          <view class="row-label">大便颜色</view>
          <view class="row-val">
            <input v-model="form.stoolColor" class="row-input" placeholder="请输入大便颜色" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(3)">
        <view class="row">
          <view class="row-label">大便性状</view>
          <view class="row-val">
            <input v-model="form.stoolConsistency" class="row-input" placeholder="请输入大便性状" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(4)">
        <view class="row">
          <view class="row-label">大便量</view>
          <view class="row-val">
            <input v-model="form.stoolAmount" class="row-input" placeholder="请输入大便量" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(5)">
        <view class="row">
          <view class="row-label">换尿不湿(次)</view>
          <view class="row-val">
            <input v-model="form.diaperChangeCount" class="row-input" placeholder="请输入次数" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(6)">
        <view class="row">
          <view class="row-label">小便</view>
          <view class="row-val">
            <picker mode="selector" :range="urineList" @change="onUrineChange">
              <view class="picker-row">
                <text>{{ form.urine || '请选择小便情况' }}</text>
                <text class="caret">›</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(7)">
        <view class="row">
          <view class="row-label">小便次数(次)</view>
          <view class="row-val">
            <input v-model="form.urineCount" class="row-input" placeholder="请输入小便次数" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(8)">
        <view class="row">
          <view class="row-label">异常情况</view>
          <view class="row-val">
            <picker mode="selector" :range="abnormalList" @change="onAbnormalChange">
              <view class="picker-row">
                <text>{{ form.abnormalCondition || '请选择异常情况' }}</text>
                <text class="caret">›</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(9)">
        <view class="section-title">备注信息</view>
        <textarea v-model="form.notes" class="textarea" placeholder="请输入备注信息" />
      </view>

      <view v-if="isEnabled(10)">
        <PhotoUploader v-model="imgUrls" />
      </view>
    </view>

    <view class="bottom-spacer"></view>
    <view class="bottom-bar">
      <view class="submit-btn" @tap="handleSubmit">提交</view>
    </view>

    <DateTimePickerModal
      :show="showPicker"
      :value="form.recordTime"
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

const urineList = ['有', '无']
const abnormalList = ['正常', '异常']

const recordId = ref('')
const babyList = ref([])
const babyName = ref('')
const fieldList = ref([])
const imgUrls = ref([])
const showPicker = ref(false)

const form = reactive({
  babyId: '',
  recordTime: '',
  stoolColor: '',
  stoolConsistency: '',
  stoolAmount: '',
  diaperChangeCount: '',
  urine: '',
  urineCount: '',
  abnormalCondition: '',
  photoList: [],
  notes: '',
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
 * 将后端返回的尿布记录合并至表单。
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
      stoolColor: '',
      stoolConsistency: '',
      stoolAmount: '',
      diaperChangeCount: '',
      urine: '',
      urineCount: '',
      abnormalCondition: '',
      photoList: [],
      notes: '',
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
 * 选择宝宝并回填该宝宝最近一次尿布记录。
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
    const latest = await getByEndpoint('getbabydiaper', { babyId: bId })
    applyFormData(latest, bId)
    form.babyId = bId
  } catch (err) {
    console.error('获取最近尿布记录失败:', err)
  }
}

/**
 * 选择小便情况。
 *
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onUrineChange(e) {
  form.urine = urineList[Number(e?.detail?.value || 0)] || ''
}

/**
 * 选择异常情况。
 *
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onAbnormalChange(e) {
  form.abnormalCondition = abnormalList[Number(e?.detail?.value || 0)] || ''
}

/**
 * 确认记录时间。
 *
 * @param {string} val 时间字符串
 * @returns {void}
 */
function onTimeConfirm(val) {
  form.recordTime = val
}

/**
 * 校验并提交尿布记录（新增模式支持可选签字）。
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
      await postByEndpoint('babyDiaperUpdate', payload)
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
          url: `/sub-pages/sales-section-sub/salesSection/sign/index?Interface=babyDiaperinsert&from=${JSON.stringify(payload)}`,
        })
      } else if (res.cancel) {
        try {
          await postByEndpoint('babyDiaperinsert', payload)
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
      fetchFieldConfig('biz_baby_diaper'),
      options.customerId ? fetchBabyDetailByCustomerId(options.customerId) : Promise.resolve([]),
    ])
    fieldList.value = Array.isArray(fields) ? fields : []
    babyList.value = Array.isArray(babies) ? babies : []
    if (recordId.value) {
      const detail = await getByEndpoint('babyDiaperDetail', { id: recordId.value })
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
  width: 36%;
  flex-shrink: 0;
}

.req {
  color: #ff0000;
  margin-right: 4rpx;
}

.row-val {
  color: #333333;
  width: 64%;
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
