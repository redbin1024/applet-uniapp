const {
  adviseFollowUpExpert, streamFollowUpExpertAdvice, supportsChunkedRequest, createAdvice,
  mergeAdviceSection, adviceFromResult, validateFollowUp, canUseFollowUpAi,
} = require('./customerFollowUpAdvice');

function emptyReport() {
  return { status: 'idle', data: null, feedbackPlan: null, thinking: '', error: '' };
}

function notify(title) { wx.showToast({ title, icon: 'none' }); }

module.exports = Behavior({
  data: {
    followUpAiEnabled: false,
    followUpPanelVisible: false,
    followUpReport: emptyReport(),
    analysisContent: '',
    analysisSummary: '',
    analysisContext: '',
  },
  lifetimes: {
    attached() { this.updateFollowUpAiPermission(); },
    detached() { this.abortFollowUpAnalysis(); },
  },
  pageLifetimes: {
    show() { this.updateFollowUpAiPermission(); },
    hide() { this.cancelQueuedFollowUpAnalysis(); },
  },
  methods: {
    updateFollowUpAiPermission() { this.setData({ followUpAiEnabled: canUseFollowUpAi() }); },
    cancelQueuedFollowUpAnalysis() {
      clearTimeout(this.followUpAnalysisTimer);
      this.followUpAnalysisTimer = null;
    },
    queueFollowUpAnalysis(start) {
      this.cancelQueuedFollowUpAnalysis();
      // 给随后发生的保存、切换记录或重新聚焦事件留出处理时间。
      this.followUpAnalysisTimer = setTimeout(() => {
        this.followUpAnalysisTimer = null;
        start();
      }, 160);
    },
    abortFollowUpAnalysis() {
      this.cancelQueuedFollowUpAnalysis();
      const run = this.followUpRun;
      this.followUpRun = null;
      run?.request?.abort?.();
    },
    closeFollowUpPanel() {
      this.abortFollowUpAnalysis();
      this.setData({
        followUpReport: emptyReport(), followUpPanelVisible: false,
        analysisContent: '', analysisSummary: '', analysisContext: '',
      });
    },
    onFollowUpBackClose() {
      if (this.data.followUpPanelVisible) this.closeFollowUpPanel();
    },
    openFollowUpAnalysis({ content, issueSummary, context = '' }) {
      if (!canUseFollowUpAi()) { notify('当前账号无 AI 分析权限'); return false; }
      const summary = typeof issueSummary === 'string' ? issueSummary.trim() : '';
      const checked = validateFollowUp(content, summary || undefined, { allowOmittedSummary: true });
      if (!checked.ok) { notify(checked.message); return false; }
      this.abortFollowUpAnalysis();
      this.setData({
        followUpReport: emptyReport(), followUpPanelVisible: true,
        analysisContent: checked.body.content, analysisSummary: summary, analysisContext: context,
      });
      this.generateFollowUpAnalysis();
      return true;
    },
    updateFollowUpReport(patch) {
      this.setData({ followUpReport: { ...this.data.followUpReport, ...patch } });
    },
    generateFollowUpAnalysis() {
      if (!this.data.followUpPanelVisible || this.data.followUpReport.status === 'streaming') return;
      if (!canUseFollowUpAi()) { notify('当前账号无 AI 分析权限'); return; }
      const checked = validateFollowUp(this.data.analysisContent, this.data.analysisSummary || undefined, { allowOmittedSummary: true });
      if (!checked.ok) { notify(checked.message); return; }
      this.abortFollowUpAnalysis();
      const run = {};
      this.followUpRun = run;
      const customerId = this.data.customerId;
      const token = wx.getStorageSync('token');
      const isCurrent = () => this.followUpRun === run && this.data.followUpPanelVisible &&
        this.data.customerId === customerId && wx.getStorageSync('token') === token;
      this.setData({ followUpReport: { ...emptyReport(), status: 'streaming', data: createAdvice() } });
      const { body } = checked;
      const finish = result => {
        if (!isCurrent()) return;
        this.followUpRun = null;
        const data = adviceFromResult(result);
        // 单条专家报告可能只返回总结和建议。原文只用于判断反馈资格。
        let feedbackPlan = null;
        if (data.hasContent && !data.issuePlans.length) {
          const suggestion = data.suggestions.find(item => item.action && item.action.length <= 2000);
          feedbackPlan = {
            title: (data.issueSummary || body.issueSummary || data.summary || '跟进分析反馈').slice(0, 240).replace(/[\uD800-\uDBFF]$/, '').trim(),
            evidence: body.content,
            action: suggestion?.action || '',
          };
        }
        this.setData({
          analysisSummary: data.issueSummary || body.issueSummary || '',
          followUpReport: { ...this.data.followUpReport, status: 'done', data, feedbackPlan, thinking: '' },
        });
      };
      const fail = error => {
        if (!isCurrent()) return;
        this.followUpRun = null;
        this.updateFollowUpReport({ status: 'error', error: error.message || '分析中断，请重试', thinking: '' });
      };
      if (supportsChunkedRequest()) {
        run.request = streamFollowUpExpertAdvice({
          ...body,
          onThinking: part => {
            if (!isCurrent()) return;
            this.updateFollowUpReport({ thinking: (this.data.followUpReport.thinking + part).slice(-200) });
          },
          onSection: (field, value) => {
            if (!isCurrent()) return;
            const data = mergeAdviceSection(this.data.followUpReport.data, field, value);
            this.updateFollowUpReport({ data, ...(data.hasContent ? { thinking: '' } : {}) });
          },
          onResult: finish, onError: fail,
        });
      } else {
        run.request = adviseFollowUpExpert(body.content, body.issueSummary);
        run.request.then(finish, fail);
      }
    },
  },
});
