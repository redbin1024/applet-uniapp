<template>
  <view class="main">
    <view class="content">
      <view class="row">
        <view class="row-label">宝妈姓名</view>
        <view class="row-val">{{ momInfo.momName || '--' }}</view>
      </view>

      <view v-if="isEnabled(1)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">入住房号</view>
          <view class="row-val">
            <input v-model="form.roomNumber" class="row-input" disabled placeholder="入住房号" />
          </view>
        </view>
      </view>

      <view v-if="isEnabled(2)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label"><text class="req">*</text>记录时间</view>
          <view class="row-val" @tap="showPicker = true">
            {{ form.recordTime || '请选择记录时间' }}
          </view>
        </view>
      </view>

      <view v-if="isEnabled(3)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">分娩天数(天)</view>
          <view class="row-val">
            <input v-model="form.deliveryDays" class="row-input" placeholder="请输入分娩天数(天)" />
          </view>
        </view>
      </view>

      <view v-if="isEnabled(4)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">生产方式</view>
          <view class="row-val">
            <picker mode="selector" :range="deliveryMethodList" @change="onDeliveryChange">
              <view class="picker-row">
                <text>{{ form.deliveryMethod || '请选择生产方式' }}</text>
                <text class="caret">›</text>
              </view>
            </picker>
          </view>
        </view>
      </view>

      <view v-if="isEnabled(5)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">乳房状况</view>
          <view class="row-val">
            <input v-model="form.breastCondition" class="row-input" placeholder="请输入乳房状况" />
          </view>
        </view>
      </view>

      <view v-if="isEnabled(6)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">入住体重</view>
          <view class="row-val">
            <input v-model="form.checkinWeight" class="row-input" placeholder="请输入入住体重" />
          </view>
        </view>
      </view>

      <view v-if="isEnabled(7)">
        <view class="fgx"></view>
        <view class="row align-top">
          <view class="row-label">宫体</view>
          <view class="row-val">
            <radio-group class="check-grid" @change="(e) => onRadioChange('dietCondition', e)">
              <label v-for="opt in uterineOptions" :key="opt" class="check-item">
                <radio :value="opt" :checked="form.dietCondition === opt" color="#3F6FFF" />
                <text>{{ opt }}</text>
              </label>
            </radio-group>
          </view>
        </view>
      </view>

      <view v-if="isEnabled(8)">
        <view class="fgx"></view>
        <view class="row align-top">
          <view class="row-label">恶露</view>
          <view class="row-val">
            <radio-group class="check-grid" @change="(e) => onRadioChange('lochiaCondition', e)">
              <label v-for="opt in lochiaOptions" :key="opt" class="check-item">
                <radio :value="opt" :checked="form.lochiaCondition === opt" color="#3F6FFF" />
                <text>{{ opt }}</text>
              </label>
            </radio-group>
          </view>
        </view>
      </view>

      <view v-if="isEnabled(9)">
        <view class="fgx"></view>
        <view class="row align-top">
          <view class="row-label">颜色</view>
          <view class="row-val">
            <radio-group class="check-grid" @change="(e) => onRadioChange('lochiaColor', e)">
              <label v-for="opt in colorOptions" :key="opt" class="check-item">
                <radio :value="opt" :checked="form.lochiaColor === opt" color="#3F6FFF" />
                <text>{{ opt }}</text>
              </label>
            </radio-group>
          </view>
        </view>
      </view>

      <view v-if="isEnabled(10)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">消化系统(排便)</view>
          <view class="row-val">
            <input v-model="form.digestiveSystem" class="row-input" placeholder="请输入性状" />
          </view>
        </view>
      </view>

      <view v-if="isEnabled(11)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">体感状况(冷热)</view>
          <view class="row-val">
            <input v-model="form.bodyFeeling" class="row-input" placeholder="请输入冷热" />
          </view>
        </view>
      </view>

      <view v-if="isEnabled(12)">
        <view class="fgx"></view>
        <view class="row">
          <view class="row-label">腰骶情况(痛症)</view>
          <view class="row-val">
            <input v-model="form.lumbarSacralCondition" class="row-input" placeholder="请输入痛症" />
          </view>
        </view>
      </view>

      <view v-if="isEnabled(13)">
        <view class="fgx"></view>
        <view class="section-title">备注信息</view>
        <textarea v-model="form.notes" class="textarea" placeholder="请输入备注信息" />
      </view>

      <view v-if="isEnabled(14)">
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
import { fetchFieldConfig, getByEndpoint, keepRawId, postByEndpoint } from '../../../api.js'
import DateTimePickerModal from '../../../components/DateTimePickerModal.vue'
import PhotoUploader from '../../../components/PhotoUploader.vue'
import { useShare } from '../../../../../composables/useShare.js'

useShare()

const deliveryMethodList = ['顺产', '剖宫产']
const uterineOptions = ['硬', '软']
const lochiaOptions = ['无', '少', '中', '多']
const colorOptions = ['无', '黄白', '淡红', '暗红', '鲜红']

const recordId = ref('')
const momInfo = ref({})
const fieldList = ref([])
const imgUrls = ref([])
const showPicker = ref(false)

const form = reactive({
  recordTime: '',
  roomNumber: '',
  deliveryDays: '',
  deliveryMethod: '',
  breastCondition: '',
  checkinWeight: '',
  dietCondition: '',
  lochiaCondition: '',
  lochiaColor: '',
  digestiveSystem: '',
  bodyFeeling: '',
  lumbarSacralCondition: '',
  notes: '',
  photoList: [],
  customerId: '',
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
 * 处理生产方式选择器变更。
 *
 * @param {any} e 选择器事件
 * @returns {void}
 */
function onDeliveryChange(e) {
  form.deliveryMethod = deliveryMethodList[Number(e?.detail?.value || 0)] || ''
}

/**
 * 处理单选评估项变更。
 *
 * @param {string} key 字段键名
 * @param {any} e 单选事件
 * @returns {void}
 */
function onRadioChange(key, e) {
  form[key] = e?.detail?.value || ''
}

/**
 * 确认查房记录时间。
 *
 * @param {string} val 时间字符串
 * @returns {void}
 */
function onTimeConfirm(val) {
  form.recordTime = val
}

/**
 * 将后端返回的宝妈查房记录回填至表单。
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
 * 校验并提交宝妈查房记录（新增模式支持可选签字）。
 *
 * @returns {Promise<void>}
 */
async function handleSubmit() {
  if (!form.recordTime) {
    uni.showToast({ title: '请选择记录时间', icon: 'none' })
    return
  }
  form.photoList = imgUrls.value.slice()
  const payload = { ...form }

  if (recordId.value) {
    try {
      await postByEndpoint('bamaRoundsUpdate', payload)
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
          url: `/sub-pages/sales-section-sub/salesSection/sign/index?Interface=bamaRoundsinsert&from=${JSON.stringify(payload)}`,
        })
      } else if (res.cancel) {
        try {
          await postByEndpoint('bamaRoundsinsert', payload)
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
  const cId = keepRawId(options.customerId)
  recordId.value = keepRawId(options.id)
  form.customerId = cId

  try {
    const [fields, info] = await Promise.all([
      fetchFieldConfig('biz_mother_rounds'),
      cId ? getByEndpoint('bamaCareGetMomInfo', { customerId: cId }) : Promise.resolve({}),
    ])
    fieldList.value = Array.isArray(fields) ? fields : []
    momInfo.value = info || {}
    if (info?.roomNumber) {
      form.roomNumber = info.roomNumber
    }

    if (recordId.value) {
      const detail = await getByEndpoint('bamaRoundsDetail', { id: recordId.value })
      applyFormData(detail)
    } else if (cId) {
      const latest = await getByEndpoint('getmotherrounds', { customerId: cId })
      if (latest) {
        applyFormData(latest)
        form.customerId = cId
        if (!form.roomNumber && info?.roomNumber) {
          form.roomNumber = info.roomNumber
        }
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
