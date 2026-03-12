// pages/HTconfiguration/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tenantId: '',
    statusBarHeight: 0,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const systemInfo = wx.getSystemInfoSync();
    this.setData({
      tenantId: wx.getStorageSync('tenantId'),
      statusBarHeight: systemInfo.statusBarHeight || 20,
    });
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
  channelAnalysis(){//房态管理
    // wx.navigateTo({
    //   url: '/sub-pages/guest-capital-sub/newGuestCapital/room/room',
    // })
    wx.navigateTo({
      url: '/pages/newLogin/employeeManagement/employeeManagement',
    })
  },
  dataMessage(){//房间管理
    // wx.navigateTo({
    //   url: '/pages/newsRoom/index/index',
    // })
 
   wx.navigateTo({
    url: '/pages/newsRoom/index/index',
  })
  },
  channel(){
    //渠道录入
    wx.navigateTo({
      url: '/pages/newsRoom/channel/channel',
    })
  },
  clientTab(){
    //客户标签
    wx.navigateTo({
      url: '/pages/clientTab/tagList/tagList',
    })
  },
  tagConfiguration(){
    //标签配置
    wx.navigateTo({
      url: '/pages/tagConfiguration/tagList/tagList',
    })
  },
  nursing(){
    wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/formConfiguration/index',
    })
  },
  nurse(){
     wx.navigateTo({
      url: '/sub-pages/nurse-sub/nurse/formConfiguration/index',
    })
  },
  remind(){
	  //生日提醒
	  wx.navigateTo({
		url: '/sub-pages/packageA-sub/birthdayReminder/index',
	  })
  },
  pregnancy(){
	  //产康配置
	  wx.navigateTo({
		url: '/sub-pages/demos/partumcare/index/index',
	  })

  },
  leave(){
    //产康请假
    wx.navigateTo({
      url: '/sub-pages/demos/partumcare/therapistLeave/index',
    })
  },
  serve(){
    //服务记录
    wx.navigateTo({
      url: '/sub-pages/demos/partumcare/adminServiceList/index',
    })
  },
})