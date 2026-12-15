<template>
  <page-meta :page-style="aiPanelVisible || followUpPanelVisible ? 'overflow: hidden;' : 'overflow: auto;'" />
  <view class="main">
    <view class="info-card">
      <view class="list">
        <view class="list1">姓名</view>
        <view class="list2">{{ detail.name || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1">联系方式</view>
        <view class="list2">{{ detail.tel || '--' }}</view>
      </view>
      <template v-if="detail.wechat">
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">微信号</view>
          <view class="list2">{{ detail.wechat || '--' }}</view>
        </view>
      </template>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1 highlight-label">线索来源</view>
        <view class="list2 highlight-label">{{ detail.source || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1">预产期</view>
        <view class="list2">{{ detail.dueDate || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1 highlight-label">是否为有效客户</view>
        <view class="list2 highlight-label">
          {{ detail.isValid ? '是' : detail.isValid == null ? '待定' : '否' }}
        </view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1">到店情况</view>
        <view class="list2">{{ detail.isToStore ? '是' : '否' }}</view>
      </view>
      <template v-if="detail.isToStore">
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">到店次数</view>
          <view class="list2">{{ detail.arrivedAtStoreNumber || '--' }}</view>
        </view>
      </template>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1">年龄</view>
        <view class="list2">{{ detail.age || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1">宝妈身份证</view>
        <view class="list2">{{ detail.idCard || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1">宝妈生日</view>
        <view class="list2">{{ detail.birthday || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1">地址</view>
        <view class="list2">{{ detail.address || '--' }}</view>
      </view>
      <view class="fgx"></view>
      <view class="list">
        <view class="list1">创建时间</view>
        <view class="list2">{{ detail.createTime || '--' }}</view>
      </view>
      <template v-if="detail.notes">
        <view class="fgx"></view>
        <view class="list">
          <view class="list1">备注</view>
          <view class="list2">{{ detail.notes }}</view>
        </view>
      </template>

      <!-- AI 销售建议入口（未成交客户显示） -->
      <view v-if="detailReady && !detail.isContract" class="ai-entry" @tap="openAiAnalysis">
        <view class="ai-entry-badge">
          <view class="icon-svg icon-robot ai-entry-robot"></view>
        </view>
        <view class="ai-entry-copy">
          <text class="ai-entry-title">AI 销售建议</text>
          <text class="ai-entry-desc">读跟进记录，给需求判断和下一步话术</text>
        </view>
        <view class="ai-entry-go">
          <text>去分析</text>
          <view class="icon-svg icon-chevron-right ai-entry-arrow"></view>
        </view>
      </view>
    </view>

    <!-- 跟进记录时间线 -->
    <view class="log-card">
      <view class="list" style="padding-bottom: 0;">
        <view class="list1 log-title">跟进记录</view>
      </view>
      <view class="timeline">
        <view v-for="(item, index) in followUpLogs" :key="index" class="step">
          <view class="item_left">
            <view class="iconbox"><view class="circle"></view></view>
            <view v-show="index !== followUpLogs.length - 1" class="line"></view>
          </view>
          <view class="item_right">
            <view class="item_title">
              <text>{{ item.followUpDate }}</text>
              <view v-if="item.customerTagName" class="record-tag">{{ item.customerTagName }}</view>
            </view>
            <view class="item_content">
              <view v-if="item.notes" class="cntext">{{ item.notes }}</view>
              <view class="record-issue-summary">
                核心问题总结：{{ item.issueSummary || '未填写' }}
              </view>
              <view v-if="followUpAiEnabled && item.notes" class="record-ai-actions">
                <button class="record-ai" @tap.stop="openRecordAdvice(item)">AI 分析</button>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="black"></view>

    <!-- 底部操作栏：签约 + 修改 -->
    <view class="btn">
      <view class="btn1" @tap="handleJumpSign">签约</view>
      <view class="btn2" @tap="handleJumpEdit">修改</view>
    </view>

    <!-- 客资综合 AI 分析面板 -->
    <AiAdvicePanel
      id="customer-analysis"
      :show="aiPanelVisible"
      mode="analysis"
      :from-cache="analysisFromCache && expertFromCache"
      :customer-status="wholeExpertStatus"
      :customer-error="wholeExpertError"
      :customer-analysis="wholeRationale"
      :expert-advice="wholeRecommendation"
      :expert-plans="wholeExpertPlans"
      :expert-talk-tracks="wholeExpertTalkTracks"
      :expert-issue-summary="wholeIssueSummary"
      :status="aiPanelStatus"
      :analysis="aiResult"
      title="AI 销售分析"
      :name="aiCustomerName"
      :meta="aiMeta"
      :refreshable="true"
      :thinking="aiThinking"
      :error="aiError"
      :partial="true"
      error-title="暂时无法生成分析"
      empty-title="本次没有生成有效分析"
      empty-text="可以重新分析该客资"
      loading-title="正在梳理客户需求与跟进脉络"
      loading-sub="结果会实时出现，请勿关闭"
      retry-text="重试"
      @customerretry="retryWholeExpert"
      @close="closeAiPanel"
      @retry="refreshAiAnalysis"
      @refresh="refreshAiAnalysis"
    />

    <!-- 单条跟进记录 AI 分析面板 -->
    <AiAdvicePanel
      id="record-analysis"
      :show="followUpPanelVisible"
      :status="followUpReport.status"
      :follow-up-report="followUpReport"
      title="跟进 AI 分析"
      :refreshable="true"
      :immersive="false"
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
import { ref, computed } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { fetchCustomerDetail } from '../../api.js'
import { useFollowUpAiAdvice } from '../../../../composables/useFollowUpAiAdvice.js'
import AiAdvicePanel from '../../../../ui/AiAdvicePanel.vue'
import { useSessionStore } from '../../../../stores/session.js'
import {
  buildCustomerCacheKey,
  buildFollowUpLogsFingerprint,
  getCachedAiResult,
  removeCachedAiResult,
  replayCustomerAnalysis,
  replayCustomerExpert,
  setCachedAiResult,
} from '../../../../utils/aiAdviceCache.js'
import {
  analyzeCustomer,
  analyzeCustomerExpertAdvice,
  streamAnalyzeCustomer,
  streamAnalyzeCustomerExpertAdvice,
  supportsChunkedRequest,
  ERROR_KIND,
  toIdString,
} from '../../services/customerAiAnalysis.js'

const session = useSessionStore()

const customerId = ref('')
const detail = ref({})
const detailReady = ref(false)

const followUpLogs = computed(() =>
  Array.isArray(detail.value.followUpLogs) ? detail.value.followUpLogs : [],
)

// 单条跟进 AI 建议
const {
  followUpAiEnabled,
  followUpPanelVisible,
  followUpReport,
  analysisContext,
  updateFollowUpAiPermission,
  abortFollowUpAnalysis,
  openFollowUpAnalysis,
  generateFollowUpAnalysis,
  refreshFollowUpAnalysis,
  closeFollowUpPanel,
  onFollowUpBackClose,
  onFollowUpAfterLeave,
} = useFollowUpAiAdvice(() => customerId.value)

// 整体客资 AI 分析面板状态
const aiPanelVisible = ref(false)
const aiPanelStatus = ref('idle')
const analysisFromCache = ref(false)
const expertFromCache = ref(false)
const aiMeta = ref('读取最近跟进记录生成分析')
const aiLoading = ref(false)
const aiError = ref('')
const aiResult = ref(null)
const aiResultVisible = ref(false)
const aiThinking = ref('')
const aiStreaming = ref(false)
const aiCustomerId = ref('')
const aiCustomerName = ref('')

// 小叮当整体专家建议状态
const wholeExpertStatus = ref('idle')
const wholeExpertError = ref('')
const wholeExpertPlans = ref([])
const wholeExpertTalkTracks = ref([])
const wholeIssueSummary = ref('')
const wholeRationale = ref('')
const wholeRecommendation = ref('')

let aiSeq = 0
let aiTask = null
let aiRawResult = {}
let aiThinkingFull = ''
let wholeGeneration = 0
let wholeTask = null

/**
 * 过滤并转为字符串数组。
 *
 * @param {any} list 原始数组
 * @returns {string[]} 清洗后的字符串数组
 */
function toStrArray(list) {
  if (!Array.isArray(list)) return []
  return list
    .filter((it) => it !== undefined && it !== null && String(it).trim() !== '')
    .map((it) => String(it))
}

/**
 * 将分析时间字符串裁剪为 MM-DD HH:mm。
 *
 * @param {string} value 原始时间
 * @returns {string} 简短时间文本
 */
function formatAnalyzedAt(value) {
  const s = value ? String(value) : ''
  return /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(s) ? s.slice(5, 16) : ''
}

/**
 * 构建面板副标题说明。
 *
 * @param {Record<string, any> | null} result 归一化报告
 * @returns {string} 副标题文案
 */
function aiMetaOf(result) {
  if (!result) return '读取最近跟进记录生成分析'
  const count = Number(result.followUpCount) || 0
  const at = result.analyzedAtShort ? ` · ${result.analyzedAtShort}` : ''
  return `基于 ${count} 条跟进记录${at}`
}

/**
 * 解析意向度对应样式类名。
 *
 * @param {string} level 意向度
 * @returns {string} 样式类名
 */
function intentClassOf(level) {
  const s = level ? String(level) : ''
  if (s.includes('高')) return 'ai-intent-high'
  if (s.includes('中')) return 'ai-intent-medium'
  return 'ai-intent-unknown'
}

/**
 * 解析 AI 错误提示文案。
 *
 * @param {any} error 错误对象
 * @returns {string} 用户可读提示
 */
function resolveAiErrorMessage(error) {
  if (error && error.kind === ERROR_KIND.AUTH) return '登录已过期，请重新登录'
  return (error && error.message) || '请稍后重试'
}

/**
 * 归一化客资综合分析结果。
 *
 * @param {Record<string, any>} raw 原始接口数据
 * @param {{ partial?: boolean }} [options] 选项
 * @returns {Record<string, any>} 归一化报告
 */
function normalizeAiResult(raw, options) {
  const partial = !!(options && options.partial)
  const data = raw || {}
  const profile = data.profile || {}
  const talkTracks = Array.isArray(data.talkTracks) ? data.talkTracks : []
  const summary = String(profile.summary || '').trim()
  const intentLevel = String(profile.intentLevel || '').trim()
  const salesStage = String(profile.salesStage || '').trim()
  const tags = toStrArray(profile.tags)
  const keyNeeds = toStrArray(profile.keyNeeds)
  const objections = toStrArray(profile.objections)
  const riskAlerts = toStrArray(data.riskAlerts)
  const basisStatement = String(data.basisStatement || '').trim()
  const customerAnalysis = String(data.customerAnalysis || '').trim()
  const expertAdvice = String(data.expertAdvice || '').trim()

  const normalizedTalkTracks = talkTracks.map((it) => ({
    scenario: String((it && it.scenario) || '').trim() || '沟通话术',
    objective: String((it && it.objective) || '').trim(),
    content: String((it && it.content) || '').trim() || (partial ? '' : '暂无话术内容'),
  }))

  return {
    customerName: String(data.customerName || '').trim(),
    issueSummary: String(data.issueSummary || '').trim(),
    issuePlans: Array.isArray(data.issuePlans) ? data.issuePlans : [],
    followUpCount: Number(data.followUpCount) || 0,
    analyzedAtShort: formatAnalyzedAt(data.analyzedAt),
    customerAnalysis,
    expertAdvice,
    summary: summary || (partial ? '' : '现有信息不足，建议先补充客户需求。'),
    intentLevel,
    intentClass: intentLevel ? intentClassOf(intentLevel) : '',
    salesStage: salesStage || (partial ? '' : '阶段待判断'),
    tags,
    keyNeeds,
    objections,
    talkTracks: normalizedTalkTracks,
    riskAlerts,
    basisStatement,
    hasContent: Boolean(
      data.issuePlans?.length ||
        customerAnalysis ||
        expertAdvice ||
        summary ||
        intentLevel ||
        salesStage ||
        tags.length ||
        keyNeeds.length ||
        objections.length ||
        normalizedTalkTracks.length ||
        riskAlerts.length ||
        basisStatement,
    ),
  }
}

/**
 * 中止在途整体客资分析与专家建议请求并递增代际号。
 *
 * @returns {number} 新的请求序号
 */
function beginAiRequest() {
  wholeGeneration += 1
  wholeTask?.abort?.()
  wholeTask = null
  aiSeq += 1
  aiTask?.abort?.()
  aiTask = null
  return aiSeq
}

/**
 * 写入归一化后的分析结果并更新展示可见性。
 *
 * @param {Record<string, any>} raw 原始结果
 * @param {boolean} partial 是否为流式中间态
 * @returns {Record<string, any>} 归一化报告
 */
function applyAiResult(raw, partial) {
  const result = normalizeAiResult(raw, { partial })
  aiResult.value = result
  aiResultVisible.value = partial ? result.hasContent : true
  return result
}

/**
 * 处理整体分析错误态。
 *
 * @param {any} error 错误对象
 * @returns {void}
 */
function handleAiError(error) {
  const errorMessage = resolveAiErrorMessage(error)
  if (aiResultVisible.value && ![ERROR_KIND.AUTH, ERROR_KIND.FORBIDDEN].includes(error?.kind)) {
    aiPanelStatus.value = 'error'
    aiLoading.value = false
    aiStreaming.value = false
    aiThinking.value = ''
    aiError.value = errorMessage
    return
  }
  aiPanelStatus.value = 'error'
  aiLoading.value = false
  aiStreaming.value = false
  aiThinking.value = ''
  aiResult.value = null
  aiResultVisible.value = false
  aiError.value = errorMessage
}

/**
 * 获取当前会话下的 AI 缓存作用域与客户跟进指纹。
 *
 * @returns {{ scope: { tenantId: string, userId: string }, fingerprint: string }}
 */
function getCustomerCacheContext() {
  return {
    scope: { tenantId: session.tenantId, userId: session.userId },
    fingerprint: buildFollowUpLogsFingerprint(followUpLogs.value),
  }
}

/**
 * 发起整体客资小叮当专家建议（命中缓存时流式回放，强制刷新或未命中时请求接口并写入缓存）。
 *
 * @param {string} id 客户 ID
 * @param {{ forceRefresh?: boolean }} [options={}] 请求选项
 * @returns {void}
 */
function loadWholeExpert(id, { forceRefresh = false } = {}) {
  wholeGeneration += 1
  const gen = wholeGeneration
  wholeTask?.abort?.()
  wholeExpertStatus.value = 'streaming'
  expertFromCache.value = false
  wholeExpertError.value = ''
  wholeExpertPlans.value = []
  wholeExpertTalkTracks.value = []
  wholeIssueSummary.value = ''
  wholeRationale.value = ''
  wholeRecommendation.value = ''

  const { scope, fingerprint } = getCustomerCacheContext()
  const expertCacheKey = buildCustomerCacheKey('expert', id, fingerprint)

  const applySection = (field, value) => {
    if (gen !== wholeGeneration) return
    if (field === 'issuePlans' && Array.isArray(value)) wholeExpertPlans.value = value
    if (field === 'talkTracks' && Array.isArray(value)) wholeExpertTalkTracks.value = value
    if (field === 'issueSummary' && typeof value === 'string') wholeIssueSummary.value = value.trim()
    if (field === 'customerAnalysis' && typeof value === 'string') wholeRationale.value = value
    if (field === 'expertAdvice' && typeof value === 'string') wholeRecommendation.value = value
  }

  const finish = (report, { fromCache = false } = {}) => {
    if (gen !== wholeGeneration) return
    wholeTask = null
    wholeExpertStatus.value = 'done'
    wholeExpertPlans.value = Array.isArray(report?.issuePlans) ? report.issuePlans : []
    wholeExpertTalkTracks.value = Array.isArray(report?.talkTracks) ? report.talkTracks : []
    wholeIssueSummary.value = String(report?.issueSummary || '').trim()
    wholeRationale.value = report?.customerAnalysis || ''
    wholeRecommendation.value = report?.expertAdvice || ''
    const hasUsefulData = Boolean(
      wholeExpertPlans.value.length ||
        wholeExpertTalkTracks.value.length ||
        wholeRationale.value ||
        wholeRecommendation.value,
    )
    if (!fromCache && hasUsefulData) {
      setCachedAiResult(scope, expertCacheKey, report)
    }
  }
  const fail = (error) => {
    if (gen !== wholeGeneration) return
    wholeTask = null
    wholeExpertStatus.value = 'error'
    wholeExpertError.value = resolveAiErrorMessage(error)
  }

  if (forceRefresh) {
    removeCachedAiResult(scope, expertCacheKey)
  } else {
    const cached = getCachedAiResult(scope, expertCacheKey)
    if (cached) {
      expertFromCache.value = true
      wholeTask = replayCustomerExpert(cached, {
        onSection: applySection,
        onResult: report => finish(report, { fromCache: true }),
      })
      return
    }
  }

  if (!supportsChunkedRequest()) {
    wholeTask = analyzeCustomerExpertAdvice(id, { forceRefresh })
    wholeTask.then(report => finish(report), fail)
    return
  }

  wholeTask = streamAnalyzeCustomerExpertAdvice(id, {
    onSection: applySection,
    onResult: report => finish(report),
    onError: fail,
  }, { forceRefresh })
}

/**
 * 错误态重试小叮当专家建议。
 *
 * @returns {void}
 */
function retryWholeExpert() {
  if (aiCustomerId.value && wholeExpertStatus.value === 'error') {
    loadWholeExpert(aiCustomerId.value, { forceRefresh: true })
  }
}

/**
 * 发起整体客资 AI 综合分析（命中缓存时流式回放，未命中或刷新时实时请求并缓存）。
 *
 * @param {string} id 客户 ID
 * @param {{ forceRefresh?: boolean }} [options={}] 请求选项
 * @returns {void}
 */
function loadAiAnalysis(id, { forceRefresh = false } = {}) {
  const key = toIdString(id)
  if (!key || aiLoading.value) return

  const seq = beginAiRequest()
  loadWholeExpert(key, { forceRefresh })

  aiRawResult = {}
  aiThinkingFull = ''
  aiPanelStatus.value = 'streaming'
  analysisFromCache.value = false
  aiMeta.value = 'AI 正在生成，内容实时更新'
  aiLoading.value = true
  aiError.value = ''
  aiThinking.value = ''
  aiStreaming.value = false
  aiResult.value = null
  aiResultVisible.value = false

  const { scope, fingerprint } = getCustomerCacheContext()
  const analysisCacheKey = buildCustomerCacheKey('analysis', key, fingerprint)

  const handleDone = (data, { fromCache = false } = {}) => {
    if (seq !== aiSeq) return
    aiTask = null
    aiRawResult = data || {}
    const result = applyAiResult(data, false)
    if (!fromCache && result.hasContent) {
      setCachedAiResult(scope, analysisCacheKey, data)
    }
    aiPanelStatus.value = 'done'
    aiMeta.value = aiMetaOf(result)
    aiLoading.value = false
    aiStreaming.value = false
    aiError.value = ''
    aiThinking.value = ''
  }

  if (forceRefresh) {
    removeCachedAiResult(scope, analysisCacheKey)
  } else {
    const cached = getCachedAiResult(scope, analysisCacheKey)
    if (cached) {
      analysisFromCache.value = true
      aiMeta.value = expertFromCache.value ? '正在回放缓存' : '综合分析已缓存，正在获取专家建议'
      aiStreaming.value = true
      aiTask = replayCustomerAnalysis(cached, {
        onSection: (field, value) => {
          if (seq !== aiSeq) return
          aiRawResult = { ...aiRawResult, [field]: value }
          applyAiResult(aiRawResult, true)
        },
        onResult: data => handleDone(data, { fromCache: true }),
      })
      return
    }
  }

  if (!supportsChunkedRequest()) {
    aiTask = analyzeCustomer(key, { forceRefresh })
    aiTask
      .then((data) => handleDone(data))
      .catch((err) => {
        if (seq !== aiSeq) return
        handleAiError(err)
      })
    return
  }

  aiStreaming.value = true
  aiTask = streamAnalyzeCustomer(key, {
    onThinking: (text) => {
      if (seq !== aiSeq) return
      aiThinkingFull += text
      aiThinking.value = aiThinkingFull.slice(-400)
    },
    onSection: (field, value) => {
      if (seq !== aiSeq) return
      aiRawResult = { ...aiRawResult, [field]: value }
      applyAiResult(aiRawResult, true)
    },
    onResult: (data) => handleDone(data),
    onError: (err) => {
      if (seq !== aiSeq) return
      aiTask = null
      handleAiError(err)
    },
  }, { forceRefresh })
}

/**
 * 打开整体客资 AI 销售建议全屏面板。
 *
 * @returns {void}
 */
function openAiAnalysis() {
  const key = toIdString(customerId.value)
  if (!key) return
  if (followUpPanelVisible.value) closeFollowUpPanel()
  if (aiPanelVisible.value && aiCustomerId.value === key) return

  aiPanelVisible.value = true
  aiPanelStatus.value = 'idle'
  aiMeta.value = '读取最近跟进记录生成分析'
  aiCustomerId.value = key
  aiCustomerName.value = detail.value.name || ''
  aiError.value = ''
  aiResult.value = null
  aiResultVisible.value = false
  aiThinking.value = ''
  aiStreaming.value = false
  aiLoading.value = false
  loadAiAnalysis(key)
}

/**
 * 关闭整体客资 AI 销售建议面板并终止在途流。
 *
 * @returns {void}
 */
function closeAiPanel() {
  beginAiRequest()
  aiPanelVisible.value = false
  aiPanelStatus.value = 'idle'
  aiLoading.value = false
  aiStreaming.value = false
  wholeExpertStatus.value = 'idle'
}

/**
 * 刷新或重试整体客资 AI 销售建议。
 *
 * @returns {void}
 */
function refreshAiAnalysis() {
  if (!aiCustomerId.value || aiLoading.value) return
  loadAiAnalysis(aiCustomerId.value, { forceRefresh: true })
}

/**
 * 打开单条历史跟进记录的 AI 分析面板。
 *
 * @param {Record<string, any>} record 单条跟进记录
 * @returns {void}
 */
function openRecordAdvice(record) {
  if (!record) return
  closeAiPanel()
  openFollowUpAnalysis({
    content: record.notes,
    issueSummary: record.issueSummary,
    context: record.followUpDate || '历史跟进记录',
  })
}

/**
 * 跳转客户签约录入页。
 *
 * @returns {void}
 */
function handleJumpSign() {
  const id = detail.value.customerId || customerId.value
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/singingInput/index?customerId=${id}&tel=${detail.value.tel || ''}`,
  })
}

/**
 * 跳转客户信息修改页。
 *
 * @returns {void}
 */
function handleJumpEdit() {
  const id = detail.value.customerId || customerId.value
  uni.navigateTo({
    url: `/sub-pages/sales-section-sub/salesSection/editCustom/index?id=${id}`,
  })
}

/**
 * 拉取客户完整档案及跟进日志。
 *
 * @returns {Promise<void>}
 */
async function loadDetail() {
  if (!customerId.value) return
  // 等跟进记录返回后再开放综合分析，避免用空列表生成缓存键。
  detailReady.value = false
  try {
    detail.value = await fetchCustomerDetail(customerId.value)
    detailReady.value = true
  } catch (err) {
    uni.showToast({ title: err?.message || '获取客户详情失败', icon: 'none' })
  }
}

onLoad((options) => {
  updateFollowUpAiPermission()
  customerId.value = toIdString(options && (options.id || options.customerId))
})

onShow(() => {
  loadDetail()
})

onUnload(() => {
  abortFollowUpAnalysis()
  beginAiRequest()
})
</script>

<style lang="scss" scoped>
.main {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24rpx 24rpx 200rpx;
  background: #eff6ff;
}

.info-card,
.log-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 8rpx 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.02);
}

.list {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 26rpx 0;
}

.list1 {
  color: #6b7280;
  font-size: 28rpx;
  flex-shrink: 0;
}

.list2 {
  color: #1f2937;
  font-size: 28rpx;
  font-weight: 500;
  text-align: right;
  flex: 1;
  margin-left: 24rpx;
  word-break: break-all;
}

.highlight-label {
  color: #2563eb;
  font-weight: 600;
}

.fgx {
  width: 100%;
  height: 1rpx;
  background: #f3f4f6;
}

.log-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1f2937;
}

.black {
  height: 20rpx;
}

/* 跟进时间线 */
.timeline {
  padding-top: 8rpx;
}

.step {
  display: flex;
  flex-direction: row;
}

.item_left {
  width: 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.iconbox {
  width: 100%;
  display: flex;
  justify-content: center;
  padding-top: 6rpx;
}

.circle {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f7cff, #22d3ee);
  flex-shrink: 0;
  box-shadow: 0 0 0 6rpx rgba(79, 124, 255, 0.12), 0 0 18rpx rgba(79, 124, 255, 0.45);
}

.line {
  width: 2rpx;
  flex: 1;
  min-height: 40rpx;
  margin-top: 8rpx;
  background: linear-gradient(180deg, rgba(99, 102, 241, 0.35) 0%, rgba(99, 102, 241, 0.06) 100%);
}

.item_right {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 16rpx;
  padding-bottom: 40rpx;
}

.item_title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #101a3a;
  margin-bottom: 12rpx;
}

.item_content {
  width: 100%;
  min-width: 0;
}

.cntext {
  font-size: 26rpx;
  color: #55617f;
  line-height: 1.6;
  background: linear-gradient(180deg, #f8f9fe 0%, #f2f5fc 100%);
  border: 1rpx solid rgba(99, 102, 241, 0.08);
  border-radius: 18rpx;
  padding: 20rpx 24rpx;
  word-break: break-all;
}

.record-tag {
  padding: 4rpx 16rpx;
  border-radius: 100rpx;
  background: #d8e2ff;
  color: #0058bc;
  font-size: 22rpx;
  font-weight: 500;
  flex-shrink: 0;
  white-space: nowrap;
}

.record-issue-summary {
  margin-top: 10rpx;
  padding: 12rpx 16rpx;
  border: 1rpx solid #d5dfef;
  border-radius: 12rpx;
  background: #f5f8ff;
  color: #52617b;
  font-size: 24rpx;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.record-ai-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 12rpx;
}

.record-ai {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  margin: 0;
  padding: 8rpx 20rpx;
  border-radius: 100rpx;
  background: #eff6ff;
  color: #2563eb;
  font-size: 24rpx;
  font-weight: 600;
  line-height: 1.5;
}

.record-ai::after {
  border: 0;
}

/* AI 销售建议入口 */
.icon-svg {
  -webkit-mask-size: cover;
  mask-size: cover;
}

.icon-robot {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 8V4H8'/%3E%3Crect width='16' height='12' x='4' y='8' rx='2'/%3E%3Cpath d='M2 14h2'/%3E%3Cpath d='M20 14h2'/%3E%3Cpath d='M15 13v2'/%3E%3Cpath d='M9 13v2'/%3E%3C/svg%3E");
}

.icon-chevron-right {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 18 6-6-6-6'/%3E%3C/svg%3E");
}

.ai-entry {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin: 24rpx 0 28rpx;
  padding: 26rpx 28rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
  box-shadow: 0 12rpx 28rpx -12rpx rgba(124, 58, 237, 0.6);
}

.ai-entry-badge {
  width: 72rpx;
  height: 72rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ai-entry-robot {
  width: 40rpx;
  height: 40rpx;
  background-color: #ffffff;
}

.ai-entry-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.ai-entry-title {
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.3;
}

.ai-entry-desc {
  color: rgba(255, 255, 255, 0.78);
  font-size: 22rpx;
  line-height: 1.4;
}

.ai-entry-go {
  display: flex;
  align-items: center;
  gap: 2rpx;
  padding: 10rpx 16rpx 10rpx 22rpx;
  border-radius: 100rpx;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 600;
  flex-shrink: 0;
}

.ai-entry-arrow {
  width: 26rpx;
  height: 26rpx;
  background-color: #ffffff;
}

/* 底部双按钮 */
.btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.04);
}

.btn1,
.btn2 {
  width: 48%;
  height: 84rpx;
  border-radius: 100rpx;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  text-align: center;
  line-height: 84rpx;
}

.btn1 {
  background: linear-gradient(135deg, #10b981, #14b8a6);
  box-shadow: 0 8rpx 24rpx rgba(16, 185, 129, 0.3);
}

.btn2 {
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  box-shadow: 0 8rpx 24rpx rgba(99, 102, 241, 0.35);
}
</style>
