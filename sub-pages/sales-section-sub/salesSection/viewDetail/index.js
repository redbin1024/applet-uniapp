const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({
  /**
   * 页面的初始数据
   */
  data: {
    list: [1, 2, 3, 4],
    customerId: 0,
    deatil: {},
    capsuleTop: "",
    capsuleHeight: "",
    navbarHeight: "",
    isExpant: true,
    followList: [],
    recoverList: [], //截取
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      customerId: options.id,
    });
    
  },
  onClickEx() {
    this.setData({
      isExpant: !this.data.isExpant,
    });
    if (this.data.isExpant) {
      this.setData({
        "deatil.followUpLogs": this.data.recoverList,
      });
    } else {
      this.setData({
        "deatil.followUpLogs": this.data.followList,
      });
    }
  },
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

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
    this.getDetail({ customerId: this.data.customerId });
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
    let data = e.currentTarget.dataset;
    let id = e.currentTarget.dataset.id;
    if (data.index == 1) {
      wx.navigateTo({
        url: "/sub-pages/sales-section-sub/salesSection/singingInput/index?customerId=" + id+'&tel='+this.data.deatil.tel,
      });
    } else {
      wx.navigateTo({
        url: "/sub-pages/sales-section-sub/salesSection/editCustom/index?id=" + id,
      });
    }
  },
  getDetail(data) {
    axios.get(api.customerDetail, data).then((res) => {
      if (res.data.code == 200) {
        this.setData({
          deatil: res.data.data,
          followList: res.data.data.followUpLogs,
          "deatil.followUpLogs": res.data.data.followUpLogs.slice(0, 1),
          recoverList: res.data.data.followUpLogs.slice(0, 1),
        });
      }
    });
  },
});
