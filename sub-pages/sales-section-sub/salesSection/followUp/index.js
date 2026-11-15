const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const {
  streamFollowUpAdvice,
  adviseFollowUp,
  supportsChunkedRequest,
  createAdvice,
  mergeAdviceSection,
  adviceFromResult,
  MAX_CONTENT_CHARS,
  ERROR_KIND,
} = require('../../../../services/customerFollowUpAdvice.js');
const {
  streamAnalyzeCustomer,
  analyzeCustomer,
} = require('../../../../services/customerAiAnalysis.js');
const App = getApp();

/** 思考过程只作过程提示，模型可能连续输出数千字：只保留尾部，避免撑破固定高度的卡片 */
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
    addTag:false,
    tagName:'',
    numberIndex:-1,
    arrivedAtStoreNumber:'',
    numberList:[
      {
        name:'第一次到店',
      },
      {
        name:'第二次到店',
      },
      {
        name:'第三次到店',
      },
      {
        name:'第四次到店',
      },
      {
        name:'第五次到店',
      },
    ],
    isToStore:'',
    validIndex:-1,
    validList:["有效","无效","不变更"],
    reachIndex:-1,
    reachList:[
      {
        name:'是',
        index:1
      },
      {
        name:'否',
        index:0
      }
    ],
    intentionList: ["高意向", "中意向", "低意向"],
    intentionActive: 0,
    listId: 0,
    labelList: [],
    recoverList:[],//收回
    followList: [],
    listIndex: 0,
    isExpant: true,
    //步骤条数据
    stepList: [
      {
        title: "主题",
        text: "这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录",
      },
      {
        title: "主题",
        text: "这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录这是一条跟进记录",
      },
      {
        title: "主题",
        text: "这是一条跟进记条跟进记录这是一条跟",
      },
    ],
    followData: {},
    pageSize: 10,
    pageNum: 1,
    types: "",
    customerId: 0,
    capsuleTop: "", //胶囊距离屏幕顶部的距离
    capsuleHeight: "", //胶囊高度
    navbarHeight: "", //导航栏高度
    // ---- 写跟进 AI 点评 ----
    followContent: '',        // textarea 受控值，AI 点评的输入
    aiAdvicePanelVisible: false, // 全屏点评窗口是否展开
    aiAdviceStatus: 'idle',   // 'idle' | 'streaming' | 'done' | 'error'
    aiAdvice: null,           // 归一化后的点评结果，section 事件增量合并
    aiAdviceThinking: '',     // 思考片段，只保留尾部 THINKING_TAIL_LIMIT 个字符（不进结果）
    aiAdviceThinkingTrimmed: false, // 思考片段是否已被截断（截断时前缀省略号）

    // 当前点评的是哪份文字：'draft' 写跟进草稿 / 'record' 某条历史跟进
    aiAdviceSource: 'draft',
    aiAdviceRecordIndex: -1,  // 历史记录在 stepList 中的下标，草稿为 -1
    aiAdviceContext: '',      // 窗口副标题，记录点评时显示日期

    aiAdviceError: '',        // 非空即错误态
    aiAdvicePartial: false,   // 错误时是否已展示过部分结果（断流未完成）

    // ---- 客资分析 + 小叮当专家建议：与上面的点评同时展示，走客资分析接口 ----
    aiCustomerAnalysis: '',   // 客资分析正文
    aiExpertAdvice: '',       // 小叮当专家建议正文
    aiCustomerStatus: 'idle', // 'idle' | 'streaming' | 'done' | 'error'
    aiCustomerError: '',      // 客资分析失败原因（按后端 msg 展示）

    // 全屏窗口是自绘的固定层，要盖住状态栏，头部得自己让开状态栏和右上角胶囊
    aiHeaderTop: 44,          // px，头部内容顶部偏移
    aiCapsuleReserve: 100,    // px，头部右侧给胶囊让出的宽度
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 点评结果缓存，避免同一段文字被重复分析：
    // 历史记录按 stepList 下标存，草稿按当前文字校验（改字即失效）
    this.recordAdviceCache = {};
    this.draftAdviceCache = null;
    // 客资分析 / 专家建议按客资缓存，同一页面内不重复请求
    this.aiCustomerCache = null;
    this.aiCustomerSeq = 0;
    // 从客资卡片「AI 分析」进入时带 scrollToAi=1，首屏渲染后定位到写跟进输入区
    this.scrollToAiEntry = options.scrollToAi === '1';

    // AI 窗口铺满整屏，头部要让开状态栏与右上角胶囊（与首页小叮当同一套算法）
    let aiHeaderTop = 44;
    let aiCapsuleReserve = 100;
    try {
      const sysInfo = wx.getSystemInfoSync();
      aiHeaderTop = (sysInfo.statusBarHeight || 24) + 4;
      const capsule = wx.getMenuButtonBoundingClientRect();
      if (capsule && capsule.bottom) {
        aiHeaderTop = capsule.top;
        aiCapsuleReserve = sysInfo.windowWidth - capsule.left + 16;
      }
    } catch (err) {}

    this.setData({
      listId: options.customerTagId,
      customerId: options.customerId,
      aiHeaderTop,
      aiCapsuleReserve,
    });
    this.data.intentionList.map((item, index) => {
      if (item == options.intentLeve) {
        this.setData({
          intentionActive: index,
        });
      }
    });
    this.getTags();
    this.followedLogs(options.customerId);
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    if (this.scrollToAiEntry) {
      // 标签和跟进历史是异步渲染的，会改变页面高度和卡片位置：
      // 先滚一次保证进入动画结束时已在目标区，数据回来后由 scheduleScrollToAdviceInput 再校正
      this.aiScrollUntil = Date.now() + 3000;
      this.scheduleScrollToAdviceInput();
    }
  },

  /**
   * 防抖重排滚动：每次数据回来都重新计时，最后一次才落地。
   * 只从进入页面的 3 秒窗口内响应，避免之后新增标签等操作把页面拽走
   */
  scheduleScrollToAdviceInput() {
    if (!this.scrollToAiEntry) return;
    if (!this.aiScrollUntil || Date.now() > this.aiScrollUntil) return;
    if (this.aiScrollTimer) clearTimeout(this.aiScrollTimer);
    this.aiScrollTimer = setTimeout(() => {
      this.aiScrollTimer = null;
      this.scrollToAdviceInput();
    }, 150);
  },

  /** 滚到写跟进输入区：AI 点评入口和 textarea 在同一张卡片里 */
  scrollToAdviceInput() {
    const query = wx.createSelectorQuery();
    query.select('#follow-input-card').boundingClientRect();
    query.selectViewport().scrollOffset();
    query.exec((res) => {
      const rect = res && res[0];
      const viewport = res && res[1];
      if (!rect || !viewport) return;
      // 留 24px 呼吸位，卡片标题不会被系统状态栏贴住
      wx.pageScrollTo({
        scrollTop: Math.max(0, viewport.scrollTop + rect.top - 24),
        duration: 300,
      });
    });
  },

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
    this.abortAdvice();
    this.abortCustomerAnalysis();
    if (this.aiScrollTimer) clearTimeout(this.aiScrollTimer);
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
  onClickEx(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      isExpant: !id,
      
    });
    if(id){
      this.setData({
        labelList:this.data.recoverList
      })
    }else{
      this.setData({
        labelList:this.data.followList
      })
    }
  },
  onClicknumber(e){
    let name = e.currentTarget.dataset.name;
    let id = e.currentTarget.dataset.id;
    this.setData({
      arrivedAtStoreNumber: name,
      numberIndex: id,
    });
  },
  onClickValid(e){
    let id = e.currentTarget.dataset.id;
    this.setData({
      validIndex: id,
    });
  },
  onClickReach(e){
    let id = e.currentTarget.dataset.id;
    let index = e.currentTarget.dataset.index;
    this.setData({
      reachIndex: id,
      isToStore:index
    });
  },
  onClickLevel(e) {
    let id = e.currentTarget.dataset.id;
    this.setData({
      intentionActive: id,
    });
  },

  // ========== 写跟进 AI 点评（流式） ==========
  onFollowInput(e) {
    const value = e.detail.value;
    if (value === this.data.followContent) return;
    this.draftAdviceCache = null;   // 文字变了，草稿点评缓存随即失效
    const patch = { followContent: value };
    // 只有当前展示的是「草稿点评」时才需要作废：输入变了，旧点评不再对应当前文字。
    // 历史记录点评与 textarea 无关，改文字不影响它，保留下来可继续查看
    if (this.data.aiAdviceSource === 'draft' && this.data.aiAdviceStatus !== 'idle') {
      this.abortAdvice();
      this.aiAdviceContent = '';
      patch.aiAdvicePanelVisible = false;
      patch.aiAdviceStatus = 'idle';
      patch.aiAdvice = null;
      patch.aiAdviceThinking = '';
      patch.aiAdviceThinkingTrimmed = false;
      patch.aiAdviceError = '';
      patch.aiAdvicePartial = false;
    }
    this.setData(patch);
  },

  /** 收起全屏点评窗口：不中止在途生成，点「AI 点评」可随时展开回来看 */
  closeAiPanel() {
    this.setData({ aiAdvicePanelVisible: false });
  },

  /**
   * 原生 page-container 拦到返回（右滑 / 安卓物理键 / 左上角返回）时触发。
   * 此时小程序已把容器的 show 置为 false，这里把窗口状态同步收起来，
   * 否则数据仍是 true，下次点「AI 点评」setData 值没变、窗口就弹不出来了。
   */
  onAiAdviceBackClose() {
    if (this.data.aiAdvicePanelVisible) {
      this.setData({ aiAdvicePanelVisible: false });
    }
  },

  /** 作废在途请求：切换内容、重新分析、离开页面时调用 */
  abortAdvice() {
    this.aiAdviceSeq = (this.aiAdviceSeq || 0) + 1;
    if (this.adviceTask && this.adviceTask.abort) {
      this.adviceTask.abort();
    }
    this.adviceTask = null;
  },

  /** 作废在途的客资分析请求 */
  abortCustomerAnalysis() {
    this.aiCustomerSeq = (this.aiCustomerSeq || 0) + 1;
    if (this.customerTask && this.customerTask.abort) this.customerTask.abort();
    this.customerTask = null;
  },

  /**
   * 加载客资分析 + 小叮当专家建议（客资级接口）。
   * 与跟进点评同时展示；失败时只隐藏这两段，不影响点评窗口。
   */
  loadCustomerAnalysis() {
    const customerId = String(this.data.customerId || '');
    if (!customerId) return;

    // 同一客资已拿到结果：直接复用
    const cache = this.aiCustomerCache;
    if (cache && cache.customerId === customerId) {
      this.setData({
        aiCustomerAnalysis: cache.customerAnalysis || '',
        aiExpertAdvice: cache.expertAdvice || '',
        aiCustomerStatus: 'done',
      });
      return;
    }
    // 同一客资正在生成：不重复发请求
    if (this.data.aiCustomerStatus === 'streaming') return;

    this.abortCustomerAnalysis();
    const seq = this.aiCustomerSeq;
    const isCurrent = () => seq === this.aiCustomerSeq;
    console.log('[客资分析] 发起请求', customerId);
    this.setData({ aiCustomerAnalysis: '', aiExpertAdvice: '', aiCustomerError: '', aiCustomerStatus: 'streaming' });

    const applyField = (field, value) => {
      if (field === 'customerAnalysis') {
        this.setData({ aiCustomerAnalysis: String(value || '').trim() });
      } else if (field === 'expertAdvice') {
        this.setData({ aiExpertAdvice: String(value || '').trim() });
      }
    };
    const finish = data => {
      const customerAnalysis = String((data && data.customerAnalysis) || '').trim();
      const expertAdvice = String((data && data.expertAdvice) || '').trim();
      this.aiCustomerCache = { customerId, customerAnalysis, expertAdvice };
      this.setData({
        aiCustomerAnalysis: customerAnalysis,
        aiExpertAdvice: expertAdvice,
        aiCustomerStatus: 'done',
      });
    };

    if (!supportsChunkedRequest()) {
      analyzeCustomer(customerId)
        .then(data => {
          if (!isCurrent()) return;
          console.log('[客资分析] 同步结果', data);
          finish(data);
        })
        .catch(error => {
          if (!isCurrent()) return;
          console.warn('[客资分析] 生成失败', error && error.kind, error && error.message, error);
          this.setData({
            aiCustomerStatus: 'error',
            aiCustomerError: (error && error.message) || '客资分析暂时不可用',
          });
        });
      return;
    }

    this.customerTask = streamAnalyzeCustomer(customerId, {
      onSection: (field, value) => {
        if (!isCurrent()) return;
        console.log('[客资分析] 增量字段', field, value);
        applyField(field, value);
      },
      onResult: data => {
        if (!isCurrent()) return;
        console.log('[客资分析] 完整结果', data);
        this.customerTask = null;
        finish(data);
      },
      onError: error => {
        if (!isCurrent()) return;
        console.warn('[客资分析] 生成失败', error && error.kind, error && error.message, error);
        this.customerTask = null;
        this.setData({
          aiCustomerStatus: 'error',
          aiCustomerError: (error && error.message) || '客资分析暂时不可用',
        });
      },
    });
  },

  /** 客资分析失败后手动重试 */
  retryCustomerAnalysis() {
    this.loadCustomerAnalysis();
  },

  /** 草稿「AI 点评」入口 */
  runAiAdvice() {
    const content = (this.data.followContent || '').trim();
    // 当前展示的就是草稿点评：生成中或已有结果都只把窗口重新展开，不重复提交
    if (this.data.aiAdviceSource === 'draft') {
      if (this.data.aiAdviceStatus === 'streaming') {
        this.setData({ aiAdvicePanelVisible: true });
        return;
      }
      // 结果必须对应当前文字：改过字就重新分析，
      // 所以这里不能只看 status==='done'
      if (
        this.data.aiAdviceStatus === 'done'
        && this.data.aiAdvice
        && this.data.aiAdvice.hasContent
        && this.aiAdviceContent === content
      ) {
        this.setData({ aiAdvicePanelVisible: true });
        return;
      }
    }
    if (!content) {
      wx.showToast({ title: '请先填写跟进内容', icon: 'none', duration: 1600 });
      return;
    }
    // 客资分析与专家建议同屏展示：打开面板时并行加载
    this.loadCustomerAnalysis();
    // 当前展示的是某条记录的点评，但这段草稿之前分析过：直接展示草稿的旧结果
    const draftCache = this.draftAdviceCache;
    if (draftCache && draftCache.content === content && draftCache.advice && draftCache.advice.hasContent) {
      this.abortAdvice();
      this.aiAdviceContent = content;
      this.setData({
        aiAdvicePanelVisible: true,
        aiAdviceSource: 'draft',
        aiAdviceRecordIndex: -1,
        aiAdviceContext: '',
        aiAdviceStatus: 'done',
        aiAdvice: draftCache.advice,
        aiAdviceThinking: '',
        aiAdviceThinkingTrimmed: false,
        aiAdviceError: '',
        aiAdvicePartial: false,
      });
      return;
    }
    if (this.shouldThrottleAdviceTap('draft')) return;   // 按钮防抖
    this.submitAdvice(content, { source: 'draft', recordIndex: -1, context: '' });
  },

  /**
   * 历史跟进记录「AI 分析」入口。
   * 每条记录各自独立：同一时间只保留一份在途请求，切换记录会中止上一条；
   * 已出结果的记录会缓存，再次点击直接展示，不重复调模型。
   */
  runRecordAdvice(e) {
    const index = Number(e.currentTarget.dataset.index);
    const record = this.data.stepList[index];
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
    const context = this.recordAdviceContext(record);
    // 客资分析与专家建议同屏展示：打开面板时并行加载
    this.loadCustomerAnalysis();

    // 同一条记录正在生成：只把窗口重新展开
    if (
      this.data.aiAdviceSource === 'record'
      && this.data.aiAdviceRecordIndex === index
      && this.data.aiAdviceStatus === 'streaming'
    ) {
      this.setData({ aiAdvicePanelVisible: true });
      return;
    }
    if (this.shouldThrottleAdviceTap('record:' + index)) return;

    const cached = this.recordAdviceCache && this.recordAdviceCache[index];
    if (cached && cached.content === content && cached.advice && cached.advice.hasContent) {
      this.abortAdvice();   // 收起别的在途请求，直接展示缓存结果
      this.aiAdviceContent = content;
      this.setData({
        aiAdvicePanelVisible: true,
        aiAdviceSource: 'record',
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
    this.submitAdvice(content, { source: 'record', recordIndex: index, context });
  },

  /** 窗口内「重试 / 重新分析」：按当前来源重新提交，不复用已完成结果 */
  retryAdvice() {
    if (this.data.aiAdviceSource === 'record') {
      const index = this.data.aiAdviceRecordIndex;
      const record = this.data.stepList[index];
      const content = ((record && record.notes) || '').trim();
      if (!content) {
        wx.showToast({ title: '这条记录没有跟进内容', icon: 'none', duration: 1600 });
        return;
      }
      if (this.recordAdviceCache) delete this.recordAdviceCache[index];  // 丢弃上次结果
      this.submitAdvice(content, {
        source: 'record',
        recordIndex: index,
        context: this.recordAdviceContext(record),
      });
      return;
    }
    const content = (this.data.followContent || '').trim();
    if (!content) {
      wx.showToast({ title: '请先填写跟进内容', icon: 'none', duration: 1600 });
      return;
    }
    this.submitAdvice(content, { source: 'draft', recordIndex: -1, context: '' });
  },

  /** 窗口副标题：让用户知道这条点评对应哪天的记录 */
  recordAdviceContext(record) {
    const date = record && record.followUpDate ? String(record.followUpDate).trim() : '';
    return date ? date + ' 的跟进记录' : '历史跟进记录';
  },

  /** 同一个入口 600ms 内重复点击直接忽略；草稿与各条记录之间互不影响 */
  shouldThrottleAdviceTap(key) {
    const now = Date.now();
    const throttled = this.aiAdviceTapKey === key
      && this.aiAdviceTappedAt
      && now - this.aiAdviceTappedAt < 600;
    this.aiAdviceTapKey = key;
    this.aiAdviceTappedAt = now;
    return throttled;
  },

  /** 统一提交流程：草稿点评和历史记录点评共用，meta 记录来源用于缓存与窗口标题 */
  submitAdvice(content, meta) {
    this.abortAdvice();          // 重新分析先中止上一条
    this.loadCustomerAnalysis();     // 客资分析与点评并行展示
    this.aiAdviceContent = content;
    if (!supportsChunkedRequest()) {
      this.runAdviceSync(content, meta);
      return;
    }

    const seq = this.aiAdviceSeq;
    const isCurrent = () => seq === this.aiAdviceSeq;
    this.setData({
      aiAdvicePanelVisible: true,
      aiAdviceSource: meta.source,
      aiAdviceRecordIndex: meta.recordIndex,
      aiAdviceContext: meta.context || '',
      aiAdviceStatus: 'streaming',
      aiAdvice: createAdvice(),
      aiAdviceThinking: '',
      aiAdviceThinkingTrimmed: false,
      aiAdviceError: '',
      aiAdvicePartial: false,
    });

    console.log('[跟进AI点评] 发起请求', {
      source: meta.source,
      recordIndex: meta.recordIndex,
      content,
    });
    this.adviceTask = streamFollowUpAdvice({
      content,
      onStart: data => {
        if (!isCurrent()) return;
        console.log('[跟进AI点评] 开始', data);
      },
      onThinking: text => {
        if (!isCurrent()) return;
        const merged = this.data.aiAdviceThinking + text;
        const patch = { aiAdviceThinking: merged.slice(-THINKING_TAIL_LIMIT) };
        if (merged.length > THINKING_TAIL_LIMIT) patch.aiAdviceThinkingTrimmed = true;
        this.setData(patch);
      },
      onSection: (field, value) => {
        if (!isCurrent()) return;
        console.log('[跟进AI点评] 增量字段', field, value);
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
        console.log('[跟进AI点评] 完整结果', data);
        this.adviceTask = null;
        const advice = adviceFromResult(data);
        this.cacheAdviceResult(meta, content, advice);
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
        console.warn('[跟进AI点评] 生成失败', error && error.kind, error && error.message, error);
        this.handleAdviceError(error);
      },
    });
  },

  /** 缓存点评结果：记录按下标存，草稿按文字校验（改字由 onFollowInput 失效） */
  cacheAdviceResult(meta, content, advice) {
    if (!meta || !advice || !advice.hasContent) return;   // 空结果不缓存，允许下次重试
    if (meta.source === 'record') {
      if (meta.recordIndex < 0) return;
      if (!this.recordAdviceCache) this.recordAdviceCache = {};
      this.recordAdviceCache[meta.recordIndex] = { content, advice };
      return;
    }
    this.draftAdviceCache = { content, advice };
  },

  /** 基础库不支持分块接收时退回同步接口，保证功能可用 */
  runAdviceSync(content, meta) {
    const seq = this.aiAdviceSeq;
    const isCurrent = () => seq === this.aiAdviceSeq;
    this.setData({
      aiAdvicePanelVisible: true,
      aiAdviceSource: meta.source,
      aiAdviceRecordIndex: meta.recordIndex,
      aiAdviceContext: meta.context || '',
      aiAdviceStatus: 'streaming',
      aiAdvice: createAdvice(),
      aiAdviceThinking: '',
      aiAdviceThinkingTrimmed: false,
      aiAdviceError: '',
      aiAdvicePartial: false,
    });
    console.log('[跟进AI点评] 发起同步请求', {
      source: meta.source,
      recordIndex: meta.recordIndex,
      content,
    });
    adviseFollowUp(content)
      .then(data => {
        if (!isCurrent()) return;
        console.log('[跟进AI点评] 同步结果', data);
        const advice = adviceFromResult(data);
        this.cacheAdviceResult(meta, content, advice);
        this.setData({ aiAdvice: advice, aiAdviceStatus: 'done', aiAdviceError: '' });
      })
      .catch(error => {
        if (!isCurrent()) return;
        console.warn('[跟进AI点评] 生成失败', error && error.kind, error && error.message, error);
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

  /**
   * 提交成功后留在本页：清空草稿与点评态，并作废记录缓存（列表马上会重建）。
   * 只清「刚提交的那段文字」：请求在途期间用户可能又输入了新内容，不能覆盖
   */
  resetAfterSubmit(submittedContent) {
    this.abortAdvice();
    this.recordAdviceCache = {};
    this.draftAdviceCache = null;
    this.aiAdviceContent = '';
    const patch = {
      pageNum: 1,
      aiAdvicePanelVisible: false,
      aiAdviceStatus: 'idle',
      aiAdvice: null,
      aiAdviceThinking: '',
      aiAdviceThinkingTrimmed: false,
      aiAdviceSource: 'draft',
      aiAdviceRecordIndex: -1,
      aiAdviceContext: '',
      aiAdviceError: '',
      aiAdvicePartial: false,
    };
    if (this.data.followContent === submittedContent) {
      patch.followContent = '';
    }
    this.setData(patch);
  },

  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
    const submittedContent = e.detail.value.follow;
    let param = {
      followUpLog: submittedContent,
      intentLeve: this.data.intentionList[this.data.intentionActive],
      customerId: this.data.customerId,
      customerTagId: this.data.listId,
      isToStore:this.data.isToStore,
      isValid:
        this.data.validIndex == 0
          ? true
          : this.data.validIndex == 1
          ? false
          : null,
    };
    if(this.data.isToStore==1){
      param.arrivedAtStoreNumber=this.data.arrivedAtStoreNumber
    }
    axios.post(api.customerOperate, param).then((res) => {
      if (res.data.code == 200) {
        wx.showToast({
          title: "提交成功",
          icon: "success",
          duration: 2000,
        });
        // 留在本页继续跟进：清空输入与 AI 状态，再重新拉一次跟进历史
        this.resetAfterSubmit(submittedContent);
        this.followedLogs(this.data.customerId, true);   // 静默刷新，保住"提交成功"提示
      } else {
        wx.showToast({
          title: `${res.data.msg}`,
          icon: "none",
          duration: 2000,
        });
      }
    });
  },
  getTags() {
    axios
      .get(api.tagsList)
      .then((res) => {
        if (res.data.code == 200) {
          res.data.data.map((item, index) => {
            if (item.id == this.data.listId) {
              this.setData({
                listIndex: index,
              });
            }
          });
          this.setData({
            labelList: res.data.data.slice(0,5),
            followList: res.data.data.slice(0,5),
            recoverList:res.data.data
          });
          this.scheduleScrollToAdviceInput();   // 标签区渲染后重新定位
        }
      })
      .catch((error) => {});
  },
  onClickLabel(e) {
    let item = e.currentTarget.dataset.item;
    this.setData({
      listIndex: e.currentTarget.dataset.index,
      listId: item.id,
    });
  },
  followedLogs(id, silent) {
    //分页查询跟进记录列表
    if (!silent) {
      wx.showLoading({
        title: "加载中",
      });
    }
    let _this = this;
    let data = {
      pageSize: _this.data.pageSize,
      pageNum: _this.data.pageNum,
      customerId: id,
    };
    axios.get(api.followedLogs, data).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.rows;
        let types = data.length == 10 ? 1 : 2;
        let dtnow;
        if (_this.data.pageNum == 1) {
          dtnow = [];
        } else {
          dtnow = _this.data.stepList;
        }
        data.forEach((item) => {
          item.check = false;
        });
        _this.setData({
          stepList: dtnow.concat(data),
          types: types,
        });
        if (!silent) wx.hideLoading();
        this.scheduleScrollToAdviceInput();   // 列表渲染后重新定位
      } else {
        if (!silent) wx.hideLoading();
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
    })
    .catch(() => {
      // 非 200 等异常不会走 then，loading 必须在这里收掉
      if (!silent) wx.hideLoading();
      wx.showToast({
        title: '跟进记录加载失败，请稍后重试',
        icon: 'none',
        duration: 2000,
      });
    });
  },
  addTag(){
    this.setData({
      addTag:!this.data.addTag
    })
  },
  onInput(e){
   let tagName=e.detail.value
   this.setData({
    tagName:tagName
   })
  },
  confirmAddTag(){
    //新增标签
    let left=this
    if(left.data.tagName==''){
      wx.showToast({
        title:  '请填写标签',
        icon: 'none',
        duration: 2000//持续的时间
      })
      return
    }
    let data={
      tagName:left.data.tagName,
    }
    axios.put(api.customerTagSave,data).then(res => {
      if(res.data.code==200){
        wx.showToast({
          title:  '新增成功',
          icon: 'none',
          duration: 2000//持续的时间
        })
        left.getTags()
        left.setData({
          tagName:'',
          addTag:!left.data.addTag
        })
          }else{
            wx.showToast({
              title:  res.data.msg,
              icon: 'none',
              duration: 2000//持续的时间
            })
          }
    })
  }
});
