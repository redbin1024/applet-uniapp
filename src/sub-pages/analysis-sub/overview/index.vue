<template>
  <view class="report-page">
    <view v-if="!allowed" class="panel state">请使用有报表权限的员工账号查看经营数据</view>
    <template v-else>
      <view v-if="salesOverview" class="analysis-menu">
        <navigator :url="'../dataAnalysis/index' + (company ? '?month='+selectedMonth : '')"  class="menu-tile menu-tile-employee" hover-class="menu-tile-pressed">
          <view class="menu-icon sales-icon"></view>
          <text class="menu-title">销售数据分析</text>
        </navigator>
      </view>
      <view v-else class="analysis-menu analysis-menu-pair">
        <navigator :url="'../employeeAnalysis/index' + (company ? '?month='+selectedMonth : '')"  class="menu-tile menu-tile-employee" hover-class="menu-tile-pressed">
          <view class="menu-icon employee-icon"></view>
          <text class="menu-title">员工分析</text>
        </navigator>
        <navigator :url="'../channelAnalys/index' + (company ? '?month='+selectedMonth : '')"  class="menu-tile menu-tile-channel" hover-class="menu-tile-pressed">
          <view class="menu-icon channel-icon"></view>
          <text class="menu-title">渠道分析</text>
        </navigator>
      </view>

      <view class="report-toolbar">
        <text class="section-title">经营分析</text>
        <picker
          mode="date"
          fields="month"
          :value="selectedMonth"
          :end="currentMonth"
          :disabled="Boolean(action)"
          @change="handleMonthChange"
        >
          <view class="month-button">
            {{ selectedMonth }}
            <view class="chevron"></view>
          </view>
        </picker>
      </view>

      <view v-if="errorMessage" class="panel error-state">
        <view class="error-indicator">!</view>
        <text class="error-message">{{ errorMessage }}</text>
        <button
          v-if="retryMonth"
          class="link-button"
          :class="{ 'control-muted': Boolean(action) }"
          :disabled="Boolean(action)"
          hover-class="none"
          @tap="handleRetryLoad"
        >
          重试
        </button>
      </view>

      <view v-if="action === 'loading'" class="panel state">
        <view class="state-symbol state-loading"></view>
        <view class="state-title">正在读取月报</view>
      </view>

      <view class="panel ask-panel">
        <view class="ask-row">
          <input
            v-model="questionInput"
            class="ask-input"
            maxlength="500"
            confirm-type="search"
            placeholder="例如：转介绍渠道哪个销售签单最多？"
            :disabled="Boolean(action)"
            @input="clearQuestionError"
            @confirm="handleSubmitQuestion"
          />
          <button
            class="ask-button"
            :loading="action === 'interpreting'"
            :disabled="Boolean(action)"
            @tap="handleSubmitQuestion"
          >
            {{ action === 'interpreting' ? '查询中' : '查询' }}
          </button>
        </view>
        <view v-if="questionError" class="ask-error">{{ questionError }}</view>
      </view>

      <!-- AI 自由提问结果置顶展示 -->
      <template v-if="showChart && interpreted">
        <view class="panel chart-panel">
          <view class="chart-generated-label">
            <AiGeneratedLabel />
          </view>
          <view class="chart-question">{{ activeView?.question }}</view>
          <view class="chart-heading">
            <text v-if="chartLabel">{{ chartLabel }}</text>
            <text class="muted">{{ dateRange }}</text>
          </view>
          <view v-if="company" class="muted">签约金额按有效订单的签约日统计，含增购与续签，不代表实际到账。</view>
          <view class="muted">统计范围：{{ scopeLabel || '当前账号全部授权数据' }}</view>
          <view v-if="chartNote" class="chart-answer">{{ chartNote }}</view>
          <report-chart v-if="chartOption" :option="chartOption" canvas-id="overviewInterpretPlot" height="390rpx" />
          <view v-else-if="chartEmpty" class="chart-empty">{{ chartEmpty }}</view>
        </view>

        <view v-if="details.length" class="panel details-panel">
          <button class="details-toggle" hover-class="none" @tap="toggleDetails">
            <text>数据明细与口径</text>
            <text>{{ detailsOpen ? '收起' : '展开' }}</text>
          </button>
          <view v-if="detailsOpen" class="details-body">
            <view v-for="item in details" :key="item.key" class="details-row">
              <text>{{ item.label }}</text>
              <text>{{ item.display }}</text>
            </view>
          </view>
        </view>
      </template>

      <view v-if="questionsError" class="panel error-state">
        <text class="error-message">{{ questionsError }}</text>
        <button class="link-button" @tap="loadQuestions">重试</button>
      </view>
      <view v-else-if="questionsLoading" class="panel state">正在读取预设问题…</view>
      <view v-else-if="!questionPages.length" class="panel state">暂无可展示的预设问题</view>
      <view v-if="questionPages.length" class="question-strip">
        <view class="question-tools">
          <text class="question-topic">老板常问</text>
          <view v-if="questionPages.length > 1" class="question-swipe-hint">
            <text>↔</text>
            <text>左右滑动</text>
          </view>
        </view>
        <swiper
          class="question-swiper"
          :current="questionPage"
          :circular="questionPages.length > 1"
          :autoplay="false"
          :duration="300"
          :style="swiperHeightStyle"
          @change="handleQuestionPageChange"
        >
          <swiper-item v-for="group in questionPages" :key="group.key">
            <view class="question-row">
              <button
                v-for="preset in group.questions"
                :key="preset.key"
                class="question-option"
                :class="{ 'is-selected': !interpreted && preset.key === metric }"
                hover-class="question-pressed"
                :disabled="Boolean(action) || !canSelectPreset"
                @tap="selectQuestion(preset.key)"
              >
                {{ preset.question }}
              </button>
            </view>
          </swiper-item>
        </swiper>
        <view v-if="questionPages.length > 1" class="question-pagination">
          <view class="question-dots">
            <view
              v-for="(pageItem, index) in questionPages"
              :key="pageItem.key"
              class="question-dot"
              :class="{ 'question-dot-active': index === questionPage }"
            ></view>
          </view>
          <text class="question-counter">{{ questionPage + 1 }} / {{ questionPages.length }}</text>
        </view>
      </view>

      <!-- 预设问题图表与经营指标 -->
      <template v-if="showChart || (company && hasReportData)">
        <template v-if="showChart && !interpreted">
          <view class="panel chart-panel">
            <view class="chart-question">{{ activeView?.question }}</view>
            <view class="chart-heading">
              <text v-if="chartLabel">{{ chartLabel }}</text>
              <text class="muted">{{ dateRange }}</text>
            </view>
            <view v-if="chartNote" class="chart-answer">{{ chartNote }}</view>
            <report-chart v-if="chartOption" :option="chartOption" canvas-id="overviewPresetPlot" height="390rpx" />
            <view v-else-if="chartEmpty" class="chart-empty">{{ chartEmpty }}</view>
          </view>

          <view v-if="details.length" class="panel details-panel">
            <button class="details-toggle" hover-class="none" @tap="toggleDetails">
              <text>数据明细与口径</text>
              <text>{{ detailsOpen ? '收起' : '展开' }}</text>
            </button>
            <view v-if="detailsOpen" class="details-body">
              <view v-for="item in details" :key="item.key" class="details-row">
                <text>{{ item.label }}</text>
                <text>{{ item.display }}</text>
              </view>
              <view class="muted">
                <text v-if="company">签约金额按有效订单的签约日统计，含增购与续签，不代表实际到账。</text>
                <text v-else>订单按签约日期统计。金额为优惠后合同金额。新增客资签约率为当月新增客资中已签约人数占比。</text>
              </view>
            </view>
          </view>
        </template>

        <view v-if="hasReportData" class="panel summary-panel">
          <view class="section-title">经营指标</view>
          <view v-if="company" class="muted">签约金额按有效订单的签约日统计，含增购与续签，不代表实际到账。新增按联系人统计。</view>
          <view class="kpi-grid">
            <view v-for="item in kpis" :key="item.label" class="kpi" :class="{ 'kpi-highlight': item.highlight }">
              <view class="kpi-label">{{ item.label }}</view>
              <view class="kpi-value">{{ item.value }}</view>
            </view>
          </view>
          <view class="insight-panel">
            <view class="insight-mark">✦</view>
            <view>
              <view class="insight-label">数据摘要</view>
              <view class="conclusion">{{ conclusion }}</view>
            </view>
          </view>
          <view v-if="summary?.missingAmounts" class="amount-warning">
            {{ summary.missingAmounts }} 笔订单缺少{{ company ? '签约金额，签约金额、平均每单金额' : '优惠后金额，合同额、客单价' }}和最大单笔暂不展示。
          </view>
        </view>
      </template>
    </template>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onPullDownRefresh, onShow, onUnload } from '@dcloudio/uni-app'
import { useShare } from '../../../composables/useShare.js'
import {
  fetchOrderReport,
  fetchOrderReportQuestions,
  getOrderReportSession,
  interpretOrderReport,
} from '../api.js'
import { filterBuckets, formatMoney, formatRate, getScopeOptions, summarizeBuckets } from './report.js'
import { buildInterpretationChart, buildMetric, getMetricView, getQuestionPages } from './metrics.js'
import AiGeneratedLabel from '../../../ui/AiGeneratedLabel.vue'

import { useSessionStore } from '../../../stores/session.js'
const sessionStore=useSessionStore()
const company=computed(()=>sessionStore.internal)
function companyText(label) {
  if (!company.value || !label) return label
  return label.replaceAll('平均合同金额','平均每单金额').replaceAll('合同金额','签约金额')
    .replaceAll('合同额','签约金额').replaceAll('客单价','平均每单金额').replaceAll('未签新客资','新增未签客资')
}
useShare()

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

const allowed = ref(false)
const salesOverview = ref(false)
const action = ref('')
const currentMonth = ref('')
const defaultMonth = ref('')
const selectedMonth = ref('')
const metric = ref('')
const questionPages = ref([])
const questionsLoading = ref(false)
const questionsError = ref('')
const questionPage = ref(0)
const questionInput = ref('')
const questionError = ref('')
const detailsOpen = ref(true)
const errorMessage = ref('')
const retryMonth = ref(null)

const activeView = ref(null)
const interpreted = ref(false)
const scopeLabel = ref('')
const hasReportData = ref(false)
const summary = ref(null)
const kpis = ref([])
const canSelectPreset = ref(false)
const showChart = ref(false)
const dateRange = ref('')
const chartOption = ref(null)
const details = ref([])
const chartLabel = ref('')
const chartNote = ref('')
const chartEmpty = ref('当前月份暂无数据')
const conclusion = ref('')

let currentSession = null
let currentSnapshot = null
let presetViews = []
let currentInterpretation = null

const swiperHeightStyle = computed(() => {
  const count = questionPages.value[questionPage.value]?.questions?.length || 1
  return `height: ${count * 92 + 6}rpx;`
})

/**
 * 获取当前北京时间所在的年月字符串（YYYY-MM）。
 *
 * @returns {string} 北京时间当前月份
 */
function beijingMonth() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 7)
}

/**
 * 校验日期字符串是否合法且属于指定月份。
 *
 * @param {string} date 日期字符串（YYYY-MM-DD）
 * @param {string} month 目标月份（YYYY-MM）
 * @returns {boolean} 是否为该月有效日期
 */
function isDateInMonth(date, month) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-(0[1-9]|[12]\d|3[01])$/.test(date) || date.slice(0, 7) !== month) {
    return false
  }
  const day = new Date(`${date}T00:00:00Z`).getUTCDate()
  return day === Number(date.slice(-2))
}

/**
 * 校验服务端返回的月报快照结构是否完整且匹配请求月份。
 *
 * @param {Record<string, any>} report 月报快照响应
 * @param {string | undefined} requestedMonth 请求的月份
 * @returns {Record<string, any>} 校验通过的月报快照
 */
function ensureSnapshot(report, requestedMonth) {
  if (
    !MONTH_PATTERN.test(report?.month) ||
    (requestedMonth && report.month !== requestedMonth) ||
    !Array.isArray(report.buckets) ||
    !isDateInMonth(report.through, report.month)
  ) {
    throw new Error('月报数据格式异常')
  }
  return report
}

/**
 * 根据指标视图口径计算数据截止日期。
 *
 * @param {Record<string, any> | null} view 当前指标视图
 * @param {Record<string, any> | null} snapshot 月报快照
 * @returns {string} 截止日期字符串
 */
function getReportThrough(view, snapshot) {
  if ((view?.usesAnalysisThrough || (company.value && view?.key === 'staleFollowUp')) && isDateInMonth(snapshot?.analysisThrough, snapshot?.month)) {
    return snapshot.analysisThrough
  }
  return snapshot?.through || ''
}

/**
 * 解析自由提问接口返回的数据结构，兼容新版图表直出与旧版范围过滤。
 *
 * @param {Record<string, any>} result AI 解读结果
 * @param {string} question 用户提问文本
 * @param {string} monthLimit 最大允许月份
 * @returns {Record<string, any>} 解析后的解读对象
 */
function parseInterpretation(result, question, monthLimit) {
  if (typeof result?.metric !== 'string' || !result.metric.trim()) throw new Error('解析出的指标无效。')
  const { month, from, through, source, advisor } = result
  if (!MONTH_PATTERN.test(month) || month > monthLimit) throw new Error('解析出的月份无效。')
  if (![source, advisor].every(value => value === null || (typeof value === 'string' && value.trim()))) {
    throw new Error('解析出的统计范围无效。')
  }
  const label = [source && `渠道：${source}`, advisor && `销售：${advisor}`].filter(Boolean).join(' · ')
  const base = { view: { key: result.metric, question }, month, scopeLabel: label }
  if (result.chart === undefined) return { ...base, legacyScope: { source, advisor } }
  if (company.value && result.metric === 'advisorBacklogAge' && from == null && isDateInMonth(through, month)) {
    return { ...base, from: '', through, chart: buildInterpretationChart(result.chart) }
  }
  if (!isDateInMonth(from, month) || !isDateInMonth(through, month) || from > through) {
    throw new Error('自由提问的统计日期无效。')
  }
  return { ...base, from, through, chart: buildInterpretationChart(result.chart) }
}

/**
 * 在旧版解读响应下结合月报快照补全图表配置与指标汇总。
 *
 * @param {Record<string, any>} interpretation 解读结果
 * @param {Record<string, any>} snapshot 月报快照
 * @returns {Record<string, any>} 补全后的解读对象
 */
function completeLegacyInterpretation(interpretation, snapshot) {
  const { legacyScope, view } = interpretation
  const metricView = getMetricView(view.key, view.question)
  if (!metricView) throw new Error('暂无支持的指标，请换个问法。')
  const { buckets, warning } = filterBuckets(snapshot.buckets, legacyScope)
  let chart = { empty: warning || '当前统计范围暂无数据' }
  if (!warning && (buckets.length || metricView.group === 'global')) {
    chart = buildMetric(metricView, buckets, getScopeOptions(buckets), snapshot, legacyScope)
  }
  return {
    ...interpretation,
    chart,
    from: `${snapshot.month}-01`,
    through: getReportThrough(metricView, snapshot),
    summary: buckets.length ? summarizeBuckets(buckets) : null,
  }
}

/**
 * 校验目标会话是否仍是当前有效登录会话，避免切换账号后的异步串扰。
 *
 * @param {{ token: string, tenantId: string, role: string } | null} session 待校验会话
 * @returns {boolean} 是否为当前会话
 */
function isCurrentSession(session) {
  const current = getOrderReportSession()
  return Boolean(
    session &&
      session === currentSession &&
      current &&
      current.token === session.token &&
      current.tenantId === session.tenantId &&
      current.role === session.role,
  )
}

/**
 * 从错误对象中统一提取状态码与可读错误信息。
 *
 * @param {any} error 异常对象
 * @returns {{ code: number, message: string }} 错误码和提示文本
 */
function extractErrorInfo(error) {
  const responseData = error?.response?.data || error?.response
  const code = Number(
    error?.kind === 'unauthorized'
      ? 401
      : error?.response?.statusCode === 200
        ? responseData?.code
        : error?.response?.statusCode || responseData?.code || error?.code,
  )
  const message =
    (typeof error === 'string' && error) ||
    responseData?.msg ||
    error?.message ||
    error?.errMsg ||
    '请稍后重试'
  return { code, message }
}

/**
 * 根据当前月报快照、激活指标与 AI 解读结果同步派生页面展示状态。
 */
function recomputeReportState() {
  const snapshot = currentSnapshot
  const interpretation = currentInterpretation
  const view = interpretation?.view || presetViews.find(item => item.key === metric.value) || null
  const monthVal = interpretation?.month || snapshot?.month || defaultMonth.value
  const through = interpretation?.through || getReportThrough(view, snapshot)
  const from = interpretation?.from || (snapshot ? `${snapshot.month}-01` : '')
  const buckets = snapshot?.buckets || []
  const hasPresetData = !interpretation && Boolean(view) && action.value !== 'loading' && buckets.length > 0
  const chart =
    interpretation?.chart ||
    (view && snapshot && action.value !== 'loading' && (hasPresetData || view.group === 'global')
      ? buildMetric(view, buckets, getScopeOptions(buckets), snapshot)
      : {})
  const showSummary = hasPresetData || (company.value && !interpretation && snapshot && action.value !== 'loading')
  const nextSummary = interpretation?.summary || (showSummary ? summarizeBuckets(buckets) : null)
  const nextKpis = nextSummary
    ? [
        { label: '签约订单', value: `${nextSummary.orders} 单`, highlight: true },
        { label: '合同额', value: formatMoney(nextSummary.amount), highlight: true },
        { label: '客单价', value: formatMoney(nextSummary.average) },
        { label: '最大单笔', value: formatMoney(nextSummary.largest) },
        { label: '新增客资', value: `${nextSummary.leads} 人` },
        { label: '新增客资签约率', value: formatRate(nextSummary.converted, nextSummary.leads), highlight: true },
        { label: '未签客资', value: `${nextSummary.pending} 人` },
      ]
    : []

  activeView.value = view
  interpreted.value = Boolean(interpretation)
  scopeLabel.value = interpretation?.scopeLabel || ''
  hasReportData.value = Boolean(nextSummary)
  summary.value = nextSummary
  kpis.value = company.value ? nextKpis.map(item=>({...item,label:item.label==='未签客资'?'新增未签客资':companyText(item.label)})) : nextKpis
  selectedMonth.value = monthVal
  canSelectPreset.value = Boolean(snapshot || interpretation)
  showChart.value = Boolean(view && (snapshot || interpretation) && action.value !== 'loading')
  dateRange.value = through ? `${from} 至 ${through}` : ''
  if (company.value && through && view?.key === 'advisorBacklogAge') dateRange.value = '截至 ' + through
  if (company.value && view?.key === 'channelLeadTrend') {
    const [year, month] = monthVal.split('-').map(Number)
    const previous = offset => new Date(Date.UTC(year, month-1-offset, 1)).toISOString().slice(0,7)
    dateRange.value = previous(3) + ' 至 ' + previous(1)
  }
  chartOption.value = chart.option || null
  details.value = chart.details || []
  chartLabel.value = companyText(chart.label) || ''
  chartNote.value = companyText(chart.note) || ''
  if (company.value && view?.key === 'unsignedReason') chartNote.value = '按新增未签客资最近一次非空跟进归类，仅供跟进参考。'
  chartEmpty.value = chart.empty || '当前月份暂无数据'
  conclusion.value = nextSummary
    ? `签约 ${nextSummary.orders} 单，新增客资 ${nextSummary.leads} 人，其中 ${nextSummary.converted} 人已签约。`
    : ''
}

/**
 * 加载经营看板的预设问题列表并选中默认指标。
 */
async function loadQuestions() {
  const session = currentSession
  if (!session || questionsLoading.value || !isCurrentSession(session)) return
  questionsLoading.value = true
  questionsError.value = ''
  try {
    const config = await fetchOrderReportQuestions(session.tenantId)
    if (!isCurrentSession(session)) return
    const pages = getQuestionPages(config)
    presetViews = pages.flatMap(page => page.questions)
    questionPages.value = pages
    questionPage.value = 0
    metric.value = currentInterpretation?.view.key || presetViews[0]?.key || ''
    questionsLoading.value = false
    recomputeReportState()
  } catch (error) {
    if (currentSession !== session) return
    presetViews = []
    if (!isCurrentSession(session)) currentSnapshot = null
    const { message } = extractErrorInfo(error)
    metric.value = currentInterpretation?.view.key || ''
    questionPages.value = []
    questionPage.value = 0
    questionsLoading.value = false
    questionsError.value = `读取预设问题失败：${message}`
    recomputeReportState()
  }
}

/**
 * 加载指定月份的经营月报数据。
 *
 * @param {string | undefined} month 目标月份
 * @param {string} [preferredMetric=metric.value] 期望保持选中的指标标识
 */
async function loadMonth(month, preferredMetric = metric.value) {
  const session = currentSession
  if (!session || action.value || !isCurrentSession(session)) return
  action.value = 'loading'
  errorMessage.value = ''
  questionError.value = ''
  retryMonth.value = null
  recomputeReportState()
  try {
    const report = ensureSnapshot(await fetchOrderReport(month, session.tenantId), month)
    if (!isCurrentSession(session)) return
    currentSnapshot = report
    currentInterpretation = null
    metric.value = presetViews.find(view => view.key === preferredMetric)?.key || presetViews[0]?.key || ''
    action.value = ''
    detailsOpen.value = true
    recomputeReportState()
  } catch (error) {
    if (currentSession !== session) return
    const { code, message } = extractErrorInfo(error)
    if (!isCurrentSession(session) || code === 401 || code === 403 || /权限|未授权|无权|拒绝访问/.test(message)) {
      currentSnapshot = null
      currentInterpretation = null
      action.value = ''
      detailsOpen.value = true
      retryMonth.value = null
      errorMessage.value = message
      recomputeReportState()
      return
    }
    const target = month ? ` ${month} ` : '本月'
    action.value = ''
    retryMonth.value = { month: month || '', metric: preferredMetric }
    errorMessage.value = `读取${target}报表失败：${message}`
    recomputeReportState()
  }
}

/**
 * 清空自由提问的错误提示。
 */
function clearQuestionError() {
  questionError.value = ''
}

/**
 * 提交用户输入的自由提问并渲染 AI 解读图表。
 */
async function handleSubmitQuestion() {
  const session = currentSession
  if (!session || action.value || !isCurrentSession(session)) return
  const question = questionInput.value.trim()
  if (!question || question.length > 500) {
    questionError.value = '请输入问题。'
    return
  }
  action.value = 'interpreting'
  questionError.value = ''
  try {
    const result = await interpretOrderReport(question, selectedMonth.value, metric.value, session.tenantId)
    if (!isCurrentSession(session)) return
    let parsed = parseInterpretation(result, question, currentMonth.value)
    if (parsed.legacyScope) {
      const snapshot =
        currentSnapshot?.month === parsed.month
          ? currentSnapshot
          : ensureSnapshot(await fetchOrderReport(parsed.month, session.tenantId), parsed.month)
      if (!isCurrentSession(session)) return
      parsed = completeLegacyInterpretation(parsed, snapshot)
      currentSnapshot = snapshot
    }
    currentInterpretation = parsed
    action.value = ''
    metric.value = parsed.view.key
    questionInput.value = ''
    detailsOpen.value = true
    errorMessage.value = ''
    retryMonth.value = null
    recomputeReportState()
  } catch (error) {
    if (currentSession !== session) return
    const { code, message } = extractErrorInfo(error)
    if (!isCurrentSession(session) || code === 401 || code === 403) {
      currentSnapshot = null
      currentInterpretation = null
    }
    action.value = ''
    questionError.value = message
    recomputeReportState()
  }
}

/**
 * 响应顶部月份选择器变更并重新加载月报。
 *
 * @param {{ detail: { value: string } }} event 选择器事件
 */
function handleMonthChange(event) {
  const month = event.detail.value
  if (month && month !== selectedMonth.value) {
    loadMonth(month)
  }
}

/**
 * 重试最近一次失败的月报请求。
 */
function handleRetryLoad() {
  if (retryMonth.value) {
    loadMonth(retryMonth.value.month, retryMonth.value.metric)
  }
}

/**
 * 更新预设问题轮播当前页码。
 *
 * @param {{ detail: { current: number } }} event 轮播切换事件
 */
function handleQuestionPageChange(event) {
  const page = event.detail.current
  if (questionPages.value[page] && page !== questionPage.value) {
    questionPage.value = page
  }
}

/**
 * 选中某个预设问题指标并切换对应图表视图。
 *
 * @param {string} metricKey 目标指标键名
 */
function selectQuestion(metricKey) {
  if (action.value || !canSelectPreset.value || !presetViews.some(view => view.key === metricKey)) return
  if (currentSnapshot?.month !== selectedMonth.value) {
    loadMonth(selectedMonth.value, metricKey)
    return
  }
  currentInterpretation = null
  metric.value = metricKey
  detailsOpen.value = true
  errorMessage.value = ''
  questionError.value = ''
  retryMonth.value = null
  recomputeReportState()
}

/**
 * 切换数据明细面板展开与收起状态。
 */
function toggleDetails() {
  detailsOpen.value = !detailsOpen.value
}

onShow(() => {
  const session = getOrderReportSession()
  const previous = currentSession
  if (session && previous && isCurrentSession(previous)) return
  currentSession = session
  currentSnapshot = null
  presetViews = []
  currentInterpretation = null
  const nowMonth = beijingMonth()
  const preferredMonth = session?.tenantId === '484683' && nowMonth >= '2026-11' ? '2026-11' : undefined
  allowed.value = Boolean(session)
  salesOverview.value = session?.role === 'SALES_MANAGER'
  currentMonth.value = nowMonth
  defaultMonth.value = preferredMonth || nowMonth
  metric.value = ''
  questionPages.value = []
  questionPage.value = 0
  questionsLoading.value = false
  questionsError.value = ''
  questionInput.value = ''
  questionError.value = ''
  detailsOpen.value = true
  action.value = ''
  errorMessage.value = ''
  retryMonth.value = null
  recomputeReportState()
  if (session) {
    loadQuestions()
    loadMonth(preferredMonth)
  }
})

onUnload(() => {
  currentSession = null
})

onPullDownRefresh(async () => {
  try {
    await loadMonth(selectedMonth.value)
  } finally {
    uni.stopPullDownRefresh()
  }
})
</script>

<style scoped>
.report-page {
  --ink: #1e293b;
  --muted: #475569;
  --accent: #2563eb;
  --ai-accent: #7c3aed;
  --ai-tint: #f5f3ff;
  --line: #e5e7eb;
  --panel: #fff;
  --surface: #f8fafc;
  --tint: #eff6ff;
  --disabled: #eef3f5;
  --disabled-ink: #596d77;
  --warning: #895018;
  box-sizing: border-box;
  min-height: 100vh;
  padding: 24rpx 30rpx calc(34rpx + env(safe-area-inset-bottom));
  background: linear-gradient(135deg, #f8fafc, #eff6ff);
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.panel,
.question-strip {
  background: #fff;
  border: 1rpx solid #e3e9f1;
  border-radius: 22rpx;
  box-shadow: 0 4rpx 14rpx rgba(24, 44, 74, 0.035);
}

.panel {
  margin-bottom: 16rpx;
  padding: 22rpx;
}

.section-title {
  font-size: 31rpx;
  font-weight: 700;
}

.muted {
  color: var(--muted);
  font-size: 21rpx;
  line-height: 1.5;
}

.report-toolbar,
.question-tools,
.month-button,
.error-state,
.chart-heading {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.report-toolbar,
.question-tools,
.chart-heading,
.error-state {
  justify-content: space-between;
}

.analysis-menu {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18rpx;
  margin-bottom: 28rpx;
}

.analysis-menu-pair {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.menu-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14rpx;
  box-sizing: border-box;
  min-height: 172rpx;
  padding: 20rpx 16rpx;
  border: 1rpx solid;
  border-radius: 24rpx;
  box-shadow: 0 5rpx 14rpx rgba(24, 44, 74, 0.06);
  transition: transform 0.15s ease;
}

.menu-tile-employee {
  border-color: #dcd3fa;
  background: linear-gradient(145deg, #fff, #eee8ff);
  color: #4c2699;
}

.menu-tile-channel {
  border-color: #f5cddd;
  background: linear-gradient(145deg, #fff, #fce6ee);
  color: #9b1c51;
}

.menu-tile-pressed {
  transform: scale(0.97);
}

.menu-title {
  font-size: 31rpx;
  font-weight: 700;
  line-height: 1.25;
}

.menu-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76rpx;
  height: 76rpx;
  border-radius: 21rpx;
}

.menu-icon::before {
  content: '';
  width: 44rpx;
  height: 44rpx;
  background: #fff;
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
}

.employee-icon,
.sales-icon {
  background: linear-gradient(135deg, #6366f1, #9333ea);
}

.channel-icon {
  background: linear-gradient(135deg, #f43f5e, #db2777);
}

.employee-icon::before {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpolyline points='16 11 18 13 22 9'/%3E%3C/svg%3E");
}

.channel-icon::before,
.sales-icon::before {
  -webkit-mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 3v18h18M18 17V9M13 17V5M8 17v-3'/%3E%3C/svg%3E");
}

.report-toolbar {
  margin: 0 0 14rpx;
}

.month-button {
  font-size: 24rpx;
  color: #354b6b;
  padding: 10rpx 15rpx;
  background: #fff;
  border: 1rpx solid var(--line);
  border-radius: 12rpx;
}

.chevron {
  width: 8rpx;
  height: 8rpx;
  margin: -4rpx 2rpx 0;
  border: solid #74839a;
  border-width: 0 2rpx 2rpx 0;
  transform: rotate(45deg);
}

.question-strip {
  padding: 14rpx 22rpx 12rpx;
  margin-bottom: 14rpx;
  background: linear-gradient(110deg, #eef4ff, #f8fbff);
  border-color: #cfddf6;
}

.question-tools {
  padding: 6rpx 0 14rpx;
  color: #315a99;
  font-size: 24rpx;
  font-weight: 650;
}

.question-topic {
  min-width: 0;
}

.question-swipe-hint {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6rpx;
  padding: 5rpx 12rpx;
  border-radius: 24rpx;
  background: #dbeafe;
  color: #1d4e9b;
  font-size: 20rpx;
  white-space: nowrap;
}

.question-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}

.question-dots {
  display: flex;
  align-items: center;
  gap: 7rpx;
}

.question-dot {
  width: 8rpx;
  height: 8rpx;
  border-radius: 12rpx;
  background: #9db7df;
}

.question-dot-active {
  width: 22rpx;
  background: var(--accent);
}

.question-counter {
  font-size: 20rpx;
  color: var(--muted);
}

.question-row {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding-bottom: 10rpx;
}

.question-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 84rpx;
  margin: 0;
  padding: 8rpx 18rpx;
  background: #fff;
  border: 1rpx solid #cedbf0;
  border-radius: 12rpx;
  color: #344b68;
  font-size: 26rpx;
  font-weight: 550;
  line-height: 1.28;
  text-align: left;
  white-space: normal;
  box-sizing: border-box;
}

.question-option::before {
  content: '›';
  order: 1;
  margin-left: 10rpx;
}

.question-option::after {
  border: 0;
}

.question-option.is-selected {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.question-option.question-pressed {
  background: #dbeafe;
  color: #1e40af;
}

.chart-panel {
  padding: 16rpx 20rpx 20rpx;
}

.chart-generated-label {
  margin-bottom: 12rpx;
}

.chart-question {
  margin-bottom: 10rpx;
  font-size: 29rpx;
  font-weight: 700;
  line-height: 1.4;
}

.chart-heading {
  flex-wrap: wrap;
  font-size: 23rpx;
  font-weight: 550;
  margin-bottom: 12rpx;
}

.chart-heading .muted {
  font-size: 20rpx;
  font-weight: 400;
}

.chart-answer {
  margin: 12rpx 0;
  font-size: 23rpx;
  color: #355788;
}

.link-button {
  flex: 0 0 auto;
  margin: 0;
  border: 0;
  border-radius: 11rpx;
  padding: 11rpx 14rpx;
  background: var(--tint);
  color: var(--accent);
  font-size: 23rpx;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}

.link-button::after {
  border: 0;
}

.link-button.control-muted {
  background: var(--disabled) !important;
  color: var(--disabled-ink) !important;
}

.details-toggle {
  display: flex;
  justify-content: space-between;
  margin: 0;
  padding: 0;
  background: transparent;
  color: var(--ink);
  font-size: 24rpx;
  line-height: 1.5;
}

.details-toggle::after {
  border: 0;
}

.details-toggle text:last-child {
  color: var(--muted);
  font-size: 21rpx;
}

.details-body {
  margin-top: 12rpx;
}

.details-row {
  display: flex;
  justify-content: space-between;
  gap: 12rpx;
  padding: 10rpx 0;
  border-top: 1rpx solid var(--line);
  color: var(--ink);
  font-size: 22rpx;
}

.details-row text:first-child {
  min-width: 0;
  overflow-wrap: anywhere;
}

.details-row text:last-child {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 70%;
  color: var(--accent);
  text-align: right;
  overflow-wrap: anywhere;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11rpx;
  margin-top: 15rpx;
}

.kpi {
  min-width: 0;
  border: 1rpx solid var(--line);
  border-radius: 15rpx;
  padding: 13rpx 14rpx;
  background: var(--surface);
}

.kpi-label {
  color: var(--muted);
  font-size: 21rpx;
}

.kpi-value {
  margin-top: 8rpx;
  color: var(--ink);
  font-size: 33rpx;
  font-weight: 750;
  overflow-wrap: anywhere;
}

.kpi-highlight .kpi-value {
  color: var(--accent);
}

.insight-panel {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-top: 15rpx;
  border: 1rpx solid var(--line);
  border-radius: 15rpx;
  padding: 16rpx;
  border-left: 6rpx solid var(--ai-accent);
  background: var(--surface);
}

.insight-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 35rpx;
  height: 35rpx;
  border: 1rpx solid var(--line);
  border-radius: 10rpx;
  background: var(--ai-tint);
  color: var(--ai-accent);
  font-size: 19rpx;
}

.insight-label {
  color: var(--ai-accent);
  font-size: 22rpx;
  font-weight: 700;
}

.conclusion {
  margin-top: 5rpx;
  color: var(--ink);
  line-height: 1.55;
  font-size: 23rpx;
}

.amount-warning {
  margin-top: 12rpx;
  border-left: 3rpx solid #c58a46;
  padding-left: 11rpx;
  color: var(--warning);
  font-size: 21rpx;
  line-height: 1.5;
}

.error-state {
  border-color: #f4d9b2;
  background: #fff8ed;
  color: var(--warning);
  font-size: 23rpx;
}

.error-message {
  flex: 1;
  min-width: 0;
  line-height: 1.5;
}

.error-indicator {
  flex: 0 0 32rpx;
  border-radius: 50%;
  background: #fae8cf;
  color: var(--warning);
  font-weight: 750;
  line-height: 32rpx;
  text-align: center;
}

.state,
.chart-empty {
  color: var(--muted);
  padding: 30rpx 18rpx;
  text-align: center;
}

.chart-empty {
  margin-top: 12rpx;
  border-radius: 12rpx;
  font-size: 23rpx;
  line-height: 1.5;
}

.state-title {
  margin-top: 12rpx;
  color: var(--ink);
  font-size: 25rpx;
  font-weight: 650;
}

.state-symbol {
  width: 31rpx;
  height: 31rpx;
  margin: 0 auto;
  box-sizing: border-box;
}

.state-loading {
  border: 3rpx solid #e2eaf0;
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: report-spin 1s linear infinite;
}

@keyframes report-spin {
  to {
    transform: rotate(360deg);
  }
}

.ask-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.ask-input {
  flex: 1;
  min-width: 0;
  height: 68rpx;
  line-height: 68rpx;
  box-sizing: border-box;
  padding: 0 16rpx;
  border: 1rpx solid #dbe5f1;
  border-radius: 12rpx;
  background: var(--surface);
  font-size: 24rpx;
}

.ask-button {
  flex-shrink: 0;
  margin: 0;
  padding: 0 20rpx;
  border-radius: 12rpx;
  background: var(--accent);
  color: #fff;
  font-size: 24rpx;
  line-height: 68rpx;
}

.ask-button::after {
  border: 0;
}

.ask-button[disabled] {
  color: var(--muted);
}

.ask-error {
  margin-top: 12rpx;
  color: #a53129;
  font-size: 23rpx;
  line-height: 1.5;
}
</style>
