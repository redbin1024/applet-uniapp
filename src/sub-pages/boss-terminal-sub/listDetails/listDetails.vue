<script setup>
import { computed, ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { getBossCustomerDetail, getBossFollowedLogs, getBossOperationLogs } from '../../../api/boss.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const tabList = ['操作日志', '跟进记录']
const customerId = ref('')
const detail = ref({})
const currentIndex = ref(0)

const operationPager = usePagination(
  (pageNum, pageSize) => getBossOperationLogs({ customerId: customerId.value, pageNum, pageSize }),
  { pageSize: 10 },
)
const followedPager = usePagination(
  (pageNum, pageSize) => getBossFollowedLogs({ customerId: customerId.value, pageNum, pageSize }),
  { pageSize: 10 },
)
const activePager = computed(() => (currentIndex.value === 0 ? operationPager : followedPager))

/** 查询客户基础档案详情 */
async function fetchDetail(id) {
  try {
    detail.value = await getBossCustomerDetail(id)
  } catch (err) {
    console.error('[BossListDetails] 获取客资详情失败:', err)
  }
}

onLoad((options = {}) => {
  customerId.value = options.customerId || ''
  if (!customerId.value) return
  fetchDetail(customerId.value)
  operationPager.refresh()
})

onReachBottom(() => {
  activePager.value.loadMore()
})

/** 切换操作日志与跟进记录页签并刷新当前列表 */
function onSelectTab(index) {
  if (currentIndex.value === index) return
  currentIndex.value = index
  activePager.value.refresh()
}
</script>

<template>
  <view class="main">
    <PageNavigation title="客资跟踪详情" back />
    <view class="mains">
      <view class="list">
        <view class="list1">
          <view class="list1-name-row">
            <view>{{ detail.name || '' }}</view>
            <view class="phone">{{ detail.tel || '' }}</view>
          </view>
          <view v-if="detail.intention || detail.intentLeve" class="list1-1">
            {{ detail.intention || detail.intentLeve }}
          </view>
        </view>

        <view class="list2">
          <view class="list2-1">
            <view class="list2-2">线索来源：{{ detail.source || '--' }}</view>
          </view>
          <view class="list2-1">
            <view class="list2-2">客户标签：{{ detail.tags || '--' }}</view>
          </view>
        </view>

        <view class="list2">
          <view class="list2-1">
            <view class="list2-2">业务负责人 :{{ detail.followerName || '--' }}</view>
          </view>
          <view class="list2-1">
            <view class="list2-2">分配者：{{ detail.assignmentName || '--' }}</view>
          </view>
        </view>

        <view class="list2">
          <view class="list2-3">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/30/e3c4a1afb57a44d8b04c0e15124436f1.png"
              class="meta-icon"
            />
            <view class="list2-4">预产时间：{{ detail.dueDate || '--' }}</view>
          </view>
        </view>

        <view class="list2">
          <view class="list2-3">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/30/e3c4a1afb57a44d8b04c0e15124436f1.png"
              class="meta-icon"
            />
            <view class="list2-4">客户生日：{{ detail.momBirthday || '--' }}</view>
          </view>
        </view>

        <view class="list2">
          <view class="list2-3">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/30/e3c4a1afb57a44d8b04c0e15124436f1.png"
              class="meta-icon"
            />
            <view class="list2-4">创建时间：{{ detail.createTime || detail.intention || '--' }}</view>
          </view>
        </view>
      </view>

      <view class="content-tab">
        <view
          v-for="(name, index) in tabList"
          :key="name"
          :class="index === currentIndex ? 'title-sel-selected' : 'title-sel'"
          @tap="onSelectTab(index)"
        >
          {{ name }}
          <view class="line-style" />
        </view>
      </view>

      <template v-if="currentIndex === 0">
        <view v-for="(item, idx) in operationPager.items.value" :key="idx" class="record-list">
          <view class="record-head">
            <view class="fgx" />
            <view class="record-date">{{ item.operationDate }}</view>
          </view>
          <view class="record-row">
            <view class="record-label">操作类型：</view>
            <view class="record-value">{{ item.operationType }}</view>
          </view>
          <view class="record-row">
            <view class="record-label">操作人员：</view>
            <view class="record-value">{{ item.nickname }}</view>
          </view>
          <view class="record-row">
            <view class="record-label">日志内容：</view>
            <view class="record-value">{{ item.notes }}</view>
          </view>
        </view>
      </template>

      <template v-else>
        <view v-for="(item, idx) in followedPager.items.value" :key="idx" class="record-list">
          <view class="record-head">
            <view class="fgx" />
            <view class="record-date">{{ item.followUpDate }}</view>
          </view>
          <view class="record-row">
            <view class="record-label">操作人员：</view>
            <view class="record-value">{{ item.nickname }}</view>
          </view>
          <view class="record-row">
            <view class="record-label">跟进记录：</view>
            <view class="record-value">{{ item.notes }}</view>
          </view>
        </view>
      </template>

      <view v-if="activePager.loading.value" class="jm-empty">加载中...</view>
      <view v-else-if="activePager.error.value" class="jm-empty" @tap="activePager.loadMore">
        {{ activePager.error.value.message }}，点击重试
      </view>
      <view v-else-if="!activePager.items.value.length" class="jm-empty">暂无记录</view>
      <view v-else-if="!activePager.hasMore.value" class="jm-empty">已显示全部记录</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f1f3f4;
  padding-bottom: 40rpx;
}

.mains {
  background: linear-gradient(180deg, #c6d8fa 10%, #f3f3f4 50%);
  padding: 24rpx 0 0;
}

.list {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin: 20rpx 24rpx;
}

.list1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.list1-1 {
  background: #e8eeff;
  color: #1456f0;
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.list1-name-row {
  display: flex;
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.phone {
  margin-left: 10rpx;
}

.list2 {
  display: flex;
  justify-content: space-between;
  margin-top: 24rpx;
}

.list2-1 {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #646a73;
  width: 50%;
}

.list2-2 {
  margin-left: 16rpx;
  flex: 1;
}

.list2-3 {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #646a73;
}

.list2-4 {
  margin-left: 16rpx;
}

.meta-icon {
  width: 30rpx;
  height: 30rpx;
  flex-shrink: 0;
}

.content-tab {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  margin-top: 20rpx;
}

.title-sel-selected {
  color: #333333;
  font-size: 36rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: bold;
  margin-right: 50rpx;
}

.title-sel-selected .line-style {
  background: #3f6fff;
  height: 8rpx;
  width: 50rpx;
  margin-top: 10rpx;
  border-radius: 20rpx;
}

.title-sel {
  color: #aaaaaa;
  font-size: 28rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: bold;
  height: 56rpx;
  margin-right: 50rpx;
}

.record-list {
  padding: 28rpx 26rpx;
  background: #ffffff;
  margin: 20rpx 24rpx;
  border-radius: 20rpx;
}

.record-head {
  display: flex;
  align-items: center;
}

.fgx {
  border-radius: 14rpx;
  background: #3f6fff;
  width: 12rpx;
  height: 36rpx;
}

.record-date {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
  margin-left: 15rpx;
}

.record-row {
  display: flex;
  margin-left: 24rpx;
  margin-top: 22rpx;
}

.record-label {
  color: #777777;
  font-size: 28rpx;
  width: 24%;
}

.record-value {
  color: #333333;
  font-size: 28rpx;
  width: 75%;
}
</style>
