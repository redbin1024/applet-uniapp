<template>
  <view class="main">
    <view class="tabs-container">
      <view class="tabs">
        <view
          v-for="(item, index) in tabList"
          :key="item.name"
          :class="currentIndex === index ? 'selectTab' : 'tab'"
          @tap="handleTabClick(index)"
        >
          <view>{{ item.name }}</view>
          <view v-if="currentIndex === index" class="line-style"></view>
        </view>
      </view>
    </view>

    <view class="black1"></view>

    <view class="collapse">
      <!-- 产康项目列表 -->
      <template v-if="currentIndex === 1">
        <view
          v-for="(item, index) in nursingList"
          :key="item.projectId || index"
          class="combo"
          @tap="toggleSelect('nursing', index)"
        >
          <view class="combo3">
            <view class="radio-circle" :class="{ checked: item.checked }">
              <view v-if="item.checked" class="radio-dot"></view>
            </view>
          </view>
          <view class="combo1">
            <view class="combo1_1">{{ item.projectName }}</view>
            <view class="combo2">
              <view class="combo2_1">项目金额</view>
              <view class="combo2_2">￥{{ item.unitPrice || 0 }}</view>
            </view>
          </view>
          <view class="comboNum" @tap.stop>
            <view class="comboNumMinus" @tap="decreaseQty('nursing', index)">-</view>
            <input type="number" :value="item.quantity" class="comboNumInp" disabled />
            <view class="comboNumPlus" @tap="increaseQty('nursing', index)">+</view>
          </view>
        </view>
      </template>

      <!-- 卡类套餐列表 -->
      <template v-if="currentIndex === 0">
        <view
          v-for="(item, index) in cardList"
          :key="item.packageId || index"
          class="collapse-container"
        >
          <view class="combo" @tap="toggleSelect('card', index)">
            <view class="combo3">
              <view class="radio-circle" :class="{ checked: item.checked }">
                <view v-if="item.checked" class="radio-dot"></view>
              </view>
            </view>
            <view class="combo5">
              <view class="combo1_1">{{ item.packageName }}</view>
              <view class="combo2">
                <view class="combo2_1">套餐金额</view>
                <view class="combo2_2">￥{{ item.packageAmount || 0 }}</view>
              </view>
            </view>
            <view class="comboNum" @tap.stop="toggleCollapse(index)">
              <image
                class="collapse-icon"
                :src="item.isCollapse ? expandIcon : collapseIcon"
              />
            </view>
          </view>

          <view v-if="item.isCollapse" class="collapse-content">
            <view
              v-for="(subItem, subIdx) in item.projects || []"
              :key="subIdx"
              class="item"
            >
              <view class="item3">
                <view class="item1">项目编号</view>
                <view class="item2">{{ subItem.projectInfo?.category || '--' }}</view>
              </view>
              <view class="item3">
                <view class="item1">项目名称</view>
                <view class="item2">{{ subItem.projectInfo?.projectName || '--' }}</view>
              </view>
              <view class="item3">
                <view class="item1">项目金额</view>
                <view class="item2">{{ subItem.projectInfo?.unitPrice || 0 }}</view>
              </view>
              <view class="item3">
                <view class="item1"></view>
                <view class="item2">x{{ subItem.projectCount || 1 }}</view>
              </view>
            </view>
          </view>
        </view>
      </template>
    </view>

    <view class="black"></view>

    <!-- 底部已选购物车弹窗（替代 van-popup） -->
    <view v-if="showPopupFlag" class="popup-mask" @tap="closePopup">
      <view class="popup-sheet" @tap.stop>
        <view class="popup-header">
          <view class="popupTitle">套餐包含的产康项目</view>
          <view class="popup-close" @tap="closePopup">×</view>
        </view>

        <scroll-view scroll-y class="popup-scroll">
          <view
            v-for="(item, index) in cardList"
            v-show="item.checked"
            :key="'c-' + (item.packageId || index)"
            class="popupcombo"
          >
            <view class="combo3" @tap="toggleSelect('card', index)">
              <view class="radio-circle checked">
                <view class="radio-dot"></view>
              </view>
            </view>
            <view class="combo1">
              <view class="combo1_1">{{ item.packageName }}</view>
              <view class="combo2">
                <view class="combo2_1">套餐金额</view>
                <view class="combo2_2">￥{{ item.packageAmount || 0 }}</view>
              </view>
            </view>
            <view class="popup-right">
              <image
                src="http://cdn.xiaodingdang1.com/2025/08/19/453ac87c6b2e464f8b5c357c461aeb33.png"
                class="del-icon-img"
                @tap="toggleSelect('card', index)"
              />
              <view class="comboNum">
                <view class="comboNumMinus" @tap="decreaseQty('card', index)">-</view>
                <input type="number" :value="item.quantity" class="comboNumInp" disabled />
                <view class="comboNumPlus" @tap="increaseQty('card', index)">+</view>
              </view>
            </view>
          </view>

          <view
            v-for="(item, index) in nursingList"
            v-show="item.checked"
            :key="'n-' + (item.projectId || index)"
            class="popupcombo"
          >
            <view class="combo3" @tap="toggleSelect('nursing', index)">
              <view class="radio-circle checked">
                <view class="radio-dot"></view>
              </view>
            </view>
            <view class="combo1">
              <view class="combo1_1">{{ item.projectName }}</view>
              <view class="combo2">
                <view class="combo2_1">项目金额</view>
                <view class="combo2_2">￥{{ item.unitPrice || 0 }}</view>
              </view>
            </view>
            <view class="popup-right">
              <image
                src="http://cdn.xiaodingdang1.com/2025/08/19/453ac87c6b2e464f8b5c357c461aeb33.png"
                class="del-icon-img"
                @tap="toggleSelect('nursing', index)"
              />
              <view class="comboNum">
                <view class="comboNumMinus" @tap="decreaseQty('nursing', index)">-</view>
                <input type="number" :value="item.quantity" class="comboNumInp" disabled />
                <view class="comboNumPlus" @tap="increaseQty('nursing', index)">+</view>
              </view>
            </view>
          </view>
        </scroll-view>

        <view class="popupBtn">
          <view class="popupBtn1 cancel" @tap="closePopup">取消</view>
          <view class="popupBtn1" @tap="closePopup">保存</view>
        </view>
      </view>
    </view>

    <!-- 底部购物车提交栏 -->
    <view class="cart-footer">
      <view class="cart-icon1">
        <view class="cart-icon" @tap="openPopup">
          <image
            src="http://cdn.xiaodingdang1.com/2025/08/19/dc5cb828b0894a228c4b25f8a651e72f.png"
            class="cart-icon-img"
          />
          <view class="cart-count">{{ cartCount }}</view>
        </view>
        <view class="total">
          <text class="totalTitle">合计: </text>
          <text class="totalAmount">¥{{ totalAmount }}</text>
        </view>
      </view>
      <view class="submit-btn" @tap="handleSubmit">提交</view>
    </view>
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { fetchCardList, fetchNursingList } from '../../api.js'

const collapseIcon =
  'http://cdn.xiaodingdang1.com/2025/08/18/46c95958de9d4063bd9cd08b1430f111.png'
const expandIcon =
  'http://cdn.xiaodingdang1.com/2025/08/18/61220bd20b614b1eb6e2e504bf2ef525.png'

const tabList = [
  { name: '卡类套餐', type: 'ADMIN' },
  { name: '产康项目', type: 'SALES' },
]

const currentIndex = ref(0)
const showPopupFlag = ref(false)
const cardList = ref([])
const nursingList = ref([])
const receivedSelectedItems = ref([])

const instance = getCurrentInstance()

const cartCount = computed(() => {
  let count = 0
  cardList.value.forEach((item) => {
    if (item.checked) count += item.quantity || 1
  })
  nursingList.value.forEach((item) => {
    if (item.checked) count += item.quantity || 1
  })
  return count
})

const totalAmount = computed(() => {
  let amount = 0
  cardList.value.forEach((item) => {
    if (item.checked) amount += Number(item.packageAmount || 0) * (item.quantity || 1)
  })
  nursingList.value.forEach((item) => {
    if (item.checked) amount += Number(item.unitPrice || 0) * (item.quantity || 1)
  })
  return amount.toFixed(2)
})

/**
 * 将上级页面传入的已选套餐/项目回显到当前列表。
 */
function applyReceivedSelections() {
  const selectedItems = receivedSelectedItems.value
  if (!selectedItems.length) return

  cardList.value.forEach((item) => {
    const matched = selectedItems.find((s) => String(s.packageId) === String(item.packageId))
    if (matched) {
      item.checked = true
      item.quantity = matched.quantity || 1
      item.itemType = 'PACKAGE'
    }
  })

  nursingList.value.forEach((item) => {
    const matched = selectedItems.find((s) => String(s.projectId) === String(item.projectId))
    if (matched) {
      item.checked = true
      item.quantity = matched.quantity || 1
      item.itemType = 'PROJECT'
    }
  })
}

/**
 * 加载全部卡类套餐与产康项目列表。
 */
async function loadLists() {
  try {
    const [cards, nursings] = await Promise.all([fetchCardList(), fetchNursingList()])
    cardList.value = (cards || []).map((item) => ({
      ...item,
      isCollapse: false,
      checked: false,
      quantity: 1,
    }))
    nursingList.value = (nursings || []).map((item) => ({
      ...item,
      checked: false,
      quantity: 1,
    }))
    applyReceivedSelections()
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  }
}

/**
 * 切换顶部标签页（卡类套餐 / 产康项目）。
 *
 * @param {number} index 目标下标
 */
function handleTabClick(index) {
  currentIndex.value = index
}

/**
 * 切换某卡类套餐下包含项目的展开/收起状态。
 *
 * @param {number} index 套餐下标
 */
function toggleCollapse(index) {
  cardList.value[index].isCollapse = !cardList.value[index].isCollapse
}

/**
 * 勾选或取消勾选某项卡类套餐或产康项目。
 *
 * @param {'card' | 'nursing'} type 数据类型
 * @param {number} index 列表下标
 */
function toggleSelect(type, index) {
  const list = type === 'card' ? cardList.value : nursingList.value
  const item = list[index]
  if (!item) return
  item.checked = !item.checked
  if (item.checked) {
    item.itemType = type === 'card' ? 'PACKAGE' : 'PROJECT'
  }
}

/**
 * 增加某项已选内容的数量。
 *
 * @param {'card' | 'nursing'} type 数据类型
 * @param {number} index 列表下标
 */
function increaseQty(type, index) {
  const list = type === 'card' ? cardList.value : nursingList.value
  const item = list[index]
  if (!item) return
  item.quantity = (item.quantity || 1) + 1
}

/**
 * 减少某项已选内容的数量（最小为 1）。
 *
 * @param {'card' | 'nursing'} type 数据类型
 * @param {number} index 列表下标
 */
function decreaseQty(type, index) {
  const list = type === 'card' ? cardList.value : nursingList.value
  const item = list[index]
  if (!item || item.quantity <= 1) return
  item.quantity -= 1
}

/**
 * 打开底部购物车明细弹窗。
 */
function openPopup() {
  showPopupFlag.value = true
}

/**
 * 关闭底部购物车明细弹窗。
 */
function closePopup() {
  showPopupFlag.value = false
}

/**
 * 确认选择并将已选套餐/项目回传给上一页面。
 */
function handleSubmit() {
  const selectedCards = cardList.value.filter((item) => item.checked)
  const selectedNursing = nursingList.value.filter((item) => item.checked)
  const selectedItems = [...selectedCards, ...selectedNursing]

  if (selectedItems.length === 0) {
    uni.showToast({ title: '请至少选择一项', icon: 'none' })
    return
  }

  const names = selectedItems.map((item) => item.packageName || item.projectName).join(',')
  const payload = {
    packageName: names,
    price: totalAmount.value,
    selectedItems,
  }

  uni.$emit('partumcare-presenter-selected', payload)
  const eventChannel = instance?.proxy?.getOpenerEventChannel?.()
  if (eventChannel && typeof eventChannel.emit === 'function') {
    eventChannel.emit('selectedItemsFromPresenter', payload)
  }
  const pages = getCurrentPages()
  if (pages.length > 1) {
    const prevPage = pages[pages.length - 2]
    if (typeof prevPage?.setData === 'function') {
      prevPage.setData(payload)
    }
  }
  uni.navigateBack()
}

onLoad(() => {
  const eventChannel = instance?.proxy?.getOpenerEventChannel?.()
  if (eventChannel && typeof eventChannel.on === 'function') {
    eventChannel.on('acceptDataFromOpenerPage', (data) => {
      receivedSelectedItems.value = data?.data || []
      applyReceivedSelections()
    })
  }
  loadLists()
})
</script>

<style scoped lang="scss">
.main {
  background: #f2f3f6;
  min-height: 100vh;
}
.tabs-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 10;
}
.tabs {
  display: flex;
  justify-content: space-around;
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  padding: 4rpx 0;
}
.tab {
  padding: 10rpx 20rpx;
  color: #333333;
  font-size: 32rpx;
}
.selectTab {
  padding: 10rpx 20rpx;
  color: #3f6fff;
  font-size: 32rpx;
}
.line-style {
  background: #3f6fff;
  height: 6rpx;
  width: 60rpx;
  margin: 10rpx auto 0;
  border-radius: 20rpx;
}
.black1 {
  height: 110rpx;
}
.black {
  height: 180rpx;
}
.collapse {
  padding: 0 24rpx;
}
.collapse-container {
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}
.combo {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  box-sizing: border-box;
}
.collapse-container .combo {
  margin-bottom: 0;
  border-radius: 0;
}
.combo3 {
  width: 12%;
  display: flex;
  align-items: center;
}
.radio-circle {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 2rpx solid #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
}
.radio-circle.checked {
  border-color: #3f6fff;
}
.radio-dot {
  width: 22rpx;
  height: 22rpx;
  border-radius: 50%;
  background: #3f6fff;
}
.combo1,
.combo5 {
  flex: 1;
}
.combo1_1 {
  color: #333333;
  font-size: 32rpx;
  font-weight: bold;
}
.combo2 {
  display: flex;
  align-items: center;
  font-size: 28rpx;
  margin-top: 16rpx;
}
.combo2_1 {
  color: #646a73;
}
.combo2_2 {
  color: #ff0000;
  font-weight: bold;
  margin-left: 16rpx;
}
.collapse-icon {
  width: 32rpx;
  height: 32rpx;
  margin-right: 10rpx;
}
.collapse-content {
  background: #fff;
  padding: 20rpx 24rpx;
  border-top: 1rpx solid #f1f3f5;
}
.item {
  width: 100%;
  color: #646a73;
  font-size: 28rpx;
  padding-bottom: 12rpx;
  margin-bottom: 12rpx;
  border-bottom: 1rpx solid #f3f4f6;
}
.item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}
.item3 {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}
.item1 {
  width: 40%;
}
.item2 {
  width: 60%;
  text-align: right;
}
.comboNum {
  display: flex;
  align-items: center;
}
.comboNumMinus {
  border: 1rpx solid #eaeaea;
  border-top-left-radius: 100rpx;
  border-bottom-left-radius: 100rpx;
  width: 50rpx;
  height: 44rpx;
  text-align: center;
  line-height: 44rpx;
}
.comboNumInp {
  width: 70rpx;
  height: 44rpx;
  border-top: 1rpx solid #eaeaea;
  border-bottom: 1rpx solid #eaeaea;
  text-align: center;
  line-height: 44rpx;
  color: #333;
  font-size: 24rpx;
}
.comboNumPlus {
  border: 1rpx solid #eaeaea;
  border-top-right-radius: 100rpx;
  border-bottom-right-radius: 100rpx;
  width: 50rpx;
  height: 44rpx;
  text-align: center;
  line-height: 44rpx;
}
.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  border-top: 1rpx solid #eee;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  box-sizing: border-box;
  z-index: 20;
}
.cart-icon1 {
  display: flex;
  align-items: center;
}
.cart-icon {
  position: relative;
  background: #3f6fff;
  border-radius: 100rpx;
  width: 90rpx;
  height: 90rpx;
  top: -16rpx;
  display: flex;
  justify-content: center;
  align-items: center;
}
.cart-icon-img {
  width: 50rpx;
  height: 50rpx;
}
.cart-count {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  width: 36rpx;
  height: 36rpx;
  line-height: 36rpx;
  text-align: center;
  background-color: red;
  color: #fff;
  border-radius: 50%;
  font-size: 22rpx;
}
.total {
  font-size: 32rpx;
  font-weight: bold;
  margin-left: 24rpx;
}
.totalTitle {
  color: #333333;
}
.totalAmount {
  color: #ff0000;
}
.submit-btn {
  text-align: center;
  width: 240rpx;
  height: 80rpx;
  line-height: 80rpx;
  background-color: #3f6fff;
  color: #fff;
  border-radius: 100rpx;
  font-size: 28rpx;
}
.popup-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 99;
  display: flex;
  align-items: flex-end;
}
.popup-sheet {
  width: 100%;
  height: 55vh;
  background: #f1f3f5;
  border-radius: 28rpx 28rpx 0 0;
  display: flex;
  flex-direction: column;
  padding: 28rpx 24rpx calc(24rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}
.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}
.popupTitle {
  color: #333333;
  font-size: 34rpx;
  font-weight: bold;
}
.popup-close {
  font-size: 44rpx;
  color: #666;
  padding: 0 12rpx;
}
.popup-scroll {
  flex: 1;
  min-height: 0;
}
.popupcombo {
  background: #fff;
  padding: 24rpx;
  display: flex;
  align-items: center;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}
.popup-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12rpx;
}
.del-icon-img {
  width: 30rpx;
  height: 30rpx;
}
.popupBtn {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  padding-top: 20rpx;
}
.popupBtn1 {
  flex: 1;
  height: 80rpx;
  border-radius: 100rpx;
  background: #3f6fff;
  color: #fff;
  font-size: 28rpx;
  line-height: 80rpx;
  text-align: center;
}
.popupBtn1.cancel {
  background: #e5e7eb;
  color: #374151;
}
</style>
