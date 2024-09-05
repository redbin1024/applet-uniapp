// pages/newGuestCapital/signContract/signContract.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tabIndex:0,
    tabList:[
      {
        name:'已交定金'
      },
      {
        name:'已交合同金'
      }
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
  tab(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  },
  log(){//查看
    wx.navigateTo({
      url: '/pages/newGuestCapital/messageNotification/messageNotification',
    })
  },
  phoneCall(){
    let servicePhone= wx.getStorageSync('servicePhone')
     wx.makePhoneCall({
       phoneNumber:servicePhone,
       success: function () {
       console.log("成功拨打电话")
       },
       })
   },
})