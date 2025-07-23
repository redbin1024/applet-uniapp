// packageA/pages/customerArchiveDetails/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
	records: [
		{ content: '客户不接电话', timestamp: '2025-07-21 16:03:31' },
		{ content: '客户主动联系，有意向签约', timestamp: '2025-07-21 16:03:31' },
		{ content: '签约成功', timestamp: '2025-07-21 16:03:31' },
		{ content: '签约成功', timestamp: '2025-07-21 16:03:31' },
		{ content: '签约成功', timestamp: '2025-07-21 16:03:31' }
	  ],
	  unreadCount: 2 // 假设未读消息数量为2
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

  }
})