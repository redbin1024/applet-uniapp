<template>
  <view class="main">
    <view class="section-title">客户信息</view>
    <view class="form-card">
      <view class="form-row">
        <view class="form-label"><text class="required">*</text>客户姓名</view>
        <input
          v-model="form.name"
          class="form-input"
          type="text"
          placeholder="请输入"
          placeholder-style="color:#c0c4cc;"
        />
      </view>
      <view class="form-divider"></view>

      <view class="form-row form-row-col">
        <view class="form-label"><text class="required">*</text>联系方式</view>
        <view class="form-contact-row">
          <input
            v-model="form.tel"
            class="form-input contact-input"
            type="text"
            placeholder="手机号"
            placeholder-style="color:#c0c4cc;"
          />
          <text class="contact-or">或</text>
          <input
            v-model="form.wechat"
            class="form-input contact-input"
            type="text"
            placeholder="微信号"
            placeholder-style="color:#c0c4cc;"
          />
        </view>
      </view>
      <view class="form-divider"></view>

      <picker
        :value="sourceIndex"
        :range="sourceList"
        range-key="name"
        @change="handleSourceChange"
      >
        <view class="form-row form-picker-row">
          <view class="form-label"><text class="required">*</text>线索来源</view>
          <view class="form-picker-val">
            <text :class="sourceName ? 'form-val' : 'form-placeholder'">
              {{ sourceName || '请选择' }}
            </text>
            <text class="arrow-right">›</text>
          </view>
        </view>
      </picker>
      <view class="form-divider"></view>

      <picker mode="date" :value="form.birthday" @change="handleBirthdayChange">
        <view class="form-row form-picker-row">
          <view class="form-label"><text class="required">*</text>宝妈生日</view>
          <view class="form-picker-val">
            <text :class="form.birthday ? 'form-val' : 'form-placeholder'">
              {{ form.birthday || '请选择' }}
            </text>
            <text class="arrow-right">›</text>
          </view>
        </view>
      </picker>
      <view class="form-divider"></view>

      <view class="form-row">
        <view class="form-label"><text class="required">*</text>地址</view>
        <input
          v-model="form.address"
          class="form-input form-input-right"
          type="text"
          placeholder="请输入地址"
          placeholder-style="color:#c0c4cc;"
        />
      </view>
    </view>

    <view class="section-title">备注</view>
    <view class="form-card">
      <textarea
        v-model="form.notes"
        class="form-textarea"
        placeholder="请输入备注内容（选填）"
        placeholder-style="color:#c0c4cc;"
        auto-height
      />
    </view>

    <view class="black"></view>

    <view class="btn">
      <view class="btn1" @tap="handleSubmit">确定</view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  addCkCustomer,
  fetchChannelPage,
  fetchCkCustomerDetail,
  updateCkCustomer,
} from '../../../api.js'

const customerId = ref('')
const sourceList = ref([])
const sourceIndex = ref(0)
const sourceName = ref('')

const form = reactive({
  name: '',
  tel: '',
  wechat: '',
  wechat2: '',
  birthday: '',
  address: '',
  notes: '',
})

/**
 * 加载线索来源渠道列表。
 */
async function loadSourceList() {
  try {
    const rows = await fetchChannelPage({ pageSize: 100, pageNum: 1 })
    sourceList.value = rows.map((item) => ({
      name: item.channelName,
      id: item.id,
    }))
  } catch {
    sourceList.value = []
  }
}

/**
 * 加载已有产康客户详情并回显到表单。
 *
 * @param {string} id 客户 ID
 */
async function loadDetail(id) {
  try {
    const data = await fetchCkCustomerDetail({ id })
    form.name = data.name || ''
    form.tel = data.tel || ''
    form.wechat = data.wechat || ''
    form.wechat2 = data.customerWechat || ''
    form.birthday = data.birthday || ''
    form.address = data.address || ''
    form.notes = data.notes || ''
    sourceName.value = data.source || ''
    const idx = sourceList.value.findIndex((item) => item.name === data.source)
    if (idx !== -1) sourceIndex.value = idx
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  }
}

/**
 * 选择线索来源。
 *
 * @param {any} e picker change 事件
 */
function handleSourceChange(e) {
  const idx = Number(e.detail.value)
  sourceIndex.value = idx
  const item = sourceList.value[idx]
  if (item) {
    sourceName.value = item.name
  }
}

/**
 * 选择宝妈生日。
 *
 * @param {any} e picker change 事件
 */
function handleBirthdayChange(e) {
  form.birthday = e.detail.value
}

/**
 * 校验并提交产康客户新增或修改表单。
 */
async function handleSubmit() {
  if (!form.name) {
    uni.showToast({ title: '请输入客户姓名', icon: 'none' })
    return
  }
  if (!form.tel && !form.wechat) {
    uni.showToast({ title: '请输入手机号或微信号', icon: 'none' })
    return
  }
  if (!sourceName.value) {
    uni.showToast({ title: '请选择线索来源', icon: 'none' })
    return
  }

  const payload = {
    name: form.name,
    tel: form.tel || form.wechat,
    wechat: form.wechat,
    customerWechat: form.wechat2,
    source: sourceName.value,
    birthday: form.birthday,
    address: form.address,
    notes: form.notes,
  }

  try {
    if (customerId.value) {
      payload.id = customerId.value
      await updateCkCustomer(payload)
    } else {
      await addCkCustomer(payload)
    }
    uni.showToast({ title: customerId.value ? '修改成功' : '新增成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    uni.showToast({
      title: err.message || (customerId.value ? '修改失败' : '新增失败'),
      icon: 'none',
    })
  }
}

onLoad(async (options) => {
  await loadSourceList()
  if (options?.id) {
    customerId.value = String(options.id)
    await loadDetail(customerId.value)
  }
})
</script>

<style scoped lang="scss">
page {
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
  min-height: 100vh;
}
.main {
  min-height: 100vh;
  padding: 24rpx 24rpx 0;
  background: linear-gradient(160deg, #eef4ff 0%, #f8f9fb 50%);
  box-sizing: border-box;
}
.section-title {
  font-size: 24rpx;
  color: #94a3b8;
  font-weight: 500;
  letter-spacing: 1rpx;
  padding: 0 8rpx;
  margin: 8rpx 0 12rpx;
}
.form-card {
  background: #fff;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  padding: 0 32rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
}
.form-divider {
  height: 1rpx;
  background: #f1f5f9;
}
.form-row {
  display: flex;
  align-items: center;
  min-height: 104rpx;
  padding: 20rpx 0;
  box-sizing: border-box;
}
.form-row-col {
  flex-direction: column;
  align-items: flex-start;
  gap: 16rpx;
}
.form-picker-row {
  justify-content: space-between;
}
.form-label {
  font-size: 28rpx;
  color: #334155;
  font-weight: 500;
  flex-shrink: 0;
  min-width: 160rpx;
}
.required {
  color: #f43f5e;
  margin-right: 4rpx;
}
.form-input {
  flex: 1;
  font-size: 28rpx;
  color: #334155;
  text-align: left;
  height: 64rpx;
  line-height: 64rpx;
}
.form-input-right {
  text-align: right;
}
.form-contact-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  width: 100%;
}
.contact-input {
  flex: 1;
  background: #f7f8fa;
  border-radius: 12rpx;
  padding: 0 20rpx;
  height: 72rpx;
  line-height: 72rpx;
  font-size: 26rpx;
}
.contact-or {
  font-size: 26rpx;
  color: #94a3b8;
  flex-shrink: 0;
}
.form-picker-val {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex: 1;
  justify-content: flex-end;
}
.form-placeholder {
  font-size: 28rpx;
  color: #c0c4cc;
}
.form-val {
  font-size: 28rpx;
  color: #334155;
  font-weight: 500;
}
.arrow-right {
  font-size: 32rpx;
  color: #c0c4cc;
}
.form-textarea {
  width: 100%;
  font-size: 28rpx;
  color: #334155;
  min-height: 160rpx;
  padding: 24rpx 0;
  line-height: 1.6;
}
.black {
  height: 160rpx;
}
.btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.06);
  z-index: 100;
}
.btn1 {
  background: linear-gradient(135deg, #3f6fff 0%, #2855e0 100%);
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
  border-radius: 44rpx;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  box-shadow: 0 8rpx 24rpx rgba(63, 111, 255, 0.25);
}
</style>
