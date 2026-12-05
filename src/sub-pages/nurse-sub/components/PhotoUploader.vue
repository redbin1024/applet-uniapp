<template>
  <view class="uploader-wrap">
    <view class="uploader-title">{{ title }}</view>
    <view class="photo-grid">
      <view class="photo-add" @tap="handleAdd">
        <image
          src="http://cdn.xiaodingdang1.com/2025/02/13/b13771880a464b9bb8737fbd96e18076.png"
          mode="aspectFit"
          class="add-icon"
        />
      </view>
      <view v-for="(url, idx) in modelValue" :key="url + idx" class="photo-item">
        <image
          :src="url"
          mode="aspectFill"
          class="photo-img"
          @tap="previewPhotoList(modelValue, idx)"
        />
        <image
          src="http://cdn.xiaodingdang1.com/2025/02/20/4e3b181db4e54c1ca28ce3c6b45546f9.png"
          mode="aspectFit"
          class="del-icon"
          @tap.stop="handleRemove(idx)"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { chooseAndUploadPhotos, previewPhotoList } from '../utils/fieldLabels.js'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  title: {
    type: String,
    default: '添加照片',
  },
  maxCount: {
    type: Number,
    default: 9,
  },
})

const emit = defineEmits(['update:modelValue'])

/**
 * 选择本地图片并上传至 OSS 后追加到列表。
 *
 * @returns {Promise<void>}
 */
async function handleAdd() {
  const remain = Math.max(props.maxCount - props.modelValue.length, 1)
  const urls = await chooseAndUploadPhotos(remain)
  if (urls.length) {
    emit('update:modelValue', props.modelValue.concat(urls))
  }
}

/**
 * 删除指定下标的已上传图片。
 *
 * @param {number} idx 图片索引
 * @returns {void}
 */
function handleRemove(idx) {
  const next = props.modelValue.slice()
  next.splice(idx, 1)
  emit('update:modelValue', next)
}
</script>

<style scoped lang="scss">
.uploader-wrap {
  margin-top: 16rpx;
}

.uploader-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.photo-add {
  height: 196rpx;
  border: 2rpx dashed #a8a8a8;
  background: #f7f7f7;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-icon {
  width: 52rpx;
  height: 44rpx;
}

.photo-item {
  position: relative;
  height: 196rpx;
  border-radius: 12rpx;
  overflow: visible;
}

.photo-img {
  width: 100%;
  height: 100%;
  border-radius: 12rpx;
}

.del-icon {
  position: absolute;
  top: -12rpx;
  right: -12rpx;
  width: 36rpx;
  height: 36rpx;
  z-index: 2;
}
</style>
