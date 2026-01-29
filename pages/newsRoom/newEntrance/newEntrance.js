// sub-pages/guest-capital-sub/newGuestCapital/index/index.js
const axios = require('../../../utils/request.js').default;
const api = require('../../../config/api.js');
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bgColor:'',
    roleCode:'',
    tenantId:'',
    wzColor:'black',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      tenantId:wx.getStorageSync('tenantId')
     })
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
  dataMessage(){//房间管理
    // wx.navigateTo({
    //   url: '/pages/newsRoom/index/index',
    // })
 
   wx.navigateTo({
    url: '/pages/newsRoom/index/index',
  })
  },
  channelAnalysis(){//房态管理
    // wx.navigateTo({
    //   url: '/sub-pages/guest-capital-sub/newGuestCapital/room/room',
    // })
    wx.navigateTo({
      url: '/pages/newLogin/employeeManagement/employeeManagement',
    })
  },
  channel(){
    //渠道录入
    wx.navigateTo({
      url: '/pages/newsRoom/channel/channel',
    })
  },
  tagConfiguration(){
    //标签配置
    wx.navigateTo({
      url: '/pages/tagConfiguration/tagList/tagList',
    })
  },
  clientTab(){
    //客户标签
    wx.navigateTo({
      url: '/pages/clientTab/tagList/tagList',
    })
  }
})