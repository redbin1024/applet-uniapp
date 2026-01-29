const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    intentionList:[{
      title:'高意向',
      Number:0
    },
    {
      title:'中意向',
      Number:0
    },
    {
      title:'低意向',
      Number:0
    }],
    userInfo:{},
    capsuleTop: '', 
    capsuleHeight: '', 
    navbarHeight: "",
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.getMyStats();
    this.userInfo()
    this.setData({
      capsuleTop: App.globalData.capsule.top, 
      capsuleHeight: App.globalData.capsule.height, 
      navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight, 
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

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
  onJump(e) {
    let id = e.currentTarget.dataset.id;
    console.log(id);
    if (id == 0) {
      wx.navigateTo({
        url: "/sub-pages/sales-section-sub/salesSection/mySigning/index",
      });
    } else {
      wx.navigateTo({
        url: "/sub-pages/sales-section-sub/salesSection/message/index",
      });
    }
  },
  onJumpHome(e) {
    let id = e.currentTarget.dataset.id;
    if (id == 0) { 
     
      wx.redirectTo({
        url: "/sub-pages/sales-section-sub/salesSection/inlet/index",
      });
    }
  },
  getMyStats() {
    axios.get(api.myStats).then((res) => {
      if (res.data.code == 200) {
        let data = res.data.data;
        this.setData({
          "intentionList[0].number": data.highIntent,
          "intentionList[1].number": data.mediumIntent,
          "intentionList[2].number": data.lowIntent
        });
      }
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
});
