const axios = require('../../../../utils/request.js').default;
const api = require('../../../../config/api.js');
const App = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    wzColor:'black',
    bgColor: "",
    capsuleTop: "",
    capsuleHeight: "",
    navbarHeight: "",
    list:[
      {
        title:'客资录入',
        tips:'智能化帮您更好录入',
        img: "http://cdn.xiaodingdang1.com/2024/09/23/551389f1f33a49e1a4a1b3b56ca257a5.png"
      },
      {
      title:'订单管理',
      tips:'智能化帮您更快管理',
      img:'http://cdn.xiaodingdang1.com/2024/09/23/4ff43ebf700644e2b166ed5584f8227f.png'
    },
   ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
      navbarHeight:
        (App.globalData.capsule.top - App.globalData.system.statusBarHeight) *
        2 +
        App.globalData.capsule.height +
        App.globalData.system.statusBarHeight,
    });
  },
  onClick(e) {
    let index = e.currentTarget.dataset.index;
    let url = "";
    switch (index) {
      case 0:
        url = "/sub-pages/sales-section-sub/salesSection/addCustom/index";
        break;
      case 1:
        url = "/sub-pages/sales-section-sub/salesSection/orderManage/index";
        break;
    }
    wx.navigateTo({
      url: url,
    });
    console.log(index);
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
  onPageScroll:function(e) {
    if(e.scrollTop>0){
      this.setData({
        bgColor:'#ffffff'
      })
    }else if(e.scrollTop<2){
      this.setData({
        bgColor:''
      })
    }
  },
})