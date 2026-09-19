// packageA/sub-pages/sales-section-sub/salesSection/index.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const { analyzeCustomer, ERROR_KIND } = require('../../../services/customerAiAnalysis.js');

let scrolling = false;

// ---- 工具函数 ----
/**
 * 统一的错误提示
 */
function showError(msg) {
  wx.showToast({ title: msg, icon: 'none', duration: 2000 });
}

/**
 * 日期工具：将 Date 格式化为 YYYY-MM-DD
 */
function getDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 获取本月范围 { start, end }
 */
function getMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = now;
  return { start: getDateStr(start), end: getDateStr(end) };
}

/**
 * 获取本周范围（周一到今天）{ start, end }
 */
function getWeekRange() {
  const now = new Date();
  const day = now.getDay() || 7;  // 周日转为 7
  const start = new Date(now);
  start.setDate(now.getDate() - day + 1);
  return { start: getDateStr(start), end: getDateStr(now) };
}

/**
 * 获取当日范围 { start, end }
 */
function getDayRange() {
  const today = getDateStr(new Date());
  return { start: today, end: today };
}

// ---- 客资 AI 分析：常量与纯函数 ----

/** 前端内存复用窗口，与后端缓存窗口保持一致 */
const AI_REUSE_MS = 10 * 60 * 1000;

/**
 * 空值兜底。后端既可能返回 JS 的 null，也可能返回字符串 "null"，
 * WXML 会把后者原样渲染出来，卡片上就会出现 "null"。
 */
function safeText(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  return (text === 'null' || text === 'undefined') ? '' : text;
}

/**
 * 列表项展示字段归一化。在数据层做掉，WXML 里就不用堆三元表达式。
 * 刻意不动 customerId —— 长整型必须保持原样。
 */
function normalizeCustomerDisplay(item) {
  item.name = safeText(item.name) || '未命名客户';
  item.tel = safeText(item.tel);
  item.followerName = safeText(item.followerName);
  item.intentLeve = safeText(item.intentLeve);
  item.createTime = safeText(item.createTime);
  item.dueDate = safeText(item.dueDate);
  return item;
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
 */
function normalizeAiResult(raw) {
  const data = raw || {};
  const profile = data.profile || {};
  const recommendations = Array.isArray(data.recommendations) ? data.recommendations : [];
  const talkTracks = Array.isArray(data.talkTracks) ? data.talkTracks : [];

  return {
    customerName: String(data.customerName || '').trim(),
    followUpCount: Number(data.followUpCount) || 0,
    analyzedAtShort: formatAnalyzedAt(data.analyzedAt),
    summary: String(profile.summary || '').trim() || '现有信息不足，建议先补充客户需求。',
    intentLevel: String(profile.intentLevel || '').trim() || '意向未知',
    intentClass: intentClassOf(profile.intentLevel),
    salesStage: String(profile.salesStage || '').trim() || '阶段待判断',
    tags: toStrArray(profile.tags),
    keyNeeds: toStrArray(profile.keyNeeds),
    objections: toStrArray(profile.objections),
    recommendations: recommendations.map((it, index) => {
      const meta = priorityMetaOf(it && it.priority);
      return {
        index: index + 1,
        title: String((it && it.title) || '').trim() || '跟进建议',
        reason: String((it && it.reason) || '').trim(),
        action: String((it && it.action) || '').trim() || '建议结合实际情况确认下一步。',
        priorityLabel: meta.label,
        priorityClass: meta.cls,
      };
    }),
    talkTracks: talkTracks.map(it => ({
      scenario: String((it && it.scenario) || '').trim() || '沟通话术',
      objective: String((it && it.objective) || '').trim(),
      content: String((it && it.content) || '').trim() || '暂无话术内容',
    })),
    riskAlerts: toStrArray(data.riskAlerts),
    nextFollowUpTiming: String(data.nextFollowUpTiming || '').trim(),
    basisStatement: String(data.basisStatement || '').trim(),
  };
}

Page({

  /**
   * 页面的初始数据
   */
  data: {
    isSalesRole: false,
    keyword: '',
    currentIndex: 0,
    intentLeve: '高意向',
    downList: [
      { name: '本月', timeCycle: 'month' },
      { name: '自定义', timeCycle: 'custom' },
    ],
    listStartDate: '',
    listEndDate: '',
    timeCycle: 'month',
    pageSize: 10,
    pageNum: 1,
    types: '',
    myPageList: [],
    userId: '',
    choiceIndex1: -1,
    choiceIndex2: -1,
    nickname: '负责人',
    userPage: [],
    tagGroupList: [],   // 原 tagGroup 数据（避免与方法名冲突）
    queryPeriod: 0,
    newMonth: -1,
    year: '',
    leadStats: {},
    getMyReminders: [],
    timeTabIndex: 1,
    timeTabList: [
      { month: -3, name: '今日' },
      { month: -1, name: '本月' },
      { month: 5, name: '自定义' },
    ],
    showTag: false,
    startDate: '',
    endDate: '',
    tabList: [
      { name: '高意向', activeColor: '#3F6FFF' },
      { name: '中意向', activeColor: '#F84343' },
      { name: '低意向', activeColor: '#0BBD71' },
      { name: '全部',   activeColor: '#aaaaaa' },
    ],
    myStats: {},
    statusBarHeight: 0,
    navBarHeight: 44,
    remindList: ['全部', '已提醒', '未提醒'],
    remindIndex: 0,
    searchName: '',
    // ---- 导出面板 ----
    exportPanelVisible: false,
    exportLoading: false,
    exportFollowerIndex: 0,
    exportFollowerList: [{ name: '不限', userId: '' }],
    exportDateShortcut: '本月',   // '当日' | '本周' | '本月' | ''（自定义）
    exportForm: {
      followerId: '',
      intentLeve: '',
      createTimeStart: '',   // onLoad 时初始化为本月
      createTimeEnd: '',
      isValid: '',
      isContract: '',
    },
    // ---- 客资 AI 分析抽屉 ----
    aiPanelVisible: false,
    aiLoading: false,
    aiError: '',          // 非空即错误态
    aiResult: null,       // 归一化后的报告，null 表示尚未拿到结果
    aiTab: 'advice',      // 'advice' | 'profile' | 'talk'
    aiCustomerId: '',     // 字符串！绝不被后端返回值覆盖
    aiCustomerName: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    let navBarHeight = 44;
    try {
      const menuButtonInfo = wx.getMenuButtonBoundingClientRect();
      navBarHeight = menuButtonInfo.height + (menuButtonInfo.top - sysInfo.statusBarHeight) * 2;
    } catch (err) {}

    const roleCode = wx.getStorageSync('roleCode');
    const isSalesRole = roleCode === 'SALES';

    // 导出面板默认本月时间范围
    const monthRange = getMonthRange();

    this.setData({
      statusBarHeight: sysInfo.statusBarHeight,
      navBarHeight,
      isSalesRole,
      'exportForm.createTimeStart': monthRange.start,
      'exportForm.createTimeEnd': monthRange.end,
      listStartDate: monthRange.start,
      listEndDate: monthRange.end,
    });

    // 客资 AI 分析：内存缓存 + 请求代际号（均不进 data）
    this.aiCache = {};   // { [customerId字符串]: { result, fetchedAt } }
    this.aiSeq = 0;      // 递增作废在途响应，避免切客资后旧结果写入新面板

    this.getMyReminders();
    this.getnewLeadStats();
    this.fetchTagGroup();
    this.getuserPage();
    this.getList();
  },

  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   * 仅刷新统计数据；列表刷新通过 EventChannel 精准触发
   */
  onShow() {
    this.getmyStats();
    this.getnewLeadStats();
  },

  onHide() {},

  onUnload() {
    // 作废在途请求，避免页面销毁后回调仍触发 setData；内存缓存随页面释放
    this.aiSeq = (this.aiSeq || 0) + 1;
    this.aiCache = {};
  },
  onPullDownRefresh() {},

  onPageScroll(e) {
    if (scrolling) return;
    scrolling = true;
    setTimeout(() => {
      scrolling = false;
      this.setData({
        bgColor: e.scrollTop > 0 ? '#ffffff' : '',
        wzColor: e.scrollTop > 0 ? 'black' : '',
      });
    }, 300);
  },

  /**
   * 页面上拉触底
   */
  onReachBottom() {
    // types == 1 表示上次返回了满页数据，可继续加载
    if (this.data.types === 1) {
      this.setData({ pageNum: this.data.pageNum + 1 });
      this.getList();
    }
  },

  onShareAppMessage() {},

  // ---- UI 交互 ----
  timeTab(e) {
    const { index, month } = e.currentTarget.dataset;
    this.setData({ timeTabIndex: index, newMonth: month });
    if (month == 5) {
      if (!this.data.startDate || !this.data.endDate) {
        const today = getDateStr(new Date());
        this.setData({ startDate: today, endDate: today });
      }
    }
    this.getnewLeadStats();
  },
  bindStartDateChange(e) {
    this.setData({ startDate: e.detail.value });
    this.getnewLeadStats();
  },
  bindEndDateChange(e) {
    this.setData({ endDate: e.detail.value });
    this.getnewLeadStats();
  },

  unfold() {
    this.setData({ showTag: !this.data.showTag });
  },

  // ---- 数据请求 ----
  getMyReminders() {
    axios.get(api.notification).then(res => {
      if (res.data.code == 200) {
        this.setData({ getMyReminders: res.data.data });
        wx.hideLoading();
      } else {
        showError(res.data.msg);
      }
    });
  },

  /**
   * 客户线索统计
   * newMonth: -1 本月  -2 历史  -3 当天  其余为具体月份数字
   */
  getnewLeadStats() {
    const { newMonth, year, timeTabIndex, startDate, endDate } = this.data;
    const data = {};

    if (timeTabIndex == 2) {
      data.queryPeriod = 5;
      data.startDate = startDate ? startDate + ' 00:00:00' : undefined;
      data.endDate = endDate ? endDate + ' 23:59:59' : undefined;
    } else {
      // 快捷标签映射
      const periodMap = { '-3': 2, '-1': 0, '-2': 1 };
      if (periodMap[newMonth] !== undefined) {
        data.queryPeriod = periodMap[newMonth];
      } else {
        // 具体月份（Picker 选中）
        data.queryPeriod = 1;
        data.year = newMonth == 1 ? year - 1 : year;
        data.month = newMonth == 1 ? 12 : newMonth - 1;
      }
    }

    axios.get(api.leadStats, data).then(res => {
      if (res.data.code == 200) {
        this.setData({ leadStats: res.data.data });
        wx.hideLoading();
      } else {
        showError(res.data.msg);
      }
    });
  },



  /** 标签分类统计（原方法名 tagGroup 与数据字段冲突，改为 fetchTagGroup） */
  fetchTagGroup() {
    axios.get(api.tagGroup, { queryPeriod: 1 }).then(res => {
      if (res.data.code == 200) {
        this.setData({ tagGroupList: res.data.data });
      } else {
        showError(res.data.msg);
      }
    });
  },

  bindPickerChange4(e) {
    const value = e.detail.value;
    const user = this.data.userPage[value];
    this.setData({
      userId: user.userId,
      choiceIndex1: value,
      nickname: user.name,
    });
    this.getList();
  },

  /** 分页查询销售员列表，同时构建导出用下拉选项 */
  getuserPage() {
    axios.get(api.salesOptions).then(res => {
      if (res.data.code == 200) {
        const list = res.data.data || [];
        // 在列表头部插入「不限」选项，供导出业务员 picker 使用
        this.setData({
          userPage: list,
          exportFollowerList: [{ name: '不限', userId: '' }, ...list],
        });
        wx.hideLoading();
      } else {
        showError(res.data.msg);
      }
    });
  },

  getList() {
    this.setData({ toLoad: true });

    const { pageSize, pageNum, timeCycle, userId, intentLeve, isSalesRole, keyword, remindIndex } = this.data;
    const data = { pageSize, pageNum };

    if (timeCycle) {
      if (timeCycle === 'custom') {
        if (this.data.listStartDate) data.createTimeStart = this.data.listStartDate + ' 00:00:00';
        if (this.data.listEndDate)   data.createTimeEnd   = this.data.listEndDate + ' 23:59:59';
      } else {
        data.timeCycle = timeCycle;
      }
    }
    if (userId)                    data.followerId = userId;
    if (intentLeve !== '全部')     data.intentLeve = intentLeve;
    if (keyword)                   data.name = keyword;

    // SALES 角色专用参数
    if (isSalesRole) {
      const remindMap = { '1': true, '2': false };
      const reminderStatus = remindMap[String(remindIndex)];
      if (reminderStatus !== undefined) data.reminderStatus = reminderStatus;
    }

    const apiUrl = isSalesRole ? api.myPage : api.allPage;
    axios.get(apiUrl, data).then(res => {
      if (res.data.code == 200) {
        const rows = res.data.rows;
        rows.forEach(item => {
          item.check = false;
          normalizeCustomerDisplay(item);
        });

        const base = pageNum === 1 ? [] : this.data.myPageList;
        this.setData({
          myPageList: base.concat(rows),
          types: rows.length === pageSize ? 1 : 2,
          toLoad: false,
        });
      } else {
        showError(res.data.msg);
      }
    });
  },

  bindPickerChange5(e) {
    const value = e.detail.value;
    const { timeCycle } = this.data.downList[value];
    this.setData({ timeCycle, choiceIndex2: value, pageNum: 1 });
    this.getList();
    this.getmyStats();
  },

  bindListStartDateChange(e) {
    this.setData({ listStartDate: e.detail.value, pageNum: 1 });
    this.getList();
  },

  bindListEndDateChange(e) {
    this.setData({ listEndDate: e.detail.value, pageNum: 1 });
    this.getList();
  },

  /** 我的客户统计 */
  getmyStats() {
    const data = {};
    if (this.data.timeCycle && this.data.timeCycle !== 'custom') {
      data.timeCycle = this.data.timeCycle;
    }

    axios.get(api.myStats, data).then(res => {
      if (res.data.code == 200) {
        this.setData({ myStats: res.data.data });
      } else {
        showError(res.data.msg);
      }
    });
  },

  /** 用户点击 Tab */
  titleClick(e) {
    const { index, intentleve } = e.currentTarget.dataset;
    this.setData({ pageNum: 1, currentIndex: index, intentLeve: intentleve });
    this.getList();
  },

  popUpShow(e) {
    const customerId = e.currentTarget.dataset.customerid;
    wx.navigateTo({
      url: '/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=' + customerId,
    });
  },

  mkList() {
    const { newMonth, year } = this.data;
    wx.navigateTo({ url: `/sub-pages/guest-capital-sub/mkList/mkList?newMonth=${newMonth}&year=${year}&customerType=0` });
  },

  effective() {
    const { newMonth, year } = this.data;
    wx.navigateTo({ url: `/sub-pages/guest-capital-sub/effective/effective?newMonth=${newMonth}&year=${year}` });
  },

  reachtheStore() {
    const { newMonth, year } = this.data;
    wx.navigateTo({ url: `/sub-pages/guest-capital-sub/ddList/ddList?newMonth=${newMonth}&year=${year}` });
  },

  transaction() {
    const { newMonth, year } = this.data;
    wx.navigateTo({ url: `/sub-pages/guest-capital-sub/transaction/transaction?newMonth=${newMonth}&year=${year}` });
  },

  highSeas() {
    if (this.data.isSalesRole) {
      wx.navigateTo({
        url: '/sub-pages/sales-section-sub/salesSection/addCustom/index',
        events: {
          refresh: () => {
            this.setData({ pageNum: 1 });
            this.getList();
          },
        },
      });
    } else {
      wx.navigateTo({ url: '/pages/clientList/list/list' });
    }
  },

  highSeas1() {
    if (this.data.isSalesRole) {
      wx.navigateTo({ url: '/sub-pages/sales-section-sub/salesSection/orderManage/index' });
    } else {
      wx.navigateTo({ url: '/sub-pages/guest-capital-sub/signContract/signContract' });
    }
  },

  inform() {
    wx.navigateTo({ url: '/sub-pages/guest-capital-sub/inform/inform' });
  },

  followup() {
    const { newMonth, year } = this.data;
    let startTime = '';
    let endTime = '';
    if (newMonth == -3) {
      const range = getDayRange();
      startTime = range.start;
      endTime = range.end;
    } else if (newMonth == -1) {
      const range = getMonthRange();
      startTime = range.start;
      endTime = range.end;
    } else if (newMonth != -2 && newMonth !== '') {
      const m = String(newMonth).padStart(2, '0');
      startTime = `${year}-${m}-01`;
      const lastDay = new Date(year, newMonth, 0).getDate();
      endTime = `${year}-${m}-${String(lastDay).padStart(2, '0')}`;
    }

    const params = `?startTime=${startTime}&endTime=${endTime}`;
    const url = this.data.isSalesRole 
      ? `/pages/clientFollowups/index${params}` 
      : `/pages/clientFollowup/index${params}`;
    wx.navigateTo({ url });
  },

  tag(e) {
    const { name, num, id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/classifyTag/index?name=${name}&num=${num}&id=${id}` });
  },

  archived() {
    wx.navigateTo({ url: '/sub-pages/guest-capital-sub/customerArchive/index' });
  },
  
  trajectoryList() {
    wx.navigateTo({ url: '/sub-pages/sales-section-sub/salesSection/trajectoryList/index' });
  },

  onJumpTrajectory(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/trajectoryDetail/index?customerId=${id}`
    });
  },

  // ========== SALES 专用方法 ==========
  onItemTap(e) {
    const id = e.currentTarget.dataset.id || e.currentTarget.dataset.customerid;
    if (this.data.isSalesRole) {
      wx.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=${id}` });
    } else {
      wx.navigateTo({ url: `/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=${id}` });
    }
  },

  onJumpClue(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=${id}` });
  },

  sendBack(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确认退回公海？',
      success: (res) => {
        if (!res.confirm) return;
        axios.post(api.refundSeas, { customerId: id }).then(res => {
          if (res.data.code == 200) {
            wx.showToast({ title: '已退回公海', icon: 'success' });
            this.setData({ pageNum: 1 });
            this.getList();
          } else {
            wx.showToast({ title: res.data.msg, icon: 'none' });
          }
        });
      },
    });
  },

  onJumpChexk(e) {
    const { index, id } = e.currentTarget.dataset;
    const customerId = e.currentTarget.dataset.customerid;

    if (index == 1) {
      if (this.data.isSalesRole) {
        wx.requestSubscribeMessage({
          tmplIds: [wx.getStorageSync('tmplIds') || 'WRSJ6awVT1nZQINDmDgy2IyECMOFHpdqEi9NJNU0PnI'],
          success() {},
          fail(res) { console.log(res); },
        });
        wx.navigateTo({ url: `/sub-pages/sales-section-sub/salesSection/remind/index?reminderId=${id}&customerId=${customerId}` });
      } else {
        wx.navigateTo({ url: `/sub-pages/guest-capital-sub/remind/remind?reminderId=${id}&customerId=${customerId}` });
      }
    } else if (index == 2) {
      wx.navigateTo({ url: `/sub-pages/guest-capital-sub/clientDetails/clientDetails?customerId=${id}` });
    }
  },

  onClick(e) {
    const item = e.currentTarget.dataset.item;
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${item.customerId}&intentLeve=${item.intentLeve}&customerTagId=${item.customerTagId}`,
    });
  },

  phoneCall(e) {
    const tel = e.currentTarget.dataset.tel;
    if (!tel) {
      wx.showToast({ title: '暂无联系方式', icon: 'none' });
      return;
    }
    wx.makePhoneCall({ phoneNumber: String(tel) });
  },

  bindInput(e) {
    this.setData({ searchName: e.detail.value, keyword: e.detail.value, pageNum: 1 });
    this.getList();
  },

  bindPickerChange(e) {
    this.setData({ remindIndex: e.detail.value, pageNum: 1 });
    this.getList();
    this.getmyStats();
  },

  // ========== 客资 AI 分析 ==========
  /**
   * 两处入口共用：销售角色的操作行 + 非销售角色的底部按钮
   */
  onAiAnalysis(e) {
    const customerId = toIdString(e.currentTarget.dataset.id);
    if (!customerId) return;
    const customerName = e.currentTarget.dataset.name || '';

    // 同一客资且面板已开：只保证可见，不重复发请求
    if (this.data.aiPanelVisible && this.data.aiCustomerId === customerId) return;

    this.aiSeq = (this.aiSeq || 0) + 1;   // 切客资，作废在途响应
    this.setData({
      aiPanelVisible: true,
      aiTab: 'advice',
      aiCustomerId: customerId,
      aiCustomerName: customerName,
      aiError: '',
      aiResult: null,
      aiLoading: false,
    });
    this.loadAiAnalysis(customerId, false);
  },

  closeAiPanel() {
    // 不清结果、不清缓存：重开同一客资可瞬时复原
    this.setData({ aiPanelVisible: false });
  },

  switchAiTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab && tab !== this.data.aiTab) {
      this.setData({ aiTab: tab });
    }
  },

  /**
   * @param {string} customerId 字符串 ID
   * @param {boolean} force 为 true 时绕过前端内存复用，重新拉取（后端会重读资料）
   */
  loadAiAnalysis(customerId, force) {
    const key = toIdString(customerId);
    if (!key) return;
    if (this.data.aiLoading) return;   // 防重复点击

    if (!force) {
      const cached = this.aiCache && this.aiCache[key];
      if (cached && Date.now() - cached.fetchedAt < AI_REUSE_MS) {
        this.setData({ aiResult: cached.result, aiError: '', aiLoading: false });
        return;
      }
    }

    const seq = this.aiSeq;
    // 刷新时保留旧报告继续可读，只在按钮上体现「分析中…」；
    // 首次请求无旧报告，走全屏加载态
    this.setData({ aiLoading: true, aiError: '' });

    analyzeCustomer(key)
      .then(data => {
        if (seq !== this.aiSeq) return;   // 已切客资，丢弃
        const result = normalizeAiResult(data);
        this.aiCache = this.aiCache || {};
        this.aiCache[key] = { result, fetchedAt: Date.now() };
        this.setData({ aiLoading: false, aiError: '', aiResult: result });
      })
      .catch(error => {
        if (seq !== this.aiSeq) return;
        // 失败不展示成功报告（含客资不存在、无权访问、重复提交、模型不可用）。
        // 同时丢弃该客资的缓存，否则关掉重开会"复活"上一次的旧报告
        if (this.aiCache) delete this.aiCache[key];
        this.setData({
          aiLoading: false,
          aiResult: null,
          aiError: resolveAiErrorMessage(error),
        });
      });
  },

  /**
   * 「刷新分析」与错误态「重试」共用：强制重读，不做自动重试
   */
  refreshAiAnalysis() {
    const customerId = this.data.aiCustomerId;
    if (!customerId || this.data.aiLoading) return;
    this.loadAiAnalysis(customerId, true);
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

  /** 遮罩与面板的 catchtouchmove，阻止背景列表滚动穿透 */
  noop() {},

  // ========== 导出客资 ==========
  openExportPanel() {
    this.setData({ exportPanelVisible: true });
  },

  closeExportPanel() {
    this.setData({ exportPanelVisible: false });
  },

  resetExportForm() {
    this.setData({
      exportFollowerIndex: 0,
      exportDateShortcut: '本月',
      exportForm: {
        followerId: '',
        intentLeve: '',
        createTimeStart: getMonthRange().start,
        createTimeEnd: getMonthRange().end,
        isValid: '',
        isContract: '',
      },
    });
  },

  setExportFollower(e) {
    const index = e.detail.value;
    const item = this.data.exportFollowerList[index];
    this.setData({
      exportFollowerIndex: index,
      'exportForm.followerId': item.userId || '',
    });
  },

  setExportIntent(e) {
    this.setData({ 'exportForm.intentLeve': e.currentTarget.dataset.val });
  },

  setExportIsValid(e) {
    this.setData({ 'exportForm.isValid': e.currentTarget.dataset.val });
  },

  setExportIsContract(e) {
    this.setData({ 'exportForm.isContract': e.currentTarget.dataset.val });
  },

  setExportDateStart(e) {
    // 手动选日期时清除快捷标记
    this.setData({ 'exportForm.createTimeStart': e.detail.value, exportDateShortcut: '' });
  },

  setExportDateEnd(e) {
    this.setData({ 'exportForm.createTimeEnd': e.detail.value, exportDateShortcut: '' });
  },

  /**
   * 快捷日期选择：当日 / 本周 / 本月
   */
  setExportDateShortcut(e) {
    const label = e.currentTarget.dataset.label;
    let range;
    if (label === '当日')      range = getDayRange();
    else if (label === '本周') range = getWeekRange();
    else                         range = getMonthRange();
    this.setData({
      exportDateShortcut: label,
      'exportForm.createTimeStart': range.start,
      'exportForm.createTimeEnd': range.end,
    });
  },

  /**
   * 确认导出
   * 接口：POST /mp/customer_track/export
   * 参数以 query string 拼接在 URL 上（后端 Spring Boot 约定）
   * 响应体为 Excel 二进制流（arraybuffer）
   * 流程：wx.request(arraybuffer) → writeFile → openDocument
   */
  doExport() {
    if (this.data.exportLoading) return;
    this.setData({ exportLoading: true });

    const { followerId, intentLeve, createTimeStart, createTimeEnd, isValid, isContract } = this.data.exportForm;

    // 构建 query string（仅传有值的参数）
    const params = {};
    if (followerId)        params.followerId = followerId;
    if (intentLeve)        params.intentLeve = intentLeve;
    if (createTimeStart)   params.createTimeStart = createTimeStart;
    if (createTimeEnd)     params.createTimeEnd   = createTimeEnd;
    if (isValid !== '')    params.isValid = isValid;
    if (isContract !== '') params.isContract = isContract;

    const queryStr = Object.keys(params)
      .map(k => `${k}=${encodeURIComponent(params[k])}`)
      .join('&');
    const url = api.customerTrackExport + (queryStr ? '?' + queryStr : '');

    const token = wx.getStorageSync('token');
    wx.request({
      url,
      method: 'POST',
      responseType: 'arraybuffer',   // 接收二进制流
      header: {
        'Authorization': token ? 'Bearer ' + token : '',
        'Clientid': '428a8310cd442757ae699df5d894f051',
        'content-language': 'zh_CN',
        'content-type': 'application/json',
      },
      success: (res) => {
        if (res.statusCode !== 200) {
          // 尝试解析是否为 JSON 错误信息
          try {
            const decoder = new TextDecoder('utf-8');
            const text = decoder.decode(new Uint8Array(res.data));
            const json = JSON.parse(text);
            showError(json.msg || '导出失败，请重试');
          } catch {
            showError('导出失败，请重试');
          }
          this.setData({ exportLoading: false });
          return;
        }

        // 将 arraybuffer 写入临时文件
        const fs = wx.getFileSystemManager();
        const filePath = `${wx.env.USER_DATA_PATH}/export_customer_${Date.now()}.xlsx`;
        fs.writeFile({
          filePath,
          data: res.data,
          encoding: 'binary',
          success: () => {
            wx.openDocument({
              filePath,
              fileType: 'xlsx',
              showMenu: true,
              success: () => {
                wx.showToast({ title: '导出成功', icon: 'success' });
              },
              fail: () => {
                // 部分机型 openDocument 不支持 xlsx，提示用户在文件管理中查看
                wx.showModal({
                  title: '文件已生成',
                  content: '请在手机「文件」或「文件管理」App 中打开导出的 Excel 文件',
                  showCancel: false,
                });
              },
            });
          },
          fail: (err) => {
            console.error('写入临时文件失败', err);
            showError('文件写入失败，请重试');
          },
          complete: () => {
            this.setData({ exportLoading: false, exportPanelVisible: false });
          },
        });
      },
      fail: () => {
        showError('网络异常，导出失败');
        this.setData({ exportLoading: false });
      },
    });
  },
});
