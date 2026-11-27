const { getOrderReportSession } = require('../../../utils/orderReportAccess.js');
const { getOrderReport } = require('./api.js');
const { buildOrderFlow, getOrderFlowFocus } = require('./orderFlow.js');
const {
  ALL_SCOPE, filterBuckets, formatMoney, formatRate,
  getScopeOptions, summarizeBuckets,
} = require('./report.js');

const { categories, views, units, buildChart } = require('./metrics.js');
const dimensions = [['source', '渠道'], ['advisorId', '销售']];

function beijingMonth() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 7);
}

function ensureSnapshot(report) {
  if (!/^\d{4}-\d{2}$/.test(report?.month) || !Array.isArray(report.buckets) ||
      !/^\d{4}-\d{2}-(0[1-9]|[12]\d|3[01])$/.test(report.through) || !report.through.startsWith(`${report.month}-`)) {
    throw new Error('月报数据格式异常');
  }
  return report;
}

function describeSummary(summary, period, view, rows) {
  if (period) return `${period.label}签约 ${summary.orders} 单，合同金额 ${formatMoney(summary.amount)}。`;
  const [leader, runnerUp] = rows;
  const leadText = view.group !== 'period' && runnerUp && leader.value > 0 && leader.value !== runnerUp.value
    ? `「${leader.label}」以 ${leader.display}居首。` : '';
  return `所选范围签约 ${summary.orders} 单，新增客资 ${summary.leads} 人，其中 ${summary.converted} 人已转化。${leadText}`;
}

Page({
  data: {
    allowed: false,
    action: '',
    categories: categories.map(({ key, label }) => ({ key, label })),
    category: categories[0].key,
    detailsOpen: false,
    errorMessage: '',
    retryMonth: null,
    metric: 'flow',
    hasReportData: false,
    hasSnapshot: false,
    through: '',
  },

  onShow() {
    const session = getOrderReportSession();
    const previous = this._session;
    if (session && previous && this.isCurrentSession(previous)) return;
    this._session = session;
    this._snapshot = null;
    this._selection = { ...ALL_SCOPE };
    this._unresolved = {};
    this.updateReport({
      allowed: Boolean(session), currentMonth: beijingMonth(), metric: 'flow', category: categories[0].key, periodEnd: null, detailsOpen: false,
      action: '', errorMessage: '', retryMonth: null,
    });
    if (session) this.loadMonth();
  },

  onUnload() {
    this._session = null;
  },

  async onPullDownRefresh() {
    try {
      await this.loadMonth(this._snapshot?.month, true);
    } finally {
      wx.stopPullDownRefresh();
    }
  },

  isCurrentSession(session) {
    const current = getOrderReportSession();
    return session === this._session && current && current.token === session.token &&
      current.tenantId === session.tenantId && current.role === session.role;
  },

  updateReport(patch = {}, onRendered) {
    const { metric, category, periodEnd, currentMonth, action, flowFocusId } = { ...this.data, ...patch };
    const snapshot = this._snapshot;
    const activeView = views.find((view) => view.key === metric);
    const scopeOptions = getScopeOptions(snapshot?.buckets || []);
    const warnings = [];
    this._filters = dimensions.map(([key, label]) => {
      const options = [{ value: undefined, label: `全部${label}` }, ...scopeOptions[key]];
      const issue = this._unresolved[key];
      if (issue) {
        options.unshift({ placeholder: true, label: `请选择${label}` });
        warnings.push(issue.ambiguous ? `存在同名${label}「${issue.name}」` : `本月未找到${label}「${issue.name}」`);
      }
      const index = Math.max(options.findIndex((option) => option.value === this._selection[key]), 0);
      return { key, label, options, index, current: options[index].label };
    });
    const scopeWarning = warnings.length ? `${warnings.join('，')}。请手动选择筛选范围。` : '';
    const scopedBuckets = filterBuckets(snapshot?.buckets || [], this._selection);
    const hasReportData = action !== 'loading' && !scopeWarning && scopedBuckets.length > 0;
    const isFlow = activeView.group === 'flow';
    const flow = hasReportData && isFlow ? buildOrderFlow(scopedBuckets, scopeOptions) : null;
    const focus = flow ? getOrderFlowFocus(flow, flowFocusId) : null;
    const sources = focus?.sources ? new Set(focus.sources) : null;
    const advisors = focus?.advisors ? new Set(focus.advisors) : null;
    const { chartBaseline, chartRows, metricDetails } = hasReportData && !isFlow
      ? buildChart(scopedBuckets, activeView, scopeOptions, snapshot.through)
      : { chartBaseline: '100%', chartRows: [], metricDetails: [] };
    const period = activeView.group === 'period' ? chartRows.find((row) => row.end === periodEnd) : null;
    const metricsBuckets = scopedBuckets.filter((row) =>
      (!period || (row.day >= period.start && row.day <= period.end)) &&
      (!sources || sources.has(row.source)) && (!advisors || advisors.has(row.advisorId)));
    const summary = hasReportData ? summarizeBuckets(metricsBuckets) : null;
    const kpis = summary ? [
      { label: '合同额', value: formatMoney(summary.amount), highlight: true },
      { label: '客单价', value: formatMoney(summary.average) },
      { label: '最大单笔', value: formatMoney(summary.largest) },
    ] : [];
    if (summary && !period) {
      kpis.push({ label: '新增客资转化率', value: formatRate(summary.converted, summary.leads), highlight: true });
    }
    this.setData({
      ...patch, activeView, scopeWarning, hasReportData, summary, kpis, chartBaseline, chartRows,
      quickQuestions: categories.find((item) => item.key === category).questions,
      chartUnit: units[activeView.field] || '',
      details: flow ? flow.details : metricDetails.map(({ key, label, display }) => ({ key, label, display })),
      flow, flowFocusId: focus ? flowFocusId : '', flowFocus: focus ? { label: focus.label, orders: summary.orders } : null,
      snapshotEmpty: snapshot?.buckets.length === 0, hasSnapshot: Boolean(snapshot), through: snapshot?.through || '', selectedMonth: snapshot?.month || currentMonth,
      filters: this._filters.map(({ options, ...filter }) => ({ ...filter, options: options.map((option) => option.label) })),
      activePoint: period || null,
      heroOrderLabel: period ? `${period.label}签约` : '签约订单',
      summaryTitle: period ? `${period.label}经营指标` : '经营指标',
      conclusion: summary ? describeSummary(summary, period, activeView, chartRows) : '',
    }, onRendered);
  },

  async loadMonth(month, keepFilters = false) {
    const session = this._session;
    if (!session || this.data.action || !this.isCurrentSession(session)) return;
    this.updateReport({ action: 'loading', errorMessage: '', retryMonth: null });
    try {
      const report = ensureSnapshot(await getOrderReport(month, session.tenantId));
      if (!this.isCurrentSession(session)) return;
      if (keepFilters) {
        const nextOptions = getScopeOptions(report.buckets);
        const oldOptions = getScopeOptions(this._snapshot?.buckets || []);
        for (const [key] of dimensions) {
          const value = this._selection[key];
          if (value !== undefined && !nextOptions[key].some((item) => item.value === value)) {
            this._unresolved[key] = { name: oldOptions[key].find((item) => item.value === value)?.name || String(value) };
            this._selection[key] = undefined;
          }
        }
      } else {
        this._selection = { ...ALL_SCOPE };
        this._unresolved = {};
      }
      this._snapshot = report;
      this.updateReport({ action: '', periodEnd: null, flowFocusId: '', detailsOpen: false });
    } catch (error) {
      if (!this.isCurrentSession(session)) return;
      const target = month ? ` ${month} ` : '本月';
      this.updateReport({
        action: '', retryMonth: { month: month || '', keepFilters },
        errorMessage: `读取${target}报表失败：${error?.message || error?.data?.msg || '请稍后重试'}`,
      });
    }
  },

  changeMonth(event) {
    const month = event.detail.value;
    if (month !== this._snapshot?.month) this.loadMonth(month);
  },

  retryLoad() {
    const { retryMonth } = this.data;
    if (retryMonth) this.loadMonth(retryMonth.month, retryMonth.keepFilters);
  },

  changeScope(event) {
    if (this.data.action) return;
    const { key } = event.currentTarget.dataset;
    const selected = this._filters.find((filter) => filter.key === key)?.options[Number(event.detail.value)];
    if (!selected || selected.placeholder) return;
    this._selection[key] = selected.value;
    delete this._unresolved[key];
    this.updateReport({ periodEnd: null, flowFocusId: '' });
  },

  chooseCategory(event) {
    const { category } = event.currentTarget.dataset;
    if (category === this.data.category) return;
    const next = categories.find((item) => item.key === category);
    if (next) this.selectQuestion(next.questions[0]);
  },

  onQuickQuestionTap(event) {
    const { metric } = event.currentTarget.dataset;
    const question = this.data.quickQuestions.find((item) => item.key === metric);
    if (question) this.selectQuestion(question, () => {
      wx.pageScrollTo({ selector: '#dashboard-charts', duration: 250 });
    });
  },

  selectQuestion(question, onRendered) {
    if (this.data.action || !this._snapshot) return;
    const view = views.find((item) => item.key === question.key);
    this.updateReport({
      category: view.category, metric: view.key, periodEnd: null, flowFocusId: '',
      detailsOpen: false, errorMessage: '', retryMonth: null,
    }, onRendered);
  },

  resetScope() {
    if (this.data.action) return;
    this._selection = { ...ALL_SCOPE };
    this._unresolved = {};
    this.updateReport({ periodEnd: null, flowFocusId: '' });
  },

  toggleDetails() {
    this.setData({ detailsOpen: !this.data.detailsOpen });
  },

  onFlowPick(event) {
    if (this.data.action) return;
    const id = event.detail.id;
    this.updateReport({ flowFocusId: this.data.flowFocusId === id ? '' : id });
  },

  clearFlowFocus() {
    if (!this.data.action) this.updateReport({ flowFocusId: '' });
  },

  clearPeriod() {
    if (!this.data.action) this.updateReport({ periodEnd: null });
  },

  selectPeriod(event) {
    if (this.data.action) return;
    const end = Number(event.currentTarget.dataset.end);
    this.updateReport({ periodEnd: this.data.periodEnd === end ? null : end });
  },

  drillGroup(event) {
    if (this.data.action) return;
    const row = this.data.chartRows[Number(event.currentTarget.dataset.index)];
    if (!row) return;
    this._selection[this.data.activeView.group] = row.groupValue;
    this.updateReport({ periodEnd: null });
  },

});
