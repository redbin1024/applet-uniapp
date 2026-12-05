<script setup>
import { reactive, ref, shallowRef, watch } from 'vue'
import { getPackageList, getSuiteOptions, savePackage } from '../../../api/roomSetup.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'

const props = defineProps({
  mode: {
    type: String,
    default: 'add',
  },
  packageId: {
    type: String,
    default: '',
  },
})

const ARROW_ICON = 'http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png'

const suiteOptions = shallowRef([])
const suiteIndex = ref(0)
const suiteLabel = ref('')

const form = reactive({
  packageId: '',
  packageName: '',
  price: '',
  days: '',
  suiteId: '',
})

const saveTask = useTask(async (payload) => {
  await savePackage(payload)
  showFeedback(props.mode === 'edit' ? '修改成功' : '新增成功')
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1500)
})

/** 加载房型下拉选项并在编辑模式下匹配已有套餐 */
async function initData() {
  try {
    suiteOptions.value = await getSuiteOptions()
    if (props.mode === 'edit' && props.packageId) {
      const list = await getPackageList()
      const target = list.find(item => String(item.packageId) === String(props.packageId))
      if (target) {
        form.packageId = target.packageId
        form.packageName = target.packageName || ''
        form.price = target.price ?? ''
        form.days = target.days ?? ''
        form.suiteId = target.suiteId || ''
        const idx = suiteOptions.value.findIndex(opt => String(opt.value) === String(target.suiteId))
        if (idx >= 0) {
          suiteIndex.value = idx
          suiteLabel.value = suiteOptions.value[idx].label
        } else {
          suiteLabel.value = target.suiteName || ''
        }
      }
    }
  } catch (err) {
    showFeedback(err?.message || '加载套餐数据失败')
  }
}

watch(
  () => props.packageId,
  () => {
    initData()
  },
  { immediate: true },
)

/** 选择套餐绑定的房型 */
function onSuiteChange(event) {
  const index = Number(event.detail.value)
  const item = suiteOptions.value[index]
  if (!item) return
  suiteIndex.value = index
  form.suiteId = item.value
  suiteLabel.value = item.label
}

/** 校验表单并保存套餐 */
function handleSubmit() {
  if (!form.packageName.trim()) {
    showFeedback('请输入套餐名称')
    return
  }
  if (String(form.price).trim() === '') {
    showFeedback('请输入套餐价值')
    return
  }
  if (String(form.days).trim() === '') {
    showFeedback('请输入入住天数')
    return
  }
  if (!form.suiteId) {
    showFeedback('请选择房型')
    return
  }
  const payload = {
    packageName: form.packageName.trim(),
    price: Number(form.price),
    days: Number(form.days),
    suiteId: form.suiteId,
  }
  if (props.mode === 'edit' && form.packageId) {
    payload.packageId = form.packageId
  }
  saveTask.run(payload)
}

/** 取消操作并返回上一页 */
function handleCancel() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="main">
    <view class="content">
      <view class="content1_2">基本信息</view>

      <view class="content2">
        <view class="content1_1">套餐名称</view>
        <view class="content2_1">
          <input v-model="form.packageName" type="text" placeholder="请输入套餐名称" />
        </view>
      </view>

      <view class="content2">
        <view class="content1_1">套餐价值</view>
        <view class="content2_1">
          <input v-model="form.price" type="digit" placeholder="请输入套餐价值" />
        </view>
      </view>

      <view class="content2">
        <view class="content1_1">入住天数</view>
        <view class="content2_1">
          <input v-model="form.days" type="number" placeholder="请输入入住天数" />
        </view>
      </view>

      <view class="content2">
        <view class="content1_1">房型</view>
        <view class="content2_1">
          <picker mode="selector" :value="suiteIndex" :range="suiteOptions" range-key="label" @change="onSuiteChange">
            <view class="pickers">
              <view class="picker" :class="{ filled: suiteLabel }">
                {{ suiteLabel || '请选择房型' }}
              </view>
              <image :src="ARROW_ICON" class="picker-arrow" />
            </view>
          </picker>
        </view>
      </view>

      <view class="logBtn" @tap="handleSubmit">
        {{ saveTask.pending.value ? '保存中...' : '保存' }}
      </view>
      <view class="cancel" @tap="handleCancel">取消</view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  min-height: 100vh;
  background: #ffffff;
  padding: 24rpx 0 60rpx;
  box-sizing: border-box;
}

.content1_1 {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.content1_2 {
  color: #333333;
  font-size: 36rpx;
  padding: 0 32rpx;
  font-weight: bold;
}

.content2 {
  padding: 24rpx 32rpx;
}

.content2_1 {
  padding: 26rpx 24rpx;
  background: #f9f9f9;
  border-radius: 8rpx;
  margin-top: 20rpx;
}

.pickers {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.picker {
  color: #8f959e;
  font-size: 28rpx;
}

.picker.filled {
  color: #333333;
}

.picker-arrow {
  width: 18rpx;
  height: 12rpx;
  margin-left: 10rpx;
}

.logBtn {
  width: 90%;
  height: 104rpx;
  background: #3f6fff;
  color: #ffffff;
  font-size: 32rpx;
  text-align: center;
  line-height: 104rpx;
  border-radius: 200rpx;
  margin: 46rpx auto 0;
}

.cancel {
  width: 90%;
  height: 104rpx;
  background: #ebebeb;
  color: #777777;
  font-size: 32rpx;
  text-align: center;
  line-height: 104rpx;
  border-radius: 200rpx;
  margin: 20rpx auto 0;
}
</style>
