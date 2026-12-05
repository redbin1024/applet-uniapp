<template>
  <page-meta :page-style="showAssignModal ? 'overflow: hidden;' : ''"></page-meta>
  <view class="main">
    <view class="content_wrapper">
      <view class="screen">
        <view class="screenInp">
          <input
            v-model="selName"
            class="search-inp"
            type="text"
            placeholder="请输入客户姓名或手机号"
            @input="handleSearchInput"
          />
        </view>
        <view class="screen1">
          <view class="section">
            <view class="section__title">入住状态:</view>
            <view class="section1">
              <picker
                mode="selector"
                :value="indexSel1"
                :range="followerList"
                range-key="name"
                class="full-picker"
                @change="handleFollowerFilter"
              >
                <view class="picker">{{ followerName }}</view>
              </picker>
              <image
                src="http://cdn.xiaodingdang1.com/2024/09/02/e6fd7382294d475ba1e70d683d815058.png"
                class="arrow-down"
              />
            </view>
          </view>
        </view>
      </view>

      <view
        v-for="item in myPageList"
        :key="item.archiveId || item.id"
        class="list"
        @tap="goProjectDetail(item.archiveId)"
      >
        <view class="list1">
          <view class="listName">{{ item.name || '--' }}</view>
          <view class="listPhone">{{ item.tel || '--' }}</view>
        </view>
        <view class="list2">
          <view class="list2_2">来源</view>
          <view class="list2_3">{{ item.source || '小红书' }}</view>
        </view>
        <view class="list2">
          <view class="list2_2">签约时间</view>
          <view class="list2_3">{{ item.archiveTime || '--' }}</view>
        </view>
        <view class="fgx"></view>
        <view class="presenter">
          <view class="presenter1" @tap.stop="goPurchase">购买</view>
          <view class="presenter1" @tap.stop="callCustomer(item.tel)">打电话</view>
        </view>
        <view class="roomnumber">{{ item.roomNumber || '102' }}</view>
      </view>
    </view>

    <!-- 分配弹窗 -->
    <view v-if="showAssignModal" class="popup-box" @tap="closeAssignModal"></view>
    <view v-if="showAssignModal" class="info-center">
      <view class="row-info1">
        <view class="floorTitle">分配客户</view>
        <view class="floors_1">
          <view class="floors_2">员工姓名</view>
          <view class="floor">
            <picker
              mode="selector"
              :value="indexSel4"
              :range="followerList"
              range-key="name"
              @change="handleAssignStaffChange"
            >
              <view class="pickers">
                <view class="picker">{{ staffName || '请选择' }}</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2024/10/09/ce85f4a71f134db089186576c7946706.png"
                  class="mini-down"
                />
              </view>
            </picker>
          </view>
        </view>
        <view class="row-btn">
          <view class="left-btn" @tap="closeAssignModal">取消</view>
          <view class="right-btn" @tap="confirmAssign">确定</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import {
  allocateCustomer,
  fetchArchivePage,
  fetchSalesOptions,
  fetchSeasTotal,
} from '../../../api.js'

const pageSize = 10
const pageNum = ref(1)
const types = ref(0)
const myPageList = ref([])
const selName = ref('')
const followerList = ref([])
const indexSel1 = ref(0)
const followerName = ref('负责人')
const followerId = ref('')

const showAssignModal = ref(false)
const indexSel4 = ref(0)
const staffName = ref('')
const userId = ref('')
const customerIds = ref([])

/**
 * 分页加载产康端客户项目列表。
 */
async function loadList() {
  uni.showLoading({ title: '加载中' })
  const params = { pageSize, pageNum: pageNum.value }
  if (selName.value) params.name = selName.value
  if (followerId.value) params.createBy = followerId.value
  try {
    const res = await fetchArchivePage(params)
    const rows = (res.rows || []).map((item) => ({ ...item, check: false }))
    types.value = rows.length === pageSize ? 1 : 2
    myPageList.value = pageNum.value === 1 ? rows : myPageList.value.concat(rows)
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none', duration: 2000 })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 获取销售负责人下拉选项列表。
 */
async function loadSalesOptions() {
  try {
    followerList.value = await fetchSalesOptions()
  } catch (err) {
    uni.showToast({ title: err.message || '获取销售列表失败', icon: 'none' })
  }
}

/**
 * 查询公海总数。
 */
async function loadSeasTotal() {
  try {
    await fetchSeasTotal()
  } catch {
    // 忽略瞬时异常
  }
}

/**
 * 关键字输入搜索。
 */
function handleSearchInput() {
  pageNum.value = 1
  loadList()
}

/**
 * 负责人筛选变更。
 *
 * @param {any} e picker change 事件
 */
function handleFollowerFilter(e) {
  const idx = Number(e.detail.value)
  indexSel1.value = idx
  const target = followerList.value[idx]
  if (!target) return
  followerName.value = target.name
  followerId.value = target.userId
  pageNum.value = 1
  loadList()
}

/**
 * 跳转客户存档或产康项目详情页。
 *
 * @param {string | number} archiveId 档案 ID
 */
function goProjectDetail(archiveId) {
  uni.navigateTo({
    url: `/sub-pages/guest-capital-sub/customerArchiveDetails/index?archiveId=${archiveId || ''}`,
  })
}

/**
 * 跳转产康项目购买/选择页面。
 */
function goPurchase() {
  uni.navigateTo({
    url: '/sub-pages/partumcare-sub/partumcare/careprogramPresenter/index',
  })
}

/**
 * 拨打客户电话。
 *
 * @param {string} tel 手机号
 */
function callCustomer(tel) {
  if (!tel) {
    uni.showToast({ title: '暂无联系方式', icon: 'none' })
    return
  }
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

/**
 * 分配员工选择变更。
 *
 * @param {any} e picker change 事件
 */
function handleAssignStaffChange(e) {
  const idx = Number(e.detail.value)
  indexSel4.value = idx
  const target = followerList.value[idx]
  if (!target) return
  staffName.value = target.name
  userId.value = target.userId
}

/**
 * 关闭分配弹窗。
 */
function closeAssignModal() {
  showAssignModal.value = false
  staffName.value = ''
  userId.value = ''
  indexSel4.value = 0
}

/**
 * 确认提交客户分配。
 */
async function confirmAssign() {
  if (!userId.value) {
    uni.showToast({ title: '请选择需要分配的客户', icon: 'none', duration: 2000 })
    return
  }
  try {
    await allocateCustomer({ customerIds: customerIds.value, userId: userId.value })
    uni.showToast({ title: '分配成功', icon: 'none', duration: 2000 })
    closeAssignModal()
    customerIds.value = []
    pageNum.value = 1
    loadList()
  } catch (err) {
    uni.showToast({ title: err.message || '分配失败', icon: 'none', duration: 2000 })
  }
}

onShow(() => {
  pageNum.value = 1
  loadList()
  loadSalesOptions()
  loadSeasTotal()
})

onReachBottom(() => {
  if (types.value === 1) {
    pageNum.value += 1
    loadList()
  }
})
</script>

<style scoped lang="scss">
.main {
  background: #f8f9f9;
  min-height: 100vh;
}
.content_wrapper {
  padding: 24rpx;
}
.screenInp {
  background: #fff;
  border-radius: 30rpx;
  margin-bottom: 24rpx;
  padding: 16rpx 24rpx;
}
.search-inp {
  width: 100%;
  height: 44rpx;
  line-height: 44rpx;
  font-size: 28rpx;
}
.screen1 {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
.section {
  display: flex;
  width: 100%;
  background: #ffffff;
  height: 72rpx;
  align-items: center;
  border-radius: 12rpx;
  padding: 0 16rpx;
  box-sizing: border-box;
}
.section__title {
  width: 25%;
  font-size: 28rpx;
  color: #333;
}
.section1 {
  width: 75%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.full-picker {
  flex: 1;
}
.picker {
  font-size: 28rpx;
  color: #333;
}
.arrow-down {
  width: 20rpx;
  height: 13rpx;
}
.list {
  background: #fff;
  padding: 26rpx;
  border-radius: 20rpx;
  margin-top: 24rpx;
  position: relative;
}
.list1 {
  display: flex;
  align-items: center;
}
.listName {
  color: #000000;
  font-size: 32rpx;
  font-weight: bold;
}
.listPhone {
  color: #000000;
  font-size: 28rpx;
  margin: 0 24rpx;
}
.list2 {
  display: flex;
  justify-content: space-between;
  color: #646a73;
  font-size: 28rpx;
  margin: 20rpx 0;
}
.fgx {
  width: 100%;
  height: 1rpx;
  background: #f2f3f6;
}
.presenter {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}
.presenter1 {
  width: 158rpx;
  height: 60rpx;
  text-align: center;
  line-height: 60rpx;
  background: #3f6fff;
  color: #fff;
  font-size: 28rpx;
  border-radius: 6rpx;
  margin-left: 24rpx;
}
.roomnumber {
  position: absolute;
  top: 0;
  right: 0;
  background: #e8eeff;
  padding: 6rpx 33rpx;
  color: #1456f0;
  font-size: 24rpx;
  border-bottom-left-radius: 20rpx;
}
.popup-box {
  position: fixed;
  z-index: 99;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
}
.info-center {
  position: fixed;
  z-index: 999;
  background-color: white;
  border-radius: 12rpx;
  width: 90%;
  left: 5%;
  top: 30%;
}
.row-info1 {
  width: 100%;
  padding: 34rpx;
  box-sizing: border-box;
}
.floorTitle {
  text-align: center;
  font-size: 34rpx;
  font-weight: bold;
}
.floors_1 {
  display: flex;
  align-items: center;
  margin-top: 24rpx;
}
.floors_2 {
  width: 28%;
  font-size: 28rpx;
  font-weight: bold;
}
.floor {
  flex: 1;
  background: #ebebeb;
  border-radius: 6rpx;
  padding: 12rpx 24rpx;
}
.pickers {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.mini-down {
  width: 18rpx;
  height: 12rpx;
  margin-left: 10rpx;
}
.row-btn {
  display: flex;
  margin-top: 28rpx;
  border-top: 1rpx dashed #f1f1f1;
}
.row-btn view {
  flex: 1;
  text-align: center;
  margin: 20rpx 20rpx 0;
  padding: 12rpx 0;
  font-size: 32rpx;
  border-radius: 10rpx;
}
.left-btn {
  border: 1rpx solid #aaaaaa;
  color: #aaaaaa;
}
.right-btn {
  background-color: #3f6fff;
  color: white;
}
</style>
