// pages/community/community.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    navIndex:0,
    endure:[1,2,3,4,5,6,7,8,9],
    tabIndex:0,
       tabList:[
         {
           name:'第1天'
         },
         {
          name:'第2天'
        },
        {
          name:'第3天'
        },
        {
          name:'第4天'
        },
        {
          name:'第5天'
        },
        {
          name:'第6天'
        },
        {
          name:'第7天'
        },
        {
          name:'第8天'
        },
        {
          name:'第9天'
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
  next(){
    wx.navigateBack({
      delta: 1
    });
  },
  swichNav(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      navIndex:index
    })
  }
})