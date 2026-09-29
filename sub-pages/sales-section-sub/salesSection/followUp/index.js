const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const {
  streamFollowUpAdvice,
  adviseFollowUp,
  supportsChunkedRequest,
  createAdvice,
  mergeAdviceSection,
  adviceFromResult,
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

    aiAdviceError: '',        // 非空即错误态
    aiAdvicePartial: false,   // 错误时是否已展示过部分结果（断流未完成）
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      listId: options.customerTagId,
      customerId: options.customerId,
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
    const patch = { followContent: value };
    // 输入变了，旧点评不再对应当前文字：作废在途请求并清空展示（窗口一并收起）
    if (this.data.aiAdviceStatus !== 'idle') {
      this.abortAdvice();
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

  /** 全屏窗口内的 catchtouchmove 占位，挡住穿透到页面滚动的触摸 */
  noop() {},

  /** 作废在途请求：切换内容、重新分析、离开页面时调用 */
  abortAdvice() {
    this.aiAdviceSeq = (this.aiAdviceSeq || 0) + 1;
    if (this.adviceTask && this.adviceTask.abort) {
      this.adviceTask.abort();
    }
    this.adviceTask = null;
  },

  runAiAdvice() {
    // 生成中：只把窗口重新展开，不重复提交，避免打断在途结果
    if (this.data.aiAdviceStatus === 'streaming') {
      this.setData({ aiAdvicePanelVisible: true });
      return;
    }
    const content = (this.data.followContent || '').trim();
    if (!content) {
      wx.showToast({ title: '请先填写跟进内容', icon: 'none', duration: 1600 });
      return;
    }
    // 内容没变且已有结果：直接展开看上次结果，不再调一次模型。
    // 改了文字会由 onFollowInput 重置回 idle，所以 done 一定对应当前文字
    if (this.data.aiAdviceStatus === 'done' && this.data.aiAdvice && this.data.aiAdvice.hasContent) {
      this.setData({ aiAdvicePanelVisible: true });
      return;
    }
    const now = Date.now();
    if (this.aiAdviceTappedAt && now - this.aiAdviceTappedAt < 600) return;  // 按钮防抖
    this.aiAdviceTappedAt = now;

    this.abortAdvice();          // 重新分析先中止上一条
    if (!supportsChunkedRequest()) {
      this.runAiAdviceSync(content);
      return;
    }

    const seq = this.aiAdviceSeq;
    const isCurrent = () => seq === this.aiAdviceSeq;
    this.setData({
      aiAdvicePanelVisible: true,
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
        this.setData({
          aiAdvice: adviceFromResult(data),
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

  /** 基础库不支持分块接收时退回同步接口，保证功能可用 */
  runAiAdviceSync(content) {
    const seq = this.aiAdviceSeq;
    const isCurrent = () => seq === this.aiAdviceSeq;
    this.setData({
      aiAdvicePanelVisible: true,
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
        this.setData({ aiAdvice: adviceFromResult(data), aiAdviceStatus: 'done', aiAdviceError: '' });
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

  /** 把润色后的内容填回跟进输入框（不新增事实，可直接保存） */
  applyPolishedContent() {
    const polished = this.data.aiAdvice && this.data.aiAdvice.polishedContent;
    if (!polished) return;
    this.setData({ followContent: polished });
    wx.showToast({ title: '已填入跟进内容', icon: 'none', duration: 1600 });
  },

  copyAdviceText(e) {
    const text = e.currentTarget.dataset.text;
    if (!text) return;
    wx.setClipboardData({
      data: text,
      success() {
        wx.showToast({ title: '话术已复制', icon: 'none', duration: 1600 });
      },
    });
  },

  formSubmit(e) {
    console.log("form发生了submit事件，携带数据为：", e.detail.value);
    let param = {
      followUpLog: e.detail.value.follow,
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
        setTimeout(() => {
          wx.navigateBack({
            delta: 1,
          });
        }, 2000);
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
  followedLogs(id) {
    //分页查询跟进记录列表
    wx.showLoading({
      title: "加载中",
    });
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
        wx.hideLoading();
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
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
