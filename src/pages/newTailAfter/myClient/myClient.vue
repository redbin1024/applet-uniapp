<script setup>
import { ref } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { fetchMyLeadPage } from '../../../api/tailAfter.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback } from '../../../composables/useTask.js'

useShare('我的客户')

const tabList = [{ name: '全部' }, { name: '高意向' }, { name: '中意向' }, { name: '低意向' }]
const currentIndex = ref(0)
const intentLeve = ref('全部')
const pageSize = 10
const pageNum = ref(1)
const hasMore = ref(false)
const myPageList = ref([])

/**
 * 分页加载当前销售的客户列表
 * @param {boolean} reset 是否重置分页从第一页加载
 */
async function loadList(reset = false) {
  if (reset) {
    pageNum.value = 1
    myPageList.value = []
  }
  const params = { pageSize, pageNum: pageNum.value }
  if (intentLeve.value && intentLeve.value !== '全部') {
    params.intentLeve = intentLeve.value
  }
  try {
    const res = await fetchMyLeadPage(params)
    const rows = Array.isArray(res?.rows) ? res.rows : []
    hasMore.value = rows.length === pageSize
    myPageList.value = pageNum.value === 1 ? rows : myPageList.value.concat(rows)
  } catch (error) {
    showFeedback(error?.message || '获取客户列表失败')
  }
}

/**
 * 切换意向度筛选选项卡
 * @param {number} index 选项卡索引
 * @param {string} name 意向度名称
 */
function handleTabClick(index, name) {
  currentIndex.value = index
  intentLeve.value = name
  loadList(true)
}

/**
 * 跳转写跟进页面
 * @param {string|number} customerId 客户 ID
 */
function handleFollowUp(customerId) {
  uni.navigateTo({
    url: `/pages/newTailAfter/followUp/followUp?customerId=${String(customerId)}`,
  })
}

/**
 * 跳转事项提醒页面
 * @param {string|number} customerId 客户 ID
 */
function handleEventReminder(customerId) {
  uni.navigateTo({
    url: `/pages/newTailAfter/eventReminder/eventReminder?customerId=${String(customerId)}`,
  })
}

/**
 * 拨打客户电话
 * @param {string} tel 手机号
 */
function handlePhoneCall(tel) {
  if (!tel) {
    showFeedback('暂无联系电话')
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

onLoad(() => {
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
    <view class="content-tab">
      <view
        v-for="(item, index) in tabList"
        :key="item.name"
        :class="index === currentIndex ? 'title-sel-selected' : 'title-sel'"
        @tap="handleTabClick(index, item.name)"
      >
        <view>{{ item.name }}</view>
        <view v-if="index === currentIndex" class="line-style" />
      </view>
    </view>

    <view class="lists">
      <view v-for="(item, index) in myPageList" :key="item.customerId || index" class="list">
        <view class="list1">
          <view class="list1-status">
            {{ item.followUpStatus === 'FOLLOWED_UP' ? '已跟进' : item.followUpStatus === 'NOT_FOLLOWED_UP' ? '待跟进' : '客户' }}
          </view>
          <view class="list1-name">{{ item.name || '--' }}</view>
          <view class="list1-tel">{{ item.tel || '--' }}</view>
        </view>

        <view class="list2">
          <view class="list2-half">
            <image src="http://cdn.xiaodingdang1.com/2024/08/13/45533ff4558642da8b6072d52185d4a1.png" class="row-icon" />
            <view class="list2-text">
              意向度：<text class="highlight">{{ item.intentLeve || '--' }}</text>
            </view>
          </view>
          <view class="list2-half">
            <image src="http://cdn.xiaodingdang1.com/2024/08/13/45533ff4558642da8b6072d52185d4a1.png" class="row-icon" />
            <view class="list2-text">
              提醒状态：<text class="highlight">{{ item.reminderStatus ? '已提醒' : '未提醒' }}</text>
            </view>
          </view>
        </view>

        <view class="list2">
          <view class="list2-half">
            <image src="http://cdn.xiaodingdang1.com/2024/08/13/45533ff4558642da8b6072d52185d4a1.png" class="row-icon" />
            <view class="list2-text">负责人 : {{ item.followerName || '--' }}</view>
          </view>
          <view class="list2-half">
            <image src="http://cdn.xiaodingdang1.com/2024/08/13/45533ff4558642da8b6072d52185d4a1.png" class="row-icon" />
            <view class="list2-text">分配者：{{ item.assignmentName || '--' }}</view>
          </view>
        </view>

        <view class="list2">
          <view class="list2-full">
            <image src="http://cdn.xiaodingdang1.com/2024/08/13/45533ff4558642da8b6072d52185d4a1.png" class="row-icon" />
            <view class="list2-full-text">预产时间：{{ item.dueDate || '--' }}</view>
          </view>
        </view>

        <view class="list2">
          <view class="list2-full">
            <image src="http://cdn.xiaodingdang1.com/2024/08/13/45533ff4558642da8b6072d52185d4a1.png" class="row-icon" />
            <view class="list2-full-text">创建时间：{{ item.createTime || '--' }}</view>
          </view>
        </view>

        <view class="write-follow">
          <view class="write-follow-btn" @tap="handleFollowUp(item.customerId)">写跟进</view>
        </view>

        <view class="divider" />

        <view class="list4">
          <view class="list4-btn" @tap="handlePhoneCall(item.tel)">
            <image src="http://cdn.xiaodingdang1.com/2024/08/13/4235cd7216be4b66958530dc6cfb4fe2.png" class="footer-icon" />
            <view class="footer-blue">打电话</view>
          </view>
          <view class="list4-btn" @tap="handleEventReminder(item.customerId)">
            <image src="http://cdn.xiaodingdang1.com/2024/08/13/266c58565d244b02ae814b228b6e006a.png" class="footer-icon" />
            <view class="footer-red">提醒我</view>
          </view>
        </view>
      </view>
      <view v-if="myPageList.length === 0" class="empty-tip">暂无客户数据</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #fafafa;
  padding-bottom: 40rpx;
}

.content-tab {
  display: flex;
  align-items: center;
  padding: 24rpx 44rpx;
  background: #ffffff;
  justify-content: space-between;
}

.title-sel-selected,
.title-sel {
  font-size: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: bold;
  min-height: 56rpx;
}

.title-sel-selected {
  color: #3f6fff;
}

.title-sel {
  color: #767677;
}

.line-style {
  background: #3f6fff;
  height: 8rpx;
  width: 36rpx;
  margin-top: 10rpx;
  border-radius: 20rpx;
}

.lists {
  padding: 28rpx 30rpx;
}

.list {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
}

.list1 {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.list1-status {
  background: #e8eeff;
  color: #1456f0;
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.list1-name,
.list1-tel {
  color: #000000;
  font-size: 30rpx;
  font-weight: bold;
}

.list2 {
  display: flex;
  justify-content: space-between;
  margin-top: 22rpx;
}

.list2-half {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #646a73;
  width: 49%;
}

.list2-full {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #646a73;
}

.row-icon {
  width: 30rpx;
  height: 30rpx;
  flex-shrink: 0;
}

.list2-text,
.list2-full-text {
  margin-left: 14rpx;
}

.highlight {
  color: #1456f0;
}

.write-follow {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.write-follow-btn {
  color: #ffffff;
  background: #3f6fff;
  border-radius: 8rpx;
  width: 132rpx;
  height: 56rpx;
  text-align: center;
  line-height: 56rpx;
  font-size: 26rpx;
}

.divider {
  width: 100%;
  height: 1rpx;
  background: #d0d3d5;
  margin-top: 26rpx;
}

.list4 {
  display: flex;
  justify-content: space-around;
}

.list4-btn {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  margin-top: 26rpx;
}

.footer-icon {
  width: 24rpx;
  height: 24rpx;
}

.footer-blue {
  color: #3f6fff;
  margin-left: 8rpx;
}

.footer-red {
  color: #f84343;
  margin-left: 8rpx;
}

.empty-tip {
  text-align: center;
  color: #94a3b8;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
