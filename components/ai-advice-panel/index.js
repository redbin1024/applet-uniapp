/**
 * AI 分析全屏面板（共用）
 *
 * 支持两种内容：
 *   mode = 'followup'  跟进点评（写跟进页草稿 / 单条历史记录）
 *   mode = 'analysis'  整体客资 AI 分析
 *
 * 写跟进页、客户详情、客资详情都通过这个组件渲染，保证窗口结构、
 * 状态流转与视觉完全一致。数据与请求仍由页面持有，组件只负责展示，
 * 把「退出 / 重试 / 刷新」抛回页面。
 */
const issueDetailFields = ['customerPsychology', 'responseLogic', 'taboos', 'solution'];

function hasIssueDetail(field, value) {
  if (field === 'responseLogic') {
    return Array.isArray(value) && value.some(step => typeof step === 'string' && step.trim());
  }
  return typeof value === 'string' && Boolean(value.trim());
}

Component({
  options: {
    // 面板内用到 app.wxss 里的 icon-svg / icon-sparkles
    addGlobalClass: true
  },

  properties: {
    show: { type: Boolean, value: false },
    // 'followup' 跟进点评 / 'analysis' 客资 AI 分析（含专家建议两段）
    mode: { type: String, value: 'followup' },
    status: { type: String, value: 'idle' }, // 'idle' | 'streaming' | 'done' | 'error'
    followUpReport: { type: Object, value: null }, // followup 模式：专家建议
    analysis: { type: Object, value: null }, // analysis 模式：归一化后的客资报告
    title: { type: String, value: '记录 AI 分析' },
    name: { type: String, value: '' },           // 标题旁的对象名称（客资姓名）
    meta: { type: String, value: '' },           // 分析模式工具栏说明
    refreshable: { type: Boolean, value: false },
    context: { type: String, value: '' },        // 副标题：分析的是哪条记录
    thinking: { type: String, value: '' },
    thinkingTrimmed: { type: Boolean, value: false },
    error: { type: String, value: '' },
    partial: { type: Boolean, value: false },
    // analysis 模式：客资整体分析中的专家建议
    customerAnalysis: { type: String, value: '' },
    expertAdvice: { type: String, value: '' },
    customerStatus: { type: String, value: 'idle' },
    customerError: { type: String, value: '' },

    expertPlans: { type: Array, value: [] },
    expertTalkTracks: { type: Array, value: [] },

    // 自定义导航栏的页面（如写跟进页）才需要：面板铺到状态栏下方，
    // 头部要自己让开状态栏和右上角胶囊；原生导航栏页面传 false 即可
    immersive: { type: Boolean, value: false },
    floatingExit: { type: Boolean, value: false },

    // 文案按页面/场景覆盖，默认值即客户详情页的说法
    errorTitle: { type: String, value: '暂时无法生成分析' },
    emptyTitle: { type: String, value: '本次没有生成有效分析' },
    emptyText: { type: String, value: '可以重新分析这条记录' },
    loadingTitle: { type: String, value: '正在分析这段跟进' },
    loadingSub: { type: String, value: '结果会实时出现，请勿退出' },
    retryText: { type: String, value: '重试' }
  },

  data: {
    issueEntries: [],
    reportTalkTracks: [],
    customerFeedbackPlan: null,
    feedbackVisible: false, feedbackTitle: '', feedbackText: '', feedbackReady: false, feedbackError: '',
    headerTop: 0,        // px，沉浸模式下头部内容顶部偏移
    capsuleReserve: 32,  // px，沉浸模式下头部右侧给胶囊让出的宽度
    activeTab: 'advice'  // 分析模式：'advice' | 'profile'
  },

  observers: {
    'mode, followUpReport.data.issuePlans, expertPlans, analysis.issuePlans'(mode, followUpPlans, expertPlans, analysisPlans) {
      const issues = new Map();
      const append = (plans, expert) => {
        for (const plan of plans || []) {
          const title = typeof plan?.title === 'string' ? plan.title.trim() : '';
          if (!title) continue;
          const existing = issues.get(title);
          if (!existing) {
            issues.set(title, { title, plan, expert });
          } else if (existing.expert && !expert) {
            // 专家版和普通版可能分批升级。专家版缺失的段落使用同一问题的普通版内容。
            const merged = { ...existing.plan };
            for (const field of issueDetailFields) {
              if (!hasIssueDetail(field, merged[field]) && hasIssueDetail(field, plan[field])) merged[field] = plan[field];
            }
            if (!hasIssueDetail('talkTrack', merged.talkTrack) && hasIssueDetail('talkTrack', plan.talkTrack)) {
              merged.talkTrack = plan.talkTrack;
            }
            issues.set(title, { ...existing, plan: merged });
          }
        }
      };
      if (mode === 'followup') {
        append(followUpPlans, true);
      } else {
        append(expertPlans, true);
        append(analysisPlans, false);
      }
      const issueEntries = [...issues.values()].map(entry => ({
        ...entry, hasDetails: issueDetailFields.some(field => hasIssueDetail(field, entry.plan[field])),
      }));
      this.setData({ issueEntries });
    },
    'mode, followUpReport.data.talkTracks, expertTalkTracks, analysis.talkTracks, issueEntries'(mode, followUpTracks, expertTracks, analysisTracks, issueEntries) {
      const tracks = mode === 'followup' ? (followUpTracks || []) : [...(expertTracks || []), ...(analysisTracks || [])];
      const seen = new Set();
      const uniqueTracks = items => items.filter(track => {
        const text = typeof track?.content === 'string' ? track.content.trim() : '';
        if (!text || seen.has(text)) return false;
        seen.add(text);
        return true;
      });
      const reportTalkTracks = uniqueTracks(tracks);
      this.setData({
        reportTalkTracks: reportTalkTracks.length ? reportTalkTracks : uniqueTracks((issueEntries || []).map(({ title, plan }) => ({
          scenario: title, content: plan.talkTrack,
        }))),
      });
    },
    'customerStatus, expertPlans, expertAdvice, customerAnalysis, expertTalkTracks'(status, expertPlans, recommendation, rationale, talkTracks) {
      let customerFeedbackPlan = null;
      if (status === 'done') {
        customerFeedbackPlan = (expertPlans || []).find(plan => typeof plan?.title === 'string' && plan.title.trim()) || null;
        const advice = recommendation || rationale || (talkTracks || []).find(track => track?.content)?.content;
        if (!customerFeedbackPlan && typeof advice === 'string' && advice.trim()) {
          customerFeedbackPlan = { title: '客资专家建议', solution: advice.trim().slice(0, 2000) };
        }
      }
      this.setData({ customerFeedbackPlan });
    },
    // 每次重新打开面板回到默认页签
    show(val) {
      this.dismissFeedback();
      this.resetSwipe();
      this.closing = false;
      if (val) this.setData({ activeTab: 'advice' });
    }
  },

  lifetimes: {
    attached() {
      if (!this.data.immersive) return;
      // 与首页同一套算法：头部内容对齐胶囊，右侧留出胶囊宽度
      let headerTop = 44;
      let capsuleReserve = 32;
      try {
        const sysInfo = wx.getSystemInfoSync();
        headerTop = (sysInfo.statusBarHeight || 24) + 8;
        const capsule = wx.getMenuButtonBoundingClientRect();
        if (capsule && capsule.bottom) {
          headerTop = capsule.top;
          capsuleReserve = sysInfo.windowWidth - capsule.left + 16;
        }
      } catch (err) {}
      this.setData({ headerTop, capsuleReserve });
    }
  },

  methods: {
    openFeedback(event) {
      const { key, title } = event.detail;
      const status = this.data.mode === 'analysis' ? this.data.customerStatus : this.data.followUpReport?.status;
      if (!this.data.show || status !== 'done') return;
      this.feedbackKey = key;
      this.feedbackPlanId = event.currentTarget.id;
      this.setData({
        feedbackVisible: true,
        feedbackTitle: title,
        feedbackText: '',
        feedbackReady: false,
        feedbackError: '',
      });
    },

    editFeedback(event) {
      const text = event.detail.value;
      this.setData({ feedbackText: text, feedbackReady: !!text.trim() && text.length <= 2000, feedbackError: '' });
    },

    dismissPlanFeedback(event) {
      if (event.currentTarget.id === this.feedbackPlanId) this.dismissFeedback();
    },

    dismissFeedback() {
      this.feedbackKey = null;
      this.feedbackPlanId = null;
      if (this.data.feedbackVisible) this.setData({ feedbackVisible: false, feedbackTitle: '', feedbackText: '', feedbackError: '', feedbackReady: false });
    },

    submitFeedback() {
      if (!this.data.feedbackVisible || !this.data.feedbackReady || !this.feedbackKey) return;
      const plans = this.selectComponent(`#${this.feedbackPlanId}`);
      const error = plans ? plans.confirmFeedback(this.feedbackKey, this.data.feedbackText) : '报告已更新，请重新打开反馈';
      if (error) this.setData({ feedbackError: error });
      else this.dismissFeedback();
    },

    resetSwipe() {
      this.swipeStart = null;
    },

    onSwipeStart(event) {
      this.resetSwipe();
      if (!this.data.show || event.touches.length !== 1) return;
      const { clientX, clientY, identifier } = event.touches[0];
      this.swipeStart = { x: clientX, y: clientY, identifier };
    },

    onSwipeMove(event) {
      if (!this.swipeStart) return;
      const touch = event.touches[0];
      if (event.touches.length !== 1 || touch.identifier !== this.swipeStart.identifier) {
        this.resetSwipe();
        return;
      }
      // 一旦开始纵向阅读，这一次触摸不会触发退出。
      const dx = Math.abs(touch.clientX - this.swipeStart.x);
      const dy = Math.abs(touch.clientY - this.swipeStart.y);
      if (dy >= 12 && dy >= dx) this.resetSwipe();
    },

    onSwipeEnd(event) {
      const start = this.swipeStart;
      this.resetSwipe();
      const touch = event.changedTouches[0];
      if (!start || !touch || event.touches.length || touch.identifier !== start.identifier) return;
      const dx = Math.abs(touch.clientX - start.x);
      const dy = Math.abs(touch.clientY - start.y);
      if (dx >= 72 && dx >= dy * 1.8) this.onClose();
    },

    onClose() {
      if (!this.data.show || this.closing) return;
      this.closing = true;
      this.triggerEvent('close');
    },

    onRetry() { this.triggerEvent('retry'); },

    /** 分析模式：刷新报告（force 重读，由页面决定） */
    onRefresh() {
      this.triggerEvent('refresh');
    },


    onCustomerRetry() {
      this.triggerEvent('customerretry');
    },

    /** 分析模式：切换报告页签 */
    switchTab(e) {
      const tab = e.currentTarget.dataset.tab;
      if (tab && tab !== this.data.activeTab) {
        this.setData({ activeTab: tab });
      }
    },

    /** 面板内的 catchtouchmove 占位，挡住穿透到页面滚动的触摸 */
    noop() {},

    onCopy(e) {
      const text = e.currentTarget.dataset.text;
      if (!text) return;
      wx.setClipboardData({
        data: text,
        success() {
          wx.showToast({ title: '话术已复制', icon: 'none', duration: 1600 });
        }
      });
    }
  }
});
