<template>
  <PageNavigation background="#ffffff" title="签约管理" :back="true" />
  <view class="main">
    <view class="tab_list">
      <view
        v-for="(label, index) in ['已交定金', '已交合同金']"
        :key="index"
        class="tab"
        :class="{ activeTab: activeTab === index }"
        @tap="handleTabChange(index)"
      >
        {{ label }}
      </view>
    </view>

    <view class="content_list">
      <view v-for="(item, index) in list" :key="item.id || index" class="list">
        <view class="name_header">{{ item.customerName }} {{ item.tel }}</view>
        <view class="list_1">
          <image
            class="list_tips"
            :src="
              activeTab === 0
                ? 'http://cdn.xiaodingdang1.com/2024/09/05/cfb0cc1c53ed41a9abfd48db1f0c5a48.png'
                : 'http://cdn.xiaodingdang1.com/2024/09/05/440d46eade8545d987ec68fae28bf43e.png'
            "
          />
          <view class="list_1_text">实收：{{ item.paymentAmount }}元</view>
        </view>
        <view class="list_1">
          <view class="list_1_text">签约套餐：{{ item.packageName }}</view>
        </view>
        <view class="list_1">
          <view class="list_1_text">签约时间：{{ item.contractSignDate }}</view>
        </view>
        <view class="list_1">
          <view class="list_1_text">服务开始时间：{{ item.serviceStartDate }}</view>
        </view>
        <view v-if="activeTab === 1" class="list_1" style="justify-content: flex-end;">
          <view class="btn_submit" @tap.stop="openArriveModal(item.customerId)">确认到店</view>
        </view>
        <view class="splice"></view>
        <view class="footer_list">
          <view
            v-for="(btn, btnIdx) in footerList"
            :key="btn.id"
            class="footer_tab"
            @tap.stop="handleItemFooterAction(btnIdx, item)"
          >
            <image :src="btn.src" class="footer_icon" />
            <view class="footer_text" :class="btn.id === 1 ? 'blue' : btn.id === 2 ? 'red' : ''">
              {{ btn.title }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 确认到店弹窗 -->
    <view v-if="visibility" class="pop_model" @tap="visibility = false">
      <view class="pop_main" @tap.stop>
        <view class="pop_title">确认到店</view>
        <view class="pop_content">确认客户已到店吗？</view>
        <view class="pop_footer">
          <view class="fooyer_submit pop_btn" @tap="confirmArrive">确认</view>
          <view class="fooyer_cancel pop_btn" @tap="visibility = false">取消</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import PageNavigation from '../../../../ui/PageNavigation.vue'
import { fetchContractList, confirmArrivedAtStore } from '../../api.js'

const footerList = [
  {
    title: '打电话',
    src: 'http://cdn.xiaodingdang1.com/2024/09/05/42583e54553741759cc4af5b4874c2f5.png',
    id: 1,
  },
  {
    title: '查看',
    src: 'http://cdn.xiaodingdang1.com/2024/09/05/2c97eb0be3054288925c14f05ffd6bd5.png',
    id: 3,
  },
]

const activeTab = ref(0)
const list = ref([])
const visibility = ref(false)
const selectedCustomerId = ref('')

/**
 * 加载当前支付状态 Tab 下的签约列表。
 *
 * @returns {Promise<void>}
 */
async function loadContractList() {
  uni.showLoading({ title: '加载中' })
  try {
    list.value = await fetchContractList({ actualPaymentType: activeTab.value })
  } catch (err) {
    uni.showToast({ title: err?.message || '加载失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

/**
 * 切换顶部“已交定金 / 已交合同金”Tab。
 *
 * @param {number} idx Tab 索引
 * @returns {void}
 */
function handleTabChange(idx) {
  activeTab.value = idx
  loadContractList()
}

/**
 * 打开确认到店弹窗。
 *
 * @param {string} customerId 客户 ID
 * @returns {void}
 */
function openArriveModal(customerId) {
  selectedCustomerId.value = String(customerId || '')
  visibility.value = true
}

/**
 * 提交确认客户到店接口。
 *
 * @returns {Promise<void>}
 */
async function confirmArrive() {
  visibility.value = false
  try {
    await confirmArrivedAtStore({ customerId: selectedCustomerId.value })
    uni.showToast({ title: '操作成功', icon: 'success', duration: 2000 })
    loadContractList()
  } catch (err) {
    uni.showToast({ title: err?.message || '操作失败', icon: 'none', duration: 2000 })
  }
}

/**
 * 处理底部卡片操作按钮：拨打电话或查看签约详情。
 *
 * @param {number} btnIdx 按钮索引（0 拨号，1 查看）
 * @param {Record<string, any>} item 签约项
 * @returns {void}
 */
function handleItemFooterAction(btnIdx, item) {
  if (btnIdx === 0) {
    if (!item.tel) {
      uni.showToast({ title: '暂无联系方式', icon: 'none' })
      return
    }
    uni.makePhoneCall({ phoneNumber: String(item.tel) })
    return
  }
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/signing/index?id=${item.id}&person=false&tapId=${activeTab.value}&customerId=${item.customerId}`,
  })
}

onShow(() => {
  loadContractList()
})
</script>

<style lang="scss" scoped>
.main {
  min-height: 100vh;
  background: #f8f9f9;
  padding-bottom: 200rpx;
}

.tab_list {
  display: flex;
  background: #ffffff;
  padding: 32rpx;
  box-sizing: border-box;
  width: 100%;
}

.tab {
  width: 50%;
  text-align: center;
  font-size: 36rpx;
  color: #aaaaaa;
}

.activeTab {
  color: #3f6fff;
  font-weight: 600;
}

.content_list {
  box-sizing: border-box;
  margin: 0 30rpx;
}

.list {
  display: flex;
  flex-wrap: wrap;
  padding: 26rpx 24rpx;
  background-color: #ffffff;
  margin-top: 20rpx;
  border-radius: 16rpx;
}

.name_header,
.list_1,
.footer_list {
  width: 100%;
  display: flex;
  align-items: center;
  margin-top: 20rpx;
}

.name_header {
  font-size: 30rpx;
  color: #333333;
  margin-top: 0;
}

.list_tips {
  width: 36rpx;
  height: 36rpx;
  margin-right: 8rpx;
}

.list_1_text {
  font-size: 28rpx;
  color: #646a73;
}

.splice {
  height: 1rpx;
  background: #d0d3d5;
  width: 100%;
  margin-top: 24rpx;
}

.footer_icon {
  width: 24rpx;
  height: 24rpx;
}

.footer_tab {
  display: flex;
  align-items: center;
  width: 50%;
  justify-content: center;
}

.footer_text {
  font-size: 28rpx;
  color: #333333;
  margin-left: 12rpx;
}

.blue {
  color: #3f6fff;
}

.red {
  color: #f84343;
}

.btn_submit {
  background: #3f6fff;
  border-radius: 6rpx;
  font-size: 28rpx;
  color: #ffffff;
  padding: 6rpx 20rpx;
}

.pop_model {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.25);
  z-index: 99;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pop_main {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 40rpx;
  width: 558rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pop_title {
  font-weight: 500;
  font-size: 34rpx;
  color: #333333;
}

.pop_content {
  font-size: 28rpx;
  color: #777777;
  margin-top: 36rpx;
  margin-bottom: 48rpx;
}

.pop_footer {
  display: flex;
  width: 100%;
  justify-content: space-between;
}

.pop_btn {
  width: 45%;
  height: 76rpx;
  border-radius: 98rpx;
  border: 2rpx solid #aaaaaa;
  font-size: 28rpx;
  color: #aaaaaa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fooyer_submit {
  background: #3f6fff;
  border-color: #3f6fff;
  color: #ffffff;
}
</style>
