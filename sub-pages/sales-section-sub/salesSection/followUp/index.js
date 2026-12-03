const recordExpertBehavior = require('../../../../services/recordExpertBehavior');
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const { followUpSaveFields } = require('../../../../services/customerFollowUpAdvice');
const App = getApp();

Page({
  behaviors: [recordExpertBehavior],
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
    intentionActive: -1,
    listId: 0,
    labelList: [],
    recoverList:[],//收回
    followList: [],
    listIndex: 0,
    isExpant: true,
    stepList: [],
    historyTotal: 0,
    historyLoading: false,
    followData: {},
    pageSize: 10,
    pageNum: 0,
    types: "",
    customerId: 0,
    capsuleTop: "", //胶囊距离屏幕顶部的距离
    capsuleHeight: "", //胶囊高度
    navbarHeight: "", //导航栏高度
    followContent: '',
    issueSummary: '',
    savingFollowUp: false,
    // 全屏窗口是自绘的固定层，要盖住状态栏，头部得自己让开状态栏和右上角胶囊
    aiHeaderTop: 44,          // px，头部内容顶部偏移
    aiCapsuleReserve: 100,    // px，头部右侧给胶囊让出的宽度
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options = {}) {
    this.updateFollowUpAiPermission();
    // 分析类请求一律每次重新生成，不做结果复用，只保留「作废在途请求」的代际号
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
      listId: options.customerTagId || '',
      customerId: options.customerId || '',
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
    this.followedLogs(options.customerId, 1);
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
  onHide() { this.cancelQueuedFollowUpAnalysis(); },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    this.abortFollowUpAnalysis();
    if (this.aiScrollTimer) clearTimeout(this.aiScrollTimer);
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    if (this.data.followUpPanelVisible || this.data.stepList.length >= this.data.historyTotal) return;
    this.followedLogs(this.data.customerId, this.data.pageNum + 1);
  },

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

  onFollowInput(event) {
    this.cancelQueuedFollowUpAnalysis();
    if (this.data.followUpPanelVisible) this.closeFollowUpPanel();
    this.setData({ followContent: event.detail.value });
  },

  onFollowSummaryInput(event) {
    this.cancelQueuedFollowUpAnalysis();
    if (this.data.followUpPanelVisible) this.closeFollowUpPanel();
    this.setData({ issueSummary: event.detail.value });
  },

  analyzeCompletedDraft() {
    if (!this.data.followUpAiEnabled || this.data.followUpPanelVisible || this.data.savingFollowUp) return;
    this.queueFollowUpAnalysis(() => this.startDraftAnalysis({ automatic: true }));
  },

  onAnalyzeDraft() {
    this.cancelQueuedFollowUpAnalysis();
    this.startDraftAnalysis();
  },

  startDraftAnalysis({ automatic = false } = {}) {
    const { followContent, issueSummary, customerId, followUpPanelVisible, savingFollowUp } = this.data;
    if (followUpPanelVisible || savingFollowUp) return;
    const checked = followUpSaveFields(followContent, issueSummary);
    if (!checked.ok) {
      if (!automatic) wx.showToast({ title: checked.message, icon: 'none' });
      return;
    }
    const { followUpLog: content, issueSummary: summary } = checked.body;
    const key = JSON.stringify([customerId, content, summary]);
    if (automatic && this.lastAnalyzedDraft === key) return;
    if (this.openFollowUpAnalysis({ content, issueSummary: summary })) this.lastAnalyzedDraft = key;
  },

  runRecordAdvice(event) {
    this.cancelQueuedFollowUpAnalysis();
    const record = this.data.stepList[Number(event.currentTarget.dataset.index)];
    if (record) this.openFollowUpAnalysis({ content: record.notes, issueSummary: record.issueSummary,
      context: record.followUpDate || '历史跟进记录' });
  },

  async formSubmit() {
    this.cancelQueuedFollowUpAnalysis();
    if (this.data.savingFollowUp) return;
    if (!this.data.customerId) { wx.showToast({ title: '缺少客资标识', icon: 'none' }); return; }
    const original = this.data.followContent;
    const summary = this.data.issueSummary;
    const checked = followUpSaveFields(original, summary);
    if (!checked.ok) { wx.showToast({ title: checked.message, icon: 'none' }); return; }
    const param = {
      ...checked.body,
      customerId: this.data.customerId,
    };
    const intentLeve = this.data.intentionList[this.data.intentionActive];
    if (intentLeve) param.intentLeve = intentLeve;
    if (this.data.listId) param.customerTagId = this.data.listId;
    if (this.data.isToStore !== '') param.isToStore = this.data.isToStore;
    const validIndex = Number(this.data.validIndex);
    if (validIndex === 0 || validIndex === 1) param.isValid = validIndex === 0;
    if (this.data.isToStore == 1) param.arrivedAtStoreNumber = this.data.arrivedAtStoreNumber;
    this.setData({ savingFollowUp: true });
    try {
      const { data } = await axios.request(api.customerOperate, param, 'json', 'POST', {}, { rejectAuthFailure: true });
      if (data.code !== 200 || data.data !== true) throw new Error(data.msg || '保存失败，请重试');
      this.closeFollowUpPanel();
      this.setData({ pageNum: 0, ...(this.data.followContent === original && this.data.issueSummary === summary ? { followContent: '', issueSummary: '' } : {}) });
      this.getOpenerEventChannel?.()?.emit('refresh');
      wx.showToast({ title: '保存成功', icon: 'success' });
      wx.navigateBack({ delta: 1, fail: () => this.followedLogs(param.customerId, 1) });
    } catch (error) {
      wx.showToast({ title: error?.data?.msg || error?.message || '保存失败，请重试', icon: 'none' });
    } finally {
      this.setData({ savingFollowUp: false });
    }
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
  async followedLogs(customerId, pageNum) {
    if (this.data.historyLoading || !customerId) return;
    this.setData({ historyLoading: true });
    try {
      const { data } = await axios.get(api.followedLogs, { customerId, pageNum, pageSize: this.data.pageSize });
      if (data.code !== 200) throw new Error(data.msg || '跟进记录加载失败');
      if (this.data.customerId !== customerId) return;
      const rows = Array.isArray(data.rows) ? data.rows : [];
      this.setData({
        pageNum,
        stepList: pageNum === 1 ? rows : this.data.stepList.concat(rows),
        historyTotal: Number(data.total) || 0,
      });
      this.scheduleScrollToAdviceInput();
    } catch (error) {
      if (this.data.customerId === customerId) wx.showToast({ title: error?.message || '跟进记录加载失败', icon: 'none' });
    } finally {
      this.setData({ historyLoading: false });
    }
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
