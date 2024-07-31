// pages/babyInvitation/babyInvitation.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    list: [
      {
        image: "./image/freecompress-传统3.jpg",
        title: "title",
        tips: "tips",
        id: 1,
      },
      {
        image: "./image/freecompress-传统3.jpg",
        title: "title",
        tips: "tip22s",
        id: 2,
      },
      {
        image: "./image/freecompress-传统3.jpg",
        title: "title",
        tips: "tips",
        id: 3,
      },
      {
        image: "./image/freecompress-传统3.jpg",
        title: "title",
        tips: "tips",
        id: 4,
      },
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {},

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {},

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},
  onJump(e){
    let id = e.currentTarget.dataset.id
    // 跳转详情页
    wx.navigateTo({
			url: '/pages/invitationMake/Alice/Alice?id=' + id,
		})
  }
});
