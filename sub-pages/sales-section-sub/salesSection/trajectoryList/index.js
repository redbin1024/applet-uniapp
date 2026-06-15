const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();

function getDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

Page({
  data: {
    isSalesRole: false,
    keyword: '',
    startTime: '',
    endTime: '',
    followerId: '',
    salesList: [{ name: '全部跟进人', userId: '' }],
    salesIndex: 0,
    pageNum: 1,
    pageSize: 10,
    list: [],
    loading: false,
    hasMore: true,
    
    // 页面背景和导航栏样式
    bgColor: '#ffffff',
    wzColor: 'black',
    
    capsuleTop: 0,
    capsuleHeight: 0,
    navbarHeight: 0,
  },

  onLoad(options) {
    const roleCode = wx.getStorageSync('roleCode');
    const isSalesRole = roleCode === 'SALES';
    
    const today = getDateStr(new Date());

    this.setData({
      isSalesRole,
      startTime: today,
      endTime: today,
    });

    if (!isSalesRole) {
      this.getSalesList();
    } else {
      const userId = wx.getStorageSync('userId');
      this.setData({
        followerId: userId || ''
      });
    }

    this.getList(true);
  },

  onShow() {
    this.setData({
      capsuleTop: App.globalData.capsule.top,
      capsuleHeight: App.globalData.capsule.height,
      navbarHeight:
        (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 +
        App.globalData.capsule.height +
        App.globalData.system.statusBarHeight,
    });
  },

  // 获取销售人员列表
  getSalesList() {
    axios.get(api.userPage, { pageNum: 1, pageSize: 100 }).then(res => {
      if (res.data.code == 200) {
        const list = res.data.rows || [];
        this.setData({
          salesList: [{ name: '全部跟进人', userId: '' }, ...list]
        });
      }
    }).catch(err => {
      console.error(err);
    });
  },

  // 加载数据列表
  getList(isRefresh = false) {
    if (this.data.loading) return;
    this.setData({ loading: true });

    if (isRefresh) {
      this.setData({
        pageNum: 1,
        list: [],
        hasMore: true
      });
    }

    const { pageNum, pageSize, keyword, startTime, endTime, followerId } = this.data;
    const params = {
      pageNum,
      pageSize,
    };

    if (keyword) params.keyword = keyword;
    if (startTime) params.startTime = startTime;
    if (endTime) params.endTime = endTime;
    if (followerId) params.followerId = followerId;

    axios.get(api.trajectoryPage, params).then(res => {
      if (res.data.code == 200) {
        const rows = res.data.rows || [];
        const newList = isRefresh ? rows : this.data.list.concat(rows);
        this.setData({
          list: newList,
          hasMore: rows.length === pageSize,
          pageNum: pageNum + 1,
          loading: false
        });
      } else {
        this.setData({ loading: false });
        wx.showToast({ title: res.data.msg || '数据加载失败', icon: 'none' });
      }
      wx.stopPullDownRefresh();
    }).catch(err => {
      this.setData({ loading: false });
      wx.showToast({ title: '网络请求失败', icon: 'none' });
      wx.stopPullDownRefresh();
    });
  },

  // 搜索框输入
  onInput(e) {
    this.setData({
      keyword: e.detail.value
    });
  },

  // 触发搜索
  onSearch() {
    this.getList(true);
  },

  // 清空搜索内容
  onClearSearch() {
    this.setData({ keyword: '' });
    this.getList(true);
  },

  // 开始日期改变
  bindStartDateChange(e) {
    this.setData({
      startTime: e.detail.value
    });
    this.getList(true);
  },

  // 结束日期改变
  bindEndDateChange(e) {
    this.setData({
      endTime: e.detail.value
    });
    this.getList(true);
  },

  // 跟进人筛选改变
  bindSalesChange(e) {
    const idx = e.detail.value;
    const sale = this.data.salesList[idx];
    this.setData({
      salesIndex: idx,
      followerId: sale.userId || ''
    });
    this.getList(true);
  },

  // 点击跳转到详情
  onItemTap(e) {
    const customerId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/sub-pages/sales-section-sub/salesSection/trajectoryDetail/index?customerId=${customerId}`
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.getList(true);
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.getList(false);
    }
  }
});
