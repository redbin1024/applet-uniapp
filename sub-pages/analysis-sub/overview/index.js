const { getOrderReportSession } = require('../../../utils/orderReportAccess.js');
const { getOrderReport, getOrderReportQuestions, interpretOrderReport } = require('./api.js');
const {
  filterBuckets, formatMoney, formatRate, getScopeOptions, summarizeBuckets,
} = require('./report.js');

const { getMetricView, getQuestionPages, buildMetric, buildInterpretationChart } = require('./metrics.js');

function beijingMonth() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 7);
}

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

function isDateInMonth(date, month) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-(0[1-9]|[12]\d|3[01])$/.test(date) || date.slice(0, 7) !== month) return false;
  const day = new Date(`${date}T00:00:00Z`).getUTCDate();
  return day === Number(date.slice(-2));
}

function ensureSnapshot(report, requestedMonth) {
  if (!MONTH_PATTERN.test(report?.month) || (requestedMonth && report.month !== requestedMonth) ||
      !Array.isArray(report.buckets) || !isDateInMonth(report.through, report.month)) {
    throw new Error('月报数据格式异常');
  }
  return report;
}

function getReportThrough(view, snapshot) {
  if (view?.usesAnalysisThrough && isDateInMonth(snapshot?.analysisThrough, snapshot?.month)) {
    return snapshot.analysisThrough;
  }
  return snapshot?.through || '';
}

function parseInterpretation(result, question, currentMonth) {
  if (typeof result?.metric !== 'string' || !result.metric.trim()) throw new Error('解析出的指标无效。');
  const { month, from, through, source, advisor } = result;
  if (!MONTH_PATTERN.test(month) || month > currentMonth) throw new Error('解析出的月份无效。');
  if (![source, advisor].every(value => value === null || (typeof value === 'string' && value.trim()))) {
    throw new Error('解析出的统计范围无效。');
  }
  const scopeLabel = [source && `渠道：${source}`, advisor && `销售：${advisor}`].filter(Boolean).join(' · ');
  const base = { view: { key: result.metric, question }, month, scopeLabel };
  // 部署过渡期的旧接口仅返回指标和范围。
  if (result.chart === undefined) return { ...base, legacyScope: { source, advisor } };
  if (!isDateInMonth(from, month) || !isDateInMonth(through, month) || from > through) {
    throw new Error('自由提问的统计日期无效。');
  }
  return { ...base, from, through, chart: buildInterpretationChart(result.chart) };
}

function completeLegacyInterpretation(interpretation, snapshot) {
  const { legacyScope, view } = interpretation;
  const metricView = getMetricView(view.key, view.question);
  if (!metricView) throw new Error('暂无支持的指标，请换个问法。');
  const { buckets, warning } = filterBuckets(snapshot.buckets, legacyScope);
  let chart = { empty: warning || '当前统计范围暂无数据' };
  if (!warning && (buckets.length || metricView.group === 'global')) {
    chart = buildMetric(metricView, buckets, getScopeOptions(buckets), snapshot, legacyScope);
  }
  return {
    ...interpretation, chart, from: `${snapshot.month}-01`, through: getReportThrough(metricView, snapshot),
    summary: buckets.length ? summarizeBuckets(buckets) : null,
  };
}

Page({
  data: {
    allowed: false,
    action: '',
    questionPages: [],
    questionsLoading: false,
    questionsError: '',
    questionPage: 0,
    questionInput: '',
    questionError: '',
    detailsOpen: true,
    errorMessage: '',
    retryMonth: null,
    metric: '',
    hasReportData: false,
    canSelectPreset: false,
    showChart: false,
    dateRange: '',
  },

  onShow() {
    const session = getOrderReportSession();
    const previous = this._session;
    if (session && previous && this.isCurrentSession(previous)) return;
    this._session = session;
    this._snapshot = null;
    this._views = [];
    this._interpretation = null;
    const currentMonth = beijingMonth();
    const defaultMonth = session?.tenantId === '484683' && currentMonth >= '2026-11' ? '2026-11' : undefined;
    this.updateReport({
      allowed: Boolean(session), salesOverview: session?.role === 'SALES_MANAGER',
      currentMonth, defaultMonth: defaultMonth || currentMonth, metric: '', questionPages: [], questionPage: 0,
      questionsLoading: false, questionsError: '', questionInput: '', questionError: '', detailsOpen: true,
      action: '', errorMessage: '', retryMonth: null,
    });
    if (session) {
      this.loadQuestions();
      this.loadMonth(defaultMonth);
    }
  },

  onUnload() {
    this._session = null;
  },

  async onPullDownRefresh() {
    try {
      await this.loadMonth(this.data.selectedMonth);
    } finally {
      wx.stopPullDownRefresh();
    }
  },

  isCurrentSession(session) {
    const current = getOrderReportSession();
    return session === this._session && current && current.token === session.token &&
      current.tenantId === session.tenantId && current.role === session.role;
  },

  updateReport(patch = {}) {
    const { metric, defaultMonth, action } = { ...this.data, ...patch };
    const snapshot = this._snapshot;
    const interpretation = this._interpretation;
    const activeView = interpretation?.view || this._views.find(view => view.key === metric) || null;
    const selectedMonth = interpretation?.month || snapshot?.month || defaultMonth;
    const through = interpretation?.through || getReportThrough(activeView, snapshot);
    const from = interpretation?.from || (snapshot ? `${snapshot.month}-01` : '');
    const buckets = snapshot?.buckets || [];
    const hasPresetData = !interpretation && Boolean(activeView) && action !== 'loading' && buckets.length > 0;
    // 自由提问的图表与月报独立展示，避免混用统计范围。
    const chart = interpretation?.chart || (activeView && snapshot && action !== 'loading' && (hasPresetData || activeView.group === 'global')
      ? buildMetric(activeView, buckets, getScopeOptions(buckets), snapshot)
      : {});
    const summary = interpretation?.summary || (hasPresetData ? summarizeBuckets(buckets) : null);
    const kpis = summary ? [
      { label: '签约订单', value: `${summary.orders} 单`, highlight: true },
      { label: '合同额', value: formatMoney(summary.amount), highlight: true },
      { label: '客单价', value: formatMoney(summary.average) },
      { label: '最大单笔', value: formatMoney(summary.largest) },
    ] : [];
    if (summary) {
      kpis.push({ label: '新增客资', value: `${summary.leads} 人` }, { label: '新增客资签约率', value: formatRate(summary.converted, summary.leads), highlight: true }, { label: '未签客资', value: `${summary.pending} 人` });
    }
    this.setData({
      ...patch, activeView, interpreted: Boolean(interpretation), scopeLabel: interpretation?.scopeLabel || '',
      hasReportData: Boolean(summary), summary, kpis, selectedMonth,
      canSelectPreset: Boolean(snapshot || interpretation),
      showChart: Boolean(activeView && (snapshot || interpretation) && action !== 'loading'),
      dateRange: through ? `${from} 至 ${through}` : '',
      chartOption: chart.option || null,
      details: chart.details || [], chartLabel: chart.label || '', chartNote: chart.note || '',
      chartEmpty: chart.empty || '当前月份暂无数据',
      conclusion: summary ? `签约 ${summary.orders} 单，新增客资 ${summary.leads} 人，其中 ${summary.converted} 人已签约。` : '',
    });
  },

  async loadQuestions() {
    const session = this._session;
    if (!session || this.data.questionsLoading || !this.isCurrentSession(session)) return;
    this.setData({ questionsLoading: true, questionsError: '' });
    try {
      const config = await getOrderReportQuestions(session.tenantId);
      if (!this.isCurrentSession(session)) return;
      const questionPages = getQuestionPages(config);
      this._views = questionPages.flatMap(page => page.questions);
      const metric = this._interpretation?.view.key || this._views[0]?.key || '';
      this.updateReport({ questionPages, metric, questionPage: 0, questionsLoading: false });
    } catch (error) {
      if (this._session !== session) return;
      this._views = [];
      if (!this.isCurrentSession(session)) this._snapshot = null;
      const message = typeof error === 'string' ? error : error?.data?.msg || error?.message || error?.errMsg || '请稍后重试';
      this.updateReport({ metric: this._interpretation?.view.key || '', questionPages: [], questionPage: 0, questionsLoading: false, questionsError: `读取预设问题失败：${message}` });
    }
  },

  async loadMonth(month, preferredMetric = this.data.metric) {
    const session = this._session;
    if (!session || this.data.action || !this.isCurrentSession(session)) return;
    this.updateReport({ action: 'loading', errorMessage: '', questionError: '', retryMonth: null });
    try {
      const report = ensureSnapshot(await getOrderReport(month, session.tenantId), month);
      if (!this.isCurrentSession(session)) return;
      this._snapshot = report;
      this._interpretation = null;
      const metric = this._views.find(view => view.key === preferredMetric)?.key || this._views[0]?.key || '';
      this.updateReport({ action: '', metric, detailsOpen: true });
    } catch (error) {
      if (this._session !== session) return;
      const code = Number(error?.statusCode === 200 ? error.data?.code : error?.statusCode || error?.code);
      const message = error?.data?.msg || error?.message || error?.msg || error?.errMsg || (typeof error === 'string' ? error : '请稍后重试');
      if (!this.isCurrentSession(session) || code === 401 || code === 403 || /权限|未授权|无权|拒绝访问/.test(message)) {
        this._snapshot = null;
        this._interpretation = null;
        this.updateReport({ action: '', detailsOpen: true, retryMonth: null, errorMessage: message });
        return;
      }
      const target = month ? ` ${month} ` : '本月';
      this.updateReport({
        action: '', retryMonth: { month: month || '', metric: preferredMetric },
        errorMessage: `读取${target}报表失败：${message}`,
      });
    }
  },

  editQuestion(event) {
    this.setData({ questionInput: event.detail.value, questionError: '' });
  },

  async submitQuestion(event) {
    const session = this._session;
    if (!session || this.data.action || !this.isCurrentSession(session)) return;
    const question = (event.detail?.value?.question ?? this.data.questionInput).trim();
    if (!question || question.length > 500) {
      this.setData({ questionError: '请输入问题。' });
      return;
    }
    this.setData({ action: 'interpreting', questionError: '' });
    try {
      const result = await interpretOrderReport(question, this.data.selectedMonth, this.data.metric, session.tenantId);
      if (!this.isCurrentSession(session)) return;
      let interpretation = parseInterpretation(result, question, this.data.currentMonth);
      if (interpretation.legacyScope) {
        const snapshot = this._snapshot?.month === interpretation.month
          ? this._snapshot
          : ensureSnapshot(await getOrderReport(interpretation.month, session.tenantId), interpretation.month);
        if (!this.isCurrentSession(session)) return;
        interpretation = completeLegacyInterpretation(interpretation, snapshot);
        this._snapshot = snapshot;
      }
      this._interpretation = interpretation;
      this.updateReport({
        action: '', metric: this._interpretation.view.key, questionInput: '', detailsOpen: true, errorMessage: '', retryMonth: null,
      });
    } catch (error) {
      if (this._session !== session) return;
      const code = Number(error?.statusCode === 200 ? error.data?.code : error?.statusCode || error?.code);
      const message = error?.data?.msg || error?.message || error?.errMsg || (typeof error === 'string' ? error : '请稍后重试');
      if (!this.isCurrentSession(session) || code === 401 || code === 403) {
        this._snapshot = null;
        this._interpretation = null;
      }
      this.updateReport({ action: '', questionError: message });
    }
  },

  changeMonth(event) {
    const month = event.detail.value;
    if (month !== this.data.selectedMonth) return this.loadMonth(month);
  },

  retryLoad() {
    const { retryMonth } = this.data;
    if (retryMonth) return this.loadMonth(retryMonth.month, retryMonth.metric);
  },

  changeQuestionPage(event) {
    const page = event.detail.current;
    if (this.data.questionPages[page] && page !== this.data.questionPage) {
      this.setData({ questionPage: page });
    }
  },

  selectQuestion(event) {
    const { metric } = event.currentTarget.dataset;
    if (this.data.action || !this.data.canSelectPreset || !this._views.some(view => view.key === metric)) return;
    if (this._snapshot?.month !== this.data.selectedMonth) return this.loadMonth(this.data.selectedMonth, metric);
    this._interpretation = null;
    this.updateReport({ metric, detailsOpen: true, errorMessage: '', questionError: '', retryMonth: null });
  },

  toggleDetails() {
    this.setData({ detailsOpen: !this.data.detailsOpen });
  },
});
