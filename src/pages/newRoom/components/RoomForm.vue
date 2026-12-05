<script setup>
import { reactive, ref, shallowRef, watch } from 'vue'
import { getLevelList, getRoomInfoMp, getSuiteOptions, saveRoom } from '../../../api/roomSetup.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'

const props = defineProps({
  mode: {
    type: String,
    default: 'add',
  },
  roomId: {
    type: String,
    default: '',
  },
})

const ARROW_ICON = 'http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png'

const levelList = shallowRef([])
const suiteOptions = shallowRef([])
const levelIndex = ref(0)
const suiteIndex = ref(0)
const floorNumber = ref('')
const suiteLabel = ref('')

const form = reactive({
  roomId: '',
  levelId: '',
  roomNumber: '',
  suiteId: '',
})

const saveTask = useTask(async (payload) => {
  await saveRoom(payload)
  showFeedback(props.mode === 'edit' ? '修改成功' : '新增成功')
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1500)
})

/** 加载楼层与房型下拉选项 */
async function loadOptions() {
  try {
    const [levels, suites] = await Promise.all([getLevelList(), getSuiteOptions()])
    levelList.value = levels
    suiteOptions.value = suites
  } catch (err) {
    showFeedback(err?.message || '加载基础选项失败')
  }
}

/** 编辑模式下回填指定房间详情 */
async function loadRoomDetail(id) {
  if (!id) return
  try {
    const data = await getRoomInfoMp(id)
    form.roomId = id
    form.levelId = data.levelId || ''
    form.roomNumber = data.roomNumber ?? ''
    form.suiteId = data.suiteId || ''
    floorNumber.value = data.levelName || ''
    suiteLabel.value = data.suiteName || ''
  } catch (err) {
    showFeedback(err?.message || '获取房间详情失败')
  }
}

loadOptions()

watch(
  () => props.roomId,
  (id) => {
    if (props.mode === 'edit' && id) {
      loadRoomDetail(id)
    }
  },
  { immediate: true },
)

/** 选择房间所属楼层 */
function onLevelChange(event) {
  const index = Number(event.detail.value)
  const item = levelList.value[index]
  if (!item) return
  levelIndex.value = index
  form.levelId = item.levelId
  floorNumber.value = item.floorNumber
}

/** 选择房间所属房型 */
function onSuiteChange(event) {
  const index = Number(event.detail.value)
  const item = suiteOptions.value[index]
  if (!item) return
  suiteIndex.value = index
  form.suiteId = item.value
  suiteLabel.value = item.label
}

/** 校验表单并保存房间信息 */
function handleSubmit() {
  if (!form.levelId) {
    showFeedback('请选择楼层')
    return
  }
  if (!String(form.roomNumber || '').trim()) {
    showFeedback('请填写房间号')
    return
  }
  if (!form.suiteId) {
    showFeedback('请选择房型')
    return
  }
  const payload = {
    levelId: form.levelId,
    roomNumber: String(form.roomNumber).trim(),
    suiteId: form.suiteId,
  }
  if (props.mode === 'edit' && form.roomId) {
    payload.roomId = form.roomId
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
      <view class="content2">
        <view class="content1_1">楼层</view>
        <view class="content2_1">
          <picker mode="selector" :value="levelIndex" :range="levelList" range-key="floorNumber" @change="onLevelChange">
            <view class="pickers">
              <view class="picker" :class="{ filled: floorNumber }">
                {{ floorNumber || '请选择楼层' }}
              </view>
              <image :src="ARROW_ICON" class="picker-arrow" />
            </view>
          </picker>
        </view>
      </view>

      <view class="content2">
        <view class="content1_1">房间号</view>
        <view class="content2_1">
          <input v-model="form.roomNumber" type="text" placeholder="请输入房间号" />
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
  padding-bottom: 60rpx;
  box-sizing: border-box;
}

.content1_1 {
  color: #333333;
  font-size: 30rpx;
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
