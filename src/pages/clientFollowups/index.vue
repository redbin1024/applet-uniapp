<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { fetchFollowedLogs } from '../../api/salesFollowUp.js'
import { useShare } from '../../composables/useShare.js'
import { showFeedback } from '../../composables/useTask.js'

useShare('客户跟进')

const startTime = ref('')
const endTime = ref('')
const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(false)
const listData = ref([])

/**
 * 分页加载当前销售的客户跟进记录列表
 * @param {boolean} reset 是否从第一页重新加载
 */
async function loadList(reset = false) {
  if (reset) {
    pageNum.value = 1
    listData.value = []
  }
  const params = {
    pageSize,
    pageNum: pageNum.value,
  }
  if (startTime.value && endTime.value) {
    params.startTime = startTime.value
    params.endTime = endTime.value
  }
  try {
    const res = await fetchFollowedLogs(params)
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === pageSize
    listData.value = pageNum.value === 1 ? rows : listData.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取跟进列表失败')
  }
}

/**
 * 选择跟进开始日期
 * @param {object} event 日期选择器回调事件
 */
function handleStartDateChange(event) {
  startTime.value = event.detail.value || ''
  if (startTime.value && endTime.value) {
    loadList(true)
  }
}

/**
 * 选择跟进结束日期
 * @param {object} event 日期选择器回调事件
 */
function handleEndDateChange(event) {
  endTime.value = event.detail.value || ''
  if (startTime.value && endTime.value) {
    loadList(true)
  }
}

/**
 * 跳转至销售端客户详情页查看备注
 * @param {string|number} id 客户 ID
 */
function openCustomerDetail(id) {
  if (!id) return
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=${String(id)}`,
  })
}

onLoad((options = {}) => {
  if (options.startTime && options.endTime) {
    startTime.value = options.startTime
    endTime.value = options.endTime
  }
  loadList(true)
})

onReachBottom(() => {
  if (hasMore.value) {
    pageNum.value += 1
    loadList(false)
  }
})
</script>

<template>
  <view class="main">
    <view class="head">
      <view class="dates">
        <view class="date">
          <picker mode="date" :value="startTime" @change="handleStartDateChange">
            <view class="pickers">
              <view class="picker">{{ startTime || '跟进开始时间' }}</view>
              <view class="picker-img">
                <image
                  src="http://cdn.xiaodingdang1.com/2025/03/12/f9e5280fd39147738dce3622ff759270.png"
                  mode="aspectFit"
                  class="picker-arrow"
                />
              </view>
            </view>
          </picker>
        </view>
        <view class="date">
          <picker mode="date" :value="endTime" @change="handleEndDateChange">
            <view class="pickers">
              <view class="picker">{{ endTime || '跟进结束时间' }}</view>
              <view class="picker-img">
                <image
                  src="http://cdn.xiaodingdang1.com/2025/03/12/f9e5280fd39147738dce3622ff759270.png"
                  mode="aspectFit"
                  class="picker-arrow"
                />
              </view>
            </view>
          </picker>
        </view>
      </view>
    </view>

    <view class="head-spacer" />

    <view class="coment">
      <view v-for="(item, index) in listData" :key="item.id || index" class="content1">
        <view class="title1">
          <view class="title">
            <text class="customer-name">{{ item.customerName || '--' }}</text>
            <text>{{ item.tel || '--' }}</text>
          </view>
          <view class="title-statue">{{ item.intentLeve || '--' }}</view>
        </view>
        <view class="fgx" />
        <view class="title2">
          <image
            src="http://cdn.xiaodingdang1.com/2025/03/12/1f398ee548bc4fc291bbfaa95f37c62d.png"
            mode="aspectFit"
            class="row-icon"
          />
          <view class="title2-text">
            <text class="title2-label">业务负责人 :</text>
            <text class="title2-val">{{ item.nickname || '--' }}</text>
          </view>
        </view>
        <view class="title2">
          <image
            src="http://cdn.xiaodingdang1.com/2025/03/12/6975a52666f84116b20c2cab8765ea5d.png"
            mode="aspectFit"
            class="row-icon"
          />
          <view class="title2-text">
            <text class="title2-label">创建时间：</text>
            <text class="title2-val">{{ item.createTime || '--' }}</text>
          </view>
        </view>
        <view class="notes-block">
          <view class="note-line">
            <text class="note-label">跟进原文：</text>
            <text class="note-val">{{ item.notes || '—' }}</text>
          </view>
          <view class="note-line">
            <text class="note-label">核心问题总结：</text>
            <text class="note-val">{{ item.issueSummary || '未填写' }}</text>
          </view>
        </view>
        <view class="remarks">
          <view class="remark" @tap="openCustomerDetail(item.customerId)">查看客户备注</view>
        </view>
      </view>
      <view v-if="listData.length === 0" class="empty-tip">暂无跟进记录</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
}

.head {
  position: fixed;
  width: 100%;
  z-index: 999;
  top: 0;
  left: 0;
}

.dates {
  display: flex;
  justify-content: space-around;
  align-items: center;
  width: 100%;
  background: #f8f9f9;
  height: 100rpx;
}

.date {
  background: #ffffff;
  width: 44%;
  height: 72rpx;
  border-radius: 12rpx;
  line-height: 72rpx;
}

.pickers {
  display: flex;
  align-items: center;
}

.picker {
  width: 80%;
  margin-left: 20rpx;
  font-size: 26rpx;
  color: #334155;
}

.picker-img {
  width: 14%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.picker-arrow {
  width: 20rpx;
  height: 20rpx;
}

.head-spacer {
  height: 100rpx;
}

.coment {
  padding: 24rpx;
  box-sizing: border-box;
}

.content1 {
  background: #ffffff;
  padding: 24rpx;
  border-radius: 20rpx;
  margin-bottom: 28rpx;
}

.title1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 30rpx;
  color: #333333;
  font-weight: bold;
}

.customer-name {
  margin-right: 16rpx;
}

.title-statue {
  min-width: 108rpx;
  padding: 0 12rpx;
  height: 50rpx;
  border-radius: 6rpx;
  color: #1456f0;
  font-size: 24rpx;
  background: #e8eeff;
  text-align: center;
  line-height: 50rpx;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #f1f1f1;
  margin: 24rpx 0;
}

.title2 {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  font-size: 28rpx;
}

.row-icon {
  width: 30rpx;
  height: 30rpx;
  flex-shrink: 0;
}

.title2-text {
  margin-left: 15rpx;
}

.title2-label {
  color: #646a73;
}

.title2-val {
  color: #1456f0;
  margin-left: 8rpx;
}

.notes-block {
  background: #f8fafc;
  border-radius: 12rpx;
  padding: 18rpx 20rpx;
  margin-bottom: 20rpx;
  font-size: 26rpx;
  line-height: 1.5;
}

.note-line {
  margin-bottom: 8rpx;
}

.note-line:last-child {
  margin-bottom: 0;
}

.note-label {
  color: #646a73;
}

.note-val {
  color: #1e293b;
}

.remarks {
  display: flex;
  justify-content: flex-end;
}

.remark {
  width: 184rpx;
  height: 66rpx;
  color: #ffffff;
  font-size: 24rpx;
  text-align: center;
  line-height: 66rpx;
  background: #3f6fff;
  border-radius: 8rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
