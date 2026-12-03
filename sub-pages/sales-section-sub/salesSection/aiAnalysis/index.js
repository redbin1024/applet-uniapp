// 客资 AI 分析：复用「客资管理」的列表逻辑，仅展示客资列表
const baseConfig = require('../index.page.js');

Page({
  ...baseConfig,

  data: {
    ...baseConfig.data,
    selectedMonth: '',
    currentMonth: '',
    // 自定义导航高度（状态栏 + 标题行），头部筛选据此吸顶
    navTotalHeight: 0,
    // 首次加载前不展示空态
    toLoad: true,
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    const navTotalHeight = (sysInfo.statusBarHeight || 0) + 44;

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const roleCode = wx.getStorageSync('roleCode');
    const isSalesRole = roleCode === 'SALES';
    const isAdmin = ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(roleCode);

    this.setData({
      statusBarHeight: sysInfo.statusBarHeight,
      navTotalHeight,
      isSalesRole,
      isAdmin,
      currentMonth,
      selectedMonth: currentMonth,
    });

    // 与客资管理保持同一套 AI 分析状态
    this.aiCache = {};
    this.aiSeq = 0;

    this.getuserPage();
    this.getList();
  },

  onShow() {
    this.getmyStats();
  },

  changeMonth(e) {
    const selectedMonth = e.detail.value;
    if (typeof selectedMonth !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth) ||
        selectedMonth > this.data.currentMonth || selectedMonth === this.data.selectedMonth) return;

    const [year, month] = selectedMonth.split('-').map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    const isCurrentMonth = selectedMonth === this.data.currentMonth;
    // 客资管理通过 timeTabIndex 区分本月与指定日期区间。
    this.setData({
      selectedMonth,
      timeTabIndex: isCurrentMonth ? 1 : 2,
      newMonth: isCurrentMonth ? -1 : 5,
      startDate: `${selectedMonth}-01`,
      endDate: `${selectedMonth}-${lastDay}`,
      pageNum: 1,
      myPageList: [],
      myStats: {},
      types: '',
    });
    this.getList();
    this.getmyStats();
  },
});
