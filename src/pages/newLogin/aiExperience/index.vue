<template>
  <page-meta :page-style="followUpPanelVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="exp-page">
    <PageNavigation :background="navBg" :color="navColor" title="体验 AI 赋能" :back="true" />

    <view class="exp-body">
      <!-- 顶部 AI 体验引导与快速场景示例 -->
      <view class="exp-hero">
        <view class="exp-hero-head">
          <view class="exp-hero-badge">AI</view>
          <text class="exp-hero-title">即时体验客资智能分析</text>
          <AiGeneratedLabel />
        </view>
        <view class="exp-hero-steps">
          <text class="exp-hero-step">1. 备注与客户电话或见面后的基本情况</text>
          <text class="exp-hero-step">2. 总结出与客户交流后的核心问题或核心矛盾</text>
          <text class="exp-hero-step">3. 点击提交，实时生成</text>
        </view>
        <view class="exp-preset-wrap">
          <text class="exp-preset-label">快捷示例</text>
          <view class="exp-preset-list">
            <view
              v-for="item in PRESET_CASES"
              :key="item.label"
              class="exp-preset-chip"
              :class="{ 'is-active': activePreset === item.label }"
              @tap="applyPreset(item)"
            >
              {{ item.label }}
            </view>
          </view>
        </view>
      </view>

      <!-- 客户跟踪备注输入卡 -->
      <view class="exp-card">
        <view class="exp-card-head">
          <text class="exp-label">
            客户跟踪备注<text class="exp-required"> *</text>
          </text>
          <view v-if="content" class="exp-clear-btn" @tap="clearField('content')">清空</view>
        </view>
        <textarea
          :value="content"
          class="exp-textarea exp-textarea-content"
          :auto-height="true"
          maxlength="2000"
          :adjust-position="true"
          cursor-spacing="24"
          @input="onInputContent"
        />
      </view>

      <!-- 核心问题总结输入卡 -->
      <view class="exp-card">
        <view class="exp-card-head">
          <text class="exp-label">
            与客户沟通交流后总结一下核心问题<text class="exp-required"> *</text>
          </text>
          <view v-if="issueSummary" class="exp-clear-btn" @tap="clearField('issueSummary')">清空</view>
        </view>
        <textarea
          :value="issueSummary"
          class="exp-textarea exp-textarea-summary"
          :auto-height="true"
          maxlength="500"
          :adjust-position="true"
          cursor-spacing="24"
          @input="onInputSummary"
        />
      </view>
    </view>

    <!-- 底部固定操作栏 -->
    <view class="exp-footer">
      <button
        class="exp-submit-btn"
        :disabled="!canAnalyze"
        @tap="onStartAnalyze"
      >
        {{ followUpReport.status === 'streaming' ? 'AI 分析中...' : '提交' }}
      </button>
    </view>

    <!-- 复用 AI 客资分析流式报告面板（免登录体验模式隐藏补充训练入口） -->
    <AiAdvicePanel
      id="public-ai-experience"
      :show="followUpPanelVisible"
      :status="followUpReport.status"
      :follow-up-report="followUpReport"
      title="AI 赋能分析"
      :refreshable="true"
      :immersive="true"
      :floating-exit="true"
      :allow-feedback="false"
      :context="analysisContext"
      @retry="refreshFollowUpAnalysis"
      @refresh="refreshFollowUpAnalysis"
      @close="closeFollowUpPanel"
    />

    <!-- 常驻 page-container 拦截返回手势关闭 AI 面板 -->
    <page-container
      :show="followUpPanelVisible"
      :duration="100"
      :overlay="false"
      position="bottom"
      :close-on-slide-down="false"
      custom-style="height: 0; min-height: 0; overflow: hidden; background: transparent; pointer-events: none;"
      @beforeleave="onFollowUpBackClose"
      @afterleave="onFollowUpAfterLeave"
    />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onPageScroll, onUnload } from '@dcloudio/uni-app'
import PageNavigation from '../../../ui/PageNavigation.vue'
import AiAdvicePanel from '../../../ui/AiAdvicePanel.vue'
import AiGeneratedLabel from '../../../ui/AiGeneratedLabel.vue'
import { useFollowUpAiAdvice } from '../../../composables/useFollowUpAiAdvice.js'
import { useShare } from '../../../composables/useShare.js'

const PRESET_CASES = [
  {
    label: '想留房跟家人商量',
    content:
      '客户今天到店参观了舒享房型，对环境、月子餐和护理团队都比较满意，但表示先留房回家跟老公商量后再定，未明确具体顾虑和回访时间。',
    issueSummary: '想先留房，跟老公商量后再定。',
  },
  {
    label: '嫌套餐贵要再对比',
    content:
      '客户对比了附近两家月子中心，觉得我们同档房型总价高出五千元，表示预算有限，想回去再多对比几家看看有没有更划算的活动。',
    issueSummary: '觉得价格偏高，想再对比其他门店。',
  },
  {
    label: '担心护理专业度',
    content:
      '二胎宝妈之前在家请月嫂体验不好，这次想住月子中心，重点担心夜间宝宝照护不及时以及护士轮班频繁导致照护衔接不上。',
    issueSummary: '担忧夜间照护响应与护理团队稳定性。',
  },
]

useShare('体验 AI 赋能')

const navBg = ref('transparent')
const navColor = ref('#1e293b')
const content = ref('')
const issueSummary = ref('')
const activePreset = ref('')

const {
  followUpPanelVisible,
  followUpReport,
  analysisContext,
  abortFollowUpAnalysis,
  openFollowUpAnalysis,
  refreshFollowUpAnalysis,
  closeFollowUpPanel,
  onFollowUpBackClose,
  onFollowUpAfterLeave,
} = useFollowUpAiAdvice(() => 'public-experience', {
  publicMode: true,
  requireSummary: true,
})

const canAnalyze = computed(
  () =>
    Boolean(content.value.trim()) &&
    Boolean(issueSummary.value.trim()) &&
    followUpReport.value.status !== 'streaming',
)

/**
 * 一键填入预设跟进场景示例，便于免登录快速体验 AI 分析效果。
 *
 * @param {{ label: string, content: string, issueSummary: string }} item 示例项
 * @returns {void}
 */
function applyPreset(item) {
  activePreset.value = item.label
  content.value = item.content
  issueSummary.value = item.issueSummary
}

/**
 * 更新跟进问题输入内容。
 *
 * @param {any} event 输入事件
 * @returns {void}
 */
function onInputContent(event) {
  content.value = event?.detail?.value ?? ''
  activePreset.value = ''
}

/**
 * 更新核心问题总结输入内容。
 *
 * @param {any} event 输入事件
 * @returns {void}
 */
function onInputSummary(event) {
  issueSummary.value = event?.detail?.value ?? ''
  activePreset.value = ''
}

/**
 * 清空指定输入框内容。
 *
 * @param {'content' | 'issueSummary'} field 字段名
 * @returns {void}
 */
function clearField(field) {
  if (field === 'content') content.value = ''
  else issueSummary.value = ''
  activePreset.value = ''
}

/**
 * 校验输入内容并拉起流式 AI 分析面板。
 *
 * @returns {void}
 */
function onStartAnalyze() {
  const problemText = content.value.trim()
  const summaryText = issueSummary.value.trim()
  if (!problemText) {
    uni.showToast({ title: '请填写客户跟踪备注', icon: 'none' })
    return
  }
  if (!summaryText) {
    uni.showToast({ title: '请总结核心问题', icon: 'none' })
    return
  }
  openFollowUpAnalysis({
    content: problemText,
    issueSummary: summaryText,
    context: summaryText,
  })
}

onPageScroll(({ scrollTop = 0 }) => {
  navBg.value = scrollTop > 20 ? '#ffffff' : 'transparent'
})

onUnload(() => {
  abortFollowUpAnalysis()
})
</script>

<style scoped lang="scss">
.exp-page {
  min-height: 100vh;
  box-sizing: border-box;
  background: linear-gradient(180deg, #edf2ff 0%, #f5f7fb 36%, #f1f5f9 100%);
  padding-bottom: calc(148rpx + env(safe-area-inset-bottom));
  color: #0f172a;
}

.exp-body {
  padding: 20rpx 24rpx 32rpx;
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.exp-hero {
  padding: 24rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
  box-shadow: 0 12rpx 28rpx rgba(37, 99, 235, 0.22);
  color: #ffffff;
}

.exp-hero-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12rpx;
}

.exp-hero-badge {
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.22);
  font-size: 22rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.exp-hero-title {
  margin-right: auto;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.35;
}

.exp-hero-steps {
  margin-top: 12rpx;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.exp-hero-step {
  display: block;
  font-size: 24rpx;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.92);
}

.exp-preset-wrap {
  margin-top: 18rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.18);
}

.exp-preset-label {
  display: block;
  font-size: 22rpx;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.88);
  margin-bottom: 12rpx;
}

.exp-preset-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.exp-preset-chip {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.3);
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 600;
  line-height: 1.3;
  transition: all 0.16s ease;
}

.exp-preset-chip.is-active {
  background: #ffffff;
  border-color: #ffffff;
  color: #1d4ed8;
}

.exp-card {
  padding: 22rpx;
  border-radius: 22rpx;
  background: #ffffff;
  border: 1rpx solid #e5eaf2;
  box-shadow: 0 4rpx 14rpx rgba(15, 23, 42, 0.03);
}

.exp-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 14rpx;
}

.exp-label {
  flex: 1;
  min-width: 0;
  font-size: 27rpx;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.4;
}

.exp-required {
  color: #dc2626;
}

.exp-clear-btn {
  flex-shrink: 0;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: #fff1f2;
  border: 1rpx solid #fecdd3;
  color: #e11d48;
  font-size: 22rpx;
  font-weight: 600;
  line-height: 1.3;
}

.exp-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 16rpx 18rpx;
  border-radius: 16rpx;
  border: 1rpx solid #e2e8f0;
  background: #f8fafc;
  font-size: 26rpx;
  color: #0f172a;
  line-height: 1.6;
}

.exp-textarea-content {
  min-height: 168rpx;
}

.exp-textarea-summary {
  min-height: 108rpx;
}

.exp-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  padding: 18rpx 28rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #e2e8f0;
  box-shadow: 0 -6rpx 20rpx rgba(15, 23, 42, 0.05);
}

.exp-submit-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  margin: 0;
  padding: 0;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
  color: #ffffff;
  font-size: 29rpx;
  font-weight: 700;
  box-shadow: 0 10rpx 24rpx rgba(37, 99, 235, 0.25);
}

.exp-submit-btn::after {
  border: none;
}

.exp-submit-btn[disabled] {
  opacity: 0.45;
}
</style>
