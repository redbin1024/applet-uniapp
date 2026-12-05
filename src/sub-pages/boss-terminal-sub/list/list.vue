<script setup>
import { ref, shallowRef } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { getBossCustomerPage, getBossSalesUsers } from '../../../api/boss.js'
import { usePagination } from '../../../composables/usePagination.js'
import { useShare } from '../../../composables/useShare.js'
import { useSessionStore } from '../../../stores/session.js'
import PageNavigation from '../../../ui/PageNavigation.vue'

useShare(useSessionStore())

const tabList = ['全部', '高意向', '中意向', '低意向']
const sortOptions = ['时间降序', '时间升序']

const keyword = ref('')
const currentIndex = ref(0)
const sortIndex = ref(0)
const userList = shallowRef([{ nickname: '全部', userId: '' }])
const userIndex = ref(0)
const followerId = ref('')
const followerName = ref('负责人')

const { items: myPageList, loading, hasMore, error, loadMore, refresh } = usePagination(
  (pageNum, pageSize) => {
    const params = { pageNum, pageSize }
    const intent = tabList[currentIndex.value]
    if (intent && intent !== '全部') params.intentLeve = intent
    if (sortIndex.value) params.orderByType = sortIndex.value + 1
    if (followerId.value) params.followerId = followerId.value
    const query = keyword.value.trim()
    if (query) params.keyword = query
    return getBossCustomerPage(params)
  },
  { pageSize: 10, key: 'customerId' },
)

/** 拉取可选销售负责人筛选列表 */
async function fetchSalesUsers() {
  try {
    const rows = await getBossSalesUsers()
    userList.value = [{ nickname: '全部', userId: '' }, ...rows]
  } catch (err) {
    console.error('[BossList] 获取销售员列表失败:', err)
  }
}

onLoad(() => {
  loadMore()
  fetchSalesUsers()
})
onReachBottom(loadMore)

/** 根据意向度返回徽章样式类 */
function intentionClass(level) {
  if (level === '高意向') return 'badge-high'
  if (level === '中意向') return 'badge-mid'
  return 'badge-low'
}

/** 提交关键词搜索并从首页重新加载 */
function onSearch() {
  refresh()
}

/** 切换意向度筛选页签 */
function onSelectTab(index) {
  if (currentIndex.value === index) return
  currentIndex.value = index
  refresh()
}

/** 切换负责人筛选条件 */
function onSelectFollower(event) {
  const index = Number(event.detail.value) || 0
  const selected = userList.value[index] || { nickname: '负责人', userId: '' }
  userIndex.value = index
  followerId.value = selected.userId
  followerName.value = selected.nickname
  refresh()
}

/** 切换列表排序方式 */
function onSelectSort(event) {
  sortIndex.value = Number(event.detail.value) || 0
  refresh()
}

/** 跳转到客资跟踪详情页 */
function goDetail(customerId) {
  uni.navigateTo({ url: '/sub-pages/boss-terminal-sub/listDetails/listDetails?customerId=' + customerId })
}
</script>

<template>
  <view class="main">
    <PageNavigation title="客资跟踪" back />
    <view class="mains">
      <view class="heads">
        <view class="head-input">
          <image
            src="http://cdn.xiaodingdang1.com/2024/08/27/4e9e9b0169f74d07b0ce135a3855dce0.png"
            class="search-icon"
          />
          <input
            v-model="keyword"
            type="text"
            placeholder="请输入意向度、客户、负责人等搜索"
            class="head-input-field"
            confirm-type="search"
            @confirm="onSearch"
          />
          <view class="search" @tap="onSearch">搜索</view>
        </view>

        <view class="content-tab">
          <view
            v-for="(name, idx) in tabList"
            :key="name"
            :class="idx === currentIndex ? 'title-sel-selected' : 'title-sel'"
            @tap="onSelectTab(idx)"
          >
            {{ name }}
            <view class="line-style" />
          </view>
        </view>

        <view class="principal-row">
          <picker :value="userIndex" range-key="nickname" :range="userList" @change="onSelectFollower">
            <view class="principal">
              <text class="principal-title">筛选：</text>
              <text class="principal-value">{{ followerName }}</text>
            </view>
          </picker>
          <picker :value="sortIndex" :range="sortOptions" @change="onSelectSort">
            <view class="principal">
              <text class="principal-title">排序：</text>
              <text class="principal-value">{{ sortOptions[sortIndex] }}</text>
            </view>
          </picker>
        </view>
      </view>

      <view
        v-for="item in myPageList"
        :key="item.customerId"
        class="list"
        @tap="goDetail(item.customerId)"
      >
        <view class="list1">
          <view class="list1-name-row">
            <view>{{ item.name }}</view>
            <view class="phone">{{ item.tel }}</view>
          </view>
          <view
            v-if="item.intentLeve || item.intention"
            :class="intentionClass(item.intentLeve || item.intention)"
          >{{ item.intentLeve || item.intention }}</view>
        </view>

        <view class="operation">
          <view>操作日志: 添加标签</view>
          <view>操作时间: {{ item.lastOperateTime || '--' }}</view>
        </view>

        <view class="contrast">
          <view class="contrast1">低</view>
          <view class="contrast3">→</view>
          <view class="contrast2">高</view>
        </view>

        <view class="list2">
          <view class="list2-1">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/30/8170a30be230451dad93eb20109b0e14.png"
              class="meta-icon"
            />
            <view class="list2-2">业务负责人 :{{ item.followerName || '--' }}</view>
          </view>
          <view class="list2-1">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/30/d7e598a5e69c48159ba86b3c2998af2a.png"
              class="meta-icon"
            />
            <view class="list2-2">分配者：{{ item.assignmentName || '--' }}</view>
          </view>
        </view>

        <view class="list2">
          <view class="list2-3">
            <image
              src="http://cdn.xiaodingdang1.com/2024/08/30/2e90d7272c184095b9531190f1974363.png"
              class="meta-icon"
            />
            <view class="list2-4">创建时间：{{ item.createTime || '--' }}</view>
          </view>
        </view>
        <view class="list3" />
      </view>

      <view v-if="loading" class="jm-empty">加载中...</view>
      <view v-else-if="error" class="jm-empty" @tap="loadMore">{{ error.message }}，点击重试</view>
      <view v-else-if="!myPageList.length" class="jm-empty">暂无客资记录</view>
      <view v-else-if="!hasMore" class="jm-empty">已显示全部记录</view>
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

.heads {
  padding: 0 24rpx;
}

.head-input {
  border-radius: 66rpx;
  background: #ffffff;
  padding: 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.search-icon {
  width: 24rpx;
  height: 24rpx;
  flex-shrink: 0;
}

.head-input-field {
  flex: 1;
  margin: 0 12rpx;
  font-size: 26rpx;
}

.search {
  width: 84rpx;
  height: 46rpx;
  text-align: center;
  line-height: 46rpx;
  color: #ffffff;
  background: #3f6fff;
  border-radius: 60rpx;
  font-size: 24rpx;
  flex-shrink: 0;
}

.content-tab {
  display: flex;
  align-items: center;
  padding: 20rpx;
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
  width: 30rpx;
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

.principal-row {
  display: flex;
}

.principal {
  min-width: 210rpx;
  height: 72rpx;
  padding: 0 20rpx;
  background: #ffffff;
  border-radius: 12rpx;
  text-align: center;
  line-height: 72rpx;
  margin-right: 20rpx;
  box-sizing: border-box;
}

.principal-title {
  color: #777777;
  font-size: 28rpx;
}

.principal-value {
  color: #333333;
  font-size: 28rpx;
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

.list1-name-row {
  display: flex;
  color: #333333;
  font-size: 30rpx;
  font-weight: bold;
}

.phone {
  margin-left: 10rpx;
}

.badge-high {
  background: #e8eeff;
  color: #1456f0;
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.badge-mid {
  background: #f0d6c6;
  color: #ff6c11;
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.badge-low {
  background: #f3cdcd;
  color: #f84343;
  padding: 8rpx 18rpx;
  border-radius: 6rpx;
  font-size: 24rpx;
}

.operation {
  padding: 16rpx 20rpx;
  border-radius: 10rpx;
  background: #f8f9fa;
  margin-top: 20rpx;
  display: flex;
  justify-content: space-between;
  color: #333333;
  font-size: 24rpx;
}

.contrast {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.contrast1,
.contrast2 {
  width: 36rpx;
  height: 36rpx;
  text-align: center;
  line-height: 36rpx;
  color: #ffffff;
  border-radius: 4rpx;
  font-size: 24rpx;
}

.contrast1 { background: #f84343; }
.contrast2 { background: #3f6fff; }
.contrast3 { margin: 0 20rpx; }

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

.list3 {
  width: 100%;
  height: 1rpx;
  background: #d0d3d5;
  margin-top: 30rpx;
}
</style>
