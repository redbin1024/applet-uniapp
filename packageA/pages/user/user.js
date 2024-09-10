const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const config = require('../../../utils/appConfig');
const AUTH = require('../../../utils/auth.js')
Page({
  /**
   * 页面的初始数据
   */
  data: {
    clubName: "",
    userInfo: "",
    recordsInfoList: "",
    signList: [
      {
        time: "1月1日",
        check: true,
      },
      {
        time: "1月2日",
        check: true,
      },
      {
        time: "1月3日",
        check: true,
      },
      {
        time: "1月4日",
        check: false,
      },
      {
        time: "1月5日",
        check: false,
      },
      {
        time: "1月6日",
        check: false,
      },
      {
        time: "1月7日",
        check: false,
      },
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function() {
  // AUTH.checkBindPhone().then(() => { });
  const hasBindPhone = wx.getStorageSync('hasBindPhone')
  if (!hasBindPhone) {
    this.setData({
      notLogShow:!this.data.notLogShow
    })
  }else{
    this.setData({
      notLogShow:!hasBindPhone
    })
  }
    this.recordsInfo()//获取当前登录用户签到信息
    this.userInfo()
    this.setData({
      clubName: wx.getStorageSync("clubName"),
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {},
  signTab(e) {
    let index = e.currentTarget.dataset.index;
    this.setData({
      tabIndex: index,
    });
  },
  dynamic() {
    //我的动态
    wx.navigateTo({
      url: "/pages/dynamic/dynamic",
    });
  },
  myMessage() {
    //我的信息
    wx.navigateTo({
      url: "/pages/myMessage/myMessage",
    });
  },
  myFavorite() {
    //我的收藏
    wx.navigateTo({
      url: "/pages/myFavorite/myFavorite",
    });
  },
  sign() {
    //去签到
    wx.navigateTo({
      url: "/pages/signIn/signIn",
    });
  },
  management() {
    wx.navigateTo({
      url: "/pages/management/index/index",
    });
  },
  onJump() {
    wx.navigateTo({
      url: "/packageA/pages/ground/ground",
    });
  },
  clientEnd() {
    wx.navigateTo({
      url: "/pages/clientEnd/dynamic/dynamic",
    });
  },
  serverSide() {
    wx.navigateTo({
      url: "/pages/serverSide/dynamic/dynamic",
    });
  },
  myOrder() {
    //我的订单
    wx.navigateTo({
      url: "/pages/myOrder/myOrder",
    });
  },
  coupon() {
    //优惠劵
    wx.navigateTo({
      url: "/pages/coupon/coupon",
    });
  },
  bossTerminal(){
    wx.navigateTo({
      url: '/pages/bossTerminal/index/index',
    })
  },
  recordsInfo() {
    //获取当前登录用户签到信息
    let left = this;
    axios.get(api.recordsInfo).then((res) => {
      if (res.data.code == 200) {
        left.setData({
          recordsInfoList: res.data.data,
        });
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
    });
  },
  login(e) {
    let userInfo = e.currentTarget.dataset.userinfo;
    wx.navigateTo({
      url:
        "/packageA/pages/login/login?userInfo=" +
        JSON.stringify(userInfo) +
        "&identification=2",
    });
  },
  userInfo() {
    let left = this;
    axios.get(api.userInfo).then((res) => {
      if (res.data.code == 200) {
        left.setData({
          userInfo: res.data.data,
        });
      } else {
        wx.showToast({
          title: res.data.msg,
          icon: "none",
          duration: 2000, //持续的时间
        });
      }
    });
  },
  tailAfter() {
    //客资跟踪
    wx.navigateTo({
      url: "/pages/tailAfter/index/index",
    });
  },
  newTailAfter(){
    wx.navigateTo({
      url: "/pages/newTailAfter/index/index",
    });
  },
  newGuestCapital(){
    wx.navigateTo({
      url: "/pages/newGuestCapital/index/index",
    });
  },
  salesSection(){
    wx.navigateTo({
      url: '/sub-pages/demos/salesSection/salesSection',
    })
  }
});
