<template>
  <view class="main">
    <view class="details">
      <view class="details1">
        <view class="listName">{{ archiveDetail.name || '--' }}</view>
        <view class="listPhone">{{ archiveDetail.tel || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="meta-grid">
        <view class="meta-item">
          <text class="meta-label">线索来源：</text>
          <text class="meta-value">{{ archiveDetail.source || '--' }}</text>
        </view>
        <view class="meta-item">
          <text class="meta-label">创建人：</text>
          <text class="meta-value">{{ archiveDetail.createByName || '--' }}</text>
        </view>
        <view class="meta-item meta-item-wide">
          <text class="meta-label">创建日期：</text>
          <text class="meta-value">{{ archiveDetail.archiveTime || '--' }}</text>
        </view>
      </view>
    </view>

    <view v-for="section in menuSections" :key="section.title" class="details">
      <view class="iocnTitle">{{ section.title }}</view>
      <view class="icon">
        <view
          v-for="entry in section.items"
          :key="entry.type"
          class="icon1"
          @tap="openArchiveSection(entry.type)"
        >
          <image :src="entry.icon" mode="aspectFill" class="entry-icon" />
          <view class="iocnTitle1">{{ entry.label }}</view>
        </view>
      </view>
    </view>

    <view class="follow-up-record">
      <view class="iocnTitle">跟进记录</view>
      <view class="timeline">
        <view v-for="(item, index) in records" :key="index" class="timeline-item">
          <view class="timeline-circle"></view>
          <view class="timeline-content">
            <view class="timeline-content1">{{ item.notes }}</view>
            <view class="issue-text">核心问题总结：{{ item.issueSummary || '未填写' }}</view>
            <view class="timestamp">{{ item.followUpDate }}</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import { fetchCustomerArchiveDetail } from '../api.js'

useShare()

const archiveDetail = ref({})
const records = ref([])

const menuSections = [
  {
    title: '销售',
    items: [
      { type: '1', label: '客户信息', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/9329df533cda4f03ae22b1a4b14613b6.png' },
      { type: '2', label: '订单详情', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/71bef24247e548d48904bf960eb32d8b.png' },
    ],
  },
  {
    title: '宝妈护理',
    items: [
      { type: '3', label: '宝妈护理', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/36c96cc5f95c4b17bbaf5d88b667fbcc.png' },
      { type: '4', label: '宝妈记录', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/9b1dabfed2e242ea9d616b2a750e2ec2.png' },
    ],
  },
  {
    title: '宝宝护理',
    items: [
      { type: '5', label: '宝宝信息', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/767f635a861e46db96fc662cd749b2d2.png' },
      { type: '6', label: '宝宝护理', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/80770a625b6d4fe3a0f810d9e92ff480.png' },
      { type: '7', label: '宝宝记录', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/cd9bae724e81400cb4a1cd0263cda5a3.png' },
      { type: '8', label: '喂奶记录', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/f26282d5256b48a49fdfb3115cfc05bb.png' },
      { type: '9', label: '更换尿布', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/23f992354ed245c2aed9cf5be0f9ceca.png' },
      { type: '10', label: '宝宝洗澡', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/7d6a045cc9ca4293b51aa8fadd6a5db7.png' },
      { type: '11', label: '宝宝用药', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/468c7df8b9764c0a8b96a63b073df92b.png' },
      { type: '12', label: '数据记录', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/a1d9551ea0af43b7abedcfea07ed542b.png' },
    ],
  },
  {
    title: '膳食',
    items: [
      { type: '13', label: '膳食记录', icon: 'http://cdn.xiaodingdang1.com/2025/07/24/8e27a86f6f3d460eaeac2c8fa50f2f39.png' },
    ],
  },
]

/**
 * 加载客户存档详情与跟进时间轴记录。
 *
 * @param {string} archiveId 存档 ID
 */
async function loadArchiveDetail(archiveId) {
  if (!archiveId) return
  try {
    const data = await fetchCustomerArchiveDetail(archiveId)
    archiveDetail.value = data
    records.value = data.followUpLogs || []
  } catch (error) {
    uni.showToast({ title: error?.message || '获取存档详情失败', icon: 'none' })
  }
}

/**
 * 按功能类型跳转至客户存档对应的只读子模块页面。
 *
 * @param {string} type 模块编号（1~13）
 */
function openArchiveSection(type) {
  const detail = archiveDetail.value
  const cid = detail.customerId || ''
  const routeMap = {
    1: `/sub-pages/guest-capital-sub/clientDetails/clientDetails?justsee=1&customerId=${cid}`,
    2: `/sub-pages/sales-section-sub/salesSection/signDetails/index?justsee=1&id=${detail.customerContractId || ''}`,
    3: `/sub-pages/nurse-sub/nurse/bama/bamaList/index?babyType=8&sourceType=2&customerId=${cid}`,
    4: `/sub-pages/nurse-sub/nurse/bama/bamaRecord/index?babyType=9&sourceType=2&customerId=${cid}`,
    5: `/sub-pages/nurse-sub/nurse/baby/babyDetails/index?customerId=${cid}&name=${encodeURIComponent(detail.name || '')}`,
    6: `/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=2&sourceType=2&customerId=${cid}`,
    7: `/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=5&sourceType=2&customerId=${cid}`,
    8: `/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=1&sourceType=2&customerId=${cid}`,
    9: `/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=4&sourceType=2&customerId=${cid}`,
    10: `/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=6&sourceType=2&customerId=${cid}`,
    11: `/sub-pages/nurse-sub/nurse/baby/babyList/index?babyType=3&sourceType=2&customerId=${cid}`,
    12: `/sub-pages/nurse-sub/nurse/dataLogging/index?sourceType=2&customerId=${cid}`,
    13: `/sub-pages/nurse-sub/nurse/menuDetails/index?customerId=${cid}&serviceStartDate=${detail.serviceStartDate || ''}`,
  }
  const url = routeMap[type]
  if (url) uni.navigateTo({ url })
}

onLoad(options => {
  loadArchiveDetail(options?.archiveId || '')
})
</script>

<style scoped>
.main {
  min-height: 100vh;
  background: #f0f9ff;
  padding: 24rpx;
  box-sizing: border-box;
}

.details,
.follow-up-record {
  background: rgba(255, 255, 255, 0.9);
  border: 1rpx solid rgba(8, 145, 178, 0.12);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(8, 145, 178, 0.08);
}

.details1 {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.listName {
  color: #164e63;
  font-size: 36rpx;
  font-weight: bold;
}

.listPhone {
  color: #475569;
  font-size: 28rpx;
  margin-left: 24rpx;
  font-weight: 500;
}

.fgx {
  background: rgba(22, 78, 99, 0.06);
  height: 2rpx;
  margin: 24rpx 0;
}

.meta-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx 0;
}

.meta-item {
  width: 50%;
  display: flex;
  align-items: center;
  font-size: 26rpx;
}

.meta-item-wide {
  width: 100%;
}

.meta-label {
  color: #475569;
  font-weight: 500;
}

.meta-value {
  color: #0f172a;
  font-weight: 600;
}

.iocnTitle {
  color: #0f172a;
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 12rpx;
}

.icon {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24rpx;
  padding: 20rpx 0 8rpx;
}

.icon1 {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.entry-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  box-shadow: 0 4rpx 12rpx rgba(8, 145, 178, 0.12);
  margin-bottom: 12rpx;
}

.iocnTitle1 {
  color: #475569;
  font-size: 22rpx;
  font-weight: 500;
}

.timeline {
  position: relative;
  padding-left: 48rpx;
  margin-top: 24rpx;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 20rpx;
  top: 8rpx;
  bottom: 8rpx;
  width: 4rpx;
  background: rgba(8, 145, 178, 0.15);
}

.timeline-item {
  margin-bottom: 32rpx;
  position: relative;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

.timeline-circle {
  position: absolute;
  left: -34rpx;
  top: 10rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background-color: #0891b2;
  box-shadow: 0 0 0 6rpx rgba(8, 145, 178, 0.15);
}

.timeline-content {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.timeline-content1 {
  color: #0f172a;
  font-size: 28rpx;
  line-height: 1.4;
}

.issue-text {
  color: #475569;
  font-size: 24rpx;
}

.timestamp {
  color: #94a3b8;
  font-size: 22rpx;
}
</style>
