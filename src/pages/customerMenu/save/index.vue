<script setup>
import { reactive, ref, shallowRef } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { createDailyMenu, getCustomerMenu, updateDailyMenu } from '../../../api/customerMenu.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const mealFields = [
  { key: 'breakfast', icon: '🌅', label: '早餐', placeholder: '请输入早餐品名' },
  { key: 'morningTea', icon: '🍵', label: '上午茶', placeholder: '请输入上午茶品名' },
  { key: 'lunch', icon: '☀️', label: '午餐', placeholder: '请输入午餐品名' },
  { key: 'afternoonTea', icon: '🍰', label: '下午茶', placeholder: '请输入下午茶品名' },
  { key: 'dinner', icon: '🌙', label: '晚餐', placeholder: '请输入晚餐品名' },
  { key: 'nightSnack', icon: '🥛', label: '夜宵', placeholder: '请输入夜宵品名' },
]

const customerMenu = shallowRef(null)
const roomNumber = ref('')
const date = ref('')

const form = reactive({
  id: '',
  breakfast: '',
  morningTea: '',
  lunch: '',
  afternoonTea: '',
  dinner: '',
  nightSnack: '',
  menuDate: '',
  isStandard: false,
  customerId: '',
  roomNumber: '',
})

const saveTask = useTask(async () => {
  const isUpdate = Boolean(customerMenu.value?.id)
  if (isUpdate) {
    form.id = customerMenu.value.id
    await updateDailyMenu({ ...form })
  } else {
    await createDailyMenu({ ...form })
  }
  showFeedback(isUpdate ? '修改成功' : '新增成功', { icon: 'success' })
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1500)
})

/** 加载指定客户在指定日期的个性化餐单数据 */
async function loadCustomerMenu(customerId, targetDate) {
  if (!customerId || !targetDate) return
  try {
    const menu = await getCustomerMenu(customerId, targetDate)
    if (!menu) return
    customerMenu.value = menu
    form.id = menu.id || ''
    form.breakfast = menu.breakfast || ''
    form.morningTea = menu.morningTea || ''
    form.lunch = menu.lunch || ''
    form.afternoonTea = menu.afternoonTea || ''
    form.dinner = menu.dinner || ''
    form.nightSnack = menu.nightSnack || ''
  } catch (err) {
    showFeedback(err?.message || '获取客户餐单失败')
  }
}

onLoad((options = {}) => {
  roomNumber.value = options.roomNumber || ''
  date.value = options.date || ''
  form.customerId = options.customerId || ''
  form.menuDate = options.date || ''
  form.roomNumber = options.roomNumber || ''
  loadCustomerMenu(options.customerId, options.date)
})
</script>

<template>
  <view class="main">
    <!-- 基础信息展示卡片 -->
    <view class="calendar-container">
      <view class="calendar-title">基础信息</view>
      <view class="fgx" />
      <view class="form-item">
        <text class="label">客户信息</text>
        <text class="value">{{ customerMenu?.customerName || '--' }}</text>
      </view>
      <view class="fgx" />
      <view class="form-item">
        <text class="label">入住房号</text>
        <text class="value">{{ roomNumber || '--' }}</text>
      </view>
      <view class="fgx" />
      <view class="form-item">
        <text class="label">联系电话</text>
        <text class="value">{{ customerMenu?.phone || '--' }}</text>
      </view>
      <view class="fgx" />
      <view class="form-item">
        <text class="label">用餐日期</text>
        <text class="value">{{ date || '--' }}</text>
      </view>
    </view>

    <!-- 6 餐次录入卡片 -->
    <view v-for="meal in mealFields" :key="meal.key" class="mealType">
      <view class="mealType1">
        <view class="mealType-1">{{ meal.icon }}</view>
        <view class="mealType-2">{{ meal.label }}</view>
      </view>
      <view class="mealType-3">
        <textarea
          v-model="form[meal.key]"
          :auto-height="true"
          :placeholder="meal.placeholder"
          class="textarea"
        />
      </view>
    </view>

    <view class="black" />

    <!-- 底部保存栏 -->
    <view class="bottomSave">
      <view class="save" @tap="saveTask.run()">
        {{ saveTask.pending.value ? '保存中...' : '确认保存' }}
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  background: linear-gradient(135deg, #f0f6ff 0%, #fcf5ed 100%);
  padding: 32rpx 24rpx;
  min-height: 100vh;
  box-sizing: border-box;
}

.calendar-container {
  width: 100%;
  padding: 32rpx 28rpx;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-radius: 32rpx;
  box-shadow: 0 10rpx 40rpx rgba(63, 111, 255, 0.04);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  margin-bottom: 32rpx;
}

.calendar-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #2b303a;
  margin-bottom: 24rpx;
  padding-left: 12rpx;
  border-left: 6rpx solid #3f6fff;
}

.fgx {
  height: 1rpx;
  background: rgba(0, 0, 0, 0.04);
  margin: 16rpx 0;
}

.form-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12rpx 0;
}

.label {
  font-size: 26rpx;
  color: #8a94a6;
  font-weight: 500;
}

.value {
  font-size: 26rpx;
  color: #2b303a;
  font-weight: bold;
}

.mealType {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-radius: 28rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.02);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}

.mealType1 {
  display: flex;
  align-items: center;
  margin-bottom: 18rpx;
}

.mealType-1 {
  width: 52rpx;
  height: 52rpx;
  background: rgba(74, 120, 255, 0.08);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 26rpx;
  font-size: 28rpx;
}

.mealType-2 {
  color: #2b303a;
  font-size: 28rpx;
  font-weight: bold;
  margin-left: 16rpx;
}

.mealType-3 {
  background: rgba(246, 248, 255, 0.6);
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  border: 1rpx solid rgba(63, 111, 255, 0.05);
}

.textarea {
  min-height: 100rpx;
  width: 100%;
  font-size: 26rpx;
  color: #2b303a;
  line-height: 38rpx;
}

.black {
  height: 180rpx;
}

.bottomSave {
  width: 100%;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(15px);
  padding: 20rpx 32rpx calc(28rpx + env(safe-area-inset-bottom));
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 99;
  box-sizing: border-box;
  border-top: 1rpx solid rgba(0, 0, 0, 0.05);
}

.save {
  background: linear-gradient(135deg, #4a78ff, #3f6fff);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: bold;
  height: 88rpx;
  border-radius: 44rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 8rpx 20rpx rgba(63, 111, 255, 0.3);
}
</style>
