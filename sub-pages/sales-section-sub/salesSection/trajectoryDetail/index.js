const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();

Page({
  data: {
    customerId: '',
    loading: false,
    activeTab: 'overview', // 'overview' | 'social' | 'timeline'
    
    // 轨迹原始数据 Map
    trackData: {},
    
    // 加工后的数据
    ljfw: {}, // 累计访问
    zhfw: {}, // 最后访问
    fwplcs: [], // 模块频率-次数
    fwplsj: [], // 模块频率-时间
    fwzd: [], // 访问最多 top3
    fwsj: [], // 访问最长 top3
    fwxq: [], // 访问详情列表
    
    // 笔记与社区
    bjNumber: [],
    bjTime: [],
    fwcsDynamics: [],
    fwsjDynamics: [],
    zhfwDynamics: {},
    zhfwdtDynamics: {},

    // 页面背景和导航栏样式
    bgColor: '#ffffff',
    wzColor: 'black',
    capsuleTop: 0,
    capsuleHeight: 0,
    navbarHeight: 0,
  },

  onLoad(options) {
    this.setData({
      customerId: options.customerId || ''
    });
    this.getDetail();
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

  // 获取轨迹详情
  getDetail() {
    if (!this.data.customerId) return;
    this.setData({ loading: true });

    axios.get(api.trajectoryDetail, { customerId: this.data.customerId }).then(res => {
      if (res.data.code == 200 && res.data.data) {
        const data = res.data.data;
        
        // 1. 累计访问
        const ljfw = (data.LJFW && data.LJFW[0]) || { number: 0, duration: 0, durationStr: '0秒', durationStrMinute: '0秒' };
        
        // 2. 最后访问
        const zhfw = (data.ZHFW && data.ZHFW[0]) || { title: '暂无', lastTime: '-' };

        // 3. 访问最多 / 访问最长 Top3
        const fwzd = data.FWZD || [];
        const fwsj = data.FWSJ || [];

        // 4. 访问频率-次数（加工百分比）
        const fwplcsRaw = data.FWPLCS || [];
        const maxNumber = Math.max(...fwplcsRaw.map(item => item.number || 0), 0);
        const fwplcs = fwplcsRaw.map(item => ({
          ...item,
          percent: maxNumber > 0 ? Math.round((item.number || 0) / maxNumber * 100) : 0
        }));

        // 5. 访问频率-时间（加工百分比）
        const fwplsjRaw = data.FWPLSJ || [];
        const maxDuration = Math.max(...fwplsjRaw.map(item => item.duration || 0), 0);
        const fwplsj = fwplsjRaw.map(item => ({
          ...item,
          percent: maxDuration > 0 ? Math.round((item.duration || 0) / maxDuration * 100) : 0
        }));

        // 6. 社区最后访问
        const zhfwDynamics = (data.ZHFWDynamics && data.ZHFWDynamics[0]) || null;
        const zhfwdtDynamics = (data.ZHFWDTDynamics && data.ZHFWDTDynamics[0]) || null;

        this.setData({
          trackData: data,
          ljfw,
          zhfw,
          fwzd,
          fwsj,
          fwplcs,
          fwplsj,
          fwxq: data.FWXQ || [],
          bjNumber: data.BJNumber || [],
          bjTime: data.BJTime || [],
          fwcsDynamics: data.FWCSDynamics || [],
          fwsjDynamics: data.FWSJDynamics || [],
          zhfwDynamics,
          zhfwdtDynamics,
          loading: false
        });
      } else {
        this.setData({ loading: false });
        wx.showToast({ title: res.data.msg || '数据拉取失败', icon: 'none' });
      }
    }).catch(err => {
      console.error(err);
      this.setData({ loading: false });
      wx.showToast({ title: '网络请求失败', icon: 'none' });
    });
  },

  // 切换 Tab
  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      activeTab: tab
    });
  }
});
