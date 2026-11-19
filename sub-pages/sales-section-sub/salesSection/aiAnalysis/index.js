// 客资 AI 分析：复用「客资管理」的列表逻辑，仅展示客资列表
const baseConfig = require('../index.page.js');

Page({
  ...baseConfig,

  data: {
    ...baseConfig.data,
    // 不带时间条件，展示全部客资（newMonth=5 时 buildTimeParams 返回空）
    newMonth: 5,
    // 自定义导航高度（状态栏 + 标题行），头部筛选据此吸顶
    navTotalHeight: 0,
    // 首次加载前不展示空态
    toLoad: true,
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    const navTotalHeight = (sysInfo.statusBarHeight || 0) + 44;

    const roleCode = wx.getStorageSync('roleCode');
    const isSalesRole = roleCode === 'SALES';
    const isAdmin = ['ADMIN', 'APP_SUPER_ADMIN', 'BOSS'].includes(roleCode);

    this.setData({
      statusBarHeight: sysInfo.statusBarHeight,
      navTotalHeight,
      isSalesRole,
      isAdmin,
    });

    // 与客资管理保持同一套 AI 分析状态
    this.aiCache = {};
    this.aiSeq = 0;

    this.getuserPage();
    this.getmyStats();
    this.getList();
  },

  onShow() {
    this.getmyStats();
  },
});
