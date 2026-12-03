// packageA/sub-pages/sales-section-sub/salesSection/index.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');

let scrolling = false;

// ---- 工具函数 ----
/**
 * 统一的错误提示
 */
function showError(msg) {
  wx.showToast({ title: msg, icon: 'none', duration: 2000 });
}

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
 * 注意：这是「列表」用的，与客资 AI 分析无关（原先被放在 AI 段注释下，容易误认）。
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
 * 日期工具：将 Date 格式化为 YYYY-MM-DD
 */
function getDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 获取本月范围（月初至月末）{ start, end }
 */
function getMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { start: getDateStr(start), end: getDateStr(end) };
}

/**
 * 按自然月偏移，日期超出目标月份天数时收敛到月末
 * （如 5-31 往前 3 个月 = 2-28/29，而不是滚到 3 月）
 */
function shiftMonths(date, delta) {
  const d = new Date(date.getTime());
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + delta);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d;
}

/**
 * 获取最近三个月范围（今天往前推 3 个月 至 今天）{ start, end }
 * 「历史」tab 的默认查询区间
 */
function getLastThreeMonthsRange() {
  const now = new Date();
  return { start: getDateStr(shiftMonths(now, -3)), end: getDateStr(now) };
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

module.exports = {

  /**
   * 页面的初始数据
   */
  data: {
    isSalesRole: false,
    isAdmin: false,
    keyword: '',
    currentIndex: 0,
    intentLeve: '高意向',
    pageSize: 10,
    pageNum: 1,
    types: '',
    myPageList: [],
    userId: '',
    choiceIndex1: -1,
    nickname: '负责人',
    userPage: [],
    tagGroupList: [],   // 原 tagGroup 数据（避免与方法名冲突）
    queryPeriod: 0,
    newMonth: -1,
    year: '',
    leadStats: {},
    funnelPct: { total: 0, valid: 0, arrival: 0, deal: 0 },// 四宫格进度条占比，由 leadStats 算出
    getMyReminders: [],
    timeTabIndex: 1,
    timeTabList: [
      { month: -3, name: '今日' },
      { month: -1, name: '本月' },
      { month: 5, name: '历史' },
    ],
    monthStartDate: '',   // 「本月」实际覆盖的起止日期，展示用（与「历史」同一套日期行）
    monthEndDate: '',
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
    // 管理员（老板/超管）看的是分析类入口，口径与 TenantMenu 里的 isAdmin 一致
    const isAdmin = ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(roleCode);

    // 导出面板默认本月时间范围
    const monthRange = getMonthRange();
    // 「历史」tab 默认最近三个月
    const historyRange = getLastThreeMonthsRange();

    this.setData({
      statusBarHeight: sysInfo.statusBarHeight,
      navBarHeight,
      isSalesRole,
      isAdmin,
      'exportForm.createTimeStart': monthRange.start,
      'exportForm.createTimeEnd': monthRange.end,
      monthStartDate: monthRange.start,
      monthEndDate: monthRange.end,
      startDate: historyRange.start,
      endDate: historyRange.end,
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
   * 刷新日期和统计数据；列表刷新通过 EventChannel 精准触发
   */
  onShow() {
    const monthRange = getMonthRange();
    this.setData({ monthStartDate: monthRange.start, monthEndDate: monthRange.end });
    this.getmyStats();
    this.getnewLeadStats();
  },

  onHide() {},

  onUnload() {
    // 作废在途请求，避免页面销毁后回调仍触发 setData；内存缓存随页面释放
    this.aiSeq = (this.aiSeq || 0) + 1;
    this.aiCache = {};
    this.listRequest = null;
    this.statsRequest = null;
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
    if (!this.data.toLoad && this.data.types === 1) {
      this.setData({ pageNum: this.data.pageNum + 1 });
      this.getList();
    }
  },

  onShareAppMessage() {},

  // ---- UI 交互 ----
  timeTab(e) {
    const { index, month } = e.currentTarget.dataset;
    const monthRange = getMonthRange();
    this.setData({
      timeTabIndex: index,
      newMonth: month,
      pageNum: 1,
      monthStartDate: monthRange.start,
      monthEndDate: monthRange.end,
    });
    if (month == 5 && (!this.data.startDate || !this.data.endDate)) {
      const historyRange = getLastThreeMonthsRange();
      this.setData({ startDate: historyRange.start, endDate: historyRange.end });
    }
    // 顶部时间标签是列表与统计的唯一时间口径，三者一起刷新
    this.getnewLeadStats();
    this.getmyStats();
    this.getList();
  },
  bindStartDateChange(e) {
    this.setData({ startDate: e.detail.value, pageNum: 1 });
    this.getnewLeadStats();
    this.getmyStats();
    this.getList();
  },
  bindEndDateChange(e) {
    this.setData({ endDate: e.detail.value, pageNum: 1 });
    this.getnewLeadStats();
    this.getmyStats();
    this.getList();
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
        const leadStats = res.data.data || {};
        this.setData({
          leadStats,
          funnelPct: this.buildFunnelPct(leadStats),
        });
        wx.hideLoading();
      } else {
        showError(res.data.msg);
      }
    });
  },

  /**
   * 算四宫格里进度条的占比。四根条必须共用同一个基准（总客），
   * 「依次变短」才成立 —— 所以这里算的是占总客的比例，不是环比上一级。
   * 放在 JS 里算是因为要防除零、要取整，WXML 的 {{}} 做不了。
   */
  buildFunnelPct(stats = {}) {
    const base = Number(stats.totalLeads) || 0;
    const share = (value) => {
      if (!base) return 0;
      const v = Number(value) || 0;
      if (v <= 0) return 0;
      // 下限 2：占比再小也留一丝可见的条，否则末级永远是一条空槽
      return Math.max(2, Math.min(100, Math.round((v / base) * 100)));
    };
    return {
      total: base ? 100 : 0,
      valid: share(stats.validLeads),
      arrival: share(stats.arrivals),
      deal: share(stats.deals),
    };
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
      pageNum: 1,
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

  /**
   * 列表 / 统计共用的时间条件，口径来自顶部「线索数据」的时间标签。
   * 列表不再单独维护时间筛选，避免上下两块对不上。
   *   本月 → timeCycle=month；历史 → 不传（后端返回全部）；
   *   今日 / 自定义区间 → createTimeStart、createTimeEnd
   */
  buildTimeParams() {
    const { timeTabIndex, newMonth, startDate, endDate } = this.data;

    // 自定义起止日期（顶部「历史」标签下的日期选择器）
    if (timeTabIndex == 2) {
      const params = {};
      if (startDate) params.createTimeStart = startDate + ' 00:00:00';
      if (endDate)   params.createTimeEnd   = endDate + ' 23:59:59';
      return params;
    }

    if (newMonth == -3) {          // 今日
      const today = getDateStr(new Date());
      return {
        createTimeStart: today + ' 00:00:00',
        createTimeEnd:   today + ' 23:59:59',
      };
    }
    if (newMonth == -1) {          // 本月
      return { timeCycle: 'month' };
    }
    return {};                     // 历史：不传时间条件
  },

  getList() {
    const request = this.listRequest = {};
    this.setData({ toLoad: true });

    const { pageSize, pageNum, userId, intentLeve, isSalesRole, keyword, remindIndex } = this.data;
    const data = { pageSize, pageNum, ...this.buildTimeParams() };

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
    return axios.get(apiUrl, data).then(res => {
      if (this.listRequest !== request) return;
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
        });
      } else {
        showError(res.data.msg);
      }
    }).catch(() => {
      // 请求层负责提示网络错误。
    }).finally(() => {
      if (this.listRequest === request) this.setData({ toLoad: false });
    });
  },

  /** 我的客户统计 */
  getmyStats() {
    const request = this.statsRequest = {};
    return axios.get(api.myStats, this.buildTimeParams()).then(res => {
      if (this.statsRequest !== request) return;
      if (res.data.code == 200) {
        this.setData({ myStats: res.data.data });
      } else {
        showError(res.data.msg);
      }
    }).catch(() => {
      // 请求层负责提示网络错误。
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

  tag(e) {
    const { name, num, id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/classifyTag/index?name=${name}&num=${num}&id=${id}` });
  },

  archived() {
    wx.navigateTo({ url: '/sub-pages/guest-capital-sub/customerArchive/index' });
  },

  // 管理员专属入口，落点与 pages/dataAnalysis/index 的两张分析卡一致
  employeeAnalysis() {
    wx.navigateTo({ url: '/sub-pages/analysis-sub/employeeAnalysis/index' });
  },

  channelAnalysis() {
    wx.navigateTo({ url: '/sub-pages/analysis-sub/channelAnalys/index' });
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
      events: { refresh: () => { this.setData({ pageNum: 1 }); this.getList(); } },
    });
  },

  /** 卡片「AI 分析」：进写跟进页并直接定位到 AI 点评输入区 */
  onAiAnalysis(e) {
    const { customerId, intentLeve, tagId } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/followUp/index?customerId=${customerId}&intentLeve=${intentLeve}&customerTagId=${tagId}&scrollToAi=1`,
      events: { refresh: () => { this.setData({ pageNum: 1 }); this.getList(); } },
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
};
