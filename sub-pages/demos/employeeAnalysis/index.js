// sub-pages/demos/employeeAnalysis/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tabList: [
      {
        name:'销售A'
      },
      {
        name:'销售B'
      },
      {
        name:'销售C'
      },
      {
        name:'销售D'
      },
      {
        name:'销售E'
      },
      {
        name:'销售F'
      },
      {
        name:'销售G'
      },
      {
        name:'销售H'
      }
    ],
    tabIndex: 0,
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
   // 处理点击tab
   onTabClick(e) {
     console.log(ee);
    let id = e.currentTarget.id;
    // 取新的偏移，完成transition和transform的参数
    this.setData({
      tabIndex: id,
    })
  },
})