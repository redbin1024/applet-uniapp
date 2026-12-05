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
          <view class="row-label">房间温度</view>
          <view class="row-val">
            <input v-model="form.roomTemperature" class="row-input" placeholder="请输入房间温度" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(3)">
        <view class="row">
          <view class="row-label">房间湿度</view>
          <view class="row-val">
            <input v-model="form.roomHumidity" class="row-input" placeholder="请输入房间湿度" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(4)">
        <view class="row">
          <view class="row-label">洗澡时长</view>
          <view class="row-val">
            <input v-model="form.bathDuration" class="row-input" placeholder="请输入洗澡时长" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(5)">
        <view class="row">
          <view class="row-label">体温</view>
          <view class="row-val">
            <input v-model="form.bodyTemperature" class="row-input" placeholder="请输入体温" />
          </view>
        </view>
        <view class="fgx"></view>
      </view>

      <view v-if="isEnabled(6)">
        <view class="section-title">备注信息</view>
        <textarea v-model="form.notes" class="textarea" placeholder="请输入备注信息" />
      </view>

      <view v-if="isEnabled(7)">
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

const recordId = ref('')
const babyList = ref([])
const babyName = ref('')
const fieldList = ref([])
const imgUrls = ref([])
const showPicker = ref(false)

const form = reactive({
  babyId: '',
  recordTime: '',
  roomTemperature: '',
  roomHumidity: '',
  bathDuration: '',
  bodyTemperature: '',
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
 * 将后端返回的记录字段合并至表单状态。
 *
 * @param {Record<string, any> | null} data 接口返回的记录对象
 * @param {string} [fallbackBabyId=''] 无数据时保底保留的宝宝 ID
 * @returns {void}
 */
function applyFormData(data, fallbackBabyId = '') {
  if (!data) {
    Object.assign(form, {
      babyId: fallbackBabyId,
      recordTime: '',
      roomTemperature: '',
      roomHumidity: '',
      bathDuration: '',
      bodyTemperature: '',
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
 * 切换宝宝时拉取该宝宝最近一次洗澡记录用于预填。
 *
 * @param {any} e 选择器变更事件
 * @returns {Promise<void>}
 */
async function onBabyChange(e) {
  const target = babyList.value[Number(e?.detail?.value || 0)]
  if (!target) return
  const bId = keepRawId(target.babyId)
  babyName.value = target.babyName || ''
  form.babyId = bId
  try {
    const latest = await getByEndpoint('getbabybath', { babyId: bId })
    applyFormData(latest, bId)
    form.babyId = bId
  } catch (err) {
    console.error('获取最近洗澡记录失败:', err)
  }
}

/**
 * 确认选择的记录时间。
 *
 * @param {string} val 时间字符串 YYYY-MM-DD HH:mm
 * @returns {void}
 */
function onTimeConfirm(val) {
  form.recordTime = val
}

/**
 * 校验并提交宝宝洗澡记录（新增模式支持可选签字）。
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
      await postByEndpoint('babyBathUpdate', payload)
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
          url: `/sub-pages/sales-section-sub/salesSection/sign/index?Interface=babyBathinsert&from=${JSON.stringify(payload)}`,
        })
      } else if (res.cancel) {
        try {
          await postByEndpoint('babyBathinsert', payload)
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
      fetchFieldConfig('biz_baby_bath'),
      options.customerId ? fetchBabyDetailByCustomerId(options.customerId) : Promise.resolve([]),
    ])
    fieldList.value = Array.isArray(fields) ? fields : []
    babyList.value = Array.isArray(babies) ? babies : []
    if (recordId.value) {
      const detail = await getByEndpoint('babyBathDetail', { id: recordId.value })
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
