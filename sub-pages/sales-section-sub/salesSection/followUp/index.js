const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const {
  streamFollowUpAdvice,
  adviseFollowUp,
  streamFollowUpExpertAdvice,
  adviseFollowUpExpert,
  supportsChunkedRequest,
  createAdvice,
  mergeAdviceSection,
  adviceFromResult,
  MAX_CONTENT_CHARS,
  ERROR_KIND,
} = require('../../../../services/customerFollowUpAdvice.js');
const App = getApp();

/** 思考过程只作过程提示，模型可能连续输出数千字：只保留尾部，避免撑破固定高度的卡片 */
const THINKING_TAIL_LIMIT = 200;

/** 错误文案：业务失败原样展示后端 msg，其余给可操作提示 */
function resolveAdviceErrorMessage(error) {
  if (!error) return '请稍后重试';
  if (error.kind === ERROR_KIND.AUTH) return '登录已过期，请重新登录';
  return error.message || '请稍后重试';
}

/** 用单条跟进的专家报告展示本次客户信息梳理和可执行建议。 */
function followUpInsightsFromResult(data) {
  const report = adviceFromResult(data);
  const gaps = report.gaps.map(gap => gap.point).filter(Boolean);
  const customerAnalysis = [
    report.polishedContent,
    gaps.length ? '待补充的信息：' + gaps.join('、') : '',
  ].filter(Boolean).join('\n\n');
  const expertAdvice = report.suggestions.map(item => [item.title, item.action].filter(Boolean).join('：'));
  if (!expertAdvice.length) {
    report.talkTracks.forEach(item => {
      if (item.content) expertAdvice.push(item.content);
    });
  }
  return { customerAnalysis, expertAdvice: expertAdvice.join('\n\n') };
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

    // ---- 与跟进点评一起展示的客资分析与专家建议 ----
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
    // 分析类请求一律每次重新生成，不做结果复用，只保留「作废在途请求」的代际号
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
    // 草稿变化时清掉对应的点评，历史记录分析不受草稿影响。
    if (this.data.aiAdviceSource === 'draft' && this.data.aiAdviceStatus !== 'idle') {
      this.resetAiPanel({ followContent: value });
      return;
    }
    this.setData({ followContent: value });
  },

  /** 关闭即结束本次分析，再次打开时重新生成 */
  closeAiPanel() {
    this.resetAiPanel();
  },

  /**
   * 原生 page-container 拦到返回（右滑 / 安卓物理键 / 左上角返回）时触发。
   * 此时小程序已把容器的 show 置为 false，这里把窗口状态同步收起来，
   * 否则数据仍是 true，下次点「AI 点评」setData 值没变、窗口就弹不出来了。
   */
  onAiAdviceBackClose() {
    if (this.data.aiAdvicePanelVisible) {
      this.closeAiPanel();
    }
  },

  /** 清空点评与客资分析，并让旧请求的回调失效 */
  resetAiPanel(patch = {}) {
    this.abortAdvice();
    this.abortCustomerAnalysis();
    this.aiAdviceRequestContent = '';
    this.aiAdviceTapKey = '';
    this.aiAdviceTappedAt = 0;
    this.setData({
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
      aiCustomerAnalysis: '',
      aiExpertAdvice: '',
      aiCustomerStatus: 'idle',
      aiCustomerError: '',
      ...patch,
    });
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

  /** 按本次传入的跟进文字生成客资分析和专家建议。 */
  loadCustomerAnalysis(content) {
    this.abortCustomerAnalysis();
    this.setData({
      aiCustomerAnalysis: '',
      aiExpertAdvice: '',
      aiCustomerError: '',
      aiCustomerStatus: 'streaming',
    });

    const seq = this.aiCustomerSeq;
    const isCurrent = () => seq === this.aiCustomerSeq;
    const fail = error => {
      if (!isCurrent()) return;
      this.customerTask = null;
      this.setData({
        aiCustomerStatus: 'error',
        aiCustomerError: (error && error.message) || '客资分析暂时不可用',
      });
    };

    const finish = data => {
      if (!isCurrent()) return;
      this.customerTask = null;
      const { customerAnalysis, expertAdvice } = followUpInsightsFromResult(data);
      if (!customerAnalysis && !expertAdvice) {
        fail(new Error('本次未生成可展示的分析内容'));
        return;
      }

      this.setData({
        aiCustomerAnalysis: customerAnalysis,
        aiExpertAdvice: expertAdvice,
        aiCustomerStatus: 'done',
      });
    };

    if (!supportsChunkedRequest()) {
      adviseFollowUpExpert(content).then(finish).catch(fail);
      return;
    }

    this.customerTask = streamFollowUpExpertAdvice({
      content,
      onResult: finish,
      onError: fail,
    });
  },

  /** 客资分析失败后手动重试 */
  retryCustomerAnalysis() {
    if (this.data.aiAdvicePanelVisible && this.aiAdviceRequestContent) {
      this.loadCustomerAnalysis(this.aiAdviceRequestContent);
    }
  },

  /** 草稿「AI 点评」入口 */
  runAiAdvice() {
    const content = (this.data.followContent || '').trim();
    if (!content) {
      wx.showToast({ title: '请先填写跟进内容', icon: 'none', duration: 1600 });
      return;
    }
    if (this.shouldThrottleAdviceTap('draft')) return;   // 按钮防抖
    this.submitAdvice(content, { source: 'draft', recordIndex: -1, context: '' });
  },

  /**
   * 历史跟进记录「AI 分析」入口。
   * 每条记录各自独立：同一时间只保留一份在途请求，切换记录会中止上一条；
   * 每次点击都重新分析，不复用上一次的结果。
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
    if (this.shouldThrottleAdviceTap('record:' + index)) return;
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

  /** 草稿和历史记录共用点评流程，同时请求客资分析与专家建议 */
  submitAdvice(content, meta) {
    this.abortAdvice();
    this.aiAdviceRequestContent = content;
    this.loadCustomerAnalysis(content);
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
    if (!supportsChunkedRequest()) {
      this.runAdviceSync(content, meta);
      return;
    }

    const seq = this.aiAdviceSeq;
    const isCurrent = () => seq === this.aiAdviceSeq;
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

  /** 基础库不支持分块接收时退回同步接口，保证功能可用 */
  runAdviceSync(content, meta) {
    const seq = this.aiAdviceSeq;
    const isCurrent = () => seq === this.aiAdviceSeq;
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
    const patch = { pageNum: 1 };
    if (this.data.followContent === submittedContent) {
      patch.followContent = '';
    }
    this.resetAiPanel(patch);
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
