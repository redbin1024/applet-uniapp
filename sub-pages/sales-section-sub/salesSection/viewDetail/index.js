const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
const {
  analyzeCustomer,
  streamAnalyzeCustomer,
  supportsChunkedRequest,
  ERROR_KIND,
} = require('../../../../services/customerAiAnalysis.js');
const {
  streamFollowUpAdvice,
  adviseFollowUp,
  createAdvice,
  mergeAdviceSection,
  adviceFromResult,
  MAX_CONTENT_CHARS,
} = require('../../../../services/customerFollowUpAdvice.js');

// ---- 客资 AI 分析：常量与纯函数（自 salesSection 迁移） ----

const AI_REUSE_MS = 10 * 60 * 1000;

/** 单条记录点评的思考过程只留尾部，面板高度有限 */
const ADVICE_THINKING_TAIL_LIMIT = 200;

/** 记录点评错误文案：业务失败原样展示后端 msg */
function resolveAdviceErrorMessage(error) {
  if (!error) return '请稍后重试';
  if (error.kind === ERROR_KIND.AUTH) return '登录已过期，请重新登录';
  return error.message || '请稍后重试';
}

/**
 * 长整型 ID 按字符串传递，禁止 Number()/parseInt()/算术运算，否则会丢精度
 */
function toIdString(value) {
  if (value === undefined || value === null) return '';
  return typeof value === 'string' ? value : String(value);
}

/** 集合字段补齐为空数组，并剔除空串 */
function toStrArray(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(it => it !== undefined && it !== null && String(it).trim() !== '')
    .map(it => String(it));
}

/**
 * analyzedAt 形如 'yyyy-MM-dd HH:mm:ss'，转 'MM-DD HH:mm'。
 * 不能用 new Date(str)：iOS 对带空格的该格式解析不可靠，这里手工切片。
 */
function formatAnalyzedAt(value) {
  const s = value ? String(value) : '';
  return /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(s) ? s.slice(5, 16) : '';
}

/** 面板工具栏说明：基于多少条记录、生成时间 */
function aiMetaOf(result) {
  if (!result) return '读取最近跟进记录生成分析';
  const count = Number(result.followUpCount) || 0;
  const at = result.analyzedAtShort ? ` · ${result.analyzedAtShort}` : '';
  return `基于 ${count} 条跟进记录${at}`;
}

/** 意向度配色：含「高」绿、含「中」橙，其余灰。注意别复用列表徽章的 .intent-* */
function intentClassOf(level) {
  const s = level ? String(level) : '';
  if (s.indexOf('高') > -1) return 'ai-intent-high';
  if (s.indexOf('中') > -1) return 'ai-intent-medium';
  return 'ai-intent-unknown';
}

/** 建议优先级，未知一律按 MEDIUM 处理 */
function priorityMetaOf(priority) {
  const map = {
    HIGH: { label: '优先', cls: 'ai-priority-high' },
    MEDIUM: { label: '建议', cls: 'ai-priority-medium' },
    LOW: { label: '可选', cls: 'ai-priority-low' },
  };
  return map[String(priority || '').toUpperCase()] || map.MEDIUM;
}

/**
 * 错误文案：业务失败原样展示后端 msg（含「该客资正在分析中…」），
 * 其余按错误类型给可操作的提示
 */
function resolveAiErrorMessage(error) {
  if (error && error.kind === ERROR_KIND.AUTH) return '登录已过期，请重新登录';
  // 其余都是 service 层写好的可操作文案：业务失败即后端 msg
  return (error && error.message) || '请稍后重试';
}

/**
 * 归一化分析结果：集合补空数组 + 预计算展示字段。
 * 小程序 WXML 不能调函数，所有 class/label 必须在这里算好。
 * 刻意不返回 customerId —— 面板身份一律用入参字符串，
 * 避免后端若以 JSON number 返回长整型时，精度已丢的值反过来污染标识。
 *
 * @param {Object} raw 后端结果，流式时可能是只到了一部分字段的中间态
 * @param {Object} [options]
 * @param {boolean} [options.partial] 流式中间态：不填「暂无信息」类占位文案，
 *                                    避免还没生成到就提前展示兜底结论
 */
function normalizeAiResult(raw, options) {
  const partial = !!(options && options.partial);
  const data = raw || {};
  const profile = data.profile || {};
  const recommendations = Array.isArray(data.recommendations) ? data.recommendations : [];
  const talkTracks = Array.isArray(data.talkTracks) ? data.talkTracks : [];
  const summary = String(profile.summary || '').trim();
  const intentLevel = String(profile.intentLevel || '').trim();
  const salesStage = String(profile.salesStage || '').trim();
  const tags = toStrArray(profile.tags);
  const keyNeeds = toStrArray(profile.keyNeeds);
  const objections = toStrArray(profile.objections);
  const riskAlerts = toStrArray(data.riskAlerts);
  const nextFollowUpTiming = String(data.nextFollowUpTiming || '').trim();
  const basisStatement = String(data.basisStatement || '').trim();
  // 两段叙述型结论：客资分析在前，专家建议为空时不展示
  const customerAnalysis = String(data.customerAnalysis || '').trim();
  const expertAdvice = String(data.expertAdvice || '').trim();

  const normalizedRecommendations = recommendations.map((it, index) => {
    const meta = priorityMetaOf(it && it.priority);
    return {
      index: index + 1,
      title: String((it && it.title) || '').trim() || '跟进建议',
      reason: String((it && it.reason) || '').trim(),
      action: String((it && it.action) || '').trim() || (partial ? '' : '建议结合实际情况确认下一步。'),
      priorityLabel: meta.label,
      priorityClass: meta.cls,
    };
  });
  const normalizedTalkTracks = talkTracks.map(it => ({
    scenario: String((it && it.scenario) || '').trim() || '沟通话术',
    objective: String((it && it.objective) || '').trim(),
    content: String((it && it.content) || '').trim() || (partial ? '' : '暂无话术内容'),
  }));

  return {
    customerName: String(data.customerName || '').trim(),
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
    recommendations: normalizedRecommendations,
    talkTracks: normalizedTalkTracks,
    riskAlerts,
    nextFollowUpTiming,
    basisStatement,
    hasContent: !!(
      customerAnalysis
      || expertAdvice
      || summary
      || intentLevel
      || salesStage
      || tags.length
      || keyNeeds.length
      || objections.length
      || normalizedRecommendations.length
      || normalizedTalkTracks.length
      || riskAlerts.length
      || nextFollowUpTiming
      || basisStatement
    ),
  };
}

Page({
  /**
   * 页面的初始数据
   */
  data: {
    list: [1, 2, 3, 4],
    customerId: 0,
    deatil: {},
    capsuleTop: "",
    capsuleHeight: "",
    navbarHeight: "",

    // ---- 客资 AI 分析（共用全屏面板 components/ai-advice-panel） ----
    aiPanelVisible: false,
    aiPanelStatus: 'idle',  // 'idle' | 'streaming' | 'done' | 'error'
    aiMeta: '读取最近跟进记录生成分析',
    aiLoading: false,
    aiError: '',          // 非空即错误态
    aiResult: null,       // 归一化后的报告，null 表示尚未拿到结果
    aiResultVisible: false, // 是否渲染结果主体（流式期间先到字段才置 true）
    aiThinking: '',       // 流式思考片段，按到达顺序拼接（不进结果）
    aiStreaming: false,   // 是否正在流式生成
    aiCustomerId: '',     // 字符串！绝不被后端返回值覆盖
    aiCustomerName: '',

    // ---- 单条跟进记录 AI 分析（与写跟进页同一套流式点评） ----
    raPanelVisible: false,
    raStatus: 'idle',     // 'idle' | 'streaming' | 'done' | 'error'
    raAdvice: null,       // 归一化后的点评结果
    raThinking: '',
    raThinkingTrimmed: false,
    raError: '',
    raPartial: false,     // 错误时是否已展示部分结果
    raRecordDate: '',     // 面板副标题：这条记录的日期
    raRecordIndex: -1,    // 当前点评的记录下标，用于按钮「分析中…」
    raRecordKey: '',      // 记录身份（日期 + 内容），用于缓存与复用
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 单条记录点评缓存：key 为「日期 + 内容」，记录对象不原地修改
    this.raCache = {};
    this.setData({
      customerId: options.id,
    });

  },
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      capsuleTop: App.globalData.capsule.top,
      capsuleHeight: App.globalData.capsule.height,
      navbarHeight:
        (App.globalData.capsule.top - App.globalData.system.statusBarHeight) *
          2 +
        App.globalData.capsule.height +
        App.globalData.system.statusBarHeight,
    });
    this.getDetail({ customerId: this.data.customerId });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    // 关闭页面即中止在途生成，服务端检测到断线后会取消上游
    this.beginAiRequest();
    this.abortRecordAdvice();
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  onJump(e) {
    let data = e.currentTarget.dataset;
    let id = e.currentTarget.dataset.id;
    if (data.index == 1) {
      wx.navigateTo({
        url: "/sub-pages/sales-section-sub/salesSection/singingInput/index?customerId=" + id+'&tel='+this.data.deatil.tel,
      });
    } else {
      wx.navigateTo({
        url: "/sub-pages/sales-section-sub/salesSection/editCustom/index?id=" + id,
      });
    }
  },
  getDetail(data) {
    axios.get(api.customerDetail, data).then((res) => {
      if (res.data.code == 200) {
        // 跟进记录不做折叠，直接展示全部
        this.setData({
          deatil: res.data.data,
        });
      }
    });
  },

  // ========== 客资 AI 分析 ==========
  /** 详情页入口：客资分析与小叮当专家建议在同一面板内同时展示 */
  openAiAnalysis() {
    const customerId = toIdString(this.data.customerId);
    if (!customerId) return;
    const customerName = this.data.deatil.name || '';

    // 同一客资且面板已开：只保证可见，不重复发请求
    if (this.data.aiPanelVisible && this.data.aiCustomerId === customerId) return;

    this.beginAiRequest();   // 切客资，中止并作废在途响应
    this.aiThinkingFull = '';
    this.setData({
      aiPanelVisible: true,
      aiPanelStatus: 'idle',
      aiMeta: '读取最近跟进记录生成分析',
      aiCustomerId: customerId,
      aiCustomerName: customerName,
      aiError: '',
      aiResult: null,
      aiResultVisible: false,
      aiThinking: '',
      aiStreaming: false,
      aiLoading: false,
    });
    this.loadAiAnalysis(customerId, false);
  },

  closeAiPanel() {
    // 不清结果、不清缓存：重开同一客资可瞬时复原
    this.setData({ aiPanelVisible: false });
  },

  /**
   * @param {string} customerId 字符串 ID
   * @param {boolean} force 为 true 时绕过前端内存复用，重新拉取（后端会重读资料）
   */
  loadAiAnalysis(customerId, force) {
    const key = toIdString(customerId);
    if (!key) return;
    if (this.data.aiLoading) return;   // 防重复点击

    this.aiCache = this.aiCache || {};

    if (!force) {
      const cached = this.aiCache[key];
      if (cached && Date.now() - cached.fetchedAt < AI_REUSE_MS) {
        this.setData({
          aiPanelStatus: 'done',
          aiMeta: aiMetaOf(cached.result),
          aiResult: cached.result,
          aiResultVisible: true,
          aiError: '',
          aiLoading: false,
          aiStreaming: false,
          aiThinking: '',
        });
        return;
      }
    }

    const seq = this.beginAiRequest();
    // 刷新时保留旧报告继续可读，只在按钮上体现「分析中…」；
    // 首次请求无旧报告，走全屏加载态。
    // 流式时思考过程与 section 会持续到来，界面始终有反馈，不再干等 30-60 秒
    this.aiRawResult = {};
    this.aiThinkingFull = '';
    this.setData({
      aiPanelStatus: 'streaming',
      aiMeta: 'AI 正在生成，内容实时更新',
      aiLoading: true,
      aiError: '',
      aiThinking: '',
      aiStreaming: false,
    });

    if (!supportsChunkedRequest()) {
      this.loadAiAnalysisSync(key, seq);
      return;
    }

    const isCurrent = () => seq === this.aiSeq;
    this.setData({ aiStreaming: true });
    this.aiTask = streamAnalyzeCustomer(key, {
      onStart: data => {
        if (!isCurrent()) return;
        console.log('[客资AI分析] 开始', data);
      },
      onThinking: text => {
        if (!isCurrent()) return;
        // 面板高度有限，只把尾部片段放进 data 展示；完整思考不进入结果
        this.aiThinkingFull = (this.aiThinkingFull || '') + text;
        this.setData({ aiThinking: this.aiThinkingFull.slice(-400) });
      },
      onSection: (field, value) => {
        if (!isCurrent()) return;
        console.log('[客资AI分析] 增量字段', field, value);
        // section 只带一个顶层字段，合并进原始结果后按同一套规则归一化
        this.aiRawResult = Object.assign({}, this.aiRawResult, { [field]: value });
        this.applyAiResult(this.aiRawResult, true);
      },
      onResult: data => {
        if (!isCurrent()) return;
        console.log('[客资AI分析] 完整结果', data);
        this.aiTask = null;
        this.aiRawResult = data || {};
        const result = this.applyAiResult(data, false);
        this.aiCache[key] = { result, fetchedAt: Date.now() };
        this.setData({
          aiPanelStatus: 'done',
          aiMeta: aiMetaOf(result),
          aiLoading: false,
          aiStreaming: false,
          aiError: '',
          aiThinking: '',
        });
      },
      onError: error => {
        if (!isCurrent()) return;
        this.aiTask = null;
        this.handleAiError(key, error);
      },
    });
  },

  /** 基础库不支持分块接收时退回同步接口 */
  loadAiAnalysisSync(key, seq) {
    analyzeCustomer(key)
      .then(data => {
        if (seq !== this.aiSeq) return;   // 已切客资，丢弃
        console.log('[客资AI分析] 同步结果', data);
        const result = this.applyAiResult(data, false);
        this.aiCache = this.aiCache || {};
        this.aiCache[key] = { result, fetchedAt: Date.now() };
        this.setData({
          aiPanelStatus: 'done',
          aiMeta: aiMetaOf(result),
          aiLoading: false,
          aiStreaming: false,
          aiError: '',
        });
      })
      .catch(error => {
        if (seq !== this.aiSeq) return;
        this.handleAiError(key, error);
      });
  },

  /**
   * 写入归一化结果。partial=true 时不填「暂无信息」占位文案，
   * 且只有真的拿到字段才显示结果主体，避免流式途中出现空壳。
   */
  applyAiResult(raw, partial) {
    const result = normalizeAiResult(raw, { partial });
    this.setData({
      aiResult: result,
      aiResultVisible: partial ? result.hasContent : true,
    });
    return result;
  },

  handleAiError(key, error) {
    console.warn('[客资AI分析] 生成失败', error && error.kind, error && error.message, error);
    // 只收到部分 section 后断流：保留已展示内容，标记未完成，不自动重试
    const incomplete = !!(error && error.kind === ERROR_KIND.INCOMPLETE);
    const errorMessage = resolveAiErrorMessage(error);
    if (incomplete && this.data.aiResultVisible) {
      this.setData({
        aiPanelStatus: 'error',
        aiLoading: false,
        aiStreaming: false,
        aiError: errorMessage,
      });
      return;
    }
    // 其余失败不展示成功报告（含客资不存在、无权访问、重复提交、模型不可用）。
    // 同时丢弃该客资的缓存，否则关掉重开会"复活"上一次的旧报告
    if (this.aiCache) delete this.aiCache[key];
    this.setData({
      aiPanelStatus: 'error',
      aiLoading: false,
      aiStreaming: false,
      aiThinking: '',
      aiResult: null,
      aiResultVisible: false,
      aiError: errorMessage,
    });
  },

  /** 作废在途请求：切换客资 / 重新分析 / 离开页面时调用 */
  beginAiRequest() {
    this.aiSeq = (this.aiSeq || 0) + 1;
    if (this.aiTask && this.aiTask.abort) this.aiTask.abort();
    this.aiTask = null;
    return this.aiSeq;
  },

  /**
   * 「刷新分析」与错误态「重试」共用：强制重读，不做自动重试
   */
  refreshAiAnalysis() {
    const customerId = this.data.aiCustomerId;
    if (!customerId || this.data.aiLoading) return;
    this.loadAiAnalysis(customerId, true);
  },

  // ========== 单条跟进记录 AI 分析 ==========
  /** 记录身份：日期 + 内容。列表展开/收起会改变下标，不能用下标做缓存键 */
  recordAdviceKey(record) {
    const date = record && record.followUpDate ? String(record.followUpDate) : '';
    const notes = record && record.notes ? String(record.notes) : '';
    return date + '\u0001' + notes;
  },

  openRecordAdvice(e) {
    const index = Number(e.currentTarget.dataset.index);
    const list = this.data.deatil.followUpLogs || [];
    const record = list[index];
    const content = ((record && record.notes) || '').trim();
    if (!content) {
      wx.showToast({ title: '这条记录没有跟进内容', icon: 'none', duration: 1600 });
      return;
    }
    if (content.length > MAX_CONTENT_CHARS) {
      wx.showToast({
        title: `记录超过 ${MAX_CONTENT_CHARS} 字，无法分析`,
        icon: 'none',
        duration: 2000,
      });
      return;
    }
    const key = this.recordAdviceKey(record);
    const date = record.followUpDate || '';
    this.raContent = content;

    // 同一条记录正在生成：只把面板重新展开
    if (this.data.raStatus === 'streaming' && this.data.raRecordKey === key) {
      this.setData({ raPanelVisible: true });
      return;
    }

    const cached = this.raCache && this.raCache[key];
    if (cached && cached.advice && cached.advice.hasContent) {
      this.abortRecordAdvice();   // 收起别的在途请求
      this.setData({
        raPanelVisible: true,
        raStatus: 'done',
        raAdvice: cached.advice,
        raThinking: '',
        raThinkingTrimmed: false,
        raError: '',
        raPartial: false,
        raRecordDate: date,
        raRecordIndex: index,
        raRecordKey: key,
      });
      return;
    }
    this.submitRecordAdvice(content, key, date, index);
  },

  closeRecordAdvice() {
    // 不中止在途生成：关掉再点开还能接着看
    this.setData({ raPanelVisible: false });
  },

  /**
   * 原生 page-container 拦到返回（右滑 / 安卓物理键 / 左上角返回）时触发。
   * 此时容器 show 已被置为 false，这里同步收起窗口状态，
   * 否则数据仍是 true，下次点「AI 分析」值没变、窗口就弹不出来。
   */
  onRecordAdviceBackClose() {
    if (this.data.raPanelVisible) {
      this.setData({ raPanelVisible: false });
    }
  },

  /** 按当前记录重新分析，丢弃旧结果 */
  retryRecordAdvice() {
    const content = (this.raContent || '').trim();
    if (!content) {
      wx.showToast({ title: '这条记录没有跟进内容', icon: 'none', duration: 1600 });
      return;
    }
    if (this.raCache && this.data.raRecordKey) delete this.raCache[this.data.raRecordKey];
    this.submitRecordAdvice(
      content,
      this.data.raRecordKey,
      this.data.raRecordDate,
      this.data.raRecordIndex
    );
  },

  submitRecordAdvice(content, key, date, index) {
    this.abortRecordAdvice();
    if (!supportsChunkedRequest()) {
      this.submitRecordAdviceSync(content, key, date, index);
      return;
    }

    const seq = this.raSeq;
    const isCurrent = () => seq === this.raSeq;
    this.setData({
      raPanelVisible: true,
      raStatus: 'streaming',
      raAdvice: createAdvice(),
      raThinking: '',
      raThinkingTrimmed: false,
      raError: '',
      raPartial: false,
      raRecordDate: date,
      raRecordIndex: index,
      raRecordKey: key,
    });

    this.raTask = streamFollowUpAdvice({
      content,
      onThinking: text => {
        if (!isCurrent()) return;
        const merged = this.data.raThinking + text;
        const patch = { raThinking: merged.slice(-ADVICE_THINKING_TAIL_LIMIT) };
        if (merged.length > ADVICE_THINKING_TAIL_LIMIT) patch.raThinkingTrimmed = true;
        this.setData(patch);
      },
      onSection: (field, value) => {
        if (!isCurrent()) return;
        const next = mergeAdviceSection(this.data.raAdvice || createAdvice(), field, value);
        const patch = { raAdvice: next };
        // 结果开始返回，思考过程让位
        if (next.hasContent) {
          patch.raThinking = '';
          patch.raThinkingTrimmed = false;
        }
        this.setData(patch);
      },
      onResult: data => {
        if (!isCurrent()) return;
        this.raTask = null;
        const advice = adviceFromResult(data);
        this.cacheRecordAdvice(key, advice);
        this.setData({
          raAdvice: advice,
          raStatus: 'done',
          raError: '',
          raThinking: '',
          raThinkingTrimmed: false,
        });
      },
      onError: error => {
        if (!isCurrent()) return;
        this.handleRecordAdviceError(error);
      },
    });
  },

  /** 基础库不支持分块接收时退回同步接口 */
  submitRecordAdviceSync(content, key, date, index) {
    const seq = this.raSeq;
    const isCurrent = () => seq === this.raSeq;
    this.setData({
      raPanelVisible: true,
      raStatus: 'streaming',
      raAdvice: createAdvice(),
      raThinking: '',
      raThinkingTrimmed: false,
      raError: '',
      raPartial: false,
      raRecordDate: date,
      raRecordIndex: index,
      raRecordKey: key,
    });
    adviseFollowUp(content)
      .then(data => {
        if (!isCurrent()) return;
        const advice = adviceFromResult(data);
        this.cacheRecordAdvice(key, advice);
        this.setData({ raAdvice: advice, raStatus: 'done', raError: '' });
      })
      .catch(error => {
        if (!isCurrent()) return;
        this.handleRecordAdviceError(error);
      });
  },

  cacheRecordAdvice(key, advice) {
    if (!key || !advice || !advice.hasContent) return;  // 空结果不缓存，允许重试
    if (!this.raCache) this.raCache = {};
    this.raCache[key] = { advice };
  },

  handleRecordAdviceError(error) {
    this.raTask = null;
    const partial = !!(this.data.raAdvice && this.data.raAdvice.hasContent);
    this.setData({
      raStatus: 'error',
      raError: resolveAdviceErrorMessage(error),
      raPartial: partial,
    });
  },

  abortRecordAdvice() {
    this.raSeq = (this.raSeq || 0) + 1;
    if (this.raTask && this.raTask.abort) this.raTask.abort();
    this.raTask = null;
  },

  copyTalkTrack(e) {
    const content = e.currentTarget.dataset.content;
    if (!content) return;
    wx.setClipboardData({
      data: content,
      success() {
        wx.showToast({ title: '话术已复制', icon: 'none', duration: 1600 });
      },
    });
  },

  /** 遮罩与面板的 catchtouchmove，阻止背景滚动穿透 */
  noop() {},
});
