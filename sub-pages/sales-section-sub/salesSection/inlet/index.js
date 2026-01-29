// sub-pages/guest-capital-sub/newGuestCapital/index/index.js
const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    bgColor: "",
    capsuleTop: "",
    capsuleHeight: "",
    navbarHeight: "",
    tapList: [
      {
        title: "客咨管理",
        tip: "智能化帮您更快成交",
        icon: "http://cdn.xiaodingdang1.com/2024/09/23/d1e795f0c19a4bb2b442ddd949a7d124.png",
        img: "http://cdn.xiaodingdang1.com/2024/09/23/f457dff27dce461bbaa2d5b92ddad11f.png",
      },
      {
        title: "房态管理",
        tip: "智能化帮您更快排房",
        icon: "http://cdn.xiaodingdang1.com/2024/09/23/63811b8d6290461aacb14b9221c3280f.png",
        img: "http://cdn.xiaodingdang1.com/2024/09/23/e6fc0a6a14b7477d95b99d877fdc8e94.png",
      },
      {
        title: "录入管理",
        tip: "订单录入 客资录入",
        icon: "http://cdn.xiaodingdang1.com/2024/09/23/1af62bca807a4fda9043c6a958538a5f.png",
        img: "http://cdn.xiaodingdang1.com/2024/09/23/48ed090b333e4333b1f2a811f6329c75.png",
      },
      {
        title: "数据分析",
        tip: "智能化帮您更快分析",
        icon: "http://cdn.xiaodingdang1.com/2024/09/23/f2f9af28d56c468589014997259ea703.png",
        img: "http://cdn.xiaodingdang1.com/2024/09/23/62d6bcddd58a4cf9a2528984a586f54c.png",
      },
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) { },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() { },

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
  onHide() { },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() { },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() { },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() { },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() { },
  onPageScroll: function (e) {
    if (e.scrollTop > 0) {
      this.setData({
        bgColor: "#ffffff",
      });
    } else if (e.scrollTop < 2) {
      this.setData({
        bgColor: "",
      });
    }
  },
  guestCapital() {
    //客资跟踪
    wx.navigateTo({
      url: "/sub-pages/demos/salesSection/salesSection",
    });
  },
  room() {
    //房态管理
    wx.navigateTo({
      url: "/sub-pages/guest-capital-sub/newGuestCapital/room/room?tab=sale",
    });
  },
  onClick(e) {
    let index = e.currentTarget.dataset.index;
    let url = "";
    switch (index) {
      case 0:
        url = "/sub-pages/demos/salesSection/salesSection";
        break;
      case 1:
        url = "/sub-pages/guest-capital-sub/newGuestCapital/room/room?tab=sale";
        break;
      case 2:
        url = "/sub-pages/sales-section-sub/salesSection/enter/index";
        break;
      case 3:
        url = "/sub-pages/demos/analysis/index";
    }
    wx.navigateTo({
      url: url,
    });
    console.log(index);
  },
});
