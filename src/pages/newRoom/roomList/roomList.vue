<script setup>
import { ref, shallowRef } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  addLevels,
  deletePackage,
  deleteSuite,
  getPackageList,
  getRoomList,
  getSuiteList,
} from '../../../api/roomSetup.js'
import { useShare } from '../../../composables/useShare.js'
import { showFeedback, useTask } from '../../../composables/useTask.js'
import { useSessionStore } from '../../../stores/session.js'

useShare(useSessionStore())

const tabList = [{ name: '房间管理' }, { name: '房型管理' }, { name: '套餐管理' }]
const DEL_ACTIVE_ICON = 'http://cdn.xiaodingdang1.com/2024/10/17/a137fe5e917643039eda4adea0c804e0.png'
const DEL_ICON = 'http://cdn.xiaodingdang1.com/2024/10/17/decffaaa4e8d4fc1a999afee1d4da676.png'
const PLUS_ICON = 'http://cdn.xiaodingdang1.com/2024/10/18/84adf6fec89244b1865bd1e85c312e7f.png'

const currentIndex = ref(0)
const listItems = shallowRef([])
const loading = ref(false)
const addFloorModalVisible = ref(false)
const floorList = ref([])
const activeFloorIdx = ref(-1)

const addFloorTask = useTask(async (items) => {
  await addLevels(items)
  showFeedback('新增成功')
  closeAddFloorModal()
  await loadCurrentTab()
})

const deleteSuiteTask = useTask(async (suiteId) => {
  await deleteSuite(suiteId)
  showFeedback('删除成功')
  await loadCurrentTab()
})

const deletePackageTask = useTask(async (packageId) => {
  await deletePackage(packageId)
  showFeedback('删除成功')
  await loadCurrentTab()
})

/** 按当前选中 Tab 加载房间、房型或套餐列表 */
async function loadCurrentTab() {
  loading.value = true
  try {
    if (currentIndex.value === 0) {
      listItems.value = await getRoomList()
    } else if (currentIndex.value === 1) {
      listItems.value = await getSuiteList()
    } else {
      listItems.value = await getPackageList()
    }
  } catch (err) {
    showFeedback(err?.message || '加载列表失败')
  } finally {
    loading.value = false
  }
}

onShow(() => {
  loadCurrentTab()
})

/** 切换顶部管理标签页并刷新数据 */
function switchTab(index) {
  currentIndex.value = index
  loadCurrentTab()
}

/** 格式化房间入住状态文案 */
function formatOccupancyStatus(status) {
  if (status === 0) return '未入住'
  if (status === 1) return '待入住'
  if (status === 2) return '已入住'
  return '--'
}

/** 打开批量新增楼层弹窗 */
function openAddFloorModal() {
  floorList.value = [{ floorNumber: '' }]
  activeFloorIdx.value = 0
  addFloorModalVisible.value = true
}

/** 关闭批量新增楼层弹窗 */
function closeAddFloorModal() {
  addFloorModalVisible.value = false
  floorList.value = []
  activeFloorIdx.value = -1
}

/** 在弹窗中追加一条待录入楼层输入框 */
function appendFloorRow() {
  floorList.value.push({ floorNumber: '' })
  activeFloorIdx.value = floorList.value.length - 1
}

/** 删除弹窗中指定下标的楼层输入项 */
function removeFloorRow(index) {
  floorList.value.splice(index, 1)
}

/** 高亮当前正在编辑的楼层输入项 */
function selectFloorRow(index) {
  activeFloorIdx.value = index
}

/** 校验并提交批量新增楼层 */
function submitAddFloors() {
  if (!floorList.value.length) {
    showFeedback('请先添加需要录入的楼层')
    return
  }
  for (const item of floorList.value) {
    if (!String(item.floorNumber || '').trim()) {
      showFeedback('请填写需要添加的楼层')
      return
    }
  }
  addFloorTask.run(floorList.value.map(item => ({ floorNumber: String(item.floorNumber).trim() })))
}

/** 跳转到新增房间页面 */
function goAddRoom() {
  uni.navigateTo({ url: '/pages/newRoom/addRoom/addRoom' })
}

/** 跳转到修改房间页面 */
function goUpdateRoom(roomId) {
  uni.navigateTo({ url: `/pages/newRoom/updateRoom/updateRoom?roomId=${roomId}` })
}

/** 跳转到新增房型页面 */
function goAddHouseType() {
  uni.navigateTo({ url: '/pages/newRoom/addHouseType/addHouseType' })
}

/** 跳转到修改房型页面 */
function goUpdateHouseType(suiteId) {
  uni.navigateTo({ url: `/pages/newRoom/updateHouseType/updateHouseType?suiteId=${suiteId}` })
}

/** 二次确认并删除指定房型 */
function confirmDeleteHouseType(suiteId) {
  uni.showModal({
    title: '提示',
    content: '确认删除该房型吗？',
    success: ({ confirm }) => {
      if (confirm) deleteSuiteTask.run(suiteId)
    },
  })
}

/** 跳转到新增套餐页面 */
function goAddPackage() {
  uni.navigateTo({ url: '/pages/newRoom/addsetMeal/addsetMeal' })
}

/** 跳转到修改套餐页面 */
function goUpdatePackage(packageId) {
  uni.navigateTo({ url: `/pages/newRoom/updatesetMeal/updatesetMeal?packageId=${packageId || ''}` })
}

/** 二次确认并删除指定套餐 */
function confirmDeletePackage(packageId) {
  uni.showModal({
    title: '提示',
    content: '确认删除该套餐吗？',
    success: ({ confirm }) => {
      if (confirm) deletePackageTask.run(packageId)
    },
  })
}
</script>

<template>
  <page-meta :page-style="addFloorModalVisible ? 'overflow: hidden;' : ''" />
  <view class="main">
    <view class="headTab">
      <view class="contentTab">
        <view v-for="(item, idx) in tabList" :key="item.name" @tap="switchTab(idx)">
          <view :class="currentIndex === idx ? 'title-sel-selected' : 'title-sel-selecteds'">
            {{ item.name }}
            <view v-if="currentIndex === idx" class="line-style" />
          </view>
        </view>
      </view>
    </view>
    <view class="kb" />

    <view class="content">
      <view v-if="!loading && !listItems.length" class="empty-tip">暂无相关数据</view>

      <!-- 房间管理 -->
      <view v-else-if="currentIndex === 0">
        <view v-for="(item, idx) in listItems" :key="item.levelId || idx" class="floorList">
          <view class="floor5_1">
            <view class="floor5">{{ item.floorNumber }}</view>
          </view>
          <view class="floorList1">
            <view v-for="(room, i) in item.rooms || []" :key="room.roomId || i">
              <view class="floorList1_1">{{ item.floorNumber }}-{{ room.roomNumber }}</view>
              <view class="floorList2">
                <text class="floorList2_1">房型：</text>
                <text class="floorList2_2">{{ room.suiteName || '--' }}</text>
              </view>
              <view class="floorList3">
                <view>
                  <text class="floorList2_1">入住人员：</text>
                  <text class="floorList2_2">{{ room.customerName || '无' }}</text>
                </view>
                <view>
                  <text class="floorList2_1">入住状态：</text>
                  <text :class="room.status === 1 ? 'floorList2_3' : 'floorList2_4'">
                    {{ formatOccupancyStatus(room.occupancyStatus) }}
                  </text>
                </view>
              </view>
              <view class="floorBtns">
                <view class="floorBtn" @tap="goUpdateRoom(room.roomId)">修改</view>
              </view>
              <view class="fgx" />
            </view>
          </view>
        </view>
      </view>

      <!-- 房型管理 -->
      <view v-else-if="currentIndex === 1">
        <view v-for="(item, idx) in listItems" :key="item.suiteId || idx" class="houseType">
          <view class="houseType1">
            <view class="houseTypeImg">
              <image :src="item.suitePhotos?.[0] || ''" mode="aspectFill" class="suite-cover" />
            </view>
            <view class="houseContent">
              <view>
                <text class="houseTitle">房型：</text>
                <text class="houseName">{{ item.roomName || '--' }}</text>
              </view>
              <view class="houseContent1">
                <text class="houseTitle">面积：</text>
                <text class="houseName">{{ item.minArea }}-{{ item.maxArea }}m²</text>
              </view>
              <view class="houseContent1">
                <text class="houseTitle">床型：</text>
                <text class="houseName">{{ item.bedType || '--' }}</text>
              </view>
              <view>
                <text class="houseTitle">朝向：</text>
                <text class="houseName">{{ item.orientation || '--' }}</text>
              </view>
            </view>
          </view>
          <view class="fgx" />
          <view class="houseBtn">
            <view class="houseBtn1" @tap="confirmDeleteHouseType(item.suiteId)">删除</view>
            <view class="houseBtn2" @tap="goUpdateHouseType(item.suiteId)">修改</view>
          </view>
        </view>
      </view>

      <!-- 套餐管理 -->
      <view v-else>
        <view v-for="(item, idx) in listItems" :key="item.packageId || idx" class="list">
          <view class="list1">
            <view class="list3">
              <view class="list2">
                <text class="list1_3">套餐名称：</text>
                <text class="list1_4">{{ item.packageName || '--' }}</text>
              </view>
              <view>
                <text class="list1_3">套餐价格：</text>
                <text class="list1_4">{{ item.price ?? '--' }}元</text>
              </view>
            </view>
            <view class="ygBtn">
              <view class="listBtn" @tap="goUpdatePackage(item.packageId)">修改</view>
              <view class="remove" @tap="confirmDeletePackage(item.packageId)">删除</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="black" />

    <!-- 底部操作栏 -->
    <view v-if="currentIndex === 0" class="bootBtn">
      <view class="bootBtn1" @tap="openAddFloorModal">新增楼层</view>
      <view class="bootBtn2" @tap="goAddRoom">新增房间</view>
    </view>
    <view v-else-if="currentIndex === 1" class="bootBtn">
      <view class="bootBtn3" @tap="goAddHouseType">新增房型</view>
    </view>
    <view v-else class="bootBtn">
      <view class="bootBtn3" @tap="goAddPackage">新增套餐</view>
    </view>

    <!-- 新增楼层弹窗 -->
    <view v-if="addFloorModalVisible" class="popup-box" @tap="closeAddFloorModal" />
    <view v-if="addFloorModalVisible" class="info-center">
      <view class="row-info1">
        <view class="floorTitle">新增楼层</view>
        <view class="floors">
          <view
            v-for="(item, idx) in floorList"
            :key="idx"
            :class="activeFloorIdx === idx ? 'floor1' : 'floor'"
            @tap="selectFloorRow(idx)"
          >
            <input v-model="item.floorNumber" type="text" placeholder="如 3F" class="floor-input" />
            <image
              :src="activeFloorIdx === idx ? DEL_ACTIVE_ICON : DEL_ICON"
              class="floor-del-icon"
              @tap.stop="removeFloorRow(idx)"
            />
          </view>
          <view class="floor1" @tap="appendFloorRow">
            <image :src="PLUS_ICON" class="floor-plus-icon" />
            <view class="floor1_1">添加楼层</view>
          </view>
        </view>
        <view class="row-btn">
          <view class="left-btn" @tap="closeAddFloorModal">取消</view>
          <view class="right-btn" @tap="submitAddFloors">
            {{ addFloorTask.pending.value ? '保存中...' : '保存' }}
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss">
.main {
  min-height: 100vh;
  background: #f8f9f9;
}

.headTab {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 20;
}

.kb {
  height: 100rpx;
}

.contentTab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 68rpx;
  background: #ffffff;
}

.title-sel-selected {
  color: #3f6fff;
  font-size: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: bold;
}

.title-sel-selecteds {
  color: #333333;
  font-size: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.line-style {
  background: #3f6fff;
  height: 6rpx;
  width: 60rpx;
  margin-top: 10rpx;
  border-radius: 20rpx;
}

.content {
  padding: 24rpx 32rpx;
}

.empty-tip {
  padding: 96rpx 0;
  text-align: center;
  color: #9ca3af;
  font-size: 28rpx;
}

.floor5_1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.floor5 {
  color: #333333;
  font-size: 34rpx;
  font-weight: bold;
}

.floorList {
  margin-bottom: 20rpx;
}

.floorList1 {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  margin-top: 20rpx;
}

.floorList1_1 {
  color: #000000;
  font-size: 32rpx;
  font-weight: bold;
}

.floorList2 {
  margin-top: 20rpx;
}

.floorList2_1 {
  color: #aaaaaa;
  font-size: 28rpx;
}

.floorList2_2 {
  color: #000000;
  font-size: 28rpx;
}

.floorList3 {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
}

.floorList2_3 {
  color: #f84343;
  font-size: 28rpx;
}

.floorList2_4 {
  color: #0bbd71;
  font-size: 28rpx;
}

.floorBtns {
  display: flex;
  justify-content: flex-end;
  margin-top: 30rpx;
}

.floorBtn {
  padding: 10rpx 26rpx;
  color: #ffffff;
  background: #3f6fff;
  border-radius: 6rpx;
  font-size: 28rpx;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #ebebeb;
  margin: 24rpx 0;
}

.bootBtn {
  width: 100%;
  padding: 20rpx 0 calc(28rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  position: fixed;
  bottom: 0;
  left: 0;
  display: flex;
  z-index: 20;
}

.bootBtn1 {
  width: 40%;
  height: 90rpx;
  background: #3f6fff;
  border-radius: 108rpx;
  color: #ffffff;
  font-size: 30rpx;
  text-align: center;
  line-height: 90rpx;
  margin-left: 7%;
}

.bootBtn2 {
  width: 40%;
  height: 90rpx;
  border-radius: 108rpx;
  color: #3f6fff;
  font-size: 30rpx;
  text-align: center;
  line-height: 90rpx;
  margin-left: 5%;
  border: 1rpx solid #3f6fff;
}

.bootBtn3 {
  width: 90%;
  height: 90rpx;
  background: #3f6fff;
  border-radius: 108rpx;
  color: #ffffff;
  font-size: 30rpx;
  text-align: center;
  line-height: 90rpx;
  margin-left: 5%;
}

.houseType {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.houseType1 {
  display: flex;
  gap: 24rpx;
}

.suite-cover {
  width: 220rpx;
  height: 220rpx;
  border-radius: 10rpx;
  background: #f1f5f9;
}

.houseContent {
  flex: 1;
}

.houseTitle {
  color: #777777;
  font-size: 28rpx;
}

.houseName {
  color: #333333;
  font-size: 28rpx;
}

.houseContent1 {
  margin: 16rpx 0;
}

.houseBtn {
  display: flex;
  justify-content: space-between;
}

.houseBtn1 {
  width: 48%;
  border: 1rpx solid #f84343;
  border-radius: 6rpx;
  color: #f84343;
  font-size: 28rpx;
  height: 68rpx;
  line-height: 68rpx;
  text-align: center;
}

.houseBtn2 {
  width: 48%;
  background: #3f6fff;
  border-radius: 6rpx;
  color: #ffffff;
  font-size: 28rpx;
  height: 70rpx;
  line-height: 70rpx;
  text-align: center;
}

.list {
  padding: 24rpx 40rpx;
  border-radius: 20rpx;
  background: #ffffff;
  margin-bottom: 24rpx;
}

.list1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.list3 {
  flex: 1;
}

.list1_3 {
  color: #aaaaaa;
  font-size: 28rpx;
}

.list1_4 {
  color: #000000;
  font-size: 28rpx;
}

.list2 {
  margin-bottom: 16rpx;
}

.ygBtn {
  display: flex;
  gap: 16rpx;
}

.listBtn {
  padding: 10rpx 26rpx;
  border-radius: 6rpx;
  font-size: 28rpx;
  color: #ffffff;
  background: #3f6fff;
}

.remove {
  padding: 10rpx 26rpx;
  border-radius: 6rpx;
  font-size: 28rpx;
  color: #777777;
  background: #ebebeb;
}

.black {
  height: 200rpx;
}

.popup-box {
  position: fixed;
  z-index: 99;
  top: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
  width: 100%;
  height: 100%;
}

.info-center {
  position: fixed;
  z-index: 999;
  background-color: #ffffff;
  border-radius: 16rpx;
  width: 90%;
  left: 5%;
  top: 28%;
}

.row-info1 {
  width: 100%;
  padding: 34rpx;
  box-sizing: border-box;
}

.floorTitle {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.floors {
  display: flex;
  flex-wrap: wrap;
  margin-top: 24rpx;
}

.floor {
  padding: 11rpx 25rpx;
  background: #ebebeb;
  border-radius: 6rpx;
  display: flex;
  align-items: center;
  margin-right: 20rpx;
  margin-bottom: 16rpx;
}

.floor1 {
  padding: 10rpx 25rpx;
  background: #e7efff;
  border-radius: 6rpx;
  display: flex;
  align-items: center;
  margin-right: 20rpx;
  margin-bottom: 16rpx;
  border: 1rpx solid #3f85ff;
  color: #3f85ff;
}

.floor-input {
  width: 128rpx;
}

.floor-del-icon {
  width: 36rpx;
  height: 36rpx;
  margin-left: 20rpx;
}

.floor-plus-icon {
  width: 36rpx;
  height: 36rpx;
}

.floor1_1 {
  margin-left: 12rpx;
}

.row-btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  border-top: 1rpx dashed #f1f1f1;
  margin-top: 24rpx;
}

.row-btn view {
  flex: 1;
  text-align: center;
  margin: 20rpx 10%;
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
  color: #ffffff;
}
</style>
