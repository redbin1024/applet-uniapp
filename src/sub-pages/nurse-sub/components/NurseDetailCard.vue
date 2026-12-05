<template>
  <view class="detail-card">
    <view v-if="title" class="card-title">{{ title }}</view>
    <template v-for="(row, idx) in visibleRows" :key="row.key || idx">
      <view v-if="idx > 0 || title" class="fgx"></view>
      <view class="kv-row">
        <view class="kv-label">{{ row.label }}</view>
        <view class="kv-value">{{ formatValue(row) }}</view>
      </view>
    </template>

    <view v-if="showNotes" class="notes-section">
      <view class="fgx"></view>
      <view class="sub-title">{{ notesLabel }}</view>
      <textarea :value="notesValue" class="notes-area" disabled />
    </view>

    <view v-if="showPhotos" class="photos-section">
      <view class="fgx"></view>
      <view class="sub-title">{{ photosLabel }}</view>
      <view v-if="photoUrls.length === 0" class="empty-photo">暂无照片</view>
      <view v-else class="photo-grid">
        <view
          v-for="(url, pIdx) in photoUrls"
          :key="url + pIdx"
          class="photo-box"
          @tap="previewPhotoList(photoUrls, pIdx)"
        >
          <image :src="url" mode="aspectFill" class="photo-img" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { parsePhotoUrls, previewPhotoList } from '../utils/fieldLabels.js'

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  rows: {
    type: Array,
    default: () => [],
  },
  data: {
    type: Object,
    default: () => ({}),
  },
  fieldList: {
    type: Array,
    default: () => [],
  },
  notesIndex: {
    type: Number,
    default: -1,
  },
  notesKey: {
    type: String,
    default: 'notes',
  },
  notesLabel: {
    type: String,
    default: '备注信息',
  },
  photosIndex: {
    type: Number,
    default: -1,
  },
  photosKey: {
    type: String,
    default: 'photoList',
  },
  photosLabel: {
    type: String,
    default: '照片',
  },
  alwaysShowNotes: {
    type: Boolean,
    default: false,
  },
  alwaysShowPhotos: {
    type: Boolean,
    default: false,
  },
})

/**
 * 判断指定字段下标在动态字段配置中是否处于启用状态。
 *
 * @param {number} idx 字段配置下标
 * @returns {boolean} 是否启用
 */
function isFieldEnabled(idx) {
  if (idx === undefined || idx === null || idx < 0) return true
  const target = props.fieldList[idx]
  return Boolean(target && target.isEnabled)
}

const visibleRows = computed(() =>
  props.rows.filter((row) => isFieldEnabled(row.fieldIndex)),
)

const showNotes = computed(
  () => props.alwaysShowNotes || (props.notesIndex >= 0 && isFieldEnabled(props.notesIndex)),
)

const showPhotos = computed(
  () => props.alwaysShowPhotos || (props.photosIndex >= 0 && isFieldEnabled(props.photosIndex)),
)

const notesValue = computed(() => {
  const val = props.data?.[props.notesKey]
  return val ? String(val) : ''
})

const photoUrls = computed(() => parsePhotoUrls(props.data?.[props.photosKey]))

/**
 * 格式化详情字段的展示文本。
 *
 * @param {Record<string, any>} row 行定义对象
 * @returns {string} 展示文案
 */
function formatValue(row) {
  if (row.staticValue !== undefined) {
    return row.staticValue || '--'
  }
  const val = props.data?.[row.key]
  if (val === undefined || val === null || val === '') return '--'
  return String(val)
}
</script>

<style scoped lang="scss">
.detail-card {
  background: #ffffff;
  border-radius: 18rpx;
  padding: 24rpx 28rpx;
  margin-bottom: 24rpx;
}

.card-title,
.sub-title {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}

.fgx {
  background: #ebebeb;
  height: 1rpx;
  width: 100%;
  margin: 24rpx 0;
}

.kv-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 28rpx;
}

.kv-label {
  color: #828282;
  width: 34%;
  flex-shrink: 0;
}

.kv-value {
  color: #333333;
  width: 66%;
  text-align: right;
  word-break: break-all;
}

.notes-area {
  background: #f7f7f7;
  width: 100%;
  height: 150rpx;
  padding: 20rpx 24rpx;
  color: #666666;
  font-size: 26rpx;
  border-radius: 20rpx;
  margin-top: 16rpx;
  box-sizing: border-box;
}

.empty-photo {
  margin-top: 16rpx;
  font-size: 24rpx;
  color: #9ca3af;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  margin-top: 16rpx;
}

.photo-box {
  width: 100%;
  height: 196rpx;
  border-radius: 14rpx;
  overflow: hidden;
  background: #f3f4f6;
}

.photo-img {
  width: 100%;
  height: 100%;
}
</style>
