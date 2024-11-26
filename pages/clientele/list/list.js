// pages/clientele/list/list.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tabIndex:0,
    tabs: [
      // 填充足够多的 tab 项，确保超出显示区域
      { text: 'Tab 1' },
      { text: 'Tab 2' },
      { text: 'Tab 2' },
      { text: 'Tab 2' },
      { text: 'Tab 2' },
      { text: 'Tab 2' },
      { text: 'Tab 2' },
      { text: 'Tab 2' },
      { text: 'Tab 2' },
      { text: 'Tab 2' },
      // ...更多tabs
    ],
    sliderLeft: 0,
    sliderOffset: 0,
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
  onTabClick(e){
    let index=e.currentTarget.dataset.index
    this.setData({
      tabIndex:index
    })
  }
})