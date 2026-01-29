const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    tabActive:1,
    tabList:[{
      title:'新线索',
      id:1
    },
    {
      title:'操作延期',
      id:2
    }],
    list:[],
    capsuleTop: '', 
    capsuleHeight: '', 
    navbarHeight: "",
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getNotification()

  },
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
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      capsuleTop: App.globalData.capsule.top, 
      capsuleHeight: App.globalData.capsule.height, 
      navbarHeight: (App.globalData.capsule.top - App.globalData.system.statusBarHeight) * 2 + App.globalData.capsule.height + App.globalData.system.statusBarHeight, 
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  onJump(e){
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: "/sub-pages/sales-section-sub/salesSection/viewDetail/index?id=" + id,
    });
  },
  getNotification() {
    axios.get(api.notification, { type: "DELAYED" }).then((res) => {
      if (res.data.code == 200) {
        let data = res.data;
        this.setData({
          list: data.data,
        });
      }
    });
  },
})