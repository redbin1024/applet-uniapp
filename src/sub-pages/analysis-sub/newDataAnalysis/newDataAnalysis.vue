<template>
  <view class="trajectory-page">
    <PageNavigation title="客户轨迹" back />
    <view class="mian">
      <view class="head">
        <view class="head1">
          <image :src="customerInfo.avatar || defaultAvatar" mode="aspectFill" class="hero-avatar" />
          <view class="head1_1">
            <view class="clientName">{{ customerInfo.nickname || '微信用户' }}</view>
            <view v-if="customerInfo.tel" class="clientPhone">{{ customerInfo.tel }}</view>
          </view>
        </view>
        <view class="call-btn" @tap="makePhoneCall(customerInfo.tel)">
          <image
            src="http://cdn.xiaodingdang1.com/2024/11/14/42cfd22b83634547ac4ac7981359c24a.png"
            mode="aspectFit"
            class="hero-call"
          />
        </view>
      </view>

      <view class="content">
        <!-- 访问累计与访问详情 -->
        <view class="content1">
          <view class="content1Title">
            <view class="content1Title_1">
              <image
                src="http://cdn.xiaodingdang1.com/2024/11/14/d07835d7d00547bb8fa933e9bdc08b13.png"
                class="title-icon"
              />
              <view>访问累计</view>
            </view>
            <view>
              <text>共{{ totalVisitSummary.number ?? 0 }}次 </text>
              <text>总用时{{ totalVisitSummary.durationStr || '0秒' }}</text>
            </view>
          </view>

          <view class="section-inner">
            <view class="contrent1Detile_4">
              <view class="contrent1Detile_1">
                <view class="fgx"></view>
                <view class="contrent1Detile_2">访问详情</view>
              </view>
              <view v-if="visitDetails.length > 5" class="contrent1Detile_3" @tap="openVisitDetails">
                <view>查看详情</view>
                <image
                  src="http://cdn.xiaodingdang1.com/2025/01/06/6e3deb0f6bbb4f2aa485ec20ec381ac9.png"
                  class="detail-arrow"
                />
              </view>
            </view>
            <scroll-view scroll-y class="visit-scroll">
              <view v-for="(row, index) in visitDetails.slice(0, 5)" :key="index" class="contrent2Detile">
                <view class="black"></view>
                <view class="contrent2Detile_1">
                  <view class="contrent2Detile_2">{{ row.lastTime }}</view>
                  <view class="contrent2Detile_3">访问了{{ row.title }} 浏览{{ row.durationStrMinute }}</view>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>

        <!-- 门店分析 -->
        <view class="contrent1Detile">
          <view class="contrent1Detile_1">
            <view class="fgx"></view>
            <view class="contrent1Detile_2">门店分析</view>
          </view>
          <view class="black"></view>
          <view class="analyseTitle">访问最多</view>
          <view v-for="(row, index) in trajectoryTop.FWZD || []" :key="`fwzd-${index}`" class="analyse1">
            <view class="analyse1_1">{{ row.title }}</view>
            <view class="analyse1_2">{{ row.number }}次</view>
          </view>

          <view class="analyseTitle">访问时间</view>
          <view v-for="(row, index) in trajectoryTop.FWSJ || []" :key="`fwsj-${index}`" class="analyse1">
            <view class="analyse1_1">{{ row.title }}</view>
            <view class="analyse1_2">{{ row.durationStrMinute }}</view>
          </view>

          <view class="analyseTitle">最后访问</view>
          <view v-for="(row, index) in trajectoryTop.ZHFW || []" :key="`zhfw-${index}`" class="analyse1">
            <view class="analyse1_1">{{ row.title }}</view>
            <view class="analyse1_2">{{ row.lastTime }}</view>
          </view>
        </view>

        <!-- 服务笔记 -->
        <view class="contrent1Detile">
          <view class="contrent1Detile_1">
            <view class="fgx"></view>
            <view class="contrent1Detile_2">服务笔记</view>
          </view>
          <view class="black"></view>
          <view class="analyseTitle">访问次数</view>
          <view v-for="(row, index) in trajectoryTop.BJNumber || []" :key="`bjnum-${index}`" class="analyse1">
            <view class="analyse1_1">{{ row.title }}</view>
            <view class="analyse1_2">{{ row.number }}次</view>
          </view>

          <view class="analyseTitle">访问时长</view>
          <view v-for="(row, index) in trajectoryTop.BJTime || []" :key="`bjtime-${index}`" class="analyse1">
            <view class="analyse1_1">{{ row.title }}</view>
            <view class="analyse1_2">{{ row.durationStr }}</view>
          </view>
        </view>

        <!-- 社区分析 -->
        <view class="contrent1Detile">
          <view class="contrent1Detile_1">
            <view class="fgx"></view>
            <view class="contrent1Detile_2">社区分析</view>
          </view>
          <view class="black"></view>

          <view class="analyseTitle">访问次数</view>
          <template v-if="(trajectoryTop.FWCSDynamics || []).length">
            <view v-for="(row, index) in trajectoryTop.FWCSDynamics" :key="`cs-${index}`" class="analyse1">
              <view :class="index === 0 ? 'analyse1_3' : 'analyse1_1'">{{ row.title }}</view>
              <view :class="index === 0 ? 'analyse1_3' : 'analyse1_2'">{{ row.number }}次</view>
            </view>
          </template>
          <view v-else class="analyse1">
            <view class="analyse1_3">暂无访问记录</view>
          </view>

          <view class="analyseTitle">访问时间</view>
          <template v-if="(trajectoryTop.FWSJDynamics || []).length">
            <view v-for="(row, index) in trajectoryTop.FWSJDynamics" :key="`sj-${index}`" class="analyse1">
              <view :class="index === 0 ? 'analyse1_3' : 'analyse1_1'">{{ row.title }}</view>
              <view :class="index === 0 ? 'analyse1_3' : 'analyse1_2'">{{ row.durationStrMinute }}</view>
            </view>
          </template>
          <view v-else class="analyse1">
            <view class="analyse1_3">暂无访问记录</view>
          </view>

          <view class="analyseTitle">最后访问</view>
          <template v-if="(trajectoryTop.ZHFWDynamics || []).length">
            <view v-for="(row, index) in trajectoryTop.ZHFWDynamics" :key="`zh-${index}`" class="analyse1">
              <view class="analyse1_1">{{ row.title }}</view>
              <view class="analyse1_2">{{ row.lastTime }}</view>
            </view>
          </template>
          <view v-else class="analyse1">
            <view class="analyse1_3">暂无访问记录</view>
          </view>

          <view v-for="(row, index) in recentDynamics" :key="`dyn-${index}`" class="step">
            <view class="step1">{{ row.lastTime }}</view>
            <view class="step2">
              <view class="step2_3">
                <view class="step2_1">浏览了《{{ row.description }}》的动态</view>
                <view class="step2_2">浏览{{ row.durationStrMinute }}</view>
              </view>
            </view>
          </view>
        </view>

        <!-- 访问频率 -->
        <view class="contrent1Detile">
          <view class="contrent1Detile_1">
            <view class="fgx"></view>
            <view class="contrent1Detile_2">访问频率</view>
          </view>
          <view class="black"></view>
          <view class="containers">
            <report-chart v-if="freqCountOption" :option="freqCountOption" canvas-id="trajFreqCount" height="440rpx" />
          </view>
          <view class="containers">
            <report-chart v-if="freqTimeOption" :option="freqTimeOption" canvas-id="trajFreqTime" height="440rpx" />
          </view>
        </view>

        <!-- 互动记录 -->
        <view class="contrent1Detile">
          <view class="hd">
            <view
              v-for="(label, index) in navList"
              :key="label"
              class="hd_flex"
              :class="{ hd_flex_on: navType === index }"
              @tap="switchInteractionTab(index)"
            >
              {{ label }}
            </view>
          </view>

          <view class="comments">
            <view class="comment">
              <view class="commentImg">
                <image :src="customerInfo.avatar || defaultAvatar" mode="aspectFill" />
              </view>
              <view class="comment1">
                <view class="comment1_1">{{ customerInfo.nickname || '微信用户' }}</view>
                <view class="comment1_2">{{ customerInfo.lastLoginTime }}</view>
              </view>
            </view>
            <view class="commentTitle">{{ interactionActionText }}</view>
            <view class="comment3">
              <view
                v-for="(row, index) in interactionList"
                :key="index"
                class="comment2"
                @tap="openMiniProgramPost(row)"
              >
                <view class="comment2_1">
                  <image :src="row.imgUrl || defaultAvatar" mode="aspectFill" />
                </view>
                <view class="comment2_2">
                  <view class="comment2_5">
                    <text class="comment2_3">{{ row.senderName }}：</text>
                    <text class="comment2_4">{{ row.senderContent }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import { useShare } from '../../../composables/useShare.js'
import { fetchCustomerInteractions, fetchTrajectoryTop } from '../api.js'

useShare()

const defaultAvatar = 'http://cdn.xiaodingdang1.com/2024/11/08/6d8894bb65e1418880530c88baf5b001.png'
const pieColors = ['#3FC5FF', '#953FFF', '#FA8710', '#1DBE86', '#F56A75', '#D93FFF']
const navList = ['收藏', '点赞', '评论']
const interactionTypes = ['collect', 'like', 'comment']

const userId = ref('')
const customerInfo = ref({})
const trajectoryTop = ref({})
const recentDynamics = ref([])
const navType = ref(0)
const interactionList = ref([])
const freqCountOption = ref(null)
const freqTimeOption = ref(null)

const totalVisitSummary = computed(() => trajectoryTop.value.LJFW?.[0] || {})
const visitDetails = computed(() => trajectoryTop.value.FWXQ || [])
const interactionActionText = computed(() => ['收藏了', '点赞了', '评论了'][navType.value] || '')

/**
 * 构造访问频率饼图 ECharts 配置（通过逐项 label 控制零值隐藏，避免不可序列化函数）。
 *
 * @param {Array<{ value: number, name: string, color: string }>} items 饼图数据项
 * @returns {Record<string, any> | null} ECharts 配置对象
 */
function buildFrequencyPieOption(items) {
  if (!items.length) return null
  return {
    animation: false,
    tooltip: { trigger: 'none' },
    legend: { x: 'right', y: 'center', left: 'right' },
    series: [
      {
        name: '访问频率',
        type: 'pie',
        radius: '85%',
        center: ['30%', '50%'],
        itemStyle: { borderWidth: 0, borderColor: 'transparent' },
        labelLine: { show: false },
        data: items.map(entry => ({
          value: entry.value,
          name: entry.name,
          itemStyle: { color: entry.color },
          label:
            Number(entry.value) > 0
              ? { show: true, color: '#fff', position: 'inside', formatter: '{d}%' }
              : { show: false },
        })),
      },
    ],
  }
}

/**
 * 加载客户轨迹汇总数据及访问频率双饼图配置。
 */
async function loadTrajectoryOverview() {
  if (!userId.value) return
  try {
    const data = await fetchTrajectoryTop(userId.value)
    trajectoryTop.value = data
    const countRows = (data.FWPLCS || []).slice(0, 6).map((item, idx) => ({
      value: Number(item.number) || 0,
      name: `${item.title || ''}${item.number ?? 0}次`,
      color: pieColors[idx % pieColors.length],
    }))
    const timeRows = (data.FWPLSJ || []).slice(0, 6).map((item, idx) => ({
      value: Number(item.duration) || 0,
      name: `${item.title || ''}${item.duration ?? 0}分钟`,
      color: pieColors[idx % pieColors.length],
    }))
    freqCountOption.value = buildFrequencyPieOption(countRows)
    freqTimeOption.value = buildFrequencyPieOption(timeRows)
    recentDynamics.value = (data.ZHFWDTDynamics || []).map(row => ({
      ...row,
      lastTime: typeof row.lastTime === 'string' ? row.lastTime.slice(0, 10) : '',
    }))
  } catch (error) {
    uni.showToast({ title: error?.message || '获取客户轨迹失败', icon: 'none' })
  }
}

/**
 * 按当前选中的互动 Tab 加载客户的收藏、点赞或评论列表。
 *
 * @param {number} index 互动 Tab 下标
 */
async function loadInteractions(index) {
  if (!userId.value) return
  const type = interactionTypes[index] || 'collect'
  try {
    interactionList.value = await fetchCustomerInteractions(type, userId.value)
  } catch (error) {
    uni.showToast({ title: error?.message || '获取互动记录失败', icon: 'none' })
  }
}

/**
 * 切换收藏 / 点赞 / 评论 Tab。
 *
 * @param {number} index 目标下标
 */
function switchInteractionTab(index) {
  if (navType.value === index) return
  navType.value = index
  loadInteractions(index)
}

/**
 * 拨打客户联系电话。
 *
 * @param {string} tel 客户手机号
 */
function makePhoneCall(tel) {
  if (!tel) return
  uni.makePhoneCall({ phoneNumber: String(tel) })
}

/**
 * 打开客户完整访问详情页面。
 */
function openVisitDetails() {
  uni.navigateTo({
    url: `/pages/visitDetails/index?list=${encodeURIComponent(JSON.stringify(visitDetails.value))}`,
  })
}

/**
 * 按动态类型跳转至客户端小程序对应详情页。
 *
 * @param {Record<string, any>} row 互动记录项
 */
function openMiniProgramPost(row) {
  const { postType, postId } = row || {}
  const pathMap = {
    1: `/pageA/pageB/dynamics/dynamicsdetail?postId=${postId}`,
    2: `/pageA/pageB/community/topicdetail/commentdetail?postId=${postId}`,
    3: `/pageA/pageB/community/sending?postId=${postId}&userId=${userId.value}`,
    4: `/pageA/pageB/community/staffdetail?postId=${postId}&userId=${userId.value}`,
  }
  const path = pathMap[Number(postType)]
  if (!path) return
  uni.navigateToMiniProgram({
    appId: 'wx1df89e340decbc7a',
    path,
    envVersion: 'trial',
  })
}

/**
 * 安全解析页面路由传入的客户 JSON 信息。
 *
 * @param {string | undefined} rawItem 序列化的客户对象
 * @returns {Record<string, any>} 解析后的客户对象
 */
function parseCustomerParam(rawItem) {
  if (!rawItem) return {}
  try {
    return JSON.parse(rawItem)
  } catch {
    try {
      return JSON.parse(decodeURIComponent(rawItem))
    } catch {
      return {}
    }
  }
}

onLoad(options => {
  userId.value = options?.userId || ''
  customerInfo.value = parseCustomerParam(options?.item)
  loadInteractions(0)
  loadTrajectoryOverview()
})
</script>

<style scoped>
.mian {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
  padding: 28rpx 28rpx calc(68rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.head {
  position: relative;
  background: linear-gradient(135deg, #1e3a8a, #3b82f6);
  border-radius: 40rpx;
  padding: 44rpx 36rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 20rpx 40rpx rgba(37, 99, 235, 0.25);
  margin-bottom: 36rpx;
  overflow: hidden;
}

.head1 {
  display: flex;
  align-items: center;
}

.hero-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
}

.head1_1 {
  margin-left: 30rpx;
}

.clientName {
  font-size: 38rpx;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 12rpx;
}

.clientPhone {
  display: inline-flex;
  align-items: center;
  padding: 6rpx 20rpx;
  border-radius: 100rpx;
  background: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.95);
  font-size: 24rpx;
  font-weight: bold;
}

.call-btn {
  background: rgba(255, 255, 255, 0.9);
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.15);
}

.hero-call {
  width: 44rpx;
  height: 44rpx;
}

.content1,
.contrent1Detile {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.content1Title {
  padding-bottom: 24rpx;
  border-bottom: 2rpx dashed #f1f5f9;
  color: #64748b;
  font-size: 26rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.content1Title_1 {
  display: flex;
  align-items: center;
  color: #1e293b;
  font-weight: bold;
  font-size: 28rpx;
}

.title-icon {
  width: 24rpx;
  height: 24rpx;
  margin-right: 8rpx;
}

.detail-arrow {
  width: 30rpx;
  height: 40rpx;
}

.contrent1Detile_1 {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.fgx {
  width: 8rpx;
  height: 32rpx;
  background: linear-gradient(180deg, #3b82f6, #60a5fa);
  border-radius: 4rpx;
}

.contrent1Detile_2 {
  font-size: 30rpx;
  color: #1e293b;
  margin-left: 14rpx;
  font-weight: bold;
}

.contrent1Detile_3 {
  display: flex;
  color: #94a3b8;
  font-size: 24rpx;
  align-items: center;
}

.contrent1Detile_4 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.black {
  width: 100%;
  height: 2rpx;
  background: #f1f5f9;
  margin: 10rpx 0;
}

.contrent2Detile_1 {
  display: flex;
  color: #64748b;
  font-size: 24rpx;
  padding: 20rpx 0;
  align-items: center;
}

.contrent2Detile_2 {
  width: 35%;
  color: #94a3b8;
}

.contrent2Detile_3 {
  width: 65%;
  color: #334155;
}

.analyseTitle {
  color: #3b82f6;
  font-size: 26rpx;
  font-weight: bold;
  padding: 20rpx 0;
}

.analyse1 {
  display: flex;
  font-size: 26rpx;
  color: #64748b;
  padding: 12rpx 20rpx;
  background: #f8fafc;
  border-radius: 12rpx;
  margin-bottom: 12rpx;
  align-items: center;
}

.analyse1_1 {
  width: 45%;
  color: #334155;
  font-weight: 500;
}

.analyse1_2 {
  width: 55%;
  color: #64748b;
  text-align: right;
}

.analyse1_3 {
  width: 100%;
  color: #94a3b8;
  font-size: 24rpx;
  text-align: center;
  padding: 10rpx 0;
}

.step {
  display: flex;
  justify-content: space-between;
  margin-top: 20rpx;
}

.step1 {
  color: #94a3b8;
  font-size: 24rpx;
  width: 25%;
  padding-top: 20rpx;
}

.step2 {
  width: 75%;
}

.step2_3 {
  padding: 20rpx 24rpx;
  border-radius: 20rpx;
  background: #f8fafc;
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 16rpx;
}

.step2_1 {
  color: #64748b;
  font-size: 24rpx;
  margin-bottom: 8rpx;
}

.step2_2 {
  color: #334155;
  font-size: 24rpx;
  font-weight: 500;
  line-height: 1.4;
}

.containers {
  height: 440rpx;
}

.hd {
  width: 100%;
  height: 80rpx;
  display: flex;
  background: #f8fafc;
  border-radius: 16rpx;
  padding: 8rpx;
  box-sizing: border-box;
  margin-bottom: 24rpx;
}

.hd_flex {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  font-weight: 500;
  color: #64748b;
  border-radius: 12rpx;
}

.hd_flex_on {
  background: #ffffff;
  color: #3b82f6;
  font-weight: bold;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.comments {
  margin-top: 20rpx;
}

.comment {
  display: flex;
  align-items: center;
  background: #f8fafc;
  padding: 20rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.commentImg {
  width: 84rpx;
  height: 84rpx;
  margin-right: 20rpx;
}

.commentImg image {
  width: 84rpx;
  height: 84rpx;
  border-radius: 50%;
}

.comment1_1 {
  color: #1e293b;
  font-size: 28rpx;
  font-weight: bold;
}

.comment1_2 {
  color: #94a3b8;
  font-size: 22rpx;
  margin-top: 6rpx;
}

.commentTitle {
  font-size: 26rpx;
  font-weight: bold;
  color: #64748b;
  padding: 20rpx 0 10rpx;
}

.comment3 {
  max-height: 640rpx;
  overflow-y: auto;
}

.comment2 {
  background: #ffffff;
  border: 1rpx solid #e2e8f0;
  display: flex;
  align-items: center;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  padding: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.02);
}

.comment2_1 {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  overflow: hidden;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.comment2_1 image {
  width: 100%;
  height: 140rpx;
  border-radius: 6rpx;
}

.comment2_2 {
  font-size: 26rpx;
  flex: 1;
}

.comment2_3 {
  color: #3b82f6;
  font-weight: bold;
}

.comment2_4 {
  color: #475569;
}

.comment2_5 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
</style>
