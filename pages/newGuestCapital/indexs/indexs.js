// pages/newGuestCapital/index/index.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    wzColor:"black",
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
    // if(e.scrollTop>0){
    //   this.setData({
    //     bgColor:'#ffffff'
    //   })
    // }else if(e.scrollTop<2){
    //   this.setData({
    //     bgColor:''
    //   })
    // }
  },
  dataMessage(){//员工分析
    wx.navigateTo({
      url: '/sub-pages/demos/dataMessage/dataMessage',
    })
    // wx.navigateTo({
    //   url: '/pages/newGuestCapital/employee/employee',
    // })
  },
  channelAnalysis(){//渠道分析
    wx.navigateTo({
      url: '/sub-pages/demos/channelAnalysis/channelAnalysis',
    })
    // wx.navigateTo({
    //   url: '/pages/newGuestCapital/channel/channel',
    // })
  },
  customer(){
    //客户分析
        wx.navigateTo({
            url: "/pages/management/newDataAnalysis/newDataAnalysis",
          });
      
  }
  
})