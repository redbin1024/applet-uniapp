<script setup>
import { reactive, ref, watch } from 'vue'
import { getSuiteInfoMp, saveSuite } from '../../../api/roomSetup.js'
import { chooseAndUploadImage } from '../../../api/upload.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'

const props = defineProps({
  mode: {
    type: String,
    default: 'add',
  },
  suiteId: {
    type: String,
    default: '',
  },
})

const UPLOAD_ICON = 'http://cdn.xiaodingdang1.com/2024/10/17/5d82a5eccca14ca2898924dc92628557.png'
const ARROW_ICON = 'http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png'

const bedTypeList = [
  { label: '1.2米单人床' },
  { label: '1.35米床' },
  { label: '1.5米大床' },
  { label: '1.8米大床' },
  { label: '2米大床' },
]
const orientationList = [
  { label: '东' },
  { label: '南' },
  { label: '西' },
  { label: '北' },
  { label: '东南' },
  { label: '西南' },
  { label: '东北' },
  { label: '西北' },
]

const bedIndex = ref(0)
const orientationIndex = ref(0)
const uploading = ref(false)

const form = reactive({
  suiteId: '',
  suitePhotos: [],
  roomName: '',
  minArea: '',
  maxArea: '',
  bedType: '',
  orientation: '',
  description: '',
})

const saveTask = useTask(async (payload) => {
  await saveSuite(payload)
  showFeedback(props.mode === 'edit' ? '修改成功' : '新增成功')
  setTimeout(() => {
    uni.navigateBack({ delta: 1 })
  }, 1500)
})

/** 编辑模式下回填指定房型详情 */
async function loadSuiteDetail(id) {
  if (!id) return
  try {
    const data = await getSuiteInfoMp(id)
    form.suiteId = data.suiteId || id
    form.suitePhotos = Array.isArray(data.suitePhotos) ? [...data.suitePhotos] : []
    form.roomName = data.roomName || ''
    form.minArea = data.minArea ?? ''
    form.maxArea = data.maxArea ?? ''
    form.bedType = data.bedType || ''
    form.orientation = data.orientation || ''
    form.description = data.description || ''
  } catch (err) {
    showFeedback(err?.message || '获取房型详情失败')
  }
}

watch(
  () => props.suiteId,
  (id) => {
    if (props.mode === 'edit' && id) {
      loadSuiteDetail(id)
    }
  },
  { immediate: true },
)

/** 选择并上传房型封面照片到 OSS */
async function handleUploadImage() {
  if (uploading.value) return
  uploading.value = true
  try {
    const urls = await chooseAndUploadImage({ count: 1 })
    if (urls.length) {
      form.suitePhotos = [urls[0]]
    }
  } catch (err) {
    if (err?.message && !err.message.includes('cancel')) {
      showFeedback(err.message)
    }
  } finally {
    uploading.value = false
  }
}

/** 移除已上传的房型封面照片 */
function handleDeleteImage() {
  form.suitePhotos = []
}

/** 选择床型 */
function onBedTypeChange(event) {
  const index = Number(event.detail.value)
  const item = bedTypeList[index]
  if (!item) return
  bedIndex.value = index
  form.bedType = item.label
}

/** 选择房间朝向 */
function onOrientationChange(event) {
  const index = Number(event.detail.value)
  const item = orientationList[index]
  if (!item) return
  orientationIndex.value = index
  form.orientation = item.label
}

/** 校验表单并保存房型信息 */
function handleSubmit() {
  if (!form.suitePhotos.length) {
    showFeedback('请上传套房照片')
    return
  }
  if (!form.roomName.trim()) {
    showFeedback('请填写房型名称')
    return
  }
  if (String(form.minArea).trim() === '') {
    showFeedback('请填写房间最小面积')
    return
  }
  if (String(form.maxArea).trim() === '') {
    showFeedback('请填写房间最大面积')
    return
  }
  if (!form.bedType) {
    showFeedback('请选择床型')
    return
  }
  if (!form.orientation) {
    showFeedback('请选择朝向')
    return
  }
  const payload = {
    suitePhotos: form.suitePhotos,
    roomName: form.roomName.trim(),
    minArea: form.minArea,
    maxArea: form.maxArea,
    bedType: form.bedType,
    orientation: form.orientation,
    description: form.description,
  }
  if (props.mode === 'edit' && form.suiteId) {
    payload.suiteId = form.suiteId
  }
  saveTask.run(payload)
}

/** 取消并返回上一页 */
function handleCancel() {
  uni.navigateBack({ delta: 1 })
}
</script>

<template>
  <view class="main">
    <view class="content">
      <view class="content2">
        <view v-if="!form.suitePhotos.length" class="uploadingImg" @tap="handleUploadImage">
          <image :src="UPLOAD_ICON" class="upload-icon" />
          <view class="uploadingTitle">{{ uploading ? '上传中...' : '上传图片' }}</view>
        </view>
        <view v-else class="uploadingImg1">
          <image :src="form.suitePhotos[0]" mode="aspectFill" class="preview-img" />
          <icon class="imgCancel" type="clear" size="25" @tap.stop="handleDeleteImage" />
        </view>
        <view class="hint">只能上传jpg/png文件，且不超过500kb</view>
      </view>

      <view class="content2">
        <view class="content1_1">房型名称</view>
        <view class="content2_1">
          <input v-model="form.roomName" type="text" placeholder="请输入房型名称" />
        </view>
      </view>

      <view class="content2">
        <view class="content1_1">房型面积</view>
        <view class="content2_4">
          <view class="content2_5">
            <input v-model="form.minArea" type="digit" placeholder="请输入房间面积" class="content2_6" />
            <view>m²</view>
          </view>
          <view class="content2_7">至</view>
          <view class="content2_5">
            <input v-model="form.maxArea" type="digit" placeholder="请输入房间面积" class="content2_6" />
            <view>m²</view>
          </view>
        </view>
      </view>

      <view class="content2">
        <view class="content1_1">床型</view>
        <view class="content2_1">
          <picker mode="selector" :value="bedIndex" :range="bedTypeList" range-key="label" @change="onBedTypeChange">
            <view class="pickers">
              <view class="picker" :class="{ filled: form.bedType }">
                {{ form.bedType || '请选择床型' }}
              </view>
              <image :src="ARROW_ICON" class="picker-arrow" />
            </view>
          </picker>
        </view>
      </view>

      <view class="content2">
        <view class="content1_1">房间朝向</view>
        <view class="content2_1">
          <picker mode="selector" :value="orientationIndex" :range="orientationList" range-key="label" @change="onOrientationChange">
            <view class="pickers">
              <view class="picker" :class="{ filled: form.orientation }">
                {{ form.orientation || '请选择房间朝向' }}
              </view>
              <image :src="ARROW_ICON" class="picker-arrow" />
            </view>
          </picker>
        </view>
      </view>

      <view class="content2">
        <view class="content1_1">房间描述</view>
        <view class="content2_1">
          <textarea v-model="form.description" placeholder="请输入房间描述" class="desc-textarea" />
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

.desc-textarea {
  width: 100%;
  min-height: 160rpx;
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

.uploadingImg {
  border: 1rpx dashed #aaaaaa;
  width: 100%;
  text-align: center;
  padding: 94rpx 0;
  border-radius: 12rpx;
}

.upload-icon {
  width: 104rpx;
  height: 104rpx;
}

.uploadingImg1 {
  position: relative;
}

.preview-img {
  width: 100%;
  height: 343rpx;
  border: 1rpx solid #c2bfbf;
  border-radius: 12rpx;
}

.imgCancel {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
}

.uploadingTitle {
  color: #777777;
  font-size: 28rpx;
  margin-top: 12rpx;
}

.hint {
  color: #777777;
  font-size: 24rpx;
  margin-top: 20rpx;
}

.content2_4 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}

.content2_5 {
  display: flex;
  align-items: center;
  background: #f9f9f9;
  padding: 26rpx 24rpx;
  border-radius: 8rpx;
}

.content2_6 {
  width: 220rpx;
}

.content2_7 {
  font-size: 28rpx;
  color: #333333;
}
</style>
