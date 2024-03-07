
Page({

  /**
   * 页面的初始数据
   */
  data: {
    signList:[{
      time:'1月1日',
      check:true
    },
    {
      time:'1月2日',
      check:true
    },
    {
      time:'1月3日',
      check:true
    },
    {
      time:'1月4日',
      check:false
    },
    {
      time:'1月5日',
      check:false
    },
    {
      time:'1月6日',
      check:false
    },
    {
      time:'1月7日',
      check:false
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
  onReady: function() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function() {
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function() {

  },
  signTab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  dynamic(){//我的动态
    wx.navigateTo({
      url: '/pages/dynamic/dynamic',
    })
  },
  myMessage(){//我的信息
    wx.navigateTo({
      url: '/pages/myMessage/myMessage',
    })
  },
  myFavorite(){//我的收藏
    wx.navigateTo({
      url: '/pages/myFavorite/myFavorite',
    })
  },
  sign(){//去签到
    wx.navigateTo({
      url: '/pages/signIn/signIn',
    })
  },
  management(){
    wx.navigateTo({
      url: '/pages/management/index/index',
    })
  },
  clientEnd(){
    wx.navigateTo({
      url: '/pages/clientEnd/dynamic/dynamic',
    })
  },
  serverSide(){
    wx.navigateTo({
      url: '/pages/serverSide/dynamic/dynamic',
    })
  },
  myOrder(){//我的订单
    wx.navigateTo({
      url: '/pages/myOrder/myOrder',
    })
  },
  coupon(){//优惠劵
    wx.navigateTo({
      url: '/pages/coupon/coupon',
    })
  }
  
})