// packageA/pages/salesSection/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    timeTabIndex:1,
    timeTabList:[
      {
        month:-3,
        name:'今日', 
      },
      {
        month:-1,
        name:'本月',
      },
    ],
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
  timeTab(e){
    let index=e.currentTarget.dataset.index
    let month=e.currentTarget.dataset.month
    this.setData({
      timeTabIndex:index,
      newMonth:month,
      choicename:'历史'
    })
    this.getnewLeadStats()
  },
})