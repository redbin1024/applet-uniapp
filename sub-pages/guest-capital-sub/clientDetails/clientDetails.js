// sub-pages/guest-capital-sub/clientDetails/clientDetails.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const {
  streamFollowUpAdvice,
  adviseFollowUp,
  supportsChunkedRequest,
  createAdvice,
  mergeAdviceSection,
  adviceFromResult,
  MAX_CONTENT_CHARS,
  ERROR_KIND,
} = require('../../../services/customerFollowUpAdvice.js');

/** 思考过程只作过程提示，模型可能连续输出数千字：只保留尾部，避免撑破卡片 */
const THINKING_TAIL_LIMIT = 200;

/** 错误文案：业务失败原样展示后端 msg，其余给可操作提示 */
function resolveAdviceErrorMessage(error) {
  if (!error) return '请稍后重试';
  if (error.kind === ERROR_KIND.AUTH) return '登录已过期，请重新登录';
  return error.message || '请稍后重试';
}

Page({

  /**
   * 页面的初始数据
   */
  data: {
    customerDetail: '',
    justsee: 0,
    isSalesRole: false,
    followList: [],   // 完整跟进记录，AI 分析按下标取对应记录

    // ---- 跟进记录 AI 分析 ----
    aiAdvicePanelVisible: false, // 全屏分析窗口是否展开
    aiAdviceStatus: 'idle',      // 'idle' | 'streaming' | 'done' | 'error'
    aiAdvice: null,              // 归一化后的分析结果，section 事件增量合并
    aiAdviceThinking: '',        // 思考片段，只保留尾部 THINKING_TAIL_LIMIT 个字符
    aiAdviceThinkingTrimmed: false, // 思考片段是否已被截断
    aiAdviceRecordIndex: -1,     // 当前分析的记录在 followList 中的下标
    aiAdviceContext: '',         // 窗口副标题，标明分析的是哪一天的记录
    aiAdviceError: '',           // 非空即错误态
    aiAdvicePartial: false,      // 错误时是否已展示过部分结果（断流未完成）
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 分析结果缓存：同一条记录再次点击直接展示，不重复调模型
    this.recordAdviceCache = {};

    const roleCode = wx.getStorageSync('roleCode');
    const isSalesRole = roleCode === 'SALES' || roleCode === 'SALES_MANAGER';

    this.setData({
      isSalesRole: isSalesRole,
    });

    // 兼容两种参数名：customerId 或 id
    const customerId = options.customerId || options.id;
    if (customerId) {
      this.getCustomerDetail(customerId);
    }
    if (options.justsee) {
      this.setData({
        justsee: options.justsee
      });
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    this.abortAdvice();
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

  // ─────────────────────────────────────────────
  // 跟进记录 AI 分析
  // ─────────────────────────────────────────────

  /**
   * 历史跟进记录「AI 分析」入口。
   * 每条记录各自独立：同一时间只保留一份在途请求，切换记录会中止上一条；
   * 已出结果的记录会缓存，再次点击直接展示，不重复调模型。
   * 下标以 followList 为准（记录全部展示，不做折叠）。
   */
  runRecordAdvice(e) {
    const index = Number(e.currentTarget.dataset.index);
    const record = this.data.followList[index];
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

    // 同一条记录正在生成：只把窗口重新展开
    if (this.data.aiAdviceRecordIndex === index && this.data.aiAdviceStatus === 'streaming') {
      this.setData({ aiAdvicePanelVisible: true });
      return;
    }
    if (this.shouldThrottleAdviceTap(index)) return;

    const context = this.recordAdviceContext(record);
    const cached = this.recordAdviceCache && this.recordAdviceCache[index];
    if (cached && cached.content === content && cached.advice && cached.advice.hasContent) {
      this.abortAdvice();   // 收起别的在途请求，直接展示缓存结果
      this.setData({
        aiAdvicePanelVisible: true,
        aiAdviceRecordIndex: index,
        aiAdviceContext: context,
        aiAdviceStatus: 'done',
        aiAdvice: cached.advice,
        aiAdviceThinking: '',
        aiAdviceThinkingTrimmed: false,
        aiAdviceError: '',
        aiAdvicePartial: false,
      });
      return;
    }
    this.submitAdvice(content, index, context);
  },

  /** 窗口内「重试 / 重新分析」：按当前记录重新提交，不复用已完成结果 */
  retryAdvice() {
    const index = this.data.aiAdviceRecordIndex;
    const record = this.data.followList[index];
    const content = ((record && record.notes) || '').trim();
    if (!content) {
      wx.showToast({ title: '这条记录没有跟进内容', icon: 'none', duration: 1600 });
      return;
    }
    if (this.recordAdviceCache) delete this.recordAdviceCache[index];  // 丢弃上次结果
    this.submitAdvice(content, index, this.recordAdviceContext(record));
  },

  /** 收起全屏窗口：不中止在途生成，点「AI 分析」可随时展开回来看 */
  closeAiPanel() {
    this.setData({ aiAdvicePanelVisible: false });
  },

  /**
   * 原生 page-container 拦到返回（右滑 / 安卓物理键 / 左上角返回）时触发。
   * 此时容器 show 已被置为 false，这里同步收起窗口状态，
   * 否则数据仍是 true，下次点「AI 分析」值没变、窗口就弹不出来。
   */
  onAiAdviceBackClose() {
    if (this.data.aiAdvicePanelVisible) {
      this.setData({ aiAdvicePanelVisible: false });
    }
  },

  /** 作废在途请求：切换记录、重新分析、离开页面时调用 */
  abortAdvice() {
    this.aiAdviceSeq = (this.aiAdviceSeq || 0) + 1;
    if (this.adviceTask && this.adviceTask.abort) {
      this.adviceTask.abort();
    }
    this.adviceTask = null;
  },

  /** 同一个入口 600ms 内重复点击直接忽略；各条记录之间互不影响 */
  shouldThrottleAdviceTap(index) {
    const key = 'record:' + index;
    const now = Date.now();
    const throttled = this.aiAdviceTapKey === key
      && this.aiAdviceTappedAt
      && now - this.aiAdviceTappedAt < 600;
    this.aiAdviceTapKey = key;
    this.aiAdviceTappedAt = now;
    return throttled;
  },

  /** 窗口副标题：让用户知道这条分析对应哪天的记录 */
  recordAdviceContext(record) {
    const date = record && record.followUpDate ? String(record.followUpDate).trim() : '';
    return date ? date + ' 的跟进记录' : '历史跟进记录';
  },

  /** 统一提交流程 */
  submitAdvice(content, recordIndex, context) {
    this.abortAdvice();          // 重新分析先中止上一条
    if (!supportsChunkedRequest()) {
      this.runAdviceSync(content, recordIndex, context);
      return;
    }

    const seq = this.aiAdviceSeq;
    const isCurrent = () => seq === this.aiAdviceSeq;
    this.setData({
      aiAdvicePanelVisible: true,
      aiAdviceRecordIndex: recordIndex,
      aiAdviceContext: context || '',
      aiAdviceStatus: 'streaming',
      aiAdvice: createAdvice(),
      aiAdviceThinking: '',
      aiAdviceThinkingTrimmed: false,
      aiAdviceError: '',
      aiAdvicePartial: false,
    });

    this.adviceTask = streamFollowUpAdvice({
      content,
      onThinking: text => {
        if (!isCurrent()) return;
        const merged = this.data.aiAdviceThinking + text;
        const patch = { aiAdviceThinking: merged.slice(-THINKING_TAIL_LIMIT) };
        if (merged.length > THINKING_TAIL_LIMIT) patch.aiAdviceThinkingTrimmed = true;
        this.setData(patch);
      },
      onSection: (field, value) => {
        if (!isCurrent()) return;
        const next = mergeAdviceSection(this.data.aiAdvice || createAdvice(), field, value);
        const patch = { aiAdvice: next };
        // 结果已经开始返回，思考过程让位给结果
        if (next.hasContent) {
          patch.aiAdviceThinking = '';
          patch.aiAdviceThinkingTrimmed = false;
        }
        this.setData(patch);
      },
      onResult: data => {
        if (!isCurrent()) return;
        this.adviceTask = null;
        const advice = adviceFromResult(data);
        this.cacheAdviceResult(recordIndex, content, advice);
        this.setData({
          aiAdvice: advice,
          aiAdviceStatus: 'done',
          aiAdviceError: '',
          aiAdviceThinking: '',
          aiAdviceThinkingTrimmed: false,
        });
      },
      onError: error => {
        if (!isCurrent()) return;
        this.handleAdviceError(error);
      },
    });
  },

  /** 缓存分析结果：按记录按下标存，正文变了自然失效 */
  cacheAdviceResult(recordIndex, content, advice) {
    if (!advice || !advice.hasContent) return;   // 空结果不缓存，允许下次重试
    if (recordIndex < 0) return;
    if (!this.recordAdviceCache) this.recordAdviceCache = {};
    this.recordAdviceCache[recordIndex] = { content, advice };
  },

  /** 基础库不支持分块接收时退回同步接口，保证功能可用 */
  runAdviceSync(content, recordIndex, context) {
    const seq = this.aiAdviceSeq;
    const isCurrent = () => seq === this.aiAdviceSeq;
    this.setData({
      aiAdvicePanelVisible: true,
      aiAdviceRecordIndex: recordIndex,
      aiAdviceContext: context || '',
      aiAdviceStatus: 'streaming',
      aiAdvice: createAdvice(),
      aiAdviceThinking: '',
      aiAdviceThinkingTrimmed: false,
      aiAdviceError: '',
      aiAdvicePartial: false,
    });
    adviseFollowUp(content)
      .then(data => {
        if (!isCurrent()) return;
        const advice = adviceFromResult(data);
        this.cacheAdviceResult(recordIndex, content, advice);
        this.setData({ aiAdvice: advice, aiAdviceStatus: 'done', aiAdviceError: '' });
      })
      .catch(error => {
        if (!isCurrent()) return;
        this.handleAdviceError(error);
      });
  },

  handleAdviceError(error) {
    this.adviceTask = null;
    const partial = !!(this.data.aiAdvice && this.data.aiAdvice.hasContent);
    this.setData({
      aiAdviceStatus: 'error',
      aiAdviceError: resolveAdviceErrorMessage(error),
      // 只收到部分 section 就断流：保留已展示内容并标记为未完成，不自动重试
      aiAdvicePartial: partial,
    });
  },

  getCustomerDetail(customerId) {
    let left = this;
    let data = {
      customerId: customerId
    };
    axios.get(api.customerDetail, data).then(res => {
      if (res.data.code == 200) {
        const detail = res.data.data;
        // 跟进记录已重建，按下标缓存的分析结果全部失效
        left.recordAdviceCache = {};
        // 跟进记录不做折叠，直接展示全部
        left.setData({
          customerDetail: detail,
          followList: detail.followUpLogs || [],
        });
        wx.hideLoading();
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 点击联系方式拨号
  phoneCall() {
    const tel = this.data.customerDetail && this.data.customerDetail.tel;
    if (!tel) {
      wx.showToast({ title: '暂无联系方式', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: String(tel) });
  },

  // 修改
  update() {
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/editCustom/index?id=' + this.data.customerDetail.customerId,
    });
  },

  // 签约
  onJumpSign() {
    console.log('onJumpSign called, customerDetail:', this.data.customerDetail);
    const id = this.data.customerDetail.customerId;
    const tel = this.data.customerDetail.tel || '';
    if (!id) {
      wx.showToast({ title: '客户数据未加载', icon: 'none' });
      return;
    }
    wx.navigateTo({
      url: '/sub-pages/sales-section-sub/salesSection/singingInput/index?customerId=' + id + '&tel=' + tel,
      fail(err) {
        console.error('navigateTo failed:', err);
        wx.showToast({ title: '跳转失败', icon: 'none' });
      }
    });
  },

  // 删除（仅管理员可用）
  delete() {
    let left = this;
    wx.showModal({
      title: '提示',
      content: '确定删除这个客户吗？',
      success: function(res) {
        if (res.confirm) {
          left.getCustomerDelete(left.data.customerDetail.customerId);
        }
      },
      fail: function(err) {
        console.error('弹窗失败', err);
      }
    });
  },

  getCustomerDelete(customerId) {
    let data = {
      customerId: customerId
    };
    axios.get(api.customerTrackDelete, data).then(res => {
      if (res.data.code == 200) {
        wx.showToast({
          title: '删除成功',
          icon: 'none',
          duration: 2000
        });
        wx.navigateBack({
          delta: 1
        });
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: 'none',
          duration: 2000
        });
      }
    });
  },
});